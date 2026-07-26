'use client';

import { useEffect, useState } from 'react';
import { HiOutlineWifi, HiOutlineArrowPath } from 'react-icons/hi2';
import { wirelessApi } from '@/api';
import type { AccessPoint, SSID } from '@/types';

export default function WirelessPage() {
  const [aps, setAps] = useState<AccessPoint[]>([]);
  const [ssids, setSsids] = useState<SSID[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = () => {
    setLoading(true);
    Promise.all([wirelessApi.accessPoints.list(), wirelessApi.ssids.list()]).then(([apRes, ssidRes]) => {
      setAps(apRes.data.results || apRes.data);
      setSsids(ssidRes.data.results || ssidRes.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Wireless Management</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">Manage wireless controllers and access points</p>
        </div>
        <button onClick={fetchData} className="btn-secondary"><HiOutlineArrowPath className="w-4 h-4" /> Refresh</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Access Points</h2>
          {loading ? (
            <p className="text-[var(--text-muted)] text-sm">Loading...</p>
          ) : aps.length === 0 ? (
            <div className="text-center py-12 text-[var(--text-muted)]">
              <HiOutlineWifi className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No access points configured</p>
            </div>
          ) : (
            <div className="space-y-2">
              {aps.map((ap) => (
                <div key={ap.id} className="flex items-center justify-between p-3 card card-hover">
                  <div>
                    <div className="font-medium text-white">{ap.name}</div>
                    <div className="text-xs text-[var(--text-muted)]">{ap.ip_address}</div>
                  </div>
                  <span className={`w-2.5 h-2.5 rounded-full ${ap.is_online ? 'bg-green-500' : 'bg-red-500'}`} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">SSIDs</h2>
          {loading ? (
            <p className="text-[var(--text-muted)] text-sm">Loading...</p>
          ) : ssids.length === 0 ? (
            <div className="text-center py-12 text-[var(--text-muted)]">
              <p>No SSIDs configured</p>
            </div>
          ) : (
            <div className="space-y-2">
              {ssids.map((ssid) => (
                <div key={ssid.id} className="flex items-center justify-between p-3 card card-hover">
                  <div>
                    <div className="font-medium text-white">{ssid.name}</div>
                    <div className="text-xs text-[var(--text-muted)]">{ssid.auth_type}</div>
                  </div>
                  <span className={`badge ${ssid.is_active ? 'badge-green' : 'badge-gray'}`}>
                    {ssid.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
