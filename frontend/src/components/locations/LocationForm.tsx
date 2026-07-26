'use client';

import { useState, useEffect } from 'react';
import { HiOutlineXMark } from 'react-icons/hi2';
import type { Location } from '@/types';

interface LocationFormProps {
  location?: Location | null;
  locations: Location[];
  onSubmit: (data: Partial<Location>) => Promise<boolean>;
  onClose: () => void;
}

export default function LocationForm({ location, locations, onSubmit, onClose }: LocationFormProps) {
  const [branch, setBranch] = useState('');
  const [building, setBuilding] = useState('');
  const [floor, setFloor] = useState('');
  const [room, setRoom] = useState('');
  const [remoteSite, setRemoteSite] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (location) {
      setBranch(location.name || '');
      setBuilding(location.code || '');
      setFloor(location.address || '');
      setRoom(location.city || '');
      setRemoteSite(location.country || '');
    }
  }, [location]);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!branch.trim()) e.branch = 'Branch is required';
    if (!building.trim()) e.building = 'Building is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    const data: Partial<Location> = {
      name: branch.trim(),
      code: building.trim().toUpperCase().replace(/\s+/g, '-'),
      location_type: 'branch',
      address: floor.trim(),
      city: room.trim(),
      country: remoteSite.trim(),
    };

    const success = await onSubmit(data);
    setSubmitting(false);
    if (success) onClose();
  };

  const inputClass = (field: string) =>
    `input-dark w-full ${errors[field] ? 'border-red-500 focus:border-red-500' : ''}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
      <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto" style={{ background: 'var(--bg-card)' }}>
        <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <div>
            <h2 className="text-lg font-semibold text-white">{location ? 'Edit Location' : 'Add Location'}</h2>
            <p className="text-sm text-[var(--text-muted)] mt-0.5">Configure location hierarchy</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-[var(--text-muted)] hover:text-white hover:bg-[var(--bg-input)] transition-colors">
            <HiOutlineXMark className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Org */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Org</label>
            <input type="text" value="Ham" disabled className="input-dark w-full opacity-60 cursor-not-allowed" />
          </div>

          {/* Branch */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
              Branch <span className="text-red-400">*</span>
            </label>
            <input type="text" value={branch} onChange={(e) => setBranch(e.target.value)} className={inputClass('branch')} placeholder="e.g. Mogadishu" />
            {errors.branch && <p className="text-xs text-red-400 mt-1">{errors.branch}</p>}
          </div>

          {/* Building */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
              Building <span className="text-red-400">*</span>
            </label>
            <input type="text" value={building} onChange={(e) => setBuilding(e.target.value)} className={inputClass('building')} placeholder="e.g. HQ Building" />
            {errors.building && <p className="text-xs text-red-400 mt-1">{errors.building}</p>}
          </div>

          {/* Floor */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Floor</label>
            <input type="text" value={floor} onChange={(e) => setFloor(e.target.value)} className="input-dark w-full" placeholder="e.g. Floor 3" />
          </div>

          {/* Room */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Room</label>
            <input type="text" value={room} onChange={(e) => setRoom(e.target.value)} className="input-dark w-full" placeholder="e.g. Room 301" />
          </div>

          {/* Remote Site */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Remote Site</label>
            <input type="text" value={remoteSite} onChange={(e) => setRemoteSite(e.target.value)} className="input-dark w-full" placeholder="e.g. Remote Site Name" />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2" style={{ borderTop: '1px solid var(--border-color)' }}>
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed">
              {submitting ? 'Saving...' : location ? 'Update Location' : 'Add Location'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
