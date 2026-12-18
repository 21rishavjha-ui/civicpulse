import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const ACCENT_THEMES = {
  navy: {
    pill: 'bg-slate-100 text-slate-700',
    stroke: '#1e293b',
    fillStart: 'rgba(30, 41, 59, 0.14)',
    fillEnd: 'rgba(30, 41, 59, 0.0)',
  },
  emerald: {
    pill: 'bg-emerald-50 text-emerald-700',
    stroke: '#10b981',
    fillStart: 'rgba(16, 185, 129, 0.16)',
    fillEnd: 'rgba(16, 185, 129, 0.0)',
  },
  amber: {
    pill: 'bg-amber-50 text-amber-700',
    stroke: '#f59e0b',
    fillStart: 'rgba(245, 158, 11, 0.16)',
    fillEnd: 'rgba(245, 158, 11, 0.0)',
  },
  blue: {
    pill: 'bg-blue-50 text-blue-700',
    stroke: '#2563eb',
    fillStart: 'rgba(37, 99, 235, 0.14)',
    fillEnd: 'rgba(37, 99, 235, 0.0)',
  },
};

export default function KpiCard({
  label,
  value,
  subtext,
  trend,
  trendDirection = 'up',
  accent = 'navy',
  icon: Icon,
}) {
  const theme = ACCENT_THEMES[accent] || ACCENT_THEMES.navy;
  const gradId = `spark-${label.toLowerCase().replace(/[^a-z0-9]/g, '')}`;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:border-slate-300/80 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {Icon && (
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Icon className="h-4 w-4" />
            </div>
          )}
          <span className="text-sm font-medium text-slate-600">{label}</span>
        </div>

        {trend && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${theme.pill}`}
          >
            {trendDirection === 'down' ? (
              <ArrowDownRight className="h-3.5 w-3.5" />
            ) : (
              <ArrowUpRight className="h-3.5 w-3.5" />
            )}
            {trend}
          </span>
        )}
      </div>

      <div className="mt-5 flex items-end justify-between">
        <div>
          <div className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 tabular-nums">
            {value}
          </div>
          {subtext && (
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500">{subtext}</p>
          )}
        </div>
      </div>

      {/* Subtle sparkline curve inspired by admin KPI reference */}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 44"
        className="pointer-events-none absolute right-0 bottom-0 h-12 w-28 opacity-80"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.fillStart} />
            <stop offset="100%" stopColor={theme.fillEnd} />
          </linearGradient>
        </defs>
        <path
          d="M0 38 C 28 36, 44 34, 62 24 C 82 12, 98 8, 120 6 L 120 44 L 0 44 Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M0 38 C 28 36, 44 34, 62 24 C 82 12, 98 8, 120 6"
          fill="none"
          stroke={theme.stroke}
          strokeWidth="1.5"
          strokeOpacity="0.45"
        />
      </svg>
    </div>
  );
}
