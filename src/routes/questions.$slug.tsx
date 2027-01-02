import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { MessageCircleQuestion, Send } from "lucide-react";
import { Page } from "@/components/PageIntro";
import { Button } from "@/components/ui/button";
import { ProfileIdentity } from "@/components/ProfileIdentity";
import { useAccount } from "@/lib/account";
import { createAnswer, getQuestion } from "@/lib/community.functions";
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
 const q=Route.useLoaderData();const {user,ready}=useAccount();const answer=useServerFn(createAnswer);const router=useRouter();
 const [body,setBody]=useState("");const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [showComposer,setShowComposer]=useState(false);
 if (!q) return null;
 const isOwnQuestion=!!user&&user.id===q.author_id;
 return <Page title="Community Question">
  <Link to="/questions" className="text-sm text-muted-foreground hover:underline">← All Questions</Link>
  <article className="card-line mt-5 rounded-3xl p-5 sm:p-7">
   <ContentEngagement type="question" id={q.id} />
   <h1 className="font-serif text-2xl font-bold leading-tight sm:text-3xl">{q.title}</h1><div className="mt-3 flex flex-wrap gap-2"><span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">{q.category}</span>{q.tags.map(tag=><span key={tag} className="rounded-full border border-border px-2.5 py-1 text-xs">#{tag}</span>)}</div>
   <div className="mt-4"><ProfileIdentity profile={q.author}/></div>
   <p className="mt-5 whitespace-pre-line text-base leading-relaxed">{q.body}</p>
   <p className="mt-5 text-xs text-muted-foreground">Asked {fullDate(q.created_at)} · {q.answers.length} {q.answers.length===1?"Answer":"Answers"}</p>
   <div className="mt-2"><ReportContent type="question" id={q.id}/></div><QnAEngagement type="question" id={q.id}/>
  </article>
  <section className="mt-8">
   <h2 className="text-xl font-semibold">Answers</h2>
   {q.answers.length===0?<div className="card-line mt-4 rounded-2xl px-5 py-8 text-center"><MessageCircleQuestion className="mx-auto h-7 w-7"/><p className="mt-3">No Answers Yet. Share A Helpful Answer.</p></div>:<div className="mt-4 space-y-3">{q.answers.map(a=><article id={`answer-${a.id}`} key={a.id} className="card-line rounded-2xl p-5"><ContentEngagement type="answer" id={a.id}/><ProfileIdentity profile={a.author}/><p className="mt-4 whitespace-pre-line leading-relaxed">{a.body}</p><p className="mt-3 text-xs text-muted-foreground">{fullDate(a.created_at)}</p><div className="mt-2"><ReportContent type="answer" id={a.id}/></div><QnAEngagement type="answer" id={a.id}/></article>)}</div>}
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
