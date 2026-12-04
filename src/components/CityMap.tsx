import L from 'leaflet';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Filter, MapPin, Search, Ticket } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  COIMBATORE_CENTER,
  STATUS_BADGE_CLASSES,
  STATUS_COLORS,
} from '../lib/utils';
import type { Complaint, ComplaintCategory, ComplaintStatus } from '../types/domain';

export const CityMap: React.FC = () => {
  const { complaints, t, openPassport } = useApp();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ComplaintCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | 'all'>('all');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const visibleComplaints = useMemo(() => {
    const q = search.trim().toLowerCase();
    return complaints.filter((c) => {
      if (c.status === 'rejected') return false;
      if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.complaintCode.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.wardArea.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q)
      );
    });
  }, [complaints, search, categoryFilter, statusFilter]);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [COIMBATORE_CENTER.lat, COIMBATORE_CENTER.lng],
      zoom: 12,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = layerGroupRef.current;
    const map = mapInstanceRef.current;
    if (!group || !map) return;

    group.clearLayers();

    for (const complaint of visibleComplaints) {
      const color = STATUS_COLORS[complaint.status] ?? '#2563eb';
      const marker = L.circleMarker([complaint.latitude, complaint.longitude], {
        radius: 9,
        fillColor: color,
        color: '#ffffff',
        weight: 2.5,
        opacity: 1,
        fillOpacity: 0.9,
      });

      const popupRoot = document.createElement('div');
      popupRoot.className = 'space-y-1.5 min-w-[200px]';

      const codeEl = document.createElement('div');
      codeEl.className = 'text-[11px] font-mono font-bold text-primary';
      codeEl.textContent = `${complaint.complaintCode} · ${t.statuses[complaint.status]}`;

      const titleEl = document.createElement('div');
      titleEl.className = 'text-xs font-semibold text-ink';
      titleEl.textContent = complaint.title;

      const areaEl = document.createElement('div');
      areaEl.className = 'text-[11px] text-ink-2';
      areaEl.textContent = `${complaint.wardArea} · ${t.categories[complaint.category]}`;

      const btnEl = document.createElement('button');
      btnEl.type = 'button';
      btnEl.className =
        'mt-1 inline-block rounded-full bg-primary px-3 py-1 text-[11px] font-semibold text-on-primary hover:opacity-90';
      btnEl.textContent = t.map.openPassport;
      btnEl.onclick = () => openPassport(complaint.complaintCode);

      popupRoot.appendChild(codeEl);
      popupRoot.appendChild(titleEl);
      popupRoot.appendChild(areaEl);
      popupRoot.appendChild(btnEl);

      marker.bindPopup(popupRoot);
      marker.on('click', () => {
        setSelectedComplaint(complaint);
      });
      marker.addTo(group);
    }
  }, [visibleComplaints, t, openPassport]);

  const focusComplaint = (complaint: Complaint) => {
    setSelectedComplaint(complaint);
    mapInstanceRef.current?.flyTo([complaint.latitude, complaint.longitude], 15, {
      duration: 0.6,
    });
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs space-y-4">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-ink">{t.map.title}</h1>
            <p className="text-xs text-ink-2">{t.map.subtitle}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-line bg-surface-2 px-3.5 py-1 text-xs font-semibold text-ink">
            <span className="h-2 w-2 rounded-full bg-tertiary" />
            {visibleComplaints.length} {t.map.showingCount}
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-4 top-2.5 h-4 w-4 text-ink-2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.map.searchPlaceholder}
              className="w-full rounded-full border border-line bg-surface-2 py-2.5 pl-10 pr-4 text-base text-ink placeholder:text-ink-2 focus:border-primary focus:bg-surface focus:outline-none sm:py-2 sm:text-sm"
            />
          </div>

          <div className="relative">
            <Filter className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-2 sm:top-2.5" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as ComplaintCategory | 'all')}
              className="w-full rounded-full border border-line bg-surface-2 py-2.5 pl-9 pr-3 text-base text-ink focus:border-primary focus:bg-surface focus:outline-none sm:py-2 sm:text-sm"
            >
              <option value="all">{t.map.allCategories}</option>
              {(Object.keys(t.categories) as ComplaintCategory[]).map((cat) => (
                <option key={cat} value={cat}>
                  {t.categories[cat]}
                </option>
              ))}
            </select>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ComplaintStatus | 'all')}
            className="w-full rounded-full border border-line bg-surface-2 px-3.5 py-2.5 text-base text-ink focus:border-primary focus:bg-surface focus:outline-none sm:py-2 sm:text-sm"
          >
            <option value="all">{t.map.allStatuses}</option>
            {(Object.keys(t.statuses) as ComplaintStatus[])
              .filter((st) => st !== 'rejected')
              .map((st) => (
                <option key={st} value={st}>
                  {t.statuses[st]}
                </option>
              ))}
          </select>
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              categoryFilter === 'all'
                ? 'border-primary bg-primary-soft text-ink'
                : 'border-line bg-surface text-ink-2 hover:bg-surface-2'
            }`}
          >
            {t.map.allCategories}
          </button>
          {(Object.keys(t.categories) as ComplaintCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                categoryFilter === cat
                  ? 'border-primary bg-primary-soft text-ink'
                  : 'border-line bg-surface text-ink-2 hover:bg-surface-2'
              }`}
            >
              {t.categories[cat]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs lg:col-span-2">
          <div ref={mapContainerRef} className="h-[320px] w-full sm:h-[420px] lg:h-[480px]" />
        </div>

        <div className="flex max-h-[400px] flex-col rounded-2xl border border-line bg-surface p-4 shadow-xs lg:max-h-[480px]">
          <h2 className="text-sm font-bold text-ink">Coimbatore Civic Feed</h2>
          <div className="mt-3 flex-1 space-y-2.5 overflow-y-auto pr-1">
            {visibleComplaints.length === 0 ? (
              <p className="py-8 text-center text-xs text-ink-2">No complaints match filters.</p>
            ) : (
              visibleComplaints.map((c) => {
                const selected = selectedComplaint?.id === c.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => focusComplaint(c)}
                    className={`cursor-pointer rounded-xl border p-3 transition ${
                      selected
                        ? 'border-primary bg-primary-soft/60'
                        : 'border-line hover:border-primary/40 hover:bg-surface-2/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-ink">
                        <Ticket className="h-3 w-3 text-primary" />
                        {c.complaintCode}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                          STATUS_BADGE_CLASSES[c.status]
                        }`}
                      >
                        {t.statuses[c.status]}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-ink">{c.title}</p>
                    <p className="mt-0.5 text-[11px] text-ink-2">
                      {c.wardArea} · {t.categories[c.category]}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openPassport(c.complaintCode);
                      }}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                    >
                      <MapPin className="h-3 w-3" />
                      {t.map.openPassport} →
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
