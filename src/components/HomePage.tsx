import React, { useMemo } from 'react';
import {
  BarChart3,
  Camera,
  ChevronDown,
  Globe,
  Info,
  Languages,
  MapPin,
  QrCode,
  Target,
  TaskAltIcon,
  Users,
} from './HomeIcons';
import { useApp } from '../context/AppContext';

const FAQ_ITEMS = [
  {
    q: 'Is Fix My City an official government app?',
    a: 'Fix My City is an independent civic-tech platform built for Coimbatore residents to document, track, and collaborate on neighborhood infrastructure issues transparently.',
    defaultOpen: true,
  },
  {
    q: 'How do I report a pothole or garbage pile?',
    a: 'Click Report a Problem, capture or upload a photo (with optional AI category & severity triage), detect your GPS location on the Coimbatore map, and submit in English or Tamil.',
  },
  {
    q: 'How are complaints tracked and assigned?',
    a: 'Every submission receives a unique FMC Problem Passport ID. Administrators verify reports and assign them to the responsible department (Roads, Solid Waste, Water & Drainage, Streetlights, or Public Safety).',
  },
  {
    q: 'How long does it take for a status to update?',
    a: 'Every step—submission, verification, department assignment, field work in progress, and Before & After resolution proof—is logged in real time on your Problem Passport and triggers notification alerts.',
  },
  {
    q: 'Can I use the platform in Tamil?',
    a: 'Yes. Fix My City supports full bilingual access in English and Tamil across navigation, dashboards, surveys, and Tamil/English voice-to-text complaint dictation.',
  },
  {
    q: 'How are active areas and resolution stats calculated?',
    a: 'Our Namma Area Insights dashboard aggregates live verified complaints, resolution rates, and separate Tamil Nadu People’s Voice Survey 2026 responses across Coimbatore neighborhoods.',
  },
];

