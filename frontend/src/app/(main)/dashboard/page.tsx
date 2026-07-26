'use client';

import { useEffect, useState } from 'react';
import {
  HiOutlineServer,
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineMap,
  HiOutlineArrowRight,
} from 'react-icons/hi2';
import { devicesApi, locationsApi, eventsApi } from '@/api';
import { useRouter } from 'next/navigation';
import type { Event, Location } from '@/types';
import StatCard from '@/components/ui/StatCard';
import { SeverityBadge } from '@/components/ui/Badges';

interface DashboardStats {
  totalDevices: number;
  online: number;
  activeAlerts: number;
  locations: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats>({ totalDevices: 0, online: 0, activeAlerts: 0, locations: 0 });
  const [loading, setLoading] = useState(true);
  const [recentEvents, setRecentEvents] = useState<Event[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      devicesApi.stats().catch(() => ({ data: { total: 0, active: 0 } })),
      locationsApi.list().catch(() => ({ data: [] })),
      eventsApi.summary().catch(() => ({ data: { open: 0, critical: 0 } })),
      eventsApi.list().catch(() => ({ data: { results: [] } })),
    ]).then(([devRes, locRes, evtRes, evtListRes]) => {
      const locData = locRes.data;
      const locList = locData.results || (Array.isArray(locData) ? locData : []);
      setStats({
        totalDevices: devRes.data.total || 0,
        online: devRes.data.active || 0,
        activeAlerts: evtRes.data.open || 0,
        locations: locData.count || locList.length || 0,
      });
      setRecentEvents((evtListRes.data.results || (Array.isArray(evtListRes.data) ? evtListRes.data : [])).slice(0, 5));
      setLocations(locList);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const onlinePct = stats.totalDevices > 0 ? Math.round((stats.online / stats.totalDevices) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={HiOutlineServer}
          label="Total Devices"
          value={loading ? '...' : stats.totalDevices}
          subtitle={`${stats.totalDevices} devices`}
          iconClass="stat-icon-blue"
          onClick={() => router.push('/devices')}
        />
        <StatCard
          icon={HiOutlineCheckCircle}
          label="Online"
          value={loading ? '...' : stats.online}
          delta={`${onlinePct}% of fleet`}
          deltaType="neutral"
          iconClass="stat-icon-green"
          onClick={() => router.push('/devices')}
        />
        <StatCard
          icon={HiOutlineExclamationTriangle}
          label="Active Alerts"
          value={loading ? '...' : stats.activeAlerts}
          delta={stats.activeAlerts > 0 ? `${stats.activeAlerts} open` : undefined}
          deltaType={stats.activeAlerts > 0 ? 'down' : 'neutral'}
          iconClass="stat-icon-yellow"
          onClick={() => router.push('/events')}
        />
        <StatCard
          icon={HiOutlineMap}
          label="Locations"
          value={loading ? '...' : stats.locations}
          subtitle={`${stats.locations} active sites`}
          iconClass="stat-icon-teal"
          onClick={() => router.push('/locations')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-white">Device Status</h2>
            <p className="text-sm text-[var(--text-muted)]">Fleet health distribution</p>
          </div>
          <div className="h-48 flex items-center justify-center text-[var(--text-muted)] text-sm">
            {loading ? 'Loading...' : `${stats.totalDevices} devices in fleet`}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
                <p className="text-sm text-[var(--text-muted)]">Latest events across the system</p>
              </div>
              <button onClick={() => router.push('/events')} className="flex items-center gap-1 text-sm text-[var(--text-secondary)] hover:text-white transition-colors">
                View all <HiOutlineArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-[var(--text-muted)] uppercase" style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <th className="pb-3 font-medium">Event</th>
                    <th className="pb-3 font-medium">Severity</th>
                    <th className="pb-3 font-medium">Device</th>
                    <th className="pb-3 font-medium">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={4} className="py-8 text-center text-[var(--text-muted)]">Loading...</td></tr>
                  ) : recentEvents.length === 0 ? (
                    <tr><td colSpan={4} className="py-8 text-center text-[var(--text-muted)]">No recent events</td></tr>
                  ) : (
                    recentEvents.map((evt) => (
                      <tr key={evt.id} className="table-row">
                        <td className="py-2.5 text-white font-medium">{evt.title}</td>
                        <td className="py-2.5"><SeverityBadge severity={evt.severity} /></td>
                        <td className="py-2.5 text-[var(--text-secondary)]">{evt.device_name || '-'}</td>
                        <td className="py-2.5 text-[var(--text-muted)] text-xs">{new Date(evt.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-white">Sites</h2>
                <p className="text-sm text-[var(--text-muted)]">Devices by location</p>
              </div>
              <button onClick={() => router.push('/locations')} className="flex items-center gap-1 text-sm text-[var(--text-secondary)] hover:text-white transition-colors">
                View all <HiOutlineArrowRight className="w-4 h-4" />
              </button>
            </div>
            {loading ? (
              <p className="text-sm text-[var(--text-muted)] text-center py-4">Loading...</p>
            ) : locations.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] text-center py-4">No locations configured</p>
            ) : (
              <div className="space-y-2">
                {locations.slice(0, 5).map((loc) => (
                  <div key={loc.id} className="flex items-center justify-between py-2 px-3 rounded-lg" style={{ background: 'var(--bg-input)' }}>
                    <div className="flex items-center gap-3">
                      <span className="badge badge-blue font-mono text-[10px]">{loc.code}</span>
                      <span className="text-sm text-white">{loc.name}</span>
                    </div>
                    <span className="text-xs text-[var(--text-muted)]">{loc.devices_count || 0} devices</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
