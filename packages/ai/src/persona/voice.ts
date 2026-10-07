/**
 * FitConnect Persona AI — Voice Provider Abstraction & Fallback Engine
 */

import type { VoiceProfile, PersonaName, PersonaTone } from "@fitconnect/types";

export interface TTSProvider {
  readonly id: string;
  synthesize(input: {
    text: string;
    voiceId: string;
    language: string;
  }): Promise<{ audioUrl?: string; audioBuffer?: ArrayBuffer }>;
}

export class ElevenLabsTTSProvider implements TTSProvider {
  readonly id = "elevenlabs";

  async synthesize(input: {
    text: string;
    voiceId: string;
    language: string;
  }): Promise<{ audioUrl?: string }> {
    // Server-side synthesize call. Never expose client secret.
    const key = process.env.ELEVENLABS_API_KEY?.trim();
    if (!key || key.includes("PASTE_")) {
      throw new Error("ElevenLabs API key not configured");
    }

    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${input.voiceId}`, {
      method: "POST",
      headers: {
        "xi-api-key": key,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text: input.text,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.8
        }
      })
    });

    if (!response.ok) {
      throw new Error(`ElevenLabs synthesis failed: ${response.status}`);
    }

    const blob = await response.blob();
    const url = URL.createObjectURL ? URL.createObjectURL(blob) : undefined;
    return { audioUrl: url };
  }
}

export class NativeTTSProvider implements TTSProvider {
  readonly id = "native";

  async synthesize(input: {
    text: string;
    voiceId: string;
    language: string;
  }): Promise<{ audioUrl?: string }> {
    // In web client, SpeechSynthesisUtterance handles this natively.
    // In server environment, this acts as a safe mock/stub fallback.
    return { audioUrl: undefined };
  }
}

export class PersonaVoiceService {
  private onlineProvider: TTSProvider;
  private offlineProvider: TTSProvider;

  constructor(onlineProvider?: TTSProvider, offlineProvider?: TTSProvider) {
    this.onlineProvider = onlineProvider || new ElevenLabsTTSProvider();
    this.offlineProvider = offlineProvider || new NativeTTSProvider();
  }

  async speak(input: {
    text: string;
    profile: VoiceProfile;
    isOnline: boolean;
  }): Promise<{ audioUrl?: string; providerUsed: string }> {
    const voiceConfigured =
      input.profile.voiceId.trim().length > 0 && input.profile.voiceId !== "NOT_CONFIGURED";
    if (input.isOnline && voiceConfigured && input.profile.provider !== "native") {
      try {
        const result = await this.onlineProvider.synthesize({
          text: input.text,
          voiceId: input.profile.voiceId,
          language: input.profile.locale
        });
        return { audioUrl: result.audioUrl, providerUsed: this.onlineProvider.id };
      } catch {
        // Fallback gracefully to offline provider
      }
    }

    const offlineResult = await this.offlineProvider.synthesize({
      text: input.text,
      voiceId: input.profile.voiceId,
      language: input.profile.locale
    });
    return { audioUrl: offlineResult.audioUrl, providerUsed: this.offlineProvider.id };
  }

  getDefaultVoice(persona: PersonaName, tone: PersonaTone = "friendly"): VoiceProfile {
    // No provider voice id is shipped here. Adapters speak only when a real id is configured.
    if (persona === "leo") {
      return {
        id: "leo-friendly",
        persona: "leo",
        gender: "male",
        tone,
        provider: "native",
        voiceId: "NOT_CONFIGURED",
        locale: "pt-BR",
        name: "Leo Amigável"
      };
    }
    return {
      id: "maya-friendly",
      persona: "maya",
      gender: "female",
      tone,
      provider: "native",
      voiceId: "NOT_CONFIGURED",
      locale: "pt-BR",
      name: "Maya Amigável"
    };
  }
}
