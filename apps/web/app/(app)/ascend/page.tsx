"use client";

export const dynamic = "force-dynamic";

import { AuthGate } from "@/components/auth-gate";
import { AscendZenithScreen } from "@/components/dashboard/ascend/ascend-zenith-screen";

/** Canva 01 ASCEND on every viewport (the /dashboard route shows it on small screens only). */
export default function AscendPage() {
  return (
    <AuthGate roles={["athlete", "admin"]}>
      <AscendZenithScreen />
    </AuthGate>
  );
}
