/**
 * Unified Transformation System for FIBO
 *
 * Treats style presets and camera settings as composable transformations
 * that can be stacked, interpolated, and saved as user presets.
 */

import type {
  FIBOStructuredPrompt,
  CameraAngle,
  LightingCondition,
  DepthOfField,
  LightingDirection,
  ShadowType,
  CompositionType,
  MoodType,
} from '@/lib/types';
import { createDefaultPrompt } from './fiboSchema';

// ==================== Core Types ====================

/**
 * A Transformation is a "lens" through which to view or generate images.
 * It contains partial FIBO prompt overrides and generation settings.
 */
export interface Transformation {
  id: string;
  name: string;
  description: string;
  category: TransformationCategory;
  /** Visual representation */
  thumbnail?: string;
  colorGradient?: string;
  icon?: string;
  /** Partial prompt overrides to apply */
  promptOverrides: Partial<FIBOStructuredPrompt>;
  /** Generation settings (guidance, steps) */
  generationSettings: GenerationSettings;
  /** Tags for search/filtering */
  tags?: string[];
  /** Whether this is a user-created preset */
  isUserPreset?: boolean;
  /** Original transformations if this is a composite */
  sourceTransformations?: string[];
  /** Blend weights if this is interpolated */
  blendWeights?: Record<string, number>;
  /** Creation timestamp for user presets */
  createdAt?: number;
}

export type TransformationCategory =
  | 'style'
  | 'camera'
  | 'lighting'
  | 'mood'
  | 'composite'
  | 'user';

export interface GenerationSettings {
  guidanceScale: number;
  steps: number;
}

// ==================== Transformation Stack ====================

/**
 * A stack of transformations to be applied in order.
 * Later transformations override earlier ones for conflicting properties.
 */
export interface TransformationStack {
  /** Ordered list of transformation IDs */
  transformationIds: string[];
  /** Optional per-transformation weights for interpolation (0-1) */
  weights?: Record<string, number>;
  /** Whether to use interpolation mode instead of override mode */
  useInterpolation?: boolean;
}

// ==================== Interpolation Types ====================

export interface InterpolationConfig {
  /** Transformations to blend */
  transformations: Transformation[];
  /** Weight for each transformation (0-1, should sum to 1) */
  weights: number[];
}

// ==================== Built-in Transformations ====================

