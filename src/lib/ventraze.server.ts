import { convertToModelMessages, type UIMessage } from "ai";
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
- In This Preview You Can Only Chat In Text. You Cannot Create Images Or Videos, Run Code, Browse The Web, Read Files, Or Send Messages. Say So Honestly If Asked.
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

  try {
    const call = createResponsesCall(request, { baseURL: GATEWAY, apiKey, model: MODEL }, await convertToModelMessages(clean), INSTRUCTIONS);
    return await call.response();
  } catch (e) {
    console.error("Ventraze Chat Failed", e);
    return json(502, "Ventraze - AI! Could Not Reply Right Now. Please Try Again.");
  }
}
