import React from 'react';
import { Database } from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal } from './components/AuthModal';
import { CitizenDashboard } from './components/CitizenDashboard';
import { CityMap } from './components/CityMap';
import { ComplaintForm } from './components/ComplaintForm';
import { InsightsHub } from './components/InsightsHub';
import { Navbar } from './components/Navbar';
import { ProblemPassport } from './components/ProblemPassport';
import { AppProvider, useApp } from './context/AppContext';
import { isSupabaseConfigured } from './lib/supabase';

const SupabaseSetupNotice: React.FC = () => (
  <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        <Database className="h-5 w-5" />
      </div>
      <div>
        <h1 className="text-xl font-bold text-slate-900">Supabase Configuration Required</h1>
        <p className="text-xs text-slate-500">
          Connect your Supabase project to activate FIX MY CITY.
        </p>
      </div>
    </div>

    <ol className="mt-5 list-decimal space-y-2 pl-5 text-sm text-slate-700">
      <li>
        Run <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">supabase/migrations/001_initial_schema.sql</code>{' '}
        and <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">002_surveys_and_notifications.sql</code> in your Supabase SQL Editor.
      </li>
      <li>
        Copy <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">.env.example</code> to{' '}
        <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">.env.local</code> and add{' '}
        <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">VITE_SUPABASE_URL</code> and{' '}
        <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">VITE_SUPABASE_ANON_KEY</code>.
      </li>
      <li>
        Restart <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">npm run dev</code>.
      </li>
    </ol>
  </div>
);

const MainShell: React.FC = () => {
  const { activeView, loading, errorBanner } = useApp();

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {errorBanner && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            Supabase Error: {errorBanner}
          </div>
        )}
        {!isSupabaseConfigured ? (
          <SupabaseSetupNotice />
        ) : loading ? (
          <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500">
            Loading FIX MY CITY platform...
          </div>
        ) : (
          <>
            {activeView === 'dashboard' && <CitizenDashboard />}
            {activeView === 'report' && <ComplaintForm />}
            {activeView === 'map' && <CityMap />}
            {activeView === 'passport' && <ProblemPassport />}
            {activeView === 'insights' && <InsightsHub />}
            {activeView === 'admin' && <AdminDashboard />}
          </>
        )}
      </main>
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
