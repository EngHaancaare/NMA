'use client';

import { useEffect, useState } from 'react';
import { HiOutlinePhone, HiOutlineArrowPath } from 'react-icons/hi2';
import { telephonyApi } from '@/api';
import type { PhoneSystem, IPPhone } from '@/types';

export default function TelephonyPage() {
  const [systems, setSystems] = useState<PhoneSystem[]>([]);
  const [phones, setPhones] = useState<IPPhone[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = () => {
    setLoading(true);
    Promise.all([telephonyApi.systems.list(), telephonyApi.phones.list()]).then(([sysRes, phoneRes]) => {
      setSystems(sysRes.data.results || sysRes.data);
      setPhones(phoneRes.data.results || phoneRes.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Telephony</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">Manage IP phone systems and extensions</p>
        </div>
        <button onClick={fetchData} className="btn-secondary"><HiOutlineArrowPath className="w-4 h-4" /> Refresh</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Phone Systems</h2>
          {loading ? (
            <p className="text-[var(--text-muted)] text-sm">Loading...</p>
          ) : systems.length === 0 ? (
            <div className="text-center py-12 text-[var(--text-muted)]">
              <HiOutlinePhone className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No phone systems configured</p>
            </div>
          ) : (
            <div className="space-y-2">
              {systems.map((sys) => (
                <div key={sys.id} className="p-3 card card-hover">
                  <div className="font-medium text-white">{sys.name}</div>
                  <div className="text-xs text-[var(--text-muted)] mt-1">
                    {sys.active_extensions}/{sys.total_extensions} extensions · {sys.phones_count} phones
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">IP Phones</h2>
          {loading ? (
            <p className="text-[var(--text-muted)] text-sm">Loading...</p>
          ) : phones.length === 0 ? (
            <div className="text-center py-12 text-[var(--text-muted)]">
              <p>No IP phones registered</p>
            </div>
          ) : (
            <div className="space-y-2">
              {phones.map((phone) => (
                <div key={phone.id} className="flex items-center justify-between p-3 card card-hover">
                  <div>
                    <div className="font-medium text-white">{phone.display_name || phone.extension}</div>
                    <div className="text-xs text-[var(--text-muted)]">Ext: {phone.extension}</div>
                  </div>
                  <span className={`badge ${phone.status === 'registered' ? 'badge-green' : 'badge-gray'}`}>{phone.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
