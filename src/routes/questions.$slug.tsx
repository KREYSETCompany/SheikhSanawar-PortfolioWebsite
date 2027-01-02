import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { MessageCircleQuestion, Send } from "lucide-react";
import { Page } from "@/components/PageIntro";
import { Button } from "@/components/ui/button";
import { ProfileIdentity } from "@/components/ProfileIdentity";
import { useAccount } from "@/lib/account";
import { createAnswer, getQuestion, updateQuestion, type Media } from "@/lib/community.functions";
import { supabase } from "@/integrations/supabase/client";
import { QuestionMedia } from "@/components/QuestionMedia";
import { AnswerEditor } from "@/components/AnswerEditor";
import { CategoryPicker } from "@/components/CategoryPicker";
import { parseHashtags } from "@/lib/community-schemas";
import { fullDate } from "@/lib/dates";
import { ContentEngagement } from "@/components/ContentEngagement";
import { ReportContent } from "@/components/ReportContent";
import { QnAEngagement } from "@/components/QnAEngagement";

export const Route = createFileRoute("/questions/$slug")({
  loader: async ({params, context}) => {
    if(!/^[a-z0-9-]{1,140}$/.test(params.slug)) throw notFound();
    const item=await getQuestion({data:{slug:params.slug}});
    if(!item) throw notFound();
    return item;
  },
  head: ({loaderData}) => {
    const q=loaderData;
    const description=q?.body.slice(0,300)||"A Community Question And Its Answers.";
    const schema=q?{"@context":"https://schema.org","@type":"QAPage","mainEntity":{"@type":"Question","name":q.title,"text":q.body,"dateCreated":q.created_at,"author":{"@type":"Person","name":q.author?.name||q.author?.username||"Community Member"},"answerCount":q.answers.length,"keywords":[q.category,...q.tags].join(", "),"suggestedAnswer":q.answers.map(a=>({"@type":"Answer","text":a.body,"dateCreated":a.created_at,"url":`https://sheikhsanawar.lovable.app/questions/${q.slug}#answer-${a.id}`,"author":{"@type":"Person","name":a.author?.name||a.author?.username||"Community Member"}}))}}:null;
    return {links:q?[{rel:"canonical",href:`https://sheikhsanawar.lovable.app/questions/${encodeURIComponent(q.slug)}`}]:[],meta:[
      {title:q? q.title+" — Questions And Answers":"Question — Sheikh Sanawar"},
      {name:"description",content:description},
      {name:"robots",content:q?"index, follow, max-image-preview:large":"noindex"},
      {property:"og:title",content:q?.title||"Community Question"},
      {property:"og:description",content:description},
      {property:"og:type",content:"article"},
      ...(q?[{name:"keywords",content:[q.category,...q.tags].join(", ")}]:[]),
      ...(q?[{property:"og:url",content:`https://sheikhsanawar.lovable.app/questions/${encodeURIComponent(q.slug)}`}]:[]),
    ],scripts:schema?[{type:"application/ld+json",children:JSON.stringify(schema).replace(/</g,"\\u003c")}]:[]};
  },
  component: QuestionPage,
  notFoundComponent:()=> <Page title="Question Not Found"><p className="mt-6">This Question Does Not Exist.</p><Link to="/questions" className="btn-solid mt-5 inline-flex rounded-2xl px-5 py-3">Back To Questions</Link></Page>,
});

