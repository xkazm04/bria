/**
 * Style DNA Extraction Service
 *
 * Extracts visual patterns from reference images using FIBO Inspire
 * and aggregates them into a consistent Style DNA
 */

import { getFiboClient } from '../fibo/client';
import type { FIBOStructuredPrompt } from '../types';
import type {
  ReferenceImageAnalysis,
  StyleDNA,
  ColorGradingCurve,
  CompositionPreference,
  LightingTendency,
  AestheticChoice,
  StyleDNAAnalysisProgress,
} from './types';
import {
  DEFAULT_COLOR_GRADING,
  DEFAULT_COMPOSITION,
  DEFAULT_LIGHTING_TENDENCY,
  DEFAULT_AESTHETIC_CHOICE,
} from './types';

// ==================== Utility Functions ====================

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

// ==================== Color Analysis ====================

/**
 * Extract color grading information from a structured prompt
 */
function extractColorGrading(prompt: FIBOStructuredPrompt): ColorGradingCurve {
  const colorScheme = prompt.aesthetics?.color_scheme?.toLowerCase() || '';
  const mood = prompt.aesthetics?.mood_atmosphere?.toLowerCase() || '';
  const lighting = prompt.lighting?.conditions?.toLowerCase() || '';

  // Determine contrast from lighting and mood
  let contrast: ColorGradingCurve['contrast'] = 'medium';
  if (colorScheme.includes('high contrast') || mood.includes('dramatic')) {
    contrast = 'very-high';
  } else if (colorScheme.includes('soft') || mood.includes('peaceful')) {
    contrast = 'low';
  } else if (lighting.includes('hard') || lighting.includes('dramatic')) {
    contrast = 'high';
  }

  // Determine saturation
  let saturation: ColorGradingCurve['saturation'] = 'natural';
  if (colorScheme.includes('vibrant') || mood.includes('vibrant')) {
    saturation = 'vibrant';
  } else if (colorScheme.includes('muted') || colorScheme.includes('desaturated')) {
    saturation = 'desaturated';
  } else if (colorScheme.includes('saturated') || colorScheme.includes('bold')) {
    saturation = 'oversaturated';
  }

  // Extract shadow/midtone/highlight info from color scheme
  const shadows = colorScheme.includes('deep') ? 'deep blacks' :
                  colorScheme.includes('lifted') ? 'lifted shadows' : 'neutral';
  const highlights = colorScheme.includes('bright') ? 'bright highlights' :
                     colorScheme.includes('muted') ? 'muted highlights' : 'neutral';

  return {
    shadows,
    midtones: colorScheme || 'neutral',
    highlights,
    contrast,
    saturation,
  };
}

// ==================== Composition Analysis ====================

/**
 * Extract composition preferences from a structured prompt
 */
function extractComposition(prompt: FIBOStructuredPrompt): Partial<CompositionPreference> {
  const composition = prompt.aesthetics?.composition || '';
  const focalLength = prompt.photographic_characteristics?.lens_focal_length || '50mm';
  const dof = prompt.photographic_characteristics?.depth_of_field || '';
  const focus = prompt.photographic_characteristics?.focus || '';

  // Determine subject placement from focus description
  let subjectPlacement = 'center';
  if (focus.toLowerCase().includes('left')) {
    subjectPlacement = 'left-third';
  } else if (focus.toLowerCase().includes('right')) {
    subjectPlacement = 'right-third';
  } else if (composition === 'rule-of-thirds') {
    subjectPlacement = 'offset';
  }

  // Determine negative space from composition and focal length
  let negativeSpace: CompositionPreference['negativeSpace'] = 'balanced';
  const focalMm = parseInt(focalLength);
  if (focalMm >= 85 || dof === 'shallow') {
    negativeSpace = 'generous'; // Bokeh creates more negative space
  } else if (focalMm <= 24 || composition === 'symmetrical') {
    negativeSpace = 'minimal';
  }

  return {
    dominantComposition: composition || 'balanced',
    subjectPlacement,
    negativeSpace,
    frameBalance: composition === 'asymmetrical' ? 'dynamic' : 'harmonious',
  };
}

// ==================== Lighting Analysis ====================

/**
 * Extract lighting tendencies from a structured prompt
 */
