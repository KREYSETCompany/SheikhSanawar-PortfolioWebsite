import { AnalyticsPanel } from '@/components/AnalyticsPanel';
import { Award } from 'lucide-react';
import { Bot } from 'lucide-react';
import { VentrazeHistory } from '@/components/VentrazeHistory';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Activity, BarChart3, ChevronLeft, ChevronRight, Code2, Fingerprint, KeyRound, LogOut, Mail, Music2, ScanFace, ShieldCheck, UserRound, UsersRound } from 'lucide-react';
import { z } from 'zod';
import { AccountAudios } from '@/components/AccountAudios';
import { ActivityPanel } from '@/components/ActivityPanel';
import { DeveloperSettingsPanel } from '@/components/DeveloperSettingsPanel';
import { FriendsPanel } from '@/components/FriendsPanel';
import { AdminPanel } from '@/components/AdminPanel';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { AccountSwitcher } from '@/components/AccountSwitcher';
import { setLoginPin } from '@/lib/login.functions';
import { useAccount } from '@/lib/account';
import { getDeveloperAccess, getFullProfile, getProfile, recordAccountSecurityEvent, saveProfile } from '@/lib/community.functions';
import { getAccountContact, getAdminAccess, saveAccountContact } from '@/lib/friends.functions';
import { profileSchema } from '@/lib/community-schemas';

