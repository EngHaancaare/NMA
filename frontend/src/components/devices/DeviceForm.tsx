'use client';

import { useState, useEffect, useMemo } from 'react';
import { HiOutlineXMark, HiOutlinePlus, HiOutlineTrash } from 'react-icons/hi2';
import { devicesApi, networkApi } from '@/api';
import type { Device, Location, Connection } from '@/types';

interface DeviceFormProps {
  device?: Device | null;
  locations: Location[];
  onSubmit: (data: Partial<Device>) => Promise<number | false>;
  onClose: () => void;
}

const DEVICE_TYPES = [
  { value: 'router', label: 'Router' },
  { value: 'switch', label: 'Switch' },
  { value: 'firewall', label: 'Firewall' },
  { value: 'access_point', label: 'Access Point' },
  { value: 'server', label: 'Server' },
  { value: 'ip_phone', label: 'IP Phone' },
  { value: 'printer', label: 'Printer' },
  { value: 'computer', label: 'Computer' },
  { value: 'other', label: 'Other' },
];

interface PendingConnection {
  deviceId: number;
  port: string;
}

export default function DeviceForm({ device, locations, onSubmit, onClose }: DeviceFormProps) {
  const [name, setName] = useState(device?.name || '');
  const [hostname, setHostname] = useState(device?.hostname || '');
  const [ipAddress, setIpAddress] = useState(device?.ip_address || '');
  const [deviceType, setDeviceType] = useState(device?.device_type || 'router');
  const [status] = useState(device?.status || 'active');
  const [location, setLocation] = useState<number>(device?.location || 0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const [allDevices, setAllDevices] = useState<Device[]>([]);
  const [existingConnections, setExistingConnections] = useState<Connection[]>([]);
  const [pendingConnections, setPendingConnections] = useState<PendingConnection[]>([{ deviceId: 0, port: '' }]);
  const [connLoading, setConnLoading] = useState(false);

  useEffect(() => {
    if (device) {
      setName(device.name);
      setHostname(device.hostname || '');
      setIpAddress(device.ip_address);
      setDeviceType(device.device_type);
      setLocation(device.location || 0);
    }
  }, [device]);

  useEffect(() => {
    devicesApi.list().then((res) => {
      setAllDevices(res.data.results || (Array.isArray(res.data) ? res.data : []));
    }).catch(() => {});

    if (device) {
      networkApi.connections.list().then((res) => {
        const all: Connection[] = res.data.results || (Array.isArray(res.data) ? res.data : []);
        setExistingConnections(all.filter((c) => c.source_device === device.id || c.target_device === device.id));
      }).catch(() => {});
    }
  }, [device]);

  const availableDevices = useMemo(() => {
    if (!device) return allDevices.filter((d) => d.id !== 0);
    const connectedIds = new Set(existingConnections.map((c) =>
      c.source_device === device.id ? c.target_device : c.source_device
    ));
    return allDevices.filter((d) => d.id !== device.id && !connectedIds.has(d.id));
  }, [allDevices, device, existingConnections]);

  const availableForPending = useMemo(() => {
    if (!device) return allDevices;
    const usedIds = new Set(pendingConnections.filter((p) => p.deviceId).map((p) => p.deviceId));
    const connIds = new Set(existingConnections.map((c) =>
      c.source_device === device.id ? c.target_device : c.source_device
    ));
    return allDevices.filter((d) => d.id !== device.id && !connIds.has(d.id) && !usedIds.has(d.id));
  }, [allDevices, device, existingConnections, pendingConnections]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Device name is required';
    if (!ipAddress.trim()) newErrors.ip_address = 'IP address is required';
    if (!deviceType) newErrors.device_type = 'Device type is required';
    if (!location) newErrors.location = 'Location is required - every device must be assigned to a location';
    if (ipAddress.trim()) {
      const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
      if (!ipRegex.test(ipAddress)) newErrors.ip_address = 'Invalid IP address format';
    }
    const validPending = pendingConnections.filter((p) => p.deviceId || p.port.trim());
    for (let i = 0; i < validPending.length; i++) {
      if (validPending[i].deviceId && !validPending[i].port.trim()) {
        newErrors[`pending_port_${i}`] = 'Port is required when device is selected';
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const createConnectionsForDevice = async (targetDeviceId: number) => {
    const validPending = pendingConnections.filter((p) => p.deviceId && p.port.trim());
    for (const conn of validPending) {
      try {
        await networkApi.connections.create({
          source_device: targetDeviceId,
          target_device: conn.deviceId,
          connection_type: 'ethernet',
          port_interface: conn.port.trim(),
        });
      } catch { /* silent */ }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    const data: Partial<Device> = {
      name: name.trim(),
      hostname: hostname.trim(),
      ip_address: ipAddress.trim(),
      device_type: deviceType,
      status,
      location,
    };

    const newId = await onSubmit(data);
    if (!newId) { setSubmitting(false); return; }

    await createConnectionsForDevice(newId);
    onClose();
  };

  const handleAddPendingConnection = () => {
    setPendingConnections((prev) => [...prev, { deviceId: 0, port: '' }]);
  };

  const handleRemovePendingConnection = (index: number) => {
    setPendingConnections((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePendingChange = (index: number, field: 'deviceId' | 'port', value: string | number) => {
    setPendingConnections((prev) => prev.map((p, i) => i === index ? { ...p, [field]: value } : p));
  };

  const handleAddExistingConnection = async (index: number) => {
    const conn = pendingConnections[index];
    if (!conn.deviceId || !device) return;
    setConnLoading(true);
    try {
      await networkApi.connections.create({
        source_device: device.id,
        target_device: conn.deviceId,
        connection_type: 'ethernet',
        port_interface: conn.port.trim(),
      });
      const res = await networkApi.connections.list();
      const all: Connection[] = res.data.results || (Array.isArray(res.data) ? res.data : []);
      setExistingConnections(all.filter((c) => c.source_device === device.id || c.target_device === device.id));
      setPendingConnections((prev) => prev.filter((_, i) => i !== index));
      if (pendingConnections.length <= 1) {
        setPendingConnections([{ deviceId: 0, port: '' }]);
      }
    } catch { /* silent */ }
    setConnLoading(false);
  };

  const handleDeleteConnection = async (connId: number) => {
    if (!device) return;
    try {
      await networkApi.connections.delete(connId);
      const res = await networkApi.connections.list();
      const all: Connection[] = res.data.results || (Array.isArray(res.data) ? res.data : []);
      setExistingConnections(all.filter((c) => c.source_device === device.id || c.target_device === device.id));
    } catch { /* silent */ }
  };

  const inputClass = (field: string) =>
    `input-dark w-full ${errors[field] ? 'border-red-500 focus:border-red-500 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.14)]' : ''}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
      <div className="card w-full max-w-2xl max-h-[90vh] overflow-y-auto" style={{ background: 'var(--bg-card)' }}>
        <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <div>
            <h2 className="text-lg font-semibold text-white">{device ? 'Edit Device' : 'Add New Device'}</h2>
            <p className="text-sm text-[var(--text-muted)] mt-0.5">
              {device ? 'Update device details' : 'Create a new network device'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-[var(--text-muted)] hover:text-white hover:bg-[var(--bg-input)] transition-colors">
            <HiOutlineXMark className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                Device Name <span className="text-red-400">*</span>
              </label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass('name')} placeholder="e.g. Core Switch-01" />
              {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Hostname</label>
              <input type="text" value={hostname} onChange={(e) => setHostname(e.target.value)} className={inputClass('hostname')} placeholder="e.g. sw-core-01" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                IP Address <span className="text-red-400">*</span>
              </label>
              <input type="text" value={ipAddress} onChange={(e) => setIpAddress(e.target.value)} className={inputClass('ip_address')} placeholder="e.g. 192.168.1.1" />
              {errors.ip_address && <p className="text-xs text-red-400 mt-1">{errors.ip_address}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                Device Type <span className="text-red-400">*</span>
              </label>
              <select value={deviceType} onChange={(e) => setDeviceType(e.target.value)} className={inputClass('device_type')}>
                {DEVICE_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
              {errors.device_type && <p className="text-xs text-red-400 mt-1">{errors.device_type}</p>}
            </div>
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

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 16 }}>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[var(--accent-blue)] text-base">&#128279;</span>
              <span className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider" style={{ fontSize: '12px', letterSpacing: '0.04em' }}>
                Connected Devices & Ports
              </span>
            </div>

            {device && existingConnections.length > 0 && (
              <div className="space-y-2 mb-3">
                {existingConnections.map((conn) => {
                  const peerName = conn.source_device === device.id ? conn.target_device_name : conn.source_device_name;
                  const peerType = conn.source_device === device.id ? conn.target_device_type : conn.source_device_type;
                  return (
                    <div key={conn.id} className="flex items-center justify-between py-2.5 px-3 rounded-lg" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)' }}>
                      <div className="flex items-center gap-3 text-sm">
                        <div className="w-7 h-7 rounded flex items-center justify-center text-[10px] font-bold" style={{ background: 'rgba(59,130,246,0.15)', color: '#3b82f6' }}>
                          {peerType?.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <span className="text-white font-medium">{peerName}</span>
                          {conn.port_interface && (
                            <span className="text-[var(--text-muted)] text-xs ml-2 font-mono">{conn.port_interface}</span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteConnection(conn.id)}
                        className="p-1.5 rounded text-[var(--text-muted)] hover:text-red-400 hover:bg-[var(--bg-card)] transition-colors"
                      >
                        <HiOutlineTrash className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="space-y-3">
              {pendingConnections.map((conn, idx) => (
                <div key={idx} className="grid grid-cols-[1fr_140px_36px] gap-2 items-end">
                  <div>
                    {idx === 0 && (
                      <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                        Connected Device <span className="text-red-400">*</span>
                      </label>
                    )}
                    <select
                      value={conn.deviceId}
                      onChange={(e) => handlePendingChange(idx, 'deviceId', Number(e.target.value))}
                      className="input-dark w-full"
                    >
                      <option value={0}>-- Select Device --</option>
                      {(device ? availableForPending : availableDevices).map((d) => (
                        <option key={d.id} value={d.id}>{d.name} ({d.ip_address})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    {idx === 0 && (
                      <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                        Port <span className="text-red-400">*</span>
                        <span className="text-[var(--text-muted)] text-xs font-normal ml-1">(e.g. Gi0/1)</span>
                      </label>
                    )}
                    <input
                      type="text"
                      value={conn.port}
                      onChange={(e) => handlePendingChange(idx, 'port', e.target.value)}
                      className={`input-dark w-full ${errors[`pending_port_${idx}`] ? 'border-red-500' : ''}`}
                      placeholder="e.g. Gi0/1"
                    />
                    {errors[`pending_port_${idx}`] && (
                      <p className="text-xs text-red-400 mt-1">{errors[`pending_port_${idx}`]}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1" style={{ paddingBottom: idx === 0 ? 0 : 0 }}>
                    {device && conn.deviceId && conn.port.trim() ? (
                      <button
                        type="button"
                        onClick={() => handleAddExistingConnection(idx)}
                        disabled={connLoading}
                        className="w-9 h-9 flex items-center justify-center rounded-lg text-[var(--accent-green)] hover:bg-[rgba(34,197,94,0.1)] transition-colors disabled:opacity-50"
                        title="Save connection"
                      >
                        <HiOutlinePlus className="w-4 h-4" />
                      </button>
                    ) : pendingConnections.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => handleRemovePendingConnection(idx)}
                        className="w-9 h-9 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-red-400 hover:bg-[rgba(239,68,68,0.1)] transition-colors"
                        title="Remove row"
                      >
                        <HiOutlineTrash className="w-4 h-4" />
                      </button>
                    ) : (
                      <div className="w-9 h-9" />
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleAddPendingConnection}
              className="mt-3 flex items-center gap-2 px-4 py-2 text-sm rounded-lg border transition-colors"
              style={{ color: 'var(--accent-blue)', borderColor: 'var(--border-color)', background: 'transparent' }}
            >
              <HiOutlinePlus className="w-4 h-4" />
              Add Connection
            </button>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2" style={{ borderTop: '1px solid var(--border-color)' }}>
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed">
              {submitting ? 'Saving...' : device ? 'Update Device' : 'Create Device'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
