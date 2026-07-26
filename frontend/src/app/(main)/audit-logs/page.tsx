'use client';

import { useEffect, useState } from 'react';
import { HiOutlineArrowPath, HiOutlineMagnifyingGlass } from 'react-icons/hi2';
import { eventsApi } from '@/api';
import type { Event } from '@/types';

const severityColors: Record<string, string> = {
  critical: 'badge-red',
  error: 'badge-red',
  warning: 'badge-yellow',
  info: 'badge-blue',
};

const statusColors: Record<string, string> = {
  open: 'badge-yellow',
  acknowledged: 'badge-blue',
  resolved: 'badge-green',
  closed: 'badge-gray',
};

export default function AuditLogsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const fetchEvents = () => {
    setLoading(true);
    eventsApi.list().then((res) => {
      setEvents(res.data.results || (Array.isArray(res.data) ? res.data : []));
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchEvents(); }, []);

  const filtered = events.filter((e) => {
    const matchSearch = e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.message.toLowerCase().includes(search.toLowerCase()) ||
      (e.source && e.source.toLowerCase().includes(search.toLowerCase()));
    const matchSeverity = severityFilter === 'all' || e.severity === severityFilter;
    const matchStatus = statusFilter === 'all' || e.status === statusFilter;
    return matchSearch && matchSeverity && matchStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Audit Logs</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">Track system changes and user actions</p>
        </div>
        <button onClick={fetchEvents} className="btn-secondary">
          <HiOutlineArrowPath className="w-4 h-4" /> Refresh
        </button>
      </div>

      <div className="table-container">
        <div className="p-4 flex items-center gap-3 flex-wrap" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <span className="text-sm font-semibold text-white">Events</span>
          <div className="relative">
            <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input type="text" placeholder="Search logs..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-dark text-sm pl-9" />
          </div>
          <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)} className="input-dark text-sm">
            <option value="all">All Severity</option>
            <option value="critical">Critical</option>
            <option value="error">Error</option>
            <option value="warning">Warning</option>
            <option value="info">Info</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-dark text-sm">
            <option value="all">All Status</option>
            <option value="open">Open</option>
            <option value="acknowledged">Acknowledged</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-[var(--text-muted)] uppercase table-header">
                <th className="px-4 py-3 font-medium">Event</th>
                <th className="px-4 py-3 font-medium">Severity</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Device</th>
                <th className="px-4 py-3 font-medium">Source</th>
                <th className="px-4 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-[var(--text-muted)]">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-[var(--text-muted)]">No audit logs found.</td></tr>
              ) : (
                filtered.map((evt) => (
                  <tr key={evt.id} className="table-row">
                    <td className="px-4 py-3">
                      <div className="text-white font-medium">{evt.title}</div>
                      <div className="text-xs text-[var(--text-muted)] max-w-xs truncate">{evt.message}</div>
                    </td>
                    <td className="px-4 py-3"><span className={`badge ${severityColors[evt.severity] || 'badge-gray'}`}>{evt.severity}</span></td>
                    <td className="px-4 py-3"><span className={`badge ${statusColors[evt.status] || 'badge-gray'}`}>{evt.status}</span></td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{evt.device_name || '-'}</td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">{evt.source || '-'}</td>
                    <td className="px-4 py-3 text-[var(--text-muted)] text-xs">{new Date(evt.created_at).toLocaleString()}</td>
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
