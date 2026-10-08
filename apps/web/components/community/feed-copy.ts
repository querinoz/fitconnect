import type { Lang } from "@/lib/i18n";

/** Feed card copy (Canva 01 FEED). English strings keep the existing accessible names. */
export type FeedCopy = {
  discover: string;
  kudos: (n: number) => string;
  react: (emoji: string, n: number) => string;
  comments: (n: number) => string;
  moreOptions: string;
  share: string;
  report: string;
  loading: string;
  offline: string;
  unavailableTitle: string;
  emptyTitle: string;
  emptyBody: string;
  postToFeed: string;
};

const en: FeedCopy = {
  discover: "Discover athletes and coaches",
  kudos: (n) => (n === 1 ? "1 kudo" : `${n} kudos`),
  react: (e, n) => `React ${e}, ${n}`,
  comments: (n) => `Comments (${n})`,
  moreOptions: "More options",
  share: "Share",
  report: "Report",
  loading: "Loading community feed…",
  offline: "Offline — new posts, comments, and reactions will not publish.",
  unavailableTitle: "Feed unavailable",
  emptyTitle: "Your squad is quiet",
  emptyBody: "Post a check-in to start the Feed. Training metrics live on Dashboard — never here.",
  postToFeed: "Post to feed"
};

export const FEED_COPY: Record<Lang, FeedCopy> = {
  en,
  pt: {
    discover: "Descobrir atletas e treinadores",
    kudos: (n) => (n === 1 ? "1 kudo" : `${n} kudos`),
    react: (e, n) => `Reagir ${e}, ${n}`,
    comments: (n) => `Comentários (${n})`,
    moreOptions: "Mais opções",
    share: "Partilhar",
    report: "Denunciar",
    loading: "A carregar o feed…",
    offline: "Sem ligação — publicações, comentários e reações novas não serão publicados.",
    unavailableTitle: "Feed indisponível",
    emptyTitle: "A tua equipa está calada",
    emptyBody: "Publica um check-in para começar o Feed. As métricas de treino vivem no Painel, nunca aqui.",
    postToFeed: "Publicar no feed"
  },
  es: {
    ...en,
    discover: "Descubrir atletas y entrenadores",
    react: (e, n) => `Reaccionar ${e}, ${n}`,
    comments: (n) => `Comentarios (${n})`,
    moreOptions: "Más opciones",
    share: "Compartir",
    report: "Denunciar",
    loading: "Cargando el feed…",
    unavailableTitle: "Feed no disponible",
    emptyTitle: "Tu equipo está en silencio",
    offline: "Sin conexión: las publicaciones, comentarios y reacciones nuevas no se publicarán.",
    emptyBody: "Publica un check-in para empezar el Feed. Las métricas de entrenamiento viven en el Panel, nunca aquí.",
    postToFeed: "Publicar"
  },
  fr: {
    ...en,
    discover: "Découvrir athlètes et coachs",
    react: (e, n) => `Réagir ${e}, ${n}`,
    comments: (n) => `Commentaires (${n})`,
    moreOptions: "Plus d'options",
    share: "Partager",
    report: "Signaler",
    loading: "Chargement du fil…",
    unavailableTitle: "Fil indisponible",
    emptyTitle: "Ton équipe est silencieuse",
    offline: "Hors ligne : les nouvelles publications, commentaires et réactions ne seront pas publiés.",
    emptyBody: "Publie un check-in pour lancer le fil. Les métriques d'entraînement restent dans le tableau de bord, jamais ici.",
    postToFeed: "Publier"
  },
  de: {
    ...en,
    discover: "Athleten und Coaches entdecken",
    react: (e, n) => `Reagieren ${e}, ${n}`,
    comments: (n) => `Kommentare (${n})`,
    moreOptions: "Weitere Optionen",
    share: "Teilen",
    report: "Melden",
    loading: "Feed wird geladen…",
    unavailableTitle: "Feed nicht verfügbar",
    emptyTitle: "Dein Team ist still",
    offline: "Offline – neue Beiträge, Kommentare und Reaktionen werden nicht veröffentlicht.",
    emptyBody: "Poste einen Check-in, um den Feed zu starten. Trainingsmetriken gehören ins Dashboard, nie hierher.",
    postToFeed: "Posten"
  },
  it: {
    ...en,
    discover: "Scopri atleti e coach",
    react: (e, n) => `Reagisci ${e}, ${n}`,
    comments: (n) => `Commenti (${n})`,
    moreOptions: "Altre opzioni",
    share: "Condividi",
    report: "Segnala",
    loading: "Caricamento del feed…",
    unavailableTitle: "Feed non disponibile",
    emptyTitle: "La tua squadra è silenziosa",
    offline: "Offline: nuovi post, commenti e reazioni non verranno pubblicati.",
    emptyBody: "Pubblica un check-in per avviare il feed. Le metriche di allenamento restano nella dashboard, mai qui.",
    postToFeed: "Pubblica"
  }
};

