/**
 * Canonical menu for the desktop sidebar and the mobile Mais sheet.
 *
 * Every static authenticated page under `apps/web/app` has an entry here.
 * The route-coverage test fails when a new page is missing.
 * The four-item Zenith dock stays in `getShellNavItems` and is not this list.
 * Social is not a fifth dock tab.
 */
import type { LucideIcon } from "lucide-react";
import {
  Activity,
  Apple,
  BadgeCheck,
  Bell,
  BookOpen,
  Calendar,
  CreditCard,
  Dumbbell,
  Home,
  Inbox,
  LayoutDashboard,
  Layers,
  LifeBuoy,
  LineChart,
  Map as MapIcon,
  Medal,
  Settings,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  UserRound,
  Users,
  UsersRound,
  Watch
} from "lucide-react";
import type { Lang } from "@/lib/i18n";
import type { UserRole } from "@/lib/auth";

export const FEED_NOTIFICATIONS_HREF = "/notifications" as const;

export const MAIS_TRIGGER_LABEL = "Mais";

export type MenuGroupId =
  | "today"
  | "nutrition"
  | "training"
  | "people"
  | "account"
  | "coach"
  | "admin";

export type MenuItem = {
  id: string;
  label: string;
  icon: LucideIcon;
  href?: string;
  action?: "open-persona";
};

export type MenuGroup = {
  id: MenuGroupId;
  label: string;
  items: MenuItem[];
};

type Feature = {
  id: string;
  group: MenuGroupId;
  href?: string;
  action?: "open-persona";
  icon: LucideIcon;
  /** Roles that can open the page. Admin always sees every feature. */
  roles: readonly UserRole[];
  labels: Record<Lang, string>;
};

function L(
  pt: string,
  en: string,
  es: string,
  fr: string,
  de: string,
  it: string
): Record<Lang, string> {
  return { pt, en, es, fr, de, it };
}

/**
 * Non-destinations. Each entry needs a reason.
 * Dynamic records are opened from a listed parent and have no stable id.
 * Auth, marketing, and legal pages are not in-app features.
 */
export const MENU_ROUTE_EXCLUSIONS: readonly { route: string; reason: string }[] = [
  {
    route: "/ascend",
    reason:
      "Canva ASCEND on every viewport. The menu's Ascend item (/dashboard) shows the same screen on small screens; the Persona radial (Insights) opens /ascend."
  },
  {
    route: "/sessions/[id]/room",
    reason: "Live room for one session, opened from /sessions or /coach/sessions."
  },
  {
    route: "/coach/athletes/[id]",
    reason: "One athlete, opened from /coach/roster."
  },
  {
    route: "/coach/athletes/[id]/plan",
    reason: "Plan editor for one athlete, opened from the athlete page."
  },
  {
    route: "/programs/[id]",
    reason: "One program, opened from /programs."
  },
  {
    route: "/trainer/[id]",
    reason: "One trainer profile, opened from /trainer or /discover."
  },
  {
    route: "/landing/[lang]",
    reason: "Locale rewrite of the public landing page."
  },
  { route: "/", reason: "Public marketing landing, not an authenticated feature." },
  {
    route: "/settings",
    reason: "Index redirect to /settings/appearance; the menu lists each settings page."
  },
  { route: "/brand", reason: "Brand specimen, not an authenticated feature." },
  { route: "/app/mobile", reason: "Signed-out mobile demo launcher." },
  { route: "/signin", reason: "Authentication screen, not an in-app feature." },
  { route: "/signup", reason: "Authentication screen, not an in-app feature." },
  { route: "/pricing", reason: "Public pricing page, not an in-app feature." },
  { route: "/terms", reason: "Public legal page, not an in-app feature." },
  {
    route: "/privacy",
    reason: "Public legal page. In-app privacy is /settings/privacy."
  },
  { route: "/methodology", reason: "Marketing methodology." },
  { route: "/investors", reason: "Marketing investors page." },
  { route: "/ios", reason: "Public install marketing page, not an in-app feature." },
  { route: "/mobile", reason: "Public mobile marketing page, not an in-app feature." },
  { route: "/onboarding/athlete", reason: "Signup onboarding, not an in-app destination." },
  { route: "/onboarding/coach", reason: "Signup onboarding, not an in-app destination." }
];

const ALL: readonly UserRole[] = ["athlete", "coach", "admin"];
const ATHLETE: readonly UserRole[] = ["athlete", "admin"];
const COACH: readonly UserRole[] = ["coach", "admin"];
const SHARED: readonly UserRole[] = ["athlete", "coach", "admin"];

