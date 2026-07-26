'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
  HiOutlineHome,
  HiOutlineBell,
  HiOutlineGlobeAlt,
  HiOutlineWifi,
  HiOutlineServer,
  HiOutlineCloudArrowUp,
  HiOutlinePhone,
  HiOutlineShieldCheck,
  HiOutlineCommandLine,
  HiOutlineMap,
  HiOutlineDocumentText,
  HiOutlineUserCircle,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineArrowRightOnRectangle,
  HiOutlineXMark,
} from 'react-icons/hi2';
import { useAuthStore } from '@/stores/auth';
import { useSidebar } from './SidebarContext';

const SB = {
  bg: '#0d1525',
  border: '#1e293b',
  textPrimary: '#f1f5f9',
  textSecondary: '#94a3b8',
  textMuted: '#64748b',
  hoverBg: 'rgba(30, 41, 59, 0.6)',
  activeBg: '#3b82f6',
  sectionLabel: '#64748b',
  accentBlue: '#3b82f6',
  accentGreen: '#22c55e',
};

const sections = [
  {
    label: 'Overview',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: HiOutlineHome },
      { href: '/events', label: 'Events', icon: HiOutlineBell },
    ],
  },
  {
    label: 'Network',
    items: [
      { href: '/network-map', label: 'Network Mapping', icon: HiOutlineGlobeAlt },
      { href: '/tplinks', label: 'Tplinks Management', icon: HiOutlineWifi },
      { href: '/devices', label: 'Device Management', icon: HiOutlineServer },
      { href: '/backups', label: 'Device Backups', icon: HiOutlineCloudArrowUp },
      { href: '/telephony', label: 'Telephony', icon: HiOutlinePhone },
      { href: '/vpn', label: 'VPN Management', icon: HiOutlineShieldCheck },
      { href: '/console', label: 'Network Console', icon: HiOutlineCommandLine },
    ],
  },
  {
    label: 'Assets',
    items: [
      { href: '/locations', label: 'Locations', icon: HiOutlineMap },
    ],
  },
  {
    label: 'Admin',
    items: [
      { href: '/account', label: 'Account', icon: HiOutlineUserCircle },
      { href: '/audit-logs', label: 'Audit Logs', icon: HiOutlineDocumentText },
    ],
  },
];

