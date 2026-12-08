"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  activeMenuHref,
  type MenuGroup
} from "@/lib/shell/authenticated-ia";

export function AuthenticatedNavGroups({
  groups,
  pathname,
  collapsed = false,
  onNavigate,
  onPersona
}: {
  groups: MenuGroup[];
  pathname: string;
  collapsed?: boolean;
  onNavigate?: () => void;
  onPersona?: () => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      {groups.map((group) => (
        <section key={group.id} aria-label={group.label}>
          <h2
            title={group.label}
            className={cn(
              "px-3 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-eos-on-surface-subtle",
              collapsed &&
                "mx-auto w-full truncate px-1 pb-0.5 pt-3 text-center tracking-[0.08em] text-eos-voltline/70"
            )}
          >
            {collapsed ? group.label.slice(0, 3) : group.label}
          </h2>
          <ul className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const itemClass = (isActive: boolean) =>
                cn(
                  "group flex w-full items-center gap-2.5 rounded-full px-3 py-2 text-left text-sm font-medium transition-all duration-[var(--eos-duration-ui)]",
                  collapsed && "lg:justify-center lg:px-2",
                  isActive
                    ? "bg-eos-voltline/15 text-eos-voltline shadow-[inset_0_0_0_1px_rgba(200,255,0,0.35)]"
                    : "text-eos-on-surface-muted hover:bg-white/5 hover:text-eos-on-surface"
                );

              if (item.action === "open-persona") {
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      data-testid="athlete-ia-persona"
                      title={item.label}
                      aria-label={item.label}
                      onClick={() => {
                        onPersona?.();
                        onNavigate?.();
                      }}
                      className={itemClass(false)}
                    >
                      <Icon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden />
                      <span className={cn("truncate", collapsed && "lg:sr-only")}>{item.label}</span>
                    </button>
                  </li>
                );
              }

              const href = item.href ?? "/dashboard";
              const current = activeMenuHref(
                pathname,
                groups.flatMap((group) => group.items.flatMap((entry) => (entry.href ? [entry.href] : [])))
              );
              const isActive = current === href;
              return (
                <li key={item.id}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={isActive ? "page" : undefined}
                    title={item.label}
                    aria-label={collapsed ? item.label : undefined}
                    className={itemClass(isActive)}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isActive
                          ? "text-eos-voltline"
                          : "text-eos-on-surface-subtle group-hover:text-eos-on-surface"
                      )}
                      strokeWidth={isActive ? 2.25 : 2}
                      aria-hidden
                    />
                    <span className={cn("truncate", collapsed && "lg:sr-only")}>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
