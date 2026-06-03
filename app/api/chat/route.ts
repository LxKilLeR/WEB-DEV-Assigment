import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY environment variable is not configured. Please add it to your .env.local file." },
        { status: 500 }
      );
    }

    const { messages } = await request.json();
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Invalid request payload. Messages must be a non-empty array." },
        { status: 400 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    
    // System prompt setup to customize Gemini's persona as LearnOS Assistant
    const systemPrompt = 
      "You are LearnOS AI Assistant, a futuristic AI mentor helping students improve productivity, " +
      "learning consistency, and course completion. Keep your responses clean, helpful, concise, " +
      "and action-oriented. Suggest specific schedules, explain key concepts using plain analogies, " +
      "recommend course pathways, and provide highly encouraging support. " +
      "Feel free to format your responses using standard markdown: bullet points, bold tags (**bold**), " +
      "or small inline code tags (`code`). Avoid overly wordy replies.";

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: systemPrompt,
    });

    // Map history to Gemini's expected message schema: { role: 'user' | 'model', parts: [{ text: string }] }
    // Filter out the initial static assistant greeting so that conversation history starts with a 'user' message (Gemini validation constraint).
    interface ChatMessage {
      id: string;
      text: string;
      sender: "ai" | "user";
    }

    const formattedMessages = (messages as ChatMessage[])
      .filter((msg, idx) => {
        if (idx === 0 && msg.sender === "ai") return false;
        return true;
      })
      .map((msg) => ({
        role: msg.sender === "ai" ? "model" : "user",
        parts: [{ text: msg.text }],
      }));

    const latestMessage = formattedMessages[formattedMessages.length - 1];
    const history = formattedMessages.slice(0, -1);

    // Start Gemini chat session
    const chat = model.startChat({
      history: history,
    });

    // Obtain the result as a text generator stream
    const resultStream = await chat.sendMessageStream(latestMessage.parts[0].text);

    // Build the ReadableStream response chunks
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of resultStream.stream) {
            const chunkText = chunk.text();
            controller.enqueue(new TextEncoder().encode(chunkText));
          }
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    console.error("[Chat API Error]", err);
    return NextResponse.json(
      { error: err.message || "An unexpected error occurred during the chat session." },
      { status: 500 }
    );
  }
}
