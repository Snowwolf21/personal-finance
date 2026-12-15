// Replace: components/AppShell.tsx
'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // Login page shows without the sidebar and nav
  if (pathname.startsWith('/login')) return <>{children}</>;

  return (
    <div className="app-layout">
      <Sidebar />
      <main id="main-content" className="app-main">
        <div className="page-container">{children}</div>
      </main>
      <MobileNav />
    </div>
  );
}
