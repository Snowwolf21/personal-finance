// Replace: app/login/page.tsx
'use client';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase-browser';
import { useFinanceStore } from '@/store/useFinanceStore';
import {
  ErrorMessage,
  Logo,
  MIN_PASSWORD_LENGTH,
  Notice,
  PasswordInput,
  authErrorMessage,
  fieldInput,
  fieldLabel,
  primaryButton,
  textButton,
} from '@/components/auth-ui';

type Mode = 'in' | 'up' | 'forgot';

// Illustrative split of a month's income. Shares must total 100.
const allocation = [
  { label: 'Bills', share: 30, color: '#F2CDAC' },
  { label: 'Groceries', share: 20, color: '#82C9D7' },
  { label: 'Savings pots', share: 25, color: '#277C78' },
  { label: 'Everything else', share: 15, color: '#BE6C49' },
  { label: 'Left over', share: 10, color: '#98908B' },
];

const copy: Record<Mode, { title: string; subtitle: string; submit: string; busy: string }> = {
  in: {
    title: 'Sign in',
    subtitle: 'Welcome back. Enter your details to continue.',
    submit: 'Sign in',
    busy: 'Signing in…',
  },
  up: {
    title: 'Create your account',
    subtitle: 'Start tracking your money in a few seconds.',
    submit: 'Create account',
    busy: 'Creating account…',
  },
  forgot: {
    title: 'Reset your password',
    subtitle: 'Enter your email and we’ll send you a link to set a new password.',
    submit: 'Send reset link',
    busy: 'Sending…',
  },
};

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  const text = copy[mode];

  // Drop anything cached from a previous user before showing the app.
  function enterApp() {
    useFinanceStore.setState({ data: null, loading: true });
    router.replace('/overview');
  }

  function goTo(next: Mode) {
    setMode(next);
    setError('');
    setNotice('');
    setNeedsConfirm(false);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setNotice('');
    setNeedsConfirm(false);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) return setError('Enter your email.');
    if (mode !== 'forgot') {
      if (!password) return setError('Enter your password.');
      if (mode === 'up' && password.length < MIN_PASSWORD_LENGTH)
        return setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
    }

    setBusy(true);
    const sb = supabaseBrowser();

    if (mode === 'forgot') {
      const { error: resetError } = await sb.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: `${window.location.origin}/login/reset`,
      });
      setBusy(false);
      if (resetError) return setError(authErrorMessage(resetError));
      return setNotice(
        `If an account exists for ${trimmedEmail}, a reset link is on its way. Open it in this browser.`,
      );
    }

    if (mode === 'up') {
      const { data, error: signUpError } = await sb.auth.signUp({
        email: trimmedEmail,
        password,
      });
      setBusy(false);
      if (signUpError) return setError(authErrorMessage(signUpError));
      // Email confirmation is on in Supabase: no session until the link is clicked.
      if (!data.session) {
        goTo('in');
        setPassword('');
        setNeedsConfirm(true);
        return setNotice(
          `We sent a confirmation link to ${trimmedEmail}. Open it, then sign in here. ` +
            'If you already had an account, use “Forgot password?” instead.',
        );
      }
      enterApp();
      return;
    }

    const { error: signInError } = await sb.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });
    setBusy(false);
    if (signInError) {
      if (signInError.code === 'email_not_confirmed') {
        setNeedsConfirm(true);
        return setError('Confirm your email first. Open the link we sent to your inbox.');
      }
      if (signInError.code === 'invalid_credentials')
        return setError('Email or password is incorrect. Try again or reset your password.');
      return setError(authErrorMessage(signInError));
    }
    enterApp();
  }

  async function resendConfirmation() {
    setError('');
    setBusy(true);
    const { error: resendError } = await supabaseBrowser().auth.resend({
      type: 'signup',
      email: email.trim(),
    });
    setBusy(false);
    if (resendError) return setError(authErrorMessage(resendError));
    setNotice(`Confirmation link sent again to ${email.trim()}.`);
  }

  return (
    <div className="grid min-h-screen bg-beige-100 lg:grid-cols-[5fr_6fr]">
      <style>{`
        @keyframes login-bar-grow {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        @media (prefers-reduced-motion: no-preference) {
          .login-bar-seg {
            transform-origin: left center;
            animation: login-bar-grow 700ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
          }
        }
      `}</style>

      {/* Brand panel: same colour and logo as the app sidebar. Desktop only. */}
      <aside className="hidden flex-col justify-between bg-zinc-700 p-12! text-white lg:flex xl:p-16!">
        <Logo inverted />

        <div className="flex max-w-md flex-col gap-10">
          <h2 className="text-[40px] font-bold leading-[1.1] tracking-[-0.02em]">
            See where your money goes.
          </h2>

          <div className="flex flex-col gap-6">
            <div aria-hidden="true" className="flex h-3 gap-[3px] overflow-hidden rounded-full">
              {allocation.map((item, i) => (
                <div
                  key={item.label}
                  className="login-bar-seg h-full"
                  style={{
                    flex: `${item.share} 1 0%`,
                    backgroundColor: item.color,
                    animationDelay: `${i * 90}ms`,
                  }}
                />
              ))}
            </div>

            <ul className="grid grid-cols-2 gap-x-10 gap-y-3 text-sm">
              {allocation.map((item) => (
                <li key={item.label} className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="flex-1 text-white/90">{item.label}</span>
                  <span className="tabular-nums text-grey-300">{item.share}%</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="text-sm text-grey-300">Balances, budgets and bills in one place.</p>
      </aside>

      {/* Form */}
      <main id="main-content" className="flex items-center justify-center px-6! py-12! sm:px-10!">
        <div className="flex w-full max-w-[420px] flex-col gap-8 rounded-2xl bg-white p-8! sm:p-10!">
          <div className="lg:hidden">
            <Logo />
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="text-[32px] font-bold leading-tight tracking-[-0.01em] text-grey-900">
              {text.title}
            </h1>
            <p className="text-sm text-grey-500">{text.subtitle}</p>
          </div>

          <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className={fieldLabel} htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className={fieldInput}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {mode !== 'forgot' && (
              <div className="flex flex-col gap-2">
                <div className="flex items-baseline justify-between">
                  <label className={fieldLabel} htmlFor="password">
                    {mode === 'up' ? 'Create password' : 'Password'}
                  </label>
                  {mode === 'in' && (
                    <button
                      type="button"
                      onClick={() => goTo('forgot')}
                      className={`text-[13px] ${textButton}`}
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <PasswordInput
                  id="password"
                  value={password}
                  onChange={setPassword}
                  autoComplete={mode === 'up' ? 'new-password' : 'current-password'}
                  describedBy={mode === 'up' ? 'password-hint' : undefined}
                />
                {mode === 'up' && (
                  <p id="password-hint" className="text-right text-[13px] text-grey-500">
                    At least {MIN_PASSWORD_LENGTH} characters
                  </p>
                )}
              </div>
            )}

            {notice && <Notice>{notice}</Notice>}
            {error && <ErrorMessage>{error}</ErrorMessage>}

            {needsConfirm && email && (
              <button
                type="button"
                onClick={resendConfirmation}
                disabled={busy}
                className={`self-start text-sm ${textButton}`}
              >
                Resend confirmation link
              </button>
            )}

            <button type="submit" disabled={busy} className={primaryButton}>
              {busy ? text.busy : text.submit}
            </button>
          </form>

          <p className="text-center text-sm text-grey-500">
            {mode === 'in' && (
              <>
                New to Finance?{' '}
                <button type="button" onClick={() => goTo('up')} className={textButton}>
                  Create an account
                </button>
              </>
            )}
            {mode === 'up' && (
              <>
                Already have an account?{' '}
                <button type="button" onClick={() => goTo('in')} className={textButton}>
                  Sign in
                </button>
              </>
            )}
            {mode === 'forgot' && (
              <>
                Remembered it?{' '}
                <button type="button" onClick={() => goTo('in')} className={textButton}>
                  Back to sign in
                </button>
              </>
            )}
          </p>
        </div>
      </main>
    </div>
  );
}
