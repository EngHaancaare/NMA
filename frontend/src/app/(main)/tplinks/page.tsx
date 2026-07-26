'use client';

import { useEffect, useState } from 'react';
import { HiOutlineWifi, HiOutlinePlus, HiOutlineArrowPath, HiOutlinePencilSquare, HiOutlineTrash } from 'react-icons/hi2';
import type { TpLinkDevice } from '@/types';
import { tpLinksApi } from '@/api';
import { useDevicesStore } from '@/stores';
import TpLinkForm from '@/components/tplinks/TpLinkForm';

export default function TplinksPage() {
  const [tplinks, setTplinks] = useState<TpLinkDevice[]>([]);
  const [loading, setLoading] = useState(true);
  const [locationFilter, setLocationFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editDevice, setEditDevice] = useState<TpLinkDevice | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TpLinkDevice | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { locations, devices: allDevices, fetchLocations, fetchDevices } = useDevicesStore();

  useEffect(() => {
    fetchLocations();
    fetchDevices();
  }, [fetchLocations, fetchDevices]);

  const fetchTplinks = () => {
    setLoading(true);
    tpLinksApi.list().then((res) => {
      setTplinks(res.data.results || res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchTplinks(); }, []);

  const stats = {
    total: tplinks.length,
    online: tplinks.filter((t) => t.status === 'online').length,
    offline: tplinks.filter((t) => t.status === 'offline').length,
    warning: tplinks.filter((t) => t.status === 'warning').length,
  };

  const filtered = tplinks.filter((t) => {
    if (locationFilter !== 'all' && t.location !== Number(locationFilter)) return false;
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    return true;
  });

  const switches = allDevices.filter((d) => d.device_type === 'switch' || d.device_type === 'router');

  const handleCreate = async (data: Partial<TpLinkDevice>) => {
    try {
      await tpLinksApi.create(data as Record<string, unknown>);
      fetchTplinks();
      return true;
    } catch {
      return false;
    }
  };

  const handleUpdate = async (data: Partial<TpLinkDevice>) => {
    if (!editDevice) return false;
    try {
      await tpLinksApi.update(editDevice.id, data as Record<string, unknown>);
      fetchTplinks();
      return true;
    } catch {
      return false;
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await tpLinksApi.delete(deleteTarget.id);
      setTplinks((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch {
      // keep
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Tplinks Management</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">TP-Link device configurations with location, device, and credentials</p>
        </div>
        <button onClick={fetchTplinks} className="btn-secondary">
          <HiOutlineArrowPath className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="stat-icon stat-icon-blue"><HiOutlineWifi className="w-5 h-5" /></div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Total</p>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="stat-icon stat-icon-green"><HiOutlineWifi className="w-5 h-5" /></div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Online</p>
              <p className="text-2xl font-bold" style={{ color: 'var(--accent-green)' }}>{stats.online}</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="stat-icon stat-icon-red"><HiOutlineWifi className="w-5 h-5" /></div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Offline</p>
              <p className="text-2xl font-bold" style={{ color: 'var(--accent-red)' }}>{stats.offline}</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="stat-icon stat-icon-yellow"><HiOutlineWifi className="w-5 h-5" /></div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Warning</p>
              <p className="text-2xl font-bold" style={{ color: 'var(--accent-yellow)' }}>{stats.warning}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="table-container">
        <div className="p-4 flex items-center gap-3 flex-wrap" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <span className="text-sm font-semibold text-white">Tplink Devices</span>
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="input-dark text-sm"
          >
            <option value="all">All Locations</option>
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>{loc.code} - {loc.name}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-dark text-sm"
          >
            <option value="all">All Status</option>
            <option value="online">Online</option>
            <option value="offline">Offline</option>
            <option value="warning">Warning</option>
          </select>
          <button className="btn-primary ml-auto" onClick={() => { setEditDevice(null); setShowForm(true); }}>
            <HiOutlinePlus className="w-4 h-4" />
            Add Tplink
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-[var(--text-muted)] uppercase table-header">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Location</th>
                <th className="px-4 py-3 font-medium">Connected Device</th>
                <th className="px-4 py-3 font-medium">Username</th>
                <th className="px-4 py-3 font-medium">Password</th>
                <th className="px-4 py-3 font-medium">SSID</th>
                <th className="px-4 py-3 font-medium">Wi-Fi Password</th>
                <th className="px-4 py-3 font-medium">VLAN</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={10} className="px-4 py-8 text-center text-[var(--text-muted)]">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={10} className="px-4 py-8 text-center text-[var(--text-muted)]">No Tplink devices found.</td></tr>
              ) : (
                filtered.map((tp) => (
                  <tr key={tp.id} className="table-row">
                    <td className="px-4 py-3 text-white font-medium">{tp.name}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{tp.location_name || '-'}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{tp.connected_device_name || '-'}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{tp.username || '-'}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{tp.password ? '••••••' : '-'}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{tp.ssid || '-'}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{tp.wifi_password ? '••••••' : '-'}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{tp.vlan || '-'}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${tp.status === 'online' ? 'badge-green' : tp.status === 'offline' ? 'badge-red' : 'badge-yellow'}`}>
                        {tp.status.charAt(0).toUpperCase() + tp.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => { setEditDevice(tp); setShowForm(true); }} className="text-[var(--text-muted)] hover:text-white" title="Edit">
                          <HiOutlinePencilSquare className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDeleteTarget(tp)} className="text-[var(--text-muted)] hover:text-red-400" title="Delete">
                          <HiOutlineTrash className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <TpLinkForm
          device={editDevice}
          locations={locations}
          switches={switches}
          onSubmit={editDevice ? handleUpdate : handleCreate}
          onClose={() => { setShowForm(false); setEditDevice(null); }}
        />
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
          <div className="card w-full max-w-md p-6" style={{ background: 'var(--bg-card)' }}>
            <h3 className="text-lg font-semibold text-white mb-2">Delete Tplink</h3>
            <p className="text-sm text-[var(--text-secondary)] mb-5">
              Are you sure you want to delete <span className="text-white font-medium">{deleteTarget.name}</span>? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button onClick={() => setDeleteTarget(null)} className="btn-secondary" disabled={deleting}>Cancel</button>
              <button onClick={handleDelete} className="btn-primary bg-red-600 hover:bg-red-700" disabled={deleting}>
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
