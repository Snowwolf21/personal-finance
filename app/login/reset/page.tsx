'use client';
// Landing page for the "reset password" email link. The Supabase browser
// client picks up the `?code=` in the URL on start-up and turns it into a
// session; this page then lets the user set a new password.
import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase-browser';
import { useFinanceStore } from '@/store/useFinanceStore';
import {
  ErrorMessage,
  Logo,
  MIN_PASSWORD_LENGTH,
  PasswordInput,
  fieldLabel,
  primaryButton,
  textButton,
} from '@/components/auth-ui';

type Status = 'checking' | 'ready' | 'invalid';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>('checking');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const params = new URLSearchParams(window.location.search);
      const hash = new URLSearchParams(window.location.hash.slice(1));
      const linkError = params.get('error_description') ?? hash.get('error_description');
      if (linkError) {
        if (!cancelled) {
          setError(linkError);
          setStatus('invalid');
        }
        return;
      }
      // getSession waits for the client to finish exchanging the code in the URL.
      const { data } = await supabaseBrowser().auth.getSession();
      if (cancelled) return;
      if (data.session) setStatus('ready');
      else {
        setError('This reset link has expired or was already used.');
        setStatus('invalid');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (password.length < MIN_PASSWORD_LENGTH)
      return setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
    if (password !== confirm) return setError('The two passwords don’t match.');
    setBusy(true);
    const { error: updateError } = await supabaseBrowser().auth.updateUser({ password });
    setBusy(false);
    if (updateError) return setError(updateError.message);
    useFinanceStore.setState({ data: null, loading: true });
    router.replace('/overview');
  }

  return (
    <main
      id="main-content"
      className="flex min-h-screen items-center justify-center bg-beige-100 px-6! py-12! sm:px-10!"
    >
      <div className="flex w-full max-w-[420px] flex-col gap-8 rounded-2xl bg-white p-8! sm:p-10!">
        <Logo />

        <div className="flex flex-col gap-2">
          <h1 className="text-[32px] font-bold leading-tight tracking-[-0.01em] text-grey-900">
            Set a new password
          </h1>
          <p className="text-sm text-grey-500">
            {status === 'checking' && 'Checking your reset link…'}
            {status === 'ready' && 'Choose a new password for your account.'}
            {status === 'invalid' && 'Request a new link from the sign-in page.'}
          </p>
        </div>

        {status === 'ready' && (
          <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className={fieldLabel} htmlFor="new-password">New password</label>
              <PasswordInput
                id="new-password"
                value={password}
                onChange={setPassword}
                autoComplete="new-password"
                describedBy="new-password-hint"
              />
              <p id="new-password-hint" className="text-right text-[13px] text-grey-500">
                At least {MIN_PASSWORD_LENGTH} characters
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <label className={fieldLabel} htmlFor="confirm-password">Confirm new password</label>
              <PasswordInput
                id="confirm-password"
                value={confirm}
                onChange={setConfirm}
                autoComplete="new-password"
              />
            </div>

            {error && <ErrorMessage>{error}</ErrorMessage>}

            <button type="submit" disabled={busy} className={primaryButton}>
              {busy ? 'Saving…' : 'Save password'}
            </button>
          </form>
        )}

        {status === 'invalid' && (
          <div className="flex flex-col gap-5">
            {error && <ErrorMessage>{error}</ErrorMessage>}
            <button
              type="button"
              onClick={() => router.replace('/login')}
              className={`self-start text-sm ${textButton}`}
            >
              Back to sign in
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