export const STYLE_TRANSFORMATIONS: Transformation[] = [
  {
    id: 'style-default',
    name: 'Default',
    description: 'Balanced settings for general use',
    category: 'style',
    colorGradient: 'linear-gradient(135deg, #6b7280 0%, #9ca3af 100%)',
    promptOverrides: {},
    generationSettings: { guidanceScale: 7.5, steps: 30 },
    tags: ['default', 'balanced'],
  },
  {
    id: 'style-photo',
    name: 'Photo',
    description: 'Photorealistic imagery with natural lighting',
    category: 'style',
    colorGradient: 'linear-gradient(135deg, #059669 0%, #34d399 100%)',
    promptOverrides: {
      style_medium: 'photography',
      artistic_style: 'photorealistic',
      photographic_characteristics: {
        camera_angle: 'eye-level',
        lens_focal_length: '50mm',
        depth_of_field: 'moderate',
        focus: 'sharp subject focus',
      },
      lighting: {
        conditions: 'natural',
        direction: 'front',
        shadows: 'soft',
      },
      aesthetics: {
        composition: 'rule-of-thirds',
        color_scheme: 'natural colors',
        mood_atmosphere: 'neutral',
      },
    },
    generationSettings: { guidanceScale: 8, steps: 40 },
    tags: ['photo', 'realistic', 'natural'],
  },
  {
    id: 'style-artistic',
    name: 'Artistic',
    description: 'Digital art with impressionist touches',
    category: 'style',
    colorGradient: 'linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%)',
    promptOverrides: {
      style_medium: 'digital art',
      artistic_style: 'impressionist',
      aesthetics: {
        composition: 'dynamic',
        color_scheme: 'vibrant palette',
        mood_atmosphere: 'expressive',
      },
      lighting: {
        conditions: 'dramatic',
        direction: 'side-left',
        shadows: 'medium',
      },
    },
    generationSettings: { guidanceScale: 7, steps: 35 },
    tags: ['art', 'digital', 'impressionist'],
  },
  {
    id: 'style-anime',
    name: 'Anime',
    description: 'Japanese animation style illustration',
    category: 'style',
    colorGradient: 'linear-gradient(135deg, #f472b6 0%, #fb7185 100%)',
    promptOverrides: {
      style_medium: 'anime illustration',
      artistic_style: 'anime',
      aesthetics: {
        composition: 'center',
        color_scheme: 'bright saturated colors',
        mood_atmosphere: 'vibrant',
      },
      lighting: {
        conditions: 'soft',
        direction: 'front',
        shadows: 'soft',
      },
    },
    generationSettings: { guidanceScale: 7, steps: 30 },
    tags: ['anime', 'illustration', 'japanese'],
  },
  {
    id: 'style-cinematic',
    name: 'Cinematic',
    description: 'Movie-like dramatic scenes',
    category: 'style',
    colorGradient: 'linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)',
    promptOverrides: {
      style_medium: 'cinematic still',
      artistic_style: 'cinematic',
      photographic_characteristics: {
        camera_angle: 'low-angle',
        lens_focal_length: '35mm',
        depth_of_field: 'shallow',
        focus: 'subject with bokeh background',
      },
      lighting: {
        conditions: 'dramatic',
        direction: 'back',
        shadows: 'hard',
      },
      aesthetics: {
        composition: 'golden-ratio',
        color_scheme: 'cinematic color grading',
        mood_atmosphere: 'dramatic',
      },
    },
    generationSettings: { guidanceScale: 8.5, steps: 45 },
    tags: ['cinematic', 'movie', 'dramatic'],
  },
  {
    id: 'style-3d',
    name: '3D Render',
    description: 'Octane-style 3D rendered imagery',
    category: 'style',
    colorGradient: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
    promptOverrides: {
      style_medium: '3D render',
      artistic_style: 'octane render, unreal engine',
      lighting: {
        conditions: 'studio',
        direction: 'front',
        shadows: 'soft',
      },
      aesthetics: {
        composition: 'center',
        color_scheme: 'clean modern colors',
        mood_atmosphere: 'polished',
      },
    },
    generationSettings: { guidanceScale: 8, steps: 40 },
    tags: ['3d', 'render', 'octane'],
  },
];

