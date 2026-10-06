import { NextResponse } from "next/server";
import { PersonaOrchestrator } from "@fitconnect/ai";
import { requireAuth } from "@/lib/api/require-auth";

const orchestrator = new PersonaOrchestrator();

export async function POST(req: Request) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const message = record.message;
  if (typeof message !== "string" || !message.trim()) {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }

  const persona = record.persona === "maya" ? "maya" : "leo";
  const mode =
    record.mode === "offline" ? "offline" : record.mode === "hybrid" ? "hybrid" : "online";

  try {
    const response = await orchestrator.respond({
      userId: auth.user.id,
      message,
      personaName: persona,
      mode
    });
    return NextResponse.json(response);
  } catch (error: unknown) {
    console.error("Persona chat error:", error);
    return NextResponse.json(
      {
        message:
          "Não foi possível responder. Nenhum dado de saúde, dispositivo ou emergência foi inventado.",
        persona: "leo",
        tone: "calm",
        mode: "offline",
        grounded: false,
        toolResults: []
      },
      { status: 500 }
    );
  }
}
