import { useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

export function ReadAloudButton({ text, label = "Read Aloud" }: { text: string; label?: string }) {
  const [speaking, setSpeaking] = useState(false);
  const speak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speaking) { window.speechSynthesis.cancel(); setSpeaking(false); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 1;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };
  return <button type="button" onClick={speak} disabled={!text.trim()} aria-pressed={speaking} className="btn-3d inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium">
    {speaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}{speaking ? "Stop Reading" : label}
  </button>;
}