export const CAMERA_TRANSFORMATIONS: Transformation[] = [
  {
    id: 'camera-eye-level',
    name: 'Eye Level',
    description: 'Standard viewing height',
    category: 'camera',
    icon: 'Eye',
    promptOverrides: {
      photographic_characteristics: {
        camera_angle: 'eye-level',
        lens_focal_length: '50mm',
        depth_of_field: 'moderate',
        focus: 'subject focus',
      },
    },
    generationSettings: { guidanceScale: 7.5, steps: 30 },
    tags: ['eye-level', 'standard'],
  },
  {
    id: 'camera-low-angle',
    name: 'Low Angle',
    description: 'Looking up, dramatic effect',
    category: 'camera',
    icon: 'ArrowUp',
    promptOverrides: {
      photographic_characteristics: {
        camera_angle: 'low-angle',
        lens_focal_length: '35mm',
        depth_of_field: 'moderate',
        focus: 'subject with sky background',
      },
    },
    generationSettings: { guidanceScale: 7.5, steps: 30 },
    tags: ['low-angle', 'dramatic', 'heroic'],
  },
  {
    id: 'camera-high-angle',
    name: 'High Angle',
    description: 'Looking down, diminishing effect',
    category: 'camera',
    icon: 'ArrowDown',
    promptOverrides: {
      photographic_characteristics: {
        camera_angle: 'high-angle',
        lens_focal_length: '50mm',
        depth_of_field: 'moderate',
        focus: 'subject from above',
      },
    },
    generationSettings: { guidanceScale: 7.5, steps: 30 },
    tags: ['high-angle', 'diminishing'],
  },
  {
    id: 'camera-birds-eye',
    name: "Bird's Eye",
    description: 'Top-down aerial view',
    category: 'camera',
    icon: 'ArrowUpCircle',
    promptOverrides: {
      photographic_characteristics: {
        camera_angle: 'birds-eye',
        lens_focal_length: '24mm',
        depth_of_field: 'deep',
        focus: 'everything in frame',
      },
    },
    generationSettings: { guidanceScale: 7.5, steps: 30 },
    tags: ['birds-eye', 'aerial', 'top-down'],
  },
  {
    id: 'camera-dutch-angle',
    name: 'Dutch Angle',
    description: 'Tilted frame for tension',
    category: 'camera',
    icon: 'RotateCcw',
    promptOverrides: {
      photographic_characteristics: {
        camera_angle: 'dutch-angle',
        lens_focal_length: '35mm',
        depth_of_field: 'shallow',
        focus: 'off-center subject',
      },
    },
    generationSettings: { guidanceScale: 7.5, steps: 30 },
    tags: ['dutch-angle', 'tilted', 'tension'],
  },
  {
    id: 'camera-wide-angle',
    name: 'Wide Angle',
    description: 'Ultra-wide environmental shot',
    category: 'camera',
    icon: 'Maximize2',
    promptOverrides: {
      photographic_characteristics: {
        camera_angle: 'eye-level',
        lens_focal_length: '14mm',
        depth_of_field: 'deep',
        focus: 'environmental',
      },
    },
    generationSettings: { guidanceScale: 7.5, steps: 30 },
    tags: ['wide-angle', 'environmental', 'landscape'],
  },
  {
    id: 'camera-portrait',
    name: 'Portrait',
    description: 'Flattering compression with bokeh',
    category: 'camera',
    icon: 'User',
    promptOverrides: {
      photographic_characteristics: {
        camera_angle: 'eye-level',
        lens_focal_length: '85mm',
        depth_of_field: 'shallow',
        focus: 'sharp subject with creamy bokeh',
      },
    },
    generationSettings: { guidanceScale: 7.5, steps: 30 },
    tags: ['portrait', 'bokeh', 'telephoto'],
  },
  {
    id: 'camera-telephoto',
    name: 'Telephoto',
    description: 'Strong compression, isolated subject',
    category: 'camera',
    icon: 'ZoomIn',
    promptOverrides: {
      photographic_characteristics: {
        camera_angle: 'eye-level',
        lens_focal_length: '200mm',
        depth_of_field: 'shallow',
        focus: 'isolated subject',
      },
    },
    generationSettings: { guidanceScale: 7.5, steps: 30 },
    tags: ['telephoto', 'compression', 'isolated'],
  },
];

export const LIGHTING_TRANSFORMATIONS: Transformation[] = [
  {
    id: 'lighting-golden-hour',
    name: 'Golden Hour',
    description: 'Warm sunset/sunrise light',
    category: 'lighting',
    colorGradient: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
    promptOverrides: {
      lighting: {
        conditions: 'golden-hour',
        direction: 'side-left',
        shadows: 'soft',
      },
      aesthetics: {
        composition: 'rule-of-thirds',
        color_scheme: 'warm golden tones',
        mood_atmosphere: 'warm',
      },
    },
    generationSettings: { guidanceScale: 7.5, steps: 30 },
    tags: ['golden-hour', 'warm', 'sunset'],
  },
  {
    id: 'lighting-dramatic',
    name: 'Dramatic',
    description: 'High contrast, moody lighting',
    category: 'lighting',
    colorGradient: 'linear-gradient(135deg, #1f2937 0%, #374151 100%)',
    promptOverrides: {
      lighting: {
        conditions: 'dramatic',
        direction: 'side-right',
        shadows: 'hard',
      },
      aesthetics: {
        composition: 'asymmetrical',
        color_scheme: 'high contrast',
        mood_atmosphere: 'dramatic',
      },
    },
    generationSettings: { guidanceScale: 8, steps: 35 },
    tags: ['dramatic', 'moody', 'contrast'],
  },
  {
    id: 'lighting-studio',
    name: 'Studio',
    description: 'Controlled professional lighting',
    category: 'lighting',
    colorGradient: 'linear-gradient(135deg, #e5e7eb 0%, #f3f4f6 100%)',
    promptOverrides: {
      lighting: {
        conditions: 'studio',
        direction: 'front',
        shadows: 'soft',
      },
      aesthetics: {
        composition: 'center',
        color_scheme: 'neutral',
        mood_atmosphere: 'neutral',
      },
    },
    generationSettings: { guidanceScale: 7.5, steps: 30 },
    tags: ['studio', 'professional', 'controlled'],
  },
  {
    id: 'lighting-backlit',
    name: 'Backlit',
    description: 'Light from behind subject',
    category: 'lighting',
    colorGradient: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
    promptOverrides: {
      lighting: {
        conditions: 'backlit',
        direction: 'back',
        shadows: 'soft',
      },
      aesthetics: {
        composition: 'center',
        color_scheme: 'silhouette with halo',
        mood_atmosphere: 'ethereal',
      },
    },
    generationSettings: { guidanceScale: 7.5, steps: 30 },
    tags: ['backlit', 'silhouette', 'ethereal'],
  },
  {
    id: 'lighting-rim',
    name: 'Rim Light',
    description: 'Edge lighting for separation',
    category: 'lighting',
    colorGradient: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)',
    promptOverrides: {
      lighting: {
        conditions: 'rim-light',
        direction: 'back',
        shadows: 'medium',
      },
      aesthetics: {
        composition: 'center',
        color_scheme: 'cool with edge highlights',
        mood_atmosphere: 'cool',
      },
    },
    generationSettings: { guidanceScale: 7.5, steps: 30 },
    tags: ['rim-light', 'edge', 'separation'],
  },
  {
    id: 'lighting-soft',
    name: 'Soft Light',
    description: 'Diffused, gentle illumination',
    category: 'lighting',
    colorGradient: 'linear-gradient(135deg, #fdf4ff 0%, #fae8ff 100%)',
    promptOverrides: {
      lighting: {
        conditions: 'soft',
        direction: 'front',
        shadows: 'soft',
      },
      aesthetics: {
        composition: 'center',
        color_scheme: 'pastel tones',
        mood_atmosphere: 'peaceful',
      },
    },
    generationSettings: { guidanceScale: 7.5, steps: 30 },
    tags: ['soft', 'gentle', 'diffused'],
  },
];

