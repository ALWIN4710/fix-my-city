import { describe, expect, it } from 'vitest';
import {
  analyzeImageHeuristic,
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

  it('maps each civic category to a valid department', () => {
    expect(getDepartmentForCategory('water_drainage').id).toBe('dept-water');
    expect(getDepartmentForCategory('pothole_roads').id).toBe('dept-roads');
    expect(getDepartmentForCategory('garbage_waste').id).toBe('dept-waste');
  });
});
