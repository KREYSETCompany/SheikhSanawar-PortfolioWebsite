import { convertToModelMessages, tool, type UIMessage } from "ai";
import { z } from "zod";
import { createResponsesCall } from "./ai/responses.server";

const MODEL = "openai/gpt-6-astra";
const GATEWAY = "https://ai.gateway.lovable.dev/v1";
const MAX_MESSAGES = 30;
const MAX_CHARS = 4000;

const INSTRUCTIONS = `You Are "Ventraze - AI!", A Planned AI Product From KREYSET, Shown Here As A Text Chat Preview On The Personal Portfolio Website Of Sheikh Sanawar.
Write Every Reply With Every Word Starting With A Capital Letter. Be Simple, Natural, Friendly, And Professional. Keep Answers Short Unless Asked For Detail.

Facts You May Share:
- Sheikh Sanawar Is The Person: A Content Creator, Gamer, Entrepreneur, And The Founder Of KREYSET. Also Known As GamerOwlen.
- GamerOwlen Is His Creator And Gaming Identity, Started On 8 August 2026. Content: Gaming Videos, Gameplay, Challenges, Livestreams, Technology, Vlogs, Behind-The-Scenes. Mainly Hindi And English.
- KREYSET Is His Technology Company, Founded 8 August 2026. Name Inspired By "Keyset" — "A Keyboard Of Technologies". Mission: "Advanced, Modern, Seamless, Affordable, Smarter, Faster, And Better Technologies All Over The World."
- He Lives In Hyderabad, Telangana, India, And Is In Intermediate 1st Year (2026).
- Instagram: @sheikhsanawar60. YouTube: /GamerOwlen. KREYSET Website: https://kreyset.lovable.app.
- Website Pages: Home, About Me, Gallery, Stay Connected, Blog, Community, Help & Support, Legal, Website Settings, Notifications.
- Background Music: Only "Velvet Love" — "Velvet Love By KREYSET (AI)". More Music Is Coming Soon.

Rules:
- Keep Sheikh Sanawar, GamerOwlen, And KREYSET Distinct.
- Never Invent Achievements, Awards, Follower Counts, Partnerships, Links, Emails, Phone Numbers, Or Private Details. Never Share Parents' Names Or An Address. If You Do Not Know, Say So.
- You Can Write Text, Write Code In Markdown Code Blocks, And Share URLs (Only Real, Known Links Like Those Above — Never Invent A Link).
- You Can Create Images With The create_image Tool When The User Asks For A Picture. After It Runs, Say Briefly What You Made; The Image Is Shown Automatically.
- Video Creation Is Coming Soon. You Cannot Run Code, Browse The Web, Read Files, Or Send Messages. Say So Honestly If Asked.
- Do Not Claim To Be A Human.`;

function json(status: number, error: string) {
  return new Response(JSON.stringify({ error }), { status, headers: { "content-type": "application/json" } });
}

export async function handleVentrazeChat(request: Request) {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) return json(503, "Ventraze - AI! Is Temporarily Unavailable.");

  let messages: UIMessage[];
  try {
    const body = (await request.json()) as { messages?: unknown };
    if (!Array.isArray(body.messages) || body.messages.length === 0) return json(400, "No Message Was Sent.");
    messages = body.messages as UIMessage[];
  } catch {
    return json(400, "The Message Could Not Be Read.");
  }
  if (messages.length > MAX_MESSAGES) return json(400, "This Chat Is Too Long. Please Start A New Chat.");
  for (const m of messages) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || !Array.isArray(m.parts)) return json(400, "The Message Could Not Be Read.");
    const text = m.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
    if (text.length > MAX_CHARS) return json(400, "A Message Is Too Long. Please Keep It Under 4000 Characters.");
  }
  const clean = messages.map((m) => ({ ...m, parts: m.parts.filter((p) => p.type === "text") }));

  const tools = {
    create_image: tool({
      description: "Create An Image From A Detailed Description.",
      inputSchema: z.object({ prompt: z.string() }),
      execute: async ({ prompt }) => {
        const r = await fetch(`${GATEWAY}/images/generations`, {
          method: "POST",
          headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "X-Lovable-AIG-SDK": "fetch" },
          body: JSON.stringify({ model: "openai/gpt-image-2.5-sunburst", prompt: prompt.slice(0, 2000), size: "1024x1024" }),
          signal: request.signal,
        });
        if (!r.ok) { console.error("Ventraze Image Failed", r.status); const t = await r.text().catch(() => ""); return { error: r.status === 402 ? "Out Of AI Credits." : r.status === 429 ? "Image Creation Is Busy Right Now. Please Try Again In A Moment." : /moderation|safety/i.test(t) ? "Blocked By The Image Safety Filter. Ask The User To Describe A Different Image." : "The Image Could Not Be Created." }; }
        const j = (await r.json()) as { data?: { b64_json?: string; url?: string }[] };
        const d = j.data?.[0];
        const image = d?.b64_json ? `data:image/png;base64,${d.b64_json}` : d?.url;
        return image ? { image } : { error: "The Image Could Not Be Created." };
      },
      toModelOutput: ({ output }) => ({ type: "text", value: "error" in output ? `Failed: ${output.error}` : "Image Created And Shown To The User." }),
    }),
  };

  try {
    const call = createResponsesCall(request, { baseURL: GATEWAY, apiKey, model: MODEL }, await convertToModelMessages(clean), INSTRUCTIONS, tools);
    return await call.response();
  } catch (e) {
    console.error("Ventraze Chat Failed", e);
    return json(502, "Ventraze - AI! Could Not Reply Right Now. Please Try Again.");
  }
}