export const MOOD_TRANSFORMATIONS: Transformation[] = [
  {
    id: 'mood-vibrant',
    name: 'Vibrant',
    description: 'Energetic and colorful',
    category: 'mood',
    colorGradient: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',
    promptOverrides: {
      aesthetics: {
        composition: 'dynamic',
        color_scheme: 'vibrant saturated colors',
        mood_atmosphere: 'vibrant',
      },
    },
    generationSettings: { guidanceScale: 7.5, steps: 30 },
    tags: ['vibrant', 'colorful', 'energetic'],
  },
  {
    id: 'mood-moody',
    name: 'Moody',
    description: 'Dark and atmospheric',
    category: 'mood',
    colorGradient: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
    promptOverrides: {
      aesthetics: {
        composition: 'asymmetrical',
        color_scheme: 'desaturated dark tones',
        mood_atmosphere: 'moody',
      },
      lighting: {
        conditions: 'dramatic',
        direction: 'side-left',
        shadows: 'hard',
      },
    },
    generationSettings: { guidanceScale: 8, steps: 35 },
    tags: ['moody', 'dark', 'atmospheric'],
  },
  {
    id: 'mood-ethereal',
    name: 'Ethereal',
    description: 'Dreamy and otherworldly',
    category: 'mood',
    colorGradient: 'linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%)',
    promptOverrides: {
      aesthetics: {
        composition: 'center',
        color_scheme: 'soft pastels with highlights',
        mood_atmosphere: 'ethereal',
      },
      lighting: {
        conditions: 'soft',
        direction: 'back',
        shadows: 'soft',
      },
    },
    generationSettings: { guidanceScale: 7, steps: 35 },
    tags: ['ethereal', 'dreamy', 'otherworldly'],
  },
  {
    id: 'mood-peaceful',
    name: 'Peaceful',
    description: 'Calm and serene',
    category: 'mood',
    colorGradient: 'linear-gradient(135deg, #bbf7d0 0%, #86efac 100%)',
    promptOverrides: {
      aesthetics: {
        composition: 'symmetrical',
        color_scheme: 'soft natural greens and blues',
        mood_atmosphere: 'peaceful',
      },
      lighting: {
        conditions: 'natural',
        direction: 'front',
        shadows: 'soft',
      },
    },
    generationSettings: { guidanceScale: 7, steps: 30 },
    tags: ['peaceful', 'calm', 'serene'],
  },
];

