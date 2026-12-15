'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOutIcon, useSignOut } from '@/components/useSignOut';

const NAV_ITEMS = [
  {
    href: '/overview',
    label: 'Overview',
    icon: (
      <svg
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
      </svg>
    ),
  },
  {
    href: '/transactions',
    label: 'Transactions',
    icon: (
      <svg
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M6.99 11L3 15l3.99 4v-3H14v-2H6.99v-3zM21 9l-3.99-4v3H10v2h7.01v3L21 9z" />
      </svg>
    ),
  },
  {
    href: '/budgets',
    label: 'Budgets',
    icon: (
      <svg
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z" />
      </svg>
    ),
  },
  {
    href: '/pots',
    label: 'Pots',
    icon: (
      <svg
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M20 3H4v10c0 2.21 1.79 4 4 4h6c2.21 0 4-1.79 4-4v-3h2c1.11 0 2-.89 2-2V5c0-1.11-.89-2-2-2zm0 5h-2V5h2v3zM4 19h16v2H4z" />
      </svg>
    ),
  },
  {
    href: '/recurring-bills',
    label: 'Recurring Bills',
    icon: (
      <svg
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z" />
      </svg>
    ),
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { signOut, signingOut } = useSignOut();

  return (
    <aside
      className="hidden z-50 fixed  h-screen w-20 lg:w-28 bg-zinc-700 md:flex flex-col gap-8 items-center shadow-xl"
      aria-label="Main navigation"
    >
     <div className='relative top-14 flex flex-col gap-6'>
       {/* ── Brand Logo Header ────────────────────────────────────────── */}
      <div className="group relative flex items-center justify-center">
        <Link href="/overview" aria-label="Personal Finance Home">
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-md hover:scale-105 transition-transform">
            <span className="text-grey-900 font-extrabold text-xl leading-none">$</span>
          </div>
        </Link>
        <span
          role="tooltip"
          className="absolute left-full top-1/2 -translate-y-1/2 ml-3 p-2 bg-gray-800 text-white text-sm font-medium rounded-lg shadow-xl whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-200 z-50 border border-white/10"
        >
          Finance Dashboard 
          <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-grey-900" />
        </span>
      </div>

      {/* ── Navigation Links ────────────────────────────────────────── */}
      <nav className="w-full flex-1 flex flex-col items-center">
        <ul role="list" className="flex flex-col items-center gap-5 w-full">
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href === '/overview' && pathname === '/');
            const tooltipId = `tooltip-${item.href.replace('/', '')}`;

            return (
              <li key={item.href} className="relative flex justify-center w-full">
                <Link
                  href={item.href}
                  aria-label={item.label}
                  aria-describedby={tooltipId}
                  title={item.label}
                  className={`group relative flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'text-white bg-green shadow-md shadow-green/20 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:bg-white before:rounded-r'
                      : 'text-grey-300 hover:text-white hover:bg-white/10'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span className="shrink-0 flex items-center justify-center w-6 h-6">
                    {item.icon}
                  </span>

                  {/* ARIA Hover Tooltip */}
                  <span
                    id={tooltipId}
                    role="tooltip"
                    className="absolute left-full top-1/2 -translate-y-1/2 ml-3.5 px-3.5 py-1.5 bg-grey-900 text-white text-sm font-semibold rounded-lg shadow-xl whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-200 z-50 flex items-center border border-white/10"
                  >
                    {item.label}
                    <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-grey-900" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
     </div>

      {/* ── Sign out (pinned to the bottom; the global reset strips margins) ── */}
      <button
        type="button"
        onClick={signOut}
        disabled={signingOut}
        aria-label="Sign out"
        className="group absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center justify-center w-12 h-12 rounded-xl text-grey-300 transition-all duration-200 hover:text-white hover:bg-white/10 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <span className="shrink-0 flex items-center justify-center w-6 h-6">{signOutIcon(24)}</span>
        <span
          role="tooltip"
          className="absolute left-full top-1/2 -translate-y-1/2 ml-3.5 px-3.5 py-1.5 bg-grey-900 text-white text-sm font-semibold rounded-lg shadow-xl whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-all duration-200 z-50 flex items-center border border-white/10"
        >
          {signingOut ? 'Signing out…' : 'Sign out'}
          <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-grey-900" />
        </span>
      </button>
    </aside>
  );
}
