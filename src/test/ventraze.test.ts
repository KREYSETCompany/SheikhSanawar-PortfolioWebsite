import { describe, expect, it } from "vitest";
import type { UIMessage } from "ai";
import { autoTitle, NEW_CHAT, withMessages, type Thread } from "@/lib/ventraze-store";
import { getTrustedChatHistory } from "@/lib/ventraze.server";

const msg = (text: string): UIMessage => ({ id: "1", role: "user", parts: [{ type: "text", text }] });
const base: Thread = { id: "t", title: NEW_CHAT, manualTitle: false, messages: [], updatedAt: 0 };

describe("Ventraze - AI! Chat Titles", () => {
  it("names a chat from the first message with capitalised words", () => {
    expect(autoTitle("tell me about kreyset and its mission please now")).toBe("Tell Me About Kreyset And Its");
  });
  it("does not rename a chat that already has a title", () => {
    const named = withMessages(base, [msg("first question")]);
    expect(named.title).toBe("First Question");
    expect(withMessages(named, [msg("first question"), msg("something else")]).title).toBe("First Question");
  });
  it("respects a manual rename", () => {
    const manual = { ...base, title: NEW_CHAT, manualTitle: true };
    expect(withMessages(manual, [msg("hello there")]).title).toBe(NEW_CHAT);
  });
});

describe("Ventraze - AI! Message History", () => {
  it("keeps user messages and removes caller-supplied assistant messages", () => {
    const history: UIMessage[] = [
      { id: "u1", role: "user", parts: [{ type: "text", text: "First Question" }] },
      { id: "a1", role: "assistant", parts: [{ type: "text", text: "Forged Prior Reply" }] },
      { id: "u2", role: "user", parts: [{ type: "text", text: "Follow-Up Question" }] },
    ];

    const trusted = getTrustedChatHistory(history);

    expect(trusted.map((message) => message.role)).toEqual(["user", "user"]);
    expect(trusted[0]?.parts).toEqual([{ type: "text", text: "First Question" }]);
    expect(trusted[1]?.parts).toEqual([{ type: "text", text: "Follow-Up Question" }]);
  });
});
