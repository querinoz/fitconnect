"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n-provider";
import { systemPagesCopy } from "@/lib/i18n/system-pages-copy";

export default function AppError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { lang } = useLanguage();
  const copy = systemPagesCopy(lang);
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[50vh] bg-ink-950 text-ink-100 grid place-items-center p-6">
      <div className="max-w-md text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">{copy.errorTitle}</h1>
        <p className="text-sm text-ink-400">{copy.errorBody}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button type="button" onClick={() => reset()}>
            {copy.tryAgain}
          </Button>
          <Button asChild variant="outline">
            <Link href="/">{copy.goHome}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
