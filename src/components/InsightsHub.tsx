import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Download,
  MapPin,
  Megaphone,
  MessageSquareHeart,
  Star,
  ThumbsUp,
  Ticket,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  computeAreaInsights,
  computeDepartmentPerformance,
  computeSurveyAnalytics,
} from '../lib/insights';
import { buildAreaInsightsCsv, downloadCsvFile } from '../lib/reporting';
import { COIMBATORE_AREAS, formatDateTime } from '../lib/utils';
import type { ComplaintCategory, NotificationChannel } from '../types/domain';
import { BeforeAfterSlider } from './BeforeAfterSlider';

type InsightsTab = 'areas' | 'before_after' | 'survey';

export const InsightsHub: React.FC = () => {
  const { complaints, departments, surveys, user, t, language, submitSurvey, openPassport } =
    useApp();

  const [tab, setTab] = useState<InsightsTab>('areas');

  // Survey form state
  const [respondentName, setRespondentName] = useState(user?.fullName ?? '');
  const [wardArea, setWardArea] = useState(user?.wardArea ?? COIMBATORE_AREAS[0].name);
  const [topPriority, setTopPriority] = useState<ComplaintCategory>('pothole_roads');
  const [satisfactionRating, setSatisfactionRating] = useState(4);
  const [preferredChannel, setPreferredChannel] = useState<NotificationChannel>('whatsapp');
  const [comment, setComment] = useState('');
  const [surveyMessage, setSurveyMessage] = useState<string | null>(null);

  const areaInsights = useMemo(() => computeAreaInsights(complaints), [complaints]);
  const deptPerformance = useMemo(
    () => computeDepartmentPerformance(complaints, departments),
    [complaints, departments]
  );
  const surveyAnalytics = useMemo(() => computeSurveyAnalytics(surveys), [surveys]);

  const resolvedWithProof = useMemo(
    () =>
      complaints.filter(
        (c) => c.status === 'resolved' && Boolean(c.beforeImageUrl) && Boolean(c.afterImageUrl)
      ),
    [complaints]
  );

  const topSupportedUnresolved = useMemo(
    () =>
      complaints
        .filter((c) => c.status !== 'resolved' && c.status !== 'rejected' && c.status !== 'duplicate')
        .sort((a, b) => b.supporterIds.length - a.supporterIds.length)
        .slice(0, 4),
    [complaints]
  );

  const handleSurveySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitSurvey({
      respondentName: respondentName.trim() || 'Coimbatore Resident',
      wardArea,
      topPriority,
      satisfactionRating,
      preferredChannel,
      comment,
    });
    setComment('');
    setSurveyMessage(t.insights.surveySuccess);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-line bg-inverse p-7 text-on-inverse shadow-sm">
        <h1 className="text-2xl font-bold sm:text-3xl">{t.insights.title}</h1>
        <p className="mt-1 text-sm text-ink-2">{t.insights.subtitle}</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-nowrap gap-2 overflow-x-auto border-b border-line pb-3">
        <button
          type="button"
          onClick={() => setTab('areas')}
          className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
            tab === 'areas'
              ? 'border border-primary bg-primary-soft text-ink'
              : 'border border-line bg-surface text-ink-2 hover:bg-surface-2'
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          <span>{t.insights.areaTab}</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('before_after')}
          className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
            tab === 'before_after'
              ? 'border border-primary bg-primary-soft text-ink'
              : 'border border-line bg-surface text-ink-2 hover:bg-surface-2'
          }`}
        >
          <Award className="h-4 w-4" />
          <span>
            {t.insights.beforeAfterTab} ({resolvedWithProof.length})
          </span>
        </button>
        <button
          type="button"
          onClick={() => setTab('survey')}
          className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
            tab === 'survey'
              ? 'border border-primary bg-primary-soft text-ink'
              : 'border border-line bg-surface text-ink-2 hover:bg-surface-2'
          }`}
        >
          <Megaphone className="h-4 w-4" />
          <span>
            {t.insights.surveyTab} ({surveys.length})
          </span>
        </button>
      </div>

      {/* TAB 1: Namma Area Insights */}
      {tab === 'areas' && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-xs lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-ink">{t.insights.areaTrendsTitle}</h2>
                <button
                  type="button"
                  onClick={() =>
                    downloadCsvFile(
                      `namma-area-insights-${new Date().toISOString().slice(0, 10)}.csv`,
                      buildAreaInsightsCsv(areaInsights)
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-surface-2"
                >
                  <Download className="h-3.5 w-3.5 text-emerald-600" />
                  Export Area CSV
                </button>
              </div>
              <div className="mt-4 space-y-3 md:hidden">
                {areaInsights.map((row) => (
                  <div
                    key={row.wardArea}
                    className="rounded-xl border border-line bg-surface-2/40 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 font-semibold text-ink">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                        {row.wardArea}
                      </span>
                      <span className="font-semibold text-ink">{row.resolutionRate}%</span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-2">
                      <div
                        className="h-full rounded-full bg-emerald-600"
                        style={{ width: `${row.resolutionRate}%` }}
                      />
                    </div>
                    <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-ink-2">
                      <div>
                        Issues: <span className="font-semibold text-ink">{row.total}</span>
                      </div>
                      <div>
                        Resolved: <span className="font-semibold text-emerald-700">{row.resolved}</span>
                      </div>
                      <div>
                        Top: <span className="font-semibold text-ink">{t.categories[row.topCategory]}</span>
                      </div>
                      <div>
                        Supporters: <span className="font-semibold text-ink">{row.totalSupporters}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 hidden overflow-x-auto md:block">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-line text-ink-2">
                      <th className="pb-2 font-semibold">Ward / Area</th>
                      <th className="pb-2 font-semibold">Issues</th>
                      <th className="pb-2 font-semibold">Resolved</th>
                      <th className="pb-2 font-semibold">Top Category</th>
                      <th className="pb-2 font-semibold">Supporters</th>
                      <th className="pb-2 font-semibold">Resolution Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {areaInsights.map((row) => (
                      <tr key={row.wardArea}>
                        <td className="py-3 font-semibold text-ink">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-rose-500" />
                            {row.wardArea}
                          </span>
                        </td>
                        <td className="py-3 text-ink">{row.total}</td>
                        <td className="py-3 font-medium text-emerald-700">{row.resolved}</td>
                        <td className="py-3 text-ink-2">{t.categories[row.topCategory]}</td>
                        <td className="py-3 text-ink">{row.totalSupporters}</td>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-24 overflow-hidden rounded-full bg-surface-2">
                              <div
                                className="h-full rounded-full bg-emerald-600"
                                style={{ width: `${row.resolutionRate}%` }}
                              />
                            </div>
                            <span className="font-semibold text-ink">
                              {row.resolutionRate}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
              <h2 className="text-base font-bold text-ink">{t.insights.deptPerfTitle}</h2>
              <div className="mt-4 space-y-3">
                {deptPerformance.map((dept) => (
                  <div key={dept.departmentId} className="rounded-xl bg-surface-2 p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-ink">{dept.departmentName}</span>
                      <span className="font-bold text-emerald-700">{dept.resolutionRate}%</span>
                    </div>
                    <p className="mt-1 text-[11px] text-ink-2">
                      {dept.resolvedCount} resolved out of {dept.assignedCount} assigned
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
            <h2 className="text-base font-bold text-ink">
              High-Demand Community Issues (Most Supported Active Reports)
            </h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {topSupportedUnresolved.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-line p-3.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-primary">
                        {c.complaintCode}
                      </span>
                      <span className="text-[11px] text-ink-2">{c.wardArea}</span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-ink">{c.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openPassport(c.complaintCode)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-primary-soft px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-blue-100"
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    {c.supporterIds.length}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Before & After Proof Gallery */}
      {tab === 'before_after' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
            <h2 className="text-base font-bold text-ink">
              {t.insights.beforeAfterGalleryTitle}
            </h2>
            <p className="mt-1 text-xs text-ink-2">
              Drag the slider on any resolved complaint to compare citizen evidence before work with
              department proof after completion.
            </p>
          </div>

          {resolvedWithProof.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center text-sm text-ink-2">
              No resolved complaints with Before & After photos yet.
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              {resolvedWithProof.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-line bg-surface p-5 shadow-xs space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-xs font-bold text-emerald-700">
                          <Ticket className="h-3.5 w-3.5" />
                          {item.complaintCode}
                        </span>
                        <span className="text-xs font-medium text-ink-2">{item.wardArea}</span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-bold text-ink">{item.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => openPassport(item.complaintCode)}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Passport →
                    </button>
                  </div>

                  <BeforeAfterSlider
                    beforeUrl={item.beforeImageUrl!}
                    afterUrl={item.afterImageUrl!}
                    beforeLabel={t.passport.beforeLabel}
                    afterLabel={t.passport.afterLabel}
                  />

                  {item.citizenFeedback && (
                    <div className="flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <div>
                        <p className="font-semibold">
                          Citizen Evaluation: {item.citizenRating ?? 5}/5 ★
                        </p>
                        <p className="mt-0.5">{item.citizenFeedback}</p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Tamil Nadu People's Voice Survey 2026 */}
      {tab === 'survey' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-6 shadow-xs">
            <div className="flex items-center gap-2">
              <MessageSquareHeart className="h-5 w-5 text-emerald-600" />
              <h2 className="text-lg font-bold text-ink">{t.insights.surveyTitle}</h2>
            </div>
            <p className="mt-1 text-xs text-ink-2">{t.insights.surveySubtitle}</p>

            {surveyMessage && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                {surveyMessage}
              </div>
            )}

            <form onSubmit={(e) => void handleSurveySubmit(e)} className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-ink">Your Name</label>
                  <input
                    type="text"
                    value={respondentName}
                    onChange={(e) => setRespondentName(e.target.value)}
                    placeholder="Coimbatore Resident"
                    className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-base sm:text-xs focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink">
                    {t.report.selectArea}
                  </label>
                  <select
                    value={wardArea}
                    onChange={(e) => setWardArea(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-base sm:text-xs focus:border-primary focus:outline-none"
                  >
                    {COIMBATORE_AREAS.map((area) => (
                      <option key={area.name} value={area.name}>
                        {language === 'ta' ? `${area.nameTa} (${area.name})` : area.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-ink">
                    Top Civic Priority in Your Area
                  </label>
                  <select
                    value={topPriority}
                    onChange={(e) => setTopPriority(e.target.value as ComplaintCategory)}
                    className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-base sm:text-xs focus:border-primary focus:outline-none"
                  >
                    {(Object.keys(t.categories) as ComplaintCategory[]).map((cat) => (
                      <option key={cat} value={cat}>
                        {t.categories[cat]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink">
                    Preferred Alert Channel
                  </label>
                  <select
                    value={preferredChannel}
                    onChange={(e) => setPreferredChannel(e.target.value as NotificationChannel)}
                    className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-base sm:text-xs focus:border-primary focus:outline-none"
                  >
                    <option value="whatsapp">WhatsApp</option>
                    <option value="email">Email</option>
                    <option value="in_app">In-App Dashboard</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink">
                  Overall Civic Service Satisfaction (1–5)
                </label>
                <div className="mt-1 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setSatisfactionRating(star)}
                      className="p-1"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          star <= satisfactionRating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-ink-2'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink">
                  Suggestion for Coimbatore 2026 (Optional)
                </label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share ideas to improve roads, sanitation, drainage, or street safety..."
                  className="mt-1 w-full rounded-lg border border-line p-2.5 text-base sm:text-xs focus:border-primary focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-full bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition hover:opacity-90"
              >
                {t.insights.surveySubmitBtn}
              </button>
            </form>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-line bg-surface p-4 shadow-xs">
                <p className="text-xs text-ink-2">{t.insights.totalResponses}</p>
                <p className="mt-1 text-2xl font-bold text-ink">
                  {surveyAnalytics.totalResponses}
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-surface p-4 shadow-xs">
                <p className="text-xs text-ink-2">{t.insights.avgSatisfaction}</p>
                <p className="mt-1 text-2xl font-bold text-amber-600">
                  {surveyAnalytics.averageSatisfaction} / 5 ★
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
              <h3 className="text-sm font-bold text-ink">{t.insights.topPrioritiesTitle}</h3>
              <div className="mt-3 space-y-2.5">
                {surveyAnalytics.priorityCounts
                  .filter((p) => p.count > 0)
                  .map((item) => (
                    <div key={item.category} className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="font-medium text-ink">
                          {t.categories[item.category]}
                        </span>
                        <span className="font-semibold text-ink">
                          {item.count} ({item.percentage}%)
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                        <div
                          className="h-full rounded-full bg-teal-600"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
              <h3 className="text-sm font-bold text-ink">Recent People's Voice Entries</h3>
              <div className="mt-3 max-h-60 space-y-2.5 overflow-y-auto pr-1">
                {surveys.slice(0, 6).map((s) => (
                  <div key={s.id} className="rounded-xl bg-surface-2 p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-ink">
                        {s.respondentName} · {s.wardArea}
                      </span>
                      <span className="font-semibold text-amber-600">{s.satisfactionRating} ★</span>
                    </div>
                    <p className="mt-0.5 text-[11px] font-medium text-teal-700">
                      Priority: {t.categories[s.topPriority]}
                    </p>
                    {s.comment && <p className="mt-1 text-ink-2">{s.comment}</p>}
                    <p className="mt-1 text-[10px] text-ink-2">{formatDateTime(s.createdAt)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
