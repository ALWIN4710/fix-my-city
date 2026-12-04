import React from 'react';
import { Camera, CheckCircle2, QrCode, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const HowItWorksPage: React.FC = () => {
  const { setActiveView } = useApp();

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8 py-4">
      <section className="flex flex-col gap-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          How It Works
        </h1>
        <p className="max-w-2xl text-base text-ink-2">
          Learn the three simple steps to report, track, and verify neighborhood problems on Fix My
          City.
        </p>
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        <article className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6 shadow-xs">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-primary">
            <Camera className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-semibold text-ink">1. Report</h2>
          <p className="text-sm text-ink-2">
            Upload a photo and GPS location, or speak your issue in English or Tamil.
          </p>
        </article>

        <article className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6 shadow-xs">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-primary">
            <QrCode className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-semibold text-ink">2. Track</h2>
          <p className="text-sm text-ink-2">
            Follow your complaint using a unique Problem Passport ID as it is verified and assigned.
          </p>
        </article>

        <article className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6 shadow-xs">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-primary">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-semibold text-ink">3. Resolve</h2>
          <p className="text-sm text-ink-2">
            View department progress updates and Before &amp; After photographic resolution proof.
          </p>
        </article>
      </section>

      <article className="flex flex-col gap-4 rounded-3xl border border-line bg-surface p-8 shadow-xs">
        <h2 className="text-2xl font-bold text-ink">Empowering Coimbatore Citizens</h2>
        <p className="max-w-3xl text-base text-ink-2">
          Fix My City provides a transparent platform for residents across Coimbatore to document
          civic issues and monitor their progress. By combining user-submitted photographs with
          precise geolocation and Problem Passports, our system creates an auditable record of
          neighborhood needs.
        </p>

        <ul className="flex flex-col gap-3 pt-2 text-sm text-ink">
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-tertiary" />
            <span>
              Report any civic issue by uploading a geo-tagged photo with AI-assisted category
              suggestions
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-tertiary" />
            <span>
              Track progress instantly using the unique FMC Problem Passport ID assigned to your
              complaint
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-tertiary" />
            <span>
              Verify resolution through department updates and photographic proof uploaded upon
              completion
            </span>
          </li>
        </ul>

        <div className="flex flex-wrap items-center gap-3 pt-4">
          <button
            type="button"
            onClick={() => setActiveView('report')}
            className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary transition hover:opacity-90"
          >
            Report a Problem
          </button>
          <button
            type="button"
            onClick={() => setActiveView('passport')}
            className="rounded-full border border-line bg-surface-2 px-6 py-3 text-sm font-semibold text-ink transition hover:bg-primary-soft"
          >
            Track a Complaint
          </button>
        </div>
      </article>
    </div>
  );
};
