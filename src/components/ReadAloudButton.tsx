import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

export function ReadAloudButton({ text, label = "Read Aloud" }: { text: string; label?: string }) {
  const [speaking, setSpeaking] = useState(false);
  const mine = useRef(false);
  // Leaving The Page Stops The Voice That This Button Started.
  useEffect(() => () => { if (mine.current) window.speechSynthesis?.cancel(); }, []);
  const speak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speaking) { window.speechSynthesis.cancel(); setSpeaking(false); mine.current = false; return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 1;
    utterance.onend = () => { mine.current = false; setSpeaking(false); };
    utterance.onerror = () => { mine.current = false; setSpeaking(false); };
    setSpeaking(true);
    mine.current = true;
    window.speechSynthesis.speak(utterance);
  };
  return <button type="button" onClick={speak} disabled={!text.trim()} aria-pressed={speaking} className="btn-3d inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium">
    {speaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}{speaking ? "Stop Reading" : label}
  </button>;
}