const sidebarItemStyle = (isActive: boolean): React.CSSProperties => ({
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  padding: '8px 12px',
  borderRadius: 8,
  fontSize: 14,
  fontWeight: 500,
  color: isActive ? '#ffffff' : SB.textSecondary,
  background: isActive ? SB.activeBg : 'transparent',
  textDecoration: 'none',
  transition: 'all 0.15s',
});

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const { user, logout } = useAuthStore();
  const { collapsed, mobileOpen, toggleCollapse, closeMobile } = useSidebar();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const handleNavClick = () => {
    closeMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={closeMobile}
        />
      )}
      <aside
        className="fixed left-0 top-0 z-40 h-screen flex flex-col transition-all duration-300 sb-root max-md:hidden"
        style={{
          width: collapsed ? '64px' : '240px',
          background: SB.bg,
          borderRight: `1px solid ${SB.border}`,
        }}
      >
      <div className="flex items-center gap-2 px-4 py-4" style={{ minHeight: '56px' }}>
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0"
          style={{ background: SB.accentBlue }}
        >
          N
        </div>
        {!collapsed && (
          <div className="overflow-hidden flex-1">
            <div className="text-sm font-bold leading-tight" style={{ color: '#ffffff' }}>NAMS</div>
            <div className="text-[10px] leading-tight" style={{ color: SB.textMuted }}>Network Asset Management System</div>
          </div>
        )}
        <button
          onClick={closeMobile}
          className="md:hidden p-1 rounded"
          style={{ color: SB.textMuted, background: 'transparent', border: 'none', cursor: 'pointer' }}
        >
          <HiOutlineXMark className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-2">
        {sections.map((section) => (
          <div key={section.label}>
            {!collapsed && (
              <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: SB.sectionLabel, padding: '16px 12px 6px' }}>
                {section.label}
              </div>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      style={sidebarItemStyle(isActive)}
                      className="sb-item"
                      title={collapsed ? item.label : undefined}
                      onClick={handleNavClick}
                    >
                      <item.icon className="w-5 h-5 flex-shrink-0" />
                      {!collapsed && <span>{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="px-2 py-3" style={{ borderTop: `1px solid ${SB.border}` }}>
        {mounted && user && (
          <div className="flex items-center gap-3 px-2 py-2">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
              style={{ background: SB.accentBlue, color: '#fff' }}
            >
              {user.name.charAt(0).toUpperCase()}
            </div>
            {!collapsed && (
              <div className="text-sm overflow-hidden flex-1 min-w-0">
                <div className="font-medium truncate" style={{ color: '#ffffff' }}>{user.name}</div>
                <div className="text-[11px] truncate" style={{ color: SB.textMuted }}>{user.email}</div>
              </div>
            )}
          </div>
        )}
        {mounted && !user && (
          <div className="flex items-center gap-3 px-2 py-2">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
              style={{ background: SB.accentGreen, color: '#000' }}
            >
              N
            </div>
            {!collapsed && (
              <div className="text-sm overflow-hidden">
                <div className="font-medium" style={{ color: '#ffffff' }}>NAMS</div>
              </div>
            )}
          </div>
        )}
        <button
          onClick={toggleCollapse}
          className="sb-item w-full mt-1"
          style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 8, fontSize: 14, fontWeight: 500, color: SB.textMuted, background: 'transparent', border: 'none', cursor: 'pointer', transition: 'all 0.15s' }}
        >
          {collapsed ? (
            <HiOutlineChevronRight className="w-5 h-5" />
          ) : (
            <>
              <HiOutlineChevronLeft className="w-5 h-5" />
              <span>Collapse</span>
            </>
          )}
        </button>
        <button
          onClick={handleLogout}
          className="sb-item w-full mt-1"
          style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 8, fontSize: 14, fontWeight: 500, color: SB.textMuted, background: 'transparent', border: 'none', cursor: 'pointer', transition: 'all 0.15s' }}
          title="Logout"
        >
          <HiOutlineArrowRightOnRectangle className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>

      {mobileOpen && (
        <aside
          className="fixed left-0 top-0 z-50 h-screen flex flex-col transition-all duration-300 sb-root md:hidden"
          style={{
            width: '260px',
            background: SB.bg,
            borderRight: `1px solid ${SB.border}`,
          }}
        >
          <div className="flex items-center gap-2 px-4 py-4" style={{ minHeight: '56px' }}>
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0"
              style={{ background: SB.accentBlue }}
            >
              N
            </div>
            <div className="overflow-hidden flex-1">
              <div className="text-sm font-bold leading-tight" style={{ color: '#ffffff' }}>NAMS</div>
              <div className="text-[10px] leading-tight" style={{ color: SB.textMuted }}>Network Asset Management System</div>
            </div>
            <button
              onClick={closeMobile}
              className="p-1 rounded"
              style={{ color: SB.textMuted, background: 'transparent', border: 'none', cursor: 'pointer' }}
            >
              <HiOutlineXMark className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-2 py-2">
            {sections.map((section) => (
              <div key={section.label}>
                <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: SB.sectionLabel, padding: '16px 12px 6px' }}>
                  {section.label}
                </div>
                <ul className="space-y-0.5">
                  {section.items.map((item) => {
                    const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          style={sidebarItemStyle(isActive)}
                          className="sb-item"
                          onClick={handleNavClick}
                        >
                          <item.icon className="w-5 h-5 flex-shrink-0" />
                          <span>{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          <div className="px-2 py-3" style={{ borderTop: `1px solid ${SB.border}` }}>
            {mounted && user && (
              <div className="flex items-center gap-3 px-2 py-2">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                  style={{ background: SB.accentBlue, color: '#fff' }}
                >
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="text-sm overflow-hidden flex-1 min-w-0">
                  <div className="font-medium truncate" style={{ color: '#ffffff' }}>{user.name}</div>
                  <div className="text-[11px] truncate" style={{ color: SB.textMuted }}>{user.email}</div>
                </div>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="sb-item w-full mt-1"
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 8, fontSize: 14, fontWeight: 500, color: SB.textMuted, background: 'transparent', border: 'none', cursor: 'pointer', transition: 'all 0.15s' }}
              title="Logout"
            >
              <HiOutlineArrowRightOnRectangle className="w-5 h-5 flex-shrink-0" />
              <span>Logout</span>
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
