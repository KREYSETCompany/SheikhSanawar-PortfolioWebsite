import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Heart, MessageCircle, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account";
import { addQnAComment, deleteQnAComment, getQnAInteractions, toggleQnALike } from "@/lib/community.functions";
import { ProfileIdentity } from "@/components/ProfileIdentity";
import { ReportContent } from "@/components/ReportContent";

export function QnAEngagement({type,id}:{type:"question"|"answer";id:string}){
 const {user}=useAccount();const load=useServerFn(getQnAInteractions),like=useServerFn(toggleQnALike),add=useServerFn(addQnAComment),remove=useServerFn(deleteQnAComment);
 const query=useQuery({queryKey:["qna-engagement",type,id],queryFn:()=>load({data:{type,id}})});
 const [body,setBody]=useState("");const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 const likes=query.data?.likes||[],comments=query.data?.comments||[],liked=!!user&&likes.includes(user.id);
 async function toggleLike(){if(!user)return;setBusy(true);setError("");try{await like({data:{type,id,remove:liked}});await query.refetch();}catch(e){setError(e instanceof Error?e.message:"Could Not Update Like.");}finally{setBusy(false);}}
 async function submit(e:FormEvent){e.preventDefault();if(!user)return;setBusy(true);setError("");try{await add({data:{type,id,body}});setBody("");await query.refetch();}catch(e){setError(e instanceof Error?e.message:"Could Not Add Comment.");}finally{setBusy(false);}}
 async function del(commentId:string){setBusy(true);try{await remove({data:{id:commentId}});await query.refetch();}catch(e){setError(e instanceof Error?e.message:"Could Not Delete Comment.");}finally{setBusy(false);}}
 return <section className="mt-4 border-t border-glass-edge pt-3">
  <div className="flex flex-wrap items-center gap-3"><Button size="sm" variant="outline" disabled={!user||busy} aria-pressed={liked} onClick={()=>void toggleLike()}><Heart className={liked?"mr-1 h-4 w-4 fill-current":"mr-1 h-4 w-4"}/>{likes.length} Likes</Button><span className="inline-flex items-center gap-1 text-sm text-muted-foreground"><MessageCircle className="h-4 w-4"/>{comments.length} Comments</span></div>
  <div className="mt-3 space-y-3">{comments.map(comment=><article key={comment.id} className="rounded-xl bg-muted/50 p-3"><ProfileIdentity profile={comment.profile}/><p className="mt-2 whitespace-pre-wrap text-sm">{comment.body}</p><div className="mt-2 flex items-center gap-3"><ReportContent type="comment" id={comment.id}/>{user?.id===comment.user_id&&<button className="inline-flex items-center gap-1 text-xs text-destructive" onClick={()=>void del(comment.id)} disabled={busy}><Trash2 className="h-3 w-3"/>Delete Comment</button>}</div></article>)}</div>
  {user?<form onSubmit={submit} className="mt-3 flex items-end gap-2"><textarea className="field min-h-10 min-w-0 flex-1 px-3 py-2 text-sm" value={body} onChange={e=>setBody(e.target.value)} maxLength={2000} required placeholder="Add A Comment..."/><Button size="icon" type="submit" disabled={busy||!body.trim()} aria-label="Send Comment"><Send className="h-4 w-4"/></Button></form>:<p className="mt-3 text-xs text-muted-foreground">Sign In To Like Or Comment.</p>}
  {error&&<p role="alert" className="mt-2 text-xs text-destructive">{error}</p>}
 </section>;
}