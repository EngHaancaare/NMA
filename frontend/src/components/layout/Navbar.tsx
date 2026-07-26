'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { HiOutlineSun, HiOutlineMoon, HiOutlineChevronRight, HiOutlineArrowRightOnRectangle, HiOutlineBars3 } from 'react-icons/hi2';
import { useAuthStore } from '@/stores/auth';
import { useTheme } from '@/components/ThemeProvider';
import { useSidebar } from './SidebarContext';

const routeLabels: Record<string, string> = {
  dashboard: 'Dashboard',
  devices: 'Device Management',
  locations: 'Locations',
  'network-map': 'Network Mapping',
  tplinks: 'Tplinks Management',
  wireless: 'Wireless',
  vpn: 'VPN Management',
  telephony: 'Telephony',
  backups: 'Device Backups',
  events: 'Events',
  'audit-logs': 'Audit Logs',
  account: 'Account & Settings',
  console: 'Network Console',
};

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const segments = pathname?.split('/').filter(Boolean) || [];
  const { user, logout } = useAuthStore();
  const { theme, toggle } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { openMobile } = useSidebar();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <header
      className="sticky top-0 z-30 h-14 flex items-center justify-between px-6"
      style={{
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border-color)',
      }}
    >
      <div className="flex items-center gap-2 text-sm">
        <button
          onClick={openMobile}
          className="p-2 rounded-lg text-[var(--text-muted)] hover:text-white hover:bg-[var(--bg-input)] transition-colors md:hidden"
          title="Open menu"
        >
          <HiOutlineBars3 className="w-5 h-5" />
        </button>
        <span className="text-[var(--text-muted)]">Home</span>
        {segments.map((seg, i) => (
          <span key={i} className="flex items-center gap-2">
            <HiOutlineChevronRight className="w-3 h-3 text-[var(--text-muted)]" />
            <span className={i === segments.length - 1 ? 'text-white font-medium' : 'text-[var(--text-muted)]'}>
              {routeLabels[seg] || seg}
            </span>
          </span>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={toggle}
          className="p-2 rounded-lg text-[var(--text-muted)] hover:text-white hover:bg-[var(--bg-input)] transition-colors"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <HiOutlineSun className="w-5 h-5" /> : <HiOutlineMoon className="w-5 h-5" />}
        </button>

        {mounted && user && (
          <div className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-[var(--bg-input)] transition-colors">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
              style={{ background: 'var(--accent-blue)', color: '#fff' }}
            >
              {user.name.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm text-[var(--text-secondary)] hidden sm:block">{user.name}</span>
          </div>
        )}

        <button
          onClick={handleLogout}
          className="p-2 rounded-lg text-[var(--text-muted)] hover:text-red-400 hover:bg-[var(--bg-input)] transition-colors"
          title="Logout"
        >
          <HiOutlineArrowRightOnRectangle className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
