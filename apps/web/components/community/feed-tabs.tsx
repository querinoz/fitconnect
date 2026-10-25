"use client";

import Link from "next/link";
import { Plus } from "@phosphor-icons/react";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type FeedTab = "following" | "explore" | "forYou";

type Copy = {
  hello: (name: string) => string;
  helloAnon: string;
  subtitle: string;
  following: string;
  explore: string;
  forYou: string;
  tabsLabel: string;
  create: string;
  followingEmptyTitle: string;
  followingEmptyBody: string;
  followingEmptyCta: string;
  forYouNoSportsTitle: string;
  forYouNoSportsBody: string;
  forYouNoSportsCta: string;
};

/** Mockup 10 Feed copy (pt-PT default + 5 languages). */
export const FEED_TABS_COPY: Record<Lang, Copy> = {
  pt: {
    hello: (n) => `Olá, ${n}`, helloAnon: "Olá", subtitle: "O que se passa na tua comunidade",
    following: "Seguindo", explore: "Explorar", forYou: "Para ti", tabsLabel: "Secções do feed", create: "Criar publicação",
    followingEmptyTitle: "Ainda não segues ninguém",
    followingEmptyBody: "Quando seguires atletas e coaches, as publicações deles aparecem aqui.",
    followingEmptyCta: "Descobrir pessoas",
    forYouNoSportsTitle: "Escolhe os teus desportos",
    forYouNoSportsBody: "\"Para ti\" mostra publicações dos desportos do teu perfil.",
    forYouNoSportsCta: "Definir desportos"
  },
  en: {
    hello: (n) => `Hi, ${n}`, helloAnon: "Hi", subtitle: "What's happening in your community",
    following: "Following", explore: "Explore", forYou: "For you", tabsLabel: "Feed sections", create: "Create post",
    followingEmptyTitle: "You don't follow anyone yet",
    followingEmptyBody: "When you follow athletes and coaches, their posts show up here.",
    followingEmptyCta: "Discover people",
    forYouNoSportsTitle: "Pick your sports",
    forYouNoSportsBody: "\"For you\" shows posts from the sports on your profile.",
    forYouNoSportsCta: "Set sports"
  },
  es: {
    hello: (n) => `Hola, ${n}`, helloAnon: "Hola", subtitle: "Lo que pasa en tu comunidad",
    following: "Siguiendo", explore: "Explorar", forYou: "Para ti", tabsLabel: "Secciones del feed", create: "Crear publicación",
    followingEmptyTitle: "Aún no sigues a nadie",
    followingEmptyBody: "Cuando sigas a atletas y coaches, sus publicaciones aparecerán aquí.",
    followingEmptyCta: "Descubrir personas",
    forYouNoSportsTitle: "Elige tus deportes",
    forYouNoSportsBody: "\"Para ti\" muestra publicaciones de los deportes de tu perfil.",
    forYouNoSportsCta: "Definir deportes"
  },
  fr: {
    hello: (n) => `Salut, ${n}`, helloAnon: "Salut", subtitle: "Ce qui se passe dans ta communauté",
    following: "Abonnements", explore: "Explorer", forYou: "Pour toi", tabsLabel: "Sections du fil", create: "Créer une publication",
    followingEmptyTitle: "Tu ne suis personne pour l'instant",
    followingEmptyBody: "Quand tu suis des athlètes et des coachs, leurs publications apparaissent ici.",
    followingEmptyCta: "Découvrir des personnes",
    forYouNoSportsTitle: "Choisis tes sports",
    forYouNoSportsBody: "« Pour toi » affiche les publications des sports de ton profil.",
    forYouNoSportsCta: "Définir les sports"
  },
  de: {
    hello: (n) => `Hallo, ${n}`, helloAnon: "Hallo", subtitle: "Was in deiner Community passiert",
    following: "Folge ich", explore: "Entdecken", forYou: "Für dich", tabsLabel: "Feed-Bereiche", create: "Beitrag erstellen",
    followingEmptyTitle: "Du folgst noch niemandem",
    followingEmptyBody: "Wenn du Athleten und Coaches folgst, erscheinen ihre Beiträge hier.",
    followingEmptyCta: "Personen entdecken",
    forYouNoSportsTitle: "Wähle deine Sportarten",
    forYouNoSportsBody: "„Für dich“ zeigt Beiträge aus den Sportarten in deinem Profil.",
    forYouNoSportsCta: "Sportarten festlegen"
  },
  it: {
    hello: (n) => `Ciao, ${n}`, helloAnon: "Ciao", subtitle: "Cosa succede nella tua community",
    following: "Seguiti", explore: "Esplora", forYou: "Per te", tabsLabel: "Sezioni del feed", create: "Crea post",
    followingEmptyTitle: "Non segui ancora nessuno",
    followingEmptyBody: "Quando segui atleti e coach, i loro post appaiono qui.",
    followingEmptyCta: "Scopri persone",
    forYouNoSportsTitle: "Scegli i tuoi sport",
    forYouNoSportsBody: "\"Per te\" mostra i post degli sport del tuo profilo.",
    forYouNoSportsCta: "Imposta sport"
  }
};