export const HomePage: React.FC = () => {
  const { complaints, user, setActiveView, setAuthModalOpen } = useApp();

  const stats = useMemo(() => {
    const valid = complaints.filter((c) => c.status !== 'rejected' && c.status !== 'duplicate');
    const total = valid.length;
    const resolved = valid.filter((c) => c.status === 'resolved').length;
    const inProgress = valid.filter((c) =>
      ['submitted', 'verified', 'assigned', 'in_progress', 'reopened'].includes(c.status)
    ).length;
    const activeAreas = new Set(valid.map((c) => c.wardArea)).size;
    return { total, resolved, inProgress, activeAreas };
  }, [complaints]);

  return (
    <div className="flex flex-col gap-12 pb-6">
      {/* 1. Hero */}
      <section>
        <div className="relative flex min-h-[380px] items-center overflow-hidden rounded-2xl border border-line bg-inverse text-on-inverse shadow-sm sm:min-h-[480px] sm:rounded-3xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(244,76,38,0.28),transparent_48%),radial-gradient(circle_at_bottom_left,rgba(0,174,150,0.24),transparent_52%)]"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 320"
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-44 w-full opacity-15"
            preserveAspectRatio="none"
          >
            <path
              fill="#FFFFFF"
              d="M0,320 L0,220 L70,220 L70,150 L130,150 L130,240 L190,240 L190,110 L260,110 L260,210 L330,210 L330,170 L410,170 L410,250 L480,250 L480,90 L560,90 L560,230 L640,230 L640,140 L720,140 L720,210 L810,210 L810,120 L890,120 L890,240 L970,240 L970,160 L1050,160 L1050,225 L1130,225 L1130,180 L1200,180 L1200,320 Z"
            />
          </svg>

          <div className="relative z-10 flex max-w-2xl flex-col gap-4 p-5 sm:gap-5 sm:p-10 lg:p-12">
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-surface px-3.5 py-1.5 text-ink shadow-xs sm:px-4">
              <Globe className="h-4 w-4 shrink-0 text-tertiary" />
              <span className="text-[11px] font-semibold sm:text-xs">
                Your City. Your Voice. Your Responsibility.
              </span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-balance sm:text-5xl sm:leading-[1.12]">
              Let&apos;s Make Our City Better. Together.
            </h1>
            <p className="max-w-xl text-sm text-slate-200 sm:text-lg">
              See a problem in your neighbourhood? Report it, track its progress, and help build a
              cleaner, safer, smarter Coimbatore.
            </p>

            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <button
                type="button"
                onClick={() => (user ? setActiveView('report') : setAuthModalOpen(true))}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary shadow-sm transition hover:opacity-90 sm:w-auto"
              >
                <MapPin className="h-4 w-4" />
                <span>Report an Issue</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveView('map')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-surface px-6 py-3 text-sm font-semibold text-ink transition hover:bg-surface-2 sm:w-auto"
              >
                <Target className="h-4 w-4 text-primary" />
                <span>Explore City Map</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs font-semibold text-slate-200 sm:gap-5 sm:pt-2">
              <span className="inline-flex items-center gap-1.5">
                <Camera className="h-4 w-4 text-tertiary" />
                Report Civic Issues
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Target className="h-4 w-4 text-tertiary" />
                Track Every Complaint
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-tertiary" />
                Make Community Impact
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. How Fix My City Works */}
      <section className="flex flex-col gap-5">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            How Fix My City Works
          </h2>
          <p className="mt-1 text-base text-ink-2">
            Three simple steps to make your neighbourhood heard across Coimbatore.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <article className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6 shadow-xs">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-primary">
              <Camera className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold text-ink">Report Civic Issue</h3>
            <p className="text-sm text-ink-2">
              Upload a geo-tagged photo, dictate in English or Tamil, and select your Coimbatore
              zone to log a complaint instantly.
            </p>
          </article>

          <article className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6 shadow-xs">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-primary">
              <QrCode className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold text-ink">Track Every Complaint</h3>
            <p className="text-sm text-ink-2">
              Follow your unique Problem Passport ID as community support, admin verification, and
              department updates roll in.
            </p>
          </article>

          <article className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6 shadow-xs">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-primary">
              <TaskAltIcon className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold text-ink">Verify Resolution</h3>
            <p className="text-sm text-ink-2">
              Inspect Before &amp; After photographic proof with our interactive slider and rate the
              completed work.
            </p>
          </article>
        </div>
      </section>

      {/* 3. Live Community Impact Stats */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-bold tracking-tight text-ink">Community Impact</h2>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3.5 py-1 text-xs font-semibold text-ink-2">
            Live Data · Coimbatore Zones
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <article className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-2">Total complaints</span>
              <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-ink">
                Live
              </span>
            </div>
            <p className="text-3xl font-bold tabular-nums text-ink">{stats.total}</p>
            <p className="text-xs text-ink-2">Logged across Coimbatore</p>
          </article>

          <article className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-2">Resolved complaints</span>
              <span className="rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-semibold text-success">
                Verified
              </span>
            </div>
            <p className="text-3xl font-bold tabular-nums text-ink">{stats.resolved}</p>
            <p className="text-xs text-ink-2">Completed with proof</p>
          </article>

          <article className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-2">In progress</span>
              <span className="rounded-full bg-warning/15 px-2 py-0.5 text-[11px] font-semibold text-warning">
                Active
              </span>
            </div>
            <p className="text-3xl font-bold tabular-nums text-ink">{stats.inProgress}</p>
            <p className="text-xs text-ink-2">Under review or field work</p>
          </article>

          <article className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-2">Active areas</span>
              <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-ink">
                Zones
              </span>
            </div>
            <p className="text-3xl font-bold tabular-nums text-ink">{stats.activeAreas}</p>
            <p className="text-xs text-ink-2">Neighbourhoods represented</p>
          </article>
        </div>
      </section>

      {/* 4. About Block */}
      <section className="rounded-3xl border border-line bg-surface-2 p-7 sm:p-9">
        <h2 className="text-2xl font-bold tracking-tight text-ink">
          About Our Civic Platform
        </h2>
        <p className="mt-2 max-w-3xl text-base text-ink-2">
          Fix My City is a bilingual civic-tech reporting initiative dedicated exclusively to
          Coimbatore, Tamil Nadu. We empower residents to document local infrastructure challenges,
          from unmanaged garbage to damaged streetlights, and foster transparent resolution
          tracking.
        </p>
        <ul className="mt-5 grid gap-4 md:grid-cols-3">
          <li className="flex items-start gap-2.5 text-sm text-ink">
            <Languages className="mt-0.5 h-5 w-5 shrink-0 text-tertiary" />
            <span>Supports bilingual access in English and Tamil across all modules</span>
          </li>
          <li className="flex items-start gap-2.5 text-sm text-ink">
            <BarChart3 className="mt-0.5 h-5 w-5 shrink-0 text-tertiary" />
            <span>Tracks live ward-wise metrics and People&apos;s Voice Survey analytics</span>
          </li>
          <li className="flex items-start gap-2.5 text-sm text-ink">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-tertiary" />
            <span>AI triage suggestions require citizen confirmation prior to submission</span>
          </li>
        </ul>
      </section>

      {/* 5. FAQ Accordion */}
      <section className="flex flex-col gap-5">
        <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Frequently Asked Questions
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {FAQ_ITEMS.map((item) => (
            <details
              key={item.q}
              open={item.defaultOpen}
              className="group rounded-2xl border border-line bg-surface p-5 shadow-xs"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-base font-semibold text-ink">
                <span>{item.q}</span>
                <ChevronDown className="h-5 w-5 shrink-0 text-ink-2 transition group-open:rotate-180" />
              </summary>
              <p className="mt-2.5 text-sm text-ink-2">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
};
