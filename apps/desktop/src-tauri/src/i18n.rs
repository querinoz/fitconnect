//! Tray labels. pt-PT is the default; en and es follow the system locale.

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Lang {
    Pt,
    En,
    Es,
}

pub struct Labels {
    pub open: &'static str,
    pub start: &'static str,
    pub pause: &'static str,
    pub autostart: &'static str,
    pub quit: &'static str,
    pub tooltip: &'static str,
}

pub fn lang_from_locale(locale: Option<&str>) -> Lang {
    let l = locale.unwrap_or("pt-PT").to_ascii_lowercase();
    if l.starts_with("en") {
        Lang::En
    } else if l.starts_with("es") {
        Lang::Es
    } else {
        Lang::Pt
    }
}

pub fn labels(lang: Lang) -> Labels {
    match lang {
        Lang::Pt => Labels {
            open: "Abrir FitConnect",
            start: "Iniciar sessão de treino",
            pause: "Pausar sessão de treino",
            autostart: "Iniciar com o Windows",
            quit: "Sair",
            tooltip: "FitConnect",
        },
        Lang::En => Labels {
            open: "Open FitConnect",
            start: "Start workout session",
            pause: "Pause workout session",
            autostart: "Start with Windows",
            quit: "Quit",
            tooltip: "FitConnect",
        },
        Lang::Es => Labels {
            open: "Abrir FitConnect",
            start: "Iniciar sesión de entrenamiento",
            pause: "Pausar sesión de entrenamiento",
            autostart: "Iniciar con Windows",
            quit: "Salir",
            tooltip: "FitConnect",
        },
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_is_pt() {
        assert_eq!(lang_from_locale(None), Lang::Pt);
        assert_eq!(lang_from_locale(Some("fr-FR")), Lang::Pt);
        assert_eq!(lang_from_locale(Some("en-GB")), Lang::En);
        assert_eq!(lang_from_locale(Some("es-ES")), Lang::Es);
        assert_eq!(labels(Lang::Pt).quit, "Sair");
    }
}
