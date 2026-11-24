import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { LogOut, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAccount } from '@/lib/account';
import { getProfile, saveProfile } from '@/lib/community.functions';
import { profileSchema } from '@/lib/community-schemas';

export const Route = createFileRoute('/auth')({
  head: () => ({ meta: [
    { title: 'Account — Sheikh Sanawar' },
    { name: 'description', content: 'Sign In or Create an Account to Post, Follow, Like, Comment, and Save Your Audios.' },
  ] }),
  component: AuthPage,
});

function AuthPage() {
  const { user, ready } = useAccount();
  return (
    <div className="mx-auto max-w-xl px-[1.15rem] pt-12">
      <h1 className="text-5xl font-bold">Account</h1>
      {!ready ? <p className="mt-6">Loading...</p> : user ? <ProfileForm /> : <SignIn />}
    </div>
  );
}

function SignIn() {
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');
  const [country, setCountry] = useState('');
  const [username, setUsername] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  function switchMode() {
    setMode(mode === 'in' ? 'up' : 'in');
    setStep(1);
    setMsg('');
  }

  function nextStep(event: React.FormEvent) {
    event.preventDefault();
    setMsg('');
    if (step === 1) {
      if (!fullName.trim() || !mobile.trim() || !dateOfBirth || !gender || !country) {
        setMsg('Please Complete All Personal Details.');
        return;
      }
      setStep(2);
      return;
    }
    if (!/^[a-zA-Z0-9_]{3,40}$/.test(username)) {
      setMsg('Username Must Use 3–40 Letters, Numbers, or Underscores.');
      return;
    }
    setStep(3);
  }

  async function submit(event: React.FormEvent) {
    event.preventEvent?.();
    event.preventDefault();
    setBusy(true);
    setMsg('');

    try {
      if (mode === 'in') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        setMsg(error ? error.message : 'Signed In.');
      } else {
        if (step !== 3) {
          setMsg('Please Complete Every Account Creation Step.');
          setBusy(false);
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth`,
            data: {
              full_name: fullName.trim(),
              mobile_number: mobile.trim(),
              date_of_birth: dateOfBirth,
              gender,
              country,
              preferred_username: username,
            },
          },
        });
        if (error) {
          setMsg(error.message);
        } else if (!data.session) {
          setMsg('Account Created. Check Your Email to Confirm It.');
        } else {
          const profile = profileSchema.safeParse({
            name: fullName.trim(),
            username,
            avatar_path: null,
          });
          if (profile.success) {
            await supabase.from('profiles').upsert({
              id: data.user!.id,
              name: profile.data.name,
              username: profile.data.username,
              avatar_path: null,
            });
          }
          setMsg('Account Created Successfully.');
        }
      }
    } catch (error) {
      setMsg(error instanceof Error ? error.message : 'Account Action Could Not Be Completed.');
    } finally {
      setBusy(false);
    }
  }

  async function googleSignIn() {
    setBusy(true);
    setMsg('');
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/auth` },
      });
      if (error) setMsg(error.message);
    } catch (error) {
      setMsg(error instanceof Error ? error.message : 'Google Sign-In Could Not Start.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="mt-8 space-y-4" onSubmit={mode === 'up' && step < 3 ? nextStep : submit}>
      {mode === 'up' && (
        <div className="mb-6">
          <p className="text-sm text-muted-foreground">Create Account · Step {step} of 3</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {[1, 2, 3].map((item) => (
              <div key={item} className={item <= step ? 'h-1 rounded bg-primary' : 'h-1 rounded bg-muted'} />
            ))}
          </div>
        </div>
      )}

      {mode === 'up' ? (
        <> 
          {step === 1 && (
            <>
              <input aria-label="Full Name" placeholder="Full Name" className="field w-full px-4 py-3" value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={100} required />
              <input aria-label="Mobile Number" type="tel" placeholder="Mobile Number" className="field w-full px-4 py-3" value={mobile} onChange={(e) => setMobile(e.target.value)} maxLength={30} required />
              <input aria-label="Date of Birth" type="date" className="field w-full px-4 py-3" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} required />
              <select aria-label="Gender" className="field w-full px-4 py-3" value={gender} onChange={(e) => setGender(e.target.value)} required>
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer Not to Say">Prefer Not to Say</option>
              </select>
              <input aria-label="Country" placeholder="Country" className="field w-full px-4 py-3" value={country} onChange={(e) => setCountry(e.target.value)} maxLength={100} required />
            </>
          )}

          {step === 2 && (
            <>
              <input aria-label="Preferred Username" placeholder="Preferred Username" className="field w-full px-4 py-3" value={username} onChange={(e) => setUsername(e.target.value)} maxLength={40} required />
              <p className="text-sm text-muted-foreground">Use 3–40 letters, numbers, or underscores.</p>
            </>
          )}

          {step === 3 && (
            <>
              <input aria-label="Email" type="email" placeholder="Email" className="field w-full px-4 py-3" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} required />
              <input aria-label="Password" type="password" placeholder="Password" className="field w-full px-4 py-3" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
            </>
          )}
        </>
      ) : (
        <>
          <Button type="button" variant="outline" disabled={busy} onClick={googleSignIn}>Continue With Google</Button>
          <input aria-label="Email" type="email" placeholder="Email" className="field w-full px-4 py-3" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} required />
          <input aria-label="Password" type="password" placeholder="Password" className="field w-full px-4 py-3" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
        </>
      )}

      {mode === 'up' && step > 1 && (
        <Button type="button" variant="outline" onClick={() => { setMsg(''); setStep(step - 1); }} disabled={busy}>Back</Button>
      )}
      <Button disabled={busy}>{busy ? 'Please Wait...' : mode === 'in' ? 'Sign In' : step < 3 ? 'Continue' : 'Create Account'}</Button>
      <button type="button" className="ml-4 underline" onClick={switchMode}>
        {mode === 'in' ? 'Create An Account' : 'I Have An Account'}
      </button>
      {msg && <p role="status">{msg}</p>}
    </form>
  );
}

