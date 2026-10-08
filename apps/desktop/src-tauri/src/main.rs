// Hide the console window on Windows release builds.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod config;
mod i18n;

use std::sync::Mutex;

use config::{action_url, map_deep_link, resolve_base_url, url_from_config_json, Action};
use tauri::menu::{CheckMenuItem, Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Manager, WebviewUrl, WebviewWindowBuilder, WindowEvent};
use tauri_plugin_autostart::{MacosLauncher, ManagerExt as AutostartExt};
use tauri_plugin_deep_link::DeepLinkExt;
use url::Url;

const MAIN: &str = "main";

struct BaseUrl(Mutex<Url>);

fn base_url(app: &AppHandle) -> Url {
    app.state::<BaseUrl>().0.lock().map(|u| u.clone()).unwrap_or_else(|_| {
        Url::parse(config::PRODUCTION_URL).expect("valid")
    })
}

fn show_main(app: &AppHandle) {
    if let Some(w) = app.get_webview_window(MAIN) {
        let _ = w.unminimize();
        let _ = w.show();
        let _ = w.set_focus();
    }
}

fn perform(app: &AppHandle, action: Action) {
    let target = action_url(&base_url(app), &action);
    if let Some(w) = app.get_webview_window(MAIN) {
        if action != Action::Open {
            let _ = w.navigate(target);
        }
    }
    show_main(app);
}

fn handle_link(app: &AppHandle, raw: &str) {
    perform(app, map_deep_link(raw));
}

fn read_config_file(app: &AppHandle) -> Option<String> {
    let dir = app.path().app_config_dir().ok()?;
    let contents = std::fs::read_to_string(dir.join("config.json")).ok()?;
    url_from_config_json(&contents)
}

fn main() {
    let mut builder = tauri::Builder::default();

    // Must be the first plugin: a second launch (e.g. a fitconnect:// link) focuses this window.
    #[cfg(desktop)]
    {
        builder = builder.plugin(tauri_plugin_single_instance::init(|app, argv, _cwd| {
            match argv.iter().find(|a| a.starts_with("fitconnect://")) {
                Some(link) => handle_link(app, link),
                None => show_main(app),
            }
        }));
    }

    builder
        .plugin(tauri_plugin_deep_link::init())
        // Auto-start is OFF by default: the plugin only registers when the user ticks the tray item.
        .plugin(tauri_plugin_autostart::init(MacosLauncher::LaunchAgent, None))
        .setup(|app| {
            let handle = app.handle().clone();
            let env_url = std::env::var("FITCONNECT_URL").ok();
            let file_url = read_config_file(&handle);
            let base = resolve_base_url(env_url.as_deref(), file_url.as_deref(), cfg!(debug_assertions));
            app.manage(BaseUrl(Mutex::new(base.clone())));

            // First launch may carry a deep link in argv (Windows/Linux).
            let initial = std::env::args()
                .find(|a| a.starts_with("fitconnect://"))
                .map(|l| map_deep_link(&l))
                .unwrap_or(Action::Open);
            let start_url = action_url(&base, &initial);

            let window = WebviewWindowBuilder::new(app, MAIN, WebviewUrl::External(start_url))
                .title("FitConnect")
                .inner_size(1280.0, 820.0)
                .min_inner_size(380.0, 640.0)
                .center()
                .background_color(tauri::window::Color(7, 11, 20, 255))
                .build()?;

            // Closing the window keeps FitConnect in the tray; "Sair" quits.
            let w = window.clone();
            window.on_window_event(move |event| {
                if let WindowEvent::CloseRequested { api, .. } = event {
                    api.prevent_close();
                    let _ = w.hide();
                }
            });

            #[cfg(any(windows, target_os = "linux"))]
            {
                // Dev runs are not installed, so register the scheme at runtime.
                if cfg!(debug_assertions) {
                    let _ = app.deep_link().register_all();
                }
            }
            let link_handle = handle.clone();
            app.deep_link().on_open_url(move |event| {
                if let Some(u) = event.urls().first() {
                    handle_link(&link_handle, u.as_str());
                }
            });

            let lang = i18n::lang_from_locale(sys_locale::get_locale().as_deref());
            let l = i18n::labels(lang);
            let autostart_on = handle.autolaunch().is_enabled().unwrap_or(false);
            let open = MenuItem::with_id(app, "open", l.open, true, None::<&str>)?;
            let start = MenuItem::with_id(app, "start", l.start, true, None::<&str>)?;
            let pause = MenuItem::with_id(app, "pause", l.pause, true, None::<&str>)?;
            let autostart = CheckMenuItem::with_id(app, "autostart", l.autostart, true, autostart_on, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", l.quit, true, None::<&str>)?;
            let sep1 = PredefinedMenuItem::separator(app)?;
            let sep2 = PredefinedMenuItem::separator(app)?;
            let menu = Menu::with_items(app, &[&open, &sep1, &start, &pause, &sep2, &autostart, &quit])?;

            let autostart_item = autostart.clone();
            let mut tray = TrayIconBuilder::with_id("fitconnect-tray")
                .tooltip(l.tooltip)
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(move |app, event| match event.id.as_ref() {
                    "open" => perform(app, Action::Open),
                    "start" => perform(app, Action::StartSession),
                    "pause" => perform(app, Action::PauseSession),
                    "autostart" => {
                        let manager = app.autolaunch();
                        let enabled = manager.is_enabled().unwrap_or(false);
                        let result = if enabled { manager.disable() } else { manager.enable() };
                        let now = manager.is_enabled().unwrap_or(enabled && result.is_err());
                        let _ = autostart_item.set_checked(now);
                    }
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        show_main(tray.app_handle());
                    }
                });
            if let Some(icon) = app.default_window_icon() {
                tray = tray.icon(icon.clone());
            }
            tray.build(app)?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running FitConnect desktop");
}
