import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Activity, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmAction } from "@/components/ConfirmAction";
import { getMyActivity, deleteMyActivity, updateMyAnswer, updateMyQuestion } from "@/lib/community.functions";

export function ActivityPanel() {
 const load=useServerFn(getMyActivity), remove=useServerFn(deleteMyActivity), editAnswer=useServerFn(updateMyAnswer), editQuestion=useServerFn(updateMyQuestion);
 const cache=useQueryClient(); const {data=[],isLoading,error}=useQuery({queryKey:["my-activity"],queryFn:()=>load()});
 const [editing,setEditing]=useState<string|null>(null); const [title,setTitle]=useState(""); const [body,setBody]=useState(""); const [message,setMessage]=useState("");
 async function del(item:{id:string;type:"post"|"question"|"answer"|"comment"}) {
  try{await remove({data:{id:item.id,type:item.type}});await cache.invalidateQueries({queryKey:["my-activity"]});}
  catch(e){setMessage(e instanceof Error?e.message:"Could Not Delete This Item.");}
 }
 async function save(item:{id:string;type:string}) {
  try {
   if(item.type==="question")await editQuestion({data:{id:item.id,title,body}});
   else await editAnswer({data:{id:item.id,body}});
   setEditing(null);setMessage("Changes Saved.");await cache.invalidateQueries({queryKey:["my-activity"]});
  } catch(e){setMessage(e instanceof Error?e.message:"Could Not Save Changes.");}
 }
 return <section className="glass-panel rounded-2xl p-5 sm:p-7">
  <h2 className="flex items-center gap-3 text-xl font-semibold"><Activity className="h-5 w-5"/>Your Activity</h2>
  <p className="mt-2 text-sm text-muted-foreground">Manage Your Published Posts, Questions, Answers, And Comments.</p>
  {message&&<p role="status" className="mt-3 text-sm">{message}</p>}
  {isLoading&&<p className="mt-5">Loading Your Activity...</p>}
  {error&&<p role="alert" className="mt-5 text-sm text-destructive">Your Activity Could Not Be Loaded.</p>}
  {!isLoading&&data.length===0&&<p className="mt-5 text-sm text-muted-foreground">You Have Not Published Any Activity Yet.</p>}
  <div className="mt-5 space-y-3">{data.map(item=><article key={item.type+item.id} className="rounded-xl border border-glass-edge p-4">
   <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs uppercase tracking-wide text-muted-foreground">{item.type}</span><span className="text-xs text-muted-foreground">{new Date(item.created_at).toLocaleDateString("en-IN")}</span></div>
   {editing===item.id? <div className="mt-3 space-y-3">
    {item.type==="question"&&<input className="field w-full px-3 py-2" value={title} onChange={e=>setTitle(e.target.value)} maxLength={180}/>}
    <textarea className="field min-h-28 w-full px-3 py-2" value={body} onChange={e=>setBody(e.target.value)} maxLength={12000}/>
    <div className="flex gap-2"><Button size="sm" onClick={()=>void save(item)}>Save</Button><Button size="sm" variant="outline" onClick={()=>setEditing(null)}>Cancel</Button></div>
   </div>:<>
    <p className="mt-2 font-semibold">{item.title}</p><p className="mt-2 line-clamp-3 whitespace-pre-line text-sm text-muted-foreground">{item.body}</p>
    <div className="mt-3 flex flex-wrap gap-2">
     {(item.type==="post"||item.type==="question"||item.type==="answer")&&item.slug&&<Button asChild size="sm" variant="outline"><Link to={item.type==="post"?"/blog/$slug":"/questions/$slug"} params={{slug:item.slug}}>View</Link></Button>}
     {(item.type==="question"||item.type==="answer")&&<Button size="sm" variant="outline" onClick={()=>{setEditing(item.id);setTitle(item.title);setBody(item.body);}}><Pencil className="mr-1 h-3 w-3"/>Edit</Button>}
     <ConfirmAction trigger={<Button size="sm" variant="destructive"><Trash2 className="mr-1 h-3 w-3"/>Delete</Button>} title="Delete This Item?" description="This Action Cannot Be Undone." confirmLabel="Delete" onConfirm={()=>void del(item)}/>
    </div>
   </>}
  </article>)}</div>
 </section>;
}