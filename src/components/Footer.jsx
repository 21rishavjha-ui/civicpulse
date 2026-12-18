import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200/80 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
            <ShieldCheck className="h-4 w-4 text-blue-400" />
          </div>
          <div>
            <p className="font-display text-sm font-bold text-slate-900">
              CivicPulse
            </p>
            <p className="text-xs text-slate-500">
              Public Grievance & Civic Issue Resolution System
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-500">
          <Link to="/feed" className="hover:text-slate-900 transition-colors">
            Public Issue Feed
          </Link>
          <Link to="/report" className="hover:text-slate-900 transition-colors">
            Report an Issue
          </Link>
          <Link
            to="/track/CIV-2026-101"
            className="hover:text-slate-900 transition-colors"
          >
            Track Status
          </Link>
          <Link to="/admin" className="hover:text-slate-900 transition-colors">
            Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
