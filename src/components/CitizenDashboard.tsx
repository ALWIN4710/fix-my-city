import React from 'react';
import {
  Bell,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  FilePlus2,
  Mail,
  MapPin,
  MessageCircle,
  RefreshCw,
  ThumbsUp,
  Ticket,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { playNotificationSound } from '../lib/sound';
import { formatDateTime, SEVERITY_BADGE_CLASSES, STATUS_BADGE_CLASSES } from '../lib/utils';
import type { Complaint } from '../types/domain';

export const CitizenDashboard: React.FC = () => {
  const {
    user,
    t,
    dashboardTab,
    setDashboardTab,
    complaints,
    savedComplaintIds,
    notifications,
    notificationPrefs,
    soundEnabled,
    toggleSound,
    setActiveView,
    openPassport,
    toggleSupport,
    toggleSaved,
    markAllNotificationsRead,
    refreshNotifications,
    saveNotificationPrefs,
    setAuthModalOpen,
  } = useApp();

  const tab = dashboardTab;

  const myComplaints = user ? complaints.filter((c) => c.citizenId === user.id) : [];
  const savedComplaints = complaints.filter((c) => savedComplaintIds.includes(c.id));
  const verifiedCityComplaints = complaints.filter((c) =>
    ['verified', 'assigned', 'in_progress', 'resolved', 'reopened'].includes(c.status)
  );

  const activeCount = myComplaints.filter((c) =>
    ['submitted', 'verified', 'assigned', 'in_progress', 'reopened'].includes(c.status)
  ).length;
  const resolvedCount = myComplaints.filter((c) => c.status === 'resolved').length;
  const unreadNotifs = notifications.filter((n) => !n.isRead).length;

  const displayedComplaints: Complaint[] =
    tab === 'my' ? myComplaints : tab === 'saved' ? savedComplaints : verifiedCityComplaints;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-line bg-inverse p-7 text-on-inverse shadow-sm sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">{t.dashboard.title}</h1>
          <p className="mt-1 text-sm text-slate-300">{t.dashboard.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => (user ? setActiveView('report') : setAuthModalOpen(true))}
          className="inline-flex items-center gap-2 self-start rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary shadow-sm transition hover:opacity-90 sm:self-auto"
        >
          <FilePlus2 className="h-4 w-4" />
          <span>{t.dashboard.newComplaintBtn}</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
          <p className="text-xs font-semibold text-ink-2">{t.dashboard.totalReports}</p>
          <p className="mt-1 text-3xl font-bold tabular-nums text-ink">{myComplaints.length}</p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
          <p className="text-xs font-semibold text-ink-2">{t.dashboard.activeIssues}</p>
          <p className="mt-1 text-3xl font-bold tabular-nums text-warning">{activeCount}</p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
          <p className="text-xs font-semibold text-ink-2">{t.dashboard.resolvedIssues}</p>
          <p className="mt-1 text-3xl font-bold tabular-nums text-success">{resolvedCount}</p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
          <p className="text-xs font-semibold text-ink-2">{t.dashboard.savedIssues}</p>
          <p className="mt-1 text-3xl font-bold tabular-nums text-primary">{savedComplaints.length}</p>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-line pb-3">
        <button
          type="button"
          onClick={() => setDashboardTab('my')}
          className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
            tab === 'my'
              ? 'border border-primary bg-primary-soft text-ink'
              : 'border border-line bg-surface text-ink-2 hover:bg-surface-2'
          }`}
        >
          {t.dashboard.myComplaints} ({myComplaints.length})
        </button>
        <button
          type="button"
          onClick={() => setDashboardTab('city')}
          className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
            tab === 'city'
              ? 'border border-primary bg-primary-soft text-ink'
              : 'border border-line bg-surface text-ink-2 hover:bg-surface-2'
          }`}
        >
          {t.dashboard.allVerifiedTab} ({verifiedCityComplaints.length})
        </button>
        <button
          type="button"
          onClick={() => setDashboardTab('saved')}
          className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
            tab === 'saved'
              ? 'border border-primary bg-primary-soft text-ink'
              : 'border border-line bg-surface text-ink-2 hover:bg-surface-2'
          }`}
        >
          {t.dashboard.savedTab} ({savedComplaints.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setDashboardTab('notifications');
            void refreshNotifications();
          }}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
            tab === 'notifications'
              ? 'border border-primary bg-primary-soft text-ink'
              : 'border border-line bg-surface text-ink-2 hover:bg-surface-2'
          }`}
        >
          <Bell className="h-3.5 w-3.5" />
          <span>
            {t.dashboard.notificationsTab} ({unreadNotifs})
          </span>
        </button>
      </div>

      {tab === 'notifications' ? (
        <div className="space-y-4">
          {notificationPrefs && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-bold text-slate-900">
                Consent-Based Notification Channels
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Opt in to receive complaint confirmation, status updates, and resolution alerts.
              </p>
              <div className="mt-3 flex flex-wrap gap-4 text-xs">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
                  <input
                    type="checkbox"
                    checked={notificationPrefs.emailEnabled}
                    onChange={(e) =>
                      void saveNotificationPrefs({
                        ...notificationPrefs,
                        emailEnabled: e.target.checked,
                      })
                    }
                    className="accent-blue-600"
                  />
                  <Mail className="h-3.5 w-3.5 text-blue-600" />
                  <span className="font-medium text-slate-800">Email Updates</span>
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
                  <input
                    type="checkbox"
                    checked={notificationPrefs.whatsappEnabled}
                    onChange={(e) =>
                      void saveNotificationPrefs({
                        ...notificationPrefs,
                        whatsappEnabled: e.target.checked,
                      })
                    }
                    className="accent-emerald-600"
                  />
                  <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="font-medium text-slate-800">WhatsApp Alerts</span>
                </label>
              </div>
            </div>
          )}

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-900">
                {t.dashboard.notificationsTab}
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={toggleSound}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                    soundEnabled
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  {soundEnabled ? (
                    <Volume2 className="h-3.5 w-3.5" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" />
                  )}
                  <span>{soundEnabled ? 'Alert Sound: ON' : 'Alert Sound: OFF'}</span>
                </button>
                <button
                  type="button"
                  onClick={playNotificationSound}
                  className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Test Sound
                </button>
                <button
                  type="button"
                  onClick={() => void refreshNotifications()}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <RefreshCw className="h-3 w-3" />
                  Refresh
                </button>
                {unreadNotifs > 0 && (
                  <button
                    type="button"
                    onClick={() => void markAllNotificationsRead()}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    {t.dashboard.markAllRead}
                  </button>
                )}
              </div>
            </div>
            {notifications.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">No notifications yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`flex items-start justify-between gap-4 py-3 ${
                      notif.isRead ? 'opacity-75' : 'bg-blue-50/40 px-3 rounded-lg'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{notif.title}</p>
                      <p className="mt-0.5 text-xs text-slate-600">{notif.message}</p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {formatDateTime(notif.createdAt)}
                      </p>
                    </div>
                    {notif.complaintCode && (
                      <button
                        type="button"
                        onClick={() => openPassport(notif.complaintCode!)}
                        className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50"
                      >
                        {notif.complaintCode}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : displayedComplaints.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm text-slate-500">
            {user
              ? 'No complaints found in this view.'
              : 'Sign in to view your submitted complaints and saved issues.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {displayedComplaints.map((item) => {
            const isSupported = user ? item.supporterIds.includes(user.id) : false;
            const isSaved = savedComplaintIds.includes(item.id);
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-blue-200"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">
                      <Ticket className="h-3.5 w-3.5 text-blue-600" />
                      {item.complaintCode}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                          SEVERITY_BADGE_CLASSES[item.severity]
                        }`}
                      >
                        {t.severities[item.severity]}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                          STATUS_BADGE_CLASSES[item.status]
                        }`}
                      >
                        {t.statuses[item.status]}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-3 text-base font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">{item.description}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-rose-500" />
                      {item.wardArea}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {formatDateTime(item.createdAt)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                      <CheckCircle2 className="h-3.5 w-3.5 text-blue-500" />
                      {t.categories[item.category]}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void toggleSupport(item.id)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                        isSupported
                          ? 'border-blue-600 bg-blue-50 text-blue-700'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      <span>
                        {isSupported ? t.dashboard.supported : t.dashboard.supportIssue} (
                        {item.supporterIds.length})
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleSaved(item.id)}
                      className={`rounded-lg border p-1.5 transition ${
                        isSaved
                          ? 'border-amber-300 bg-amber-50 text-amber-700'
                          : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                      title="Save issue"
                    >
                      {isSaved ? (
                        <BookmarkCheck className="h-4 w-4" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => openPassport(item.complaintCode)}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    {t.dashboard.viewPassport} →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