const FEATURES: readonly Feature[] = [
  {
    id: "dashboard",
    group: "today",
    href: "/dashboard",
    icon: Trophy,
    roles: ATHLETE,
    labels: L(
      "Ascend · Painel",
      "Athlete OS · Ascend",
      "Athlete OS · Ascend",
      "Athlete OS · Ascend",
      "Athlete OS · Ascend",
      "Athlete OS · Ascend"
    )
  },
  {
    id: "train",
    group: "today",
    href: "/train",
    icon: Dumbbell,
    roles: ATHLETE,
    labels: L("Treinar", "Train", "Entrenar", "Entraîner", "Trainieren", "Allenati")
  },
  {
    id: "fight-mode",
    group: "today",
    href: "/train?sport=martial_arts",
    icon: Swords,
    roles: ATHLETE,
    labels: L("Modo combate", "Fight Mode", "Modo combate", "Fight Mode", "Fight Mode", "Fight Mode")
  },
  {
    id: "feed",
    group: "today",
    href: "/feed",
    icon: Home,
    roles: ATHLETE,
    labels: L("Feed", "Feed", "Feed", "Feed", "Feed", "Feed")
  },
  {
    id: "map",
    group: "today",
    href: "/map",
    icon: MapIcon,
    roles: ATHLETE,
    labels: L("Mapa", "Map", "Mapa", "Carte", "Karte", "Mappa")
  },
  {
    id: "insights",
    group: "today",
    href: "/insights",
    icon: LineChart,
    roles: ATHLETE,
    labels: L("Análises", "Insights", "Análisis", "Insights", "Insights", "Insights")
  },
  {
    id: "nutrition",
    group: "nutrition",
    href: "/nutrition",
    icon: Apple,
    roles: ATHLETE,
    labels: L("Nutrição", "Nutrition", "Nutrición", "Nutrition", "Ernährung", "Nutrizione")
  },
  {
    id: "meals",
    group: "nutrition",
    href: "/nutrition/meals",
    icon: Apple,
    roles: ATHLETE,
    labels: L("Refeições", "Meals", "Comidas", "Repas", "Mahlzeiten", "Pasti")
  },
  {
    id: "grocery",
    group: "nutrition",
    href: "/nutrition/grocery",
    icon: Apple,
    roles: ATHLETE,
    labels: L("Compras", "Grocery", "Compra", "Courses", "Einkauf", "Spesa")
  },
  {
    id: "recipes",
    group: "nutrition",
    href: "/nutrition/recipes",
    icon: BookOpen,
    roles: ATHLETE,
    labels: L("Receitas", "Recipes", "Recetas", "Recettes", "Rezepte", "Ricette")
  },
  {
    id: "sport-identity",
    group: "nutrition",
    href: "/profile#sport-identity",
    icon: Activity,
    roles: ATHLETE,
    labels: L(
      "Identidade desportiva",
      "Sport identity",
      "Identidad deportiva",
      "Identité sportive",
      "Sportidentität",
      "Identità sportiva"
    )
  },
  {
    id: "recovery",
    group: "nutrition",
    href: "/recovery",
    icon: Activity,
    roles: ATHLETE,
    labels: L("Recuperação", "Recovery", "Recuperación", "Récupération", "Regeneration", "Recupero")
  },
  {
    id: "martial-arts",
    group: "training",
    href: "/martial-arts",
    icon: Swords,
    roles: SHARED,
    labels: L(
      "Artes marciais",
      "Martial Arts OS",
      "Artes marciales",
      "Arts martiaux",
      "Kampfsport",
      "Arti marziali"
    )
  },
  {
    id: "sessions",
    group: "training",
    href: "/sessions",
    icon: Calendar,
    roles: ATHLETE,
    labels: L("Sessões", "Sessions", "Sesiones", "Séances", "Einheiten", "Sessioni")
  },
  {
    id: "achievements",
    group: "training",
    href: "/achievements",
    icon: Medal,
    roles: ATHLETE,
    labels: L("Conquistas", "Achievements", "Logros", "Succès", "Erfolge", "Traguardi")
  },
  {
    id: "community",
    group: "people",
    href: "/community",
    icon: UsersRound,
    roles: ALL,
    labels: L("Comunidade", "Community", "Comunidad", "Communauté", "Community", "Community")
  },
  {
    id: "discover",
    group: "people",
    href: "/discover",
    icon: Users,
    roles: ALL,
    labels: L("Descobrir", "Discover", "Descubrir", "Découvrir", "Entdecken", "Scopri")
  },
  {
    id: "programs",
    group: "people",
    href: "/programs",
    icon: BookOpen,
    roles: ALL,
    labels: L("Programas", "Programs", "Programas", "Programmes", "Programme", "Programmi")
  },
  {
    id: "trainer",
    group: "people",
    href: "/trainer",
    icon: UserRound,
    roles: ALL,
    labels: L("Treinadores", "Trainers", "Entrenadores", "Entraîneurs", "Trainer", "Trainer")
  },
  {
    id: "my-coach",
    group: "people",
    href: "/my-coach",
    icon: UserRound,
    roles: ATHLETE,
    labels: L("O meu coach", "My Coach", "Mi coach", "Mon coach", "Mein Coach", "Il mio coach")
  },
  {
    id: "coaches",
    group: "people",
    href: "/coaches",
    icon: UsersRound,
    roles: ATHLETE,
    labels: L("Coaches", "Coaches", "Coaches", "Coaches", "Coaches", "Coach")
  },
  {
    id: "inbox",
    group: "people",
    href: "/inbox",
    icon: Inbox,
    roles: ATHLETE,
    labels: L("Inbox", "Inbox", "Inbox", "Inbox", "Inbox", "Inbox")
  },
  {
    id: "notifications",
    group: "people",
    href: "/notifications",
    icon: Bell,
    roles: ALL,
    labels: L(
      "Notificações",
      "Notifications",
      "Notificaciones",
      "Notifications",
      "Benachrichtigungen",
      "Notifiche"
    )
  },
  {
    id: "profile",
    group: "account",
    href: "/profile",
    icon: UserRound,
    roles: ATHLETE,
    labels: L("Perfil", "Profile", "Perfil", "Profil", "Profil", "Profilo")
  },
  {
    id: "profile-coach",
    group: "account",
    href: "/profile/coach",
    icon: UserRound,
    roles: ALL,
    labels: L(
      "Perfil de coach",
      "Coach profile",
      "Perfil de coach",
      "Profil coach",
      "Coach-Profil",
      "Profilo coach"
    )
  },
  {
    id: "devices",
    group: "account",
    href: "/settings/wearables",
    icon: Watch,
    roles: ALL,
    labels: L("Dispositivos", "Devices", "Dispositivos", "Appareils", "Geräte", "Dispositivi")
  },
  {
    id: "settings",
    group: "account",
    href: "/settings/appearance",
    icon: Settings,
    roles: ALL,
    labels: L("Definições", "Settings", "Ajustes", "Réglages", "Einstellungen", "Impostazioni")
  },
  {
    id: "privacy",
    group: "account",
    href: "/settings/privacy",
    icon: Shield,
    roles: ALL,
    labels: L("Privacidade", "Privacy", "Privacidad", "Confidentialité", "Privatsphäre", "Privacy")
  },
  {
    id: "help",
    group: "account",
    href: "/help",
    icon: LifeBuoy,
    roles: ALL,
    labels: L("Ajuda", "Help", "Ayuda", "Aide", "Hilfe", "Aiuto")
  },
  {
    id: "zenith-os",
    group: "account",
    href: "/zenith-os",
    icon: Layers,
    roles: ALL,
    labels: L("Zenith OS", "Zenith OS", "Zenith OS", "Zenith OS", "Zenith OS", "Zenith OS")
  },
  {
    id: "persona",
    group: "account",
    action: "open-persona",
    icon: Sparkles,
    roles: ALL,
    labels: L("Persona", "Persona", "Persona", "Persona", "Persona", "Persona")
  },
  {
    id: "coach-dashboard",
    group: "coach",
    href: "/coach/dashboard",
    icon: LayoutDashboard,
    roles: COACH,
    labels: L("Coach OS", "Coach OS", "Coach OS", "Coach OS", "Coach OS", "Coach OS")
  },
  {
    id: "coach-sessions",
    group: "coach",
    href: "/coach/sessions",
    icon: Calendar,
    roles: COACH,
    labels: L("Sessões do coach", "Coach sessions", "Sesiones", "Séances coach", "Coach-Einheiten", "Sessioni coach")
  },
  {
    id: "coach-roster",
    group: "coach",
    href: "/coach/roster",
    icon: Users,
    roles: COACH,
    labels: L("Plantel", "Roster", "Plantel", "Effectif", "Kader", "Rosa")
  },
  {
    id: "coach-inbox",
    group: "coach",
    href: "/coach/inbox",
    icon: Inbox,
    roles: COACH,
    labels: L("Inbox do coach", "Coach inbox", "Inbox coach", "Inbox coach", "Coach-Inbox", "Inbox coach")
  },
  {
    id: "coach-earnings",
    group: "coach",
    href: "/coach/earnings",
    icon: CreditCard,
    roles: COACH,
    labels: L("Ganhos", "Earnings", "Ingresos", "Revenus", "Einnahmen", "Guadagni")
  },
  {
    id: "coach-profile",
    group: "coach",
    href: "/coach/profile",
    icon: BadgeCheck,
    roles: COACH,
    labels: L("Perfil do coach", "Coach profile", "Perfil coach", "Profil coach", "Coach-Profil", "Profilo coach")
  },
  {
    id: "admin",
    group: "admin",
    href: "/admin",
    icon: LayoutDashboard,
    roles: ["admin"],
    labels: L("Admin", "Admin", "Admin", "Admin", "Admin", "Admin")
  },
  {
    id: "admin-coaches",
    group: "admin",
    href: "/admin/coach-verification",
    icon: BadgeCheck,
    roles: ["admin"],
    labels: L("Verificar coaches", "Verify coaches", "Verificar coaches", "Vérifier les coachs", "Coaches prüfen", "Verifica coach")
  },
  {
    id: "admin-athletes",
    group: "admin",
    href: "/admin/athletes",
    icon: Users,
    roles: ["admin"],
    labels: L("Atletas", "Athletes", "Atletas", "Athlètes", "Athleten", "Atleti")
  },
  {
    id: "admin-payments",
    group: "admin",
    href: "/admin/payments",
    icon: CreditCard,
    roles: ["admin"],
    labels: L("Pagamentos", "Payments", "Pagos", "Paiements", "Zahlungen", "Pagamenti")
  },
  {
    id: "admin-analytics",
    group: "admin",
    href: "/admin/analytics",
    icon: LineChart,
    roles: ["admin"],
    labels: L("Analítica", "Analytics", "Analítica", "Analytique", "Analytik", "Analisi")
  }
];

