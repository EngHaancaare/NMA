'use client';

const STATUS_CONFIG: Record<string, { label: string; dot: string; bg: string; color: string }> = {
  active:    { label: 'Active',    dot: 'bg-emerald-400', bg: 'rgba(52,211,153,0.12)', color: '#4ade80' },
  online:    { label: 'Online',    dot: 'bg-emerald-400', bg: 'rgba(52,211,153,0.12)', color: '#4ade80' },
  inactive:  { label: 'Inactive',  dot: 'bg-red-400',     bg: 'rgba(248,113,113,0.12)', color: '#f87171' },
  offline:   { label: 'Offline',   dot: 'bg-red-400',     bg: 'rgba(248,113,113,0.12)', color: '#f87171' },
  maintenance: { label: 'Maintenance', dot: 'bg-amber-400', bg: 'rgba(251,191,36,0.12)', color: '#fbbf24' },
  warning:   { label: 'Warning',   dot: 'bg-amber-400',   bg: 'rgba(251,191,36,0.12)', color: '#fbbf24' },
  decommissioned: { label: 'Decommissioned', dot: 'bg-gray-400', bg: 'rgba(156,163,175,0.12)', color: '#9ca3af' },
  unknown:   { label: 'Unknown',   dot: 'bg-gray-400',     bg: 'rgba(156,163,175,0.12)', color: '#9ca3af' },
};

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const s = STATUS_CONFIG[status] || STATUS_CONFIG.unknown;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'}`}
      style={{ background: s.bg, color: s.color }}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

const SEVERITY_CONFIG: Record<string, { label: string; dot: string; bg: string; color: string }> = {
  critical: { label: 'Critical', dot: 'bg-red-400',     bg: 'rgba(248,113,113,0.12)', color: '#f87171' },
  error:    { label: 'Error',    dot: 'bg-red-400',     bg: 'rgba(248,113,113,0.12)', color: '#f87171' },
  warning:  { label: 'Warning',  dot: 'bg-amber-400',   bg: 'rgba(251,191,36,0.12)', color: '#fbbf24' },
  info:     { label: 'Info',     dot: 'bg-blue-400',    bg: 'rgba(96,165,250,0.12)',  color: '#60a5fa' },
};

interface SeverityBadgeProps {
  severity: string;
  size?: 'sm' | 'md';
}

export function SeverityBadge({ severity, size = 'sm' }: SeverityBadgeProps) {
  const s = SEVERITY_CONFIG[severity] || SEVERITY_CONFIG.info;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'}`}
      style={{ background: s.bg, color: s.color }}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}
