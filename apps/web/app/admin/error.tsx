"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n-provider";
import { ADMIN_COPY } from "@/lib/i18n/admin-copy";

/** Never shows error.message (may carry internals); localized copy only. */
export default function AdminError({
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { lang } = useLanguage();
  const c = ADMIN_COPY[lang];
  return (
    <div className="rounded-2xl border border-signal-500/30 bg-signal-500/10 p-6 text-center space-y-4">
      <h2 className="font-display text-xl font-bold text-signal-200">{c.errorTitle}</h2>
      <p className="text-sm text-ink-300">{c.errorBody}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button type="button" onClick={() => reset()}>
          {c.retry}
        </Button>
        <Button asChild variant="outline">
          <Link href="/admin">{c.adminHome}</Link>
        </Button>
      </div>
    </div>
  );
}
