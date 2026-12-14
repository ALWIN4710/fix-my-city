import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Camera,
  CheckCircle2,
  CopyX,
  Download,
  Play,
  ShieldAlert,
  Ticket,
  Video,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildComplaintsCsv, downloadCsvFile } from '../lib/reporting';
import {
  findNearbyDuplicates,
  formatDateTime,
  isNativeApp,
  SEVERITY_BADGE_CLASSES,
  STATUS_BADGE_CLASSES,
} from '../lib/utils';
import { uploadEvidenceFile, uploadEvidenceVideo } from '../lib/validation';
import type { ComplaintCategory, ComplaintStatus } from '../types/domain';

export const AdminDashboard: React.FC = () => {
  const {
    user,
    complaints,
    departments,
    t,
    updateComplaintWorkflow,
    openPassport,
    setAuthModalOpen,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | 'all'>('all');
  const [selectedDeptByComplaint, setSelectedDeptByComplaint] = useState<Record<string, string>>({});
  const [notesByComplaint, setNotesByComplaint] = useState<Record<string, string>>({});
  const [afterPhotosByComplaint, setAfterPhotosByComplaint] = useState<Record<string, string>>({});
  const [afterVideosByComplaint, setAfterVideosByComplaint] = useState<Record<string, string>>({});
  const [uploadError, setUploadError] = useState<string | null>(null);

  const isStaff = user?.role === 'admin' || user?.role === 'department';

  const analytics = useMemo(() => {
    const total = complaints.length;
    const pending = complaints.filter((c) => c.status === 'submitted' || c.status === 'reopened').length;
    const active = complaints.filter((c) =>
      ['verified', 'assigned', 'in_progress'].includes(c.status)
    ).length;
    const resolved = complaints.filter((c) => c.status === 'resolved').length;

    const byCategory = (Object.keys(t.categories) as ComplaintCategory[]).map((cat) => ({
      category: cat,
      count: complaints.filter((c) => c.category === cat).length,
    }));

    return { total, pending, active, resolved, byCategory };
  }, [complaints, t.categories]);

  const queue = useMemo(() => {
    return complaints.filter((c) => {
      if (user?.role === 'department') {
        if (!user.departmentId || c.assignedDepartmentId !== user.departmentId) return false;
      }
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      return true;
    });
  }, [complaints, user, statusFilter]);

  const handleAfterPhotoUpload = async (
    complaintId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      const url = await uploadEvidenceFile(file, 'after');
      setAfterPhotosByComplaint((prev) => ({ ...prev, [complaintId]: url }));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to upload resolution proof.');
    }
  };

  const handleAfterVideoUpload = async (
    complaintId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      const url = await uploadEvidenceVideo(file, 'after-videos');
      setAfterVideosByComplaint((prev) => ({ ...prev, [complaintId]: url }));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to upload resolution video.');
    }
  };

  if (!isStaff) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-line bg-surface p-8 text-center shadow-xs">
        <ShieldAlert className="mx-auto h-10 w-10 text-amber-500" />
        <h2 className="mt-3 text-xl font-bold text-ink">
          Administrator or Department Official Access Required
        </h2>
        <p className="mt-1 text-sm text-ink-2">
          Sign in with an Admin or Department account to verify complaints, manage duplicates, and
          upload resolution proof.
        </p>

        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="mt-5 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
        >
          {t.auth.signIn}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-line bg-surface p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-ink">{t.admin.title}</h1>
            <p className="mt-1 text-sm text-ink-2">{t.admin.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                downloadCsvFile(
                  `fix-my-city-complaints-${new Date().toISOString().slice(0, 10)}.csv`,
                  buildComplaintsCsv(complaints, departments)
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-2"
            >
              <Download className="h-3.5 w-3.5 text-primary" />
              Export CSV
            </button>
            <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
              Active Role: {t.roles[user.role]}
            </span>
          </div>
        </div>

        {/* Analytics */}
        <div className="mt-6">
          <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-2">
            <BarChart3 className="h-4 w-4 text-primary" />
            {t.admin.analyticsTitle}
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-xl bg-surface-2 p-4">
              <p className="text-xs text-ink-2">Total Complaints</p>
              <p className="mt-1 text-2xl font-bold text-ink">{analytics.total}</p>
            </div>
            <div className="rounded-xl bg-amber-50 p-4">
              <p className="text-xs text-amber-700">Needs Triage / Reopened</p>
              <p className="mt-1 text-2xl font-bold text-amber-800">{analytics.pending}</p>
            </div>
            <div className="rounded-xl bg-primary-soft p-4">
              <p className="text-xs text-primary">Verified / In Progress</p>
              <p className="mt-1 text-2xl font-bold text-blue-800">{analytics.active}</p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-4">
              <p className="text-xs text-emerald-700">Resolved</p>
              <p className="mt-1 text-2xl font-bold text-emerald-800">{analytics.resolved}</p>
            </div>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {analytics.byCategory.map((item) => (
              <div
                key={item.category}
                className="rounded-lg border border-line px-3 py-2 text-xs"
              >
                <p className="truncate font-medium text-ink-2">
                  {t.categories[item.category]}
                </p>
                <p className="mt-0.5 text-base font-bold text-ink">{item.count}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Queue */}
      <div className="rounded-2xl border border-line bg-surface p-4 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-ink">{t.admin.departmentQueueTitle}</h2>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ComplaintStatus | 'all')}
            className="w-full sm:w-auto rounded-xl border border-line px-3 py-2 text-base sm:text-xs font-medium focus:border-primary focus:outline-none"
          >
            <option value="all">All Statuses</option>
            {(Object.keys(t.statuses) as ComplaintStatus[]).map((st) => (
              <option key={st} value={st}>
                {t.statuses[st]}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 space-y-4">
          {uploadError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {uploadError}
            </div>
          )}
          {queue.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-2">
              No complaints in this queue filter.
            </p>
          ) : (
            queue.map((complaint) => {
              const selectedDept =
                selectedDeptByComplaint[complaint.id] ??
                complaint.assignedDepartmentId ??
                departments[0]?.id ??
                '';
              const note = notesByComplaint[complaint.id] ?? '';
              const afterPhoto = afterPhotosByComplaint[complaint.id];
              const afterVideo = afterVideosByComplaint[complaint.id];
              const duplicates = findNearbyDuplicates(
                complaints,
                complaint.latitude,
                complaint.longitude,
                complaint.category,
                complaint.id
              );

              return (
                <div
                  key={complaint.id}
                  className="rounded-xl border border-line bg-surface-2/50 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openPassport(complaint.complaintCode)}
                          className="inline-flex items-center gap-1 rounded-md bg-surface px-2 py-0.5 font-mono text-xs font-bold text-primary ring-1 ring-line hover:bg-primary-soft"
                        >
                          <Ticket className="h-3.5 w-3.5" />
                          {complaint.complaintCode}
                        </button>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                            STATUS_BADGE_CLASSES[complaint.status]
                          }`}
                        >
                          {t.statuses[complaint.status]}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                            SEVERITY_BADGE_CLASSES[complaint.severity]
                          }`}
                        >
                          {t.severities[complaint.severity]}
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm font-bold text-ink">{complaint.title}</h3>
                      <p className="text-xs text-ink-2">
                        {complaint.wardArea} · {complaint.address} · Reported{' '}
                        {formatDateTime(complaint.createdAt)}
                      </p>
                    </div>
                  </div>

                  {duplicates.length > 0 && (
                    <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                      <span>
                        Potential duplicate of:{' '}
                        {duplicates.map((d) => d.complaintCode).join(', ')} (within 250m)
                      </span>
                    </div>
                  )}

                  <div className="grid gap-3 md:grid-cols-2">
                    <input
                      type="text"
                      value={note}
                      onChange={(e) =>
                        setNotesByComplaint((prev) => ({ ...prev, [complaint.id]: e.target.value }))
                      }
                      placeholder="Add official verification or field progress note..."
                      className="rounded-lg border border-line bg-surface px-3 py-2 text-base sm:text-xs focus:border-primary focus:outline-none"
                    />

                    {user.role === 'admin' && (
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <select
                          value={selectedDept}
                          onChange={(e) =>
                            setSelectedDeptByComplaint((prev) => ({
                              ...prev,
                              [complaint.id]: e.target.value,
                            }))
                          }
                          className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 py-2 text-base sm:text-xs focus:border-primary focus:outline-none"
                        >
                          {departments.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            void updateComplaintWorkflow({
                              complaintId: complaint.id,
                              status: 'assigned',
                              assignedDepartmentId: selectedDept,
                              note:
                                note.trim() ||
                                `Assigned to ${
                                  departments.find((d) => d.id === selectedDept)?.name ?? 'Department'
                                }.`,
                            })
                          }
                          className="shrink-0 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-700"
                        >
                          {t.admin.assignBtn}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {user.role === 'admin' && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            void updateComplaintWorkflow({
                              complaintId: complaint.id,
                              status: 'verified',
                              note: note.trim() || 'Verified by CCMC Administrator.',
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {t.admin.verifyBtn}
                        </button>

                        {duplicates.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              void updateComplaintWorkflow({
                                complaintId: complaint.id,
                                status: 'duplicate',
                                duplicateOfCode: duplicates[0].complaintCode,
                                note:
                                  note.trim() ||
                                  `Marked as duplicate of ${duplicates[0].complaintCode}.`,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-2"
                          >
                            <CopyX className="h-3.5 w-3.5" />
                            {t.admin.markDuplicateBtn}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            void updateComplaintWorkflow({
                              complaintId: complaint.id,
                              status: 'rejected',
                              note: note.trim() || 'Rejected after moderation review.',
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-surface px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          {t.admin.rejectBtn}
                        </button>
                      </>
                    )}

                    {user.role === 'department' && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            void updateComplaintWorkflow({
                              complaintId: complaint.id,
                              status: 'in_progress',
                              note: note.trim() || 'Field crew dispatched; work is in progress.',
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
                        >
                          <Play className="h-3.5 w-3.5" />
                          {t.admin.markInProgressBtn}
                        </button>

                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-2">
                          <Camera className="h-3.5 w-3.5 text-emerald-600" />
                          <span>
                            {afterPhoto
                              ? 'After Photo Ready'
                              : isNativeApp()
                                ? 'Click / Upload After Photo'
                                : 'Upload After Photo'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => void handleAfterPhotoUpload(complaint.id, e)}
                            className="hidden"
                          />
                        </label>

                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-2">
                          <Video className="h-3.5 w-3.5 text-tertiary" />
                          <span>{afterVideo ? 'After Video Ready' : 'Upload After Video'}</span>
                          <input
                            type="file"
                            accept="video/*"
                            onChange={(e) => void handleAfterVideoUpload(complaint.id, e)}
                            className="hidden"
                          />
                        </label>

                        <button
                          type="button"
                          onClick={() =>
                            void updateComplaintWorkflow({
                              complaintId: complaint.id,
                              status: 'resolved',
                              afterImageUrl: afterPhoto,
                              afterVideoUrl: afterVideo,
                              note:
                                note.trim() ||
                                'Issue resolved and verified with completion proof.',
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {t.admin.resolveBtn}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