function extractLighting(prompt: FIBOStructuredPrompt): Partial<LightingTendency> {
  const conditions = prompt.lighting?.conditions || '';
  const direction = prompt.lighting?.direction || '';
  const shadows = prompt.lighting?.shadows || '';
  const mood = prompt.aesthetics?.mood_atmosphere || '';

  // Determine primary light source
  let primaryLightSource = 'natural';
  if (conditions.toLowerCase().includes('studio')) {
    primaryLightSource = 'studio';
  } else if (conditions.toLowerCase().includes('neon') || conditions.toLowerCase().includes('artificial')) {
    primaryLightSource = 'artificial';
  } else if (conditions.toLowerCase().includes('golden')) {
    primaryLightSource = 'golden hour sun';
  }

  // Determine lighting style
  let lightingStyle = 'natural';
  if (conditions.toLowerCase().includes('soft') || conditions.toLowerCase().includes('diffused')) {
    lightingStyle = 'soft diffused';
  } else if (conditions.toLowerCase().includes('hard') || conditions.toLowerCase().includes('dramatic')) {
    lightingStyle = 'hard dramatic';
  } else if (conditions.toLowerCase().includes('rim')) {
    lightingStyle = 'rim/edge';
  }

  return {
    primaryLightSource,
    lightingStyle,
    direction,
    shadowCharacter: shadows,
    contrastLevel: shadows === 'hard' ? 'high' : shadows === 'soft' ? 'low' : 'medium',
    mood: mood || 'neutral',
  };
}

// ==================== Aesthetics Analysis ====================

/**
 * Extract aesthetic choices from a structured prompt
 */
function extractAesthetics(prompt: FIBOStructuredPrompt): Partial<AestheticChoice> {
  const colorScheme = prompt.aesthetics?.color_scheme || '';
  const mood = prompt.aesthetics?.mood_atmosphere || '';
  const style = prompt.artistic_style || '';
  const medium = prompt.style_medium || '';

  // Extract colors from color scheme (basic extraction)
  const colorWords = ['red', 'blue', 'green', 'yellow', 'orange', 'purple', 'pink',
                      'cyan', 'magenta', 'teal', 'amber', 'gold', 'silver', 'black',
                      'white', 'gray', 'brown', 'beige', 'cream'];
  const dominantColors = colorWords.filter(color =>
    colorScheme.toLowerCase().includes(color)
  );

  // Determine color temperature
  let colorTemperature: AestheticChoice['colorTemperature'] = 'neutral';
  if (colorScheme.includes('warm') || colorScheme.includes('amber') ||
      colorScheme.includes('orange') || colorScheme.includes('golden')) {
    colorTemperature = 'warm';
  } else if (colorScheme.includes('cool') || colorScheme.includes('blue') ||
             colorScheme.includes('cyan')) {
    colorTemperature = 'cool';
  }

  // Determine detail level from style
  let detailLevel: AestheticChoice['detailLevel'] = 'moderate';
  if (style.includes('minimal') || style.includes('simple')) {
    detailLevel = 'minimal';
  } else if (style.includes('intricate') || style.includes('detailed') ||
             medium.includes('macro') || medium.includes('close-up')) {
    detailLevel = 'rich';
  }

  return {
    dominantColors,
    colorTemperature,
    texturePreference: medium.includes('smooth') ? 'smooth' :
                       medium.includes('texture') ? 'textured' : 'natural',
    detailLevel,
    overallMood: mood || 'neutral',
  };
}

// ==================== Keyword Extraction ====================

/**
 * Extract relevant keywords from a structured prompt
 */
function extractKeywords(prompt: FIBOStructuredPrompt): string[] {
  const keywords: string[] = [];

  // From short description
  if (prompt.short_description) {
    // Extract key adjectives and nouns
    const words = prompt.short_description.split(/\s+/);
    keywords.push(...words.filter(w => w.length > 3));
  }

  // From context
  if (prompt.context) {
    const contextWords = prompt.context.split(/[,\s]+/).filter(w => w.length > 3);
    keywords.push(...contextWords);
  }

  // From style
  if (prompt.artistic_style) {
    keywords.push(prompt.artistic_style);
  }

  // From mood
  if (prompt.aesthetics?.mood_atmosphere) {
    keywords.push(prompt.aesthetics.mood_atmosphere);
  }

  // From lighting
  if (prompt.lighting?.conditions && prompt.lighting.conditions.length > 3) {
    keywords.push(prompt.lighting.conditions);
  }

  // Dedupe and clean
  return [...new Set(keywords)]
    .map(k => k.toLowerCase().trim())
    .filter(k => k.length > 2 && !k.match(/^\d+$/));
}

