/**
 * Style Presets for FIBO Generation
 *
 * Each preset configures FIBO structured prompt parameters
 */

import type { FIBOStructuredPrompt } from '@/lib/types';

export interface StylePreset {
  id: string;
  name: string;
  description: string;
  /** Static thumbnail image URL for the preset */
  thumbnail?: string;
  /** Color gradient for visual representation (CSS gradient) */
  colorGradient?: string;
  promptOverrides: Partial<FIBOStructuredPrompt>;
  generationSettings: {
    guidanceScale: number;
    steps: number;
  };
}

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'default',
    name: 'Default',
    description: 'Balanced settings for general use',
    colorGradient: 'linear-gradient(135deg, #6b7280 0%, #9ca3af 100%)',
    promptOverrides: {},
    generationSettings: {
      guidanceScale: 7.5,
      steps: 30,
    },
  },
  {
    id: 'photo',
    name: 'Photo',
    description: 'Photorealistic imagery with natural lighting',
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
    generationSettings: {
      guidanceScale: 8,
      steps: 40,
    },
  },
  {
    id: 'artistic',
    name: 'Artistic',
    description: 'Digital art with impressionist touches',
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
    generationSettings: {
      guidanceScale: 7,
      steps: 35,
    },
  },
  {
    id: 'anime',
    name: 'Anime',
    description: 'Japanese animation style illustration',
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
    generationSettings: {
      guidanceScale: 7,
      steps: 30,
    },
  },
  {
    id: 'cinematic',
    name: 'Cinematic',
    description: 'Movie-like dramatic scenes',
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
    generationSettings: {
      guidanceScale: 8.5,
      steps: 45,
    },
  },
  {
    id: '3d',
    name: '3D Render',
    description: 'Octane-style 3D rendered imagery',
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
    generationSettings: {
      guidanceScale: 8,
      steps: 40,
    },
  },
];

export function getPresetById(id: string): StylePreset | undefined {
  return STYLE_PRESETS.find((preset) => preset.id === id);
}

export function applyPresetToPrompt(
  basePrompt: FIBOStructuredPrompt,
  presetId: string
): FIBOStructuredPrompt {
  const preset = getPresetById(presetId);
  if (!preset) return basePrompt;

  return deepMergePrompt(basePrompt, preset.promptOverrides);
}

// Deep merge utility for structured prompts
function deepMergePrompt(
  target: FIBOStructuredPrompt,
  source: Partial<FIBOStructuredPrompt>
): FIBOStructuredPrompt {
  const result: FIBOStructuredPrompt = { ...target };

  // Merge each top-level property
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

  // Deep merge nested objects
  if (source.photographic_characteristics) {
    result.photographic_characteristics = {
      ...target.photographic_characteristics,
      ...source.photographic_characteristics,
    };
  }
  if (source.lighting) {
    result.lighting = {
      ...target.lighting,
      ...source.lighting,
    };
  }
  if (source.aesthetics) {
    result.aesthetics = {
      ...target.aesthetics,
      ...source.aesthetics,
    };
  }

  return result;
}
