import type { ReactNode } from "react";
import { CoachGate } from "@/components/identity/coach-gate";

/** Coach is a paid capability: every /coach/* surface is gated on the server entitlement. */
export default function CoachLayout({ children }: { children: ReactNode }) {
  return <CoachGate>{children}</CoachGate>;
}
