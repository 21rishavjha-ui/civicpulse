import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  PlusCircle,
  FileText,
  Clock,
  CheckCircle2,
  Eye,
  MapPin,
  ThumbsUp,
  Send,
  Wrench,
} from 'lucide-react';
import { useIssues } from '../context/IssuesContext';
import KpiCard from '../components/KpiCard';
import StatusBadge from '../components/StatusBadge';
import CategoryBadge from '../components/CategoryBadge';
import { formatRelativeTime } from '../utils/formatters';

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Submit Grievance',
    desc: 'Log location, category, and optional photo in under 60 seconds.',
    icon: Send,
  },
  {
    num: '02',
    title: 'Triage & Review',
    desc: 'Assigned automatically to the responsible municipal department.',
    icon: Eye,
  },
  {
    num: '03',
    title: 'Field Dispatch',
    desc: 'Crews are scheduled and live progress remarks are posted.',
    icon: Wrench,
  },
  {
    num: '04',
    title: 'Verified Resolution',
    desc: 'Citizen-visible closure with timestamped official notes.',
    icon: CheckCircle2,
  },
];

export default function LandingPage() {
  const { issues, stats, loading } = useIssues();
  const [trackingQuery, setTrackingQuery] = useState('');
  const navigate = useNavigate();

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    const cleaned = trackingQuery.trim().toUpperCase();
    if (!cleaned) return;
    navigate(`/track/${encodeURIComponent(cleaned)}`);
  };

  const recentIssues = issues.slice(0, 4);

  return (
    <div className="pb-16">
      {/* Deep Navy / Slate Hero Section */}
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(37,99,235,0.22),_transparent_55%)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-800/70 px-3.5 py-1 text-xs font-medium tracking-wide text-blue-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                // CivicPulse Public Grievance Portal
              </div>

              <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
                Report Civic Issues.{' '}
                <span className="text-blue-400">Track Every Step</span> to
                Resolution.
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                A transparent municipal portal for citizens to report potholes,
                streetlights, sanitation, drainage, and water supply issues with
                real-time status timelines.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/report"
                  className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:bg-blue-500 active:scale-[0.98]"
                >
                  <PlusCircle className="h-4 w-4" />
                  Report an Issue
                </Link>
                <Link
                  to="/feed"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/60 px-6 py-3.5 text-sm font-semibold text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800 hover:text-white"
                >
                  Browse Public Feed
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Track by ID Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-700/80 bg-slate-800/70 p-6 backdrop-blur-sm shadow-xl">
                <h2 className="font-display text-lg font-bold text-white">
                  Track Your Grievance
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  Enter your tracking ID to view live municipal progress and
                  official remarks.
                </p>

                <form onSubmit={handleTrackSubmit} className="mt-5">
                  <label htmlFor="hero-track-input" className="sr-only">
                    Tracking ID
                  </label>
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="hero-track-input"
                        type="text"
                        value={trackingQuery}
                        onChange={(e) => setTrackingQuery(e.target.value)}
                        placeholder="e.g., CIV-2026-101"
                        className="w-full rounded-xl border border-slate-600 bg-slate-900/90 py-3 pl-10 pr-4 text-sm text-white placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                      />
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 cursor-pointer"
                    >
                      Track
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </form>

                {recentIssues.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span>Recent IDs:</span>
                    {recentIssues.slice(0, 3).map((item) => (
                      <Link
                        key={item.id}
                        to={`/track/${item.trackingId}`}
                        className="rounded-lg border border-slate-700 bg-slate-900/60 px-2.5 py-1 font-mono text-[11px] text-slate-300 transition-colors hover:border-blue-500 hover:text-white"
                      >
                        {item.trackingId}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Live Summary KPI Cards */}
      <section className="mx-auto -mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            label="Total Reports"
            value={loading ? '—' : stats.total}
            subtext="Active civic grievances logged"
            trend="Live"
            accent="navy"
            icon={FileText}
          />
          <KpiCard
            label="Submitted & Review"
            value={loading ? '—' : stats.pendingReview}
            subtext="Queued for department triage"
            trend="Triage"
            accent="blue"
            icon={Eye}
          />
          <KpiCard
            label="In Progress"
            value={loading ? '—' : stats.inProgress}
            subtext="Field crews currently assigned"
            trend="Active"
            accent="amber"
            icon={Clock}
          />
          <KpiCard
            label="Resolved"
            value={loading ? '—' : stats.resolved}
            subtext={`${stats.resolutionRate}% overall resolution rate`}
            trend={`${stats.resolutionRate}%`}
            accent="emerald"
            icon={CheckCircle2}
          />
        </div>
      </section>

      {/* Recent Issues Status Tracker + How It Works */}
      <section className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Status Tracker Card */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Live Issue Tracker
                  </h2>
                  <p className="text-xs text-slate-500">
                    Most recent citizen reports synced from Cloud Firestore
                  </p>
                </div>
                <Link
                  to="/feed"
                  className="rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
                >
                  See All
                </Link>
              </div>

              {loading ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  Loading live civic reports...
                </div>
              ) : recentIssues.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-sm font-semibold text-slate-900">
                    No issues reported yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Be the first to report a civic issue in your neighborhood.
                  </p>
                  <Link
                    to="/report"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    Report an Issue
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentIssues.map((issue) => (
                    <Link
                      key={issue.id}
                      to={`/track/${issue.trackingId}`}
                      className="flex flex-col justify-between gap-3 px-6 py-4 transition-colors hover:bg-slate-50/80 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-slate-500">
                            {issue.trackingId}
                          </span>
                          <CategoryBadge category={issue.category} />
                        </div>
                        <p className="mt-1.5 truncate text-sm font-semibold text-slate-900">
                          {issue.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-slate-400" />
                            {issue.location?.address || 'Address not provided'}
                          </span>
                          <span>• {formatRelativeTime(issue.createdAt)}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-start sm:self-center">
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                          <ThumbsUp className="h-3.5 w-3.5" />
                          {issue.upvotes ?? 0}
                        </span>
                        <StatusBadge status={issue.status} />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 4-Step Resolution Process */}
          <div className="lg:col-span-5">
            <div className="h-full rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                // Resolution Workflow
              </p>
              <h2 className="mt-1 font-display text-lg font-bold text-slate-900">
                From Report to Verified Fix
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Every grievance receives a unique tracking ID and moves through
                four transparent stages.
              </p>

              <div className="mt-6 space-y-5">
                {PROCESS_STEPS.map((step) => {
                  const Icon = step.icon;
                  return (
                    <div key={step.num} className="flex items-start gap-4">
                      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                        <Icon className="h-4 w-4 text-blue-400" />
                        <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white ring-2 ring-white">
                          {step.num}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                          {step.title}
                        </h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
