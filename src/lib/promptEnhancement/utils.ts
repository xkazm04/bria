/**
 * Common Enhancement Utilities
 *
 * Shared logic for color scheme merging, lighting override, and aesthetic blending
 * Used by all enhancers to avoid duplication
 */

import type {
  FIBOStructuredPrompt,
  LightingSettings,
  AestheticSettings,
  PhotographicCharacteristics,
} from '../types';
import type {
  ColorSchemeMergeOptions,
  LightingOverrideOptions,
  AestheticBlendOptions,
  EnhancementCategory,
} from './types';

// ==================== Color Scheme Utilities ====================

/**
 * Merge color schemes together
 */
export function mergeColorSchemes(options: ColorSchemeMergeOptions): string {
  const { base, overlay, mode } = options;

  if (!overlay) return base;
  if (!base) return overlay;

  switch (mode) {
    case 'replace':
      return overlay;
    case 'prepend':
      return `${overlay}, ${base}`;
    case 'append':
    default:
      return `${base}, ${overlay}`;
  }
}

/**
 * Extract color scheme from multiple hex values
 */
export function hexColorsToScheme(hexColors: string[], limit: number = 3): string {
  if (hexColors.length === 0) return '';
  const colors = hexColors.slice(0, limit);
  return `brand colors (${colors.join(', ')})`;
}

/**
 * Parse contrast/saturation descriptors and append to color scheme
 */
export function appendColorModifiers(
  scheme: string,
  modifiers: { contrast?: string; saturation?: string; temperature?: string }
): string {
  const parts: string[] = [];

  if (modifiers.contrast && modifiers.contrast !== 'medium') {
    parts.push(`${modifiers.contrast} contrast`);
  }
  if (modifiers.saturation && modifiers.saturation !== 'natural') {
    parts.push(`${modifiers.saturation} saturation`);
  }
  if (modifiers.temperature && modifiers.temperature !== 'neutral') {
    parts.push(`${modifiers.temperature} tones`);
  }

  if (parts.length === 0) return scheme;

  const modifierStr = parts.join(', ');
  return scheme ? `${scheme}, ${modifierStr}` : modifierStr;
}

// ==================== Lighting Utilities ====================

/**
 * Override lighting settings with strength-based blending
 */
export function overrideLighting(options: LightingOverrideOptions): LightingSettings {
  const { source, target, strength } = options;

  // For strength < threshold, don't override
  if (strength < 0.5) {
    return target;
  }

  return {
    conditions: source.conditions || target.conditions,
    direction: source.direction || target.direction,
    shadows: source.shadows || target.shadows,
  };
}

/**
 * Merge lighting settings, preferring source values when present
 */
export function mergeLighting(
  base: LightingSettings,
  overlay: Partial<LightingSettings>
): LightingSettings {
  return {
    conditions: overlay.conditions || base.conditions,
    direction: overlay.direction || base.direction,
    shadows: overlay.shadows || base.shadows,
  };
}

// ==================== Aesthetic Utilities ====================

/**
 * Blend aesthetic settings between two configurations
 */
export function blendAesthetics(options: AestheticBlendOptions): AestheticSettings {
  const { base, overlay, factor } = options;

  // For factor = 0, use all base; for factor = 1, use all overlay
  if (factor === 0) return base;
  if (factor === 1 && overlay.composition && overlay.color_scheme && overlay.mood_atmosphere) {
    return overlay as AestheticSettings;
  }

  return {
    composition: overlay.composition || base.composition,
    color_scheme: overlay.color_scheme
      ? mergeColorSchemes({ base: base.color_scheme, overlay: overlay.color_scheme, mode: 'append' })
      : base.color_scheme,
    mood_atmosphere: overlay.mood_atmosphere || base.mood_atmosphere,
  };
}

/**
 * Apply aesthetic overrides selectively
 */
export function applyAestheticOverrides(
  base: AestheticSettings,
  overrides: {
    composition?: string;
    colorScheme?: string;
    mood?: string;
  }
): AestheticSettings {
  return {
    composition: (overrides.composition as AestheticSettings['composition']) || base.composition,
    color_scheme: overrides.colorScheme
      ? mergeColorSchemes({ base: base.color_scheme, overlay: overrides.colorScheme, mode: 'append' })
      : base.color_scheme,
    mood_atmosphere: (overrides.mood as AestheticSettings['mood_atmosphere']) || base.mood_atmosphere,
  };
}

