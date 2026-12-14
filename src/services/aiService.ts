import { DEFAULT_DEPARTMENTS } from '../lib/departments';
import type { ComplaintCategory, ComplaintSeverity } from '../types/domain';

export interface AiImageAnalysisResult {
  isValidCivicIssue: boolean;
  invalidReason?: string;
  detectedIssue: string;
  suggestedTitle: string;
  suggestedDescription: string;
  suggestedCategory: ComplaintCategory;
  suggestedSeverity: ComplaintSeverity;
  recommendedDepartmentId: string;
  recommendedDepartmentName: string;
  confidence: number;
  reasoning: string;
  source: 'gemini' | 'local_heuristic';
}

export interface VoiceParseResult {
  cleanedText: string;
  suggestedTitle: string;
  suggestedCategory: ComplaintCategory;
  suggestedSeverity: ComplaintSeverity;
}

export interface VisualStats {
  meanBrightness: number;
  darkRatio: number;
  brightSpotRatio: number;
  waterTintRatio: number;
  colorfulClutterRatio: number;
  grayAsphaltRatio: number;
  bottomEdgeContrast: number;
  nearWhiteRatio?: number;
}

const VALID_CATEGORIES: readonly ComplaintCategory[] = [
  'pothole_roads',
  'garbage_waste',
  'streetlight',
  'water_drainage',
  'encroachment_safety',
  'other',
];

const VALID_SEVERITIES: readonly ComplaintSeverity[] = [
  'low',
  'medium',
  'high',
  'critical',
];

const CATEGORY_TO_DEPT: Record<ComplaintCategory, string> = {
  pothole_roads: 'dept-roads',
  garbage_waste: 'dept-waste',
  water_drainage: 'dept-water',
  streetlight: 'dept-lights',
  encroachment_safety: 'dept-safety',
  other: 'dept-safety',
};

export function getDepartmentForCategory(category: ComplaintCategory): {
  id: string;
  name: string;
} {
  const deptId = CATEGORY_TO_DEPT[category] ?? 'dept-safety';
  const dept = DEFAULT_DEPARTMENTS.find((d) => d.id === deptId) ?? DEFAULT_DEPARTMENTS[0];
  return { id: dept.id, name: dept.name };
}

/**
 * Parses Tamil or English text (from speech-to-text, existing form notes, or filename cues)
 * to suggest civic category, severity, and a concise title.
 */
