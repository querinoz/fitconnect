import { NextResponse } from "next/server";
import { PersonaVoiceService } from "@fitconnect/ai";

const voiceService = new PersonaVoiceService();

export async function GET() {
  // Returns catalog of available voice profiles
  const profiles = [
    voiceService.getDefaultVoice("leo", "friendly"),
    voiceService.getDefaultVoice("leo", "coach"),
    voiceService.getDefaultVoice("maya", "friendly"),
    voiceService.getDefaultVoice("maya", "coach")
  ];
  return NextResponse.json({ profiles });
}

export async function POST(req: Request) {
  try {
    const { text, persona = "leo", tone = "friendly" } = await req.json();
    const profile = voiceService.getDefaultVoice(persona, tone);
    const result = await voiceService.speak({
      text,
      profile,
      isOnline: Boolean(process.env.ELEVENLABS_API_KEY)
    });
    return NextResponse.json(result);
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Voice service error" }, { status: 500 });
  }
}
