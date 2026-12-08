"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import { AuthGate } from "@/components/auth-gate";
import { useLanguage } from "@/lib/i18n-provider";

type DiscoverCoach = {
  id: string;
  name: string;
  headline?: string;
  city?: string;
  country?: string;
  sports?: string[];
  hourlyRate?: number;
};

type L3 = "pt" | "en" | "es";
const COPY: Record<L3, Record<string, string>> = {
  pt: {
    title: "Marketplace",
    subtitle: "Treinadores do diretório FitConnect. Só mostramos perfis reais.",
    search: "Procurar treinador, modalidade ou cidade",
    all: "Todos",
    loading: "A carregar treinadores…",
    unauth: "Inicia sessão para veres treinadores.",
    unavailable: "O diretório de treinadores está indisponível de momento.",
    failed: "Não foi possível carregar os treinadores.",
    retry: "Tentar outra vez",
    empty: "Ainda não há treinadores no diretório.",
    noMatch: "Nenhum treinador corresponde à pesquisa.",
    sessions: "Ver as minhas marcações",
    perHour: "/h",
    remote: "Remoto",
    open: "Ver perfil de",
    asideTitle: "Marcações",
    asideBody: "O diretório só lista coaches reais. Se estiver vazio, não inventamos perfis."
  },
  en: {
    title: "Marketplace",
    subtitle: "Coaches from the FitConnect directory. Real profiles only.",
    search: "Search coach, sport or city",
    all: "All",
    loading: "Loading coaches…",
    unauth: "Sign in to browse coaches.",
    unavailable: "The coach directory is unavailable right now.",
    failed: "Could not load coaches.",
    retry: "Try again",
    empty: "No coaches in the directory yet.",
    noMatch: "No coach matches your search.",
    sessions: "See my bookings",
    perHour: "/h",
    remote: "Remote",
    open: "Open profile of",
    asideTitle: "Bookings",
    asideBody: "The directory only lists real coaches. If it is empty, we do not invent profiles."
  },
  es: {
    title: "Marketplace",
    subtitle: "Entrenadores del directorio FitConnect. Solo perfiles reales.",
    search: "Buscar entrenador, deporte o ciudad",
    all: "Todos",
    loading: "Cargando entrenadores…",
    unauth: "Inicia sesión para ver entrenadores.",
    unavailable: "El directorio de entrenadores no está disponible ahora.",
    failed: "No se pudieron cargar los entrenadores.",
    retry: "Reintentar",
    empty: "Aún no hay entrenadores en el directorio.",
    noMatch: "Ningún entrenador coincide con la búsqueda.",
    sessions: "Ver mis reservas",
    perHour: "/h",
    remote: "Remoto",
    open: "Abrir perfil de",
    asideTitle: "Reservas",
    asideBody: "El directorio solo lista coaches reales. Si está vacío, no inventamos perfiles."
  }
};

export default function CoachesPage() {
  return (
    <AuthGate roles={["athlete", "admin"]}>
      <CoachesDirectory />
    </AuthGate>
  );
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("") || "?";
}

