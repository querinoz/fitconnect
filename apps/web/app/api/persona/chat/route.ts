import { NextResponse } from "next/server";
import { PersonaOrchestrator } from "@fitconnect/ai";

// Shared orchestrator instance
const orchestrator = new PersonaOrchestrator();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { message, persona = "leo", mode = "online", userId = "user-current" } = body;

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const response = await orchestrator.respond({
      userId,
      message,
      personaName: persona,
      mode
    });

    return NextResponse.json(response);
  } catch (error: unknown) {
    console.error("Persona chat error:", error);
    return NextResponse.json(
      {
        message: "Ocorreu uma instabilidade momentânea na conexão. O modo local de treino está operacional.",
        persona: "leo",
        tone: "friendly",
        mode: "offline",
        grounded: true,
        toolResults: []
      },
      { status: 200 }
    );
  }
}
