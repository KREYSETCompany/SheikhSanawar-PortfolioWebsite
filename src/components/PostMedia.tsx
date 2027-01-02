import { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { ChevronLeft, ChevronRight, ImageOff } from 'lucide-react';
import { resolveMedia } from '@/lib/community.functions';

export function PostMedia({ postId }: { postId: string }) {
  const f = useServerFn(resolveMedia);
  const { data } = useQuery({ queryKey: ['media', postId], queryFn: () => f({ data: { postId } }) });
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const slides = data?.filter((m) => m.type !== 'audio') ?? [];
  const go = (i: number) => track.current?.scrollTo({ left: i * track.current.clientWidth, behavior: 'smooth' });
  const arrow = 'btn-3d absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-glass-edge bg-card p-0 leading-none shadow-lg [&_svg]:block [&_svg]:h-5 [&_svg]:w-5';
  return (
    <div className="mt-8 space-y-5">
      {slides.length > 0 && (
        <div aria-roledescription="carousel">
          <div className="relative">
            <div ref={track} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="flex snap-x snap-mandatory overflow-x-auto rounded-2xl bg-muted [scrollbar-width:none]">
              {slides.map((m) => (
                <div key={m.path} className="grid aspect-[4/5] w-full shrink-0 snap-center place-items-center">
                  {m.type === 'image' ? (m.url && !failed[m.path] ? <img src={m.url} alt={m.name} onError={() => setFailed(current => ({ ...current, [m.path]: true }))} className="h-full w-full object-contain" /> : <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted-foreground"><ImageOff className="h-8 w-8" /><span className="text-sm">Image Unavailable</span></div>) : <video controls playsInline src={m.url} className="h-full w-full object-contain" />}
                </div>
              ))}
            </div>
            {at > 0 && <button type="button" aria-label="Previous" onClick={() => go(at - 1)} className={`${arrow} left-2`}><ChevronLeft aria-hidden="true" /></button>}
            {at < slides.length - 1 && <button type="button" aria-label="Next" onClick={() => go(at + 1)} className={`${arrow} right-2`}><ChevronRight aria-hidden="true" /></button>}
          </div>
          {slides.length > 1 && <div className="mt-3 flex justify-center gap-1.5">{slides.map((m, i) => <span key={m.path} className={`h-2 w-2 rounded-full ${i === at ? 'bg-primary' : 'bg-muted-foreground/40'}`} />)}</div>}
        </div>
      )}
      {data?.filter((m) => m.type === 'audio').map((m) => <audio key={m.path} controls src={m.url} className="w-full" />)}
    </div>
  );
}

export function PostCover({ postId }: { postId: string }) {
  const f = useServerFn(resolveMedia);
  const { data } = useQuery({ queryKey: ['media', postId], queryFn: () => f({ data: { postId } }) });
  const images = data?.filter((m) => m.type === 'image') ?? [];
  const [failed, setFailed] = useState(false);
  if (!images[0] || failed || !images[0].url) return null;
  return (
    <>
      <img src={images[0].url} alt={images[0].name} loading="lazy" onError={() => setFailed(true)} className="absolute inset-0 h-full w-full object-cover" />
      {images.length > 1 && <span className="absolute right-3 top-3 rounded-full bg-background/80 px-2 py-1 text-xs">1 / {images.length}</span>}
    </>
  );
}
