import { createFileRoute, Link } from '@tanstack/react-router';
import { Users } from 'lucide-react';
import { Page } from '@/components/PageIntro';
import { PinnedProfiles } from '@/components/PinnedProfiles';
import { CommunityMembers } from '@/components/CommunityMembers';
import { useAccount } from '@/lib/account';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/community')({
  head: () => ({
    meta: [
      { title: 'Community — Sheikh Sanawar' },
      { name: 'description', content: 'Find People, Send Friend Requests, Message, And Call Friends In The Sheikh Sanawar Community.' },
      { property: 'og:title', content: 'Community — Sheikh Sanawar' },
      { property: 'og:description', content: 'Find People, Send Friend Requests, Message, And Call Friends.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
    ],
  }),
  component: CommunityPage,
});

function CommunityPage() {
  const { user, ready } = useAccount();
  return (
    <Page title="Community">
      <div className="mt-10"><PinnedProfiles /></div>
      {ready && !user && <div className="card-line mt-8 rounded-[1.6rem] px-7 py-10 text-center">
        <Users className="mx-auto h-8 w-8" />
        <p className="mt-4 text-2xl">Join The Community</p>
        <p className="mt-2 text-base text-muted-foreground">Create An Account To Post, Follow, Comment, And Make Friends.</p>
        <Button asChild className="mt-5"><Link to="/auth">Create An Account Or Sign In</Link></Button>
      </div>}
      <h2 className="mt-12 font-serif text-4xl font-bold tracking-tight">All Members</h2>
      <p className="mt-2 text-sm text-muted-foreground">The Three Verified Owner Profiles Stay Above, Without Being Repeated Here.</p>
      <div className="mt-6"><CommunityMembers /></div>
    </Page>
  );
}
