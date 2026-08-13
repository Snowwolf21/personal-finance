'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LuPanelLeftClose, LuPanelLeftOpen } from 'react-icons/lu';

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

interface SidebarProps {
  expanded: boolean;
  onToggle: () => void;
}

export default function Sidebar({ expanded, onToggle }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={`hidden z-50 fixed bg-zinc-700 md:block h-screen transition-all duration-300  ${
        expanded ? 'w-56 lg:w-64' : 'w-14 lg:w-sidebar-collapsed'
      }`}
      aria-label="Main navigation"
    >
      {/* ── Brand Logo Header ────────────────────────────────────────── */}
      <div
        className={`z-10 w-full flex items-center gap-3.5 absolute transition-all ${
          expanded ? 'px-5 lg:px-8 py-8 mb-4 justify-start top-12 left-2' : 'py-8 px-0 justify-center top-16'
        }`}
      >
        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0 shadow-md">
          <span className="text-grey-900 font-extrabold text-base leading-none">$</span>
        </div>
        {expanded && (
          <span className="text-2xl font-bold text-white tracking-tight">
            finance
          </span>
        )}
      </div>

      {/* ── Navigation Links ────────────────────────────────────────── */}
      <nav className={`w-full flex-1 absolute ${expanded ? 'top-28 left-2 px-3 lg:px-4' : 'top-32 left-0 px-1.5'}`}>
        <ul role="list" className={`flex flex-col gap-4 ${expanded ? 'w-[90%]' : 'w-full'}`}>
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href === '/overview' && pathname === '/');
            return (
              <li key={item.href} className="">
                <Link
                  href={item.href}
                  className={`relative flex items-center gap-3.5 font-bold whitespace-nowrap py-4 transition-all duration-200 rounded-r-lg ${
                    expanded
                      ? 'h-10 px-4 lg:px-6'
                      : 'h-10 py-4 justify-center'
                  } ${
                    isActive
                      ? 'text-grey-900 bg-beige-100 shadow-sm before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1.5 before:bg-green before:rounded-r'
                      : 'text-grey-300 hover:text-white hover:bg-white/10'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span className="shrink-0 flex items-center justify-center w-7 h-7">
                    {item.icon}
                  </span>
                  {expanded && (
                    <span className="flex-1 overflow-hidden text-base text-ellipsis">
                      {item.label}
                    </span>
                  )}
                  {!expanded && <span className="sr-only">{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* ── Footer / Minimize Toggle Button ───────────────────────────── */}
      <div className={`w-full transition-all absolute top-100 ${expanded ? 'p-3 lg:p-4 left-0' : 'py-6 px-0 left-0'}`}>
        <button
          className={`flex items-center gap-3.5 text-sm font-bold text-grey-300 hover:text-white transition-all duration-200 rounded-xl hover:bg-white/10 ${
            expanded ? 'w-full py-3.5 px-3 lg:px-4 justify-start' : 'w-full py-3.5 px-0 justify-center'
          }`}
          onClick={onToggle}
          aria-label={expanded ? 'Minimize menu' : 'Expand menu'}
        >
          {expanded ? (
            <>
              <LuPanelLeftClose className="shrink-0" size={24} />
              <span>Minimize Menu</span>
            </>
          ) : (
            <LuPanelLeftOpen className="shrink-0" size={24} />
          )}
        </button>
      </div>
    </aside>
  );
}
