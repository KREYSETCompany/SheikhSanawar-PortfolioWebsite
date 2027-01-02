import { createFileRoute, Link } from '@tanstack/react-router';
import { Users } from 'lucide-react';
import { Page } from '@/components/PageIntro';
import { CommunityMembers } from '@/components/CommunityMembers';
import { useAccount } from '@/lib/account';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/community')({
  head: () => ({
    links: [{ rel: "canonical", href: "https://sheikhsanawar.lovable.app/community" }],
    meta: [
      { title: 'Community — Sheikh Sanawar' },
      { name: 'robots', content: 'index, follow, max-image-preview:large' },
      { name: 'description', content: 'Explore Public Creator Profiles, Technology Discussions, Gaming, And Community Posts.' },
      { property: 'og:title', content: 'Community — Sheikh Sanawar' },
      { property: 'og:description', content: 'Explore Public Creator Profiles And Community Content.' },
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
      {ready && !user && <div className="card-line mt-8 rounded-[1.6rem] px-7 py-10 text-center">
        <Users className="mx-auto h-8 w-8" />
        <p className="mt-4 text-2xl">Join The Community</p>
        <p className="mt-2 text-base text-muted-foreground">Create An Account To Post, Like, Comment, And Meet The Community.</p>
        <Button asChild className="mt-5"><Link to="/auth">Create An Account Or Sign In</Link></Button>
      </div>}
      <div className="mt-10"><CommunityMembers /></div>
    </Page>
  );
}
