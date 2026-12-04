import React from 'react';
import { BarChart3, Languages, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AboutPage: React.FC = () => {
  const { complaints } = useApp();

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8 py-4">
      <section className="flex flex-col gap-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          About Fix My City
        </h1>
        <p className="max-w-2xl text-base text-ink-2">
          Your City. Your Voice. Your Responsibility. A bilingual civic reporting platform dedicated
          to Coimbatore, Tamil Nadu.
        </p>
      </section>

      <article className="flex flex-col gap-8 rounded-3xl border border-line bg-surface p-8 shadow-xs">
        <section className="flex flex-col gap-2">
          <h2 className="text-2xl font-bold text-ink">Our Vision for Coimbatore</h2>
          <p className="max-w-3xl text-base text-ink-2">
            Fix My City is a civic-tech platform dedicated to Coimbatore, Tamil Nadu. We empower
            residents to document neighbourhood issues, track local progress through Problem
            Passports, and collaborate with civic departments to improve urban quality of life.
          </p>
        </section>

        <section className="flex flex-col gap-3 border-t border-line pt-6">
          <h2 className="text-2xl font-bold text-ink">Transparent &amp; Bilingual Accountability</h2>
          <p className="max-w-3xl text-base text-ink-2">
            Every report enters an auditable lifecycle—from citizen submission and duplicate
            detection to official verification, department assignment, and Before &amp; After
            resolution proof.
          </p>

          <ul className="flex flex-col gap-3 pt-2 text-sm text-ink">
            <li className="flex items-start gap-2.5">
              <Languages className="mt-0.5 h-5 w-5 shrink-0 text-tertiary" />
              <span>
                Supports bilingual access in English and Tamil across all reporting tools and
                voice dictation
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <BarChart3 className="mt-0.5 h-5 w-5 shrink-0 text-tertiary" />
              <span>
                Tracks {complaints.length} live civic complaints alongside area-wise analytics and
                the People&apos;s Voice Survey
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-tertiary" />
              <span>
                Protects citizen privacy with role-based Supabase Row Level Security and
                consent-based alert channels
              </span>
            </li>
          </ul>
        </section>
      </article>
    </div>
  );
};
