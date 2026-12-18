import React from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
} from 'lucide-react';

const STATUS_STYLES = {
  Resolved: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
    icon: CheckCircle2,
  },
  'In Progress': {
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
    icon: Clock,
  },
  'Under Review': {
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    dot: 'bg-blue-600',
    icon: Eye,
  },
  Submitted: {
    badge: 'bg-blue-50/80 text-blue-600 border-blue-200',
    dot: 'bg-blue-500',
    icon: FileCheck2,
  },
};

export default function StatusBadge({ status, size = 'sm' }) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.Submitted;
  const sizeClasses =
    size === 'md'
      ? 'px-3 py-1 text-xs font-semibold gap-1.5'
      : 'px-2.5 py-0.5 text-xs font-medium gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full border ${config.badge} ${sizeClasses} whitespace-nowrap`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {status}
    </span>
  );
}