// ==================== Main Analysis Function ====================

/**
 * Analyze a single reference image and extract all visual patterns
 */
export async function analyzeReferenceImage(
  imageUrl: string,
  onProgress?: (message: string) => void
): Promise<ReferenceImageAnalysis | null> {
  const client = getFiboClient();

  if (!client.isAvailable()) {
    throw new Error('FIBO API not available. Please check your FAL_KEY.');
  }

  try {
    onProgress?.('Extracting visual DNA from image...');

    // Use FIBO Inspire to extract the structured prompt
    const response = await client.inspire(imageUrl, {
      seed: 12345, // Consistent seed for reproducibility
      steps: 30,
      aspectRatio: '1:1',
    });

    const structuredPrompt = response.structured_prompt;

    if (!structuredPrompt) {
      throw new Error('Failed to extract structured prompt from image');
    }

    onProgress?.('Analyzing color patterns...');
    const colorGrading = extractColorGrading(structuredPrompt);

    onProgress?.('Analyzing composition...');
    const composition = extractComposition(structuredPrompt);

    onProgress?.('Analyzing lighting...');
    const lighting = extractLighting(structuredPrompt);

    onProgress?.('Analyzing aesthetics...');
    const aesthetics = extractAesthetics(structuredPrompt);

    onProgress?.('Extracting keywords...');
    const extractedKeywords = extractKeywords(structuredPrompt);

    // Calculate confidence based on completeness of extracted data
    const confidence = calculateConfidence(structuredPrompt);

    const analysis: ReferenceImageAnalysis = {
      id: generateId(),
      imageUrl,
      thumbnailUrl: imageUrl, // Could generate a thumbnail in the future
      uploadedAt: Date.now(),
      structuredPrompt,
      colorGrading,
      composition,
      lighting,
      aesthetics,
      extractedKeywords,
      confidence,
    };

    onProgress?.('Analysis complete');
    return analysis;
  } catch (error) {
    console.error('Failed to analyze reference image:', error);
    return null;
  }
}

/**
 * Calculate confidence score based on data completeness
 */
function calculateConfidence(prompt: FIBOStructuredPrompt): number {
  let score = 0;
  let total = 0;

  // Check various fields
  const checks = [
    !!prompt.short_description,
    !!prompt.background_setting,
    !!prompt.lighting?.conditions,
    !!prompt.lighting?.direction,
    !!prompt.lighting?.shadows,
    !!prompt.photographic_characteristics?.camera_angle,
    !!prompt.photographic_characteristics?.lens_focal_length,
    !!prompt.photographic_characteristics?.depth_of_field,
    !!prompt.aesthetics?.composition,
    !!prompt.aesthetics?.color_scheme,
    !!prompt.aesthetics?.mood_atmosphere,
    !!prompt.artistic_style,
    !!prompt.style_medium,
    (prompt.objects?.length || 0) > 0,
  ];

  for (const check of checks) {
    total++;
    if (check) score++;
  }

  return score / total;
}

// ==================== Aggregation Functions ====================

/**
 * Aggregate color grading from multiple analyses
 */
function aggregateColorGrading(analyses: ReferenceImageAnalysis[]): ColorGradingCurve {
  if (analyses.length === 0) return DEFAULT_COLOR_GRADING;

  // Count occurrences of each value
  const contrastCounts: Record<string, number> = {};
  const saturationCounts: Record<string, number> = {};

  for (const analysis of analyses) {
    const cg = analysis.colorGrading;
    contrastCounts[cg.contrast] = (contrastCounts[cg.contrast] || 0) + 1;
    saturationCounts[cg.saturation] = (saturationCounts[cg.saturation] || 0) + 1;
  }

  // Get most common values
  const mostCommonContrast = Object.entries(contrastCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0] as ColorGradingCurve['contrast'] || 'medium';
  const mostCommonSaturation = Object.entries(saturationCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0] as ColorGradingCurve['saturation'] || 'natural';

  return {
    shadows: analyses[0]?.colorGrading.shadows || 'neutral',
    midtones: analyses[0]?.colorGrading.midtones || 'neutral',
    highlights: analyses[0]?.colorGrading.highlights || 'neutral',
    contrast: mostCommonContrast,
    saturation: mostCommonSaturation,
  };
}

