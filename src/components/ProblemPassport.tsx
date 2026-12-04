import React, { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  RotateCcw,
  Search,
  Star,
  ThumbsUp,
  Ticket,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateTime, SEVERITY_BADGE_CLASSES, STATUS_BADGE_CLASSES } from '../lib/utils';
import { BeforeAfterSlider } from './BeforeAfterSlider';

export const ProblemPassport: React.FC = () => {
  const {
    complaints,
    departments,
    selectedPassportCode,
    openPassport,
    toggleSupport,
    submitFeedback,
    updateComplaintWorkflow,
    user,
    t,
  } = useApp();

  const [lookupInput, setLookupInput] = useState(selectedPassportCode ?? '');
  const [rating, setRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState('');
  const [reopenReason, setReopenReason] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (selectedPassportCode) {
      setLookupInput(selectedPassportCode);
    }
  }, [selectedPassportCode]);

  const complaint =
    complaints.find(
      (c) => c.complaintCode.toLowerCase() === (selectedPassportCode ?? '').toLowerCase()
    ) ?? complaints[0];

  const assignedDepartment = departments.find((d) => d.id === complaint?.assignedDepartmentId);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    const match = complaints.find((c) => c.complaintCode.toUpperCase() === cleaned);
    if (match) {
      setMessage(null);
      openPassport(match.complaintCode);
    } else {
      setMessage(`No Problem Passport found for "${cleaned}".`);
    }
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint) return;
    await submitFeedback(complaint.id, rating, feedbackText);
    setFeedbackText('');
    setMessage('Thank you! Your resolution rating and feedback have been recorded.');
  };

  const handleReopen = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint || !reopenReason.trim()) return;
    await updateComplaintWorkflow({
      complaintId: complaint.id,
      status: 'reopened',
      note: `Citizen requested reopening: ${reopenReason.trim()}`,
    });
    setReopenReason('');
    setMessage('Reopening request submitted and logged in Problem Passport.');
  };

  if (!complaint) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-10 text-center text-sm text-ink-2">
        No complaints available yet.
      </div>
    );
  }

  const isSupported = user ? complaint.supporterIds.includes(user.id) : false;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Lookup Bar */}
      <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-xl font-bold text-ink">{t.passport.title}</h1>
            <p className="text-xs text-ink-2">
              Complete lifecycle audit trail from submission to verified resolution.
            </p>
          </div>
          <form onSubmit={handleLookup} className="flex w-full max-w-sm gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-2" />
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder={t.passport.searchPlaceholder}
                className="w-full rounded-xl border border-line py-2 pl-9 pr-3 font-mono text-base sm:text-xs uppercase focus:border-primary focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="shrink-0 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-on-primary hover:opacity-90"
            >
              {t.passport.lookupBtn}
            </button>
          </form>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {complaints.slice(0, 6).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => openPassport(c.complaintCode)}
              className={`rounded-full border px-3 py-1 font-mono text-[11px] font-semibold transition ${
                c.id === complaint.id
                  ? 'border-primary bg-primary-soft text-ink'
                  : 'border-line bg-surface-2 text-ink-2 hover:bg-primary-soft/50'
              }`}
            >
              {c.complaintCode}
            </button>
          ))}
        </div>

        {message && (
          <div className="mt-3 rounded-xl border border-primary/25 bg-primary-soft px-3.5 py-2 text-xs text-ink">
            {message}
          </div>
        )}
      </div>

      {/* Passport Overview Card */}
      <div className="rounded-2xl border border-line bg-surface p-4 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 font-mono text-xs font-bold text-on-primary">
                <Ticket className="h-3.5 w-3.5" />
                {complaint.complaintCode}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                  STATUS_BADGE_CLASSES[complaint.status]
                }`}
              >
                {t.statuses[complaint.status]}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                  SEVERITY_BADGE_CLASSES[complaint.severity]
                }`}
              >
                {t.severities[complaint.severity]}
              </span>
            </div>

            <h2 className="text-2xl font-bold text-ink">{complaint.title}</h2>
            <p className="text-sm text-ink-2">{complaint.description}</p>
          </div>

          <button
            type="button"
            onClick={() => void toggleSupport(complaint.id)}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
              isSupported
                ? 'border-primary bg-primary-soft text-primary'
                : 'border-line bg-surface text-ink hover:bg-surface-2'
            }`}
          >
            <ThumbsUp className="h-4 w-4" />
            <span>
              {t.passport.supportersLabel}: {complaint.supporterIds.length}
            </span>
          </button>
        </div>

        <div className="mt-5 grid gap-3 rounded-xl bg-surface-2 p-4 text-xs text-ink sm:grid-cols-3">
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
            <div>
              <p className="font-semibold text-ink">{complaint.wardArea}</p>
              <p className="text-ink-2">{complaint.address}</p>
              <p className="font-mono text-[11px] text-ink-2">
                {complaint.latitude.toFixed(4)}, {complaint.longitude.toFixed(4)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
            <div>
              <p className="font-semibold text-ink">{t.passport.departmentLabel}</p>
              <p className="text-ink-2">
                {assignedDepartment ? assignedDepartment.name : 'Pending Admin Assignment'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Users className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <div>
              <p className="font-semibold text-ink">Reported By</p>
              <p className="text-ink-2">{complaint.citizenName}</p>
              <p className="text-[11px] text-ink-2">{formatDateTime(complaint.createdAt)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Before & After Proof */}
      <div className="rounded-2xl border border-line bg-surface p-6 shadow-xs">
        <h3 className="text-base font-bold text-ink">{t.passport.beforeAfterTitle}</h3>
        {complaint.beforeImageUrl && complaint.afterImageUrl ? (
          <div className="mt-4">
            <BeforeAfterSlider
              beforeUrl={complaint.beforeImageUrl}
              afterUrl={complaint.afterImageUrl}
              beforeLabel={t.passport.beforeLabel}
              afterLabel={t.passport.afterLabel}
            />
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-line p-3">
              <p className="mb-2 text-xs font-semibold text-ink">{t.passport.beforeLabel}</p>
              {complaint.beforeImageUrl ? (
                <img
                  src={complaint.beforeImageUrl}
                  alt="Before evidence"
                  className="h-52 w-full rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-52 items-center justify-center rounded-lg bg-surface-2 text-xs text-ink-2">
                  No initial photo uploaded
                </div>
              )}
            </div>

            <div className="rounded-xl border border-line p-3">
              <p className="mb-2 text-xs font-semibold text-ink">{t.passport.afterLabel}</p>
              {complaint.afterImageUrl ? (
                <img
                  src={complaint.afterImageUrl}
                  alt="After resolution proof"
                  className="h-52 w-full rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-52 items-center justify-center rounded-lg border border-dashed border-line bg-surface-2 px-4 text-center text-xs text-ink-2">
                  {t.passport.pendingResolution}
                </div>
              )}
            </div>
          </div>
        )}

        {(complaint.beforeVideoUrl || complaint.afterVideoUrl) && (
          <div className="mt-5 grid gap-4 border-t border-line pt-5 md:grid-cols-2">
            {complaint.beforeVideoUrl && (
              <div className="rounded-xl border border-line p-3">
                <p className="mb-2 text-xs font-semibold text-ink">
                  Citizen Video Evidence (Before)
                </p>
                <video
                  src={complaint.beforeVideoUrl}
                  controls
                  preload="metadata"
                  className="max-h-60 w-full rounded-lg bg-black"
                />
              </div>
            )}
            {complaint.afterVideoUrl && (
              <div className="rounded-xl border border-line p-3">
                <p className="mb-2 text-xs font-semibold text-ink">
                  Department Resolution Video (After)
                </p>
                <video
                  src={complaint.afterVideoUrl}
                  controls
                  preload="metadata"
                  className="max-h-60 w-full rounded-lg bg-black"
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Timeline */}
      <div className="rounded-2xl border border-line bg-surface p-6 shadow-xs">
        <h3 className="text-base font-bold text-ink">{t.passport.timelineTitle}</h3>
        <ol className="mt-4 space-y-4 border-l-2 border-line pl-5">
          {complaint.timeline.map((entry) => (
            <li key={entry.id} className="relative">
              <span className="absolute -left-[27px] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-primary ring-4 ring-white" />
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                    STATUS_BADGE_CLASSES[entry.status]
                  }`}
                >
                  {t.statuses[entry.status]}
                </span>
                <span className="text-xs font-semibold text-ink">{entry.actorName}</span>
                <span className="text-[11px] uppercase tracking-wide text-ink-2">
                  ({t.roles[entry.actorRole]})
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-ink-2">
                  <Clock className="h-3 w-3" />
                  {formatDateTime(entry.createdAt)}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-2">{entry.note}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* Feedback & Reopen */}
      {complaint.status === 'resolved' && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {t.passport.feedbackTitle}
            </h3>
            {complaint.citizenFeedback ? (
              <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">
                <p className="font-semibold">Rating: {complaint.citizenRating ?? 5} / 5 ★</p>
                <p className="mt-1">{complaint.citizenFeedback}</p>
              </div>
            ) : (
              <form onSubmit={(e) => void handleFeedbackSubmit(e)} className="mt-3 space-y-3">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          star <= rating ? 'fill-amber-400 text-amber-400' : 'text-ink-2'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  required
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Share feedback on work quality..."
                  className="w-full rounded-lg border border-line p-2 text-base sm:text-xs focus:border-primary focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  {t.passport.submitFeedbackBtn}
                </button>
              </form>
            )}
          </div>

          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-xs">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <RotateCcw className="h-4 w-4 text-rose-600" />
              {t.passport.reopenTitle}
            </h3>
            <form onSubmit={(e) => void handleReopen(e)} className="mt-3 space-y-3">
              <textarea
                rows={2}
                required
                value={reopenReason}
                onChange={(e) => setReopenReason(e.target.value)}
                placeholder="Explain why the issue requires further attention..."
                className="w-full rounded-lg border border-line p-2 text-base sm:text-xs focus:border-danger focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                {t.passport.reopenBtn}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
