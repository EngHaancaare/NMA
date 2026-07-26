'use client';

import { useState, useEffect } from 'react';
import { HiOutlineXMark, HiOutlineEye, HiOutlineEyeSlash } from 'react-icons/hi2';
import type { TpLinkDevice, Location, Device } from '@/types';

interface TpLinkFormProps {
  device?: TpLinkDevice | null;
  locations: Location[];
  switches: Device[];
  onSubmit: (data: Partial<TpLinkDevice>) => Promise<boolean>;
  onClose: () => void;
}

const STATUS_CHOICES = [
  { value: 'online', label: 'Online' },
  { value: 'offline', label: 'Offline' },
  { value: 'warning', label: 'Warning' },
];

export default function TpLinkForm({ device, locations, switches, onSubmit, onClose }: TpLinkFormProps) {
  const [name, setName] = useState(device?.name || '');
  const [location, setLocation] = useState<number>(device?.location || 0);
  const [connectedDevice, setConnectedDevice] = useState<number>(device?.connected_device || 0);
  const [username, setUsername] = useState(device?.username || 'admin');
  const [password, setPassword] = useState(device?.password || '');
  const [ssid, setSsid] = useState(device?.ssid || '');
  const [wifiPassword, setWifiPassword] = useState(device?.wifi_password || '');
  const [vlan, setVlan] = useState(device?.vlan || '1');
  const [status, setStatus] = useState(device?.status || 'online');
  const [showPassword, setShowPassword] = useState(false);
  const [showWifiPassword, setShowWifiPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const filteredSwitches = location
    ? switches.filter((s) => s.location === location && (s.device_type === 'switch' || s.device_type === 'router'))
    : [];

  useEffect(() => {
    if (device) {
      setName(device.name);
      setLocation(device.location);
      setConnectedDevice(device.connected_device || 0);
      setUsername(device.username);
      setPassword(device.password);
      setSsid(device.ssid);
      setWifiPassword(device.wifi_password);
      setVlan(device.vlan);
      setStatus(device.status);
    }
  }, [device]);

  useEffect(() => {
    if (location && connectedDevice) {
      const dev = switches.find((s) => s.id === connectedDevice);
      if (dev && dev.location !== location) {
        setConnectedDevice(0);
      }
    }
  }, [location, connectedDevice, switches]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Name is required';
    if (!location) newErrors.location = 'Location is required';
    if (!ssid.trim()) newErrors.ssid = 'SSID is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    const data: Partial<TpLinkDevice> = {
      name: name.trim(),
      location,
      connected_device: connectedDevice || null,
      username: username.trim(),
      password,
      ssid: ssid.trim(),
      wifi_password: wifiPassword,
      vlan,
      status,
    };

    const success = await onSubmit(data);
    setSubmitting(false);
    if (success) onClose();
  };

  const inputClass = (field: string) =>
    `input-dark w-full ${errors[field] ? 'border-red-500 focus:border-red-500 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.14)]' : ''}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
      <div className="card w-full max-w-2xl max-h-[90vh] overflow-y-auto" style={{ background: 'var(--bg-card)' }}>
        <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <div>
            <h2 className="text-lg font-semibold text-white">{device ? 'Edit Tplink' : 'Add Tplink'}</h2>
            <p className="text-sm text-[var(--text-muted)] mt-0.5">Configure TP-Link device settings</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-[var(--text-muted)] hover:text-white hover:bg-[var(--bg-input)] transition-colors">
            <HiOutlineXMark className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                Name <span className="text-red-400">*</span>
              </label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass('name')} placeholder="e.g. AP-Lobby" />
              {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                Location <span className="text-red-400">*</span>
              </label>
              <select value={location} onChange={(e) => setLocation(Number(e.target.value))} className={inputClass('location')}>
                <option value={0}>-- Select Location --</option>
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>{loc.code} - {loc.name}</option>
                ))}
              </select>
              {errors.location && <p className="text-xs text-red-400 mt-1">{errors.location}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                Connected Switch <span className="text-red-400">*</span>
              </label>
              <select value={connectedDevice} onChange={(e) => setConnectedDevice(Number(e.target.value))} className={inputClass('connected_device')} disabled={!location}>
                <option value={0}>-- Select Switch --</option>
                {filteredSwitches.map((sw) => (
                  <option key={sw.id} value={sw.id}>{sw.name} ({sw.ip_address})</option>
                ))}
              </select>
              {!location && <p className="text-xs text-[var(--text-muted)] mt-1">Select a location first to filter switches</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Username</label>
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="input-dark w-full" placeholder="admin" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Password</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="input-dark w-full pr-10" placeholder="Enter password" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-white">
                  {showPassword ? <HiOutlineEyeSlash className="w-4 h-4" /> : <HiOutlineEye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                SSID <span className="text-red-400">*</span>
              </label>
              <input type="text" value={ssid} onChange={(e) => setSsid(e.target.value)} className={inputClass('ssid')} placeholder="e.g. Corporate-WiFi" />
              {errors.ssid && <p className="text-xs text-red-400 mt-1">{errors.ssid}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Wi-Fi Password</label>
              <div className="relative">
                <input type={showWifiPassword ? 'text' : 'password'} value={wifiPassword} onChange={(e) => setWifiPassword(e.target.value)} className="input-dark w-full pr-10" placeholder="Enter Wi-Fi password" />
                <button type="button" onClick={() => setShowWifiPassword(!showWifiPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-white">
                  {showWifiPassword ? <HiOutlineEyeSlash className="w-4 h-4" /> : <HiOutlineEye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">VLAN</label>
              <input type="text" value={vlan} onChange={(e) => setVlan(e.target.value)} className="input-dark w-full" placeholder="1" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-dark w-full">
              {STATUS_CHOICES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2" style={{ borderTop: '1px solid var(--border-color)' }}>
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed">
              {submitting ? 'Saving...' : device ? 'Update' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
