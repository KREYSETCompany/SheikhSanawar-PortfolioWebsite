import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { reportCommunityContent } from "@/lib/community.functions";

export function ReportContent({type,id}:{type:"post"|"question"|"answer"|"comment";id:string}) {
  const report=useServerFn(reportCommunityContent);
  const [status,setStatus]=useState("");
  const [open,setOpen]=useState(false);
  const [reason,setReason]=useState("");
  const [busy,setBusy]=useState(false);

  async function submit() {
    const value=reason.trim();
    if(value.length<5){setStatus("Please Explain The Issue In At Least 5 Characters.");return;}
    setBusy(true);
    setStatus("");
    try {
      await report({data:{type,id,reason:value}});
      setStatus("Report Submitted.");
      setOpen(false);
      setReason("");
    } catch(error) {
      setStatus(error instanceof Error?error.message:"Could Not Submit Report.");
    } finally {
      setBusy(false);
    }
  }

  return <>
    <span className="inline-flex items-center gap-2">
      <button type="button" onClick={()=>{setReason("");setOpen(true);}} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:underline">
        <Flag className="h-3.5 w-3.5"/>Report
      </button>
      {status&&<span role="status" className="text-xs text-muted-foreground">{status}</span>}
    </span>
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Report This Content</AlertDialogTitle>
          <AlertDialogDescription>Briefly Explain Why You Are Reporting This Content. Please Use At Least 5 Characters.</AlertDialogDescription>
        </AlertDialogHeader>
        <textarea aria-label="Report Reason" value={reason} onChange={(event)=>setReason(event.target.value)} maxLength={2000} rows={4} className="field w-full px-3 py-2" placeholder="Describe The Issue..."/>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
          <AlertDialogAction disabled={busy||reason.trim().length<5} onClick={(event)=>{event.preventDefault();void submit();}}>{busy?"Submitting...":"Submit Report"}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </>;
}
