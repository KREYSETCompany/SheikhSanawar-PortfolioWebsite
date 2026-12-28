import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Flag } from "lucide-react";
import { reportCommunityContent } from "@/lib/community.functions";
export function ReportContent({type,id}:{type:"post"|"question"|"answer"|"comment";id:string}){
 const report=useServerFn(reportCommunityContent);const [status,setStatus]=useState("");
 async function submit(){const reason=window.prompt("Briefly Explain Why You Are Reporting This Content (At Least 5 Characters):");if(reason===null)return;try{await report({data:{type,id,reason}});setStatus("Report Submitted.");}catch(e){setStatus(e instanceof Error?e.message:"Could Not Submit Report.");}}
 return <span className="inline-flex items-center gap-2"><button type="button" onClick={()=>void submit()} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:underline"><Flag className="h-3.5 w-3.5"/>Report</button>{status&&<span role="status" className="text-xs text-muted-foreground">{status}</span>}</span>;
}