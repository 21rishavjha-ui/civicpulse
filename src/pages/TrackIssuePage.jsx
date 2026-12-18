import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  Building2,
  Calendar,
  ThumbsUp,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  MessageSquareText,
  ArrowLeft,
  AlertCircle,
  User,
} from 'lucide-react';
import { STATUSES, CATEGORY_DEPARTMENT_MAP } from '../constants/civicOptions';
import { useIssues } from '../context/IssuesContext';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import CategoryBadge from '../components/CategoryBadge';
import { formatDateTime } from '../utils/formatters';

const STAGE_META = {
  Submitted: {
    icon: FileCheck2,
    activeColor: 'bg-blue-600 text-white ring-blue-100',
    doneColor: 'bg-blue-600 text-white',
    description: 'Report logged and assigned a tracking ID.',
  },
  'Under Review': {
    icon: Eye,
    activeColor: 'bg-blue-600 text-white ring-blue-100',
    doneColor: 'bg-blue-600 text-white',
    description: 'Reviewed by municipal dispatch and routed to department.',
  },
  'In Progress': {
    icon: Clock,
    activeColor: 'bg-amber-500 text-white ring-amber-100',
    doneColor: 'bg-amber-500 text-white',
    description: 'Field engineering team is actively working on resolution.',
  },
  Resolved: {
    icon: CheckCircle2,
    activeColor: 'bg-emerald-600 text-white ring-emerald-100',
    doneColor: 'bg-emerald-600 text-white',
    description: 'Issue resolved and verified by municipal supervisor.',
  },
};