/**
 * Aggregate composition preferences from multiple analyses
 */
function aggregateComposition(analyses: ReferenceImageAnalysis[]): CompositionPreference {
  if (analyses.length === 0) return DEFAULT_COMPOSITION;

  const compositionCounts: Record<string, number> = {};
  const spaceCounts: Record<string, number> = {};

  for (const analysis of analyses) {
    const comp = analysis.composition;
    if (comp.dominantComposition) {
      compositionCounts[comp.dominantComposition] = (compositionCounts[comp.dominantComposition] || 0) + 1;
    }
    if (comp.negativeSpace) {
      spaceCounts[comp.negativeSpace] = (spaceCounts[comp.negativeSpace] || 0) + 1;
    }
  }

  const mostCommonComposition = Object.entries(compositionCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0] || 'rule-of-thirds';
  const mostCommonSpace = Object.entries(spaceCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0] as CompositionPreference['negativeSpace'] || 'balanced';

  return {
    dominantComposition: mostCommonComposition,
    aspectRatioPreference: '1:1',
    subjectPlacement: analyses[0]?.composition.subjectPlacement || 'center',
    negativeSpace: mostCommonSpace,
    frameBalance: analyses[0]?.composition.frameBalance || 'harmonious',
  };
}

/**
 * Aggregate lighting tendencies from multiple analyses
 */
