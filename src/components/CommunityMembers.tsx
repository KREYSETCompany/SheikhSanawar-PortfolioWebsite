import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { getMembers } from "@/lib/community.functions";
import { ProfileIdentity } from "./ProfileIdentity";

export function CommunityMembers() {
  const list = useServerFn(getMembers);
  const { data = [], isPending, isError } = useQuery({ queryKey: ["members"], queryFn: () => list() });
  return (
    <div className="space-y-3">
      {data.map((p) => (
        <Link key={p.id} to="/profile/$username" params={{ username: p.username }} className="card-line block rounded-2xl px-5 py-4">
          <ProfileIdentity profile={p} />
        </Link>
      ))}
      {isPending && <p className="text-muted-foreground">Loading Members...</p>}
      {isError && <p role="status">Members Could Not Be Loaded.</p>}
      {!isPending && !isError && data.length === 0 && <p className="text-muted-foreground">No Members Yet.</p>}
    </div>
  );
}
