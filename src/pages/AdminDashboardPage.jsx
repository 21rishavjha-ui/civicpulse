import React, { useState, useMemo } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Search,
  FileText,
  Eye,
  Clock,
  CheckCircle2,
  SlidersHorizontal,
  X,
  ThumbsUp,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import {
  CATEGORIES,
  STATUSES,
  CATEGORY_DEPARTMENT_MAP,
} from '../constants/civicOptions';
import { useIssues } from '../context/IssuesContext';
import { useAuth } from '../context/AuthContext';
import KpiCard from '../components/KpiCard';
import StatusBadge from '../components/StatusBadge';
import CategoryBadge from '../components/CategoryBadge';
import { formatRelativeTime } from '../utils/formatters';

export default function AdminDashboardPage() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { issues, stats, updateIssueAdmin } = useIssues();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Inline modal state
  const [editingIssue, setEditingIssue] = useState(null);
  const [nextStatus, setNextStatus] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const filteredIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return issues.filter((issue) => {
      if (categoryFilter !== 'All' && issue.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== 'All' && issue.status !== statusFilter) {
        return false;
      }
      if (q) {
        const address = issue.location?.address || '';
        const dept = CATEGORY_DEPARTMENT_MAP[issue.category] || '';
        const match =
          issue.trackingId.toLowerCase().includes(q) ||
          issue.title.toLowerCase().includes(q) ||
          address.toLowerCase().includes(q) ||
          dept.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [issues, searchQuery, categoryFilter, statusFilter]);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-slate-500">
        Verifying administrator permissions...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: '/admin' }} replace />;
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-xl font-bold text-slate-900">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Your account has the <strong>citizen</strong> role. Only users with{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
              role === &quot;admin&quot;
            </code>{' '}
            in Firestore can triage issues and update official remarks.
          </p>
          <Link
            to="/feed"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Return to Public Feed
          </Link>
        </div>
      </div>
    );
  }

  const openModal = (issue) => {
    setEditingIssue(issue);
    setNextStatus(issue.status);
    setAdminNote(issue.adminNote || '');
    setSaveError('');
  };

  const closeModal = () => {
    setEditingIssue(null);
    setNextStatus('');
    setAdminNote('');
    setSaveError('');
  };

  const handleSaveUpdate = async (e) => {
    e.preventDefault();
    if (!editingIssue) return;
    setSaving(true);
    setSaveError('');
    try {
      await updateIssueAdmin(editingIssue.id, nextStatus, adminNote);
      closeModal();
    } catch (err) {
      setSaveError(err.message || 'Failed to update issue.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            // Municipal Operations
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Admin Triage Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Prioritize citizen grievances, update resolution statuses, and post
            official department remarks.
          </p>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Grievances"
          value={stats.total}
          subtext="All logged municipal reports"
          trend="Live"
          accent="navy"
          icon={FileText}
        />
        <KpiCard
          label="Submitted / Review"
          value={stats.pendingReview}
          subtext="Awaiting dispatch or review"
          trend="Queue"
          accent="blue"
          icon={Eye}
        />
        <KpiCard
          label="In Progress"
          value={stats.inProgress}
          subtext="Active field crew assignments"
          trend="Active"
          accent="amber"
          icon={Clock}
        />
        <KpiCard
          label="Resolved"
          value={stats.resolved}
          subtext={`${stats.resolutionRate}% closure rate`}
          trend={`${stats.resolutionRate}%`}
          accent="emerald"
          icon={CheckCircle2}
        />
      </div>

      {/* Triage Filters & Table Card */}
      <div className="mt-8 rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ID, title, location, or department..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              {STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">Tracking ID</th>
                <th className="px-5 py-3.5">Issue & Location</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Upvotes</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredIssues.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No grievances match your current filters.
                  </td>
                </tr>
              ) : (
                filteredIssues.map((issue) => (
                  <tr
                    key={issue.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="whitespace-nowrap px-5 py-4 align-top">
                      <Link
                        to={`/track/${issue.trackingId}`}
                        className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-slate-700 hover:text-blue-600"
                      >
                        {issue.trackingId}
                        <ExternalLink className="h-3 w-3 text-slate-400" />
                      </Link>
                      <div className="mt-1 text-[11px] text-slate-400">
                        {formatRelativeTime(issue.updatedAt)}
                      </div>
                    </td>

                    <td className="max-w-xs px-5 py-4 align-top">
                      <p className="font-semibold text-slate-900">
                        {issue.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {issue.location?.address || 'Address not provided'} •{' '}
                        {CATEGORY_DEPARTMENT_MAP[issue.category] || 'Municipal'}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 align-top">
                      <CategoryBadge category={issue.category} />
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 align-top">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 tabular-nums">
                        <ThumbsUp className="h-3.5 w-3.5 text-slate-400" />
                        {issue.upvotes ?? 0}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 align-top">
                      <StatusBadge status={issue.status} />
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-right align-top">
                      <button
                        type="button"
                        onClick={() => openModal(issue)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 cursor-pointer"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                        Update
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Triage Cards */}
        <div className="divide-y divide-slate-100 md:hidden">
          {filteredIssues.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No grievances match your current filters.
            </div>
          ) : (
            filteredIssues.map((issue) => (
              <div key={issue.id} className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <Link
                    to={`/track/${issue.trackingId}`}
                    className="font-mono text-xs font-semibold text-slate-700"
                  >
                    {issue.trackingId}
                  </Link>
                  <StatusBadge status={issue.status} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {issue.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {issue.location?.address || 'Address not provided'}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <CategoryBadge category={issue.category} />
                  <button
                    type="button"
                    onClick={() => openModal(issue)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Update
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Inline Status Update Modal */}
      {editingIssue && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="font-mono text-xs font-semibold text-blue-600">
                  {editingIssue.trackingId}
                </span>
                <h2
                  id="modal-title"
                  className="mt-1 font-display text-lg font-bold text-slate-900"
                >
                  Update Status & Add Remark
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUpdate} className="mt-5 space-y-4">
              <div className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
                <p className="font-semibold text-slate-900">
                  {editingIssue.title}
                </p>
                <p className="mt-0.5">
                  {editingIssue.location?.address || 'Address not provided'} •{' '}
                  {CATEGORY_DEPARTMENT_MAP[editingIssue.category] || 'Municipal'}
                </p>
              </div>

              {saveError && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {saveError}
                </p>
              )}

              <div>
                <label
                  htmlFor="admin-status-select"
                  className="block text-sm font-semibold text-slate-900"
                >
                  Resolution Status
                </label>
                <select
                  id="admin-status-select"
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-note-textarea"
                  className="block text-sm font-semibold text-slate-900"
                >
                  Official Admin Note
                </label>
                <textarea
                  id="admin-note-textarea"
                  rows={3}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Enter inspection findings, crew dispatch details, or resolution remarks..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
