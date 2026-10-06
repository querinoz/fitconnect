/**
 * FitConnect Persona AI — Permission & Capability Gate
 */

import type {
  PermissionCategory,
  PermissionStatus,
  PermissionState
} from "@fitconnect/types";

export const SENSITIVE_ACTIONS = new Set([
  "camera.startRecording",
  "safety.activateSOS",
  "memory.forgetMemory",
  "calendar.createEvent",
  "social.publishPost",
  "settings.updatePlan"
]);

export class PersonaPermissionService {
  private userPermissions: Map<string, Map<string, PermissionStatus>> = new Map();

  constructor(initialData?: Array<{ userId: string; permission: string; status: PermissionStatus }>) {
    if (initialData) {
      for (const row of initialData) {
        this.setPermission(row.userId, row.permission, row.status);
      }
    }
  }

  getForUser(userId: string): PermissionState[] {
    const userMap = this.userPermissions.get(userId);
    if (!userMap) {
      return this.defaultPermissions();
    }
    const result: PermissionState[] = [];
    for (const [permission, status] of userMap.entries()) {
      result.push({ permission, status });
    }
    return result;
  }

  isGranted(userId: string, permission: PermissionCategory | string): boolean {
    const userMap = this.userPermissions.get(userId);
    if (!userMap) return false;
    return userMap.get(permission) === "GRANTED";
  }

  setPermission(userId: string, permission: string, status: PermissionStatus): void {
    if (!this.userPermissions.has(userId)) {
      this.userPermissions.set(userId, new Map());
    }
    this.userPermissions.get(userId)!.set(permission, status);
  }

  requiresConfirmation(toolName: string): boolean {
    return SENSITIVE_ACTIONS.has(toolName);
  }

  defaultPermissions(): PermissionState[] {
    return [
      { permission: "HEALTH", status: "NOT_REQUESTED" },
      { permission: "LOCATION", status: "NOT_REQUESTED" },
      { permission: "CAMERA", status: "NOT_REQUESTED" },
      { permission: "MICROPHONE", status: "NOT_REQUESTED" },
      { permission: "INTERNET", status: "GRANTED" },
      { permission: "NOTIFICATIONS", status: "NOT_REQUESTED" },
      { permission: "BLUETOOTH", status: "NOT_REQUESTED" },
      { permission: "EMERGENCY_SERVICES", status: "NOT_REQUESTED" }
    ];
  }
}
