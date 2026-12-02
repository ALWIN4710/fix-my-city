import { DEFAULT_DEPARTMENTS } from '../lib/departments';
import type { ComplaintCategory, ComplaintSeverity } from '../types/domain';

export interface AiImageAnalysisResult {
  detectedIssue: string;
  suggestedTitle: string;
  suggestedDescription: string;
  suggestedCategory: ComplaintCategory;
  suggestedSeverity: ComplaintSeverity;
  recommendedDepartmentId: string;
  recommendedDepartmentName: string;
  confidence: number;
  source: 'gemini' | 'local_heuristic';
}

export interface VoiceParseResult {
  cleanedText: string;
  suggestedTitle: string;
  suggestedCategory: ComplaintCategory;
  suggestedSeverity: ComplaintSeverity;
}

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
 * Parses Tamil or English text (from speech-to-text or filename cues) to suggest
 * civic category, severity, and a concise title.
 */
export function parseCivicTextSuggestions(text: string, wardArea = 'Coimbatore'): VoiceParseResult {
  const lower = text.toLowerCase();

  let suggestedCategory: ComplaintCategory = 'other';
  let suggestedTitle = `Civic issue reported near ${wardArea}`;

  if (
    lower.includes('pothole') ||
    lower.includes('road') ||
    lower.includes('asphalt') ||
    lower.includes('tar') ||
    text.includes('பள்ளம்') ||
    text.includes('சாலை')
  ) {
    suggestedCategory = 'pothole_roads';
    suggestedTitle = `Road damage / pothole issue near ${wardArea}`;
  } else if (
    lower.includes('garbage') ||
    lower.includes('waste') ||
    lower.includes('trash') ||
    lower.includes('bin') ||
    lower.includes('dump') ||
    text.includes('குப்பை') ||
    text.includes('கழிவு')
  ) {
    suggestedCategory = 'garbage_waste';
    suggestedTitle = `Garbage / waste accumulation near ${wardArea}`;
  } else if (
    lower.includes('light') ||
    lower.includes('lamp') ||
    lower.includes('dark') ||
    lower.includes('pole') ||
    text.includes('தெருவிளக்கு') ||
    text.includes('விளக்கு') ||
    text.includes('இருட்டு')
  ) {
    suggestedCategory = 'streetlight';
    suggestedTitle = `Non-functional streetlight near ${wardArea}`;
  } else if (
    lower.includes('water') ||
    lower.includes('drain') ||
    lower.includes('sewage') ||
    lower.includes('flood') ||
    lower.includes('pipe') ||
    lower.includes('leak') ||
    text.includes('தண்ணீர்') ||
    text.includes('குடிநீர்') ||
    text.includes('வடிகால்') ||
    text.includes('சாக்கடை')
  ) {
    suggestedCategory = 'water_drainage';
    suggestedTitle = `Water supply / drainage blockage near ${wardArea}`;
  } else if (
    lower.includes('encroach') ||
    lower.includes('footpath') ||
    lower.includes('safety') ||
    lower.includes('tree') ||
    lower.includes('danger') ||
    text.includes('ஆக்கிரமிப்பு') ||
    text.includes('பாதுகாப்பு')
  ) {
    suggestedCategory = 'encroachment_safety';
    suggestedTitle = `Public safety / encroachment concern near ${wardArea}`;
  }

  let suggestedSeverity: ComplaintSeverity = 'medium';
  if (
    lower.includes('critical') ||
    lower.includes('accident') ||
    lower.includes('emergency') ||
    lower.includes('live wire') ||
    text.includes('அவசரம்') ||
    text.includes('விபத்து')
  ) {
    suggestedSeverity = 'critical';
  } else if (
    lower.includes('severe') ||
    lower.includes('deep') ||
    lower.includes('overflow') ||
    lower.includes('blocked') ||
    lower.includes('dark') ||
    text.includes('அதிகம்') ||
    text.includes('ஆழமான')
  ) {
    suggestedSeverity = 'high';
  }

  return {
    cleanedText: text.trim(),
    suggestedTitle,
    suggestedCategory,
    suggestedSeverity,
  };
}