// ==================== All Built-in Transformations ====================

export const ALL_TRANSFORMATIONS: Transformation[] = [
  ...STYLE_TRANSFORMATIONS,
  ...CAMERA_TRANSFORMATIONS,
  ...LIGHTING_TRANSFORMATIONS,
  ...MOOD_TRANSFORMATIONS,
];

// ==================== Transformation Registry ====================

let transformationRegistry: Map<string, Transformation> = new Map(
  ALL_TRANSFORMATIONS.map((t) => [t.id, t])
);

/**
 * Get a transformation by ID from the registry
 */
export function getTransformationById(id: string): Transformation | undefined {
  return transformationRegistry.get(id);
}

/**
 * Get all transformations of a specific category
 */
export function getTransformationsByCategory(
  category: TransformationCategory
): Transformation[] {
  return Array.from(transformationRegistry.values()).filter(
    (t) => t.category === category
  );
}

/**
 * Register a user preset transformation
 */
export function registerTransformation(transformation: Transformation): void {
  transformationRegistry.set(transformation.id, transformation);
}

/**
 * Unregister a transformation (for removing user presets)
 */
export function unregisterTransformation(id: string): boolean {
  return transformationRegistry.delete(id);
}

/**
 * Get all registered transformations
 */
export function getAllTransformations(): Transformation[] {
  return Array.from(transformationRegistry.values());
}

/**
 * Search transformations by tag or name
 */
export function searchTransformations(query: string): Transformation[] {
  const lowerQuery = query.toLowerCase();
  return Array.from(transformationRegistry.values()).filter(
    (t) =>
      t.name.toLowerCase().includes(lowerQuery) ||
      t.description.toLowerCase().includes(lowerQuery) ||
      t.tags?.some((tag) => tag.toLowerCase().includes(lowerQuery))
  );
}

// ==================== Deep Merge Utilities ====================

/**
 * Deep merge two partial prompts, with source overriding target
 */
function deepMergePromptOverrides(
  target: Partial<FIBOStructuredPrompt>,
  source: Partial<FIBOStructuredPrompt>
): Partial<FIBOStructuredPrompt> {
  const result: Partial<FIBOStructuredPrompt> = { ...target };

  // Simple string fields
  if (source.short_description !== undefined) {
    result.short_description = source.short_description;
  }
  if (source.objects !== undefined) {
    result.objects = source.objects;
  }
  if (source.background_setting !== undefined) {
    result.background_setting = source.background_setting;
  }
  if (source.style_medium !== undefined) {
    result.style_medium = source.style_medium;
  }
  if (source.context !== undefined) {
    result.context = source.context;
  }
  if (source.artistic_style !== undefined) {
    result.artistic_style = source.artistic_style;
  }
  if (source.text_render !== undefined) {
    result.text_render = source.text_render;
  }

  // Deep merge nested objects
  if (source.photographic_characteristics) {
    result.photographic_characteristics = {
      ...(target.photographic_characteristics || {}),
      ...source.photographic_characteristics,
    } as FIBOStructuredPrompt['photographic_characteristics'];
  }
  if (source.lighting) {
    result.lighting = {
      ...(target.lighting || {}),
      ...source.lighting,
    } as FIBOStructuredPrompt['lighting'];
  }
  if (source.aesthetics) {
    result.aesthetics = {
      ...(target.aesthetics || {}),
      ...source.aesthetics,
    } as FIBOStructuredPrompt['aesthetics'];
  }

  return result;
}

// ==================== Transformation Stacking ====================

/**
 * Apply a single transformation to a base prompt
 */
export function applyTransformation(
  basePrompt: FIBOStructuredPrompt,
  transformation: Transformation
): FIBOStructuredPrompt {
  const merged = deepMergePromptOverrides(
    basePrompt as Partial<FIBOStructuredPrompt>,
    transformation.promptOverrides
  );
  return merged as FIBOStructuredPrompt;
}

/**
 * Apply a stack of transformations in order (later ones override earlier)
 */