function QuestionPage(){
 const q=Route.useLoaderData();const {user,ready}=useAccount();const answer=useServerFn(createAnswer);const saveQuestion=useServerFn(updateQuestion);const router=useRouter();
 const [body,setBody]=useState("");const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [showComposer,setShowComposer]=useState(false);const [editing,setEditing]=useState(false);const [editTitle,setEditTitle]=useState(q.title);const [editBody,setEditBody]=useState(q.body);const [editCategory,setEditCategory]=useState(q.category);const [editTags,setEditTags]=useState(q.tags.join(", "));const [editMedia,setEditMedia]=useState<Media[]>(q.media??[]);
 if (!q) return null;
 const isOwnQuestion=!!user&&user.id===q.author_id;
 async function uploadEditMedia(files: FileList | null) {
  if (!files || !user) return;
  setBusy(true); setMessage("");
  try { const added: Media[]=[]; if(files.length+editMedia.length>8)throw new Error("Choose Up To Eight Files In Total.");
   for(const file of Array.from(files)){const type=file.type.startsWith("image/")?"image":file.type.startsWith("video/")?"video":file.type.startsWith("audio/")?"audio":null;if(!type||file.type==="image/svg+xml"||!file.size||file.size>50*1048576)throw new Error("Choose An Image, Audio, Or Video Up To 50 MB.");const path=`${user.id}/${crypto.randomUUID()}.${file.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g,"")||"bin"}`;const {error}=await supabase.storage.from("blog-media").upload(path,file);if(error)throw error;added.push({path,type,name:file.name.slice(0,100)});}
   setEditMedia(current=>[...current,...added]);
  }catch(err){setMessage(err instanceof Error?err.message:"Media Upload Failed.");}finally{setBusy(false);}
 }
 return <Page title="Community Question">
  <Link to="/questions" className="text-sm text-muted-foreground hover:underline">← All Questions</Link>
  <article className="card-line mt-5 rounded-3xl p-5 sm:p-7">
   <ContentEngagement type="question" id={q.id} />
   <h1 className="font-serif text-2xl font-bold leading-tight sm:text-3xl">{q.title}</h1><div className="mt-3 flex flex-wrap gap-2"><span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">{q.category}</span>{q.tags.map(tag=><span key={tag} className="rounded-full border border-border px-2.5 py-1 text-xs">#{tag}</span>)}</div>
   <div className="mt-4"><ProfileIdentity profile={q.author}/></div>
   <p className="mt-5 whitespace-pre-line text-base leading-relaxed">{q.body}</p><QuestionMedia questionId={q.id}/>
   <p className="mt-5 text-xs text-muted-foreground">Asked {fullDate(q.created_at)} · {q.answers.length} {q.answers.length===1?"Answer":"Answers"}</p>
   <div className="mt-2"><ReportContent type="question" id={q.id}/></div><QnAEngagement type="question" id={q.id}/>
   {isOwnQuestion&&<Button type="button" variant="outline" className="mt-3" onClick={()=>setEditing(v=>!v)}> {editing?"Close Editor":"Edit Your Question"} </Button>}
   {editing&&isOwnQuestion&&<form className="mt-4 space-y-3 rounded-2xl border border-glass-edge p-4" onSubmit={async e=>{e.preventDefault();setBusy(true);setMessage("");try{const cleanTags=parseHashtags(editTags);if(cleanTags.length>10)throw new Error("You Can Add Up To 10 Tags.");await saveQuestion({data:{id:q.id,title:editTitle,body:editBody,category:editCategory,tags:cleanTags,media:editMedia}});setEditing(false);await router.invalidate();}catch(err){setMessage(err instanceof Error?err.message:"Your Question Could Not Be Updated.");}finally{setBusy(false);}}}>
    <label className="block text-sm font-medium">Question Title<input className="field mt-1 w-full px-3 py-2" value={editTitle} onChange={e=>setEditTitle(e.target.value)} minLength={8} maxLength={180} required/></label>
    <label className="block text-sm font-medium">Details<textarea className="field mt-1 min-h-32 w-full px-3 py-2" value={editBody} onChange={e=>setEditBody(e.target.value)} minLength={10} maxLength={12000} required/></label>
    <label className="block text-sm font-medium">Category<span className="mt-1 block"><CategoryPicker value={editCategory} onChange={setEditCategory}/></span></label>
    <label className="block text-sm font-medium">Media<input type="file" multiple accept="image/*,video/*,audio/*" disabled={busy||editMedia.length>=8} onChange={e=>void uploadEditMedia(e.target.files)} className="field mt-1 w-full px-3 py-2"/><span className="mt-1 block text-xs text-muted-foreground">Up To Eight Images, Videos, Or Audio Files.</span></label><div className="space-y-2">{editMedia.map(item=><div key={item.path} className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2"><span className="min-w-0 truncate text-sm">{item.name}</span><button type="button" className="text-destructive" onClick={()=>setEditMedia(current=>current.filter(m=>m.path!==item.path))}>Remove</button></div>)}</div>
    <label className="block text-sm font-medium">Tags<input className="field mt-1 w-full px-3 py-2" value={editTags} onChange={e=>setEditTags(e.target.value)} maxLength={300}/></label>
    {message&&<p role="alert" className="text-sm text-destructive">{message}</p>}<Button type="submit" disabled={busy}>{busy?"Saving...":"Save Changes"}</Button>
   </form>}
  </article>
  <section className="mt-8">
   <h2 className="text-xl font-semibold">Answers</h2>
   {q.answers.length===0?<div className="card-line mt-4 rounded-2xl px-5 py-8 text-center"><MessageCircleQuestion className="mx-auto h-7 w-7"/><p className="mt-3">No Answers Yet. Share A Helpful Answer.</p></div>:<div className="mt-4 space-y-3">{q.answers.map(a=><article id={`answer-${a.id}`} key={a.id} className="card-line rounded-2xl p-5"><ContentEngagement type="answer" id={a.id}/><ProfileIdentity profile={a.author}/><p className="mt-4 whitespace-pre-line leading-relaxed">{a.body}</p><p className="mt-3 text-xs text-muted-foreground">{fullDate(a.created_at)}</p><div className="mt-2"><ReportContent type="answer" id={a.id}/></div><QnAEngagement type="answer" id={a.id}/><AnswerEditor answer={a} onSaved={()=>void router.invalidate()}/></article>)}</div>}
  </section>
  <section className="mt-8">
   <h2 className="text-xl font-semibold">Write An Answer</h2>
   {!ready?null:!user?<p className="mt-3 text-sm text-muted-foreground">Sign In To Share An Answer. <Link to="/auth" className="underline">Sign In</Link></p>:isOwnQuestion?<p className="mt-3 text-sm text-muted-foreground">You Cannot Answer Your Own Question. Other Community Members Can Share Answers.</p>:<>
    <Button className="mt-4" onClick={()=>setShowComposer(true)}><Send className="h-4 w-4"/>Write An Answer</Button>
    {showComposer&&<form className="fixed inset-0 z-[70] overflow-y-auto bg-background p-5 sm:p-10" onSubmit={async e=>{e.preventDefault();setBusy(true);setMessage("");try{await answer({data:{questionId:q.id,body}});setBody("");setShowComposer(false);await router.invalidate();}catch(err){setMessage(err instanceof Error?err.message:"Your Answer Could Not Be Posted.");}finally{setBusy(false);}}}>
     <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3"><h2 className="text-xl font-semibold">Write Your Answer</h2><Button type="button" variant="ghost" onClick={()=>setShowComposer(false)}>Close</Button></div>
     <div className="mx-auto mt-5 w-full max-w-3xl space-y-3"><p className="text-sm text-muted-foreground">{q.title}</p>
      <textarea autoFocus className="field min-h-[55vh] w-full px-4 py-3" value={body} onChange={e=>setBody(e.target.value)} minLength={2} maxLength={8000} required placeholder="Write A Clear And Helpful Answer."/>
      {message&&<p role="alert" className="text-sm text-destructive">{message}</p>}
      <Button type="submit" disabled={busy}><Send className="h-4 w-4"/>{busy?"Posting...":"Post Answer"}</Button>
     </div>
    </form>}
   </>}
  </section>
 </Page>;
}
