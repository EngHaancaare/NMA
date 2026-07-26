'use client';

import { useState, useEffect } from 'react';
import { HiOutlineXMark, HiOutlineEye, HiOutlineEyeSlash } from 'react-icons/hi2';
import type { IPsecVPN } from '@/types';

interface IPsecVPNFormProps {
  vpn?: IPsecVPN | null;
  onSubmit: (data: Record<string, unknown>) => Promise<boolean>;
  onClose: () => void;
}

export default function IPsecVPNForm({ vpn, onSubmit, onClose }: IPsecVPNFormProps) {
  const [connectionName, setConnectionName] = useState(vpn?.connection_name || '');
  const [description, setDescription] = useState(vpn?.description || '');
  const [remoteGateway, setRemoteGateway] = useState(vpn?.remote_gateway || '');
  const [localSubnet, setLocalSubnet] = useState(vpn?.local_subnet || '');
  const [preSharedKey, setPreSharedKey] = useState('');
  const [username, setUsername] = useState(vpn?.username || '');
  const [password, setPassword] = useState('');
  const [showPsk, setShowPsk] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState(vpn?.status || 'active');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (vpn) {
      setConnectionName(vpn.connection_name);
      setDescription(vpn.description || '');
      setRemoteGateway(vpn.remote_gateway);
      setLocalSubnet(vpn.local_subnet || '');
      setUsername(vpn.username || '');
      setStatus(vpn.status);
    }
  }, [vpn]);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!connectionName.trim()) e.connection_name = 'Connection name is required';
    if (!remoteGateway.trim()) e.remote_gateway = 'Remote gateway is required';
    if (remoteGateway.trim()) {
      const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
      if (!ipRegex.test(remoteGateway)) e.remote_gateway = 'Invalid IP address';
    }
    if (!vpn && !preSharedKey.trim()) e.pre_shared_key = 'Pre-shared key is required';
    if (localSubnet.trim() && !/^(\d{1,3}\.){3}\d{1,3}(\/\d{1,2})?$/.test(localSubnet)) {
      e.local_subnet = 'Invalid subnet (e.g. 10.1.1.0/24)';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);

    const data: Record<string, unknown> = {
      connection_name: connectionName.trim(),
      description: description.trim(),
      remote_gateway: remoteGateway.trim(),
      local_subnet: localSubnet.trim(),
      username: username.trim(),
      status,
      is_active: status === 'active',
    };
    if (preSharedKey.trim()) data.pre_shared_key = preSharedKey;
    if (password.trim()) data.password = password;

    const success = await onSubmit(data);
    setSubmitting(false);
    if (success) onClose();
  };

  const inputClass = (field: string) =>
    `input-dark w-full ${errors[field] ? 'border-red-500 focus:border-red-500' : ''}`;

  const sectionStyle = { borderBottom: '1px solid var(--border-color)' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
      <div className="card w-full max-w-2xl max-h-[90vh] overflow-y-auto" style={{ background: 'var(--bg-card)' }}>
        <div className="flex items-center justify-between p-5" style={sectionStyle}>
          <div>
            <h2 className="text-lg font-semibold text-white">{vpn ? 'Edit IPsec VPN' : 'Add IPsec VPN'}</h2>
            <p className="text-sm text-[var(--text-muted)] mt-0.5">
              {vpn ? 'Update IPsec VPN configuration' : 'Configure a new IPsec VPN tunnel'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-[var(--text-muted)] hover:text-white hover:bg-[var(--bg-input)] transition-colors">
            <HiOutlineXMark className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Section 1: Basic Information */}
          <div className="p-5 space-y-4" style={sectionStyle}>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-[var(--accent-blue)] bg-opacity-15 flex items-center justify-center text-[10px] font-bold" style={{ color: 'var(--accent-blue)' }}>1</span>
              Basic Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                  Connection Name <span className="text-red-400">*</span>
                </label>
                <input type="text" value={connectionName} onChange={(e) => setConnectionName(e.target.value)} className={inputClass('connection_name')} placeholder="e.g. HQ-IPSEC-VPN" />
                {errors.connection_name && <p className="text-xs text-red-400 mt-1">{errors.connection_name}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-dark w-full">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="degraded">Degraded</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="input-dark w-full" rows={2} placeholder="e.g. Branch office VPN tunnel" />
            </div>
          </div>

          {/* Section 2: Gateway Configuration */}
          <div className="p-5 space-y-4" style={sectionStyle}>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-[var(--accent-green)] bg-opacity-15 flex items-center justify-center text-[10px] font-bold" style={{ color: 'var(--accent-green)' }}>2</span>
              Gateway Configuration
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                  Remote Gateway <span className="text-red-400">*</span>
                </label>
                <input type="text" value={remoteGateway} onChange={(e) => setRemoteGateway(e.target.value)} className={inputClass('remote_gateway')} placeholder="e.g. 203.0.113.10" />
                {errors.remote_gateway && <p className="text-xs text-red-400 mt-1">{errors.remote_gateway}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Local Subnet</label>
                <input type="text" value={localSubnet} onChange={(e) => setLocalSubnet(e.target.value)} className={inputClass('local_subnet')} placeholder="e.g. 10.1.1.0/24" />
                {errors.local_subnet && <p className="text-xs text-red-400 mt-1">{errors.local_subnet}</p>}
              </div>
            </div>
          </div>

          {/* Section 3: Authentication */}
          <div className="p-5 space-y-4" style={sectionStyle}>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-[var(--accent-purple)] bg-opacity-15 flex items-center justify-center text-[10px] font-bold" style={{ color: 'var(--accent-purple)' }}>3</span>
              Authentication
            </h3>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                Pre-shared Key <span className="text-red-400">*</span>
                {vpn?.pre_shared_key_set && <span className="text-xs text-[var(--text-muted)] ml-2">(already set - leave blank to keep)</span>}
              </label>
              <div className="relative">
                <input
                  type={showPsk ? 'text' : 'password'}
                  value={preSharedKey}
                  onChange={(e) => setPreSharedKey(e.target.value)}
                  className={inputClass('pre_shared_key')}
                  placeholder={vpn?.pre_shared_key_set ? '••••••••••••' : 'Enter pre-shared key'}
                />
                <button type="button" onClick={() => setShowPsk(!showPsk)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-white">
                  {showPsk ? <HiOutlineEyeSlash className="w-4 h-4" /> : <HiOutlineEye className="w-4 h-4" />}
                </button>
              </div>
              {errors.pre_shared_key && <p className="text-xs text-red-400 mt-1">{errors.pre_shared_key}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Username</label>
                <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="input-dark w-full" placeholder="e.g. vpn_user" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                  Password
                  {vpn?.password_set && <span className="text-xs text-[var(--text-muted)] ml-2">(already set - leave blank to keep)</span>}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input-dark w-full pr-10"
                    placeholder={vpn?.password_set ? '••••••••••••' : 'Enter password'}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-white">
                    {showPassword ? <HiOutlineEyeSlash className="w-4 h-4" /> : <HiOutlineEye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 p-5">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed">
              {submitting ? 'Saving...' : vpn ? 'Update IPsec VPN' : 'Add IPsec VPN'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
