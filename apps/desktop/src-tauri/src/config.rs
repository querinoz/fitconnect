//! URL resolution and deep-link mapping. Pure functions, unit tested with `cargo test`.

use url::Url;

/// Production FitConnect web app.
pub const PRODUCTION_URL: &str = "https://fitconnect-phi.vercel.app";
/// Local Next.js dev server used by `tauri dev` / debug builds.
pub const DEV_URL: &str = "http://localhost:3002";

/// Paths the desktop shell is allowed to open from a deep link or tray action.
pub const ALLOWED_PATHS: &[&str] = &[
    "/dashboard",
    "/train",
    "/feed",
    "/map",
    "/sessions",
    "/notifications",
    "/nutrition",
    "/recovery",
    "/profile",
    "/settings",
    "/inbox",
];

/// What the shell should do in the web app.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Action {
    Open,
    StartSession,
    PauseSession,
    Path(String),
}

impl Action {
    /// Path + query inside the web app for this action.
    pub fn web_path(&self) -> String {
        match self {
            Action::Open => "/dashboard".to_string(),
            Action::StartSession => "/train?fc_action=start&fc_source=desktop".to_string(),
            Action::PauseSession => "/train?fc_action=pause&fc_source=desktop".to_string(),
            Action::Path(p) => p.clone(),
        }
    }
}

/// Only https origins, or http on loopback (local dev), are accepted.
pub fn validate_base_url(raw: &str) -> Option<Url> {
    let url = Url::parse(raw.trim()).ok()?;
    let host = url.host_str()?.to_ascii_lowercase();
    let ok = match url.scheme() {
        "https" => true,
        "http" => host == "localhost" || host == "127.0.0.1",
        _ => false,
    };
    if !ok || !url.username().is_empty() || url.password().is_some() {
        return None;
    }
    let mut origin = url.clone();
    origin.set_path("/");
    origin.set_query(None);
    origin.set_fragment(None);
    Some(origin)
}

/// Resolution order: FITCONNECT_URL env var, then config file value, then build default.
pub fn resolve_base_url(env_value: Option<&str>, file_value: Option<&str>, debug_build: bool) -> Url {
    env_value
        .and_then(validate_base_url)
        .or_else(|| file_value.and_then(validate_base_url))
        .unwrap_or_else(|| {
            let default = if debug_build { DEV_URL } else { PRODUCTION_URL };
            Url::parse(default).expect("default URL is valid")
        })
}

/// Reads `{"url": "..."}` from the app config file contents.
pub fn url_from_config_json(contents: &str) -> Option<String> {
    let value: serde_json::Value = serde_json::from_str(contents).ok()?;
    value.get("url")?.as_str().map(|s| s.to_string())
}

/// Maps `fitconnect://...` links to an [`Action`]. Unknown links fall back to `Open`.
/// Examples: `fitconnect://train/start`, `fitconnect://train/pause`, `fitconnect://open/notifications`.
pub fn map_deep_link(raw: &str) -> Action {
    let Ok(url) = Url::parse(raw.trim()) else {
        return Action::Open;
    };
    if url.scheme() != "fitconnect" {
        return Action::Open;
    }
    let host = url.host_str().unwrap_or("").to_ascii_lowercase();
    let rest = url.path().trim_matches('/').to_ascii_lowercase();
    match (host.as_str(), rest.as_str()) {
        ("train", "start") | ("session", "start") => Action::StartSession,
        ("train", "pause") | ("session", "pause") => Action::PauseSession,
        ("open", "") | ("", "") => Action::Open,
        ("open", path) => {
            let candidate = format!("/{}", path.split('/').next().unwrap_or(""));
            if ALLOWED_PATHS.contains(&candidate.as_str()) {
                Action::Path(candidate)
            } else {
                Action::Open
            }
        }
        (other, "") => {
            let candidate = format!("/{other}");
            if ALLOWED_PATHS.contains(&candidate.as_str()) {
                Action::Path(candidate)
            } else {
                Action::Open
            }
        }
        _ => Action::Open,
    }
}

/// Joins an action onto the base origin. Never leaves the configured origin.
pub fn action_url(base: &Url, action: &Action) -> Url {
    let joined = base.join(&action.web_path()).unwrap_or_else(|_| base.clone());
    if joined.origin() == base.origin() {
        joined
    } else {
        base.clone()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_urls_by_build() {
        assert_eq!(resolve_base_url(None, None, false).as_str(), "https://fitconnect-phi.vercel.app/");
        assert_eq!(resolve_base_url(None, None, true).as_str(), "http://localhost:3002/");
    }

    #[test]
    fn env_beats_file_and_invalid_is_ignored() {
        let u = resolve_base_url(Some("https://staging.example.com/x?y=1"), Some("https://file.example.com"), false);
        assert_eq!(u.as_str(), "https://staging.example.com/");
        let u = resolve_base_url(Some("http://evil.example.com"), Some("https://file.example.com"), false);
        assert_eq!(u.as_str(), "https://file.example.com/");
        let u = resolve_base_url(Some("javascript:alert(1)"), None, false);
        assert_eq!(u.as_str(), PRODUCTION_URL.to_string() + "/");
    }

    #[test]
    fn rejects_credentials_and_plain_http() {
        assert!(validate_base_url("https://user:pw@fitconnect-phi.vercel.app").is_none());
        assert!(validate_base_url("http://fitconnect-phi.vercel.app").is_none());
        assert!(validate_base_url("http://127.0.0.1:3002").is_some());
        assert!(validate_base_url("file:///C:/x.html").is_none());
    }

    #[test]
    fn config_json() {
        assert_eq!(url_from_config_json(r#"{"url":"https://a.example"}"#).as_deref(), Some("https://a.example"));
        assert_eq!(url_from_config_json("not json"), None);
    }

    #[test]
    fn deep_links() {
        assert_eq!(map_deep_link("fitconnect://train/start"), Action::StartSession);
        assert_eq!(map_deep_link("fitconnect://session/pause/"), Action::PauseSession);
        assert_eq!(map_deep_link("fitconnect://open"), Action::Open);
        assert_eq!(map_deep_link("fitconnect://open/notifications"), Action::Path("/notifications".into()));
        assert_eq!(map_deep_link("fitconnect://feed"), Action::Path("/feed".into()));
        assert_eq!(map_deep_link("fitconnect://open/admin"), Action::Open);
        assert_eq!(map_deep_link("https://evil.example/train/start"), Action::Open);
        assert_eq!(map_deep_link("garbage"), Action::Open);
    }

    #[test]
    fn action_url_stays_on_origin() {
        let base = Url::parse("https://fitconnect-phi.vercel.app/").unwrap();
        assert_eq!(
            action_url(&base, &Action::StartSession).as_str(),
            "https://fitconnect-phi.vercel.app/train?fc_action=start&fc_source=desktop"
        );
        let evil = action_url(&base, &Action::Path("//evil.example/x".into()));
        assert_eq!(evil.origin(), base.origin());
    }
}