export function parseCivicTextSuggestions(text: string, wardArea = 'Coimbatore'): VoiceParseResult {
  const lower = text.toLowerCase();

  const categoryKeywords: Record<Exclude<ComplaintCategory, 'other'>, string[]> = {
    water_drainage: [
      'waterlog',
      'water log',
      'flood',
      'drain',
      'sewage',
      'sewer',
      'gutter',
      'manhole',
      'pipe',
      'leak',
      'stagnant',
      'water',
      'தண்ணீர்',
      'குடிநீர்',
      'வடிகால்',
      'சாக்கடை',
      'தண்ணீர் தேக்கம்',
    ],
    pothole_roads: [
      'pothole',
      'road',
      'asphalt',
      'tar',
      'crater',
      'pavement',
      'crack',
      'speed breaker',
      'பள்ளம்',
      'சாலை',
      'குழி',
      'தார்',
    ],
    garbage_waste: [
      'garbage',
      'waste',
      'trash',
      'bin',
      'dump',
      'rubbish',
      'litter',
      'plastic',
      'smell',
      'குப்பை',
      'கழிவு',
      'குப்பைத் தொட்டி',
    ],
    streetlight: [
      'streetlight',
      'street light',
      'lamp',
      'dark',
      'bulb',
      'unlit',
      'light',
      'electric pole',
      'தெருவிளக்கு',
      'விளக்கு',
      'இருட்டு',
    ],
    encroachment_safety: [
      'encroach',
      'footpath',
      'sidewalk',
      'fallen tree',
      'branch',
      'spark',
      'live wire',
      'safety',
      'traffic signal',
      'stray',
      'danger',
      'ஆக்கிரமிப்பு',
      'பாதுகாப்பு',
      'மரம்',
    ],
  };

  let bestCategory: ComplaintCategory = 'other';
  let bestScore = 0;

  for (const [cat, words] of Object.entries(categoryKeywords) as Array<
    [Exclude<ComplaintCategory, 'other'>, string[]]
  >) {
    let score = 0;
    for (const kw of words) {
      if (lower.includes(kw) || text.includes(kw)) {
        score += kw.includes(' ') ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestCategory = cat;
    }
  }

  const titleByCategory: Record<ComplaintCategory, string> = {
    pothole_roads: `Road damage / pothole issue near ${wardArea}`,
    garbage_waste: `Garbage / waste accumulation near ${wardArea}`,
    streetlight: `Non-functional streetlight near ${wardArea}`,
    water_drainage: `Water supply / drainage blockage near ${wardArea}`,
    encroachment_safety: `Public safety / encroachment concern near ${wardArea}`,
    other: `Civic issue reported near ${wardArea}`,
  };

  let suggestedSeverity: ComplaintSeverity = 'medium';
  if (
    lower.includes('critical') ||
    lower.includes('accident') ||
    lower.includes('emergency') ||
    lower.includes('live wire') ||
    lower.includes('spark') ||
    lower.includes('open manhole') ||
    text.includes('அவசரம்') ||
    text.includes('விபத்து')
  ) {
    suggestedSeverity = 'critical';
  } else if (
    lower.includes('severe') ||
    lower.includes('deep') ||
    lower.includes('overflow') ||
    lower.includes('blocked') ||
    lower.includes('flood') ||
    lower.includes('dark') ||
    text.includes('அதிகம்') ||
    text.includes('ஆழமான')
  ) {
    suggestedSeverity = 'high';
  }

  return {
    cleanedText: text.trim(),
    suggestedTitle: titleByCategory[bestCategory],
    suggestedCategory: bestCategory,
    suggestedSeverity,
  };
}

/**
 * Extracts compact 64x64 pixel color/luminance/edge features from an image File in the browser.
 */
async function extractVisualStatsFromFile(file: File): Promise<VisualStats | null> {
  if (typeof document === 'undefined' || typeof createImageBitmap !== 'function') {
    return null;
  }
  try {
    const bitmap = await createImageBitmap(file);
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      return null;
    }

    ctx.drawImage(bitmap, 0, 0, size, size);
    bitmap.close();
    const { data } = ctx.getImageData(0, 0, size, size);
    const totalPixels = size * size;

    let brightnessSum = 0;
    let darkCount = 0;
    let brightSpotCount = 0;
    let nearWhiteCount = 0;
    let waterTintCount = 0;
    let colorfulCount = 0;
    let grayAsphaltCount = 0;
    let bottomEdgeSum = 0;
    let bottomEdgeSamples = 0;

    const lumAt = (idx: number) =>
      0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];

    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const i = (y * size + x) * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const sat = max === 0 ? 0 : (max - min) / max;
        const lum = lumAt(i);

        brightnessSum += lum;
        if (lum < 55) darkCount += 1;
        if (lum > 220) brightSpotCount += 1;
        if (lum >= 225 && sat <= 0.18) nearWhiteCount += 1;
        if (sat < 0.16 && lum >= 45 && lum <= 145) grayAsphaltCount += 1;
        if (sat >= 0.42 && lum > 50 && lum < 235) colorfulCount += 1;
        if (b > r + 12 && b >= g && lum > 45) waterTintCount += 1;

        if (y >= size / 2 && x + 1 < size) {
          const rightLum = lumAt(i + 4);
          bottomEdgeSum += Math.abs(lum - rightLum);
          bottomEdgeSamples += 1;
        }
      }
    }

    return {
      meanBrightness: brightnessSum / totalPixels,
      darkRatio: darkCount / totalPixels,
      brightSpotRatio: brightSpotCount / totalPixels,
      nearWhiteRatio: nearWhiteCount / totalPixels,
      waterTintRatio: waterTintCount / totalPixels,
      colorfulClutterRatio: colorfulCount / totalPixels,
      grayAsphaltRatio: grayAsphaltCount / totalPixels,
      bottomEdgeContrast: bottomEdgeSamples > 0 ? bottomEdgeSum / bottomEdgeSamples : 0,
    };
  } catch {
    return null;
  }
}

