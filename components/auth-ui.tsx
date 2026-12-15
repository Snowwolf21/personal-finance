'use client';
// Shared pieces for the login and reset-password pages.
//
// Note: globals.css has an unlayered reset (`* { margin: 0; padding: 0 }`,
// `button { background: none }`) that overrides Tailwind utilities. Auth pages
// space things with `gap` and mark padding/background utilities with `!`.

import { useState, type ReactNode } from 'react';

export const MIN_PASSWORD_LENGTH = 6;

// Turns Supabase auth errors that need explaining into plain messages.
export function authErrorMessage(error: { code?: string; message: string }): string {
  if (error.code === 'over_email_send_rate_limit' || /rate limit/i.test(error.message))
    return 'Too many emails sent in the last hour. Wait a while and try again.';
  return error.message;
}

export const fieldInput =
  'h-12 w-full rounded-lg border border-beige-500 bg-white px-4! text-[15px] text-grey-900 ' +
  'placeholder:text-grey-300 outline-none transition-colors focus:border-grey-900 ' +
  'focus:ring-2 focus:ring-green/30';

export const fieldLabel = 'text-[13px] font-bold text-grey-500';

export const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grey-900';

export const primaryButton =
  'h-12 w-full rounded-lg bg-grey-900! text-[15px] font-bold text-white transition-colors ' +
  `hover:bg-zinc-700! disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`;

export const textButton =
  'rounded font-bold text-grey-900 underline underline-offset-4 hover:text-green ' +
  `disabled:opacity-60 ${focusRing}`;

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className={`flex h-10 w-10 items-center justify-center rounded-full text-xl font-extrabold leading-none ${
          inverted ? 'bg-white text-grey-900' : 'bg-zinc-700 text-white'
        }`}
      >
        $
      </span>
      <span className={`text-lg font-bold ${inverted ? 'text-white' : 'text-grey-900'}`}>
        Finance
      </span>
    </div>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="rounded-lg bg-green/10! px-4! py-3! text-sm text-green">
      {children}
    </p>
  );
}

export function ErrorMessage({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-lg bg-red/10! px-4! py-3! text-sm text-red">
      {children}
    </p>
  );
}

export function PasswordInput({
  id,
  value,
  onChange,
  autoComplete,
  describedBy,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: 'current-password' | 'new-password';
  describedBy?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? 'text' : 'password'}
        autoComplete={autoComplete}
        aria-describedby={describedBy}
        className={`${fieldInput} pr-16!`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        aria-pressed={show}
        aria-label={show ? 'Hide password' : 'Show password'}
        className={`absolute right-2 top-1/2 -translate-y-1/2 rounded px-2! py-1! text-[13px] font-bold text-grey-500 hover:text-grey-900 ${focusRing}`}
      >
        {show ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}
