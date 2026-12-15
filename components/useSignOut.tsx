'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase-browser';
import { useFinanceStore } from '@/store/useFinanceStore';

// Ends the Supabase session, forgets the cached data, and returns to /login.
export function useSignOut() {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    const { error } = await supabaseBrowser().auth.signOut();
    if (error) {
      console.error(error);
      setSigningOut(false);
      return;
    }
    useFinanceStore.setState({ data: null, loading: true });
    router.replace('/login');
    router.refresh();
  }

  return { signOut, signingOut };
}

export const signOutIcon = (size: number) => (
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" />
  </svg>
);
