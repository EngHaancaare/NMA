'use client';

import { useEffect, useState } from 'react';
import { HiOutlineUser, HiOutlineUsers, HiOutlineCog, HiOutlineArrowPath } from 'react-icons/hi2';
import { useAuthStore } from '@/stores/auth';
import { usersApi } from '@/api';
import type { User } from '@/types';

const TABS = [
  { key: 'profile', label: 'Profile', icon: HiOutlineUser },
  { key: 'users', label: 'User Management', icon: HiOutlineUsers },
  { key: 'settings', label: 'Settings', icon: HiOutlineCog },
] as const;

type TabKey = (typeof TABS)[number]['key'];

const PROFILE_KEY = 'nams_profile';
const SETTINGS_KEY = 'nams_settings';

function loadProfile() {
  if (typeof window === 'undefined') return null;
  try { return JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null'); } catch { return null; }
}

function loadSettings() {
  if (typeof window === 'undefined') return null;
  try { return JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null'); } catch { return null; }
}

/* ── Profile Section ── */
function ProfileSection() {
  const { user, logout } = useAuthStore();
  const savedProfile = loadProfile();
  const [name, setName] = useState(savedProfile?.name || user?.name || 'Admin');
  const [email, setEmail] = useState(savedProfile?.email || user?.email || 'admin@nams');
  const [phone, setPhone] = useState(savedProfile?.phone || '');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem(PROFILE_KEY, JSON.stringify({ name, email, phone }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-white">Profile Information</h2>
        <p className="text-sm text-[var(--text-muted)] mt-1">Update your personal details</p>
      </div>
      <div className="card p-6 max-w-xl">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Full Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input-dark w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-dark w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Phone</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Enter phone number" className="input-dark w-full" />
          </div>
          <button onClick={handleSave} className="btn-primary">
            {saved ? 'Saved!' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Users Section ── */
function UsersSection() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = () => {
    setLoading(true);
    usersApi.list().then((res) => {
      setUsers(res.data.results || res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white">User Management</h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">Manage user accounts and permissions</p>
        </div>
        <button onClick={fetchUsers} className="btn-secondary"><HiOutlineArrowPath className="w-4 h-4" /> Refresh</button>
      </div>

      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-[var(--text-muted)] uppercase table-header">
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-[var(--text-muted)]">Loading...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-[var(--text-muted)]">No users found.</td></tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="table-row">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: 'var(--accent-blue)' }}>
                          {u.first_name?.[0] || u.username[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium text-white">{u.first_name} {u.last_name}</div>
                          <div className="text-xs text-[var(--text-muted)]">{u.username}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{u.email || '-'}</td>
                    <td className="px-4 py-3"><span className="badge badge-blue capitalize">{u.profile?.role || 'Viewer'}</span></td>
                    <td className="px-4 py-3"><span className={`badge ${u.is_active ? 'badge-green' : 'badge-gray'}`}>{u.is_active ? 'Active' : 'Inactive'}</span></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ── Settings Section ── */
function SettingsSection() {
  const savedSettings = loadSettings();
  const [systemName, setSystemName] = useState(savedSettings?.systemName || 'NAMS');
  const [apiUrl, setApiUrl] = useState(savedSettings?.apiUrl || 'http://localhost:8000/api');
  const [backupSchedule, setBackupSchedule] = useState(savedSettings?.backupSchedule || 'Daily');
  const [retention, setRetention] = useState(savedSettings?.retention ?? 30);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ systemName, apiUrl, backupSchedule, retention }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-white">System Settings</h2>
        <p className="text-sm text-[var(--text-muted)] mt-1">Configure system preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-base font-semibold text-white mb-4">General</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">System Name</label>
              <input type="text" value={systemName} onChange={(e) => setSystemName(e.target.value)} className="input-dark w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">API URL</label>
              <input type="text" value={apiUrl} onChange={(e) => setApiUrl(e.target.value)} className="input-dark w-full" />
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-base font-semibold text-white mb-4">Backup Settings</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Backup Schedule</label>
              <select value={backupSchedule} onChange={(e) => setBackupSchedule(e.target.value)} className="input-dark w-full">
                <option>Daily</option>
                <option>Weekly</option>
                <option>Monthly</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Retention (days)</label>
              <input type="number" value={retention} onChange={(e) => setRetention(Number(e.target.value))} className="input-dark w-full" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button onClick={handleSave} className="btn-primary">
          {saved ? 'Saved!' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}

/* ── Main Page ── */
export default function AccountPage() {
  const [tab, setTab] = useState<TabKey>('profile');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Account & Settings</h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">Manage your profile, users, and system configuration</p>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 p-1 rounded-lg overflow-x-auto" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)' }}>
        {TABS.map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-150"
              style={{
                background: active ? 'var(--bg-card)' : 'transparent',
                color: active ? '#fff' : 'var(--text-muted)',
                border: active ? '1px solid var(--border-color)' : '1px solid transparent',
                boxShadow: active ? '0 1px 3px rgba(0,0,0,0.2)' : 'none',
              }}
            >
              <t.icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <div>
        {tab === 'profile' && <ProfileSection />}
        {tab === 'users' && <UsersSection />}
        {tab === 'settings' && <SettingsSection />}
      </div>
    </div>
  );
}
