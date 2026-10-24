import { NextResponse } from "next/server";
import { PersonaVoiceService } from "@fitconnect/ai";
import { requireAuth } from "@/lib/api/require-auth";
import { enforceRateLimit } from "@/lib/security/rate-limit";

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

const MAX_TEXT = 2000;
const PERSONAS = new Set(["leo", "maya"]);
const TONES = new Set(["friendly", "coach"]);

export async function POST(req: Request) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.response;
  const limited = await enforceRateLimit(req, "highcost");
  if (limited) return limited;

  const body = (await req.json().catch(() => null)) as
    | { text?: unknown; persona?: unknown; tone?: unknown }
    | null;
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!text || text.length > MAX_TEXT) {
    return NextResponse.json({ error: "invalid_text" }, { status: 400 });
  }
  const persona = typeof body?.persona === "string" && PERSONAS.has(body.persona) ? body.persona : "leo";
  const tone = typeof body?.tone === "string" && TONES.has(body.tone) ? body.tone : "friendly";
  try {
    const profile = voiceService.getDefaultVoice(persona as "leo" | "maya", tone as "friendly" | "coach");
    const result = await voiceService.speak({
      text,
      profile,
      isOnline: Boolean(process.env.ELEVENLABS_API_KEY)
    });
    return NextResponse.json(result);
  } catch {
    // Never echo provider/internal error text to the client.
    return NextResponse.json({ error: "voice_unavailable" }, { status: 502 });
  }
}