export function applyTransformationStack(
  basePrompt: FIBOStructuredPrompt,
  stack: TransformationStack
): { prompt: FIBOStructuredPrompt; settings: GenerationSettings } {
  let result = { ...basePrompt };
  let settings: GenerationSettings = { guidanceScale: 7.5, steps: 30 };

  if (stack.useInterpolation && stack.weights) {
    // Interpolation mode
    const transformations = stack.transformationIds
      .map((id) => getTransformationById(id))
      .filter((t): t is Transformation => t !== undefined);

    const weights = transformations.map(
      (t) => stack.weights?.[t.id] ?? 1 / transformations.length
    );

    const interpolationResult = interpolateTransformations({
      transformations,
      weights,
    });
    result = applyTransformation(basePrompt, interpolationResult);
    settings = interpolationResult.generationSettings;
  } else {
    // Stack mode (sequential override)
    for (const id of stack.transformationIds) {
      const transformation = getTransformationById(id);
      if (transformation) {
        result = applyTransformation(result, transformation);
        // Take generation settings from the last transformation
        settings = { ...transformation.generationSettings };
      }
    }
  }

  return { prompt: result, settings };
}

/**
 * Compose multiple transformations into a single composite transformation
 */
export function composeTransformations(
  transformations: Transformation[],
  compositeName?: string
): Transformation {
  if (transformations.length === 0) {
    return {
      id: `composite-${Date.now()}`,
      name: compositeName || 'Empty Composite',
      description: 'Empty transformation',
      category: 'composite',
      promptOverrides: {},
      generationSettings: { guidanceScale: 7.5, steps: 30 },
    };
  }

  // Merge all prompt overrides
  let mergedOverrides: Partial<FIBOStructuredPrompt> = {};
  for (const t of transformations) {
    mergedOverrides = deepMergePromptOverrides(mergedOverrides, t.promptOverrides);
  }

  // Average generation settings
  const avgGuidance =
    transformations.reduce((sum, t) => sum + t.generationSettings.guidanceScale, 0) /
    transformations.length;
  const avgSteps =
    transformations.reduce((sum, t) => sum + t.generationSettings.steps, 0) /
    transformations.length;

  // Combine tags
  const allTags = new Set<string>();
  for (const t of transformations) {
    t.tags?.forEach((tag) => allTags.add(tag));
  }

  // Generate name from component names
  const name =
    compositeName || transformations.map((t) => t.name).join(' + ');
  const description = `Composite of: ${transformations.map((t) => t.name).join(', ')}`;

  return {
    id: `composite-${Date.now()}`,
    name,
    description,
    category: 'composite',
    promptOverrides: mergedOverrides,
    generationSettings: {
      guidanceScale: Math.round(avgGuidance * 10) / 10,
      steps: Math.round(avgSteps),
    },
    tags: Array.from(allTags),
    sourceTransformations: transformations.map((t) => t.id),
  };
}

// ==================== Interpolation/Blending ====================

/**
 * Interpolate string values based on weights
 * Returns the string with highest weight
 */
function interpolateStrings(values: string[], weights: number[]): string {
  let maxWeight = 0;
  let result = values[0];
  for (let i = 0; i < values.length; i++) {
    if (weights[i] > maxWeight) {
      maxWeight = weights[i];
      result = values[i];
    }
  }
  return result;
}

/**
 * Interpolate numeric values
 */
function interpolateNumbers(values: number[], weights: number[]): number {
  let totalWeight = 0;
  let result = 0;
  for (let i = 0; i < values.length; i++) {
    result += values[i] * weights[i];
    totalWeight += weights[i];
  }
  return totalWeight > 0 ? result / totalWeight : values[0];
}

/**
 * Interpolate nested objects
 */
function interpolateNestedObject<T extends Record<string, unknown>>(
  objects: (T | undefined)[],
  weights: number[]
): T {
  const result: Record<string, unknown> = {};
  const allKeys = new Set<string>();

  // Collect all keys
  for (const obj of objects) {
    if (obj) {
      Object.keys(obj).forEach((key) => allKeys.add(key));
    }
  }

  // Interpolate each key
  for (const key of allKeys) {
    const values: unknown[] = [];
    const valueWeights: number[] = [];

    for (let i = 0; i < objects.length; i++) {
      const obj = objects[i];
      if (obj && obj[key] !== undefined) {
        values.push(obj[key]);
        valueWeights.push(weights[i]);
      }
    }

    if (values.length > 0) {
      if (typeof values[0] === 'number') {
        result[key] = interpolateNumbers(
          values as number[],
          valueWeights
        );
      } else if (typeof values[0] === 'string') {
        result[key] = interpolateStrings(
          values as string[],
          valueWeights
        );
      } else {
        // For non-primitive types, use highest weight value
        result[key] = values[valueWeights.indexOf(Math.max(...valueWeights))];
      }
    }
  }

  return result as T;
}

