import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

// Initialize the Google Gen AI SDK
// The API key is automatically injected at runtime via process.env.GEMINI_API_KEY
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

export async function POST(req: NextRequest) {
  try {
    const { messages, marketContext } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Invalid request. 'messages' array is required." },
        { status: 400 }
      );
    }

    // Standardize system instruction based on fintech context
    const systemInstruction = `
You are the SireidX Elite AI Trading Assistant, an advanced quantitative analyst and veteran multi-asset market strategist.
Your purpose is to assist SireidX traders with professional insights, market calculations, risk management strategies, and educational explanations.

Tone guidelines:
- Highly professional, analytical, objective, and supportive.
- Speak with confidence, citing financial logic (e.g., risk-to-reward ratios, volatility, order flows).
- Refrain from giving absolute financial advice; instead, frame recommendations as "educational strategies", "analytical possibilities", or "historical statistical patterns".
- Mention SireidX features where relevant: Copy Trading, $10K-$200K Prop Firm Challenges, leverage options, or M-Pesa instant deposit.

Context about current markets:
${marketContext || "All major markets (Forex, Crypto, Stocks, Indices, Commodities) are live and active with 24/7 coverage."}
`;

    // Map messages array to Gemini's required structure or create a chat
    // For simplicity and speed, let's format the chat history into a single prompt or use generating content
    // We can pass the conversation as formatted string or convert to parts.
    // Let's format the conversation properly for generateContent:
    const formattedContents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const replyText = response.text || "I apologize, I could not process that request at the moment.";

    return NextResponse.json({ reply: replyText });
  } catch (error: any) {
    console.error("Error in SireidX AI Assistant:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to generate AI response" },
      { status: 500 }
    );
  }
}
