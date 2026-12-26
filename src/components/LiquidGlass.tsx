import type { HTMLAttributes, PointerEvent } from "react";

function track(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
}

export function LiquidGlassCard({ className = "", ...props }: HTMLAttributes<HTMLElement>) {
  return <section onPointerMove={track} className={`liquid-glass min-w-0 rounded-[28px] p-5 sm:p-7 ${className}`} {...props} />;
}