function aggregateLighting(analyses: ReferenceImageAnalysis[]): LightingTendency {
  if (analyses.length === 0) return DEFAULT_LIGHTING_TENDENCY;

  const sourceCounts: Record<string, number> = {};
  const styleCounts: Record<string, number> = {};
  const directionCounts: Record<string, number> = {};

  for (const analysis of analyses) {
    const light = analysis.lighting;
    if (light.primaryLightSource) {
      sourceCounts[light.primaryLightSource] = (sourceCounts[light.primaryLightSource] || 0) + 1;
    }
    if (light.lightingStyle) {
      styleCounts[light.lightingStyle] = (styleCounts[light.lightingStyle] || 0) + 1;
    }
    if (light.direction) {
      directionCounts[light.direction] = (directionCounts[light.direction] || 0) + 1;
    }
  }

  return {
    primaryLightSource: Object.entries(sourceCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'natural',
    lightingStyle: Object.entries(styleCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'soft',
    direction: Object.entries(directionCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'front',
    shadowCharacter: analyses[0]?.lighting.shadowCharacter || 'soft',
    contrastLevel: analyses[0]?.lighting.contrastLevel || 'medium',
    mood: analyses[0]?.lighting.mood || 'neutral',
  };
}

/**
 * Aggregate aesthetic choices from multiple analyses
 */
function aggregateAesthetics(analyses: ReferenceImageAnalysis[]): AestheticChoice {
  if (analyses.length === 0) return DEFAULT_AESTHETIC_CHOICE;

  // Collect all colors across analyses
  const allColors: string[] = [];
  const temperatureCounts: Record<string, number> = {};
  const moodCounts: Record<string, number> = {};

  for (const analysis of analyses) {
    const aes = analysis.aesthetics;
    if (aes.dominantColors) {
      allColors.push(...aes.dominantColors);
    }
    if (aes.colorTemperature) {
      temperatureCounts[aes.colorTemperature] = (temperatureCounts[aes.colorTemperature] || 0) + 1;
    }
    if (aes.overallMood) {
      moodCounts[aes.overallMood] = (moodCounts[aes.overallMood] || 0) + 1;
    }
  }

  // Get most common colors
  const colorCounts: Record<string, number> = {};
  for (const color of allColors) {
    colorCounts[color] = (colorCounts[color] || 0) + 1;
  }
  const dominantColors = Object.entries(colorCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([color]) => color);

  const mostCommonTemperature = Object.entries(temperatureCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0] as AestheticChoice['colorTemperature'] || 'neutral';
  const mostCommonMood = Object.entries(moodCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0] || 'neutral';

  return {
    colorPalette: dominantColors,
    dominantColors,
    colorTemperature: mostCommonTemperature,
    colorHarmony: 'balanced',
    texturePreference: analyses[0]?.aesthetics.texturePreference || 'natural',
    detailLevel: analyses[0]?.aesthetics.detailLevel || 'moderate',
    overallMood: mostCommonMood,
  };
}

/**
 * Extract consistency keywords (appear in multiple images)
 */
function extractConsistencyKeywords(analyses: ReferenceImageAnalysis[]): string[] {
  if (analyses.length < 2) {
    return analyses[0]?.extractedKeywords || [];
  }

  const keywordCounts: Record<string, number> = {};
  for (const analysis of analyses) {
    for (const keyword of analysis.extractedKeywords) {
      keywordCounts[keyword] = (keywordCounts[keyword] || 0) + 1;
    }
  }

  // Return keywords that appear in at least 30% of images
  const threshold = Math.ceil(analyses.length * 0.3);
  return Object.entries(keywordCounts)
    .filter(([, count]) => count >= threshold)
    .sort((a, b) => b[1] - a[1])
    .map(([keyword]) => keyword);
}

/**
 * Create a merged template prompt from multiple analyses
 */
function createTemplatePrompt(analyses: ReferenceImageAnalysis[]): Partial<FIBOStructuredPrompt> {
  if (analyses.length === 0) return {};

  // Use the most complete analysis as a base
  const baseAnalysis = analyses.reduce((best, current) =>
    current.confidence > best.confidence ? current : best
  );

  const basePrompt = baseAnalysis.structuredPrompt;

  // Aggregate lighting
  const lightingCounts: Record<string, number> = {};
  for (const analysis of analyses) {
    const cond = analysis.structuredPrompt.lighting?.conditions;
    if (cond) {
      lightingCounts[cond] = (lightingCounts[cond] || 0) + 1;
    }
  }
  const mostCommonLighting = Object.entries(lightingCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0];

  return {
    lighting: mostCommonLighting ? {
      ...basePrompt.lighting,
      conditions: mostCommonLighting as typeof basePrompt.lighting.conditions,
    } : basePrompt.lighting,
    photographic_characteristics: basePrompt.photographic_characteristics,
    aesthetics: basePrompt.aesthetics,
    artistic_style: basePrompt.artistic_style,
    style_medium: basePrompt.style_medium,
  };
}

// ==================== Main Aggregation Function ====================

/**
 * Recompute aggregated patterns for a Style DNA
 */
export function recomputeAggregatedPatterns(styleDna: StyleDNA): StyleDNA['aggregatedPatterns'] {
  const analyses = styleDna.referenceImages;

  return {
    colorGrading: aggregateColorGrading(analyses),
    composition: aggregateComposition(analyses),
    lighting: aggregateLighting(analyses),
    aesthetics: aggregateAesthetics(analyses),
  };
}

/**
 * Analyze all reference images for a Style DNA
 */
export async function analyzeAllReferenceImages(
  styleDna: StyleDNA,
  onProgress?: (progress: StyleDNAAnalysisProgress) => void
): Promise<{
  analyses: ReferenceImageAnalysis[];
  aggregatedPatterns: StyleDNA['aggregatedPatterns'];
  templatePrompt: Partial<FIBOStructuredPrompt>;
  consistencyKeywords: string[];
  overallConfidence: number;
}> {
  const imageUrls = styleDna.referenceImages.map(r => r.imageUrl);
  const analyses: ReferenceImageAnalysis[] = [];

  for (let i = 0; i < imageUrls.length; i++) {
    const url = imageUrls[i];

    onProgress?.({
      total: imageUrls.length,
      completed: i,
      currentImage: url,
      status: 'analyzing',
    });

    const analysis = await analyzeReferenceImage(url);
    if (analysis) {
      analyses.push(analysis);
    }
  }

  onProgress?.({
    total: imageUrls.length,
    completed: imageUrls.length,
    status: 'aggregating',
  });

  // Compute aggregated patterns
  const aggregatedPatterns = {
    colorGrading: aggregateColorGrading(analyses),
    composition: aggregateComposition(analyses),
    lighting: aggregateLighting(analyses),
    aesthetics: aggregateAesthetics(analyses),
  };

  const templatePrompt = createTemplatePrompt(analyses);
  const consistencyKeywords = extractConsistencyKeywords(analyses);

  // Calculate overall confidence
  const overallConfidence = analyses.length > 0
    ? analyses.reduce((sum, a) => sum + a.confidence, 0) / analyses.length
    : 0;

  onProgress?.({
    total: imageUrls.length,
    completed: imageUrls.length,
    status: 'done',
  });

  return {
    analyses,
    aggregatedPatterns,
    templatePrompt,
    consistencyKeywords,
    overallConfidence,
  };
}