export function feedCopy(lang: Lang): FeedCopy {
  return FEED_COPY[lang] ?? FEED_COPY.pt;
}

/* ── Post meta line (sport · age · kind): the repository returns English tokens. ── */

const AGO_RE = /^(\d+)\s*([mhdw])\s+ago$/i;

const AGO_FMT: Record<Lang, { now: string; unit: (n: number, u: "m" | "h" | "d" | "w") => string }> = {
  en: { now: "just now", unit: (n, u) => `${n}${u} ago` },
  pt: { now: "agora mesmo", unit: (n, u) => `há ${n} ${u === "m" ? "min" : u === "h" ? "h" : u === "d" ? (n === 1 ? "dia" : "dias") : "sem"}` },
  es: { now: "ahora mismo", unit: (n, u) => `hace ${n} ${u === "m" ? "min" : u === "h" ? "h" : u === "d" ? (n === 1 ? "día" : "días") : "sem"}` },
  fr: { now: "à l’instant", unit: (n, u) => `il y a ${n} ${u === "m" ? "min" : u === "h" ? "h" : u === "d" ? "j" : "sem"}` },
  de: { now: "gerade eben", unit: (n, u) => `vor ${n} ${u === "m" ? "Min." : u === "h" ? "Std." : u === "d" ? (n === 1 ? "Tag" : "Tagen") : "Wo."}` },
  it: { now: "proprio ora", unit: (n, u) => `${n} ${u === "m" ? "min" : u === "h" ? "h" : u === "d" ? (n === 1 ? "giorno" : "giorni") : "sett."} fa` }
};

/** "32h ago" / "just now" from the repository → localized; unknown shapes pass through. */
export function localizeAgo(raw: string, lang: Lang): string {
  const fmt = AGO_FMT[lang] ?? AGO_FMT.pt;
  if (/^just now$/i.test(raw.trim())) return fmt.now;
  const m = AGO_RE.exec(raw.trim());
  if (!m) return raw;
  return fmt.unit(Number(m[1]), m[2].toLowerCase() as "m" | "h" | "d" | "w");
}

const KIND: Record<Lang, Record<string, string>> = {
  en: { PR: "PR", "Check-in": "Check-in", "Before/After": "Before/After", Race: "Race", Question: "Question" },
  pt: { PR: "Recorde", "Check-in": "Check-in", "Before/After": "Antes/Depois", Race: "Prova", Question: "Pergunta" },
  es: { PR: "Récord", "Check-in": "Check-in", "Before/After": "Antes/Después", Race: "Carrera", Question: "Pregunta" },
  fr: { PR: "Record", "Check-in": "Check-in", "Before/After": "Avant/Après", Race: "Course", Question: "Question" },
  de: { PR: "Bestzeit", "Check-in": "Check-in", "Before/After": "Vorher/Nachher", Race: "Wettkampf", Question: "Frage" },
  it: { PR: "Record", "Check-in": "Check-in", "Before/After": "Prima/Dopo", Race: "Gara", Question: "Domanda" }
};

export function localizePostKind(kind: string, lang: Lang): string {
  return (KIND[lang] ?? KIND.pt)[kind] ?? kind;
}

const SPORT: Record<Lang, Record<string, string>> = {
  en: {},
  pt: { Yoga: "Ioga", Strength: "Força", Surf: "Surf", Climbing: "Escalada", "Martial Arts": "Artes marciais", Running: "Corrida", Swimming: "Natação", Cycling: "Ciclismo", CrossFit: "CrossFit", Boxing: "Boxe" },
  es: { Yoga: "Yoga", Strength: "Fuerza", Surf: "Surf", Climbing: "Escalada", "Martial Arts": "Artes marciales", Running: "Running", Swimming: "Natación", Cycling: "Ciclismo", CrossFit: "CrossFit", Boxing: "Boxeo" },
  fr: { Yoga: "Yoga", Strength: "Force", Surf: "Surf", Climbing: "Escalade", "Martial Arts": "Arts martiaux", Running: "Course à pied", Swimming: "Natation", Cycling: "Cyclisme", CrossFit: "CrossFit", Boxing: "Boxe" },
  de: { Yoga: "Yoga", Strength: "Kraft", Surf: "Surfen", Climbing: "Klettern", "Martial Arts": "Kampfsport", Running: "Laufen", Swimming: "Schwimmen", Cycling: "Radfahren", CrossFit: "CrossFit", Boxing: "Boxen" },
  it: { Yoga: "Yoga", Strength: "Forza", Surf: "Surf", Climbing: "Arrampicata", "Martial Arts": "Arti marziali", Running: "Corsa", Swimming: "Nuoto", Cycling: "Ciclismo", CrossFit: "CrossFit", Boxing: "Boxe" }
};

export function localizeSport(sport: string, lang: Lang): string {
  return (SPORT[lang] ?? SPORT.pt)[sport] ?? sport;
}
