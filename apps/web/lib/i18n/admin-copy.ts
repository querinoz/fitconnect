import type { Lang } from "./types";

/** Admin area copy (pages, nav, error). Placeholders: {n}, {p}, {date}, {name}, {amount}. */
export type AdminCopy = {
  eyebrow: string;
  navAria: string;
  brand: string;
  navOverview: string;
  navCoaches: string;
  navAthletes: string;
  navPayments: string;
  navAnalytics: string;
  overviewTitle: string;
  overviewLive: string;
  overviewUnavailable: string;
  sourceDatabase: string;
  sourceUnavailable: string;
  tilePaidAthletes: string;
  tileCoachCapabilities: string;
  tileSubscriptionVolume: string;
  tilePaidSessions: string;
  tileGoalCompletion: string;
  tilePendingVerifications: string;
  analyticsTitle: string;
  analyticsLive: string;
  analyticsEmpty: string;
  events: string;
  ofSignup: string;
  funnelSignup: string;
  funnelOnboarding: string;
  funnelIntro: string;
  funnelPaid: string;
  athletesTitle: string;
  athletesSubtitle: string;
  athletesEmpty: string;
  colUser: string;
  colPlan: string;
  colStatus: string;
  verificationTitle: string;
  verificationSubtitle: string;
  verificationEmpty: string;
  submittedOn: string;
  approve: string;
  markReviewing: string;
  reject: string;
  approvedToastTitle: string;
  approvedToastBody: string;
  stApproved: string;
  stRejected: string;
  stUnderReview: string;
  stPending: string;
  stActive: string;
  stTrialing: string;
  stCanceled: string;
  stPastDue: string;
  stSucceeded: string;
  stPaid: string;
  stFailed: string;
  stRefunded: string;
  paymentsTitle: string;
  paymentsEmptySubtitle: string;
  paymentsSubtitle: string;
  paymentsEmptyBody: string;
  errorTitle: string;
  errorBody: string;
  retry: string;
  adminHome: string;
};

