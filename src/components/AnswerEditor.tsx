import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Pencil, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account";
import { updateAnswer } from "@/lib/community.functions";

export function AnswerEditor({ answer, onSaved }: { answer: { id: string; body: string; author_id: string }; onSaved: () => void }) {
  const { user } = useAccount();
  const save = useServerFn(updateAnswer);
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState(answer.body);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!user || user.id !== answer.author_id) return null;
  return <div className="mt-3">
    <Button type="button" size="sm" variant="outline" onClick={() => setOpen(v => !v)}><Pencil className="h-4 w-4"/>{open ? "Close Editor" : "Edit Your Answer"}</Button>
    {open && <form className="mt-3 space-y-3" onSubmit={async event => {
      event.preventDefault(); setBusy(true); setError("");
      try { await save({ data: { id: answer.id, body } }); setOpen(false); onSaved(); }
      catch (e) { setError(e instanceof Error ? e.message : "Your Answer Could Not Be Updated."); }
      finally { setBusy(false); }
    }}>
      <textarea className="field min-h-28 w-full px-3 py-2" value={body} onChange={event => setBody(event.target.value)} minLength={2} maxLength={8000} required/>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex gap-2"><Button type="submit" size="sm" disabled={busy}><Save className="h-4 w-4"/>{busy ? "Saving..." : "Save Changes"}</Button><Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}><X className="h-4 w-4"/>Cancel</Button></div>
    </form>}
  </div>;
}
