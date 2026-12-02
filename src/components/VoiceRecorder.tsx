import React, { useEffect, useRef, useState } from 'react';
import { Check, Mic, MicOff, Sparkles, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { parseCivicTextSuggestions, type VoiceParseResult } from '../services/aiService';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

interface VoiceRecorderProps {
  wardArea: string;
  onApplyVoiceText: (result: VoiceParseResult) => void;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ wardArea, onApplyVoiceText }) => {
  const { language, t } = useApp();

  const [voiceLang, setVoiceLang] = useState<'en-IN' | 'ta-IN'>(
    language === 'ta' ? 'ta-IN' : 'en-IN'
  );
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimText, setInterimText] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const speechWin = typeof window !== 'undefined' ? (window as WindowWithSpeech) : undefined;
  const SpeechCtor = speechWin?.SpeechRecognition ?? speechWin?.webkitSpeechRecognition;
  const isSpeechSupported = Boolean(SpeechCtor);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const startRecording = () => {
    if (!SpeechCtor) {
      setStatusMessage(t.report.voiceUnsupported);
      return;
    }

    try {
      const recognition = new SpeechCtor();
      recognition.lang = voiceLang;
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event) => {
        let finalChunk = '';
        let interimChunk = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const res = event.results[i];
          const text = res[0]?.transcript ?? '';
          if (res.isFinal) {
            finalChunk += `${text} `;
          } else {
            interimChunk += text;
          }
        }
        if (finalChunk) {
          setTranscript((prev) => `${prev}${prev && !prev.endsWith(' ') ? ' ' : ''}${finalChunk}`);
        }
        setInterimText(interimChunk);
      };

      recognition.onerror = (event) => {
        setIsRecording(false);
        setInterimText('');
        setStatusMessage(
          event.error === 'not-allowed'
            ? 'Microphone permission denied. Allow mic access or edit text manually below.'
            : `Voice recognition stopped (${event.error}).`
        );
      };

      recognition.onend = () => {
        setIsRecording(false);
        setInterimText('');
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsRecording(true);
      setStatusMessage(
        voiceLang === 'ta-IN'
          ? 'தமிழில் பேசவும்... (Listening in Tamil)'
          : 'Speak your complaint clearly... (Listening in English)'
      );
    } catch {
      setIsRecording(false);
      setStatusMessage('Unable to start microphone recording in this browser.');
    }
  };

  const stopRecording = () => {
    recognitionRef.current?.stop();
    setIsRecording(false);
    setInterimText('');
    setStatusMessage(null);
  };

  const handleApply = () => {
    const combined = `${transcript} ${interimText}`.trim();
    if (!combined) return;
    const parsed = parseCivicTextSuggestions(combined, wardArea);
    onApplyVoiceText(parsed);
    setStatusMessage(t.report.voiceApplied);
  };

  const insertSample = (lang: 'en-IN' | 'ta-IN') => {
    setVoiceLang(lang);
    const sample =
      lang === 'ta-IN'
        ? `${wardArea} பகுதியில் சாலையில் ஆழமான பள்ளம் உள்ளது. இரவில் தெருவிளக்கு இல்லாததால் விபத்து அபாயம் அதிகமாக உள்ளது.`
        : `Deep pothole and broken drainage cover near ${wardArea} main road causing severe traffic disruption.`;
    setTranscript(sample);
    setStatusMessage('Sample voice transcript loaded. Edit if needed, then apply.');
  };

  return (
    <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Volume2 className="h-4 w-4 text-indigo-600" />
          <span className="text-xs font-semibold uppercase tracking-wide text-indigo-950">
            {t.report.voiceTitle}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={voiceLang}
            disabled={isRecording}
            onChange={(e) => setVoiceLang(e.target.value as 'en-IN' | 'ta-IN')}
            className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:outline-none"
          >
            <option value="en-IN">English (India)</option>
            <option value="ta-IN">தமிழ் (Tamil)</option>
          </select>

          <button
            type="button"
            onClick={isRecording ? stopRecording : startRecording}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition ${
              isRecording
                ? 'bg-rose-600 hover:bg-rose-700 animate-pulse'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {isRecording ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span>{isRecording ? t.report.stopVoice : t.report.startVoice}</span>
          </button>
        </div>
      </div>

      {!isSpeechSupported && (
        <p className="text-[11px] text-amber-800">{t.report.voiceUnsupported}</p>
      )}

      {statusMessage && <p className="text-xs font-medium text-indigo-700">{statusMessage}</p>}

      <div>
        <textarea
          rows={2}
          value={`${transcript}${interimText ? ` ${interimText}` : ''}`}
          onChange={(e) => {
            setInterimText('');
            setTranscript(e.target.value);
          }}
          placeholder={t.report.voicePlaceholder}
          className="w-full rounded-lg border border-indigo-200 bg-white p-2.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => insertSample('en-IN')}
            className="rounded-md border border-indigo-200 bg-white px-2 py-1 text-[11px] font-medium text-indigo-700 hover:bg-indigo-50"
          >
            Sample English Voice
          </button>
          <button
            type="button"
            onClick={() => insertSample('ta-IN')}
            className="rounded-md border border-indigo-200 bg-white px-2 py-1 text-[11px] font-medium text-indigo-700 hover:bg-indigo-50"
          >
            Sample தமிழ் Voice
          </button>
        </div>

        <button
          type="button"
          disabled={!transcript.trim() && !interimText.trim()}
          onClick={handleApply}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          <Check className="h-3.5 w-3.5" />
          <span>{t.report.applyVoiceBtn}</span>
        </button>
      </div>
    </div>
  );
};
