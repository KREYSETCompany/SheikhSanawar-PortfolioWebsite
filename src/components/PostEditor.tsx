import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { Pencil, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account";
import { supabase } from "@/integrations/supabase/client";
import type { Media } from "@/lib/community.functions";
import { updatePost } from "@/lib/community.functions";
import { parseHashtags } from "@/lib/community-schemas";

type EditablePost = { id: string; slug: string; title: string; body: string; code: string; media: Media[]; tags: string[]; author_id: string | null };
export function PostEditor({ post }: { post: EditablePost }) {
  const { user } = useAccount();
  const save = useServerFn(updatePost);
  const cache = useQueryClient();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(post.title);
  const [body, setBody] = useState(post.body);
  const [code, setCode] = useState(post.code || "");
  const [tags, setTags] = useState(post.tags.join(", "));
  const [media, setMedia] = useState<Media[]>(post.media ?? []);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => { setTitle(post.title); setBody(post.body); setCode(post.code || ""); setTags(post.tags.join(", ")); setMedia(post.media ?? []); }, [post]);
  if (!user || user.id !== post.author_id) return null;
  async function upload(files: FileList | null) {
    if (!files || !user) return;
    setBusy(true); setMessage("");
    try {
      const added: Media[] = [];
      if (files.length + media.length > 8) throw new Error("Choose Up To Eight Files In Total.");
      for (const file of Array.from(files)) {
        const type = file.type.startsWith("image/") ? "image" : file.type.startsWith("audio/") ? "audio" : file.type.startsWith("video/") ? "video" : null;
        if (!type || file.type === "image/svg+xml" || file.size === 0 || file.size > 50 * 1048576) throw new Error("Choose An Image, Audio, Or Video Up To 50 MB.");
        const path = `${user.id}/${crypto.randomUUID()}.${file.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "bin"}`;
        const { error } = await supabase.storage.from("blog-media").upload(path, file);
        if (error) throw error;
        added.push({ path, type, name: file.name.slice(0, 100) });
      }
      setMedia(current => [...current, ...added]);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Media Upload Failed."); }
    finally { setBusy(false); }
  }
  return <section className="mt-6">
    <Button type="button" variant="outline" onClick={() => setOpen(v => !v)}><Pencil className="h-4 w-4" />{open ? "Close Editor" : "Edit Your Post"}</Button>
    {open && <form className="mt-4 space-y-3 rounded-2xl border border-glass-edge p-4" onSubmit={async e => {
      e.preventDefault(); setBusy(true); setMessage("");
      try {
        const cleanTags = parseHashtags(tags);
        if (cleanTags.length > 10) throw new Error("You Can Add Up To 10 Tags.");
        if (cleanTags.some(tag => !/^[A-Za-z0-9_-]{1,40}$/.test(tag))) throw new Error("Tags Can Use Letters, Numbers, Underscores, And Hyphens.");
        await save({ data: { id: post.id, title: title.trim(), body, code, media, tags: cleanTags } });
        await cache.invalidateQueries({ queryKey: ["blog"] });
        await cache.invalidateQueries({ queryKey: ["blog", post.slug] });
        await cache.invalidateQueries({ queryKey: ["profile"] });
        setMessage("Your Post Has Been Updated.");
        setOpen(false);
        window.location.reload();
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Your Post Could Not Be Saved. Please Try Again.");
      } finally { setBusy(false); }
    }}>
      <label className="block text-sm font-medium">Post Title<input aria-label="Post Title" className="field mt-1 w-full px-4 py-3" maxLength={180} value={title} onChange={e => setTitle(e.target.value)} required /></label>
      <label className="block text-sm font-medium">Post Text<textarea aria-label="Post Text" className="field mt-1 min-h-40 w-full px-4 py-3" maxLength={20000} value={body} onChange={e => setBody(e.target.value)} /></label>
      <label className="block text-sm font-medium">Code<textarea aria-label="Post Code" className="field mt-1 min-h-24 w-full px-4 py-3 font-mono" maxLength={20000} value={code} onChange={e => setCode(e.target.value)} /></label>
      <label className="block text-sm font-medium">Media<input aria-label="Add Post Media" type="file" multiple accept="image/*,audio/*,video/*" disabled={busy || media.length >= 8} onChange={e => void upload(e.target.files)} className="field mt-1 w-full px-3 py-2"/><span className="mt-1 block text-xs text-muted-foreground">Up To Eight Images, Audio, Or Video Files. Remove Existing Media Before Adding More.</span></label>
      <div className="space-y-2">{media.map(item => <div key={item.path} className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2"><span className="min-w-0 truncate text-sm">{item.name}</span><button type="button" className="rounded-lg p-2 text-destructive" aria-label={`Remove ${item.name}`} onClick={() => setMedia(current => current.filter(m => m.path !== item.path))}>Remove</button></div>)}</div>
      <label className="block text-sm font-medium">Tags<input aria-label="Post Tags" placeholder="Example: gaming, technology, kreyset" className="field mt-1 w-full px-4 py-3" value={tags} onChange={e => setTags(e.target.value)} /><span className="mt-1 block text-xs text-muted-foreground">Separate Tags With Commas Or Spaces. Use Letters, Numbers, Underscores, And Hyphens.</span></label>
      {message && <p role="status" className="text-sm">{message}</p>}
      <div className="flex gap-2"><Button type="submit" disabled={busy}><Save className="h-4 w-4" />{busy ? "Saving..." : "Save Changes"}</Button><Button type="button" variant="ghost" onClick={() => setOpen(false)}><X className="h-4 w-4" />Cancel</Button></div>
    </form>}
  </section>;
}
