import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COIMBATORE_AREAS } from '../lib/utils';

export const AuthModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, t, signIn, registerCitizen } = useApp();

  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [wardArea, setWardArea] = useState(COIMBATORE_AREAS[0].name);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      if (mode === 'signin') {
        const err = await signIn(email, password);
        if (err) setError(err);
      } else {
        const res = await registerCitizen({ fullName, email, password, phone, wardArea });
        if (res.error) setError(res.error);
        if (res.info) setInfo(res.info);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Network error. Please check your internet connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse/55 p-3 backdrop-blur-sm sm:p-4">
      <div className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line bg-surface p-5 shadow-2xl sm:rounded-3xl sm:p-7">
        <button
          type="button"
          onClick={() => setAuthModalOpen(false)}
          className="absolute right-4 top-4 rounded-full p-1.5 text-ink-2 hover:bg-surface-2 hover:text-ink"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          <img
            src="/logo.png"
            alt={t.appName}
            className="mb-3 h-16 w-auto object-contain sm:h-20 dark:rounded-2xl dark:bg-white dark:px-3 dark:py-1"
          />
          <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-primary">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h2 className="text-2xl font-bold text-ink">
            {mode === 'signin' ? 'Access Your Fix My City Account' : t.auth.register}
          </h2>
          <p className="mt-1 text-sm text-ink-2">{t.auth.welcomeBack}</p>
        </div>

        <div className="mt-5 grid grid-cols-2 rounded-full border border-line bg-surface-2 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
              setInfo(null);
            }}
            className={`rounded-full py-2 text-xs font-semibold transition ${
              mode === 'signin' ? 'bg-surface text-ink shadow-xs' : 'text-ink-2 hover:text-ink'
            }`}
          >
            {t.auth.signIn}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
              setInfo(null);
            }}
            className={`rounded-full py-2 text-xs font-semibold transition ${
              mode === 'register' ? 'bg-surface text-ink shadow-xs' : 'text-ink-2 hover:text-ink'
            }`}
          >
            {t.auth.register}
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-3.5">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-ink">{t.auth.fullName}</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-base sm:text-sm text-ink placeholder:text-ink-2 focus:border-primary focus:bg-surface focus:outline-none"
                  placeholder="e.g. Karthik Subramanian"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-ink">{t.auth.phone}</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-base sm:text-sm text-ink placeholder:text-ink-2 focus:border-primary focus:bg-surface focus:outline-none"
                    placeholder="+91 98422 00000"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink">{t.auth.wardArea}</label>
                  <select
                    value={wardArea}
                    onChange={(e) => setWardArea(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-base sm:text-sm text-ink focus:border-primary focus:bg-surface focus:outline-none"
                  >
                    {COIMBATORE_AREAS.map((area) => (
                      <option key={area.name} value={area.name}>
                        {area.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-ink">{t.auth.email}</label>
            <div className="relative mt-1 flex items-center">
              <Mail className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface-2 py-2.5 pl-10 pr-3.5 text-base sm:text-sm text-ink placeholder:text-ink-2 focus:border-primary focus:bg-surface focus:outline-none"
                placeholder="karthik.rs@coimbatore.in"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink">{t.auth.password}</label>
            <div className="relative mt-1 flex items-center">
              <Lock className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface-2 py-2.5 pl-10 pr-10 text-base sm:text-sm text-ink placeholder:text-ink-2 focus:border-primary focus:bg-surface focus:outline-none"
                placeholder="Enter your password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Toggle password visibility"
                className="absolute right-3 text-ink-2 hover:text-ink"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs font-medium text-danger">
              {error}
            </div>
          )}

          {info && (
            <div className="rounded-xl border border-success/30 bg-success/10 px-3.5 py-2.5 text-xs font-medium text-success">
              {info}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition hover:opacity-90 disabled:opacity-60"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'signin'
                ? 'Sign In to Fix My City'
                : t.auth.register}
          </button>

          <p className="pt-1 text-center text-xs text-ink-2">
            Secured with Supabase Auth · Coimbatore Civic Platform
          </p>
        </form>
      </div>
    </div>
  );
};
