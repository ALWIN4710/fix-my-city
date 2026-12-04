import React from 'react';
import {
  BarChart3,
  FilePlus2,
  Home,
  LayoutDashboard,
  MapPinned,
  ShieldCheck,
  Ticket,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AppView } from '../types/domain';

export const MobileBottomNav: React.FC = () => {
  const { user, activeView, setActiveView } = useApp();

  const isStaff = user?.role === 'admin' || user?.role === 'department';

  const tabs: Array<{ id: AppView; label: string; icon: React.ReactNode; primary?: boolean }> = [
    { id: 'home', label: 'Home', icon: <Home className="h-4 w-4" /> },
    { id: 'map', label: 'Map', icon: <MapPinned className="h-4 w-4" /> },
    { id: 'report', label: 'Report', icon: <FilePlus2 className="h-4 w-4" />, primary: true },
    { id: 'passport', label: 'Passport', icon: <Ticket className="h-4 w-4" /> },
    isStaff
      ? { id: 'admin', label: 'Ops', icon: <ShieldCheck className="h-4 w-4" /> }
      : user
        ? { id: 'dashboard', label: 'Hub', icon: <LayoutDashboard className="h-4 w-4" /> }
        : { id: 'insights', label: 'Insights', icon: <BarChart3 className="h-4 w-4" /> },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-line bg-surface/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-center gap-1">
        {tabs.map((tab) => {
          const active = activeView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveView(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                tab.primary
                  ? 'bg-primary text-on-primary shadow-xs'
                  : active
                    ? 'bg-primary-soft text-primary'
                    : 'text-ink-2 hover:text-ink'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
