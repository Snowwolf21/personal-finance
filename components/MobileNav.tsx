'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOutIcon, useSignOut } from '@/components/useSignOut';

const NAV_ITEMS = [
  {
    href: '/overview',
    label: 'Overview',
    icon: (
      <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
        <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
      </svg>
    ),
  },
  {
    href: '/transactions',
    label: 'Transactions',
    icon: (
      <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
        <path d="M6.99 11L3 15l3.99 4v-3H14v-2H6.99v-3zM21 9l-3.99-4v3H10v2h7.01v3L21 9z" />
      </svg>
    ),
  },
  {
    href: '/budgets',
    label: 'Budgets',
    icon: (
      <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
        <path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z" />
      </svg>
    ),
  },
  {
    href: '/pots',
    label: 'Pots',
    icon: (
      <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20 3H4v10c0 2.21 1.79 4 4 4h6c2.21 0 4-1.79 4-4v-3h2c1.11 0 2-.89 2-2V5c0-1.11-.89-2-2-2zm0 5h-2V5h2v3zM4 19h16v2H4z" />
      </svg>
    ),
  },
  {
    href: '/recurring-bills',
    label: 'Bills',
    icon: (
      <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z" />
      </svg>
    ),
  },
];

export default function MobileNav() {
  const pathname = usePathname();
  const { signOut, signingOut } = useSignOut();

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 bg-grey-900 z-100 rounded-t-xl h-17"
      aria-label="Mobile navigation"
    >
      <ul role="list" className="flex h-full items-center">
        {NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href === '/overview' && pathname === '/');
          return (
            <li key={item.href} className="flex-1 ">
              <Link
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 rounded-t-lg transition-colors ${
                  isActive
                    ? 'bg-beige-100 text-grey-900 border-t-3 border-green'
                    : 'text-grey-300 hover:text-white'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="flex items-center justify-center">
                  {item.icon}
                </span>
                <span className="text-[0.625rem] font-bold leading-none">
                  {item.label}
                </span>
              </Link>
            </li>
          );
        })}
        <li className="flex-1">
          <button
            type="button"
            onClick={signOut}
            disabled={signingOut}
            className="flex w-full flex-col items-center justify-center gap-1 rounded-t-lg text-grey-300 transition-colors hover:text-white disabled:opacity-60"
          >
            <span className="flex items-center justify-center">{signOutIcon(22)}</span>
            <span className="text-[0.625rem] font-bold leading-none">
              {signingOut ? 'Signing out…' : 'Sign out'}
            </span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