// ==================== Photographic Utilities ====================

/**
 * Merge photographic characteristics
 */
export function mergePhotographic(
  base: PhotographicCharacteristics,
  overlay: Partial<PhotographicCharacteristics>
): PhotographicCharacteristics {
  return {
    camera_angle: overlay.camera_angle || base.camera_angle,
    lens_focal_length: overlay.lens_focal_length || base.lens_focal_length,
    depth_of_field: overlay.depth_of_field || base.depth_of_field,
    focus: overlay.focus || base.focus,
  };
}

// ==================== Keyword Utilities ====================

/**
 * Append keywords to context string
 */
export function appendKeywordsToContext(
  context: string,
  keywords: string[],
  strength: number = 1.0
): string {
  if (keywords.length === 0 || strength === 0) return context;

  // Apply strength by limiting the number of keywords
  const keywordCount = Math.ceil(keywords.length * strength);
  const selectedKeywords = keywords.slice(0, keywordCount);

  if (selectedKeywords.length === 0) return context;

  const keywordsStr = selectedKeywords.join(', ');
  return context ? `${context}, ${keywordsStr}` : keywordsStr;
}

/**
 * Deduplicate and merge keyword arrays
 */
export function mergeKeywords(...keywordArrays: string[][]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const arr of keywordArrays) {
    for (const kw of arr) {
      const normalized = kw.toLowerCase().trim();
      if (normalized && !seen.has(normalized)) {
        seen.add(normalized);
        result.push(kw.trim());
      }
    }
  }

  return result;
}

// ==================== Prompt Utilities ====================

/**
 * Deep clone a FIBO structured prompt
 */
export function clonePrompt(prompt: FIBOStructuredPrompt): FIBOStructuredPrompt {
  return {
    ...prompt,
    objects: prompt.objects ? [...prompt.objects.map(obj => ({ ...obj }))] : [],
    photographic_characteristics: prompt.photographic_characteristics
      ? { ...prompt.photographic_characteristics }
      : { camera_angle: 'eye-level', lens_focal_length: '50mm', depth_of_field: 'moderate', focus: 'subject' },
    lighting: prompt.lighting
      ? { ...prompt.lighting }
      : { conditions: 'natural', direction: 'front', shadows: 'soft' },
    aesthetics: prompt.aesthetics
      ? { ...prompt.aesthetics }
      : { composition: 'rule-of-thirds', color_scheme: '', mood_atmosphere: 'neutral' },
    text_render: prompt.text_render ? [...prompt.text_render] : undefined,
  };
}

/**
 * Check if a category was modified by comparing prompt sections
 */
export function detectModifiedCategories(
  original: FIBOStructuredPrompt,
  modified: FIBOStructuredPrompt
): EnhancementCategory[] {
  const categories: EnhancementCategory[] = [];

  // Check lighting
  if (JSON.stringify(original.lighting) !== JSON.stringify(modified.lighting)) {
    categories.push('lighting');
  }

  // Check camera/photographic
  if (JSON.stringify(original.photographic_characteristics) !== JSON.stringify(modified.photographic_characteristics)) {
    categories.push('camera');
  }

  // Check aesthetics (composition and mood)
  if (original.aesthetics?.composition !== modified.aesthetics?.composition ||
      original.aesthetics?.mood_atmosphere !== modified.aesthetics?.mood_atmosphere) {
    categories.push('aesthetics');
  }

  // Check color scheme
  if (original.aesthetics?.color_scheme !== modified.aesthetics?.color_scheme) {
    categories.push('colorScheme');
  }

  // Check artistic style
  if (original.artistic_style !== modified.artistic_style ||
      original.style_medium !== modified.style_medium) {
    categories.push('artisticStyle');
  }

  // Check context (keywords)
  if (original.context !== modified.context) {
    categories.push('keywords');
  }

  return categories;
}

/**
 * Check if modification of a category should be blocked
 */
export function shouldBlockModification(
  category: EnhancementCategory,
  modifiedCategories: Set<EnhancementCategory>,
  allowOverwrite: boolean,
  respectLocking: boolean
): boolean {
  if (!respectLocking) return false;
  if (allowOverwrite) return false;
  return modifiedCategories.has(category);
}
