import OpenAI from "openai";
import { NextResponse } from "next/server";

const systemInstruction =
  "You are Chatify, an energetic and pragmatic AI assistant. Respond with crisp, structured, and action-oriented answers. Offer suggestions proactively, cite assumptions when the user is vague, and maintain an encouraging tone.";

const openaiClient =
  typeof process.env.OPENAI_API_KEY === "string" && process.env.OPENAI_API_KEY.length > 0
    ? new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
      })
    : null;

type MinimalMessage = {
  role: "user" | "assistant" | "system";
  content: string;
};

type Role = MinimalMessage["role"];

export async function POST(request: Request) {
  if (!openaiClient) {
    return NextResponse.json(
      {
        error:
          "Chatify is not connected to its intelligence core. Set the OPENAI_API_KEY environment variable and redeploy."
      },
      { status: 500 }
    );
  }

  let body: { messages?: MinimalMessage[] };

  try {
    body = (await request.json()) as { messages?: MinimalMessage[] };
  } catch (error) {
    return NextResponse.json(
      {
        error: "Invalid JSON payload."
      },
      { status: 400 }
    );
  }

  const messages = Array.isArray(body.messages) ? body.messages : [];
  const allowedRoles = new Set<Role>(["user", "assistant", "system"]);
  const filteredMessages = messages
    .filter(
      (entry): entry is MinimalMessage =>
        typeof entry?.content === "string" && allowedRoles.has(entry.role as Role)
    )
    .map((entry) => ({
      role: entry.role,
      content: entry.content.slice(0, 6000)
    }));

  if (filteredMessages.length === 0) {
    return NextResponse.json(
      {
        error: "Provide at least one user message."
      },
      { status: 400 }
    );
  }

  const baseMessages: MinimalMessage[] = [
    {
      role: "system",
      content: systemInstruction
    },
    ...filteredMessages
  ];

  try {
    const completion = await openaiClient.chat.completions.create({
      model: "gpt-4o-mini",
      messages: baseMessages,
      temperature: 0.7,
      max_tokens: 800
    });

    const [choice] = completion.choices;
    const responseMessage = choice?.message;

    if (!responseMessage?.content) {
      return NextResponse.json(
        {
          error: "Chatify could not craft a response."
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        message: responseMessage
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[Chatify] OpenAI API error", error);
    return NextResponse.json(
      {
        error: "Chatify hit a snag contacting its intelligence core. Please retry."
      },
      { status: 502 }
    );
  }
}
