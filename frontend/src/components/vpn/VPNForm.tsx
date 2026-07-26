'use client';

import { useState, useEffect } from 'react';
import { HiOutlineXMark } from 'react-icons/hi2';
import type { VPNServer } from '@/types';

interface VPNFormProps {
  server?: VPNServer | null;
  onSubmit: (data: Partial<VPNServer>) => Promise<boolean>;
  onClose: () => void;
}

const PROTOCOLS = [
  { value: 'ssl_vpn', label: 'SSL VPN' },
  { value: 'ipsec', label: 'IPSec' },
  { value: 'openvpn', label: 'OpenVPN' },
  { value: 'wireguard', label: 'WireGuard' },
];

export default function VPNForm({ server, onSubmit, onClose }: VPNFormProps) {
  const [name, setName] = useState(server?.name || '');
  const [ipAddress, setIpAddress] = useState(server?.ip_address || '');
  const [protocol, setProtocol] = useState(server?.protocol || 'ssl_vpn');
  const [port, setPort] = useState(server?.port || 443);
  const [maxConnections, setMaxConnections] = useState(server?.max_connections || 100);
  const [isActive, setIsActive] = useState(server?.is_active ?? true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (server) {
      setName(server.name);
      setIpAddress(server.ip_address);
      setProtocol(server.protocol);
      setPort(server.port);
      setMaxConnections(server.max_connections);
      setIsActive(server.is_active);
    }
  }, [server]);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Name is required';
    if (!ipAddress.trim()) e.ip_address = 'Server IP is required';
    if (ipAddress.trim()) {
      const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
      if (!ipRegex.test(ipAddress)) e.ip_address = 'Invalid IP address';
    }
    if (!port || port < 1 || port > 65535) e.port = 'Valid port required (1-65535)';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const data: Partial<VPNServer> = {
      name: name.trim(),
      ip_address: ipAddress.trim(),
      protocol,
      port,
      max_connections: maxConnections,
      is_active: isActive,
      current_connections: server?.current_connections || 0,
    };
    const success = await onSubmit(data);
    setSubmitting(false);
    if (success) onClose();
  };

  const inputClass = (field: string) =>
    `input-dark w-full ${errors[field] ? 'border-red-500 focus:border-red-500 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.14)]' : ''}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
      <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto" style={{ background: 'var(--bg-card)' }}>
        <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <div>
            <h2 className="text-lg font-semibold text-white">{server ? 'Edit VPN Server' : 'Add VPN Server'}</h2>
            <p className="text-sm text-[var(--text-muted)] mt-0.5">
              {server ? 'Update server configuration' : 'Configure a new VPN server'}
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
                Server Name <span className="text-red-400">*</span>
              </label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass('name')} placeholder="e.g. SSL-VPN-01" />
              {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                Server IP <span className="text-red-400">*</span>
              </label>
              <input type="text" value={ipAddress} onChange={(e) => setIpAddress(e.target.value)} className={inputClass('ip_address')} placeholder="e.g. 10.1.1.1" />
              {errors.ip_address && <p className="text-xs text-red-400 mt-1">{errors.ip_address}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Protocol</label>
              <select value={protocol} onChange={(e) => setProtocol(e.target.value)} className="input-dark w-full">
                {PROTOCOLS.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                Port <span className="text-red-400">*</span>
              </label>
              <input type="number" value={port} onChange={(e) => setPort(Number(e.target.value))} className={inputClass('port')} min={1} max={65535} />
              {errors.port && <p className="text-xs text-red-400 mt-1">{errors.port}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Max Connections</label>
              <input type="number" value={maxConnections} onChange={(e) => setMaxConnections(Number(e.target.value))} className="input-dark w-full" min={1} />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Status</label>
              <select value={isActive ? 'active' : 'inactive'} onChange={(e) => setIsActive(e.target.value === 'active')} className="input-dark w-full">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2" style={{ borderTop: '1px solid var(--border-color)' }}>
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed">
              {submitting ? 'Saving...' : server ? 'Update Server' : 'Add Server'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
