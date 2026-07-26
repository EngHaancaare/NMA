'use client';

import { useEffect, useState, useCallback } from 'react';
import { HiOutlineShieldCheck, HiOutlinePlus, HiOutlineMagnifyingGlass, HiOutlineArrowPath, HiOutlineTrash, HiOutlinePencilSquare, HiOutlineCheckCircle, HiOutlineExclamationCircle } from 'react-icons/hi2';
import { vpnApi } from '@/api';
import type { IPsecVPN } from '@/types';
import IPsecVPNForm from '@/components/vpn/IPsecVPNForm';

const STATUS_COLORS: Record<string, string> = {
  active: 'badge-green',
  inactive: 'badge-gray',
  degraded: 'badge-yellow',
};

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error';
}

let toastId = 0;

export default function VPNPage() {
  const [ipsecVpns, setIpsecVpns] = useState<IPsecVPN[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showIpsecForm, setShowIpsecForm] = useState(false);
  const [editIpsec, setEditIpsec] = useState<IPsecVPN | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  }, []);

  const fetchIpsec = () => {
    setLoading(true);
    vpnApi.ipsec.list().then((res) => {
      setIpsecVpns(res.data.results || res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchIpsec(); }, []);

  const stats = {
    total: ipsecVpns.length,
    active: ipsecVpns.filter((s) => s.status === 'active').length,
    inactive: ipsecVpns.filter((s) => s.status === 'inactive').length,
    degraded: ipsecVpns.filter((s) => s.status === 'degraded').length,
  };

  const filtered = ipsecVpns.filter((s) => {
    const matchSearch = s.connection_name.toLowerCase().includes(search.toLowerCase()) || s.remote_gateway.includes(search) || (s.username && s.username.toLowerCase().includes(search.toLowerCase()));
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleCreateIpsec = async (data: Record<string, unknown>) => {
    try {
      await vpnApi.ipsec.create(data);
      fetchIpsec();
      addToast('IPsec VPN created successfully');
      return true;
    } catch {
      addToast('Failed to create IPsec VPN', 'error');
      return false;
    }
  };

  const handleUpdateIpsec = async (data: Record<string, unknown>) => {
    if (!editIpsec) return false;
    try {
      await vpnApi.ipsec.update(editIpsec.id, data);
      fetchIpsec();
      addToast('IPsec VPN updated successfully');
      return true;
    } catch {
      addToast('Failed to update IPsec VPN', 'error');
      return false;
    }
  };

  const handleDeleteIpsec = async (id: number) => {
    try {
      await vpnApi.ipsec.delete(id);
      fetchIpsec();
      setDeleteConfirm(null);
      addToast('IPsec VPN deleted');
    } catch {
      addToast('Failed to delete IPsec VPN', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="fixed top-4 right-4 z-[100] space-y-2">
        {toasts.map((t) => (
          <div key={t.id} className="flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-sm font-medium" style={{
            background: t.type === 'success' ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
            color: t.type === 'success' ? '#22c55e' : '#ef4444',
            border: `1px solid ${t.type === 'success' ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`,
            backdropFilter: 'blur(12px)',
          }}>
            {t.type === 'success' ? <HiOutlineCheckCircle className="w-4 h-4" /> : <HiOutlineExclamationCircle className="w-4 h-4" />}
            {t.message}
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">VPN Management</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">Configure and manage IPsec VPN tunnels and network settings</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={fetchIpsec} className="btn-secondary">
            <HiOutlineArrowPath className="w-4 h-4" /> Refresh
          </button>
          <button onClick={() => { setEditIpsec(null); setShowIpsecForm(true); }} className="btn-primary">
            <HiOutlinePlus className="w-4 h-4" /> Add IPsec VPN
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="stat-icon stat-icon-blue"><HiOutlineShieldCheck className="w-5 h-5" /></div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Total IPsec</p>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="stat-icon stat-icon-green"><HiOutlineShieldCheck className="w-5 h-5" /></div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Active</p>
              <p className="text-2xl font-bold text-white">{stats.active}</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="stat-icon stat-icon-red"><HiOutlineShieldCheck className="w-5 h-5" /></div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Inactive</p>
              <p className="text-2xl font-bold text-white">{stats.inactive}</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="stat-icon stat-icon-yellow"><HiOutlineShieldCheck className="w-5 h-5" /></div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Degraded</p>
              <p className="text-2xl font-bold text-white">{stats.degraded}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="table-container">
        <div className="p-4 flex items-center gap-3 flex-wrap" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <span className="text-sm font-semibold text-white">IPsec VPN Tunnels</span>
          <div className="relative">
            <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input type="text" placeholder="Search tunnels..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-dark text-sm pl-9" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-dark text-sm">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="degraded">Degraded</option>
          </select>
          <button onClick={fetchIpsec} className="p-2 rounded-lg text-[var(--text-muted)] hover:text-white hover:bg-[var(--bg-input)] transition-colors" title="Refresh">
            <HiOutlineArrowPath className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-[var(--text-muted)] uppercase table-header">
                <th className="px-4 py-3 font-medium">Connection Name</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Remote Gateway</th>
                <th className="px-4 py-3 font-medium">Local Subnet</th>
                <th className="px-4 py-3 font-medium">Username</th>
                <th className="px-4 py-3 font-medium">PSK</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-[var(--text-muted)]">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-[var(--text-muted)]">No IPsec VPN tunnels found.</td></tr>
              ) : (
                filtered.map((vpn) => (
                  <tr key={vpn.id} className="table-row">
                    <td className="px-4 py-3">
                      <div className="text-white font-medium">{vpn.connection_name}</div>
                      {vpn.description && <div className="text-xs text-[var(--text-muted)] max-w-xs truncate">{vpn.description}</div>}
                    </td>
                    <td className="px-4 py-3"><span className={`badge ${STATUS_COLORS[vpn.status] || 'badge-gray'}`}>{vpn.status}</span></td>
                    <td className="px-4 py-3 text-[var(--text-secondary)] font-mono">{vpn.remote_gateway}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)] font-mono">{vpn.local_subnet || '-'}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{vpn.username || '-'}</td>
                    <td className="px-4 py-3"><span className={`badge ${vpn.pre_shared_key_set ? 'badge-green' : 'badge-gray'}`}>{vpn.pre_shared_key_set ? 'Set' : 'None'}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => { setEditIpsec(vpn); setShowIpsecForm(true); }} className="p-1 text-[var(--text-muted)] hover:text-white" title="Edit"><HiOutlinePencilSquare className="w-4 h-4" /></button>
                        {deleteConfirm === vpn.id ? (
                          <div className="flex items-center gap-1">
                            <button onClick={() => handleDeleteIpsec(vpn.id)} className="text-xs text-red-400 hover:text-red-300">Confirm</button>
                            <button onClick={() => setDeleteConfirm(null)} className="text-xs text-[var(--text-muted)] hover:text-white">Cancel</button>
                          </div>
                        ) : (
                          <button onClick={() => setDeleteConfirm(vpn.id)} className="p-1 text-[var(--text-muted)] hover:text-red-500" title="Delete"><HiOutlineTrash className="w-4 h-4" /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showIpsecForm && (
        <IPsecVPNForm vpn={editIpsec} onSubmit={editIpsec ? handleUpdateIpsec : handleCreateIpsec} onClose={() => { setShowIpsecForm(false); setEditIpsec(null); }} />
      )}
    </div>
  );
}
