import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Heart, MessageCircle, Send, Trash2 } from "lucide-react";
import { getInteractions, interact, addComment, deleteComment } from "@/lib/community.functions";
import { useAccount } from "@/lib/account";
import { ProfileIdentity } from "./ProfileIdentity";
import { Button } from "./ui/button";

export function PostSocial({ postId }: { postId: string }) {
  const { user } = useAccount();
  const fetch = useServerFn(getInteractions);
  const action = useServerFn(interact);
  const comment = useServerFn(addComment);
  const remove = useServerFn(deleteComment);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const commentInput = useRef<HTMLTextAreaElement>(null);
  const query = useQuery({
    queryKey: ["social", postId],
    queryFn: () => fetch({ data: { postId } }),
  });

  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await fn();
      await query.refetch();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could Not Save.");
    } finally {
      setBusy(false);
    }
  }

  const likes = query.data?.likes ?? [];
  const comments = query.data?.comments ?? [];
  const liked = !!user && likes.includes(user.id);

  return (
    <section className="mt-8 border-t border-ink pt-6">
      <div className="flex flex-wrap gap-3">
        {user ? (
          <Button
            variant="outline"
            disabled={busy}
            aria-pressed={liked}
            className="social-action"
            onClick={() =>
              void run(() =>
                action({ data: { kind: "like", id: postId, remove: liked } }),
              )
            }
          >
            <Heart className={liked ? "fill-current" : ""} />
            {likes.length} Likes
          </Button>
        ) : (
          <Link to="/auth" className="social-action">
            <Heart className="h-5 w-5" />
            Sign In To Like
          </Link>
        )}
        <Button
          type="button"
          variant="outline"
          className="social-action"
          aria-label={`Jump To ${comments.length} Comments`}
          onClick={() => commentInput.current?.focus()}
        >
          <MessageCircle />
          {comments.length} Comments
        </Button>
      </div>
      <h2 className="mt-7 flex items-center gap-2 text-2xl">
        <MessageCircle className="h-5 w-5" />
        Comments
        <span className="text-muted-foreground">· {comments.length}</span>
      </h2>
      {(error || query.error) && (
        <p role="alert" className="mt-3 text-destructive">
          {error || "Comments Could Not Be Loaded."}
        </p>
      )}
      <div className="mt-5 space-y-6">
        {comments.map((item) => (
          <article key={item.id} className="rounded-2xl p-3 transition-colors hover:bg-muted/40">
            <ProfileIdentity profile={item.profile} />
            <p className="mt-2 whitespace-pre-wrap break-words">{item.body}</p>
            {user?.id === item.user_id && (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Delete Comment"
                onClick={() => void run(() => remove({ data: { id: item.id } }))}
              >
                <Trash2 />
              </Button>
            )}
          </article>
        ))}
        {comments.length === 0 && (
          <p className="text-sm text-muted-foreground">No Comments Yet. Start The Conversation.</p>
        )}
      </div>
      {user ? (
        <form
          className="mt-6 flex items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void run(async () => {
              await comment({ data: { postId, body } });
              setBody("");
            });
          }}
        >
          <textarea
            ref={commentInput}
            aria-label="Your Comment"
            className="field min-h-12 min-w-0 flex-1 rounded-2xl px-4 py-3"
            placeholder="Add A Comment..."
            maxLength={2000}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            required
          />
          <Button type="submit" disabled={busy || !body.trim()} aria-label="Send Comment" size="icon" className="h-12 w-12 rounded-full">
            <Send />
          </Button>
        </form>
      ) : (
        <Link to="/auth" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold hover:underline">
          Sign In To Comment
        </Link>
      )}
    </section>
  );
}
