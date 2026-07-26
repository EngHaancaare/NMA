'use client';

import { useEffect, useState, useRef } from 'react';
import { HiOutlineArrowPath, HiOutlineCloudArrowUp, HiOutlineXMark } from 'react-icons/hi2';
import { backupsApi } from '@/api';
import { useDevicesStore } from '@/stores';
import type { Backup } from '@/types';

export default function BackupsPage() {
  const { devices, fetchDevices } = useDevicesStore();
  const [backups, setBackups] = useState<Backup[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<number>(0);
  const [backupType, setBackupType] = useState('config');
  const [notes, setNotes] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchBackups = () => {
    setLoading(true);
    backupsApi.list().then((res) => {
      setBackups(res.data.results || res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchBackups();
    fetchDevices();
  }, [fetchDevices]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchBackups();
        fetchDevices();
      }
    };
    const handleFocus = () => {
      fetchBackups();
      fetchDevices();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleFocus);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleFocus);
    };
  }, [fetchDevices]);

  const totalBackups = backups.length;
  const devicesBackedUp = new Set(backups.map((b) => b.device)).size;
  const thisMonth = backups.filter((b) => {
    const d = new Date(b.created_at);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;
  const totalSize = backups.reduce((acc, b) => acc + (b.file_size || 0), 0);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const filtered = backups.filter((b) =>
    b.filename.toLowerCase().includes(search.toLowerCase()) ||
    b.device_name.toLowerCase().includes(search.toLowerCase())
  );

  const handleUploadClick = () => {
    setShowForm(true);
  };

  const handleCreateBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDevice) return;

    const device = devices.find((d) => d.id === selectedDevice);
    const filename = `${device?.name || 'device'}_backup_${new Date().toISOString().slice(0, 10)}.cfg`;

    setUploading(true);
    try {
      await backupsApi.create({
        device: selectedDevice,
        filename,
        file_size: 0,
        backup_type: backupType,
        status: 'completed',
        notes,
      } as Record<string, unknown>);
      fetchBackups();
      setShowForm(false);
      setSelectedDevice(0);
      setBackupType('config');
      setNotes('');
    } catch {
      // silent
    } finally {
      setUploading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedDevice) return;

    setUploading(true);
    try {
      await backupsApi.create({
        device: selectedDevice,
        filename: file.name,
        file_size: file.size,
        backup_type: backupType,
        status: 'completed',
        notes,
      } as Record<string, unknown>);
      fetchBackups();
      setShowForm(false);
      setSelectedDevice(0);
      setBackupType('config');
      setNotes('');
    } catch {
      // silent
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteBackup = async (id: number) => {
    try {
      await backupsApi.delete(id);
      fetchBackups();
    } catch {
      // silent
    }
  };

  const deviceNameMap = new Map(devices.map((d) => [d.id, d]));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Device Backups</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">Upload and manage device configuration backups</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => { fetchBackups(); fetchDevices(); }} className="btn-secondary">
            <HiOutlineArrowPath className="w-4 h-4" />
            Refresh
          </button>
          <button onClick={handleUploadClick} className="btn-primary">
            <HiOutlineCloudArrowUp className="w-4 h-4" />
            Create Backup
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="stat-icon stat-icon-blue"><HiOutlineCloudArrowUp className="w-5 h-5" /></div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Total Backups</p>
              <p className="text-2xl font-bold text-white">{totalBackups}</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="stat-icon stat-icon-green"><HiOutlineCloudArrowUp className="w-5 h-5" /></div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Devices Backed Up</p>
              <p className="text-2xl font-bold text-white">{devicesBackedUp}</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="stat-icon stat-icon-teal"><HiOutlineCloudArrowUp className="w-5 h-5" /></div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">This Month</p>
              <p className="text-2xl font-bold text-white">{thisMonth}</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="stat-icon stat-icon-yellow"><HiOutlineCloudArrowUp className="w-5 h-5" /></div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Total Size</p>
              <p className="text-2xl font-bold text-white">{formatSize(totalSize)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="table-container">
        <div className="p-4 flex items-center gap-3 flex-wrap" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <span className="text-sm font-semibold text-white">Backup History</span>
          <div className="relative flex-1 min-w-[180px]">
            <input
              type="text"
              placeholder="Search devices, files..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-dark text-sm w-full"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-[var(--text-muted)] uppercase table-header">
                <th className="px-4 py-3 font-medium">Device</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Filename</th>
                <th className="px-4 py-3 font-medium">Size</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-[var(--text-muted)]">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-[var(--text-muted)]">No backups found.</td></tr>
              ) : (
                filtered.map((backup) => {
                  const device = deviceNameMap.get(backup.device);
                  return (
                    <tr key={backup.id} className="table-row">
                      <td className="px-4 py-3">
                        <div className="text-white font-medium">{backup.device_name}</div>
                        {device && <div className="text-xs text-[var(--text-muted)]">{device.ip_address}</div>}
                      </td>
                      <td className="px-4 py-3"><span className="badge badge-blue">{backup.backup_type}</span></td>
                      <td className="px-4 py-3 text-[var(--text-secondary)] font-mono text-xs">{backup.filename}</td>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">{formatSize(backup.file_size)}</td>
                      <td className="px-4 py-3"><span className={`badge ${backup.status === 'completed' ? 'badge-green' : backup.status === 'failed' ? 'badge-red' : 'badge-yellow'}`}>{backup.status}</span></td>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">{new Date(backup.created_at).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => handleDeleteBackup(backup.id)} className="text-[var(--text-muted)] hover:text-red-400 text-xs">Delete</button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Backup Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
          <div className="card w-full max-w-lg" style={{ background: 'var(--bg-card)' }}>
            <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid var(--border-color)' }}>
              <div>
                <h2 className="text-lg font-semibold text-white">Create Backup</h2>
                <p className="text-sm text-[var(--text-muted)] mt-0.5">Select a device from Device Management</p>
              </div>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-lg text-[var(--text-muted)] hover:text-white hover:bg-[var(--bg-input)] transition-colors">
                <HiOutlineXMark className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBackup} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                  Device <span className="text-red-400">*</span>
                </label>
                <select
                  value={selectedDevice}
                  onChange={(e) => setSelectedDevice(Number(e.target.value))}
                  className="input-dark w-full"
                  required
                >
                  <option value={0}>-- Select Device from Management --</option>
                  {devices.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.ip_address}) - {d.device_type}
                    </option>
                  ))}
                </select>
                {devices.length === 0 && (
                  <p className="text-xs text-[var(--text-muted)] mt-1">No devices found. Add devices in Device Management first.</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Backup Type</label>
                <select value={backupType} onChange={(e) => setBackupType(e.target.value)} className="input-dark w-full">
                  <option value="config">Configuration</option>
                  <option value="firmware">Firmware</option>
                  <option value="full">Full Backup</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="input-dark w-full"
                  rows={3}
                  placeholder="Optional notes about this backup..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Upload File (optional)</label>
                <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileUpload} accept=".cfg,.conf,.backup,.txt" />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-secondary w-full justify-center"
                  disabled={!selectedDevice}
                >
                  <HiOutlineCloudArrowUp className="w-4 h-4" />
                  Choose File to Upload
                </button>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2" style={{ borderTop: '1px solid var(--border-color)' }}>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={uploading || !selectedDevice} className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed">
                  {uploading ? 'Creating...' : 'Create Backup'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
