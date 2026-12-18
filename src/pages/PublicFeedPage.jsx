import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  ThumbsUp,
  Clock,
  ArrowUpRight,
  PlusCircle,
  Filter,
} from 'lucide-react';
import { CATEGORIES, STATUSES } from '../constants/civicOptions';
import { useIssues } from '../context/IssuesContext';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import CategoryBadge from '../components/CategoryBadge';
import { formatRelativeTime, formatDateTime } from '../utils/formatters';

export default function PublicFeedPage() {
  const { issues, loading, toggleUpvote } = useIssues();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [upvotingId, setUpvotingId] = useState(null);

  const filteredIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return issues
      .filter((issue) => {
        if (selectedCategory !== 'All' && issue.category !== selectedCategory) {
          return false;
        }
        if (selectedStatus !== 'All' && issue.status !== selectedStatus) {
          return false;
        }
        if (q) {
          const address = issue.location?.address || '';
          const matches =
            issue.title.toLowerCase().includes(q) ||
            address.toLowerCase().includes(q) ||
            issue.trackingId.toLowerCase().includes(q) ||
            issue.description.toLowerCase().includes(q);
          if (!matches) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'upvotes') return (b.upvotes ?? 0) - (a.upvotes ?? 0);
        return 0; // Already ordered by createdAt desc from Firestore
      });
  }, [issues, selectedCategory, selectedStatus, searchQuery, sortBy]);

  const handleUpvote = async (issue) => {
    if (!user) {
      navigate('/login', { state: { from: '/feed' } });
      return;
    }
    setUpvotingId(issue.id);
    try {
      await toggleUpvote(issue);
    } catch (err) {
      console.error('Upvote failed:', err);
    } finally {
      setUpvotingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            // Community Grievance Feed
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Public Issue Feed
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse real-time reported civic issues, filter by category or
            status, and upvote problems affecting your neighborhood.
          </p>
        </div>

        <Link
          to="/report"
          className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 sm:self-auto"
        >
          <PlusCircle className="h-4 w-4" />
          Report an Issue
        </Link>
      </div>

      {/* Filters Card */}
      <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, location, or ID (e.g., CIV-2026-101)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Status & Sort */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Filter className="h-3.5 w-3.5" />
              <span>Status:</span>
            </div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              aria-label="Filter by status"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort issues"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="recent">Sort: Most Recent</option>
              <option value="upvotes">Sort: Most Upvoted</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {['All', ...CATEGORIES].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-5 flex items-center justify-between text-xs font-medium text-slate-500">
        <span>
          Showing <strong className="text-slate-900">{filteredIssues.length}</strong>{' '}
          {filteredIssues.length === 1 ? 'issue' : 'issues'}
        </span>
        {(selectedCategory !== 'All' ||
          selectedStatus !== 'All' ||
          searchQuery) && (
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSelectedStatus('All');
              setSearchQuery('');
            }}
            className="text-blue-600 hover:underline cursor-pointer"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* Issue Cards Grid */}
      {loading ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Loading live civic issues...
        </div>
      ) : filteredIssues.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            No civic issues match your filters
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search or report a new issue to get started.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {filteredIssues.map((issue) => {
            const hasUpvoted =
              Boolean(user) &&
              Array.isArray(issue.upvotedBy) &&
              issue.upvotedBy.includes(user.uid);

            return (
              <article
                key={issue.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all hover:border-slate-300 hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      to={`/track/${issue.trackingId}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200"
                    >
                      {issue.trackingId}
                      <ArrowUpRight className="h-3.5 w-3.5 text-slate-500" />
                    </Link>
                    <StatusBadge status={issue.status} />
                  </div>

                  <Link
                    to={`/track/${issue.trackingId}`}
                    className="mt-3 block font-display text-lg font-bold leading-snug text-slate-900 transition-colors hover:text-blue-600"
                  >
                    {issue.title}
                  </Link>

                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
                    {issue.description}
                  </p>

                  {issue.imageData && (
                    <div className="mt-3 overflow-hidden rounded-xl border border-slate-200">
                      <img
                        src={issue.imageData}
                        alt={issue.title}
                        className="h-36 w-full object-cover"
                      />
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <CategoryBadge category={issue.category} />
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      {issue.location?.address || 'Address not provided'}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    disabled={upvotingId === issue.id}
                    onClick={() => handleUpvote(issue)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer disabled:opacity-60 ${
                      hasUpvoted
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <ThumbsUp
                      className={`h-3.5 w-3.5 ${
                        hasUpvoted ? 'fill-blue-600 text-blue-600' : ''
                      }`}
                    />
                    <span>I face this too</span>
                    <span
                      className={`ml-0.5 rounded-md px-1.5 py-0.5 text-[11px] tabular-nums ${
                        hasUpvoted
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {issue.upvotes ?? 0}
                    </span>
                  </button>

                  <div
                    className="inline-flex items-center gap-1.5 text-xs text-slate-500"
                    title={formatDateTime(issue.createdAt)}
                  >
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    <span>{formatRelativeTime(issue.createdAt)}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