export function CoachesDirectory() {
  const { lang } = useLanguage();
  const c = COPY[lang === "en" || lang === "es" ? lang : "pt"];
  const [coaches, setCoaches] = useState<DiscoverCoach[]>([]);
  const [source, setSource] = useState<string>("");
  const [error, setError] = useState<"unauth" | "unavailable" | "failed" | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [sport, setSport] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/v1/coaches/discover", { credentials: "include" });
        if (res.status === 401) {
          if (!cancelled) setError("unauth");
          return;
        }
        if (res.status === 503) {
          if (!cancelled) setError("unavailable");
          return;
        }
        if (!res.ok) throw new Error("discover failed");
        const body = (await res.json()) as { coaches: DiscoverCoach[]; source?: string };
        if (!cancelled) {
          setCoaches(body.coaches ?? []);
          setSource(body.source ?? "unknown");
          setError(null);
        }
      } catch {
        if (!cancelled) setError("failed");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  // Filter chips come only from sports the live directory actually lists.
  const sports = useMemo(
    () => Array.from(new Set(coaches.flatMap((x) => x.sports ?? []).filter(Boolean))).slice(0, 8),
    [coaches]
  );
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return coaches.filter((x) => {
      if (sport && !(x.sports ?? []).includes(sport)) return false;
      if (!q) return true;
      return [x.name, x.headline, x.city, ...(x.sports ?? [])].some((v) => v?.toLowerCase().includes(q));
    });
  }, [coaches, query, sport]);

  return (
    <div
      className="mx-auto grid w-full max-w-2xl gap-4 px-4 pb-28 pt-3 lg:max-w-6xl lg:grid-cols-12 lg:items-start lg:gap-6 lg:pb-10"
      data-testid="coaches-directory"
      data-source={source || undefined}
    >
      <div className="space-y-4 lg:col-span-7" data-testid="coaches-directory-primary">
        <header className="eos-surface-plate space-y-1 p-4" data-glass="1" data-testid="coaches-directory-header">
          <h1 className="text-2xl font-bold text-ink-50">{c.title}</h1>
          <p className="text-sm text-ink-300">{c.subtitle}</p>
        </header>

        <label className="eos-surface-plate flex min-h-12 items-center gap-2 px-3" data-glass="1">
          <Search className="h-4 w-4 text-ink-300" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={c.search}
            aria-label={c.search}
            className="h-12 flex-1 bg-transparent text-sm text-ink-50 outline-none placeholder:text-ink-400"
            data-testid="coaches-search"
          />
        </label>

        {sports.length > 0 ? (
          <div className="flex gap-2 overflow-x-auto pb-1" role="tablist">
            {[null, ...sports].map((s) => {
              const active = sport === s;
              return (
                <button
                  key={s ?? "all"}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSport(s)}
                  className={`min-h-9 shrink-0 rounded-full px-4 text-sm font-semibold ${active ? "bg-eos-voltline text-black" : "bg-white/[0.06] text-ink-100"}`}
                >
                  {s ?? c.all}
                </button>
              );
            })}
          </div>
        ) : null}

        {loading ? <p className="text-sm text-ink-300" data-testid="coaches-loading">{c.loading}</p> : null}
        {error ? (
          <div className="eos-surface-plate p-4" role="alert" data-testid="coaches-error" data-glass="1">
            <p className="text-sm text-ink-100">{c[error]}</p>
            {error === "failed" ? (
              <button type="button" onClick={() => setAttempt((n) => n + 1)} className="mt-3 text-sm font-semibold text-eos-voltline">
                {c.retry}
              </button>
            ) : null}
          </div>
        ) : null}
        {!loading && !error && coaches.length === 0 ? (
          <div className="eos-surface-plate p-4" data-testid="coaches-empty" data-glass="1">
            <p className="text-sm text-ink-100">{c.empty}</p>
            <Link className="mt-3 inline-block text-sm font-semibold text-eos-voltline" href="/sessions">
              {c.sessions}
            </Link>
          </div>
        ) : null}
        {!loading && !error && coaches.length > 0 && visible.length === 0 ? (
          <p className="text-sm text-ink-300">{c.noMatch}</p>
        ) : null}

        <ul className="grid gap-3" data-testid="coaches-directory-list">
          {visible.map((coach) => (
            <li key={coach.id} className="eos-surface-plate" data-glass="1">
              <Link
                href={`/trainer/${coach.id}`}
                aria-label={`${c.open} ${coach.name}`}
                className="flex min-h-11 items-center gap-3 px-4 py-3"
                data-testid="coach-row"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/[0.08] text-sm font-bold text-ink-50">
                  {initials(coach.name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-ink-50">{coach.name}</span>
                  <span className="block truncate text-xs text-ink-300">
                    {[(coach.sports ?? []).join(" · ") || coach.headline, coach.city].filter(Boolean).join(" · ")}
                  </span>
                </span>
                {typeof coach.hourlyRate === "number" ? (
                  <span className="shrink-0 text-sm font-semibold text-ink-50">
                    {coach.hourlyRate}
                    {c.perHour}
                  </span>
                ) : null}
                <ChevronRight className="h-4 w-4 shrink-0 text-ink-300" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <aside
        className="eos-surface-plate space-y-3 p-4 lg:col-span-5 lg:sticky lg:top-4"
        data-testid="coaches-directory-aside"
        data-glass="1"
      >
        <h2 className="text-sm font-bold uppercase tracking-wider text-ink-300">{c.asideTitle}</h2>
        <p className="text-sm text-ink-100">{c.asideBody}</p>
        <Link className="inline-flex min-h-11 items-center text-sm font-semibold text-eos-voltline" href="/sessions">
          {c.sessions}
        </Link>
      </aside>
    </div>
  );
}
