'use client';

import Sidebar from '@/components/layout/Sidebar';
import Navbar from '@/components/layout/Navbar';
import { ThemeProvider } from '@/components/ThemeProvider';
import { SidebarProvider, useSidebar } from '@/components/layout/SidebarContext';
import { useState, useEffect } from 'react';

function LayoutShell({ children }: { children: React.ReactNode }) {
  const { collapsed } = useSidebar();
  const [isMobile, setIsMobile] = useState(true);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const marginLeft = isMobile ? 0 : collapsed ? 64 : 240;

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <Sidebar />
      <div
        className="transition-all duration-300"
        style={{ marginLeft }}
      >
        <Navbar />
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider>
      <SidebarProvider>
        <LayoutShell>{children}</LayoutShell>
      </SidebarProvider>
    </ThemeProvider>
  );
}
