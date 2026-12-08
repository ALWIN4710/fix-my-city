import React from 'react';
import { Database, MapPin } from 'lucide-react';
import { AboutPage } from './components/AboutPage';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal } from './components/AuthModal';
import { CitizenDashboard } from './components/CitizenDashboard';
import { CityMap } from './components/CityMap';
import { ComplaintForm } from './components/ComplaintForm';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { HowItWorksPage } from './components/HowItWorksPage';
import { InsightsHub } from './components/InsightsHub';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Navbar } from './components/Navbar';
import { ProblemPassport } from './components/ProblemPassport';
import { AppProvider, useApp } from './context/AppContext';
import { isSupabaseConfigured } from './lib/supabase';

const SupabaseSetupNotice: React.FC = () => (
  <div className="mx-auto max-w-2xl rounded-2xl border border-line bg-surface p-8 shadow-xs">
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-primary">
        <Database className="h-5 w-5" />
      </div>
      <div>
        <h1 className="text-xl font-bold text-ink">Supabase Configuration Required</h1>
        <p className="text-xs text-ink-2">
          Connect your Supabase project to activate FIX MY CITY.
        </p>
      </div>
    </div>

    <ol className="mt-5 list-decimal space-y-2 pl-5 text-sm text-ink">
      <li>
        Run <code className="rounded bg-surface-2 px-1.5 py-0.5 text-xs">supabase/migrations/001_initial_schema.sql</code>{' '}
        and <code className="rounded bg-surface-2 px-1.5 py-0.5 text-xs">002_surveys_and_notifications.sql</code> in your Supabase SQL Editor.
      </li>
      <li>
        Copy <code className="rounded bg-surface-2 px-1.5 py-0.5 text-xs">.env.example</code> to{' '}
        <code className="rounded bg-surface-2 px-1.5 py-0.5 text-xs">.env.local</code> and add{' '}
        <code className="rounded bg-surface-2 px-1.5 py-0.5 text-xs">VITE_SUPABASE_URL</code> and{' '}
        <code className="rounded bg-surface-2 px-1.5 py-0.5 text-xs">VITE_SUPABASE_ANON_KEY</code>.
      </li>
      <li>
        Restart <code className="rounded bg-surface-2 px-1.5 py-0.5 text-xs">npm run dev</code>.
      </li>
    </ol>
  </div>
);

const MainShell: React.FC = () => {
  const {
    activeView,
    loading,
    errorBanner,
    retryBootstrap,
    user,
    setActiveView,
    setAuthModalOpen,
  } = useApp();

  const showFloatingReport =
    isSupabaseConfigured && (activeView === 'map' || activeView === 'dashboard');

  return (
    <div className="flex min-h-screen flex-col bg-background pb-20 text-ink md:pb-0">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-4 sm:px-6 sm:py-6">
        {errorBanner && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-xs font-medium text-danger">
            <span>
              Connection Error: {errorBanner}. Make sure your device/emulator has internet &amp; DNS access.
            </span>
            <button
              type="button"
              onClick={() => void retryBootstrap()}
              className="rounded-lg border border-danger/40 bg-surface px-3 py-1 font-semibold text-danger hover:bg-danger/10"
            >
              Retry
            </button>
          </div>
        )}
        {!isSupabaseConfigured ? (
          <SupabaseSetupNotice />
        ) : loading ? (
          <div className="flex h-64 items-center justify-center rounded-2xl border border-line bg-surface text-sm text-ink-2">
            Loading FIX MY CITY platform...
          </div>
        ) : (
          <>
            {activeView === 'home' && <HomePage />}
            {activeView === 'dashboard' && <CitizenDashboard />}
            {activeView === 'report' && <ComplaintForm />}
            {activeView === 'map' && <CityMap />}
            {activeView === 'passport' && <ProblemPassport />}
            {activeView === 'insights' && <InsightsHub />}
            {activeView === 'how_it_works' && <HowItWorksPage />}
            {activeView === 'about' && <AboutPage />}
            {activeView === 'admin' && <AdminDashboard />}
          </>
        )}
      </main>

      {showFloatingReport && (
        <div className="fixed bottom-6 right-6 z-30 hidden md:block">
          <button
            type="button"
            onClick={() => (user ? setActiveView('report') : setAuthModalOpen(true))}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-lg transition hover:opacity-95"
          >
            <MapPin className="h-4 w-4" />
            <span>Report an Issue</span>
          </button>
        </div>
      )}

      <Footer />
      <MobileBottomNav />
      <AuthModal />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainShell />
    </AppProvider>
  );
}

export default App;
