import React from 'react';
import {
  Construction,
  Trash2,
  Lightbulb,
  Waves,
  Droplets,
} from 'lucide-react';

const CATEGORY_CONFIG = {
  'Roads/Potholes': {
    icon: Construction,
    style: 'bg-slate-100 text-slate-700 border-slate-200/80',
  },
  Garbage: {
    icon: Trash2,
    style: 'bg-slate-100 text-slate-700 border-slate-200/80',
  },
  Streetlights: {
    icon: Lightbulb,
    style: 'bg-slate-100 text-slate-700 border-slate-200/80',
  },
  Drainage: {
    icon: Waves,
    style: 'bg-slate-100 text-slate-700 border-slate-200/80',
  },
  'Water Supply': {
    icon: Droplets,
    style: 'bg-slate-100 text-slate-700 border-slate-200/80',
  },
};

export function getCategoryIcon(category) {
  return CATEGORY_CONFIG[category]?.icon || Construction;
}

export default function CategoryBadge({ category }) {
  const config = CATEGORY_CONFIG[category] || CATEGORY_CONFIG['Roads/Potholes'];
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${config.style}`}
    >
      <Icon className="h-3.5 w-3.5 text-slate-500" />
      {category}
    </span>
  );
}
