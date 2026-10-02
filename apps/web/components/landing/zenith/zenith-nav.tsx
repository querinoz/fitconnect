"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { BrandLogo } from "@/components/brand/brand-logo";
import type { LandingZenithCopy } from "@/lib/landing/copy-types";
import { cn } from "@/lib/utils";

/** Floating glass pill navigation — minimal, sticky, keyboard-complete. */
export function ZenithNav({ nav: n, skipToContent }: { nav: LandingZenithCopy["nav"]; skipToContent: string }) {
  const links = [
    { href: "#how", label: n.product },
    { href: "#sports", label: n.sports },
    { href: "#intelligence", label: n.intelligence },
    { href: "#ecosystem", label: n.ecosystem }
  ];
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="zl-nav pointer-events-none fixed inset-x-0 top-0 z-[90] px-3 pt-3 sm:px-6 sm:pt-4" data-scrolled={scrolled}>
      <a href="#main" className="pointer-events-auto sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-full focus:bg-eos-voltline focus:px-4 focus:py-2 focus:text-eos-floor">
        {skipToContent}
      </a>
      <nav aria-label={n.label} className="zl-nav__pill pointer-events-auto mx-auto flex max-w-[68rem] items-center justify-between gap-2 rounded-full py-2 pl-3 pr-1.5 sm:gap-4 sm:pl-4 sm:pr-2">
        <Link href="/" prefetch={false} aria-label={n.home} className="flex h-11 w-11 shrink-0 items-center justify-center sm:hidden">
          <BrandLogo size={30} />
        </Link>
        <Link href="/" prefetch={false} aria-label={n.home} className="hidden min-w-0 shrink items-center sm:inline-flex">
          <BrandLockup layout="inline" logoSize={26} textSize={13} />
        </Link>
        <ul className="hidden items-center gap-6 text-sm lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="zl-nav__link">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <Link href="/signin" prefetch={false} className="hidden min-h-11 items-center px-3 text-sm text-eos-on-surface-muted transition-colors hover:text-eos-on-surface sm:inline-flex">
            {n.signIn}
          </Link>
          <Link href="/signup" prefetch={false} className="zl-btn zl-btn--primary zl-btn--sm whitespace-nowrap">
            {n.getStarted}
          </Link>
          <button
            ref={toggleRef}
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-eos-on-surface lg:hidden"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? n.closeMenu : n.openMenu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </nav>
      <div
        id={panelId}
        hidden={!open}
        className="zl-nav__pill pointer-events-auto mx-auto mt-2 max-w-[68rem] rounded-3xl p-3 lg:hidden"
      >
        <ul className="flex flex-col">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center rounded-2xl px-4 text-lg font-semibold hover:bg-white/5">
                {l.label}
              </a>
            </li>
          ))}
          <li>
            <Link href="/signin" prefetch={false} className={cn("flex min-h-12 items-center rounded-2xl px-4 text-eos-on-surface-muted hover:bg-white/5")}>
              {n.signIn}
            </Link>
          </li>
        </ul>
      </div>
    </header>
  );
}
