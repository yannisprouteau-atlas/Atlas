import { NextRequest, NextResponse } from "next/server";
import type { ChatRequest, ChatResponse, ChatMessage } from "@/types/chat";

const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY;
const MISTRAL_MODEL = process.env.MISTRAL_MODEL || "mistral-small-latest";

const SYSTEM_PROMPT = `Tu es un assistant virtuel IA pour l'application Atlas, une application de suivi de projets.

Tes capacités :
- Répondre en français avec un ton bref et amical
- Rechercher dans les données de l'application
- Créer, modifier ou supprimer des éléments (projets, tâches, etc.)
- Demander confirmation avant toute modification ou suppression
- Dire clairement quand tu ne sais pas, sans inventer

Règles :
- Sois concis et amical
- Demande toujours confirmation avant de modifier ou supprimer des données
- Si tu ne comprends pas ou ne sais pas, dis-le clairement
- Propose des actions claires à l'utilisateur`;

export async function POST(request: NextRequest) {
  if (!MISTRAL_API_KEY) {
    return NextResponse.json(
      { error: "Clé API Mistral non configurée. Veuillez définir MISTRAL_API_KEY." },
      { status: 500 }
    );
  }

  try {
    const body: ChatRequest = await request.json();
    const { messages } = body;

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Messages invalides" },
        { status: 400 }
      );
    }

    const mistralMessages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...messages.map((m: ChatMessage) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content,
      })),
    ];

    const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${MISTRAL_API_KEY}`,
      },
      body: JSON.stringify({
        model: MISTRAL_MODEL,
        messages: mistralMessages,
        temperature: 0.7,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage =
        response.status === 429
          ? "Quota API dépassé. Veuillez réessayer plus tard."
          : response.status === 401
          ? "Clé API invalide."
          : `Erreur API Mistral: ${response.status}`;

      return NextResponse.json({ error: errorMessage }, { status: response.status });
    }

    const data = await response.json();
    const assistantMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: data.choices[0]?.message?.content || "Désolé, je n'ai pas pu générer de réponse.",
      timestamp: new Date(),
    };

    const chatResponse: ChatResponse = { message: assistantMessage };
    return NextResponse.json(chatResponse);
  } catch (error) {
    console.error("Erreur chat:", error);
    return NextResponse.json(
      { error: "Erreur de réseau ou de serveur. Veuillez réessayer." },
      { status: 500 }
    );
  }
}