function buildInvalidImageResult(
  wardArea: string,
  reason: string,
  source: 'gemini' | 'local_heuristic'
): AiImageAnalysisResult {
  const dept = getDepartmentForCategory('other');
  return {
    isValidCivicIssue: false,
    invalidReason: reason,
    detectedIssue: 'Invalid or unrelated image',
    suggestedTitle: `Civic issue near ${wardArea}`,
    suggestedDescription: reason,
    suggestedCategory: 'other',
    suggestedSeverity: 'low',
    recommendedDepartmentId: dept.id,
    recommendedDepartmentName: dept.name,
    confidence: 0,
    reasoning: reason,
    source,
  };
}

/**
 * Combines text/context clues with on-device pixel statistics to classify civic issues
 * without blindly defaulting every photo to a single category.
 */
export function classifyFromContextAndVisuals(params: {
  fileName?: string;
  existingNotes?: string;
  wardArea: string;
  visualStats?: VisualStats | null;
}): AiImageAnalysisResult {
  const combinedText = `${(params.fileName ?? '').replace(/[_-]+/g, ' ')} ${
    params.existingNotes ?? ''
  }`.trim();
  const textParsed = parseCivicTextSuggestions(combinedText, params.wardArea);

  const scores: Record<Exclude<ComplaintCategory, 'other'>, number> = {
    pothole_roads: 0.15,
    garbage_waste: 0.12,
    streetlight: 0.1,
    water_drainage: 0.12,
    encroachment_safety: 0.08,
  };

  const reasons: string[] = [];

  if (textParsed.suggestedCategory !== 'other') {
    scores[textParsed.suggestedCategory] += 0.65;
    reasons.push(`Matched keywords from notes/filename (${textParsed.suggestedCategory})`);
  }

  const stats = params.visualStats;
  if (stats) {
    const nearWhiteRatio = stats.nearWhiteRatio ?? stats.brightSpotRatio;
    if (
      textParsed.suggestedCategory === 'other' &&
      nearWhiteRatio >= 0.28 &&
      stats.grayAsphaltRatio < 0.25 &&
      stats.waterTintRatio < 0.18
    ) {
      return buildInvalidImageResult(
        params.wardArea,
        'This image appears to be a poster, screenshot, document, or unrelated graphic rather than a civic issue photo. Please upload a clear outdoor photo of the problem.',
        'local_heuristic'
      );
    }

    // Nighttime or dimly lit scene with isolated bright glare points -> streetlight
    if (stats.darkRatio >= 0.48 || stats.meanBrightness < 72) {
      scores.streetlight += 0.48 + (stats.brightSpotRatio > 0.01 ? 0.16 : 0);
      reasons.push('Low-light / nighttime luminance pattern');
    }

    // Blue/reflective standing water tones -> water/drainage
    if (stats.waterTintRatio >= 0.18) {
      scores.water_drainage += 0.42;
      reasons.push('Cool water / reflective surface tones');
    }

    // High multi-hue saturation scatter -> garbage/waste clutter
    if (stats.colorfulClutterRatio >= 0.28) {
      scores.garbage_waste += 0.45;
      reasons.push('High multi-color clutter density');
    }

    // Asphalt gray surface with strong lower-frame edge texture -> road damage / pothole
    if (stats.grayAsphaltRatio >= 0.32 && stats.bottomEdgeContrast >= 12) {
      scores.pothole_roads += 0.46;
      reasons.push('Gray pavement texture with high surface edge contrast');
    } else if (stats.grayAsphaltRatio >= 0.35) {
      scores.pothole_roads += 0.25;
      reasons.push('Dominant road asphalt surface');
    }
  }

  if (reasons.length === 0) {
    return buildInvalidImageResult(
      params.wardArea,
      'This image does not show a recognizable civic issue (such as a pothole, garbage pile, broken streetlight, waterlogging, or safety hazard). Please upload a clear photo of the issue.',
      'local_heuristic'
    );
  }

  let bestCategory: ComplaintCategory = 'pothole_roads';
  let topScore = -1;
  let secondScore = -1;

  for (const [cat, score] of Object.entries(scores) as Array<
    [Exclude<ComplaintCategory, 'other'>, number]
  >) {
    if (score > topScore) {
      secondScore = topScore;
      topScore = score;
      bestCategory = cat;
    } else if (score > secondScore) {
      secondScore = score;
    }
  }

  const dept = getDepartmentForCategory(bestCategory);
  const margin = Math.max(0, topScore - secondScore);
  const rawConfidence =
    textParsed.suggestedCategory !== 'other'
      ? Math.min(0.92, 0.74 + margin * 0.25)
      : Math.min(0.84, 0.56 + margin * 0.5);

  let severity = textParsed.suggestedSeverity;
  if (severity === 'medium' && bestCategory === 'streetlight' && stats && stats.darkRatio > 0.65) {
    severity = 'high';
  }

  const descriptions: Record<ComplaintCategory, string> = {
    pothole_roads: `Surface road damage / pothole observed near ${params.wardArea}. Requires road inspection and patching to prevent traffic hazards.`,
    garbage_waste: `Accumulated solid waste or overflowing garbage pile observed near ${params.wardArea}. Requires waste clearance and sanitization.`,
    streetlight: `Unlit or damaged streetlight stretch observed near ${params.wardArea}. Requires electrical maintenance inspection.`,
    water_drainage: `Waterlogging, leakage, or blocked drainage observed near ${params.wardArea}. Requires drain desilting or pipe repair.`,
    encroachment_safety: `Footpath obstruction or public safety hazard observed near ${params.wardArea}. Requires safety inspection.`,
    other: `Civic infrastructure issue observed near ${params.wardArea}.`,
  };

  const titles: Record<ComplaintCategory, string> = {
    pothole_roads: `Road surface damage reported near ${params.wardArea}`,
    garbage_waste: `Uncollected garbage / waste pile near ${params.wardArea}`,
    streetlight: `Streetlight outage / dark stretch near ${params.wardArea}`,
    water_drainage: `Drainage blockage / waterlogging near ${params.wardArea}`,
    encroachment_safety: `Public walkway obstruction near ${params.wardArea}`,
    other: `Civic maintenance issue near ${params.wardArea}`,
  };

  return {
    isValidCivicIssue: true,
    detectedIssue: titles[bestCategory],
    suggestedTitle: titles[bestCategory],
    suggestedDescription: descriptions[bestCategory],
    suggestedCategory: bestCategory,
    suggestedSeverity: severity,
    recommendedDepartmentId: dept.id,
    recommendedDepartmentName: dept.name,
    confidence: Number(rawConfidence.toFixed(2)),
    reasoning:
      reasons.length > 0
        ? `Signals used: ${reasons.join('; ')}.`
        : 'Baseline on-device visual estimate (add Gemini API key for deep photo recognition).',
    source: 'local_heuristic',
  };
}

