import { PlacePicker } from "@/components/PlacePicker";
import { IdHint } from "@/components/IdHint";
import { loginWithId, loginWithPin } from "@/lib/login.functions";
import { FcGoogle } from "react-icons/fc";
import { createFileRoute, Navigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Eye,
  EyeOff,
  Globe2,
  LockKeyhole,
  LogOut,
  Mail,
  Phone,
  Upload,
  UserRound,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAccount } from '@/lib/account';
import { getProfile, saveProfile } from '@/lib/community.functions';
import { profileSchema } from '@/lib/community-schemas';

export const Route = createFileRoute('/auth')({
  head: () => ({ meta: [{ name: "robots", content: "noindex" }, 
    { title: 'Account — Sheikh Sanawar' },
    { name: 'description', content: 'Sign In or Create an Account to Post, Like, Comment, and Save Your Audios.' },
  ] }),
  component: AuthPage,
});

function AuthPage() {
  const { user, ready } = useAccount();
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const queryParams = new URLSearchParams(window.location.search);
    setRecovering(hashParams.get('type') === 'recovery' || queryParams.get('type') === 'recovery');
  }, []);

  return (
    <div data-caps className="mx-auto max-w-5xl px-[1.15rem] pb-10 pt-8 sm:pt-12">
      {!ready ? (
        <div className="card-line mx-auto max-w-xl rounded-[1.75rem] p-8 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-muted border-t-foreground" />
          <p className="mt-4 text-muted-foreground">Loading Your Account...</p>
        </div>
      ) : recovering ? (
        <RecoveryForm />
      ) : user && new URLSearchParams(window.location.search).get('mode') !== 'up' ? (
        <Navigate to="/" />
      ) : false ? (
        <div className="mx-auto max-w-xl">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-muted-foreground">Your Account</p>
          <h1 className="mt-2 text-4xl font-bold sm:text-5xl">Profile</h1>
          <ProfileForm />
        </div>
      ) : (
        <SignIn />
      )}
    </div>
  );
}

