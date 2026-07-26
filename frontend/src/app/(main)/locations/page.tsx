'use client';

import { useEffect, useState } from 'react';
import { HiOutlineArrowPath, HiOutlinePlus, HiOutlinePencilSquare, HiOutlineTrash } from 'react-icons/hi2';
import { useDevicesStore } from '@/stores';
import type { Location } from '@/types';
import LocationForm from '@/components/locations/LocationForm';

export default function LocationsPage() {
  const { locations, devices, fetchLocations, fetchDevices, createLocation, updateLocation, deleteLocation, loading } = useDevicesStore();
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editLocation, setEditLocation] = useState<Location | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Location | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.all([fetchLocations(), fetchDevices()]).catch(() => setError(true));
  }, [fetchLocations, fetchDevices]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchLocations();
        fetchDevices();
      }
    };
    const handleFocus = () => {
      fetchLocations();
      fetchDevices();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleFocus);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleFocus);
    };
  }, [fetchLocations, fetchDevices]);

  const typeLabels: Record<string, string> = {
    headquarters: 'Headquarters',
    data_center: 'Data Center',
    branch: 'Branch Office',
    remote: 'Remote Site',
    floor: 'Floor',
    building: 'Building',
  };

  const branches = locations.filter((l) => l.location_type === 'branch' || l.location_type === 'headquarters').length;
  const buildings = locations.filter((l) => l.location_type === 'building' || l.location_type === 'data_center').length;
  const totalDevices = devices.length;

  const filtered = locations.filter(
    (l) =>
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.code.toLowerCase().includes(search.toLowerCase()) ||
      l.city?.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async (data: Partial<Location>) => {
    const success = await createLocation(data);
    if (success) fetchDevices();
    return success;
  };

  const handleUpdate = async (data: Partial<Location>) => {
    if (!editLocation) return false;
    const success = await updateLocation(editLocation.id, data);
    if (success) fetchDevices();
    return success;
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const success = await deleteLocation(deleteTarget.id);
    if (success) {
      fetchDevices();
      setDeleteTarget(null);
    }
    setDeleting(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Locations</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">Manage company locations and hierarchy</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => { fetchLocations(); fetchDevices(); }} className="btn-secondary">
            <HiOutlineArrowPath className="w-4 h-4" />
            Refresh
          </button>
          <button onClick={() => { setEditLocation(null); setShowForm(true); }} className="btn-primary">
            <HiOutlinePlus className="w-4 h-4" />
            Add Location
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="stat-icon stat-icon-blue"><HiOutlinePlus className="w-5 h-5" /></div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Branches</p>
              <p className="text-2xl font-bold text-white">{branches}</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="stat-icon stat-icon-green"><HiOutlinePlus className="w-5 h-5" /></div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Buildings</p>
              <p className="text-2xl font-bold text-white">{buildings}</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="stat-icon stat-icon-teal"><HiOutlinePlus className="w-5 h-5" /></div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Total Devices</p>
              <p className="text-2xl font-bold text-white">{totalDevices}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="table-container">
        <div className="p-4 flex items-center gap-3" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <span className="text-sm font-semibold text-white">Locations</span>
          <input
            type="text"
            placeholder="Search locations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-dark text-sm"
          />
        </div>

        {error ? (
          <div className="py-12 text-center">
            <p className="text-sm mb-3" style={{ color: 'var(--accent-red)' }}>Failed to load locations. Please try again.</p>
            <button onClick={() => { fetchLocations(); fetchDevices(); }} className="btn-secondary text-xs">Retry</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-[var(--text-muted)] uppercase table-header">
                  <th className="px-4 py-3 font-medium">Code</th>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">City</th>
                  <th className="px-4 py-3 font-medium">Country</th>
                  <th className="px-4 py-3 font-medium">Devices</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-[var(--text-muted)]">Loading...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-[var(--text-muted)]">No locations found.</td></tr>
                ) : (
                  filtered.map((loc) => (
                    <tr key={loc.id} className="table-row">
                      <td className="px-4 py-3">
                        <span className="badge badge-blue font-mono">{loc.code}</span>
                      </td>
                      <td className="px-4 py-3 text-white font-medium">{loc.name}</td>
                      <td className="px-4 py-3"><span className="badge badge-purple">{typeLabels[loc.location_type] || loc.location_type}</span></td>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">{loc.city || '-'}</td>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">{loc.country || '-'}</td>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">{devices.filter((d) => d.location === loc.id).length}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => { setEditLocation(loc); setShowForm(true); }} className="p-1 text-[var(--text-muted)] hover:text-white" title="Edit">
                            <HiOutlinePencilSquare className="w-4 h-4" />
                          </button>
                          <button onClick={() => setDeleteTarget(loc)} className="p-1 text-[var(--text-muted)] hover:text-red-400" title="Delete">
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
        )}
      </div>

      {showForm && (
        <LocationForm
          location={editLocation}
          locations={locations}
          onSubmit={editLocation ? handleUpdate : handleCreate}
          onClose={() => { setShowForm(false); setEditLocation(null); }}
        />
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
          <div className="card w-full max-w-md p-6" style={{ background: 'var(--bg-card)' }}>
            <h3 className="text-lg font-semibold text-white mb-2">Delete Location</h3>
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
