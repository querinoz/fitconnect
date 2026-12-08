"use client";

import { AuthGate } from "@/components/auth-gate";
import { CoachesDirectory } from "@/components/marketplace/coaches-directory";

export default function CoachesPage() {
  return (
    <AuthGate roles={["athlete", "admin"]}>
      <CoachesDirectory />
    </AuthGate>
  );
}