function SignIn() {
  const [mode, setMode] = useState<'in' | 'up'>(() => (new URLSearchParams(window.location.search).get('mode') === 'up' ? 'up' : 'in'));
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginMethod, setLoginMethod] = useState<'password' | 'fingerprint' | 'faceid' | 'pin'>('password');
  const [loginPin, setLoginPin] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');
  const [country, setCountry] = useState('');
  const [username, setUsername] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  function switchMode() {
    setMode(mode === 'in' ? 'up' : 'in');
    setStep(1);
    setResetMode(false);
    setMsg('');
    setPassword('');
    setAvatarFile(null);
    setAvatarPreview('');
  }

  function openReset() {
    setResetMode(true);
    setMsg('');
    setPassword('');
  }

  function closeReset() {
    setResetMode(false);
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
    event.preventDefault();
    setBusy(true);
    setMsg('');

    try {
      if (resetMode) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth`,
        });
        setMsg(error ? error.message : 'Password Reset Link Sent. Check Your Email.');
      } else if (mode === 'in') {
        if (loginMethod === 'password') {
          const tokens = await loginWithId({ data: { id: email, password } });
          const { error } = await supabase.auth.setSession(tokens);
          if (error) throw error;
        } else if (loginMethod === 'pin') {
          const result = await loginWithPin({ data: { id: email, pin: loginPin } });
          const { error } = await supabase.auth.verifyOtp({ token_hash: result.tokenHash, type: 'magiclink' });
          if (error) throw error;
        } else {
          if (!window.isSecureContext || !('PublicKeyCredential' in window)) throw new Error('Passkeys Require A Supported Browser And A Secure HTTPS Connection.');
          const { error } = await supabase.auth.signInWithPasskey();
          if (error) throw error;
        }
        setMsg('Signed In Successfully.');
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
          if (!profile.success || !data.user) throw new Error('Your Account Was Created, But Your Profile Details Are Invalid. Please Contact Support.');
          let avatarPath: string | null = null;
          if (avatarFile) {
            const path = `${data.user.id}/avatar-${crypto.randomUUID()}`;
            const { error: uploadError } = await supabase.storage.from('blog-media').upload(path, avatarFile, { upsert: false });
            if (uploadError) throw new Error(`Account Created, But Profile Picture Upload Failed: ${uploadError.message}`);
            avatarPath = path;
          }
          const { error: profileError } = await supabase.from('profiles').upsert({
            id: data.user.id,
            name: profile.data.name,
            username: profile.data.username,
            avatar_path: avatarPath,
          }, { onConflict: 'id' });
          if (profileError) throw new Error(`Account Created, But Profile Details Could Not Be Saved: ${profileError.message}`);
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

  const stepLabels = ['About You', 'Username', 'Account'];

  return (
    <div className="auth-scene card-ink overflow-hidden rounded-[1.75rem] lg:grid lg:grid-cols-[0.82fr_1.18fr]">
      <aside className="hidden border-r-2 border-ink bg-muted/45 p-8 lg:flex lg:flex-col lg:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-muted-foreground">Sheikh Sanawar</p>
          <h1 className="mt-4 max-w-sm text-5xl font-bold leading-[0.95]">
            {resetMode ? 'Reset your password.' : mode === 'in' ? 'Welcome back.' : 'Join the community.'}
          </h1>
          <p className="mt-5 max-w-sm text-lg leading-relaxed text-muted-foreground">
            {resetMode
              ? 'Enter your email and we will send you a secure reset link.'
              : mode === 'in'
                ? 'Sign In To Like And Comment On Posts And Save Your Favorite Audio.'
                : 'Create your profile and connect with the community.'}
          </p>
        </div>
        <div className="mt-12 space-y-3 text-sm text-muted-foreground">
          {['Post And Join Discussions', 'Like And Comment On Posts', 'Save Your Favorite Audio'].map((item) => (
            <div key={item} className="flex items-center gap-3">
              <span className="grid h-6 w-6 place-items-center rounded-full border-2 border-ink bg-card text-foreground">
                <Check className="h-3.5 w-3.5" />
              </span>
              {item}
            </div>
          ))}
        </div>
      </aside>

      <div className="p-5 sm:p-8 lg:p-10">
        <div className="lg:hidden">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-muted-foreground">Sheikh Sanawar</p>
          <h1 className="mt-2 text-3xl font-bold">
            {resetMode ? 'Reset password' : mode === 'in' ? 'Welcome back' : 'Create your account'}
          </h1>
        </div>

        {mode === 'up' && !resetMode && (
          <div className="mb-7 mt-6 lg:mt-0">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Step {step} of 3</p>
              <p className="text-sm text-muted-foreground">{stepLabels[step - 1]}</p>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2" aria-label={`Account creation step ${step} of 3`}>
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className={item <= step ? 'h-2 rounded-full bg-ink' : 'h-2 rounded-full bg-muted'}
                />
              ))}
            </div>
          </div>
        )}

        {resetMode && (
          <button type="button" onClick={closeReset} className="mb-6 flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back To Sign In
          </button>
        )}

        <form
          className="mt-6 space-y-4 lg:mt-0"
          onSubmit={resetMode ? submit : mode === 'up' && step < 3 ? nextStep : submit}
        >
          {resetMode ? (
            <Field label="Email Address" icon={<Mail className="h-5 w-5" />}>
              <input aria-label="Email Address" type="email" placeholder="you@example.com" className="field min-h-14 w-full pl-12 pr-4" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} autoComplete="email" required /><IdHint value={email} />
            </Field>
          ) : mode === 'up' ? (
            <>
              {step === 1 && (
                <>
                  <Field label="Full Name" icon={<UserRound className="h-5 w-5" />}>
                    <input aria-label="Full Name" placeholder="Full Name" className="field min-h-14 w-full pl-12 pr-4" value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={100} autoComplete="name" required />
                  </Field>
                  <Field label="Mobile Number" icon={<Phone className="h-5 w-5" />}>
                    <input aria-label="Mobile Number" type="tel" placeholder="Mobile Number" className="field min-h-14 w-full pl-12 pr-4" value={mobile} onChange={(e) => setMobile(e.target.value)} maxLength={30} autoComplete="tel" required />
                  </Field>
                  <Field label="Date Of Birth" icon={<CalendarDays className="h-5 w-5" />}>
                    <input aria-label="Date of Birth" type="date" className="field min-h-14 w-full pl-12 pr-4" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} autoComplete="bday" required />
                  </Field>
                  <Field label="Gender">
                    <select aria-label="Gender" className="field min-h-14 w-full px-4" value={gender} onChange={(e) => setGender(e.target.value)} required>
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                      <option value="Prefer Not to Say">Prefer Not to Say</option>
                    </select>
                  </Field>
                  <Field label="Country" icon={<Globe2 className="h-5 w-5" />}>
                    <PlacePicker onChange={setCountry} />
                  </Field>
                  <Field label="Profile Picture (Optional)" icon={<Upload className="h-5 w-5" />}>
                    <input aria-label="Choose Profile Picture" type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="field min-h-14 w-full px-3 py-3" disabled={busy} onChange={(event) => {
                      const file = event.target.files?.[0] ?? null;
                      if (!file) { setAvatarFile(null); setAvatarPreview(''); return; }
                      if (!file.type.startsWith('image/') || file.size === 0 || file.size > 5 * 1024 * 1024) {
                        setMsg('Choose A PNG, JPG, WEBP, Or GIF Image Up To 5 MB.');
                        event.target.value = '';
                        return;
                      }
                      setAvatarFile(file);
                      setAvatarPreview(URL.createObjectURL(file));
                      setMsg('');
                    }} />
                    {avatarPreview && <div className="mt-3 flex items-center gap-3"><img src={avatarPreview} alt="Selected Profile Picture" className="h-16 w-16 rounded-full object-cover" /><span className="text-sm text-muted-foreground">Selected Picture</span><button type="button" className="text-sm underline" onClick={() => { setAvatarFile(null); setAvatarPreview(''); }}>Remove</button></div>}
                    <p className="mt-2 text-xs text-muted-foreground">Optional. PNG, JPG, WEBP, Or GIF. Maximum 5 MB.</p>
                  </Field>
                </>
              )}

              {step === 2 && (
                <Field label="Preferred Username" icon={<UserRound className="h-5 w-5" />}>
                  <input aria-label="Preferred Username" placeholder="your_username" className="field min-h-14 w-full pl-12 pr-4" value={username} onChange={(e) => setUsername(e.target.value)} maxLength={40} autoComplete="username" required />
                  <p className="mt-2 text-sm text-muted-foreground">Use 3–40 letters, numbers, or underscores.</p>
                </Field>
              )}

              {step === 3 && (
                <>
                  <Field label="Email Address" icon={<Mail className="h-5 w-5" />}>
                    <input aria-label="Email" type="email" placeholder="you@example.com" className="field min-h-14 w-full pl-12 pr-4" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} autoComplete="email" required /><IdHint value={email} />
                  </Field>
                  <PasswordField
                    value={password}
                    onChange={setPassword}
                    show={showPassword}
                    onToggle={() => setShowPassword((visible) => !visible)}
                    autoComplete="new-password"
                  />
                </>
              )}
            </>
          ) : (
            <>
              <Button type="button" variant="outline" size="lg" disabled={busy} onClick={googleSignIn} className="btn-soft h-14 w-full rounded-2xl text-base">
                <FcGoogle aria-hidden="true" className="mr-2 h-5 w-5" />Continue With Google
              </Button>

              <div className="flex items-center gap-3 py-1">
                <div className="h-px flex-1 bg-border" />
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Or Use Your Account</span>
                <div className="h-px flex-1 bg-border" />
              </div>

              <Field label="Username, Email, Or Phone Number" icon={<Mail className="h-5 w-5" />}>
                <input data-preserve-case aria-label="Username, Email, Or Phone Number" type="text" autoComplete="username" placeholder="Type Any One Of These" className="field min-h-14 w-full pl-12 pr-4" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} required /><IdHint value={email} />
              </Field>
              <div className="space-y-2">
                <p className="text-sm font-semibold">Choose How You Want To Sign In</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'password', label: 'Password' },
                    { value: 'fingerprint', label: 'Fingerprint' },
                    { value: 'faceid', label: 'Face ID' },
                    { value: 'pin', label: 'Login PIN' },
                  ].map((option) => (
                    <button key={option.label} type="button" onClick={() => setLoginMethod(option.value as 'password' | 'fingerprint' | 'faceid' | 'pin')} aria-pressed={loginMethod === option.value} className={`min-h-12 rounded-xl border px-3 text-sm font-semibold transition-colors ${loginMethod === option.value ? 'border-foreground bg-foreground text-background' : 'border-border bg-background hover:bg-muted'}`}>
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
              {loginMethod === 'password' ? (
                <PasswordField
                  value={password}
                  onChange={setPassword}
                  show={showPassword}
                  onToggle={() => setShowPassword((visible) => !visible)}
                  autoComplete="current-password"
                />
              ) : loginMethod === 'pin' ? (
                <Field label="6-Digit Login PIN" icon={<LockKeyhole className="h-5 w-5" />}>
                  <input aria-label="6-Digit Login PIN" type="password" inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code" maxLength={6} className="field min-h-14 w-full pl-12 pr-4 tracking-[0.4em]" value={loginPin} onChange={(event) => setLoginPin(event.target.value.replace(/\D/g, '').slice(0, 6))} required />
                </Field>
              ) : (
                <p className="rounded-xl border border-border bg-muted/50 px-4 py-3 text-sm text-muted-foreground">Your Device Will Open Its Passkey Prompt. Fingerprint, Face ID, Windows Hello, Or A Security Key May Be Available Depending On Your Device.</p>
              )}
              <div className="flex justify-end">
                <button type="button" onClick={openReset} className="text-sm font-semibold underline underline-offset-4 hover:text-primary">
                  Forgot Password?
                </button>
              </div>
            </>
          )}

          {mode === 'up' && step > 1 && !resetMode && (
            <Button type="button" variant="outline" className="h-12 w-full rounded-2xl" onClick={() => { setMsg(''); setStep(step - 1); }} disabled={busy}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
          )}

          <Button
            size="lg"
            disabled={busy}
            className="btn-solid h-14 w-full rounded-2xl text-base"
          >
            {busy
              ? 'Please Wait...'
              : resetMode
                ? 'Send Reset Link'
                : mode === 'in'
                  ? loginMethod === 'fingerprint' || loginMethod === 'faceid' ? 'Continue With Passkey' : loginMethod === 'pin' ? 'Sign In With PIN' : 'Sign In'
                  : step < 3
                    ? 'Continue'
                    : 'Create Account'}
          </Button>

          {!resetMode && (
            <p className="pt-2 text-center text-sm text-muted-foreground">
              {mode === 'in' ? 'New to the community?' : 'Already have an account?'}{' '}
              <button type="button" className="font-bold text-foreground underline underline-offset-4" onClick={switchMode}>
                {mode === 'in' ? 'Create an account' : 'Sign in'}
              </button>
            </p>
          )}

          {msg && (
            <p role="status" aria-live="polite" className="rounded-xl border-2 border-ink bg-muted px-4 py-3 text-sm">
              {msg}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  icon,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold">{label}</label>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-muted-foreground">
            {icon}
          </span>
        )}
        {children}
      </div>
    </div>
  );
}

function PasswordField({
  value,
  onChange,
  show,
  onToggle,
  autoComplete = 'current-password',
  label = 'Password',
}: {
  value: string;
  onChange: (value: string) => void;
  show: boolean;
  onToggle: () => void;
  autoComplete?: 'current-password' | 'new-password';
  label?: string;
}) {
  return (
    <Field label={label} icon={<LockKeyhole className="h-5 w-5" />}>
      <input
        aria-label="Password"
        type={show ? 'text' : 'password'}
        placeholder="At least 8 characters"
        className="field min-h-14 w-full pl-12 pr-12"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        minLength={8}
        autoComplete={autoComplete}
        required
      />
      <button
        type="button"
        onClick={onToggle}
        aria-label={show ? 'Hide Password' : 'Show Password'}
        aria-pressed={show}
        className="absolute right-4 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
      </button>
    </Field>
  );
}

function RecoveryForm() {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (password !== confirmation) {
      setMsg('Passwords Do Not Match.');
      return;
    }

    setBusy(true);
    setMsg('');
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setMsg(error.message);
      } else {
        window.history.replaceState({}, document.title, window.location.pathname);
        await supabase.auth.signOut();
        setMsg('Password Updated. Sign In With Your New Password.');
      }
    } catch (error) {
      setMsg(error instanceof Error ? error.message : 'Password Could Not Be Updated.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card-ink mx-auto max-w-xl rounded-[1.75rem] p-5 sm:p-8">
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-muted-foreground">Account Recovery</p>
      <h1 className="mt-2 text-4xl font-bold">Choose a new password</h1>
      <p className="mt-3 text-muted-foreground">Use at least 8 characters for your new password.</p>
      <form className="mt-7 space-y-4" onSubmit={submit}>
        <PasswordField
          value={password}
          onChange={setPassword}
          show={showPassword}
          onToggle={() => setShowPassword((visible) => !visible)}
          autoComplete="new-password"
        />
        <PasswordField
          value={confirmation}
          onChange={setConfirmation}
          show={showPassword}
          onToggle={() => setShowPassword((visible) => !visible)}
          autoComplete="new-password"
          label="Confirm Password"
        />
        {msg && (
          <p role="status" aria-live="polite" className="rounded-xl border-2 border-ink bg-muted px-4 py-3 text-sm">
            {msg}
          </p>
        )}
        <Button size="lg" disabled={busy} className="btn-solid h-14 w-full rounded-2xl text-base">
          {busy ? 'Updating...' : 'Update Password'}
        </Button>
      </form>
    </div>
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
        setName(typeof metadata['full_name'] === 'string' ? metadata['full_name'] : '');
        setUsername(typeof metadata['preferred_username'] === 'string' ? metadata['preferred_username'] : '');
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
      <p data-preserve-case className="break-all text-muted-foreground">{user?.email}</p>
      <input aria-label="Display Name" placeholder="Display Name" className="field w-full px-4 py-3" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
      <input aria-label="Username" placeholder="Username" className="field w-full px-4 py-3" value={username} onChange={(e) => setUsername(e.target.value)} maxLength={40} />
      <label className="flex items-center gap-2">
        <Upload className="h-5 w-5" />Profile Picture
        <input aria-label="Profile Picture" type="file" accept="image/*" onChange={(e) => void upload(e.target.files?.[0])} />
      </label>
      <div className="flex gap-3">
        <Button>Save Profile</Button>
        <Button type="button" variant="outline" onClick={() => void supabase.auth.signOut({ scope: "local" })}><LogOut />Sign Out</Button>
      </div>
      {msg && <p role="status">{msg}</p>}
    </form>
  );
}
