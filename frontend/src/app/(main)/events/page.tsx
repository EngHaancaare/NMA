'use client';

import { useEffect, useState } from 'react';
import { HiOutlineArrowPath } from 'react-icons/hi2';
import { eventsApi } from '@/api';
import type { Event } from '@/types';

const severityColors: Record<string, string> = {
  info: 'badge-blue', warning: 'badge-yellow', error: 'badge-red', critical: 'badge-red',
};

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEvents = () => {
    setLoading(true);
    eventsApi.list().then((res) => {
      setEvents(res.data.results || res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchEvents(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Events & Alerts</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">Monitor system events and alerts</p>
        </div>
        <button onClick={fetchEvents} className="btn-secondary"><HiOutlineArrowPath className="w-4 h-4" /> Refresh</button>
      </div>

      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-[var(--text-muted)] uppercase table-header">
                <th className="px-4 py-3 font-medium">Severity</th>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Device</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Created</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-[var(--text-muted)]">Loading...</td></tr>
              ) : events.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-[var(--text-muted)]">No events.</td></tr>
              ) : (
                events.map((event) => (
                  <tr key={event.id} className="table-row">
                    <td className="px-4 py-3"><span className={`badge ${severityColors[event.severity] || 'badge-gray'}`}>{event.severity}</span></td>
                    <td className="px-4 py-3">
                      <div className="text-white font-medium">{event.title}</div>
                      <div className="text-xs text-[var(--text-muted)] mt-0.5 line-clamp-1">{event.message}</div>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{event.device_name || '-'}</td>
                    <td className="px-4 py-3"><span className="badge badge-gray capitalize">{event.status}</span></td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{new Date(event.created_at).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
