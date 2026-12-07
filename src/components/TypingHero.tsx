import { BriefcaseBusiness, Gamepad2, Video } from "lucide-react";

const roles = [
  { icon: Video, label: "Content Creator" },
  { icon: Gamepad2, label: "Gamer" },
  { icon: BriefcaseBusiness, label: "Entrepreneur" },
];

export function TypingHero() {
  return (
    <section className="typing-hero flex h-[68svh] min-h-[28rem] max-h-[44rem] flex-col items-center justify-center px-5 text-center">
      <h1 aria-label="Sheikh Sanawar ✨" className="max-w-full font-serif text-3xl font-bold leading-tight sm:text-6xl">
        <span aria-hidden="true" className="typing-line typing-name">Sheikh Sanawar ✨</span>
      </h1>
      <p aria-label="Portfolio Website" className="mt-4 max-w-full font-serif text-xl sm:text-3xl">
        <span aria-hidden="true" className="typing-line typing-subtitle">Portfolio Website</span>
      </p>
      <div className="mt-9 grid w-full max-w-xl grid-cols-3 gap-2">
        {roles.map(({ icon: Icon, label }) => (
          <span key={label} className="glass-panel flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-xl px-2 py-3 text-xs sm:text-base">
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{label}</span>
          </span>
        ))}
      </div>
    </section>
  );
}