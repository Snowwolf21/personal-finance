'use client';

import { useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';

function subscribeResize(callback: () => void) {
  window.addEventListener('resize', callback);
  return () => window.removeEventListener('resize', callback);
}

function getIsDesktop() {
  return window.innerWidth >= 1200;
}

function getServerIsDesktop() {
  return true;
}

export default function AppShell({ children }: { children: ReactNode }) {
  const isDesktop = useSyncExternalStore(
    subscribeResize,
    getIsDesktop,
    getServerIsDesktop
  );
  const [userToggled, setUserToggled] = useState<boolean | null>(null);

  const sidebarExpanded = userToggled ?? isDesktop;

  return (
    <div className={`app-layout ${sidebarExpanded ? 'sidebar-expanded' : ''}`}>
      <Sidebar
        expanded={sidebarExpanded}
        onToggle={() => setUserToggled(!sidebarExpanded)}
      />
      <main id="main-content" className="app-main">
        <div className="page-container">{children}</div>
      </main>
      <MobileNav />
    </div>
  );
}