export default function TrackIssuePage() {
  const { trackingId } = useParams();
  const navigate = useNavigate();
  const { issues, fetchIssueByTrackingId, toggleUpvote } = useIssues();
  const { user } = useAuth();

  const [lookupInput, setLookupInput] = useState(trackingId || '');
  const [queriedIssue, setQueriedIssue] = useState(null);
  const [searching, setSearching] = useState(true);

  const normalizedId = decodeURIComponent(trackingId || '').trim().toUpperCase();
  const liveIssue = issues.find(
    (item) => item.trackingId?.toUpperCase() === normalizedId
  );

  useEffect(() => {
    setLookupInput(normalizedId);
    let active = true;

    const load = async () => {
      if (liveIssue) {
        setQueriedIssue(liveIssue);
        setSearching(false);
        return;
      }
      setSearching(true);
      try {
        const result = await fetchIssueByTrackingId(normalizedId);
        if (active) setQueriedIssue(result);
      } catch (err) {
        console.error('Failed to look up trackingId:', err);
        if (active) setQueriedIssue(null);
      } finally {
        if (active) setSearching(false);
      }
    };

    if (normalizedId) {
      load();
    } else {
      setSearching(false);
      setQueriedIssue(null);
    }

    return () => {
      active = false;
    };
  }, [normalizedId, liveIssue, fetchIssueByTrackingId]);

  const issue = liveIssue || queriedIssue;

  const handleLookup = (e) => {
    e.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    if (!cleaned) return;
    navigate(`/track/${encodeURIComponent(cleaned)}`);
  };

  const handleUpvote = async () => {
    if (!issue) return;
    if (!user) {
      navigate('/login', { state: { from: `/track/${issue.trackingId}` } });
      return;
    }
    await toggleUpvote(issue);
  };

  const currentStageIndex = issue ? STATUSES.indexOf(issue.status) : -1;
  const hasUpvoted =
    Boolean(user) &&
    Boolean(issue) &&
    Array.isArray(issue.upvotedBy) &&
    issue.upvotedBy.includes(user.uid);

  const department = issue
    ? CATEGORY_DEPARTMENT_MAP[issue.category] || 'Municipal Operations'
    : '';

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Top Bar + Quick ID Search */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <Link
          to="/feed"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Public Feed
        </Link>

        <form onSubmit={handleLookup} className="flex w-full gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Enter Tracking ID..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
          >
            Track
          </button>
        </form>
      </div>

      {searching ? (
        <div className="mt-8 rounded-2xl border border-slate-200/80 bg-white p-12 text-center text-sm text-slate-500">
          Looking up tracking ID &ldquo;{normalizedId}&rdquo;...
        </div>
      ) : !issue ? (
        <div className="mt-8 rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm sm:p-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-xl font-bold text-slate-900">
            Tracking ID &ldquo;{normalizedId}&rdquo; Not Found
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Double-check the tracking ID or browse active reports in the Public
            Feed.
          </p>
          {issues.length > 0 && (
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {issues.slice(0, 4).map((sample) => (
                <Link
                  key={sample.id}
                  to={`/track/${sample.trackingId}`}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-xs font-semibold text-slate-700 hover:border-blue-500 hover:text-blue-600"
                >
                  {sample.trackingId}
                </Link>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {/* Issue Summary Header Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-lg bg-slate-900 px-3 py-1 font-mono text-xs font-semibold text-white">
                  {issue.trackingId}
                </span>
                <CategoryBadge category={issue.category} />
                <StatusBadge status={issue.status} size="md" />
              </div>

              <button
                type="button"
                onClick={handleUpvote}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  hasUpvoted
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <ThumbsUp
                  className={`h-3.5 w-3.5 ${
                    hasUpvoted ? 'fill-blue-600 text-blue-600' : ''
                  }`}
                />
                <span>I face this too</span>
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-800 tabular-nums">
                  {issue.upvotes ?? 0}
                </span>
              </button>
            </div>

            <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {issue.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {issue.description}
            </p>

            {issue.imageData && (
              <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
                <img
                  src={issue.imageData}
                  alt={issue.title}
                  className="max-h-72 w-full object-cover"
                />
              </div>
            )}

            <div className="mt-6 grid gap-3 border-t border-slate-100 pt-5 text-xs text-slate-600 sm:grid-cols-4">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                <span>
                  <strong className="text-slate-800">Location:</strong>{' '}
                  {issue.location?.address || 'Not provided'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 shrink-0 text-slate-400" />
                <span>
                  <strong className="text-slate-800">Department:</strong>{' '}
                  {department}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 shrink-0 text-slate-400" />
                <span>
                  <strong className="text-slate-800">Reported by:</strong>{' '}
                  {issue.reporterName || 'Citizen'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                <span>
                  <strong className="text-slate-800">Logged:</strong>{' '}
                  {formatDateTime(issue.createdAt)}
                </span>
              </div>
            </div>
          </div>

          {/* Vertical Status Timeline + Official Municipal Remarks */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Vertical Timeline */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Resolution Timeline
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Submitted → Under Review → In Progress → Resolved
                </p>

                <ol className="mt-6 space-y-0">
                  {STATUSES.map((stage, index) => {
                    const isCompleted = index < currentStageIndex;
                    const isCurrent = index === currentStageIndex;
                    const isPending = index > currentStageIndex;
                    const meta = STAGE_META[stage];
                    const Icon = meta.icon;

                    return (
                      <li key={stage} className="relative flex gap-4 pb-7 last:pb-0">
                        {index < STATUSES.length - 1 && (
                          <span
                            aria-hidden="true"
                            className={`absolute left-4.5 top-9 h-[calc(100%-2.25rem)] w-0.5 ${
                              isCompleted ? 'bg-slate-900' : 'bg-slate-200'
                            }`}
                          />
                        )}

                        <div
                          className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all ${
                            isCurrent
                              ? `${meta.activeColor} ring-4`
                              : isCompleted
                              ? meta.doneColor
                              : 'border border-slate-200 bg-slate-50 text-slate-400'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>

                        <div className="min-w-0 flex-1 pt-0.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={`text-sm font-bold ${
                                isPending ? 'text-slate-400' : 'text-slate-900'
                              }`}
                            >
                              {stage}
                            </span>
                            {isCurrent && (
                              <span className="text-xs font-medium text-slate-500">
                                {formatDateTime(issue.updatedAt)}
                              </span>
                            )}
                          </div>

                          <p
                            className={`mt-1 text-xs leading-relaxed ${
                              isPending ? 'text-slate-400' : 'text-slate-600'
                            }`}
                          >
                            {meta.description}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>

            {/* Official Municipal Remarks */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                <div className="flex items-center gap-2">
                  <MessageSquareText className="h-5 w-5 text-blue-600" />
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Official Municipal Remarks
                  </h2>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  Direct updates from {department}
                </p>

                {!issue.adminNote ? (
                  <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
                    <p className="text-sm font-medium text-slate-700">
                      No official remarks posted yet
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Department engineers will post inspection notes here once
                      triage begins.
                    </p>
                  </div>
                ) : (
                  <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">
                        {department}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {formatDateTime(issue.updatedAt)}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-700">
                      {issue.adminNote}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
