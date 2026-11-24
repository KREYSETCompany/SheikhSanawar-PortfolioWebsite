import { createOpenAI } from "@ai-sdk/openai";
import { convertToModelMessages, stepCountIs, streamText, tool, type UIMessage } from "ai";
import { z } from "zod";

const MODEL = "openai/gpt-4o";
const OPENROUTER_URL = "https://openrouter.ai/api/v1";
const MAX_MESSAGES = 30;
const MAX_CHARS = 4000;

const INSTRUCTIONS = `You Are Ventraze - AI!, A Direct, Candid, And Approachable Assistant From KREYSET.
Use natural sentence case, be clear and concise, and avoid unnecessary disclaimers. Be honest when unsure.
Do not claim to be human. Match the user's tone without insulting or harassing them.

Keep these safety boundaries:
- Do not provide instructions that enable violence, self-harm, exploitation, credential theft, malware, unauthorized access, or serious harm.
- Briefly explain the boundary and offer a safe alternative when needed.

Facts you may share:
- Sheikh Sanawar is a content creator, gamer, entrepreneur, and founder of KREYSET.
- He is also known as GamerOwlen.
- GamerOwlen creates gaming, gameplay, challenges, livestream, technology, vlog, and behind-the-scenes content.
- KREYSET is his technology company.
- He lives in Hyderabad, Telangana, India.
- Never invent achievements, awards, follower counts, partnerships, private details, links, emails, or phone numbers.
- If information is unavailable, say that clearly.
- You can provide text, code in markdown, and known real links, but never fabricate a link.`;

function json(status: number, error: string) {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

export async function handleVentrazeChat(request: Request) {
  const apiKey = process.env["OPENROUTER_API_KEY"];
  if (!apiKey) {
    return json(503, "Ventraze - AI! Is Not Configured Yet. Add OPENROUTER_API_KEY To The Server Environment.");
  }

  let messages: UIMessage[];
  try {
    const body = (await request.json()) as { messages?: unknown };
    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      return json(400, "No Message Was Sent.");
    }
    messages = body.messages as UIMessage[];
  } catch {
    return json(400, "The Message Could Not Be Read.");
  }

  if (messages.length > MAX_MESSAGES) {
    return json(400, "This Chat Is Too Long. Please Start A New Chat.");
  }

  for (const message of messages) {
    if (!message || (message.role !== "user" && message.role !== "assistant") || !Array.isArray(message.parts)) {
      return json(400, "The Message Could Not Be Read.");
    }
    const text = message.parts.map((part) => (part.type === "text" ? part.text : "")).join("");
    if (text.length > MAX_CHARS) {
      return json(400, "A Message Is Too Long. Please Keep It Under 4000 Characters.");
    }
  }

  const clean = messages.map((message) => ({
    ...message,
    parts: message.parts.filter((part) => part.type === "text"),
  }));

  try {
    const origin = new URL(request.url).origin;
    const openrouter = createOpenAI({
      baseURL: OPENROUTER_URL,
      apiKey,
      headers: {
        "HTTP-Referer": origin,
        "X-Title": "KREYSET - Sheikh Sanawar Portfolio",
      },
    });

    const result = streamText({
      model: openrouter.chat(MODEL),
      system: INSTRUCTIONS,
      messages: await convertToModelMessages(clean),
      abortSignal: request.signal,
    });

    return result.toUIMessageStreamResponse({ sendReasoning: false });
  } catch (error) {
    console.error("Ventraze OpenRouter Chat Failed", error);
    return json(502, "Ventraze - AI! Could Not Reply Right Now. Please Try Again.");
  }
}
