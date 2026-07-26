'use client';

import { useEffect, useState } from 'react';
import { HiOutlinePlus, HiOutlineMagnifyingGlass, HiOutlinePencil, HiOutlineTrash, HiOutlineArrowPath } from 'react-icons/hi2';
import { useDevicesStore } from '@/stores';
import DeviceForm from '@/components/devices/DeviceForm';
import type { Device } from '@/types';

const typeColors: Record<string, string> = {
  router: 'badge-blue', switch: 'badge-green', firewall: 'badge-red',
  access_point: 'badge-purple', server: 'badge-yellow', ip_phone: 'badge-teal',
  printer: 'badge-purple', computer: 'badge-blue', other: 'badge-gray',
};
const statusColors: Record<string, string> = {
  active: 'badge-green', inactive: 'badge-gray', maintenance: 'badge-yellow', decommissioned: 'badge-red',
};

export default function DevicesPage() {
  const { devices, locations, fetchDevices, fetchLocations, createDevice, updateDevice, deleteDevice, loading } = useDevicesStore();
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [editDevice, setEditDevice] = useState<Device | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  useEffect(() => {
    fetchDevices();
    fetchLocations();
  }, [fetchDevices, fetchLocations]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchDevices();
        fetchLocations();
      }
    };
    const handleFocus = () => {
      fetchDevices();
      fetchLocations();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleFocus);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleFocus);
    };
  }, [fetchDevices, fetchLocations]);

  const filtered = devices.filter((d) => {
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.ip_address.includes(search) ||
      d.device_type.toLowerCase().includes(search.toLowerCase()) ||
      (d.location_name && d.location_name.toLowerCase().includes(search.toLowerCase()));
    const matchLocation = locationFilter === 'all' || String(d.location) === locationFilter;
    const matchType = typeFilter === 'all' || d.device_type === typeFilter;
    const matchStatus = statusFilter === 'all' || d.status === statusFilter;
    return matchSearch && matchLocation && matchType && matchStatus;
  });

  const stats = {
    total: devices.length,
    active: devices.filter((d) => d.status === 'active').length,
    inactive: devices.filter((d) => d.status !== 'active').length,
  };

  const handleCreate = async (data: Partial<Device>) => {
    const success = await createDevice(data);
    if (success) fetchDevices();
    return success;
  };

  const handleUpdate = async (data: Partial<Device>) => {
    if (!editDevice) return false;
    const success = await updateDevice(editDevice.id, data);
    if (success) fetchDevices();
    return success ? editDevice.id : false;
  };

  const handleDelete = async (id: number) => {
    const success = await deleteDevice(id);
    if (success) {
      fetchDevices();
      setDeleteConfirm(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Device Management</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">Manage and monitor network devices</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => { fetchDevices(); fetchLocations(); }} className="btn-secondary">
            <HiOutlineArrowPath className="w-4 h-4" /> Refresh
          </button>
          <button onClick={() => { setEditDevice(null); setShowForm(true); }} className="btn-primary">
            <HiOutlinePlus className="w-4 h-4" /> Add Device
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="stat-icon stat-icon-blue"><HiOutlinePlus className="w-5 h-5" /></div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Total Devices</p>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="stat-icon stat-icon-green"><HiOutlinePlus className="w-5 h-5" /></div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Active</p>
              <p className="text-2xl font-bold text-white">{stats.active}</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="stat-icon stat-icon-yellow"><HiOutlinePlus className="w-5 h-5" /></div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Inactive / Other</p>
              <p className="text-2xl font-bold text-white">{stats.inactive}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="table-container">
        <div className="p-4 flex items-center gap-3 flex-wrap" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <span className="text-sm font-semibold text-white">Devices</span>
          <div className="relative flex-1 min-w-[180px]">
            <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input type="text" placeholder="Search devices..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-dark text-sm pl-9 w-full" />
          </div>
          <select value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} className="input-dark text-sm">
            <option value="all">All Locations</option>
            {locations.map((loc) => (
              <option key={loc.id} value={String(loc.id)}>{loc.code} - {loc.name}</option>
            ))}
          </select>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-dark text-sm">
            <option value="all">All Types</option>
            <option value="router">Router</option>
            <option value="switch">Switch</option>
            <option value="firewall">Firewall</option>
            <option value="access_point">Access Point</option>
            <option value="server">Server</option>
            <option value="ip_phone">IP Phone</option>
            <option value="printer">Printer</option>
            <option value="computer">Computer</option>
            <option value="other">Other</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-dark text-sm">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="maintenance">Maintenance</option>
            <option value="decommissioned">Decommissioned</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-[var(--text-muted)] uppercase table-header">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">IP Address</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Location</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-[var(--text-muted)]">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-[var(--text-muted)]">No devices found.</td></tr>
              ) : (
                filtered.map((device: Device) => (
                  <tr key={device.id} className="table-row">
                    <td className="px-4 py-3">
                      <div className="text-white font-medium">{device.name}</div>
                      <div className="text-xs text-[var(--text-muted)]">{device.hostname}</div>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)] font-mono">{device.ip_address}</td>
                    <td className="px-4 py-3"><span className={`badge ${typeColors[device.device_type] || 'badge-gray'}`}>{device.device_type}</span></td>
                    <td className="px-4 py-3"><span className={`badge ${statusColors[device.status] || 'badge-gray'}`}>{device.status}</span></td>
                    <td className="px-4 py-3">
                      {device.location_name ? (
                        <div>
                          <span className="badge badge-blue font-mono text-[10px]">{device.location_code}</span>
                          <span className="text-[var(--text-secondary)] ml-2">{device.location_name}</span>
                        </div>
                      ) : (
                        <span className="text-[var(--text-muted)]">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => { setEditDevice(device); setShowForm(true); }} className="p-1 text-[var(--text-muted)] hover:text-white"><HiOutlinePencil className="w-4 h-4" /></button>
                        {deleteConfirm === device.id ? (
                          <div className="flex items-center gap-1">
                            <button onClick={() => handleDelete(device.id)} className="text-xs text-red-400 hover:text-red-300">Confirm</button>
                            <button onClick={() => setDeleteConfirm(null)} className="text-xs text-[var(--text-muted)] hover:text-white">Cancel</button>
                          </div>
                        ) : (
                          <button onClick={() => setDeleteConfirm(device.id)} className="p-1 text-[var(--text-muted)] hover:text-red-500"><HiOutlineTrash className="w-4 h-4" /></button>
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

      {showForm && (
        <DeviceForm
          device={editDevice}
          locations={locations}
          onSubmit={editDevice ? handleUpdate : handleCreate}
          onClose={() => { setShowForm(false); setEditDevice(null); }}
        />
      )}
    </div>
  );
}
