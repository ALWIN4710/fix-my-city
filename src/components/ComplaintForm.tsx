import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  LocateFixed,
  MapPin,
  Send,
  Sparkles,
  Trash2,
  Video,
  Wand2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  COIMBATORE_AREAS,
  findNearbyDuplicates,
  findNearestCoimbatoreArea,
  isNativeApp,
} from '../lib/utils';
import { uploadEvidenceFile, uploadEvidenceVideo } from '../lib/validation';
import {
  analyzeComplaintImage,
  type AiImageAnalysisResult,
  type VoiceParseResult,
} from '../services/aiService';
import type { ComplaintCategory, ComplaintSeverity } from '../types/domain';
import { VoiceRecorder } from './VoiceRecorder';

export const ComplaintForm: React.FC = () => {
  const { user, t, language, complaints, createComplaint, openPassport, setAuthModalOpen } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ComplaintCategory>('pothole_roads');
  const [severity, setSeverity] = useState<ComplaintSeverity>('medium');
  const [contactPhone, setContactPhone] = useState(user?.phone ?? '+91 ');
  const [contactEmail, setContactEmail] = useState(user?.email ?? '');
  const [wardArea, setWardArea] = useState(COIMBATORE_AREAS[0].name);
  const [latitude, setLatitude] = useState(COIMBATORE_AREAS[0].lat);
  const [longitude, setLongitude] = useState(COIMBATORE_AREAS[0].lng);
  const [address, setAddress] = useState('');
  const [beforeImageUrl, setBeforeImageUrl] = useState<string | undefined>(undefined);
  const [beforeVideoUrl, setBeforeVideoUrl] = useState<string | undefined>(undefined);
  const [photoFile, setPhotoFile] = useState<File | undefined>(undefined);
  const [photoFileName, setPhotoFileName] = useState<string>('');
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [analyzingPhoto, setAnalyzingPhoto] = useState(false);
  const [aiResult, setAiResult] = useState<AiImageAnalysisResult | null>(null);
  const [invalidImageReason, setInvalidImageReason] = useState<string | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const nativeApp = isNativeApp();

  const nearbyDuplicates = useMemo(
    () => findNearbyDuplicates(complaints, latitude, longitude, category),
    [complaints, latitude, longitude, category]
  );

  const handleAreaChange = (selectedName: string) => {
    setWardArea(selectedName);
    const match = COIMBATORE_AREAS.find((a) => a.name === selectedName);
    if (match) {
      setLatitude(match.lat);
      setLongitude(match.lng);
      setGpsStatus(`Location centered on ${match.name}, Coimbatore`);
    }
  };

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation is not supported by your browser. Choose a Coimbatore area below.');
      return;
    }
    setGpsStatus('Detecting GPS coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setLatitude(lat);
        setLongitude(lng);
        const nearest = findNearestCoimbatoreArea(lat, lng);
        setWardArea(nearest.name);
        setGpsStatus(`GPS locked (${lat}, ${lng}) — nearest zone: ${nearest.name}`);
      },
      () => {
        setGpsStatus(
          'Unable to access browser GPS permission. Coordinates remain set to selected Coimbatore area.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const clearInvalidPhoto = (reason?: string) => {
    setBeforeImageUrl(undefined);
    setPhotoFile(undefined);
    setPhotoFileName('');
    setAiResult(null);
    setInvalidImageReason(
      reason ??
        'This image does not appear to show a civic issue. Please upload a clear photo of a pothole, garbage pile, streetlight, drainage, or public safety problem.'
    );
  };

  const runImageAnalysis = async (
    file: File | undefined,
    fileName: string
  ): Promise<AiImageAnalysisResult> => {
    setAnalyzingPhoto(true);
    try {
      const existingNotes = [title, description, address].filter((s) => s.trim().length > 0).join(' ');
      const result = await analyzeComplaintImage({
        file,
        fileName,
        existingNotes,
        wardArea,
      });
      if (!result.isValidCivicIssue) {
        clearInvalidPhoto(result.invalidReason);
      } else {
        setAiResult(result);
      }
      return result;
    } finally {
      setAnalyzingPhoto(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!user) {
      setPhotoError('Please sign in first to upload photo evidence.');
      setAuthModalOpen(true);
      return;
    }
    setPhotoError(null);
    setInvalidImageReason(null);
    try {
      const analysis = await runImageAnalysis(file, file.name);
      if (!analysis.isValidCivicIssue) {
        return;
      }
      const uploadedUrl = await uploadEvidenceFile(file, 'before');
      setPhotoFile(file);
      setPhotoFileName(file.name);
      setBeforeImageUrl(uploadedUrl);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Unable to upload photo.');
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!user) {
      setVideoError('Please sign in first to upload video evidence.');
      setAuthModalOpen(true);
      return;
    }
    setVideoError(null);
    setUploadingVideo(true);
    try {
      const uploadedUrl = await uploadEvidenceVideo(file, 'before-videos');
      setBeforeVideoUrl(uploadedUrl);
    } catch (err) {
      setVideoError(err instanceof Error ? err.message : 'Unable to upload video.');
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleApplyAiSuggestions = (overwriteText = false) => {
    if (!aiResult) return;
    if (overwriteText || !title.trim()) setTitle(aiResult.suggestedTitle);
    if (overwriteText || !description.trim()) setDescription(aiResult.suggestedDescription);
    setCategory(aiResult.suggestedCategory);
    setSeverity(aiResult.suggestedSeverity);
    setAiResult(null);
  };

  const handleApplyVoiceText = (result: VoiceParseResult) => {
    setDescription((prev) =>
      prev.trim() ? `${prev.trim()}\n${result.cleanedText}` : result.cleanedText
    );
    if (!title.trim()) {
      setTitle(result.suggestedTitle);
    }
    if (result.suggestedCategory !== 'other') {
      setCategory(result.suggestedCategory);
    }
    setSeverity(result.suggestedSeverity);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setSubmitting(true);
    try {
      await createComplaint({
        title,
        description,
        category,
        severity,
        contactPhone,
        contactEmail,
        latitude,
        longitude,
        address: address.trim() || `${wardArea}, Coimbatore`,
        wardArea,
        beforeImageUrl,
        beforeVideoUrl,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl sm:rounded-3xl border border-line bg-surface p-4 shadow-xs sm:p-8">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">{t.report.title}</h1>
        <p className="mt-1 text-sm text-ink-2">{t.report.subtitle}</p>

        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-primary/20 bg-primary-soft p-3.5 text-xs text-ink">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <span>{t.report.aiNote}</span>
        </div>

        {nearbyDuplicates.length > 0 && (
          <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div className="space-y-2 text-xs text-amber-900">
                <p className="font-semibold">{t.report.duplicateWarning}</p>
                <div className="flex flex-wrap gap-2">
                  {nearbyDuplicates.map((dup) => (
                    <button
                      key={dup.id}
                      type="button"
                      onClick={() => openPassport(dup.complaintCode)}
                      className="rounded-lg border border-amber-300 bg-surface px-2.5 py-1 font-semibold text-amber-900 hover:bg-amber-100"
                    >
                      {dup.complaintCode}: {dup.title} ({dup.supporterIds.length} supporters)
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-5">
          {/* AI Voice Complaint (Tamil & English) */}
          <VoiceRecorder wardArea={wardArea} onApplyVoiceText={handleApplyVoiceText} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wide text-ink">
                {t.report.issueTitle}
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Broken stormwater drain cover near Crosscut Road"
                className="mt-1.5 w-full rounded-xl border border-line px-3.5 py-2.5 text-base sm:text-sm focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-ink">
                {t.report.category}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
                className="mt-1.5 w-full rounded-xl border border-line px-3.5 py-2.5 text-base sm:text-sm focus:border-primary focus:outline-none"
              >
                {(Object.keys(t.categories) as ComplaintCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {t.categories[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-ink">
                {t.report.severity}
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as ComplaintSeverity)}
                className="mt-1.5 w-full rounded-xl border border-line px-3.5 py-2.5 text-base sm:text-sm focus:border-primary focus:outline-none"
              >
                {(Object.keys(t.severities) as ComplaintSeverity[]).map((sev) => (
                  <option key={sev} value={sev}>
                    {t.severities[sev]}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wide text-ink">
                {t.report.description}
              </label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the civic issue, exact landmark, and how it impacts residents or commuters..."
                className="mt-1.5 w-full rounded-xl border border-line px-3.5 py-2.5 text-base sm:text-sm focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-ink">
                {t.report.contactPhone}
              </label>
              <input
                type="tel"
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+91 98422 00000"
                className="mt-1.5 w-full rounded-xl border border-line px-3.5 py-2.5 text-base sm:text-sm focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-ink">
                {t.report.contactEmail}
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="citizen@example.com"
                className="mt-1.5 w-full rounded-xl border border-line px-3.5 py-2.5 text-base sm:text-sm focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Photo & Video Evidence */}
          <div className="rounded-xl border border-line bg-surface-2/70 p-4 space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wide text-ink">
              {nativeApp ? t.report.photoEvidence : t.report.photoEvidenceUpload} &amp; Video
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              {nativeApp && (
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-primary/40 bg-primary-soft px-4 py-2.5 text-xs font-semibold text-ink hover:opacity-90">
                  <Camera className="h-4 w-4 text-primary" />
                  <span>{analyzingPhoto ? 'Validating image...' : 'Click Photo (Camera)'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    disabled={analyzingPhoto}
                    onChange={(e) => void handleImageUpload(e)}
                    className="hidden"
                  />
                </label>
              )}

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-xs font-semibold text-ink hover:bg-surface-2">
                <Camera className="h-4 w-4 text-ink-2" />
                <span>{analyzingPhoto ? 'Validating image...' : 'Upload Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={analyzingPhoto}
                  onChange={(e) => void handleImageUpload(e)}
                  className="hidden"
                />
              </label>

              {nativeApp && (
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-tertiary/40 bg-surface px-4 py-2.5 text-xs font-semibold text-ink hover:bg-surface-2">
                  <Video className="h-4 w-4 text-tertiary" />
                  <span>{uploadingVideo ? 'Uploading video...' : 'Record Video (Camera)'}</span>
                  <input
                    type="file"
                    accept="video/*"
                    capture="environment"
                    disabled={uploadingVideo}
                    onChange={(e) => void handleVideoUpload(e)}
                    className="hidden"
                  />
                </label>
              )}

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-xs font-semibold text-ink hover:bg-surface-2">
                <Video className="h-4 w-4 text-ink-2" />
                <span>Upload Video (max 25 MB)</span>
                <input
                  type="file"
                  accept="video/*"
                  disabled={uploadingVideo}
                  onChange={(e) => void handleVideoUpload(e)}
                  className="hidden"
                />
              </label>

              {beforeImageUrl && (
                <>
                  <button
                    type="button"
                    disabled={analyzingPhoto}
                    onClick={() => void runImageAnalysis(photoFile, photoFileName)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    <span>{analyzingPhoto ? t.report.analyzingPhoto : t.report.analyzePhotoBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBeforeImageUrl(undefined);
                      setPhotoFile(undefined);
                      setPhotoFileName('');
                      setAiResult(null);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-surface px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove Photo
                  </button>
                </>
              )}

              {beforeVideoUrl && (
                <button
                  type="button"
                  onClick={() => setBeforeVideoUrl(undefined)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-surface px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove Video
                </button>
              )}
            </div>
            {photoError && (
              <p className="text-xs font-medium text-rose-600">{photoError}</p>
            )}
            {videoError && (
              <p className="text-xs font-medium text-rose-600">{videoError}</p>
            )}
            {beforeImageUrl && (
              <img
                src={beforeImageUrl}
                alt="Complaint preview"
                className="max-h-56 w-full rounded-xl border border-line object-cover"
              />
            )}
            {beforeVideoUrl && (
              <video
                src={beforeVideoUrl}
                controls
                preload="metadata"
                className="max-h-64 w-full rounded-xl border border-line bg-black"
              />
            )}

            {aiResult && (
              <div className="mt-3 rounded-xl border border-line bg-surface p-4 shadow-xs space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <span>{t.report.aiSuggestionsTitle}</span>
                  </div>
                  <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[10px] font-semibold text-primary">
                    {aiResult.source === 'gemini' ? 'Gemini Vision AI' : 'On-Device Visual Triage'} ·{' '}
                    {Math.round(aiResult.confidence * 100)}%
                  </span>
                </div>

                <div className="grid gap-2 text-xs text-ink sm:grid-cols-3">
                  <div className="rounded-lg bg-surface-2 p-2">
                    <p className="text-[10px] uppercase text-ink-2">{t.report.category}</p>
                    <p className="font-semibold text-ink">
                      {t.categories[aiResult.suggestedCategory]}
                    </p>
                  </div>
                  <div className="rounded-lg bg-surface-2 p-2">
                    <p className="text-[10px] uppercase text-ink-2">{t.report.severity}</p>
                    <p className="font-semibold text-ink">
                      {t.severities[aiResult.suggestedSeverity]}
                    </p>
                  </div>
                  <div className="rounded-lg bg-surface-2 p-2">
                    <p className="text-[10px] uppercase text-ink-2">
                      {t.report.recommendedDept}
                    </p>
                    <p className="font-semibold text-ink">
                      {aiResult.recommendedDepartmentName}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-ink-2">
                  <span className="font-semibold text-ink">{aiResult.suggestedTitle}:</span>{' '}
                  {aiResult.suggestedDescription}
                </p>

                <p className="rounded-lg bg-surface-2 px-3 py-2 text-[11px] text-ink-2">
                  <span className="font-semibold text-ink">Analysis basis:</span> {aiResult.reasoning}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleApplyAiSuggestions(false)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{t.report.applyAiBtn}</span>
                  </button>
                  {(title.trim() || description.trim()) && (
                    <button
                      type="button"
                      onClick={() => handleApplyAiSuggestions(true)}
                      className="rounded-full border border-line bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink hover:bg-primary-soft"
                    >
                      Replace Title &amp; Description Too
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setAiResult(null)}
                    className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-ink-2 hover:bg-surface-2"
                  >
                    {t.report.dismissAiBtn}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* GPS & Location */}
          <div className="rounded-xl border border-line bg-surface-2/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink">
                <MapPin className="h-4 w-4 text-rose-500" />
                <span>{t.report.gpsLocation}</span>
              </label>
              <button
                type="button"
                onClick={handleDetectGps}
                className="inline-flex items-center gap-1.5 rounded-lg bg-inverse px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
              >
                <LocateFixed className="h-3.5 w-3.5" />
                <span>{t.report.detectGps}</span>
              </button>
            </div>

            {gpsStatus && <p className="text-xs font-medium text-primary">{gpsStatus}</p>}

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-ink-2">
                  {t.report.selectArea}
                </label>
                <select
                  value={wardArea}
                  onChange={(e) => handleAreaChange(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-base sm:text-sm focus:border-primary focus:outline-none"
                >
                  {COIMBATORE_AREAS.map((area) => (
                    <option key={area.name} value={area.name}>
                      {language === 'ta' ? `${area.nameTa} (${area.name})` : area.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-2">Latitude</label>
                <input
                  type="number"
                  step="0.000001"
                  value={latitude}
                  onChange={(e) => setLatitude(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-base sm:text-sm focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-2">Longitude</label>
                <input
                  type="number"
                  step="0.000001"
                  value={longitude}
                  onChange={(e) => setLongitude(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-base sm:text-sm focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-2">{t.report.address}</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Near Flower Market Signal, DB Road, RS Puram"
                className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-base sm:text-sm focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-on-primary shadow-sm transition hover:opacity-90 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            <span>{submitting ? 'Submitting...' : t.report.submitBtn}</span>
          </button>
        </form>
      </div>

      {invalidImageReason && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="invalid-image-title"
          onClick={() => setInvalidImageReason(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-rose-500/30 bg-surface p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-rose-500">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h2 id="invalid-image-title" className="text-base font-bold text-ink">
                    Invalid Image Detected
                  </h2>
                  <p className="text-xs text-ink-2">
                    Only real-world civic issue photos are accepted.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInvalidImageReason(null)}
                aria-label="Close invalid image popup"
                className="rounded-lg p-1 text-ink-2 hover:bg-surface-2 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3.5 py-3 text-xs leading-relaxed text-ink">
              {invalidImageReason}
            </p>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setInvalidImageReason(null)}
                className="rounded-full bg-primary px-5 py-2 text-xs font-semibold text-on-primary transition hover:opacity-90"
              >
                OK, Upload Another Photo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
