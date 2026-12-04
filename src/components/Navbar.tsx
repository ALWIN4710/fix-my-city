import React, { useState } from 'react';
import {
  Bell,
  Languages,
  LogOut,
  Menu,
  Moon,
  Sun,
  UserCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AppView } from '../types/domain';

export const Navbar: React.FC = () => {
  const {
    user,
    language,
    theme,
    t,
    activeView,
    setActiveView,
    openNotifications,
    toggleLanguage,
    toggleTheme,
    notifications,
    setAuthModalOpen,
    signOut,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const navItems: Array<{ id: AppView; label: string }> = [
    { id: 'home', label: t.nav.home },
    ...(user ? [{ id: 'dashboard' as AppView, label: t.nav.dashboard }] : []),
    { id: 'map', label: t.nav.map },
    { id: 'report', label: t.nav.report },
    { id: 'passport', label: t.nav.passport },
    { id: 'insights', label: t.nav.insights },
    { id: 'how_it_works', label: t.nav.howItWorks },
    { id: 'about', label: t.nav.about },
    ...(user?.role === 'admin' || user?.role === 'department'
      ? [{ id: 'admin' as AppView, label: t.nav.admin }]
      : []),
  ];

  const handleNav = (id: AppView) => {
    setActiveView(id);
    setMobileOpen(false);
  };

  return (
    <div className="sticky top-0 z-30 w-full px-3 pt-3 sm:px-6">
      <header className="mx-auto max-w-7xl rounded-full border border-line bg-surface/95 px-4 py-2 shadow-md backdrop-blur sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex shrink-0 items-center text-left"
          >
            <img
              src="/logo.png"
              alt={t.appName}
              className="h-14 w-auto object-contain transition sm:h-16 dark:rounded-2xl dark:bg-white dark:px-2.5 dark:py-0.5"
            />
          </button>

          <nav className="hidden items-center gap-4 xl:flex" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`whitespace-nowrap border-b-2 pb-0.5 text-sm font-semibold transition ${
                    active
                      ? 'border-primary text-ink'
                      : 'border-transparent text-ink-2 hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="rounded-full border border-line bg-surface-2 p-2 text-ink hover:bg-primary-soft"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-warning" />
              ) : (
                <Moon className="h-4 w-4 text-ink-2" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleLanguage}
              title="Switch Language (English / Tamil)"
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-primary-soft"
            >
              <Languages className="h-3.5 w-3.5 text-primary" />
              <span>{language === 'en' ? 'தமிழ்' : 'English'}</span>
            </button>

            {user && (
              <button
                type="button"
                onClick={openNotifications}
                className="relative rounded-full border border-line bg-surface p-2 text-ink-2 hover:bg-surface-2 hover:text-ink"
                title="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-danger text-[10px] font-bold text-on-danger">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}

            {user ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-2 px-3 py-1.5 text-left hover:bg-primary-soft"
                >
                  <UserCheck className="h-4 w-4 text-primary" />
                  <div className="hidden sm:block">
                    <p className="max-w-[120px] truncate text-xs font-semibold text-ink">
                      {user.fullName}
                    </p>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-primary">
                      {t.roles[user.role]}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  title={t.auth.signOut}
                  className="rounded-full border border-line p-2 text-ink-2 hover:bg-primary-soft hover:text-danger"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-on-primary shadow-xs transition hover:opacity-90 sm:text-sm"
              >
                <span>Get Started</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="rounded-full border border-line p-2 text-ink xl:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-line pt-3 xl:hidden">
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-2 text-ink-2 hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </header>
    </div>
  );
};