export const ADMIN_COPY: Record<Lang, AdminCopy> = {
  pt: {
    eyebrow: "Administração",
    navAria: "Secções de administração",
    brand: "FitConnect · Administração",
    navOverview: "Resumo",
    navCoaches: "Treinadores",
    navAthletes: "Atletas",
    navPayments: "Pagamentos",
    navAnalytics: "Análise",
    overviewTitle: "Resumo",
    overviewLive: "Contagens reais da base de dados, sem dados de exemplo",
    overviewUnavailable: "Base de dados indisponível: a mostrar zeros, não KPIs de exemplo",
    sourceDatabase: "base de dados",
    sourceUnavailable: "indisponível",
    tilePaidAthletes: "Atletas pagantes",
    tileCoachCapabilities: "Treinadores com plano",
    tileSubscriptionVolume: "Volume de subscrições registado",
    tilePaidSessions: "Sessões pagas (7 dias)",
    tileGoalCompletion: "Objetivos concluídos",
    tilePendingVerifications: "Verificações pendentes",
    analyticsTitle: "Análise do produto",
    analyticsLive: "Contagens de eventos próprios (analytics_events)",
    analyticsEmpty: "Ainda não há eventos registados",
    events: "{n} eventos",
    ofSignup: "{p}% dos registos",
    funnelSignup: "Registo",
    funnelOnboarding: "Onboarding concluído",
    funnelIntro: "Introdução gratuita marcada",
    funnelPaid: "Sessão paga",
    athletesTitle: "Atletas",
    athletesSubtitle: "Subscrições na base de dados real",
    athletesEmpty: "Ainda não há subscrições.",
    colUser: "Utilizador",
    colPlan: "Plano",
    colStatus: "Estado",
    verificationTitle: "Verificação de treinadores",
    verificationSubtitle: "Revê os treinadores pendentes e aprova ou rejeita as candidaturas",
    verificationEmpty: "Não há pedidos de verificação.",
    submittedOn: "submetido a {date}",
    approve: "Aprovar",
    markReviewing: "Marcar em revisão",
    reject: "Rejeitar",
    approvedToastTitle: "Treinador aprovado",
    approvedToastBody: "{name} já pode receber marcações.",
    stApproved: "Aprovado",
    stRejected: "Rejeitado",
    stUnderReview: "Em revisão",
    stPending: "Pendente",
    stActive: "Ativa",
    stTrialing: "Em período de teste",
    stCanceled: "Cancelada",
    stPastDue: "Pagamento em atraso",
    stSucceeded: "Concluído",
    stPaid: "Pago",
    stFailed: "Falhou",
    stRefunded: "Reembolsado",
    paymentsTitle: "Pagamentos",
    paymentsEmptySubtitle: "Ainda não há transações",
    paymentsSubtitle: "Volume registado {amount} · {n} pendentes",
    paymentsEmptyBody: "Os pagamentos aparecem aqui depois de os webhooks do Stripe os guardarem.",
    errorTitle: "Erro no painel de administração",
    errorBody: "Não foi possível mostrar esta secção. Tenta novamente.",
    retry: "Tentar novamente",
    adminHome: "Início da administração"
  },
  en: {
    eyebrow: "Admin",
    navAria: "Admin sections",
    brand: "FitConnect Admin",
    navOverview: "Overview",
    navCoaches: "Coaches",
    navAthletes: "Athletes",
    navPayments: "Payments",
    navAnalytics: "Analytics",
    overviewTitle: "Overview",
    overviewLive: "Live database counts, never seeded",
    overviewUnavailable: "Database unavailable: showing zeros, not demo KPIs",
    sourceDatabase: "database",
    sourceUnavailable: "unavailable",
    tilePaidAthletes: "Paid athletes",
    tileCoachCapabilities: "Coach capabilities",
    tileSubscriptionVolume: "Recorded subscription volume",
    tilePaidSessions: "Paid sessions (7d)",
    tileGoalCompletion: "Goal completion",
    tilePendingVerifications: "Pending verifications",
    analyticsTitle: "Product analytics",
    analyticsLive: "First-party event counts (analytics_events)",
    analyticsEmpty: "No first-party events recorded yet",
    events: "{n} events",
    ofSignup: "{p}% of signups",
    funnelSignup: "Signup",
    funnelOnboarding: "Onboarding complete",
    funnelIntro: "Free intro booked",
    funnelPaid: "Paid session",
    athletesTitle: "Athletes",
    athletesSubtitle: "Subscription rows from the live database",
    athletesEmpty: "No subscription rows yet.",
    colUser: "User",
    colPlan: "Plan",
    colStatus: "Status",
    verificationTitle: "Coach verification",
    verificationSubtitle: "Review pending coaches and approve or reject applications",
    verificationEmpty: "No verification cases.",
    submittedOn: "submitted {date}",
    approve: "Approve",
    markReviewing: "Mark reviewing",
    reject: "Reject",
    approvedToastTitle: "Coach approved",
    approvedToastBody: "{name} can now receive bookings.",
    stApproved: "Approved",
    stRejected: "Rejected",
    stUnderReview: "Under review",
    stPending: "Pending",
    stActive: "Active",
    stTrialing: "Trialing",
    stCanceled: "Canceled",
    stPastDue: "Past due",
    stSucceeded: "Succeeded",
    stPaid: "Paid",
    stFailed: "Failed",
    stRefunded: "Refunded",
    paymentsTitle: "Payments",
    paymentsEmptySubtitle: "No payment transactions yet",
    paymentsSubtitle: "Recorded volume {amount} · {n} pending",
    paymentsEmptyBody: "Live checkout events appear here after Stripe webhooks persist.",
    errorTitle: "Admin panel error",
    errorBody: "This section could not be shown. Please try again.",
    retry: "Retry",
    adminHome: "Admin home"
  },
  es: {
    eyebrow: "Administración",
    navAria: "Secciones de administración",
    brand: "FitConnect · Administración",
    navOverview: "Resumen",
    navCoaches: "Entrenadores",
    navAthletes: "Atletas",
    navPayments: "Pagos",
    navAnalytics: "Analítica",
    overviewTitle: "Resumen",
    overviewLive: "Recuentos reales de la base de datos, sin datos de ejemplo",
    overviewUnavailable: "Base de datos no disponible: se muestran ceros, no KPIs de ejemplo",
    sourceDatabase: "base de datos",
    sourceUnavailable: "no disponible",
    tilePaidAthletes: "Atletas de pago",
    tileCoachCapabilities: "Entrenadores con plan",
    tileSubscriptionVolume: "Volumen de suscripciones registrado",
    tilePaidSessions: "Sesiones pagadas (7 días)",
    tileGoalCompletion: "Objetivos cumplidos",
    tilePendingVerifications: "Verificaciones pendientes",
    analyticsTitle: "Analítica del producto",
    analyticsLive: "Recuentos de eventos propios (analytics_events)",
    analyticsEmpty: "Aún no hay eventos registrados",
    events: "{n} eventos",
    ofSignup: "{p}% de los registros",
    funnelSignup: "Registro",
    funnelOnboarding: "Onboarding completado",
    funnelIntro: "Introducción gratuita reservada",
    funnelPaid: "Sesión pagada",
    athletesTitle: "Atletas",
    athletesSubtitle: "Suscripciones de la base de datos real",
    athletesEmpty: "Aún no hay suscripciones.",
    colUser: "Usuario",
    colPlan: "Plan",
    colStatus: "Estado",
    verificationTitle: "Verificación de entrenadores",
    verificationSubtitle: "Revisa los entrenadores pendientes y aprueba o rechaza las solicitudes",
    verificationEmpty: "No hay solicitudes de verificación.",
    submittedOn: "enviado el {date}",
    approve: "Aprobar",
    markReviewing: "Marcar en revisión",
    reject: "Rechazar",
    approvedToastTitle: "Entrenador aprobado",
    approvedToastBody: "{name} ya puede recibir reservas.",
    stApproved: "Aprobado",
    stRejected: "Rechazado",
    stUnderReview: "En revisión",
    stPending: "Pendiente",
    stActive: "Activa",
    stTrialing: "En prueba",
    stCanceled: "Cancelada",
    stPastDue: "Pago atrasado",
    stSucceeded: "Completado",
    stPaid: "Pagado",
    stFailed: "Fallido",
    stRefunded: "Reembolsado",
    paymentsTitle: "Pagos",
    paymentsEmptySubtitle: "Aún no hay transacciones",
    paymentsSubtitle: "Volumen registrado {amount} · {n} pendientes",
    paymentsEmptyBody: "Los pagos aparecen aquí cuando los webhooks de Stripe los guardan.",
    errorTitle: "Error en el panel de administración",
    errorBody: "No se ha podido mostrar esta sección. Inténtalo de nuevo.",
    retry: "Reintentar",
    adminHome: "Inicio de administración"
  },
  fr: {
    eyebrow: "Administration",
    navAria: "Sections d’administration",
    brand: "FitConnect · Administration",
    navOverview: "Vue d’ensemble",
    navCoaches: "Coachs",
    navAthletes: "Athlètes",
    navPayments: "Paiements",
    navAnalytics: "Analyses",
    overviewTitle: "Vue d’ensemble",
    overviewLive: "Comptes réels de la base, jamais simulés",
    overviewUnavailable: "Base indisponible : zéros affichés, pas de KPI de démo",
    sourceDatabase: "base de données",
    sourceUnavailable: "indisponible",
    tilePaidAthletes: "Athlètes payants",
    tileCoachCapabilities: "Coachs avec offre",
    tileSubscriptionVolume: "Volume d’abonnements enregistré",
    tilePaidSessions: "Séances payées (7 j)",
    tileGoalCompletion: "Objectifs atteints",
    tilePendingVerifications: "Vérifications en attente",
    analyticsTitle: "Analyses produit",
    analyticsLive: "Événements first-party (analytics_events)",
    analyticsEmpty: "Aucun événement enregistré pour l’instant",
    events: "{n} événements",
    ofSignup: "{p} % des inscriptions",
    funnelSignup: "Inscription",
    funnelOnboarding: "Onboarding terminé",
    funnelIntro: "Intro gratuite réservée",
    funnelPaid: "Séance payée",
    athletesTitle: "Athlètes",
    athletesSubtitle: "Abonnements de la base réelle",
    athletesEmpty: "Aucun abonnement pour l’instant.",
    colUser: "Utilisateur",
    colPlan: "Offre",
    colStatus: "Statut",
    verificationTitle: "Vérification des coachs",
    verificationSubtitle: "Examinez les coachs en attente et approuvez ou refusez les candidatures",
    verificationEmpty: "Aucune demande de vérification.",
    submittedOn: "soumis le {date}",
    approve: "Approuver",
    markReviewing: "Marquer en examen",
    reject: "Refuser",
    approvedToastTitle: "Coach approuvé",
    approvedToastBody: "{name} peut maintenant recevoir des réservations.",
    stApproved: "Approuvé",
    stRejected: "Refusé",
    stUnderReview: "En examen",
    stPending: "En attente",
    stActive: "Actif",
    stTrialing: "Essai",
    stCanceled: "Annulé",
    stPastDue: "Paiement en retard",
    stSucceeded: "Réussi",
    stPaid: "Payé",
    stFailed: "Échoué",
    stRefunded: "Remboursé",
    paymentsTitle: "Paiements",
    paymentsEmptySubtitle: "Aucune transaction pour l’instant",
    paymentsSubtitle: "Volume enregistré {amount} · {n} en attente",
    paymentsEmptyBody: "Les paiements apparaissent ici une fois enregistrés par les webhooks Stripe.",
    errorTitle: "Erreur du panneau d’administration",
    errorBody: "Impossible d’afficher cette section. Réessayez.",
    retry: "Réessayer",
    adminHome: "Accueil administration"
  },
  de: {
    eyebrow: "Verwaltung",
    navAria: "Verwaltungsbereiche",
    brand: "FitConnect · Verwaltung",
    navOverview: "Übersicht",
    navCoaches: "Coaches",
    navAthletes: "Athleten",
    navPayments: "Zahlungen",
    navAnalytics: "Analysen",
    overviewTitle: "Übersicht",
    overviewLive: "Echte Datenbankwerte, nie simuliert",
    overviewUnavailable: "Datenbank nicht verfügbar: Nullen statt Demo-KPIs",
    sourceDatabase: "Datenbank",
    sourceUnavailable: "nicht verfügbar",
    tilePaidAthletes: "Zahlende Athleten",
    tileCoachCapabilities: "Coaches mit Plan",
    tileSubscriptionVolume: "Erfasstes Abo-Volumen",
    tilePaidSessions: "Bezahlte Einheiten (7 T)",
    tileGoalCompletion: "Erreichte Ziele",
    tilePendingVerifications: "Offene Verifizierungen",
    analyticsTitle: "Produktanalysen",
    analyticsLive: "Eigene Ereignisse (analytics_events)",
    analyticsEmpty: "Noch keine Ereignisse erfasst",
    events: "{n} Ereignisse",
    ofSignup: "{p} % der Registrierungen",
    funnelSignup: "Registrierung",
    funnelOnboarding: "Onboarding abgeschlossen",
    funnelIntro: "Kostenloses Intro gebucht",
    funnelPaid: "Bezahlte Einheit",
    athletesTitle: "Athleten",
    athletesSubtitle: "Abos aus der Live-Datenbank",
    athletesEmpty: "Noch keine Abos.",
    colUser: "Nutzer",
    colPlan: "Plan",
    colStatus: "Status",
    verificationTitle: "Coach-Verifizierung",
    verificationSubtitle: "Prüfe offene Coaches und genehmige oder lehne Bewerbungen ab",
    verificationEmpty: "Keine Verifizierungsanfragen.",
    submittedOn: "eingereicht am {date}",
    approve: "Genehmigen",
    markReviewing: "Als in Prüfung markieren",
    reject: "Ablehnen",
    approvedToastTitle: "Coach genehmigt",
    approvedToastBody: "{name} kann jetzt Buchungen erhalten.",
    stApproved: "Genehmigt",
    stRejected: "Abgelehnt",
    stUnderReview: "In Prüfung",
    stPending: "Offen",
    stActive: "Aktiv",
    stTrialing: "Testphase",
    stCanceled: "Gekündigt",
    stPastDue: "Zahlung überfällig",
    stSucceeded: "Erfolgreich",
    stPaid: "Bezahlt",
    stFailed: "Fehlgeschlagen",
    stRefunded: "Erstattet",
    paymentsTitle: "Zahlungen",
    paymentsEmptySubtitle: "Noch keine Transaktionen",
    paymentsSubtitle: "Erfasstes Volumen {amount} · {n} offen",
    paymentsEmptyBody: "Zahlungen erscheinen hier, sobald Stripe-Webhooks sie speichern.",
    errorTitle: "Fehler im Verwaltungsbereich",
    errorBody: "Dieser Bereich konnte nicht angezeigt werden. Bitte versuch es erneut.",
    retry: "Erneut versuchen",
    adminHome: "Verwaltung Start"
  },
  it: {
    eyebrow: "Amministrazione",
    navAria: "Sezioni di amministrazione",
    brand: "FitConnect · Amministrazione",
    navOverview: "Panoramica",
    navCoaches: "Coach",
    navAthletes: "Atleti",
    navPayments: "Pagamenti",
    navAnalytics: "Analisi",
    overviewTitle: "Panoramica",
    overviewLive: "Conteggi reali dal database, mai simulati",
    overviewUnavailable: "Database non disponibile: zeri, non KPI demo",
    sourceDatabase: "database",
    sourceUnavailable: "non disponibile",
    tilePaidAthletes: "Atleti paganti",
    tileCoachCapabilities: "Coach con piano",
    tileSubscriptionVolume: "Volume abbonamenti registrato",
    tilePaidSessions: "Sessioni pagate (7 g)",
    tileGoalCompletion: "Obiettivi raggiunti",
    tilePendingVerifications: "Verifiche in attesa",
    analyticsTitle: "Analisi del prodotto",
    analyticsLive: "Eventi first-party (analytics_events)",
    analyticsEmpty: "Ancora nessun evento registrato",
    events: "{n} eventi",
    ofSignup: "{p}% delle iscrizioni",
    funnelSignup: "Iscrizione",
    funnelOnboarding: "Onboarding completato",
    funnelIntro: "Intro gratuita prenotata",
    funnelPaid: "Sessione pagata",
    athletesTitle: "Atleti",
    athletesSubtitle: "Abbonamenti dal database reale",
    athletesEmpty: "Ancora nessun abbonamento.",
    colUser: "Utente",
    colPlan: "Piano",
    colStatus: "Stato",
    verificationTitle: "Verifica coach",
    verificationSubtitle: "Esamina i coach in attesa e approva o rifiuta le candidature",
    verificationEmpty: "Nessuna richiesta di verifica.",
    submittedOn: "inviato il {date}",
    approve: "Approva",
    markReviewing: "Segna in revisione",
    reject: "Rifiuta",
    approvedToastTitle: "Coach approvato",
    approvedToastBody: "{name} ora può ricevere prenotazioni.",
    stApproved: "Approvato",
    stRejected: "Rifiutato",
    stUnderReview: "In revisione",
    stPending: "In attesa",
    stActive: "Attivo",
    stTrialing: "In prova",
    stCanceled: "Annullato",
    stPastDue: "Pagamento in ritardo",
    stSucceeded: "Riuscito",
    stPaid: "Pagato",
    stFailed: "Non riuscito",
    stRefunded: "Rimborsato",
    paymentsTitle: "Pagamenti",
    paymentsEmptySubtitle: "Ancora nessuna transazione",
    paymentsSubtitle: "Volume registrato {amount} · {n} in attesa",
    paymentsEmptyBody: "I pagamenti compaiono qui dopo che i webhook di Stripe li salvano.",
    errorTitle: "Errore nel pannello di amministrazione",
    errorBody: "Impossibile mostrare questa sezione. Riprova.",
    retry: "Riprova",
    adminHome: "Home amministrazione"
  }
};

/** Replace {name} placeholders. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));
}

const STATUS_KEY: Record<string, keyof AdminCopy> = {
  approved: "stApproved", rejected: "stRejected", under_review: "stUnderReview", pending: "stPending",
  active: "stActive", trialing: "stTrialing", canceled: "stCanceled", cancelled: "stCanceled", past_due: "stPastDue",
  succeeded: "stSucceeded", paid: "stPaid", failed: "stFailed", refunded: "stRefunded"
};

/** Human label for a subscription / payment / verification status; unknown codes lose underscores. */
export function adminStatus(copy: AdminCopy, status: string): string {
  const key = STATUS_KEY[status.toLowerCase()];
  return key ? copy[key] : status.replace(/_/g, " ").toLowerCase();
}

const FUNNEL_KEY: Record<string, keyof AdminCopy> = {
  Signup: "funnelSignup", "Onboarding complete": "funnelOnboarding", "Free intro booked": "funnelIntro", "Paid session": "funnelPaid"
};

export function funnelLabel(copy: AdminCopy, label: string): string {
  const key = FUNNEL_KEY[label];
  return key ? copy[key] : label;
}
