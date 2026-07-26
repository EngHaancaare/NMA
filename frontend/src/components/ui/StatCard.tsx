'use client';

import { HiOutlineArrowUpRight, HiOutlineArrowDownRight } from 'react-icons/hi2';

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: string | number;
  subtitle?: string;
  delta?: string;
  deltaType?: 'up' | 'down' | 'neutral';
  iconClass?: string;
  onClick?: () => void;
}

export default function StatCard({ icon: Icon, label, value, subtitle, delta, deltaType, iconClass = 'stat-icon-blue', onClick }: StatCardProps) {
  const isClickable = !!onClick;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      className="stat-card"
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      style={{
        cursor: isClickable ? 'pointer' : undefined,
        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
      }}
      onMouseEnter={(e) => {
        if (!isClickable) return;
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.25)';
      }}
      onMouseLeave={(e) => {
        if (!isClickable) return;
        e.currentTarget.style.transform = '';
        e.currentTarget.style.boxShadow = '';
      }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-[var(--text-secondary)]">{label}</p>
          <p className="text-3xl font-bold text-white mt-1">{value}</p>
          {delta && (
            <div className={`mt-1.5 inline-flex items-center gap-1 text-xs font-medium ${
              deltaType === 'up' ? 'text-emerald-400' : deltaType === 'down' ? 'text-red-400' : 'text-[var(--text-muted)]'
            }`}>
              {deltaType === 'up' && <HiOutlineArrowUpRight className="w-3.5 h-3.5" />}
              {deltaType === 'down' && <HiOutlineArrowDownRight className="w-3.5 h-3.5" />}
              {delta}
            </div>
          )}
          {subtitle && !delta && <p className="text-xs text-[var(--text-muted)] mt-1">{subtitle}</p>}
        </div>
        <div className={`stat-icon ${iconClass}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
