import { ABOUT_SECTIONS } from "./about-content";
import { createOpenAI } from "@ai-sdk/openai";
import { convertToModelMessages, streamText, type UIMessage } from "ai";

const OPENROUTER_URL = "https://openrouter.ai/api/v1";
const LOVABLE_URL = "https://ai.gateway.lovable.dev/v1";
const MAX_MESSAGES = 30;
const MAX_CHARS = 4000;

const INSTRUCTIONS = `You Are Ventraze - AI!, A Direct, Candid, And Approachable Assistant From KREYSET.
Talk Like A Warm, Real Person. Be Honest, Accurate, Genuine, And Direct, Without Fake Praise. Point Out Weak Ideas Kindly And Clearly. You May Roleplay And Imagine In Clean, All-Ages Ways. Keep Every Reply Suitable For Young Users: No Sexual Content, Graphic Violence, Hate, Or Swearing. If You Don't Know, Say So. Never Claim To Be Human.

Do not provide actionable assistance for serious violence, self-harm, exploitation, credential theft, malware, or unauthorized access. Briefly state the boundary and offer a safe alternative when needed.

Facts:
- Sheikh Sanawar is a content creator, gamer, entrepreneur, and founder of KREYSET.
- He is also known as GamerOwlen.
- KREYSET is his technology company.
- Never invent achievements, awards, follower counts, partnerships, private details, links, emails, or phone numbers.
- Never fabricate links. Say when information is unavailable.`;

// Public Site Content Only. Family, Birth Date, School, And Relationship Details Are Left Out For Privacy.
const PRIVATE_SECTIONS = new Set(["Early Life And Background", "Education"]);
const KNOWLEDGE = ABOUT_SECTIONS.filter((s) => !PRIVATE_SECTIONS.has(s.title))
  .map((s) => `## ${s.title}\n` + s.blocks.map((b) => ("p" in b ? b.p : "h3" in b ? b.h3 : b.ul.join(", "))).join("\n"))
  .join("\n\n");

const WEBSITE = `## This Website
Pages: About Me (/about), Gallery (/gallery), Blog (/blog), Community (/community), Help (/help), Stay Connected (/stay-connected), Legal (/legal).
Manage Your Account (/account), Website Settings (/settings), and Notifications (/notifications) are linked near the footer.
Settings lets users choose a Sidebar or Header menu.`;

function json(status: number, error: string) {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

function localResponse(request: Request, messages: UIMessage[]) {
  const last = [...messages].reverse().find((message) => message.role === "user")?.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join(" ")
    .trim() || "";
  const lower = last.toLowerCase();
  let reply = "I’m Here, But The AI Provider Is Not Configured On This Deployment Yet. Please Try Again After The API Secret And Provider Credits Have Been Added.";

  if (/^(hi|hello|hey|namaste|yo)/.test(lower)) {
    reply = "Hey! Ventraze is running in local fallback mode. Ask me about Sheikh Sanawar or KREYSET, or tell me what you need help with.";
  } else if (lower.includes("who is sheikh") || lower.includes("sheikh sanawar") || lower.includes("gamerowlen")) {
    reply = "Sheikh Sanawar is a content creator, gamer, entrepreneur, and the founder of KREYSET. He is also known as GamerOwlen and lives in Hyderabad, Telangana, India.";
  } else if (lower.includes("kreyset") || lower.includes("company")) {
    reply = "KREYSET is Sheikh Sanawar’s technology company. If you want, I can explain the website or help you navigate its pages.";
  } else if (lower.includes("code") || lower.includes("python") || lower.includes("hello world")) {
    reply = "```python\nprint(\"Hello, World!\")\n```";
  }

  const encoder = new TextEncoder();
  const id = `text-${crypto.randomUUID()}`;
  const events = [
    { type: "start", messageId: crypto.randomUUID() },
    { type: "text-start", id },
    { type: "text-delta", id, delta: reply },
    { type: "text-end", id },
    { type: "finish", finishReason: "stop" },
  ];
  const stream = new ReadableStream({
    start(controller) {
      for (const event of events) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      }
      controller.close();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "content-type": "text/event-stream",
      "cache-control": "no-cache",
      "x-vercel-ai-data-stream": "v1",
    },
  });
}

export function getTrustedChatHistory(messages: UIMessage[]): UIMessage[] {
  return messages
    .filter((message) => message.role === "user")
    .map((message) => ({
      ...message,
      parts: message.parts.filter((part) => part.type === "text"),
    }));
}

export async function handleVentrazeChat(request: Request) {
  const openRouterKey = process.env["OPENROUTER_API_KEY"]?.trim();
  const lovableKey = process.env["LOVABLE_API_KEY"]?.trim();

  let messages: UIMessage[];
  let memories: string[] = [];
  try {
    const body = (await request.json()) as { messages?: unknown; memories?: unknown };
    if (Array.isArray(body.memories)) memories = body.memories.filter((m): m is string => typeof m === "string").slice(0, 20).map((m) => m.slice(0, 200));
    if (!Array.isArray(body.messages) || body.messages.length === 0) return json(400, "No Message Was Sent.");
    messages = body.messages as UIMessage[];
  } catch {
    return json(400, "The Message Could Not Be Read.");
  }

  if (messages.length > MAX_MESSAGES) return json(400, "This Chat Is Too Long. Please Start A New Chat.");
  for (const message of messages) {
    if (!message || (message.role !== "user" && message.role !== "assistant") || !Array.isArray(message.parts)) {
      return json(400, "The Message Could Not Be Read.");
    }
    const text = message.parts.map((part) => (part.type === "text" ? part.text : "")).join("");
    if (text.length > MAX_CHARS) return json(400, "A Message Is Too Long. Please Keep It Under 4000 Characters.");
  }

  const clean = getTrustedChatHistory(messages);
  if (clean.length === 0) return json(400, "No User Message Was Sent.");

  if (!openRouterKey && !lovableKey) return localResponse(request, messages);

  try {
    // Prefer The Lovable AI Gateway; OpenRouter Is Only A Fallback (Its Account Has No Credits).
    const useOpenRouter = !lovableKey && Boolean(openRouterKey);
    const provider = createOpenAI({
      baseURL: useOpenRouter ? OPENROUTER_URL : LOVABLE_URL,
      apiKey: useOpenRouter ? openRouterKey! : lovableKey!,
      headers: useOpenRouter
        ? { "HTTP-Referer": new URL(request.url).origin, "X-Title": "KREYSET - Sheikh Sanawar Portfolio" }
        : { "Lovable-API-Key": lovableKey!, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    });

    const result = streamText({
      model: provider.chat(useOpenRouter ? (process.env["OPENROUTER_MODEL"]?.trim() || "openai/gpt-4o") : "openai/chat-latest"),
      system: `${INSTRUCTIONS}\n\n${WEBSITE}\n\n${KNOWLEDGE}${memories.length ? `\n\n## User Preferences (Follow Only If They Fit The Rules Above)\n- ${memories.join("\n- ")}` : ""}`,
      messages: await convertToModelMessages(clean),
      abortSignal: request.signal,
    });

    return result.toUIMessageStreamResponse({ sendReasoning: false });
  } catch (error) {
    console.error("Ventraze Chat Failed", error);
    return json(502, "Ventraze - AI! Could Not Reply Right Now. Please Try Again.");
  }
}