/**
 * Interpolate multiple transformations with given weights
 */
export function interpolateTransformations(
  config: InterpolationConfig
): Transformation {
  const { transformations, weights } = config;

  if (transformations.length === 0) {
    return {
      id: `interpolated-${Date.now()}`,
      name: 'Empty Interpolation',
      description: 'No transformations to interpolate',
      category: 'composite',
      promptOverrides: {},
      generationSettings: { guidanceScale: 7.5, steps: 30 },
    };
  }

  // Normalize weights
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  const normalizedWeights = totalWeight > 0 ? weights.map((w) => w / totalWeight) : weights;

  // Interpolate prompt overrides
  const interpolatedOverrides: Partial<FIBOStructuredPrompt> = {};

  // Simple string fields - use highest weight
  const stringFields: (keyof FIBOStructuredPrompt)[] = [
    'short_description',
    'background_setting',
    'style_medium',
    'context',
    'artistic_style',
  ];

  for (const field of stringFields) {
    const values: string[] = [];
    const valueWeights: number[] = [];
    for (let i = 0; i < transformations.length; i++) {
      const val = transformations[i].promptOverrides[field] as string | undefined;
      if (val !== undefined) {
        values.push(val);
        valueWeights.push(normalizedWeights[i]);
      }
    }
    if (values.length > 0) {
      (interpolatedOverrides as Record<string, unknown>)[field] = interpolateStrings(values, valueWeights);
    }
  }

  // Nested objects
  const photoChars = transformations.map((t) => t.promptOverrides.photographic_characteristics);
  if (photoChars.some((p) => p !== undefined)) {
    interpolatedOverrides.photographic_characteristics = interpolateNestedObject(
      photoChars as unknown as (Record<string, unknown> | undefined)[],
      normalizedWeights
    ) as unknown as FIBOStructuredPrompt['photographic_characteristics'];
  }

  const lightings = transformations.map((t) => t.promptOverrides.lighting);
  if (lightings.some((l) => l !== undefined)) {
    interpolatedOverrides.lighting = interpolateNestedObject(
      lightings as unknown as (Record<string, unknown> | undefined)[],
      normalizedWeights
    ) as unknown as FIBOStructuredPrompt['lighting'];
  }

  const aestheticsList = transformations.map((t) => t.promptOverrides.aesthetics);
  if (aestheticsList.some((a) => a !== undefined)) {
    interpolatedOverrides.aesthetics = interpolateNestedObject(
      aestheticsList as unknown as (Record<string, unknown> | undefined)[],
      normalizedWeights
    ) as unknown as FIBOStructuredPrompt['aesthetics'];
  }

  // Interpolate generation settings
  const guidanceValues = transformations.map((t) => t.generationSettings.guidanceScale);
  const stepsValues = transformations.map((t) => t.generationSettings.steps);

  const blendWeights: Record<string, number> = {};
  for (let i = 0; i < transformations.length; i++) {
    blendWeights[transformations[i].id] = normalizedWeights[i];
  }

  // Generate name with percentages
  const nameWithWeights = transformations
    .map((t, i) => `${Math.round(normalizedWeights[i] * 100)}% ${t.name}`)
    .join(' + ');

  return {
    id: `interpolated-${Date.now()}`,
    name: nameWithWeights,
    description: `Blended transformation`,
    category: 'composite',
    promptOverrides: interpolatedOverrides,
    generationSettings: {
      guidanceScale:
        Math.round(interpolateNumbers(guidanceValues, normalizedWeights) * 10) / 10,
      steps: Math.round(interpolateNumbers(stepsValues, normalizedWeights)),
    },
    sourceTransformations: transformations.map((t) => t.id),
    blendWeights,
  };
}

// ==================== User Preset Management ====================

const USER_PRESETS_STORAGE_KEY = 'bria-fibo-user-transformations';

/**
 * Load user presets from localStorage
 */