export function analyzeImageHeuristic(params: {
  fileName?: string;
  existingNotes?: string;
  wardArea: string;
}): AiImageAnalysisResult {
  return classifyFromContextAndVisuals({
    fileName: params.fileName,
    existingNotes: params.existingNotes,
    wardArea: params.wardArea,
    visualStats: null,
  });
}

function fileToBase64Parts(file: File): Promise<{ mimeType: string; base64: string } | null> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        resolve(null);
        return;
      }
      const match = reader.result.match(/^data:([^;]+);base64,(.+)$/);
      resolve(match ? { mimeType: match[1], base64: match[2] } : null);
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

const GEMINI_VISION_MODELS = ['gemini-3.5-flash-lite', 'gemini-flash-latest'] as const;

function extractGeminiResponseText(json: {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string; thought?: boolean }> };
  }>;
}): string | null {
  const parts = json.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return null;
  const raw = parts
    .filter((p) => !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('')
    .trim();
  if (!raw) return null;
  return raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
}

export async function analyzeComplaintImage(params: {
  file?: File;
  fileName?: string;
  existingNotes?: string;
  wardArea: string;
}): Promise<AiImageAnalysisResult> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  const imageParts = params.file ? await fileToBase64Parts(params.file) : null;

  if (apiKey && apiKey.trim().length > 0 && imageParts && !imageParts.mimeType.includes('svg')) {
    const notesLine = params.existingNotes?.trim()
      ? `Citizen notes/voice context: "${params.existingNotes.trim()}"`
      : 'No additional text notes provided yet.';

    const prompt = `You are a civic complaint triage specialist for Coimbatore, India.
Carefully inspect the uploaded image and location context (${params.wardArea}, Coimbatore).
${notesLine}

First, verify whether this image actually shows a real-world civic or public infrastructure issue.
Set "isValidCivicIssue" to false if the image is a poster, banner, flyer, advertisement, screenshot, meme, text slide, document, selfie, indoor object, blank/unreadable image, or anything unrelated to civic/public infrastructure.

Classification rules (when isValidCivicIssue is true):
- "pothole_roads": dry road craters, broken asphalt, sunken patches, damaged tarmac.
- "water_drainage": flooded streets, stagnant rainwater, overflowing sewage/stormwater grates, leaking water pipes.
- "garbage_waste": overflowing bins, roadside plastic/organic trash dumps, litter piles.
- "streetlight": dark/unlit streets at night, broken lamp heads, leaning/damaged street light poles.
- "encroachment_safety": fallen trees/branches, blocked footpaths, exposed electrical wires, broken railings or traffic signal hazards.
- "other": only if it is clearly a real civic issue that does not fit the above categories.

Return ONLY valid JSON with these exact keys:
{
  "isValidCivicIssue": true or false,
  "invalidReason": "concise explanation why the image is not a valid civic complaint photo, or empty string if valid",
  "detectedIssue": "concise phrase of what is visibly shown in the photo",
  "suggestedTitle": "clear complaint title under 70 characters",
  "suggestedDescription": "2 factual sentences describing the visible civic issue and impact",
  "suggestedCategory": "pothole_roads | garbage_waste | streetlight | water_drainage | encroachment_safety | other",
  "suggestedSeverity": "low | medium | high | critical",
  "confidence": 0.0 to 1.0,
  "reasoning": "1 short sentence explaining the visual evidence observed"
}`;

    for (const model of GEMINI_VISION_MODELS) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
            apiKey.trim()
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    { text: prompt },
                    { inlineData: { mimeType: imageParts.mimeType, data: imageParts.base64 } },
                  ],
                },
              ],
              generationConfig: {
                temperature: 0.2,
                responseMimeType: 'application/json',
              },
            }),
          }
        );

        if (!response.ok) {
          continue;
        }

        const json = (await response.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string; thought?: boolean }> };
          }>;
        };
        const rawText = extractGeminiResponseText(json);
        if (!rawText) {
          continue;
        }

        const parsed = JSON.parse(rawText) as Partial<AiImageAnalysisResult>;
        if (parsed.isValidCivicIssue === false) {
          const reason =
            parsed.invalidReason?.trim() ||
            `Uploaded image does not appear to depict a civic issue (${parsed.detectedIssue ?? 'unrelated image'}). Please upload a clear photo of the actual problem.`;
          return buildInvalidImageResult(params.wardArea, reason, 'gemini');
        }
        const category = VALID_CATEGORIES.includes(
          parsed.suggestedCategory as ComplaintCategory
        )
          ? (parsed.suggestedCategory as ComplaintCategory)
          : 'other';
        const severity = VALID_SEVERITIES.includes(
          parsed.suggestedSeverity as ComplaintSeverity
        )
          ? (parsed.suggestedSeverity as ComplaintSeverity)
          : 'medium';
        const dept = getDepartmentForCategory(category);
        return {
          isValidCivicIssue: true,
          detectedIssue: parsed.detectedIssue ?? 'Civic issue detected',
          suggestedTitle: parsed.suggestedTitle ?? `Civic issue near ${params.wardArea}`,
          suggestedDescription:
            parsed.suggestedDescription ?? 'Civic issue identified from uploaded photograph.',
          suggestedCategory: category,
          suggestedSeverity: severity,
          recommendedDepartmentId: dept.id,
          recommendedDepartmentName: dept.name,
          confidence:
            typeof parsed.confidence === 'number'
              ? Math.max(0, Math.min(1, parsed.confidence))
              : 0.88,
          reasoning: parsed.reasoning ?? 'Analyzed directly from uploaded photograph via Gemini Vision.',
          source: 'gemini',
        };
      } catch {
        // Try next available Gemini model or fall back cleanly to on-device triage
      }
    }
  }

  const visualStats = params.file ? await extractVisualStatsFromFile(params.file) : null;
  return classifyFromContextAndVisuals({
    fileName: params.file?.name ?? params.fileName,
    existingNotes: params.existingNotes,
    wardArea: params.wardArea,
    visualStats,
  });
}
