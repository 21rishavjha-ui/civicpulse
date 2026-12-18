import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Upload,
  X,
  CheckCircle2,
  MapPin,
  Copy,
  Check,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_DEPARTMENT_MAP } from '../constants/civicOptions';
import { useIssues } from '../context/IssuesContext';
import { useAuth } from '../context/AuthContext';
import { getCategoryIcon } from '../components/CategoryBadge';
import { compressImageToBase64 } from '../utils/imageCompress';

export default function ReportIssuePage() {
  const { user, loading: authLoading } = useAuth();
  const { createIssue } = useIssues();

  const [category, setCategory] = useState(CATEGORIES[0]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [imageData, setImageData] = useState('');
  const [imageName, setImageName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedIssue, setSubmittedIssue] = useState(null);
  const [copied, setCopied] = useState(false);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-slate-500">
        Checking authentication...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: '/report' }} replace />;
  }

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }
    setError('');
    try {
      const compressed = await compressImageToBase64(file, 280 * 1024);
      setImageData(compressed);
      setImageName(file.name);
    } catch (err) {
      setError(err.message || 'Could not compress image under 300KB.');
    }
  };

  const handleRemoveImage = () => {
    setImageData('');
    setImageName('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !address.trim()) {
      setError('Please fill in the issue title, description, and street address.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const created = await createIssue({
        category,
        title,
        description,
        address,
        imageData,
      });
      setSubmittedIssue(created);
    } catch (err) {
      setError(err.message || 'Failed to submit grievance. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyId = async () => {
    if (!submittedIssue) return;
    try {
      await navigator.clipboard.writeText(submittedIssue.trackingId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable
    }
  };

  const handleReset = () => {
    setTitle('');
    setDescription('');
    setAddress('');
    setImageData('');
    setImageName('');
    setSubmittedIssue(null);
    setError('');
  };

  if (submittedIssue) {
    const dept = CATEGORY_DEPARTMENT_MAP[submittedIssue.category] || 'Municipal Operations';
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <h1 className="mt-5 font-display text-2xl font-bold text-slate-900">
            Grievance Submitted Successfully
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Your report has been saved to Cloud Firestore and routed to{' '}
            <strong className="text-slate-800">{dept}</strong>. Save your
            tracking ID below to monitor progress.
          </p>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Auto-Generated Tracking ID
            </span>
            <div className="mt-2 flex items-center justify-center gap-3">
              <span className="font-mono text-2xl font-bold tracking-tight text-slate-900">
                {submittedIssue.trackingId}
              </span>
              <button
                type="button"
                onClick={handleCopyId}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to={`/track/${submittedIssue.trackingId}`}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Track Issue Status
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/feed"
              className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              View Public Feed
            </Link>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold text-blue-600 hover:bg-blue-50 cursor-pointer"
            >
              Report Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          // New Civic Report
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Report a Public Issue
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Provide clear details and location so the municipal engineering team
          can triage and resolve it quickly.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-6 rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
      >
        {error && (
          <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Category Selector */}
        <div>
          <label className="block text-sm font-semibold text-slate-900">
            Issue Category <span className="text-red-500">*</span>
          </label>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {CATEGORIES.map((cat) => {
              const Icon = getCategoryIcon(cat);
              const selected = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition-all cursor-pointer ${
                    selected
                      ? 'border-blue-600 bg-blue-50/70 text-blue-700 ring-2 ring-blue-600/15'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      selected ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  />
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Title */}
        <div>
          <label
            htmlFor="issue-title"
            className="block text-sm font-semibold text-slate-900"
          >
            Issue Title <span className="text-red-500">*</span>
          </label>
          <input
            id="issue-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Broken streetlight pole near Central Park entrance"
            className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="issue-description"
            className="block text-sm font-semibold text-slate-900"
          >
            Detailed Description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="issue-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the severity, landmarks, and how it impacts commuters or residents..."
            className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            required
          />
        </div>

        {/* Address */}
        <div>
          <label
            htmlFor="issue-location"
            className="block text-sm font-semibold text-slate-900"
          >
            Street Address / Landmark <span className="text-red-500">*</span>
          </label>
          <div className="relative mt-2">
            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="issue-location"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g., 14th Cross, Ward 8"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              required
            />
          </div>
        </div>

        {/* Optional Compressed Image Upload Preview */}
        <div>
          <label className="block text-sm font-semibold text-slate-900">
            Photo Evidence{' '}
            <span className="text-xs font-normal text-slate-400">
              (Optional, auto-compressed under 300KB)
            </span>
          </label>

          {!imageData ? (
            <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 px-6 py-8 text-center transition-colors hover:border-blue-400 hover:bg-blue-50/30">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-slate-600 shadow-sm">
                <Upload className="h-5 w-5" />
              </div>
              <span className="mt-3 text-sm font-semibold text-slate-700">
                Click to upload an image
              </span>
              <span className="mt-1 text-xs text-slate-500">
                PNG, JPG, or WebP (compressed automatically)
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="sr-only"
              />
            </label>
          ) : (
            <div className="mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
              <div className="relative">
                <img
                  src={imageData}
                  alt="Uploaded civic issue preview"
                  className="max-h-64 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/80 text-white backdrop-blur-sm transition-colors hover:bg-slate-900 cursor-pointer"
                  aria-label="Remove uploaded image"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5 text-xs text-slate-600">
                <span className="truncate font-medium">{imageName}</span>
                <span className="font-semibold text-emerald-600">
                  Compressed & Ready
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            An official tracking ID will be generated immediately upon submission.
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Submitting...' : 'Submit Grievance'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