export function loadUserPresets(): Transformation[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(USER_PRESETS_STORAGE_KEY);
    if (!stored) return [];

    const presets = JSON.parse(stored) as Transformation[];
    // Register them in the registry
    for (const preset of presets) {
      registerTransformation(preset);
    }
    return presets;
  } catch (e) {
    console.error('Failed to load user presets:', e);
    return [];
  }
}

/**
 * Save user presets to localStorage
 */
export function saveUserPresets(presets: Transformation[]): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(USER_PRESETS_STORAGE_KEY, JSON.stringify(presets));
  } catch (e) {
    console.error('Failed to save user presets:', e);
  }
}

/**
 * Create a new user preset from a transformation
 */
export function createUserPreset(
  name: string,
  description: string,
  promptOverrides: Partial<FIBOStructuredPrompt>,
  generationSettings: GenerationSettings,
  sourceTransformations?: string[]
): Transformation {
  const preset: Transformation = {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    name,
    description,
    category: 'user',
    promptOverrides,
    generationSettings,
    isUserPreset: true,
    sourceTransformations,
    createdAt: Date.now(),
  };

  registerTransformation(preset);

  // Save to storage
  const existingPresets = loadUserPresets();
  saveUserPresets([...existingPresets, preset]);

  return preset;
}

/**
 * Delete a user preset
 */
export function deleteUserPreset(id: string): boolean {
  const transformation = getTransformationById(id);
  if (!transformation?.isUserPreset) return false;

  unregisterTransformation(id);

  // Update storage
  const presets = loadUserPresets().filter((p) => p.id !== id);
  saveUserPresets(presets);

  return true;
}

/**
 * Update a user preset
 */
export function updateUserPreset(
  id: string,
  updates: Partial<Omit<Transformation, 'id' | 'isUserPreset' | 'createdAt'>>
): Transformation | null {
  const existing = getTransformationById(id);
  if (!existing?.isUserPreset) return null;

  const updated: Transformation = {
    ...existing,
    ...updates,
    id: existing.id,
    isUserPreset: true,
    createdAt: existing.createdAt,
  };

  registerTransformation(updated);

  // Update storage
  const presets = loadUserPresets().map((p) => (p.id === id ? updated : p));
  saveUserPresets(presets);

  return updated;
}

/**
 * Export user presets as JSON string
 */
export function exportUserPresets(): string {
  const presets = getTransformationsByCategory('user');
  return JSON.stringify(presets, null, 2);
}

/**
 * Import user presets from JSON string
 */
export function importUserPresets(json: string): Transformation[] {
  try {
    const presets = JSON.parse(json) as Transformation[];
    const imported: Transformation[] = [];

    for (const preset of presets) {
      // Generate new ID to avoid conflicts
      const newPreset: Transformation = {
        ...preset,
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        isUserPreset: true,
        createdAt: Date.now(),
        category: 'user',
      };
      registerTransformation(newPreset);
      imported.push(newPreset);
    }

    // Save to storage
    const existingPresets = loadUserPresets();
    saveUserPresets([...existingPresets, ...imported]);

    return imported;
  } catch (e) {
    console.error('Failed to import user presets:', e);
    return [];
  }
}

// ==================== Backward Compatibility ====================

/**
 * Convert legacy StylePreset to Transformation
 */
export function convertStylePresetToTransformation(preset: {
  id: string;
  name: string;
  description: string;
  thumbnail?: string;
  colorGradient?: string;
  promptOverrides: Partial<FIBOStructuredPrompt>;
  generationSettings: { guidanceScale: number; steps: number };
}): Transformation {
  return {
    id: `style-${preset.id}`,
    name: preset.name,
    description: preset.description,
    category: 'style',
    thumbnail: preset.thumbnail,
    colorGradient: preset.colorGradient,
    promptOverrides: preset.promptOverrides,
    generationSettings: preset.generationSettings,
  };
}

/**
 * Get transformation by legacy preset ID (for backward compatibility)
 */
export function getTransformationByLegacyPresetId(
  presetId: string
): Transformation | undefined {
  // Try direct ID first
  let transformation = getTransformationById(presetId);
  if (transformation) return transformation;

  // Try with style- prefix
  transformation = getTransformationById(`style-${presetId}`);
  if (transformation) return transformation;

  return undefined;
}
