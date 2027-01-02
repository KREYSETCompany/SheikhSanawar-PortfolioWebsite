import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { MessageCircleQuestion, Search, Send } from "lucide-react";
import { Page } from "@/components/PageIntro";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account";
import { createQuestion, getQuestions, type Media } from "@/lib/community.functions";
import { supabase } from "@/integrations/supabase/client";
import { fullDate } from "@/lib/dates";
import { CategoryPicker } from "@/components/CategoryPicker";
import { parseHashtags } from "@/lib/community-schemas";

export const Route = createFileRoute("/questions/")({
  head: () => ({ links: [{ rel: "canonical", href: "https://sheikhsanawar.lovable.app/questions" }], meta: [
    { title: "Questions And Answers — Sheikh Sanawar" },
    { name: "description", content: "Ask Questions, Share Helpful Answers, And Learn With The Sheikh Sanawar Community." },
    { name: "robots", content: "index, follow, max-image-preview:large" },
    { property: "og:title", content: "Questions And Answers — Sheikh Sanawar" },
    { property: "og:description", content: "Ask Questions And Share Helpful Answers With The Community." },
  ]}),
  component: QuestionsPage,
});

function QuestionsPage() {
  const { user, ready } = useAccount();
  const load = useServerFn(getQuestions);
  const publish = useServerFn(createQuestion);
  const navigate = useNavigate();
  const { data = [], isLoading, error } = useQuery({ queryKey: ["questions"], queryFn: () => load() });
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("Technology");
  const [tags, setTags] = useState("");
  const [media, setMedia] = useState<Media[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function upload(files: FileList | null) {
    if (!files || !user) return;
    setBusy(true); setMessage("");
    try {
      const added: Media[] = [];
      if (files.length + media.length > 8) throw new Error("Choose Up To Eight Files In Total.");
      for (const file of Array.from(files)) {
        const type = file.type.startsWith("image/") ? "image" : file.type.startsWith("video/") ? "video" : file.type.startsWith("audio/") ? "audio" : null;
        if (!type || file.type === "image/svg+xml" || !file.size || file.size > 50 * 1048576) throw new Error("Choose An Image, Audio, Or Video Up To 50 MB.");
        const path = `${user.id}/${crypto.randomUUID()}.${file.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "bin"}`;
        const { error } = await supabase.storage.from("blog-media").upload(path, file);
        if (error) throw error;
        added.push({ path, type, name: file.name.slice(0, 100) });
      }
      setMedia(current => [...current, ...added]);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Media Upload Failed."); }
    finally { setBusy(false); }
  }
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter(item => (activeCategory === "All" || item.category === activeCategory) && (!q || (item.title + " " + item.body + " " + item.category + " " + item.tags.join(" ")).toLowerCase().includes(q)));
  }, [data, search, activeCategory]);
  return <Page title="Questions And Answers">
    <div className="mt-5 flex items-start gap-3 rounded-3xl border border-glass-edge bg-muted/40 p-5">
      <MessageCircleQuestion className="mt-1 h-6 w-6 shrink-0" />
      <div><h2 className="text-lg font-semibold">Ask. Answer. Learn.</h2><p className="mt-1 text-sm leading-relaxed text-muted-foreground">Post A Question Or Help Someone By Sharing What You Know. Keep Posts Clear, Useful, And Respectful.</p></div>
    </div>

    <div className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(15rem,20rem)]">
      <label className="field flex min-w-0 items-center gap-2 rounded-full px-4 py-3"><Search className="h-4 w-4 shrink-0"/><input aria-label="Search Questions, Topics, And Tags" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search Questions, Topics, And Tags" className="w-full bg-transparent outline-none"/></label>
      <CategoryPicker value={activeCategory} onChange={setActiveCategory} allowAll />
      {user ? <Button type="button" onClick={()=>setShowForm(v=>!v)}><Send className="h-4 w-4"/>{showForm?"Close":"Ask A Question"}</Button> : <Button asChild><Link to="/auth">Sign In To Ask</Link></Button>}
    </div>
    {showForm && user && <form className="fixed inset-0 z-[70] overflow-y-auto bg-background p-5 sm:p-10" onSubmit={async e=>{
      e.preventDefault();setBusy(true);setMessage("");
      try {const result=await publish({data:{title,body,category,media,tags:parseHashtags(tags)}});await navigate({to:"/questions/$slug",params:{slug:result.slug}});}
      catch(err){setMessage(err instanceof Error?err.message:"Your Question Could Not Be Posted.");}
      finally{setBusy(false);}
    }}><div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3"><h2 className="text-xl font-semibold">Create A Question</h2><Button type="button" variant="ghost" onClick={()=>setShowForm(false)}>Close</Button></div><div className="mx-auto w-full max-w-3xl space-y-3">
      <label className="block text-sm font-medium">Question Title<input className="field mt-1 w-full px-4 py-3" value={title} onChange={e=>setTitle(e.target.value)} minLength={8} maxLength={180} required placeholder="What Would You Like To Know?"/></label>
      <label className="block text-sm font-medium">Category<span className="mt-1 block"><CategoryPicker value={category} onChange={setCategory} /></span></label>
      <label className="block text-sm font-medium">Tags<input className="field mt-1 w-full px-4 py-3" value={tags} onChange={e=>setTags(e.target.value)} maxLength={300} placeholder="gaming, technology, questions"/></label>
      <label className="block text-sm font-medium">Media<input type="file" multiple accept="image/*,video/*,audio/*" disabled={busy || media.length >= 8} onChange={e=>void upload(e.target.files)} className="field mt-1 w-full px-3 py-2"/><span className="mt-1 block text-xs text-muted-foreground">Up To Eight Images, Videos, Or Audio Files.</span></label><div className="space-y-2">{media.map(item=><div key={item.path} className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2"><span className="min-w-0 truncate text-sm">{item.name}</span><button type="button" className="text-destructive" onClick={()=>setMedia(current=>current.filter(m=>m.path!==item.path))}>Remove</button></div>)}</div>
      <label className="block text-sm font-medium">Details<textarea className="field mt-1 min-h-32 w-full px-4 py-3" value={body} onChange={e=>setBody(e.target.value)} minLength={10} maxLength={12000} required placeholder="Add The Details That Will Help Others Answer."/></label>
      {message&&<p role="alert" className="text-sm text-destructive">{message}</p>}
      <Button type="submit" disabled={busy}>{busy?"Posting...":"Post Question"}</Button>
      </div>
    </form>}
    <div className="mt-8 space-y-3">
      {isLoading&&<p>Loading Questions...</p>}
      {error&&<p role="alert" className="text-destructive">Questions Could Not Be Loaded. Please Try Again.</p>}
      {!isLoading&&visible.map(item=><Link key={item.id} to="/questions/$slug" params={{slug:item.slug}} className="card-line block rounded-3xl p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
        <h2 className="text-lg font-semibold leading-snug">{item.title}</h2><div className="mt-2 flex flex-wrap gap-2"><span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">{item.category}</span>{item.tags.slice(0,5).map(tag=><span key={tag} className="rounded-full border border-border px-2.5 py-1 text-xs">#{tag}</span>)}</div>
        <p className="mt-2 line-clamp-2 whitespace-pre-line text-sm text-muted-foreground">{item.body}</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground"><span>{item.author?.name||item.author?.username||"Community Member"} · {fullDate(item.created_at)}</span><span>{item.answer_count} {item.answer_count===1?"Answer":"Answers"}</span></div>
      </Link>)}
      {!isLoading&&visible.length===0&&<div className="card-line rounded-3xl px-6 py-10 text-center"><MessageCircleQuestion className="mx-auto h-8 w-8"/><p className="mt-3 text-lg">{search?"No Questions Match Your Search.":"No Questions Yet. You Can Start The First Discussion."}</p></div>}
    </div>
  </Page>;
}
