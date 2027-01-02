import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ImageOff } from "lucide-react";
import { resolveQuestionMedia } from "@/lib/community.functions";

export function QuestionMedia({ questionId }: { questionId: string }) {
  const resolve = useServerFn(resolveQuestionMedia);
  const query = useQuery({ queryKey: ["question-media", questionId], queryFn: () => resolve({ data: { questionId } }) });
  if (!query.data?.length) return null;
  return <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
    {query.data.map(item => <figure key={item.path} className="overflow-hidden rounded-xl border border-border bg-muted">
      {item.type === "image" ? <img src={item.url} alt={item.name} loading="lazy" className="aspect-square h-full w-full object-cover" onError={event => { event.currentTarget.style.display = "none"; }} /> : <video src={item.url} controls playsInline className="aspect-square h-full w-full object-contain"/>}
    </figure>)}
  </div>;
}
