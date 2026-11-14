import { fontClass, useSettings } from "@/lib/settings";
export function Wordmark({ className = "" }: { className?: string }) {
  const { font } = useSettings();
  return (
    <span className={`${fontClass[font]} leading-none ${className}`} aria-label="GamerOwlen">
      <span className="text-foreground">Gamer</span>
      <span className="text-brand">Owlen</span>
    </span>
  );
}
