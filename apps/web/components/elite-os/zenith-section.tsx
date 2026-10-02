import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ZenithSectionHeaderProps = {
  label: ReactNode;
  action?: { label: ReactNode; href: string };
  /** Trailing element when the action is not a link (e.g. a status chip). */
  trailing?: ReactNode;
  as?: "h2" | "h3" | "p";
  className?: string;
};

/**
 * Canva section row: small caps label left, quiet action right
 * ("STORIES · View all", "AT A GLANCE · Edit", "AI INSIGHT · New").
 */
export function ZenithSectionHeader({
  label,
  action,
  trailing,
  as: Tag = "h2",
  className
}: ZenithSectionHeaderProps) {
  return (
    <div className={cn("flex items-center justify-between gap-3", className)}>
      <Tag className="zenith-section-label">{label}</Tag>
      {action ? (
        <Link href={action.href} className="zenith-section-action">
          {action.label}
        </Link>
      ) : (
        trailing ?? null
      )}
    </div>
  );
}
