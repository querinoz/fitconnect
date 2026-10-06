/**
 * FitConnect Persona AI — Deterministic Safety Engine & SOS Controller
 * The LLM is NOT the emergency controller. This native engine is authoritative.
 */

import type { HonestDataStatus, SOSState, SOSSignal } from "@fitconnect/types";

/**
 * Public emergency numbers. Used only when the athlete's country is known
 * and an emergency permission is granted. Not a fallback for unknown country.
 */
const PUBLIC_EMERGENCY_NUMBERS: Record<string, string> = {
  AU: "000",
  BR: "192",
  CA: "911",
  DE: "112",
  ES: "112",
  FR: "112",
  GB: "999",
  IE: "112",
  IT: "112",
  JP: "119",
  MX: "911",
  NL: "112",
  PT: "112",
  UK: "999",
  US: "911"
};

export type EmergencyResolution =
  | {
      status: "AVAILABLE";
      emergencyNumber: string;
      countryCode: string;
      provenance: { real: true; source: "public-emergency-directory" };
    }
  | {
      status: "NOT_CONFIGURED";
      emergencyNumber: null;
      reason: "PERMISSION_REQUIRED" | "COUNTRY_UNKNOWN" | "NUMBER_UNKNOWN";
    };

export function resolveEmergencyNumber(input: {
  countryCode?: string | null;
  permitted: boolean;
}): EmergencyResolution {
  if (!input.permitted) {
    return { status: "NOT_CONFIGURED", emergencyNumber: null, reason: "PERMISSION_REQUIRED" };
  }
  const code = input.countryCode?.trim().toUpperCase() ?? "";
  if (!code) {
    return { status: "NOT_CONFIGURED", emergencyNumber: null, reason: "COUNTRY_UNKNOWN" };
  }
  const number = PUBLIC_EMERGENCY_NUMBERS[code];
  if (!number) {
    return { status: "NOT_CONFIGURED", emergencyNumber: null, reason: "NUMBER_UNKNOWN" };
  }
  return {
    status: "AVAILABLE",
    emergencyNumber: number,
    countryCode: code,
    provenance: { real: true, source: "public-emergency-directory" }
  };
}

export interface EmergencyProfile {
  emergencyNumber: string;
  emergencyContacts: Array<{ name: string; phone: string; relationship: string }>;
  bloodType?: string;
  allergies: string[];
  medicalNotes?: string;
}

export class PersonaSafetyEngine {
  private currentState: SOSState = "IDLE";
  private activeSignal?: SOSSignal;
  private countdownTimer?: NodeJS.Timeout;
  private countdownRemainingSec = 5;
  private listeners: Set<(state: SOSState, remaining?: number) => void> = new Set();

  getState(): SOSState {
    return this.currentState;
  }

  getActiveSignal(): SOSSignal | undefined {
    return this.activeSignal;
  }

  getCountdownRemaining(): number {
    return this.countdownRemainingSec;
  }

  subscribe(listener: (state: SOSState, remaining?: number) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    for (const listener of this.listeners) {
      listener(this.currentState, this.countdownRemainingSec);
    }
  }

  /**
   * Arms confirmation when a country-specific number is already resolved.
   * Does not dial and does not invent a number. Unknown country stays IDLE.
   */
  triggerSOS(signal: {
    source: SOSSignal["source"];
    emergencyNumber?: string | null;
    location?: SOSSignal["location"];
  }): { status: HonestDataStatus; signal?: SOSSignal } {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = undefined;
    }

    if (!signal.emergencyNumber) {
      this.currentState = "IDLE";
      this.activeSignal = undefined;
      this.notify();
      return { status: "NOT_CONFIGURED" };
    }

    this.activeSignal = {
      id: `sos-${Date.now()}`,
      source: signal.source,
      triggeredAt: new Date().toISOString(),
      location: signal.location,
      emergencyNumber: signal.emergencyNumber,
      userNotified: true
    };
    this.currentState = "CONFIRMATION";
    this.countdownRemainingSec = 0;
    this.notify();
    return { status: "AVAILABLE", signal: this.activeSignal };
  }

  cancelSOS(): void {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = undefined;
    }
    this.currentState = "CANCELLED";
    this.notify();
  }

  confirmHelpReceived(): void {
    this.currentState = "RESOLVED";
    this.activeSignal = undefined;
    this.notify();
  }

  reset(): void {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = undefined;
    }
    this.currentState = "IDLE";
    this.activeSignal = undefined;
    this.countdownRemainingSec = 5;
    this.notify();
  }

  /**
   * Evaluates text for emergency triggers deterministically.
   */
  checkEmergencyIntent(text: string): { isEmergency: boolean; reason?: string } {
    const lower = text.toLowerCase();
    const triggers = [
      "socorro",
      "ajuda emergência",
      "estou passando mal",
      "chame uma ambulância",
      "chamar ambulância",
      "preciso de resgate",
      "caí e não consigo levantar",
      "estou tendo um infarto",
      "acidente grave",
      "sos",
      "help emergency"
    ];

    for (const t of triggers) {
      if (containsTrigger(lower, t)) {
        return { isEmergency: true, reason: `Gatilho de emergência detectado: "${t}"` };
      }
    }

    return { isEmergency: false };
  }
}

function containsTrigger(text: string, trigger: string): boolean {
  if (trigger.includes(" ")) return text.includes(trigger);
  const escaped = trigger.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|[^\\p{L}\\p{N}])${escaped}(?:$|[^\\p{L}\\p{N}])`, "u").test(
    ` ${text} `
  );
}