const GROUP_ORDER: readonly MenuGroupId[] = [
  "today",
  "nutrition",
  "training",
  "people",
  "account",
  "coach",
  "admin"
];

/** Ref 1 AI SideBar-style headings — remap existing groups only (no new destinations). */
const GROUP_LABELS: Record<MenuGroupId, Record<Lang, string>> = {
  today: L("Visão geral", "Overview", "Resumen", "Aperçu", "Übersicht", "Panoramica"),
  nutrition: L("Performance", "Performance", "Rendimiento", "Performance", "Leistung", "Performance"),
  training: L("Treino", "Training", "Entreno", "Entraînement", "Training", "Allenamento"),
  people: L("Comunidade", "Community", "Comunidad", "Communauté", "Community", "Community"),
  account: L("Sistema", "System", "Sistema", "Système", "System", "Sistema"),
  coach: L("Workspace", "Workspace", "Workspace", "Workspace", "Workspace", "Workspace"),
  admin: L("Admin", "Admin", "Admin", "Admin", "Admin", "Admin")
};

export function menuPathname(href: string): string {
  const cut = href.search(/[?#]/);
  return cut === -1 ? href : href.slice(0, cut);
}

export function featureVisibleToRole(roles: readonly UserRole[], role: UserRole): boolean {
  if (role === "admin") return true;
  return roles.includes(role);
}

export function getAuthenticatedNavGroups(lang: Lang = "pt", role: UserRole = "athlete"): MenuGroup[] {
  return GROUP_ORDER.map((id) => ({
    id,
    label: GROUP_LABELS[id][lang],
    items: FEATURES.filter((feature) => feature.group === id && featureVisibleToRole(feature.roles, role)).map(
      (feature) => ({
        id: feature.id,
        label: feature.labels[lang],
        icon: feature.icon,
        href: feature.href,
        action: feature.action
      })
    )
  })).filter((group) => group.items.length > 0);
}

export function athleteIaHrefs(lang: Lang = "pt", role: UserRole = "athlete"): string[] {
  return getAuthenticatedNavGroups(lang, role).flatMap((group) =>
    group.items.flatMap((item) => (item.href ? [item.href] : []))
  );
}

/** Every menu href, ignoring role. Used by the route-coverage test. */
export function allMenuHrefs(): string[] {
  return FEATURES.flatMap((feature) => (feature.href ? [feature.href] : []));
}

export function athleteIaCopy(lang: Lang): { sheetTitle: string; close: string } {
  const copy: Record<Lang, { sheetTitle: string; close: string }> = {
    pt: { sheetTitle: "Mais destinos", close: "Fechar" },
    en: { sheetTitle: "More destinations", close: "Close" },
    es: { sheetTitle: "Más destinos", close: "Cerrar" },
    fr: { sheetTitle: "Plus de destinations", close: "Fermer" },
    de: { sheetTitle: "Weitere Ziele", close: "Schließen" },
    it: { sheetTitle: "Altre destinazioni", close: "Chiudi" }
  };
  return copy[lang];
}

export function isAthleteIaHrefActive(pathname: string, href: string): boolean {
  if (href.includes("#") || href.includes("?")) return false;
  const path = menuPathname(href);
  return pathname === path || pathname.startsWith(`${path}/`);
}

/** Longest static menu path that matches, so /nutrition does not stay current on /nutrition/meals. */
export function activeMenuHref(pathname: string, hrefs: readonly string[]): string | null {
  const matches = hrefs
    .filter((href) => isAthleteIaHrefActive(pathname, href))
    .sort((a, b) => menuPathname(b).length - menuPathname(a).length);
  return matches[0] ?? null;
}