export function analyzeImageHeuristic(params: {
  fileName?: string;
  wardArea: string;
}): AiImageAnalysisResult {
  const nameCue = (params.fileName ?? '').replace(/[_-]+/g, ' ');
  const parsed = parseCivicTextSuggestions(nameCue, params.wardArea);

  const category =
    parsed.suggestedCategory === 'other' ? 'pothole_roads' : parsed.suggestedCategory;
  const dept = getDepartmentForCategory(category);

  const descriptions: Record<ComplaintCategory, string> = {
    pothole_roads: `Surface road damage / pothole detected in uploaded photograph near ${params.wardArea}. Requires inspection and patching to prevent traffic hazards.`,
    garbage_waste: `Accumulated solid waste or overflowing bin detected in uploaded photograph near ${params.wardArea}. Requires waste clearance and sanitization.`,
    streetlight: `Damaged or unlit streetlight infrastructure observed in uploaded photograph near ${params.wardArea}. Requires electrical inspection.`,
    water_drainage: `Waterlogging, leakage, or blocked drainage observed in uploaded photograph near ${params.wardArea}. Requires drainage clearing or pipe repair.`,
    encroachment_safety: `Footpath obstruction or public safety hazard observed in uploaded photograph near ${params.wardArea}. Requires town planning inspection.`,
    other: `Civic infrastructure issue detected in uploaded photograph near ${params.wardArea}.`,
  };

  const titles: Record<ComplaintCategory, string> = {
    pothole_roads: `Road surface damage reported near ${params.wardArea}`,
    garbage_waste: `Uncollected garbage / waste pile near ${params.wardArea}`,
    streetlight: `Streetlight outage / fixture fault near ${params.wardArea}`,
    water_drainage: `Drainage blockage / water leakage near ${params.wardArea}`,
    encroachment_safety: `Public walkway obstruction near ${params.wardArea}`,
    other: `Civic maintenance issue near ${params.wardArea}`,
  };

  return {
    detectedIssue: titles[category],
    suggestedTitle: titles[category],
    suggestedDescription: descriptions[category],
    suggestedCategory: category,
    suggestedSeverity: parsed.suggestedSeverity,
    recommendedDepartmentId: dept.id,
    recommendedDepartmentName: dept.name,
    confidence: parsed.suggestedCategory === 'other' ? 0.72 : 0.88,
    source: 'local_heuristic',
  };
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

export async function analyzeComplaintImage(params: {
  file?: File;
  fileName?: string;
  wardArea: string;
}): Promise<AiImageAnalysisResult> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  const imageParts = params.file ? await fileToBase64Parts(params.file) : null;

  if (apiKey && apiKey.trim().length > 0 && imageParts && !imageParts.mimeType.includes('svg')) {
    try {
      const prompt = `You are a civic complaint triage assistant for Coimbatore, India.
Analyze this civic issue photograph (location context: ${params.wardArea}, Coimbatore) and return ONLY valid JSON with these exact keys:
{
  "detectedIssue": "short phrase describing what is visible",
  "suggestedTitle": "concise complaint title under 70 chars",
  "suggestedDescription": "2-sentence civic complaint description",
  "suggestedCategory": "one of: pothole_roads, garbage_waste, streetlight, water_drainage, encroachment_safety, other",
  "suggestedSeverity": "one of: low, medium, high, critical",
  "confidence": 0.0 to 1.0
}`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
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
              responseMimeType: 'application/json',
            },
          }),
        }
      );

      if (response.ok) {
        const json = (await response.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const parsed = JSON.parse(rawText) as Partial<AiImageAnalysisResult>;
          const category = parsed.suggestedCategory ?? 'other';
          const dept = getDepartmentForCategory(category);
          return {
            detectedIssue: parsed.detectedIssue ?? 'Civic issue detected',
            suggestedTitle: parsed.suggestedTitle ?? `Civic issue near ${params.wardArea}`,
            suggestedDescription:
              parsed.suggestedDescription ?? 'Civic issue identified from uploaded photograph.',
            suggestedCategory: category,
            suggestedSeverity: parsed.suggestedSeverity ?? 'medium',
            recommendedDepartmentId: dept.id,
            recommendedDepartmentName: dept.name,
            confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.85,
            source: 'gemini',
          };
        }
      }
    } catch {
      // Fall back cleanly to local heuristic triage
    }
  }

  return analyzeImageHeuristic({
    fileName: params.file?.name ?? params.fileName,
    wardArea: params.wardArea,
  });
}