function ProfileForm() {
  const { user } = useAccount();
  const load = useServerFn(getProfile);
  const save = useServerFn(saveProfile);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [avatar, setAvatar] = useState<string | null>(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (user) void load({ data: { id: user.id } }).then((profile) => {
      if (profile) {
        setName(profile.name);
        setUsername(profile.username);
        setAvatar(profile.avatar_path);
      } else {
        const metadata = user.user_metadata ?? {};
        setName(typeof metadata.full_name === 'string' ? metadata.full_name : '');
        setUsername(typeof metadata.preferred_username === 'string' ? metadata.preferred_username : '');
      }
    });
  }, [user, load]);

  async function upload(file?: File) {
    if (!file || !user) return;
    if (!file.type.startsWith('image/') || file.type === 'image/svg+xml' || file.size > 5 * 1048576) {
      setMsg('Choose An Image Up To 5 MB.');
      return;
    }
    const path = `${user.id}/avatar-${crypto.randomUUID()}`;
    const { error } = await supabase.storage.from('blog-media').upload(path, file);
    if (error) setMsg(error.message);
    else {
      setAvatar(path);
      setMsg('Photo Ready. Save Your Profile.');
    }
  }

  return (
    <form className="mt-8 space-y-4" onSubmit={async (event) => {
      event.preventDefault();
      const profile = profileSchema.safeParse({ name, username, avatar_path: avatar });
      if (!profile.success) {
        setMsg('Use A Name And A Username With 3–40 Letters, Numbers, or Underscores.');
        return;
      }
      try {
        await save({ data: profile.data });
        setMsg('Profile Saved.');
      } catch (error) {
        setMsg(error instanceof Error ? error.message : 'Could Not Save.');
      }
    }}>
      <p className="break-all text-muted-foreground">{user?.email}</p>
      <input aria-label="Display Name" placeholder="Display Name" className="field w-full px-4 py-3" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
      <input aria-label="Username" placeholder="Username" className="field w-full px-4 py-3" value={username} onChange={(e) => setUsername(e.target.value)} maxLength={40} />
      <label className="flex items-center gap-2">
        <Upload className="h-5 w-5" />Profile Picture
        <input aria-label="Profile Picture" type="file" accept="image/*" onChange={(e) => void upload(e.target.files?.[0])} />
      </label>
      <div className="flex gap-3">
        <Button>Save Profile</Button>
        <Button type="button" variant="outline" onClick={() => void supabase.auth.signOut()}><LogOut />Sign Out</Button>
      </div>
      {msg && <p role="status">{msg}</p>}
    </form>
  );
}
