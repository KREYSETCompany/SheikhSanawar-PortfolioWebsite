import { useEffect, useState } from "react";
import { getFestivalSeason, type FestivalSeason } from "@/lib/festival-calendar";
import { useSettings } from "@/lib/settings";

const snowflakes = Array.from({ length: 28 }, (_, index) => index);
const fireworks = [
  { left: "18%", top: "28%", delay: "0s" },
  { left: "74%", top: "22%", delay: "1.1s" },
  { left: "54%", top: "48%", delay: "2.2s" },
  { left: "88%", top: "56%", delay: "0.6s" },
];
const confetti = Array.from({ length: 18 }, (_, index) => index);
const lanterns = ["12%", "37%", "68%", "91%"];

export function SeasonalEffects() {
  const { seasonalEffects, reduceMotion, quality } = useSettings();
  const [season, setSeason] = useState<FestivalSeason | null>(null);
  const lowEffects = quality === "142p" || quality === "244p" || quality === "360p";

  useEffect(() => {
    const updateSeason = () => setSeason(getFestivalSeason(new Date()));
    updateSeason();
    const timer = window.setInterval(updateSeason, 60 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (seasonalEffects && season && !reduceMotion && !lowEffects) root.dataset["festival"] = season.id;
    else root.removeAttribute("data-festival");
    return () => root.removeAttribute("data-festival");
  }, [season, seasonalEffects, reduceMotion, lowEffects]);

  if (
    !season ||
    !seasonalEffects ||
    reduceMotion ||
    lowEffects
  ) {
    return null;
  }

  return (
    <div className={`seasonal-effects seasonal-${season.id}`} aria-hidden="true">
      {season.id === "christmas" &&
        snowflakes.map((flake) => (
          <span
            key={flake}
            className="seasonal-snowflake"
            style={{
              left: `${(flake * 37) % 101}%`,
              animationDelay: `${-((flake * 3) % 19)}s`,
              animationDuration: `${10 + ((flake * 7) % 13)}s`,
              fontSize: `${10 + ((flake * 11) % 15)}px`,
            }}
          >
            ❄
          </span>
        ))}
      {season.id === "diwali" &&
        fireworks.map((firework, index) => (
          <span
            key={index}
            className="seasonal-firework"
            style={{ left: firework.left, top: firework.top, animationDelay: firework.delay }}
          />
        ))}
      {season.id === "pongal" &&
        [0, 1, 2].map((kite) => (
          <span
            key={kite}
            className="seasonal-kite"
            style={{ left: `${20 + kite * 28}%`, animationDelay: `${kite * -3}s` }}
          />
        ))}
      {season.id === "eid" &&
        lanterns.map((left, index) => (
          <span
            key={left}
            className="seasonal-lantern"
            style={{ left, animationDelay: `${index * -1.5}s` }}
          >
            ☾
          </span>
        ))}
      {(season.id === "new-year" || season.id === "independence-day") &&
        confetti.map((piece) => (
          <span
            key={piece}
            className={`seasonal-confetti${season.id === "independence-day" ? " seasonal-tricolor" : ""}`}
            style={{
              left: `${(piece * 43) % 100}%`,
              animationDelay: `${-((piece * 5) % 12)}s`,
              animationDuration: `${8 + ((piece * 3) % 7)}s`,
            }}
          />
        ))}
      {season.id === "holi" &&
        [0, 1, 2, 3].map((powder) => (
          <span key={powder} className={`seasonal-powder seasonal-powder-${powder + 1}`} />
        ))}
      <span className="sr-only">{season.name} Seasonal Decorations</span>
    </div>
  );
}
