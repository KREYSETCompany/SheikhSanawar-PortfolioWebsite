import { useEffect, useState } from "react";

const LANGS = [["en", "English"], ["hi", "हिन्दी"], ["te", "తెలుగు"], ["or", "ଓଡ଼ିଆ"], ["ur", "اردو"], ["mr", "मराठी"], ["kn", "ಕನ್ನಡ"], ["ta", "தமிழ்"], ["ml", "മലയാളം"], ["bn", "বাংলা"], ["gu", "ગુજરાતી"], ["pa", "ਪੰਜਾਬੀ"], ["ar", "العربية"], ["zh-CN", "中文"], ["es", "Español"], ["fr", "Français"], ["de", "Deutsch"], ["pt", "Português"], ["ru", "Русский"], ["ja", "日本語"], ["ko", "한국어"]];
const current = () => document.cookie.match(/googtrans=\/en\/([\w-]+)/)?.[1] ?? "en";

export function LanguagePicker() {
  const [lang, setLang] = useState("en");
  useEffect(() => setLang(current()), []);
  const choose = (next: string) => {
    document.cookie = next === "en" ? "googtrans=; path=/; max-age=0" : `googtrans=/en/${next}; path=/; max-age=31536000`;
    window.location.reload();
  };
  return (
    <div className="notranslate mt-4">
      <label className="block text-base">Preferred Language
        <select className="field mt-2 min-h-12 w-full px-4" value={lang} onChange={(e) => choose(e.target.value)}>
          {LANGS.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
      <p className="mt-2 text-sm text-muted-foreground">Translation Is Done Automatically By Google And May Have Mistakes. The English Text Is The Official One.</p>
    </div>
  );
}

// Loads Google Translate Only After A Visitor Picks Another Language.
export function Translator() {
  useEffect(() => {
    if (current() === "en" || document.getElementById("gt-script")) return;
    // Google Translate Moves Text Nodes; This Stops React From Crashing When That Happens.
    const remove = Node.prototype.removeChild, insert = Node.prototype.insertBefore;
    Node.prototype.removeChild = function <T extends Node>(this: Node, child: T) { return child.parentNode === this ? (remove.call(this, child) as T) : child; };
    Node.prototype.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null) { return insert.call(this, node, ref && ref.parentNode !== this ? null : ref) as T; };
    const w = window as unknown as Record<string, unknown>;
    w["startTranslate"] = () => { const g = w["google"] as { translate: { TranslateElement: new (o: object, id: string) => void } }; new g.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false }, "gt-box"); };
    const box = document.createElement("div"); box.id = "gt-box"; box.hidden = true;
    const script = document.createElement("script"); script.id = "gt-script"; script.src = "https://translate.google.com/translate_a/element.js?cb=startTranslate";
    document.body.append(box, script);
  }, []);
  return null;
}