export function feedTabsCopy(lang: Lang): Copy {
  return FEED_TABS_COPY[lang] ?? FEED_TABS_COPY.pt;
}

export function FeedTabs({ lang, value, onChange }: { lang: Lang; value: FeedTab; onChange: (tab: FeedTab) => void }) {
  const copy = feedTabsCopy(lang);
  const tabs: { id: FeedTab; label: string }[] = [
    { id: "following", label: copy.following },
    { id: "explore", label: copy.explore },
    { id: "forYou", label: copy.forYou }
  ];
  return (
    <div role="tablist" aria-label={copy.tabsLabel} className="flex gap-6 border-b border-[#1A293B] px-4" data-testid="feed_tabs">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          id={`feed-tab-${tab.id}`}
          aria-selected={value === tab.id}
          aria-controls="feed-tabpanel"
          data-testid={`feed_tab_${tab.id}`}
          onClick={() => onChange(tab.id)}
          className={cn(
            "relative min-h-11 text-sm font-semibold transition-colors",
            value === tab.id ? "text-eos-voltline" : "text-[#8593A8] hover:text-white"
          )}
        >
          {tab.label}
          {value === tab.id ? <span aria-hidden className="absolute inset-x-0 -bottom-px h-0.5 rounded bg-eos-voltline" /> : null}
        </button>
      ))}
    </div>
  );
}

export function FeedEmptyState({ title, body, cta, href }: { title: string; body: string; cta: string; href: string }) {
  return (
    <div className="rounded-eos-card border border-[#1A293B] zn-glass-fill p-5 text-center" data-testid="feed_tab_empty">
      <p className="text-base font-semibold text-white">{title}</p>
      <p className="mt-1 text-sm text-[#B5C0D0]">{body}</p>
      <Link href={href} className="mt-4 inline-flex min-h-11 items-center rounded-eos-card border border-[#26384D] px-4 text-sm font-semibold text-white">
        {cta}
      </Link>
    </div>
  );
}

/**
 * Feed-only contextual create FAB (decision 30 allows one contextual action; it sits bottom-right,
 * clear of the centre TRAIN button). Opens the real composer (POST /api/v1/community/posts).
 */
export function FeedCreateFab({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      data-testid="feed_create_fab"
      onClick={onPress}
      className="fixed right-4 z-40 grid size-14 place-items-center rounded-full bg-eos-voltline text-[#070B14] shadow-[0_0_18px_rgba(200,255,0,0.14)] bottom-[calc(68px+16px+env(safe-area-inset-bottom))] lg:bottom-8 lg:right-8"
    >
      <Plus size={26} weight="bold" aria-hidden />
    </button>
  );
}
