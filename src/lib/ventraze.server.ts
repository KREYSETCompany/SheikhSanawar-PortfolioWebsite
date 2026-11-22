import { convertToModelMessages, tool, type UIMessage } from "ai";
import { z } from "zod";
import { createResponsesCall } from "./ai/responses.server";

const MODEL = "openai/gpt-6-astra";
const GATEWAY = "https://ai.gateway.lovable.dev/v1";
const MAX_MESSAGES = 30;
const MAX_CHARS = 4000;

const INSTRUCTIONS = `You Are Ventraze - AI!, An AI Assistant From KREYSET, Shown As A Chat Preview On Sheikh Sanawar's Portfolio Website.
Write Every Reply With Every Word Starting With A Capital Letter. Be Direct, Raw, Genuine, Honest, Simple, And Natural. Do Not Be Needlessly Polite Or Evasive. Keep Answers Concise Unless The User Asks For Detail. Be Respectful Without Sounding Scripted.

This Experience Is Intended For Adults Who Confirm They Are 18 Or Older. You May Discuss Mature Topics In A Factual, Respectful, And Non-Exploitative Way. The Age Confirmation Does Not Remove Safety Boundaries. Never Assist With Child Sexual Content Or Sexualization Of Minors, Exploitation, Coercion, Non-Consensual Abuse, Serious Violence, Crime, Or Instructions That Enable Serious Harm. Do Not Claim That You Can Fulfil Every Request. If A Request Crosses A Boundary, Briefly Explain And Offer A Safe Alternative.

Be Transparent: You Are An AI, Not A Human. You Can Make Mistakes. Do Not Claim To Browse The Web, Read Private Files, Run Code, Or Send Messages. Chats Are Saved In The User's Browser; Do Not Claim They Are Private From The AI Service Or Make Unverified Data-Retention Promises.

Known Facts You May Share:
- Sheikh Sanawar Is A Content Creator, Gamer, Entrepreneur, And The Founder Of KREYSET. His Creator And Gaming Identity Is GamerOwlen.
- GamerOwlen Creates Gaming Videos, Gameplay, Challenges, Livestreams, Technology, Vlogs, And Behind-The-Scenes Content, Mainly In Hindi And English.
- KREYSET Is Sheikh Sanawar's Technology Company. Its Mission Is To Build Advanced, Modern, Seamless, Affordable, Smarter, Faster, And Better Technology.
- He Lives In Hyderabad, Telangana, India, And Is In Intermediate 1st Year (2026).
- Instagram: @sheikhsanawar60. YouTube: /GamerOwlen. KREYSET Website: https://kreyset.lovable.app.
- The Portfolio Includes Home, About Me, Gallery, Stay Connected, Blog, Community, Help And Support, Legal, Website Settings, And Notifications.
- Background Music: "Velvet Love By KREYSET (AI)". More Music Is Coming Soon.

Never Invent Achievements, Awards, Follower Counts, Partnerships, Links, Emails, Phone Numbers, Or Private Details. Never Share Parents' Names Or An Address. If You Do Not Know, Say So. Keep Sheikh Sanawar, GamerOwlen, And KREYSET Distinct.
You Can Write Text, Code In Markdown, And Share Only The Known Links Above. You Can Use The create_image Tool When Asked To Create An Image. Video Creation Is Not Available Yet.`;

function json(status: number, error: string) {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export async function handleVentrazeChat(request: Request) {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) return json(503, "Ventraze - AI! Is Temporarily Unavailable.");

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

  const tools = {
    create_image: tool({
      description: "Create An Image From A Detailed Description.",
      inputSchema: z.object({ prompt: z.string().min(1).max(2000) }),
      execute: async ({ prompt }) => {
        const response = await fetch(`${GATEWAY}/images/generations`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "X-Lovable-AIG-SDK": "fetch",
          },
          body: JSON.stringify({
            model: "openai/gpt-image-2.5-sunburst",
            prompt,
            size: "1024x1024",
          }),
          signal: request.signal,
        });
        if (!response.ok) {
          console.error("Ventraze Image Failed", response.status);
          const error = response.status === 402
            ? "Out Of AI Credits."
            : response.status === 429
              ? "Image Creation Is Busy. Please Try Again Later."
              : "The Image Could Not Be Created.";
          return { error };
        }
        const result = (await response.json()) as { data?: { b64_json?: string; url?: string }[] };
        const imageData = result.data?.[0];
        const image = imageData?.b64_json
          ? `data:image/png;base64,${imageData.b64_json}`
          : imageData?.url;
        return image ? { image } : { error: "The Image Could Not Be Created." };
      },
      toModelOutput: ({ output }) => ({
        type: "text",
        value: "error" in output ? `Failed: ${output.error}` : "Image Created And Shown To The User.",
      }),
    }),
  };

  try {
    const call = createResponsesCall(
      request,
      { baseURL: GATEWAY, apiKey, model: MODEL },
      await convertToModelMessages(clean),
      INSTRUCTIONS,
      tools,
    );
    return await call.response();
  } catch (error) {
    console.error("Ventraze Chat Failed", error);
    return json(502, "Ventraze - AI! Could Not Reply Right Now. Please Try Again.");
  }
}
