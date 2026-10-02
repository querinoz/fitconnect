/**
 * FitConnect Persona AI — Deterministic Safety Engine & SOS Controller
 * The LLM is NOT the emergency controller. This native engine is authoritative.
 */

import type { SOSState, SOSSignal } from "@fitconnect/types";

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
   * Deterministically triggers SOS countdown.
   * Source can be manual button, verbal trigger, or fall detection.
   */
  triggerSOS(signal: {
    source: SOSSignal["source"];
    emergencyNumber?: string;
    location?: SOSSignal["location"];
  }): SOSSignal {
    this.activeSignal = {
      id: `sos-${Date.now()}`,
      source: signal.source,
      triggeredAt: new Date().toISOString(),
      location: signal.location,
      emergencyNumber: signal.emergencyNumber || "192", // Default to 192 (SAMU Brasil)
      userNotified: true
    };

    this.currentState = "COUNTDOWN";
    this.countdownRemainingSec = 5;
    this.notify();

    if (this.countdownTimer) clearInterval(this.countdownTimer);

    this.countdownTimer = setInterval(() => {
      this.countdownRemainingSec -= 1;
      if (this.countdownRemainingSec <= 0) {
        clearInterval(this.countdownTimer);
        this.countdownTimer = undefined;
        this.currentState = "CALLING";
        this.notify();
      } else {
        this.notify();
      }
    }, 1000);

    return this.activeSignal;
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
      if (lower.includes(t)) {
        return { isEmergency: true, reason: `Gatilho de emergência detectado: "${t}"` };
      }
    }

    return { isEmergency: false };
  }
}
