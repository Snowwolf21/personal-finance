'use client';

import type { ReactNode } from 'react';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';

export default function AppShell({ children }: { children: ReactNode }) {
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
