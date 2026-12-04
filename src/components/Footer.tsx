import React from 'react';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { setActiveView, toggleLanguage, language, theme, toggleTheme } = useApp();

  return (
    <footer className="mt-12 border-t border-line bg-surface-2">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="flex flex-col gap-2.5 text-sm">
            <h3 className="font-semibold text-ink">Platform</h3>
            <button
              type="button"
              onClick={() => setActiveView('map')}
              className="text-left text-ink-2 hover:text-ink"
            >
              Explore Issues
            </button>
            <button
              type="button"
              onClick={() => setActiveView('map')}
              className="text-left text-ink-2 hover:text-ink"
            >
              Live Map
            </button>
            <button
              type="button"
              onClick={() => setActiveView('insights')}
              className="text-left text-ink-2 hover:text-ink"
            >
              Namma Area Insights
            </button>
          </div>

          <div className="flex flex-col gap-2.5 text-sm">
            <h3 className="font-semibold text-ink">Community</h3>
            <button
              type="button"
              onClick={() => setActiveView('insights')}
              className="text-left text-ink-2 hover:text-ink"
            >
              Tamil Nadu Voice
            </button>
            <button
              type="button"
              onClick={() => setActiveView('passport')}
              className="text-left text-ink-2 hover:text-ink"
            >
              Problem Passport
            </button>
            <button
              type="button"
              onClick={() => setActiveView('dashboard')}
              className="text-left text-ink-2 hover:text-ink"
            >
              Citizen Dashboard
            </button>
          </div>

          <div className="flex flex-col gap-2.5 text-sm">
            <h3 className="font-semibold text-ink">Resources</h3>
            <button
              type="button"
              onClick={() => setActiveView('how_it_works')}
              className="text-left text-ink-2 hover:text-ink"
            >
              How It Works &amp; FAQ
            </button>
            <button
              type="button"
              onClick={() => setActiveView('about')}
              className="text-left text-ink-2 hover:text-ink"
            >
              About Fix My City
            </button>
            <button
              type="button"
              onClick={() => setActiveView('admin')}
              className="text-left text-ink-2 hover:text-ink"
            >
              Admin &amp; Departments
            </button>
          </div>

          <div className="flex flex-col gap-2.5 text-sm">
            <h3 className="font-semibold text-ink">Language &amp; Region</h3>
            <span className="text-ink-2">Coimbatore, Tamil Nadu</span>
            <button
              type="button"
              onClick={toggleLanguage}
              className="text-left font-medium text-primary hover:underline"
            >
              {language === 'en' ? 'Switch to தமிழ்' : 'Switch to English'}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="text-left font-medium text-ink hover:text-primary"
            >
              {theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-xs text-ink-2">
          <p>2026 Fix My City. Civic reporting platform for Coimbatore.</p>
          <span className="font-semibold">English · தமிழ்</span>
        </div>
      </div>
    </footer>
  );
};
