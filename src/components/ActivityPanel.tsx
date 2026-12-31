import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Activity, CalendarClock, Pencil, ShieldCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmAction } from "@/components/ConfirmAction";
import { getAccountActivity, getMyActivity, getMyContentReports, getMyLikedContent, deleteMyActivity, updateMyAnswer, updateMyQuestion } from "@/lib/community.functions";

export function ActivityPanel() {
 const load=useServerFn(getMyActivity), remove=useServerFn(deleteMyActivity), editAnswer=useServerFn(updateMyAnswer), editQuestion=useServerFn(updateMyQuestion);
 const cache=useQueryClient(); const {data=[],isLoading,error}=useQuery({queryKey:["my-activity"],queryFn:()=>load()});
 const loadEvents=useServerFn(getAccountActivity); const eventsQuery=useQuery({queryKey:["account-activity"],queryFn:()=>loadEvents()});
 const loadReports=useServerFn(getMyContentReports); const reportsQuery=useQuery({queryKey:["my-content-reports"],queryFn:()=>loadReports()});
 const loadLikes=useServerFn(getMyLikedContent); const likesQuery=useQuery({queryKey:["my-liked-content"],queryFn:()=>loadLikes()});
 const [section,setSection]=useState<"account"|"security"|"content">("account");
 const [showAccountAll,setShowAccountAll]=useState(false),[showSecurityAll,setShowSecurityAll]=useState(false),[showContentAll,setShowContentAll]=useState(false),[showLikesAll,setShowLikesAll]=useState(false),[showReportsAll,setShowReportsAll]=useState(false);
 const securityTypes=["session_started","email_change_requested","password_changed","privacy_settings_changed"];
 const accountEvents=eventsQuery.data?.filter(event=>!securityTypes.includes(event.event_type))??[];
 const securityEvents=eventsQuery.data?.filter(event=>securityTypes.includes(event.event_type))??[];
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
 return <div className="space-y-5">
 <div className="grid grid-cols-3 gap-2 rounded-2xl border border-glass-edge p-1"><button type="button" aria-pressed={section==="account"} onClick={()=>setSection("account")} className={`rounded-xl px-2 py-3 text-xs font-semibold ${section==="account"?"btn-solid":"btn-soft"}`}>Account</button><button type="button" aria-pressed={section==="security"} onClick={()=>setSection("security")} className={`rounded-xl px-2 py-3 text-xs font-semibold ${section==="security"?"btn-solid":"btn-soft"}`}>Security & Privacy</button><button type="button" aria-pressed={section==="content"} onClick={()=>setSection("content")} className={`rounded-xl px-2 py-3 text-xs font-semibold ${section==="content"?"btn-solid":"btn-soft"}`}>Posts & Reports</button></div>
 <section hidden={section!=="account"} className="glass-panel rounded-2xl p-5 sm:p-7">
  <h2 className="flex items-center gap-3 text-xl font-semibold"><ShieldCheck className="h-5 w-5"/>Account Activity</h2>
  <p className="mt-2 text-sm text-muted-foreground">Account Creation, Verification, And Other Account-Level Events.</p>
  {eventsQuery.isLoading&&<p className="mt-4 text-sm text-muted-foreground">Loading Account Events...</p>}
  {eventsQuery.error&&<p role="alert" className="mt-4 text-sm text-destructive">Account Events Could Not Be Loaded.</p>}
  {!eventsQuery.isLoading&&!eventsQuery.error&&!accountEvents.length&&<p className="mt-4 text-sm text-muted-foreground">No Account Events Have Been Recorded Yet.</p>}
  <div className="mt-4 space-y-3">{accountEvents.slice(0,showAccountAll?accountEvents.length:5).map((event)=>{
   const labels:Record<string,string>={account_created:"Account Created",email_confirmed:"Email Confirmed",phone_confirmed:"Phone Confirmed",post_published:"Post Published",post_liked:"Post Liked",comment_created:"Comment Published",friend_request_sent:"Friend Request Sent",friend_request_accepted:"Friend Request Accepted",session_started:"Signed In"};
   const place=[event.city,event.state,event.country].filter(Boolean).join(", ");
   const details=[event.device,event.operating_system,event.browser].filter(Boolean).join(" · ");
   return <article key={event.id} data-lift-row className="card-line rounded-xl p-4">
    <div className="flex items-start gap-3"><CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"/><div className="min-w-0 flex-1">
     <p className="font-semibold">{labels[event.event_type]??"Account Activity"}</p>
     <p className="mt-1 text-xs text-muted-foreground">{new Date(event.created_at).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}</p>
     <p className="mt-2 text-xs text-muted-foreground">Location: {place||"Not Collected"}</p>
     <p className="mt-1 text-xs text-muted-foreground">Device: {details||"Not Available"}</p>
    </div></div>
   </article>;
  })}</div>
  {accountEvents.length>5&&<Button variant="outline" className="mt-4 w-full" onClick={()=>setShowAccountAll(v=>!v)}>{showAccountAll?"Show Less":"Show All"}</Button>}
 </section>
 <section hidden={section!=="security"} className="glass-panel rounded-2xl p-5 sm:p-7">
  <h2 className="flex items-center gap-3 text-xl font-semibold"><ShieldCheck className="h-5 w-5"/>Security & Privacy</h2>
  <p className="mt-2 text-sm text-muted-foreground">Sign-Ins, Email Change Requests, Password Updates, And Privacy Preference Changes.</p>
  {eventsQuery.isLoading&&<p className="mt-4 text-sm text-muted-foreground">Loading Security Events...</p>}
  {eventsQuery.error&&<p role="alert" className="mt-4 text-sm text-destructive">Security Events Could Not Be Loaded.</p>}
  {!eventsQuery.isLoading&&!eventsQuery.error&&!securityEvents.length&&<p className="mt-4 text-sm text-muted-foreground">No Sign-In Events Have Been Recorded Yet.</p>}
  <div className="mt-4 space-y-3">{securityEvents.slice(0,showSecurityAll?securityEvents.length:5).map(event=><article key={event.id} className="card-line rounded-xl p-4"><p className="font-semibold">{({session_started:"Signed In",email_change_requested:"Email Change Requested",password_changed:"Password Updated",privacy_settings_changed:"Privacy Settings Updated"} as Record<string,string>)[event.event_type]??"Security Activity"}</p><p className="mt-1 text-xs text-muted-foreground">{new Date(event.created_at).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}</p><p className="mt-2 text-xs text-muted-foreground">{[event.device,event.operating_system,event.browser].filter(Boolean).join(" · ")||"Device Details Not Available"}</p></article>)}</div>
  {securityEvents.length>5&&<Button variant="outline" className="mt-4 w-full" onClick={()=>setShowSecurityAll(v=>!v)}>{showSecurityAll?"Show Less":"Show All"}</Button>}
 </section>
 <section hidden={section!=="content"} className="glass-panel rounded-2xl p-5 sm:p-7">
  <h2 className="flex items-center gap-3 text-xl font-semibold"><Activity className="h-5 w-5"/>Your Activity</h2>
  <p className="mt-2 text-sm text-muted-foreground">Manage Your Published Posts, Questions, Answers, And Comments.</p>
  {message&&<p role="status" className="mt-3 text-sm">{message}</p>}
  {isLoading&&<p className="mt-5">Loading Your Activity...</p>}
  {error&&<p role="alert" className="mt-5 text-sm text-destructive">Your Activity Could Not Be Loaded.</p>}
  {!isLoading&&data.length===0&&<p className="mt-5 text-sm text-muted-foreground">You Have Not Published Any Activity Yet.</p>}
  <div className="mt-5 space-y-3">{data.slice(0,showContentAll?data.length:5).map(item=><article key={item.type+item.id} data-lift-row className="rounded-xl border border-glass-edge p-4">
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
  {data.length>5&&<Button variant="outline" className="mt-4 w-full" onClick={()=>setShowContentAll(v=>!v)}>{showContentAll?"Show Less":"Show All"}</Button>}
  <h3 className="mt-7 text-lg font-semibold">Content You Liked</h3>
  {likesQuery.isLoading&&<p className="mt-3 text-sm text-muted-foreground">Loading Likes...</p>}
  {likesQuery.error&&<p role="alert" className="mt-3 text-sm text-destructive">Likes Could Not Be Loaded.</p>}
  {!likesQuery.isLoading&&!likesQuery.error&&!likesQuery.data?.length&&<p className="mt-3 text-sm text-muted-foreground">You Have Not Liked Any Content Yet.</p>}
  <div className="mt-3 space-y-2">{likesQuery.data?.slice(0,showLikesAll?likesQuery.data.length:5).map(like=><Link key={like.type+like.id} to={like.type==="post"?"/blog/$slug":"/questions/$slug"} params={{slug:like.slug}} className="card-line block rounded-xl p-3"><span className="text-xs uppercase text-muted-foreground">{like.type}</span><span className="mt-1 block text-sm font-semibold">{like.title}</span><span className="mt-1 block text-xs text-muted-foreground">{new Date(like.created_at).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}</span></Link>)}</div>
  {(likesQuery.data?.length??0)>5&&<Button variant="outline" className="mt-3 w-full" onClick={()=>setShowLikesAll(v=>!v)}>{showLikesAll?"Show Less":"Show All"}</Button>}
  <h3 className="mt-7 text-lg font-semibold">Reports You Sent</h3>
  {reportsQuery.isLoading&&<p className="mt-3 text-sm text-muted-foreground">Loading Reports...</p>}
  {reportsQuery.error&&<p role="alert" className="mt-3 text-sm text-destructive">Report History Could Not Be Loaded.</p>}
  {!reportsQuery.isLoading&&!reportsQuery.error&&!reportsQuery.data?.length&&<p className="mt-3 text-sm text-muted-foreground">You Have Not Sent Any Reports.</p>}
  <div className="mt-3 space-y-2">{reportsQuery.data?.slice(0,showReportsAll?reportsQuery.data.length:5).map(report=><article key={report.id} className="card-line rounded-xl p-3"><div className="flex items-center justify-between gap-3"><span className="text-xs uppercase text-muted-foreground">{report.content_type}</span><span className="text-xs font-semibold">{report.status}</span></div><p className="mt-2 text-sm">{report.reason}</p><p className="mt-1 text-xs text-muted-foreground">{new Date(report.created_at).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}</p></article>)}</div>
  {(reportsQuery.data?.length??0)>5&&<Button variant="outline" className="mt-3 w-full" onClick={()=>setShowReportsAll(v=>!v)}>{showReportsAll?"Show Less":"Show All"}</Button>}
 </section>
 </div>;
}