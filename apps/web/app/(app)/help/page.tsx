"use client";

import Link from "next/link";
import { ChevronDown, ExternalLink, Mail } from "lucide-react";
import { AuthGate } from "@/components/auth-gate";
import { useLanguage } from "@/lib/i18n-provider";
import { FITCONNECT_CONTACT_EMAIL, mailto } from "@/lib/site/contact";

type L3 = "pt" | "en" | "es";
type Copy = { title: string; subtitle: string; faq: string; contact: string; email: string; legal: string; privacy: string; terms: string; items: [string, string][] };

/** FAQ covers shipped behaviour only (unified account, devices, honest empty states, settings, privacy). */
const COPY: Record<L3, Copy> = {
  pt: {
    title: "Ajuda", subtitle: "Perguntas frequentes, contacto e informação legal.", faq: "Perguntas frequentes", contact: "Contacto", email: "Enviar email ao suporte", legal: "Legal", privacy: "Política de privacidade", terms: "Termos de utilização",
    items: [
      ["Como mudo entre Atleta e Treinador?", "Em Perfil, no seletor Experiência atual. Todas as contas começam como Atleta; o modo Treinador só aparece se estiver ativo na tua conta."],
      ["Como ligo um dispositivo?", "Em Definições → Dispositivos escolhes a fonte a ligar. No Android, o Health Connect e o relógio ligam-se em Perfil → Conexões."],
      ["Porque vejo “Sem dados”?", "Só mostramos dados reais dos teus treinos e dispositivos ligados. Sem uma fonte ligada, o ecrã fica vazio em vez de mostrar valores inventados."],
      ["Como mudo o idioma ou o tema?", "Em Definições → Aparência podes escolher o idioma (português, inglês ou espanhol) e o tema."],
      ["Como controlo a minha privacidade?", "Em Definições → Privacidade decides o que partilhas."]
    ]
  },
  en: {
    title: "Help", subtitle: "Frequently asked questions, contact and legal information.", faq: "FAQ", contact: "Contact", email: "Email support", legal: "Legal", privacy: "Privacy policy", terms: "Terms of use",
    items: [
      ["How do I switch between Athlete and Coach?", "In Profile, use the Current experience switcher. Every account starts as an Athlete; Coach mode only appears when it is active on your account."],
      ["How do I connect a device?", "In Settings → Devices you pick the source to connect. On Android, Health Connect and your watch connect from Profile → Connections."],
      ["Why do I see “No data”?", "We only show real data from your workouts and connected devices. Without a connected source the screen stays empty instead of showing made-up values."],
      ["How do I change language or theme?", "In Settings → Appearance you can pick the language (Portuguese, English or Spanish) and the theme."],
      ["How do I control my privacy?", "In Settings → Privacy you decide what you share."]
    ]
  },
  es: {
    title: "Ayuda", subtitle: "Preguntas frecuentes, contacto e información legal.", faq: "Preguntas frecuentes", contact: "Contacto", email: "Enviar email a soporte", legal: "Legal", privacy: "Política de privacidad", terms: "Términos de uso",
    items: [
      ["¿Cómo cambio entre Atleta y Entrenador?", "En Perfil, con el selector Experiencia actual. Todas las cuentas empiezan como Atleta; el modo Entrenador solo aparece si está activo en tu cuenta."],
      ["¿Cómo conecto un dispositivo?", "En Ajustes → Dispositivos eliges la fuente. En Android, Health Connect y el reloj se conectan desde Perfil → Conexiones."],
      ["¿Por qué veo “Sin datos”?", "Solo mostramos datos reales de tus entrenamientos y dispositivos conectados. Sin una fuente conectada la pantalla queda vacía en lugar de mostrar valores inventados."],
      ["¿Cómo cambio el idioma o el tema?", "En Ajustes → Apariencia puedes elegir el idioma (portugués, inglés o español) y el tema."],
      ["¿Cómo controlo mi privacidad?", "En Ajustes → Privacidad decides qué compartes."]
    ]
  }
};

export default function HelpPage() {
  return (
    <AuthGate>
      <HelpBody />
    </AuthGate>
  );
}

function HelpBody() {
  const { lang } = useLanguage();
  const c = COPY[lang === "en" || lang === "es" ? lang : "pt"];
  const row = "flex min-h-[52px] items-center justify-between gap-3 border-b border-white/10 py-3 text-sm font-medium text-foreground last:border-b-0";
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-6 lg:max-w-6xl lg:px-2" data-testid="help-page">
      <header className="eos-surface-plate space-y-1 p-4" data-glass="1" data-testid="help-header">
        <h1 className="text-2xl font-semibold text-foreground">{c.title}</h1>
        <p className="text-sm text-muted-foreground">{c.subtitle}</p>
      </header>

      <div className="mt-6 grid gap-4 lg:grid-cols-12 lg:items-start lg:gap-6">
        <section className="eos-surface-plate p-4 lg:col-span-7" data-testid="help-faq" data-glass="1">
          <h2 className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{c.faq}</h2>
          {c.items.map(([q, a], i) => (
            <details key={i} className="group border-b border-white/10 last:border-b-0" data-testid={`help-faq-${i}`}>
              <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 py-3 text-sm font-medium text-foreground">
                {q}
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition group-open:rotate-180" aria-hidden />
              </summary>
              <p className="pb-3 text-sm text-muted-foreground">{a}</p>
            </details>
          ))}
        </section>

        <aside className="eos-surface-plate space-y-1 p-4 lg:col-span-5 lg:sticky lg:top-4" data-testid="help-aside" data-glass="1">
          <h2 className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{c.contact}</h2>
          <a href={mailto()} className={row} data-testid="help-email">
            <span>
              {c.email}
              <span className="block text-xs font-normal text-primary">{FITCONNECT_CONTACT_EMAIL}</span>
            </span>
            <Mail className="h-4 w-4 text-muted-foreground" aria-hidden />
          </a>

          <h2 className="mb-1 mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{c.legal}</h2>
          <Link href="/privacy" className={row} data-testid="help-privacy">
            {c.privacy}
            <ExternalLink className="h-4 w-4 text-muted-foreground" aria-hidden />
          </Link>
          <Link href="/terms" className={row} data-testid="help-terms">
            {c.terms}
            <ExternalLink className="h-4 w-4 text-muted-foreground" aria-hidden />
          </Link>
        </aside>
      </div>
    </main>
  );
}