export const Route = createFileRoute('/account')({
  head: () => ({ meta: [{ name: "robots", content: "noindex" }, 
    { title: 'Manage Your Account — Sheikh Sanawar' },
    { name: 'description', content: 'Manage Your Profile, Sign-In Details, And Saved Audio On The Sheikh Sanawar Community.' },
    { property: 'og:title', content: 'Manage Your Account — Sheikh Sanawar' },
    { property: 'og:description', content: 'Manage Your Profile, Sign-In Details, And Saved Audio.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: AccountPage,
});

function AccountPage() {
  const { user, ready } = useAccount();
  const loadProfile = useServerFn(getProfile);
  const cache = useQueryClient();
  const navigate = useNavigate();
  const loadAdminAccess = useServerFn(getAdminAccess);
  const loadDeveloperAccess = useServerFn(getDeveloperAccess);
  const adminQuery = useQuery({ queryKey: ['admin-access', user?.id], queryFn: () => loadAdminAccess(), enabled: !!user });
  const developerQuery = useQuery({ queryKey: ['developer-settings-access', user?.id], queryFn: () => loadDeveloperAccess(), enabled: !!user });
  const profileQuery = useQuery({
    queryKey: ['account-profile', user?.id],
    queryFn: () => user ? loadProfile({ data: { id: user.id } }) : Promise.resolve(null),
    enabled: !!user,
  });

  const username = profileQuery.data?.username;
  const postsQuery = useQuery({ queryKey: ['profile', username?.toLowerCase()], queryFn: () => getFullProfile({ data: { username: username! } }), enabled: !!username });

  async function signOut() {
    await cache.cancelQueries();
    cache.clear();
    // Sign Out Only The Current Tab. Remembered Accounts Contain Labels, Not
    // Session Tokens, So Never Attempt To Restore Another Account Automatically.
    await supabase.auth.signOut({ scope: 'local' });
    await navigate({ to: '/auth', replace: true });
  }

  return (
    <div className="mx-auto max-w-3xl px-[1.15rem] pb-10 pt-12">
      <p className="mb-3 text-sm text-metal">ACCOUNT / PERSONAL SPACE</p>
      <h1 className="font-sans text-4xl font-bold leading-tight sm:text-5xl">Manage Your Account</h1>
      <p className="mt-3 text-base text-muted-foreground">Profile, Sign-In, And Your Audio.</p>
      {!ready ? (
        <p className="mt-10" role="status">Loading Your Account...</p>
      ) : !user ? (
        <section className="glass-panel mt-9 rounded-2xl p-6 text-center sm:p-9">
          <UserRound className="mx-auto h-9 w-9" aria-hidden="true" />
          <p className="mt-4 text-xl">Sign In To Manage Your Account</p>
          <Button asChild className="mt-6"><Link to="/auth">Sign In</Link></Button>
        </section>
      ) : (
        <>
          <div className="glass-panel mt-8 flex min-w-0 items-center gap-4 rounded-2xl p-4 sm:p-5">
            <Link to={username ? "/profile/$username" : "/account"} params={username ? { username } : {}} aria-label="Visit Your Profile" className="shrink-0">{profileQuery.data?.avatar_url ? (
              <img src={profileQuery.data.avatar_url} alt="Your Profile Picture" className="h-14 w-14 shrink-0 rounded-full border border-glass-edge object-cover" />
            ) : (
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-glass-edge bg-muted" aria-hidden="true"><UserRound className="h-7 w-7" /></span>
            )}</Link>
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold">{profileQuery.data?.name || 'Your Profile'}</p>
              <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            </div>
            <div className="ml-auto flex shrink-0 flex-row items-center gap-2"><AccountSwitcher /><Button className="shrink-0 rounded-full" size="icon" variant="outline" aria-label="Log Out" title="Log Out" onClick={() => void signOut()}><LogOut /></Button></div>
          </div>

          <Tabs defaultValue="profile" className="mt-7">
            <TabsList aria-label="Account Sections" className="flex h-auto w-full max-w-full items-center justify-start gap-1 overflow-x-auto rounded-2xl p-1 [scrollbar-width:thin]">
              <TabsTrigger value="analytics" title="Analytics" aria-label="Analytics" className="min-h-12 min-w-[5.5rem] shrink-0 flex-col gap-1 px-3 text-center text-xs sm:flex-row sm:text-sm"><BarChart3 className="h-4 w-4"/><span className="text-[0.68rem] leading-tight sm:text-sm">Analytics</span></TabsTrigger>
              <TabsTrigger value="activity" title="Activity" aria-label="Activity" className="min-h-12 min-w-[5.5rem] shrink-0 flex-col gap-1 px-3 text-center text-xs sm:flex-row sm:text-sm"><Activity className="h-4 w-4"/><span className="text-[0.68rem] leading-tight sm:text-sm">Activity</span></TabsTrigger>
              <TabsTrigger value="profile" title="Profile" aria-label="Profile" className="min-h-12 min-w-[5.5rem] shrink-0 flex-col gap-1 px-3 text-center text-xs sm:flex-row sm:text-sm"><UserRound className="h-4 w-4" /><span className="text-[0.68rem] leading-tight sm:text-sm">Profile</span></TabsTrigger>
              <TabsTrigger value="friends" title="Friends & Contacts" aria-label="Friends & Contacts" className="min-h-12 min-w-[5.5rem] shrink-0 flex-col gap-1 px-3 text-center text-xs sm:flex-row sm:text-sm"><UsersRound className="h-4 w-4" /><span className="text-[0.68rem] leading-tight sm:text-sm">Friends & Contacts</span></TabsTrigger>
              <TabsTrigger value="security" title="Sign-In" aria-label="Sign-In" className="min-h-12 min-w-[5.5rem] shrink-0 flex-col gap-1 px-3 text-center text-xs sm:flex-row sm:text-sm"><KeyRound className="h-4 w-4" /><span className="text-[0.68rem] leading-tight sm:text-sm">Sign-In</span></TabsTrigger>
              <TabsTrigger value="audio" title="Music" aria-label="Music" className="min-h-12 min-w-[5.5rem] shrink-0 flex-col gap-1 px-3 text-center text-xs sm:flex-row sm:text-sm"><Music2 className="h-4 w-4" /><span className="text-[0.68rem] leading-tight sm:text-sm">Music</span></TabsTrigger>
              <TabsTrigger value="ventraze" title="Ventraze - AI!" aria-label="Ventraze - AI!" className="min-h-12 min-w-[5.5rem] shrink-0 flex-col gap-1 px-3 text-center text-xs sm:flex-row sm:text-sm"><Bot className="h-4 w-4" /><span className="text-[0.68rem] leading-tight sm:text-sm">Ventraze - AI!</span></TabsTrigger>
              <TabsTrigger value="credits" title="Credits" aria-label="Credits" className="min-h-12 min-w-[5.5rem] shrink-0 flex-col gap-1 px-3 text-center text-xs sm:flex-row sm:text-sm"><Award className="h-4 w-4" /><span className="text-[0.68rem] leading-tight sm:text-sm">Credits</span></TabsTrigger>
              {developerQuery.data?.allowed && <TabsTrigger value="developer" title="Developer Settings" aria-label="Developer Settings" className="min-h-12 min-w-[5.5rem] shrink-0 flex-col gap-1 px-3 text-center text-xs sm:flex-row sm:text-sm"><Code2 className="h-4 w-4" /><span className="text-[0.68rem] leading-tight sm:text-sm">Developer Settings</span></TabsTrigger>}
              {adminQuery.data?.allowed && <TabsTrigger value="admin" title="Admin" aria-label="Admin" className="min-h-12 min-w-[5.5rem] shrink-0 flex-col gap-1 px-3 text-center text-xs sm:flex-row sm:text-sm"><ShieldCheck className="h-4 w-4" /><span className="text-[0.68rem] leading-tight sm:text-sm">Admin</span></TabsTrigger>}
            </TabsList>
            <TabsContent value="profile" className="mt-5">
              <ProfileEditor
                userId={user.id}
                profile={profileQuery.data ?? null}
                onSaved={async () => { await profileQuery.refetch(); await cache.invalidateQueries({ queryKey: ['members'] }); await cache.invalidateQueries({ queryKey: ['pinned-profiles'] }); }}
              />
            </TabsContent>
            <TabsContent value="analytics" className="mt-5"><AnalyticsPanel /></TabsContent>
            <TabsContent value="activity" className="mt-5"><ActivityPanel /></TabsContent>
            <TabsContent value="credits" className="mt-5">
              <div className="card-line space-y-2 rounded-3xl p-6 text-center">
                <p className="text-2xl font-semibold">Sheikh Sanawar</p>
                <p className="text-lg">KREYSET</p>
                <p>Developer: Sheikh Sanawar</p>
                <p>UI/UX Designer: Sheikh Sanawar</p>
                <p>Publisher: Sheikh Sanawar</p>
                <p>Product/Service Of: KREYSET</p>
                <p>© KREYSET - 2027</p>
              </div>
            </TabsContent>
            <TabsContent value="ventraze" className="mt-5"><VentrazeHistory /></TabsContent>
            <TabsContent value="friends" className="mt-5">
              <FriendsPanel userId={user.id} />
            </TabsContent>
            <TabsContent value="security" forceMount className="mt-5 data-[state=inactive]:hidden">
              <AccountSecurityCarousel email={user.email ?? ''} />
            </TabsContent>
            <TabsContent value="audio" className="mt-5 space-y-5">
              <section className="glass-panel rounded-2xl p-5 sm:p-7">
                <h2 className="flex items-center gap-3 text-xl font-semibold"><Music2 className="h-5 w-5" />Your Audio</h2>
                <p className="mt-2 text-sm text-muted-foreground">Set Cover Art, Rename, Play, Or Remove Saved Tracks.</p>
                <AccountAudios part="upload" />
                <AccountAudios part="list" />
              </section>
            </TabsContent>
            {developerQuery.data?.allowed && <TabsContent value="developer" className="mt-5"><DeveloperSettingsPanel /></TabsContent>}
            {adminQuery.data?.allowed && <TabsContent value="admin" className="mt-5"><AdminPanel /></TabsContent>}
          </Tabs>
        </>
      )}
    </div>
  );
}


function AccountSecurityCarousel({ email }: { email: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const activeSlideRef = useRef(0);
  const slides = [
    { title: 'Email Address' },
    { title: 'Password' },
    { title: 'Login PIN' },
    { title: 'FaceRIFY' },
    { title: 'Passkeys' },
    { title: 'Security Verification' },
  ];

  function goToSlide(index: number) {
    const track = trackRef.current;
    if (!track) return;
    const next = Math.max(0, Math.min(slides.length - 1, index));
    activeSlideRef.current = next;
    if (track.clientWidth > 0) track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' });
    setActiveSlide(next);
  }

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const restorePosition = () => {
      if (track.clientWidth > 0) {
        track.scrollTo({ left: activeSlideRef.current * track.clientWidth, behavior: 'auto' });
      }
    };
    const observer = new ResizeObserver(restorePosition);
    observer.observe(track);
    restorePosition();
    return () => observer.disconnect();
  }, []);

  function handleScroll() {
    const track = trackRef.current;
    if (!track || track.clientWidth <= 0) return;
    const next = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
    activeSlideRef.current = next;
    setActiveSlide(next);
  }

  return (
    <section className="space-y-4" aria-label="Account Security Carousel">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold">Account Security</p>
          <p className="text-xs text-muted-foreground">Swipe Or Use The Arrows To Move Between Sections.</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button type="button" size="icon" variant="outline" className="inline-flex h-10 w-10 shrink-0 items-center justify-center p-0 [&_svg]:h-5 [&_svg]:w-5" aria-label="Previous Security Section" disabled={activeSlide === 0} onClick={() => goToSlide(activeSlide - 1)}><ChevronLeft aria-hidden="true" /></Button>
          <Button type="button" size="icon" variant="outline" className="inline-flex h-10 w-10 shrink-0 items-center justify-center p-0 [&_svg]:h-5 [&_svg]:w-5" aria-label="Next Security Section" disabled={activeSlide === slides.length - 1} onClick={() => goToSlide(activeSlide + 1)}><ChevronRight aria-hidden="true" /></Button>
        </div>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Security Section Navigation">
        {slides.map((slide, index) => (
          <button key={slide.title} type="button" aria-current={activeSlide === index ? "step" : undefined} onClick={() => goToSlide(index)}
            className={activeSlide === index ? "shrink-0 rounded-full border border-primary bg-primary/10 px-3 py-2 text-xs font-medium text-foreground" : "shrink-0 rounded-full border border-border px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted"}>
            {slide.title}
          </button>
        ))}
      </div>
      <div ref={trackRef} onScroll={handleScroll} className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth rounded-2xl" style={{ scrollbarWidth: 'none' }}>
        <div className="w-full shrink-0 snap-center"><EmailEditor email={email} /></div>
        <div className="w-full shrink-0 snap-center"><PasswordEditor /></div>
        <div className="w-full shrink-0 snap-center"><LoginPinEditor /></div>
        <div className="w-full shrink-0 snap-center">
          <section className="glass-panel space-y-4 rounded-2xl p-5 sm:p-7">
            <h2 className="flex items-center gap-3 text-xl font-semibold"><ScanFace className="h-5 w-5" />FaceRIFY</h2>
            <p className="text-sm text-muted-foreground">FaceRIFY Is Planned As A Separate Facial Verification Method. It Is Not A Passkey, Face ID, Or Fingerprint Authentication.</p>
            <div className="rounded-xl border border-border bg-background/50 p-4">
              <p className="font-semibold">Managed Provider: Regula</p>
              <p className="mt-1 text-sm text-muted-foreground">The Approved Provider Uses A Liveness Check And Face Comparison To Verify An Enrolled Identity.</p>
              <p className="mt-3 text-sm font-medium">Enrollment Is Not Available Yet.</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Before Enrollment Can Be Enabled, The Required Age-Appropriate Consent, Provider Terms, Privacy Notice, Data Retention, And Account Configuration Must Be Confirmed. No Camera Capture Or Face Data Is Collected In This Section.</p>
            </div>
            <Button type="button" disabled>FaceRIFY Enrollment Coming Later</Button>
          </section>
        </div>
        <div className="w-full shrink-0 snap-center"><PasskeyEditor /></div>
        <div className="w-full shrink-0 snap-center">
          <section className="glass-panel space-y-4 rounded-2xl p-5 sm:p-7">
            <h2 className="flex items-center gap-3 text-xl font-semibold"><ShieldCheck className="h-5 w-5" />Security Verification</h2>
            <p className="text-sm text-muted-foreground">This Section Will Bring Together Additional Verification For Sensitive Account Actions, Such As Changing Login Methods Or Updating Important Security Settings.</p>
            <div className="rounded-xl border border-border bg-background/50 p-4">
              <p className="font-medium">Current Protection</p>
              <p className="mt-1 text-sm text-muted-foreground">Password Changes Require The Current Password. Login PIN Changes Also Require The Current Password. Other Sensitive Actions Must Not Be Treated As FaceRIFY-Protected Until The Verification Flow Is Implemented And Tested.</p>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">FaceRIFY-Based Verification Will Be Added Only After Its Provider Integration And Privacy Requirements Are Completed.</p>
          </section>
        </div>
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{activeSlide + 1} Of {slides.length}</span>
        <span>{slides[activeSlide]?.title}</span>
      </div>
    </section>
  );
}

function ProfileEditor({ userId, profile, onSaved }: { userId: string; profile: Awaited<ReturnType<typeof getProfile>>; onSaved: () => Promise<void> }) {
  const save = useServerFn(saveProfile);
  const [name, setName] = useState(profile?.name ?? '');
  const [username, setUsername] = useState(profile?.username ?? '');
  const [avatarPath, setAvatarPath] = useState<string | null>(profile?.avatar_path ?? null);
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [preview, setPreview] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setName(profile?.name ?? '');
    setUsername(profile?.username ?? '');
    setAvatarPath(profile?.avatar_path ?? null);
    setBio(profile?.bio ?? '');
  }, [profile]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  async function upload(file?: File) {
    if (!file) return;
    if (!file.type.startsWith('image/') || file.type === 'image/svg+xml' || file.size === 0 || file.size > 5 * 1024 * 1024) {
      setMessage('Choose A Picture Up To 5 MB.');
      return;
    }
    setBusy(true);
    setMessage('');
    const path = `${userId}/avatar-${crypto.randomUUID()}`;
    try {
      const { error } = await supabase.storage.from('blog-media').upload(path, file, { upsert: false });
      if (error) throw error;
      setAvatarPath(path);
      setPreview(URL.createObjectURL(file));
      setMessage('Picture Ready. Save Your Profile To Publish It.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Picture Could Not Be Uploaded.');
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = profileSchema.safeParse({ name, username, avatar_path: avatarPath, bio });
    if (!parsed.success) {
      setMessage(parsed.error.issues[0]?.message ?? 'Check Your Profile Details.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      await save({ data: parsed.data });
      if (profile?.avatar_path && profile.avatar_path !== parsed.data.avatar_path) {
        await supabase.storage.from('blog-media').remove([profile.avatar_path]);
      }
      await onSaved();
      setPreview(null);
      setMessage('Profile Saved. Your Picture Is Now Available Across The Community.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Profile Could Not Be Saved.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="glass-panel space-y-5 rounded-2xl p-5 sm:p-7" onSubmit={(event) => void submit(event)}>
      <h2 className="text-xl font-semibold">Personal Information</h2>
      <div className="flex flex-wrap items-center gap-4">
        {preview || profile?.avatar_url ? (
          <img src={preview ?? profile?.avatar_url ?? ''} alt="Profile Picture Preview" className="h-20 w-20 rounded-full border border-glass-edge object-cover" />
        ) : (
          <span className="grid h-20 w-20 place-items-center rounded-full border border-glass-edge bg-muted" aria-hidden="true"><UserRound className="h-9 w-9" /></span>
        )}
        <label className="min-w-0 flex-1 space-y-2">
          <span className="block text-sm font-medium">Profile Picture</span>
          <input aria-label="Profile Picture" type="file" accept="image/*" disabled={busy} onChange={(event) => void upload(event.target.files?.[0])} className="block w-full text-sm" />
        </label>
      </div>
      <label className="block space-y-2"><span className="text-sm font-medium">Name</span><input aria-label="Name" autoComplete="name" className="field w-full px-4 py-3" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required /></label>
      <label className="block space-y-2"><span className="text-sm font-medium">Username</span><input aria-label="Username" autoComplete="username" className="field w-full px-4 py-3" value={username} onChange={(event) => setUsername(event.target.value)} maxLength={40} required /></label>
      <label className="block space-y-2"><span className="text-sm font-medium">Bio</span><textarea aria-label="Bio" className="field min-h-24 w-full px-4 py-3" value={bio} onChange={(event) => setBio(event.target.value)} maxLength={300} placeholder="Tell People A Little About Yourself (300 Characters Maximum)." /></label>
      <Button type="submit" disabled={busy}>{busy ? 'Saving...' : 'Save Profile'}</Button>
      {message && <p role="status" aria-live="polite" className="text-sm">{message}</p>}
    </form>
  );
}

function EmailEditor({ email }: { email: string }) {
  const logSecurityEvent = useServerFn(recordAccountSecurityEvent);
  const [nextEmail, setNextEmail] = useState(email);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => setNextEmail(email), [email]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = z.string().trim().email().max(255).safeParse(nextEmail);
    if (!parsed.success) { setMessage('Enter A Valid Email Address.'); return; }
    if (parsed.data.toLowerCase() === email.toLowerCase()) { setMessage('That Is Already Your Email Address.'); return; }
    setBusy(true);
    setMessage('');
    const { error } = await supabase.auth.updateUser({ email: parsed.data.toLowerCase() }, { emailRedirectTo: `${window.location.origin}/account` });
    if (!error) await logSecurityEvent({ data: { eventType: 'email_change_requested' } }).catch(() => {});
    setMessage(error ? error.message : 'Check Your Email To Confirm The Change.');
    setBusy(false);
  }

  return (
    <form className="glass-panel space-y-4 rounded-2xl p-5 sm:p-7" onSubmit={(event) => void submit(event)}>
      <h2 className="flex items-center gap-3 text-xl font-semibold"><Mail className="h-5 w-5" />Email Address</h2>
      <p className="break-all text-sm text-muted-foreground">Current: {email}</p>
      <label className="block space-y-2"><span className="text-sm font-medium">New Email</span><input aria-label="New Email" type="email" autoComplete="email" className="field w-full px-4 py-3" value={nextEmail} onChange={(event) => setNextEmail(event.target.value)} maxLength={255} required /></label>
      <Button type="submit" disabled={busy}>{busy ? 'Saving...' : 'Update Email'}</Button>
      {message && <p role="status" aria-live="polite" className="text-sm">{message}</p>}
    </form>
  );
}

function LoginPinEditor() {
  const savePin = useServerFn(setLoginPin);
  const [currentPassword, setCurrentPassword] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^\d{6}$/.test(pin)) { setMessage('Your Login PIN Must Contain Exactly 6 Digits.'); return; }
    if (pin !== confirmPin) { setMessage('The PIN Entries Do Not Match.'); return; }
    setBusy(true);
    setMessage('');
    try {
      await savePin({ data: { currentPassword, pin } });
      setMessage('Your Login PIN Has Been Saved. You Can Now Use It On The Sign-In Screen.');
      setCurrentPassword('');
      setPin('');
      setConfirmPin('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Your Login PIN Could Not Be Saved.');
    } finally { setBusy(false); }
  }

  return (
    <form className="glass-panel space-y-4 rounded-2xl p-5 sm:p-7" onSubmit={(event) => void submit(event)}>
      <h2 className="flex items-center gap-3 text-xl font-semibold"><KeyRound className="h-5 w-5" />Login PIN</h2>
      <p className="text-sm text-muted-foreground">Create Or Change Your Independent 6-Digit Login PIN. Your Current Password Is Required To Confirm The Change.</p>
      <label className="block space-y-2"><span className="text-sm font-medium">Current Password</span><input aria-label="Current Password For PIN" type="password" autoComplete="current-password" className="field w-full px-4 py-3" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required /></label>
      <label className="block space-y-2"><span className="text-sm font-medium">New 6-Digit PIN</span><input aria-label="New 6-Digit PIN" type="password" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="off" className="field w-full px-4 py-3 tracking-[0.4em]" value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, '').slice(0, 6))} required /></label>
      <label className="block space-y-2"><span className="text-sm font-medium">Confirm 6-Digit PIN</span><input aria-label="Confirm 6-Digit PIN" type="password" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="off" className="field w-full px-4 py-3 tracking-[0.4em]" value={confirmPin} onChange={(event) => setConfirmPin(event.target.value.replace(/\D/g, '').slice(0, 6))} required /></label>
      <p className="text-xs text-muted-foreground">For Security, Five Incorrect PIN Attempts Temporarily Lock PIN Sign-In For 30 Minutes. A PIN Is Less Secure Than A Passkey Or Strong Password.</p>
      <Button type="submit" disabled={busy}>{busy ? 'Saving...' : 'Save Or Change Login PIN'}</Button>
      {message && <p role="status" aria-live="polite" className="text-sm">{message}</p>}
    </form>
  );
}

