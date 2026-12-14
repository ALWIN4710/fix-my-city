import { describe, expect, it, vi } from 'vitest';
import {
  analyzeComplaintImage,
  analyzeImageHeuristic,
  classifyFromContextAndVisuals,
  getDepartmentForCategory,
  parseCivicTextSuggestions,
} from './aiService';

describe('Phase 3 AI Image & Voice Services', () => {
  it('parses English voice complaint into category, severity, and title', () => {
    const res = parseCivicTextSuggestions(
      'Deep pothole on main road causing severe traffic slowdown',
      'RS Puram'
    );
    expect(res.suggestedCategory).toBe('pothole_roads');
    expect(res.suggestedSeverity).toBe('high');
    expect(res.suggestedTitle).toContain('RS Puram');
  });

  it('parses Tamil voice complaint into category and severity', () => {
    const res = parseCivicTextSuggestions(
      'பீளமேடு பகுதியில் குப்பை அதிகம் சேர்ந்துள்ளது மற்றும் அவசரம்',
      'Peelamedu'
    );
    expect(res.suggestedCategory).toBe('garbage_waste');
    expect(res.suggestedSeverity).toBe('critical');
  });

  it('analyzes uploaded photo metadata and recommends responsible department', () => {
    const result = analyzeImageHeuristic({
      fileName: 'broken_streetlight_avinashi.jpg',
      wardArea: 'Peelamedu',
    });
    expect(result.suggestedCategory).toBe('streetlight');
    expect(result.recommendedDepartmentId).toBe('dept-lights');
    expect(result.source).toBe('local_heuristic');
  });

  it('classifies generic phone photos using visual pixel signals instead of defaulting everything to roads', () => {
    const nightStreetlight = classifyFromContextAndVisuals({
      fileName: 'IMG_20261205_2104.jpg',
      wardArea: 'Gandhipuram',
      visualStats: {
        meanBrightness: 38,
        darkRatio: 0.72,
        brightSpotRatio: 0.03,
        waterTintRatio: 0.02,
        colorfulClutterRatio: 0.04,
        grayAsphaltRatio: 0.12,
        bottomEdgeContrast: 6,
      },
    });
    expect(nightStreetlight.suggestedCategory).toBe('streetlight');
    expect(nightStreetlight.suggestedSeverity).toBe('high');

    const garbagePile = classifyFromContextAndVisuals({
      fileName: 'IMG_20261205_0915.jpg',
      wardArea: 'Ukkadam',
      visualStats: {
        meanBrightness: 138,
        darkRatio: 0.1,
        brightSpotRatio: 0.02,
        waterTintRatio: 0.04,
        colorfulClutterRatio: 0.44,
        grayAsphaltRatio: 0.18,
        bottomEdgeContrast: 9,
      },
    });
    expect(garbagePile.suggestedCategory).toBe('garbage_waste');
    expect(garbagePile.recommendedDepartmentId).toBe('dept-waste');

    const waterlogging = classifyFromContextAndVisuals({
      fileName: 'WhatsApp Image 2026.jpg',
      wardArea: 'Singanallur',
      visualStats: {
        meanBrightness: 120,
        darkRatio: 0.15,
        brightSpotRatio: 0.05,
        waterTintRatio: 0.34,
        colorfulClutterRatio: 0.08,
        grayAsphaltRatio: 0.2,
        bottomEdgeContrast: 7,
      },
    });
    expect(waterlogging.suggestedCategory).toBe('water_drainage');
  });

  it('fuses existing citizen/voice notes with image analysis', () => {
    const fused = classifyFromContextAndVisuals({
      fileName: 'photo_1.jpg',
      existingNotes: 'Blocked stormwater drain near Ukkadam causing stagnant water',
      wardArea: 'Ukkadam',
      visualStats: {
        meanBrightness: 115,
        darkRatio: 0.18,
        brightSpotRatio: 0.01,
        waterTintRatio: 0.12,
        colorfulClutterRatio: 0.05,
        grayAsphaltRatio: 0.35,
        bottomEdgeContrast: 14,
      },
    });
    expect(fused.suggestedCategory).toBe('water_drainage');
    expect(fused.recommendedDepartmentId).toBe('dept-water');
  });

  it('maps each civic category to a valid department', () => {
    expect(getDepartmentForCategory('water_drainage').id).toBe('dept-water');
    expect(getDepartmentForCategory('pothole_roads').id).toBe('dept-roads');
    expect(getDepartmentForCategory('garbage_waste').id).toBe('dept-waste');
  });

  it('flags posters, screenshots, and unrelated graphics as invalid civic images', () => {
    const hackathonPoster = classifyFromContextAndVisuals({
      fileName: 'hackathon_banner_2026.jpg',
      wardArea: 'RS Puram',
      visualStats: {
        meanBrightness: 210,
        darkRatio: 0.04,
        brightSpotRatio: 0.52,
        nearWhiteRatio: 0.48,
        waterTintRatio: 0.02,
        colorfulClutterRatio: 0.34,
        grayAsphaltRatio: 0.05,
        bottomEdgeContrast: 8,
      },
    });
    expect(hackathonPoster.isValidCivicIssue).toBe(false);
    expect(hackathonPoster.invalidReason).toBeTruthy();

    const noSignalImage = analyzeImageHeuristic({
      fileName: 'random_graphic.png',
      wardArea: 'RS Puram',
    });
    expect(noSignalImage.isValidCivicIssue).toBe(false);
  });

  it('rejects invalid images via Gemini Vision when API key is available', async () => {
    const origFileReader = (globalThis as { FileReader?: unknown }).FileReader;
    const origFetch = globalThis.fetch;
    const origEnv = import.meta.env.VITE_GEMINI_API_KEY;

    class MockFileReader {
      result: string | null = null;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      readAsDataURL() {
        this.result = 'data:image/jpeg;base64,ZmFrZQ==';
        this.onload?.();
      }
    }

    try {
      (globalThis as { FileReader?: unknown }).FileReader = MockFileReader;
      import.meta.env.VITE_GEMINI_API_KEY = 'test-key';
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      isValidCivicIssue: false,
                      invalidReason: 'Uploaded image is a hackathon promotional poster.',
                      detectedIssue: 'Event poster',
                      suggestedTitle: '',
                      suggestedDescription: '',
                      suggestedCategory: 'other',
                      suggestedSeverity: 'low',
                      confidence: 1,
                      reasoning: 'Promotional text and prize pool banner.',
                    }),
                  },
                ],
              },
            },
          ],
        }),
      });
      globalThis.fetch = fetchMock as unknown as typeof fetch;

      const fakeFile = new File(['fake'], 'poster.jpg', { type: 'image/jpeg' });
      const result = await analyzeComplaintImage({ file: fakeFile, wardArea: 'RS Puram' });

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(String(fetchMock.mock.calls[0][0])).toContain('gemini-3.5-flash-lite:generateContent');
      expect(result.source).toBe('gemini');
      expect(result.isValidCivicIssue).toBe(false);
      expect(result.invalidReason).toContain('hackathon promotional poster');
    } finally {
      (globalThis as { FileReader?: unknown }).FileReader = origFileReader;
      globalThis.fetch = origFetch;
      import.meta.env.VITE_GEMINI_API_KEY = origEnv;
    }
  });
});
