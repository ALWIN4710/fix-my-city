// Web Audio API sound effects for complaint submission and notification alerts.
// Uses pure synthesis so no external audio assets are required.

const SOUND_ENABLED_KEY = 'fmc_sound_enabled_v1';

export function isSoundEnabled(): boolean {
  const saved = localStorage.getItem(SOUND_ENABLED_KEY);
  return saved !== 'false';
}

export function setSoundEnabled(enabled: boolean): void {
  localStorage.setItem(SOUND_ENABLED_KEY, enabled ? 'true' : 'false');
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  return new Ctor();
}

function playToneSequence(
  notes: Array<{ freq: number; startOffset: number; duration: number; type: OscillatorType; gain: number }>
): void {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.type = note.type;
      osc.frequency.setValueAtTime(note.freq, now + note.startOffset);

      gainNode.gain.setValueAtTime(0.001, now + note.startOffset);
      gainNode.gain.exponentialRampToValueAtTime(note.gain, now + note.startOffset + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(
        0.001,
        now + note.startOffset + note.duration
      );

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now + note.startOffset);
      osc.stop(now + note.startOffset + note.duration + 0.02);
    }

    const totalDurationMs =
      Math.max(...notes.map((n) => n.startOffset + n.duration)) * 1000 + 150;
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, totalDurationMs);
  } catch {
    // Ignore audio context errors when autoplay policy blocks playback
  }
}

/**
 * Uplifting 3-note confirmation chime played when a complaint is submitted.
 */
export function playSubmissionSound(): void {
  playToneSequence([
    { freq: 523.25, startOffset: 0, duration: 0.14, type: 'triangle', gain: 0.18 }, // C5
    { freq: 659.25, startOffset: 0.11, duration: 0.14, type: 'triangle', gain: 0.18 }, // E5
    { freq: 783.99, startOffset: 0.22, duration: 0.28, type: 'sine', gain: 0.2 }, // G5
  ]);
}

/**
 * Bright 2-tone alert bell played when a notification arrives.
 */
export function playNotificationSound(): void {
  playToneSequence([
    { freq: 880, startOffset: 0, duration: 0.16, type: 'sine', gain: 0.18 }, // A5
    { freq: 1174.66, startOffset: 0.13, duration: 0.26, type: 'sine', gain: 0.2 }, // D6
  ]);
}
