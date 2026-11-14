import type { ReactNode } from "react";
export function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-[1.15rem] pt-12">
      <h1 className="font-serif text-[2.45rem] font-bold leading-[1.1] tracking-tight sm:text-6xl">{title}</h1>
      {children}
    </div>
  );
}
