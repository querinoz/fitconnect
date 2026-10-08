export const LANGS = ["pt-PT", "en", "es"] as const;
export type Lang = (typeof LANGS)[number];

export function normalizeLang(value: string | undefined | null): Lang {
  if (!value) return "pt-PT";
  const v = value.toLowerCase();
  if (v.startsWith("en")) return "en";
  if (v.startsWith("es")) return "es";
  return "pt-PT";
}

const ptPT = {
  appName: "FitConnect",
  today: "Treino de hoje",
  todayEmpty: "Ainda não há treino planeado para hoje.",
  todayIncomplete: "Completa o teu perfil desportivo para receber o treino de hoje.",
  minutes: "min",
  load: "Carga",
  loadLOW: "Leve",
  loadMODERATE: "Moderada",
  loadHIGH: "Alta",
  loadUNKNOWN: "Sem dados",
  readiness: "Prontidão",
  noData: "Sem dados",
  session: "Sessão",
  start: "Iniciar",
  pause: "Pausar",
  sessionHint: "Abre o Treino na FitConnect e aplica a ação.",
  notifications: "Notificações",
  unread: "por ler",
  noUnread: "Tudo lido",
  persona: "Persona",
  personaPlaceholder: "Pergunta ao teu Persona…",
  send: "Enviar",
  thinking: "A pensar…",
  signedOutTitle: "Sessão não iniciada",
  signedOutBody: "Inicia sessão na FitConnect neste browser. A extensão usa a mesma conta, sem guardar palavras-passe.",
  signIn: "Iniciar sessão",
  offline: "Não foi possível ligar à FitConnect.",
  retry: "Tentar novamente",
  openApp: "Abrir FitConnect",
  options: "Opções",
  optionsTitle: "Opções da extensão",
  language: "Idioma",
  controls: "Controlos visíveis",
  personaVoice: "Persona",
  environment: "Servidor",
  envProduction: "Produção",
  envDevelopment: "Local (desenvolvimento)",
  saved: "Guardado",
  save: "Guardar",
  privacyNote: "Sem palavras-passe nem tokens guardados na extensão. Os pedidos usam a sessão segura da FitConnect.",
  error: "Ocorreu um erro. Tenta novamente."
};

export type MessageKey = keyof typeof ptPT;
type Dict = Record<MessageKey, string>;

const en: Dict = {
  appName: "FitConnect",
  today: "Today's workout",
  todayEmpty: "No workout planned for today yet.",
  todayIncomplete: "Complete your sports profile to get today's workout.",
  minutes: "min",
  load: "Load",
  loadLOW: "Light",
  loadMODERATE: "Moderate",
  loadHIGH: "High",
  loadUNKNOWN: "No data",
  readiness: "Readiness",
  noData: "No data",
  session: "Session",
  start: "Start",
  pause: "Pause",
  sessionHint: "Opens Train in FitConnect and applies the action.",
  notifications: "Notifications",
  unread: "unread",
  noUnread: "All caught up",
  persona: "Persona",
  personaPlaceholder: "Ask your Persona…",
  send: "Send",
  thinking: "Thinking…",
  signedOutTitle: "Not signed in",
  signedOutBody: "Sign in to FitConnect in this browser. The extension uses the same account and never stores passwords.",
  signIn: "Sign in",
  offline: "Couldn't reach FitConnect.",
  retry: "Try again",
  openApp: "Open FitConnect",
  options: "Options",
  optionsTitle: "Extension options",
  language: "Language",
  controls: "Visible controls",
  personaVoice: "Persona",
  environment: "Server",
  envProduction: "Production",
  envDevelopment: "Local (development)",
  saved: "Saved",
  save: "Save",
  privacyNote: "No passwords or tokens are stored in the extension. Requests use your secure FitConnect session.",
  error: "Something went wrong. Please try again."
};

const es: Dict = {
  appName: "FitConnect",
  today: "Entrenamiento de hoy",
  todayEmpty: "Todavía no hay entrenamiento planificado para hoy.",
  todayIncomplete: "Completa tu perfil deportivo para recibir el entrenamiento de hoy.",
  minutes: "min",
  load: "Carga",
  loadLOW: "Ligera",
  loadMODERATE: "Moderada",
  loadHIGH: "Alta",
  loadUNKNOWN: "Sin datos",
  readiness: "Disposición",
  noData: "Sin datos",
  session: "Sesión",
  start: "Iniciar",
  pause: "Pausar",
  sessionHint: "Abre Entrenar en FitConnect y aplica la acción.",
  notifications: "Notificaciones",
  unread: "sin leer",
  noUnread: "Todo leído",
  persona: "Persona",
  personaPlaceholder: "Pregunta a tu Persona…",
  send: "Enviar",
  thinking: "Pensando…",
  signedOutTitle: "Sesión no iniciada",
  signedOutBody: "Inicia sesión en FitConnect en este navegador. La extensión usa la misma cuenta y nunca guarda contraseñas.",
  signIn: "Iniciar sesión",
  offline: "No se pudo conectar con FitConnect.",
  retry: "Reintentar",
  openApp: "Abrir FitConnect",
  options: "Opciones",
  optionsTitle: "Opciones de la extensión",
  language: "Idioma",
  controls: "Controles visibles",
  personaVoice: "Persona",
  environment: "Servidor",
  envProduction: "Producción",
  envDevelopment: "Local (desarrollo)",
  saved: "Guardado",
  save: "Guardar",
  privacyNote: "La extensión no guarda contraseñas ni tokens. Las solicitudes usan tu sesión segura de FitConnect.",
  error: "Se produjo un error. Inténtalo de nuevo."
};

export const DICTIONARIES: Record<Lang, Dict> = { "pt-PT": ptPT, en, es };

export function t(lang: Lang, key: MessageKey): string {
  return DICTIONARIES[lang][key] ?? DICTIONARIES["pt-PT"][key];
}

/** Fills every element carrying data-i18n / data-i18n-placeholder. */
export function applyI18n(root: ParentNode, lang: Lang): void {
  root.querySelectorAll<HTMLElement>("[data-i18n]").forEach((el) => {
    el.textContent = t(lang, el.dataset.i18n as MessageKey);
  });
  root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(lang, el.dataset.i18nPlaceholder as MessageKey);
  });
}