function PasskeyEditor() {
  const [passkeys, setPasskeys] = useState<Array<{id:string;friendly_name?:string;created_at:string;last_used_at?:string}>>([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [choice, setChoice] = useState<'device' | 'windows' | 'security-key' | null>(null);

  const refresh = useCallback(async () => {
    const { data, error } = await supabase.auth.passkey.list();
    if (error) throw error;
    setPasskeys((data ?? []) as typeof passkeys);
  }, []);

  useEffect(() => { void refresh().catch((error) => setMessage(error instanceof Error ? error.message : 'Passkeys Could Not Be Loaded.')); }, [refresh]);

  async function addPasskey() {
    if (!choice) {
      setMessage('Choose A Passkey Method First.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      if (!window.isSecureContext || !('PublicKeyCredential' in window)) throw new Error('Passkeys Require HTTPS And A Supported Browser.');
      const selectedLabel = choice === 'device' ? 'Device Biometrics' : choice === 'windows' ? 'Windows Hello' : 'External Security Key';
      const { data, error } = await supabase.auth.registerPasskey();
      if (error) throw error;
      setMessage(data?.friendly_name ? `${data.friendly_name} Passkey Added.` : `${selectedLabel} Passkey Added Successfully.`);
      setChoice(null);
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Passkey Registration Could Not Be Completed.');
    } finally {
      setBusy(false);
    }
  }

  async function removePasskey(id:string) {
    setBusy(true); setMessage('');
    try {
      const { error } = await supabase.auth.passkey.delete({ passkeyId:id });
      if (error) throw error;
      await refresh();
      setMessage('Passkey Removed.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Passkey Could Not Be Removed.');
    } finally { setBusy(false); }
  }

  return (
    <section className="glass-panel space-y-4 rounded-2xl p-5 sm:p-7">
      <h2 className="flex items-center gap-3 text-xl font-semibold"><Fingerprint className="h-5 w-5" />Passkeys And Device Biometrics</h2>
      <p className="text-sm text-muted-foreground">Choose Your Preferred Passkey Method. Your Browser And Device Will Confirm Which Authenticators Are Available.</p>
      <div className="grid gap-2 sm:grid-cols-3" role="group" aria-label="Choose Passkey Method">
        {([
          { value: 'device', title: 'Face ID / Fingerprint', detail: 'Device Biometrics' },
          { value: 'windows', title: 'Windows Hello', detail: 'Windows Device Sign-In' },
          { value: 'security-key', title: 'Security Device', detail: 'External Security Key' },
        ] as const).map((option) => (
          <button
            key={option.value}
            type="button"
            disabled={busy}
            aria-pressed={choice === option.value}
            onClick={() => { setChoice(option.value); setMessage(''); }}
            className={`min-h-24 rounded-xl border p-3 text-left transition ${choice === option.value ? 'border-primary bg-primary/10 ring-2 ring-primary/30' : 'border-border bg-background hover:bg-muted'}`}
          >
            <span className="block text-sm font-semibold">{option.title}</span>
            <span className="mt-1 block text-xs text-muted-foreground">{option.detail}</span>
          </button>
        ))}
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">This Selection Indicates Your Preference. Supabase Uses The Browser's Native Passkey Prompt, So The Device May Offer A Different Available Method. Face ID And Fingerprint Are Managed By Your Operating System; They Are Not Separate Website Authentication Systems.</p>
      <Button type="button" onClick={() => void addPasskey()} disabled={busy || !choice}>{busy ? 'Please Wait...' : choice ? 'Continue To Create Passkey' : 'Choose A Passkey Method'}</Button>
      <div className="space-y-2">
        {passkeys.map((passkey) => (
          <div key={passkey.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3">
            <div><p className="font-medium">{passkey.friendly_name || 'Passkey'}</p><p className="text-xs text-muted-foreground">Added {new Date(passkey.created_at).toLocaleDateString()}</p></div>
            <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => void removePasskey(passkey.id)}>Remove</Button>
          </div>
        ))}
        {!passkeys.length && <p className="text-sm text-muted-foreground">No Passkeys Registered Yet.</p>}
      </div>
      {message && <p role="status" aria-live="polite" className="text-sm">{message}</p>}
    </section>
  );
}

function PasswordEditor() {
  const logSecurityEvent = useServerFn(recordAccountSecurityEvent);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = z.object({ current: z.string().min(1), next: z.string().min(8).max(72), confirm: z.string().min(1) }).safeParse({ current: currentPassword, next: newPassword, confirm: confirmPassword });
    if (!parsed.success) { setMessage('Use A New Password With At Least 8 Characters.'); return; }
    if (parsed.data.next !== parsed.data.confirm) { setMessage('The New Passwords Do Not Match.'); return; }
    setBusy(true);
    setMessage('');
    const { error } = await supabase.auth.updateUser({ password: parsed.data.next, current_password: parsed.data.current });
    if (!error) await logSecurityEvent({ data: { eventType: 'password_changed' } }).catch(() => {});
    setMessage(error ? error.message : 'Password Updated.');
    if (!error) { setCurrentPassword(''); setNewPassword(''); setConfirmPassword(''); }
    setBusy(false);
  }

  return (
    <form className="glass-panel space-y-4 rounded-2xl p-5 sm:p-7" onSubmit={(event) => void submit(event)}>
      <h2 className="flex items-center gap-3 text-xl font-semibold"><KeyRound className="h-5 w-5" />Password</h2>
      <label className="block space-y-2"><span className="text-sm font-medium">Current Password</span><input aria-label="Current Password" type="password" autoComplete="current-password" className="field w-full px-4 py-3" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required /></label>
      <label className="block space-y-2"><span className="text-sm font-medium">New Password</span><input aria-label="New Password" type="password" autoComplete="new-password" className="field w-full px-4 py-3" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} minLength={8} maxLength={72} required /></label>
      <label className="block space-y-2"><span className="text-sm font-medium">Confirm New Password</span><input aria-label="Confirm New Password" type="password" autoComplete="new-password" className="field w-full px-4 py-3" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={8} maxLength={72} required /></label>
      <Button type="submit" disabled={busy}>{busy ? 'Saving...' : 'Update Password'}</Button>
      {message && <p role="status" aria-live="polite" className="text-sm">{message}</p>}
    </form>
  );
}