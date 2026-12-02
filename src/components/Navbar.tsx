import React from 'react';
import {
  BarChart3,
  Bell,
  FilePlus2,
  Languages,
  LayoutDashboard,
  LogIn,
  LogOut,
  MapPinned,
  ShieldCheck,
  Ticket,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AppView } from '../types/domain';

export const Navbar: React.FC = () => {
  const {
    user,
    language,
    t,
    activeView,
    setActiveView,
    openNotifications,
    toggleLanguage,
    notifications,
    setAuthModalOpen,
    signOut,
  } = useApp();

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const navItems: Array<{ id: AppView; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: t.nav.dashboard, icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'report', label: t.nav.report, icon: <FilePlus2 className="h-4 w-4" /> },
    { id: 'map', label: t.nav.map, icon: <MapPinned className="h-4 w-4" /> },
    { id: 'passport', label: t.nav.passport, icon: <Ticket className="h-4 w-4" /> },
    { id: 'insights', label: t.nav.insights, icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'admin', label: t.nav.admin, icon: <ShieldCheck className="h-4 w-4" /> },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <button
          type="button"
          onClick={() => setActiveView('dashboard')}
          className="flex items-center text-left"
        >
          <img
            src="/logo.png"
            alt={t.appName}
            className="h-16 w-auto object-contain sm:h-20"
          />
        </button>

        <nav className="flex flex-wrap items-center gap-1">
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLanguage}
            title="Switch Language (English / Tamil)"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Languages className="h-3.5 w-3.5 text-blue-600" />
            <span>{language === 'en' ? 'தமிழ்' : 'English'}</span>
          </button>

          {user && (
            <button
              type="button"
              onClick={openNotifications}
              className="relative rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
          )}

          {user ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-left hover:bg-slate-100"
              >
                <UserCheck className="h-4 w-4 text-blue-600" />
                <div className="hidden sm:block">
                  <p className="max-w-[140px] truncate text-xs font-semibold text-slate-900">
                    {user.fullName}
                  </p>
                  <p className="text-[10px] font-medium uppercase tracking-wide text-blue-700">
                    {t.roles[user.role]}
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => void signOut()}
                title={t.auth.signOut}
                className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>{t.auth.signIn}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
