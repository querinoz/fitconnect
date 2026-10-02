/**
 * FitConnect Persona AI — Memory System
 * Dual layer: Structured Preferences + Semantic Context with consent safety.
 */

import type { PersonaMemory } from "@fitconnect/types";

export interface StructuredPreferences {
  preferredName?: string;
  preferredLanguage?: "pt-BR" | "pt-PT" | "en";
  preferredVoice?: string;
  favoriteSports: string[];
  trainingGoals: string[];
  nutritionPreferences: string[];
  dietaryRestrictions: string[];
  favoriteSpots: string[];
  preferredTrainingTimes: string[];
  usualDurationMin?: number;
  communicationStyle: string;
}

export class PersonaMemoryService {
  private memoryStore: Map<string, PersonaMemory[]> = new Map();
  private preferenceStore: Map<string, StructuredPreferences> = new Map();

  async getStructuredPreferences(userId: string): Promise<StructuredPreferences> {
    const existing = this.preferenceStore.get(userId);
    if (existing) return existing;
    return {
      preferredLanguage: "pt-BR",
      favoriteSports: ["Corrida", "Funcional"],
      trainingGoals: ["Condicionamento", "Hipertrofia"],
      nutritionPreferences: [],
      dietaryRestrictions: [],
      favoriteSpots: [],
      preferredTrainingTimes: ["Manhã"],
      communicationStyle: "friendly"
    };
  }

  async updateStructuredPreferences(
    userId: string,
    updates: Partial<StructuredPreferences>
  ): Promise<StructuredPreferences> {
    const current = await this.getStructuredPreferences(userId);
    const updated = { ...current, ...updates };
    this.preferenceStore.set(userId, updated);
    return updated;
  }

  async retrieveRelevant({
    userId,
    query
  }: {
    userId: string;
    query: string;
  }): Promise<PersonaMemory[]> {
    const userMemories = this.memoryStore.get(userId) ?? [];
    const q = query.toLowerCase();
    // Keyword and category relevance filtering
    return userMemories.filter((m) => {
      const matchContent = m.content.toLowerCase().includes(q) || q.includes(m.category.toLowerCase());
      return matchContent;
    }).slice(0, 10);
  }

  async getAllForUser(userId: string): Promise<PersonaMemory[]> {
    return this.memoryStore.get(userId) ?? [];
  }

  async store(memory: PersonaMemory): Promise<{ stored: boolean; reason?: string }> {
    if (memory.sensitivity === "SENSITIVE" && !memory.consentGiven) {
      return { stored: false, reason: "CONSENT_REQUIRED" };
    }
    const userMemories = this.memoryStore.get(memory.userId) ?? [];
    userMemories.push(memory);
    this.memoryStore.set(memory.userId, userMemories);
    return { stored: true };
  }

  async forgetMemory(userId: string, memoryId: string): Promise<boolean> {
    const userMemories = this.memoryStore.get(userId) ?? [];
    const filtered = userMemories.filter((m) => m.id !== memoryId);
    this.memoryStore.set(userId, filtered);
    return filtered.length < userMemories.length;
  }

  async clearUserMemory(userId: string): Promise<void> {
    this.memoryStore.delete(userId);
  }
}
