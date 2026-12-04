import React, { useState } from 'react';
import { Columns2, SlidersHorizontal } from 'lucide-react';

interface BeforeAfterSliderProps {
  beforeUrl: string;
  afterUrl: string;
  beforeLabel: string;
  afterLabel: string;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeUrl,
  afterUrl,
  beforeLabel,
  afterLabel,
}) => {
  const [mode, setMode] = useState<'slider' | 'split'>('slider');
  const [position, setPosition] = useState(50);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setMode('slider')}
          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${
            mode === 'slider'
              ? 'bg-inverse text-white'
              : 'border border-line bg-surface text-ink-2 hover:bg-surface-2'
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Slider
        </button>
        <button
          type="button"
          onClick={() => setMode('split')}
          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${
            mode === 'split'
              ? 'bg-inverse text-white'
              : 'border border-line bg-surface text-ink-2 hover:bg-surface-2'
          }`}
        >
          <Columns2 className="h-3.5 w-3.5" />
          Side by Side
        </button>
      </div>

      {mode === 'split' ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-line p-3">
            <p className="mb-2 text-xs font-semibold text-ink">{beforeLabel}</p>
            <img
              src={beforeUrl}
              alt={beforeLabel}
              className="h-56 w-full rounded-lg object-cover"
            />
          </div>
          <div className="rounded-xl border border-line p-3">
            <p className="mb-2 text-xs font-semibold text-ink">{afterLabel}</p>
            <img
              src={afterUrl}
              alt={afterLabel}
              className="h-56 w-full rounded-lg object-cover"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="relative h-64 w-full overflow-hidden rounded-xl border border-line bg-surface-2 select-none sm:h-72">
            {/* After image (base layer) */}
            <img
              src={afterUrl}
              alt={afterLabel}
              className="absolute inset-0 h-full w-full object-cover"
            />

            {/* Before image (clipped by slider position) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
            >
              <img
                src={beforeUrl}
                alt={beforeLabel}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Divider line */}
            <div
              className="pointer-events-none absolute bottom-0 top-0 w-0.5 bg-surface shadow"
              style={{ left: `${position}%` }}
            >
              <div className="absolute left-1/2 top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-primary text-[10px] font-bold text-white shadow">
                ↔
              </div>
            </div>

            <span className="absolute left-3 top-3 rounded-md bg-inverse/75 px-2 py-0.5 text-[10px] font-semibold text-white">
              BEFORE
            </span>
            <span className="absolute right-3 top-3 rounded-md bg-emerald-700/85 px-2 py-0.5 text-[10px] font-semibold text-white">
              AFTER
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={100}
            value={position}
            aria-label="Before and after comparison slider"
            onChange={(e) => setPosition(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </div>
      )}
    </div>
  );
};
