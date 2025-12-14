/**
 * FIBO Presets for Lighting, Camera Angle, and Mood
 *
 * These presets map to FIBO's structured prompt schema
 */

import type { LightingSettings, PhotographicCharacteristics, AestheticSettings } from '../types';
import type { ComponentType } from 'react';
import type { FiboIconProps } from '@/components/ui/icons/FiboIcons';

// ==================== Lighting Presets ====================

export interface LightingPreset {
  id: string;
  label: string;
  icon: ComponentType<FiboIconProps>;
  ariaLabel: string;
  description: string;
  lighting: LightingSettings;
}

// Import icons - using lazy imports to avoid circular dependencies
import {
  SoftLightIcon,
  DramaticLightIcon,
  GoldenHourIcon,
  OvercastIcon,
  NeonGlowIcon,
  RimLightIcon,
  NaturalDaylightIcon,
  LowKeyIcon,
} from '@/components/ui/icons/FiboIcons';

export const LIGHTING_PRESETS: Record<string, LightingPreset> = {
  studio_soft: {
    id: 'studio_soft',
    label: 'Soft Studio',
    icon: SoftLightIcon,
    ariaLabel: 'Soft studio lighting preset',
    description: 'Soft studio lighting with diffused key light',
    lighting: {
      conditions: 'soft studio lighting with diffused key light',
      direction: 'front',
      shadows: 'soft',
    },
  },
  studio_dramatic: {
    id: 'studio_dramatic',
    label: 'Dramatic Studio',
    icon: DramaticLightIcon,
    ariaLabel: 'Dramatic studio lighting preset',
    description: 'High-contrast studio lighting with single hard key',
    lighting: {
      conditions: 'high-contrast studio lighting with single hard key',
      direction: 'side-left',
      shadows: 'hard',
    },
  },
  golden_hour: {
    id: 'golden_hour',
    label: 'Golden Hour',
    icon: GoldenHourIcon,
    ariaLabel: 'Golden hour lighting preset',
    description: 'Warm golden hour sunlight with backlight',
    lighting: {
      conditions: 'warm golden hour sunlight',
      direction: 'back',
      shadows: 'soft',
    },
  },
  overcast: {
    id: 'overcast',
    label: 'Overcast',
    icon: OvercastIcon,
    ariaLabel: 'Overcast daylight lighting preset',
    description: 'Soft overcast daylight, even illumination',
    lighting: {
      conditions: 'soft overcast daylight, even illumination',
      direction: 'front',
      shadows: 'soft',
    },
  },
  neon: {
    id: 'neon',
    label: 'Neon Glow',
    icon: NeonGlowIcon,
    ariaLabel: 'Neon glow lighting preset',
    description: 'Neon lighting with colored gels, cyberpunk aesthetic',
    lighting: {
      conditions: 'neon lighting with colored gels, cyberpunk aesthetic',
      direction: 'side-left',
      shadows: 'medium',
    },
  },
  rim_light: {
    id: 'rim_light',
    label: 'Rim Light',
    icon: RimLightIcon,
    ariaLabel: 'Rim lighting preset',
    description: 'Strong rim lighting with minimal fill',
    lighting: {
      conditions: 'strong rim lighting with minimal fill',
      direction: 'back',
      shadows: 'hard',
    },
  },
  natural_daylight: {
    id: 'natural_daylight',
    label: 'Natural Daylight',
    icon: NaturalDaylightIcon,
    ariaLabel: 'Natural daylight lighting preset',
    description: 'Bright natural daylight from window or outdoors',
    lighting: {
      conditions: 'natural daylight, bright and clear',
      direction: 'side-right',
      shadows: 'medium',
    },
  },
  low_key: {
    id: 'low_key',
    label: 'Low Key',
    icon: LowKeyIcon,
    ariaLabel: 'Low key lighting preset',
    description: 'Dark, moody lighting with deep shadows',
    lighting: {
      conditions: 'low key dramatic lighting, dark and moody',
      direction: 'side-left',
      shadows: 'hard',
    },
  },
} as const;

// ==================== Camera Angle Presets ====================

import {
  EyeLevelIcon,
  LowAngleIcon,
  HighAngleIcon,
  DutchAngleIcon,
  CloseUpIcon,
  WideShotIcon,
  CinematicIcon,
  BirdsEyeIcon,
} from '@/components/ui/icons/FiboIcons';

export interface CameraPreset {
  id: string;
  label: string;
  icon: ComponentType<FiboIconProps>;
  ariaLabel: string;
  description: string;
  photographic: Partial<PhotographicCharacteristics>;
}

export const CAMERA_ANGLE_PRESETS: Record<string, CameraPreset> = {
  eye_level: {
    id: 'eye_level',
    label: 'Eye Level',
    icon: EyeLevelIcon,
    ariaLabel: 'Eye level camera angle preset',
    description: 'Standard viewing height, natural perspective',
    photographic: {
      camera_angle: 'eye-level',
      lens_focal_length: '50mm',
      depth_of_field: 'moderate',
      focus: 'sharp focus on subject',
    },
  },
  low_angle: {
    id: 'low_angle',
    label: 'Low Angle',
    icon: LowAngleIcon,
    ariaLabel: 'Low angle camera preset',
    description: 'Looking up, heroic and dramatic',
    photographic: {
      camera_angle: 'low-angle',
      lens_focal_length: '35mm',
      depth_of_field: 'deep',
      focus: 'sharp focus throughout',
    },
  },
  high_angle: {
    id: 'high_angle',
    label: 'High Angle',
    icon: HighAngleIcon,
    ariaLabel: 'High angle camera preset',
    description: 'Looking down, diminutive perspective',
    photographic: {
      camera_angle: 'high-angle',
      lens_focal_length: '50mm',
      depth_of_field: 'shallow',
      focus: 'sharp focus on subject, background blur',
    },
  },
  dutch_angle: {
    id: 'dutch_angle',
    label: 'Dutch Angle',
    icon: DutchAngleIcon,
    ariaLabel: 'Dutch angle camera preset',
    description: 'Tilted frame for dynamic tension',
    photographic: {
      camera_angle: 'dutch-angle',
      lens_focal_length: '35mm',
      depth_of_field: 'moderate',
      focus: 'sharp focus on subject',
    },
  },
  close_up: {
    id: 'close_up',
    label: 'Close-Up',
    icon: CloseUpIcon,
    ariaLabel: 'Close-up shot camera preset',
    description: 'Intimate framing with shallow depth of field',
    photographic: {
      camera_angle: 'eye-level',
      lens_focal_length: '85mm',
      depth_of_field: 'shallow',
      focus: 'sharp focus on eyes/key feature, creamy bokeh',
    },
  },
  wide_shot: {
    id: 'wide_shot',
    label: 'Wide Shot',
    icon: WideShotIcon,
    ariaLabel: 'Wide shot camera preset',
    description: 'Wide establishing shot with deep focus',
    photographic: {
      camera_angle: 'eye-level',
      lens_focal_length: '24mm',
      depth_of_field: 'deep',
      focus: 'sharp focus throughout frame',
    },
  },
  cinematic: {
    id: 'cinematic',
    label: 'Cinematic',
    icon: CinematicIcon,
    ariaLabel: 'Cinematic shot camera preset',
    description: 'Movie-like framing with anamorphic qualities',
    photographic: {
      camera_angle: 'low-angle',
      lens_focal_length: '35mm',
      depth_of_field: 'shallow',
      focus: 'sharp focus on subject with cinematic lens flares',
    },
  },
  birds_eye: {
    id: 'birds_eye',
    label: "Bird's Eye",
    icon: BirdsEyeIcon,
    ariaLabel: "Bird's eye view camera preset",
    description: 'Top-down aerial perspective',
    photographic: {
      camera_angle: 'birds-eye',
      lens_focal_length: '35mm',
      depth_of_field: 'deep',
      focus: 'sharp focus throughout',
    },
  },
} as const;

// ==================== Mood Presets ====================

import {
  DramaticMoodIcon,
  SereneMoodIcon,
  EnergeticMoodIcon,
  MysteriousMoodIcon,
  WarmMoodIcon,
  CoolMoodIcon,
  EtherealMoodIcon,
  ProfessionalMoodIcon,
} from '@/components/ui/icons/FiboIcons';

export interface MoodPreset {
  id: string;
  label: string;
  icon: ComponentType<FiboIconProps>;
  ariaLabel: string;
  description: string;
  aesthetics: Partial<AestheticSettings>;
}

export const MOOD_PRESETS: Record<string, MoodPreset> = {
  dramatic: {
    id: 'dramatic',
    label: 'Dramatic',
    icon: DramaticMoodIcon,
    ariaLabel: 'Dramatic mood preset',
    description: 'Intense, powerful atmosphere with high contrast',
    aesthetics: {
      composition: 'asymmetrical',
      color_scheme: 'high contrast, deep blacks and bright highlights',
      mood_atmosphere: 'dramatic',
    },
  },
  serene: {
    id: 'serene',
    label: 'Serene',
    icon: SereneMoodIcon,
    ariaLabel: 'Serene mood preset',
    description: 'Calm, peaceful, tranquil atmosphere',
    aesthetics: {
      composition: 'center',
      color_scheme: 'soft pastels, muted tones',
      mood_atmosphere: 'peaceful',
    },
  },
  energetic: {
    id: 'energetic',
    label: 'Energetic',
    icon: EnergeticMoodIcon,
    ariaLabel: 'Energetic mood preset',
    description: 'Dynamic, exciting, vibrant atmosphere',
    aesthetics: {
      composition: 'asymmetrical',
      color_scheme: 'vibrant, saturated colors',
      mood_atmosphere: 'vibrant',
    },
  },
  mysterious: {
    id: 'mysterious',
    label: 'Mysterious',
    icon: MysteriousMoodIcon,
    ariaLabel: 'Mysterious mood preset',
    description: 'Enigmatic atmosphere with subtle tones',
    aesthetics: {
      composition: 'asymmetrical',
      color_scheme: 'dark, moody tones with subtle color accents',
      mood_atmosphere: 'moody',
    },
  },
  warm: {
    id: 'warm',
    label: 'Warm',
    icon: WarmMoodIcon,
    ariaLabel: 'Warm mood preset',
    description: 'Cozy, inviting atmosphere with warm tones',
    aesthetics: {
      composition: 'rule-of-thirds',
      color_scheme: 'warm tones, amber and orange hues',
      mood_atmosphere: 'warm',
    },
  },
  cool: {
    id: 'cool',
    label: 'Cool',
    icon: CoolMoodIcon,
    ariaLabel: 'Cool mood preset',
    description: 'Fresh, modern atmosphere with cool tones',
    aesthetics: {
      composition: 'rule-of-thirds',
      color_scheme: 'cool tones, blue and cyan hues',
      mood_atmosphere: 'cool',
    },
  },
  ethereal: {
    id: 'ethereal',
    label: 'Ethereal',
    icon: EtherealMoodIcon,
    ariaLabel: 'Ethereal mood preset',
    description: 'Dreamy, otherworldly atmosphere',
    aesthetics: {
      composition: 'center',
      color_scheme: 'soft, desaturated with ethereal glow',
      mood_atmosphere: 'ethereal',
    },
  },
  professional: {
    id: 'professional',
    label: 'Professional',
    icon: ProfessionalMoodIcon,
    ariaLabel: 'Professional mood preset',
    description: 'Clean, corporate, polished look',
    aesthetics: {
      composition: 'rule-of-thirds',
      color_scheme: 'neutral, clean colors',
      mood_atmosphere: 'neutral',
    },
  },
} as const;

// ==================== Type Exports ====================

export type LightingPresetId = keyof typeof LIGHTING_PRESETS;
export type CameraPresetId = keyof typeof CAMERA_ANGLE_PRESETS;
export type MoodPresetId = keyof typeof MOOD_PRESETS;

// ==================== Utility Functions ====================

export function getLightingPreset(id: LightingPresetId): LightingPreset | undefined {
  return LIGHTING_PRESETS[id];
}

export function getCameraPreset(id: CameraPresetId): CameraPreset | undefined {
  return CAMERA_ANGLE_PRESETS[id];
}

export function getMoodPreset(id: MoodPresetId): MoodPreset | undefined {
  return MOOD_PRESETS[id];
}

export function getAllLightingPresets(): LightingPreset[] {
  return Object.values(LIGHTING_PRESETS);
}

export function getAllCameraPresets(): CameraPreset[] {
  return Object.values(CAMERA_ANGLE_PRESETS);
}

export function getAllMoodPresets(): MoodPreset[] {
  return Object.values(MOOD_PRESETS);
}

// ==================== Preset Application ====================

export interface FiboPresetSelection {
  lightingPreset: LightingPresetId | null;
  cameraPreset: CameraPresetId | null;
  moodPreset: MoodPresetId | null;
}

export function applyPresetsToStructuredPrompt(
  basePrompt: import('../types').FIBOStructuredPrompt,
  selection: FiboPresetSelection
): import('../types').FIBOStructuredPrompt {
  let result = { ...basePrompt };

  // Apply lighting preset
  if (selection.lightingPreset) {
    const preset = getLightingPreset(selection.lightingPreset);
    if (preset) {
      result = {
        ...result,
        lighting: {
          ...result.lighting,
          ...preset.lighting,
        },
      };
    }
  }

  // Apply camera preset
  if (selection.cameraPreset) {
    const preset = getCameraPreset(selection.cameraPreset);
    if (preset) {
      result = {
        ...result,
        photographic_characteristics: {
          ...result.photographic_characteristics,
          ...preset.photographic,
        },
      };
    }
  }

  // Apply mood preset
  if (selection.moodPreset) {
    const preset = getMoodPreset(selection.moodPreset);
    if (preset) {
      result = {
        ...result,
        aesthetics: {
          ...result.aesthetics,
          ...preset.aesthetics,
        },
      };
    }
  }

  return result;
}

// ==================== Prompt Text Generation ====================

export function generatePresetPromptModifier(selection: FiboPresetSelection): string {
  const parts: string[] = [];

  if (selection.lightingPreset) {
    const preset = getLightingPreset(selection.lightingPreset);
    if (preset) {
      parts.push(`${preset.lighting.conditions} lighting`);
    }
  }

  if (selection.cameraPreset) {
    const preset = getCameraPreset(selection.cameraPreset);
    if (preset && preset.photographic.camera_angle !== 'eye-level') {
      parts.push(`${preset.photographic.camera_angle} shot`);
    }
    if (preset && preset.photographic.lens_focal_length) {
      const focal = parseInt(preset.photographic.lens_focal_length);
      if (focal <= 24) {
        parts.push('wide angle lens');
      } else if (focal >= 85) {
        parts.push(`${preset.photographic.lens_focal_length} telephoto lens`);
      }
    }
    if (preset && preset.photographic.depth_of_field === 'shallow') {
      parts.push('shallow depth of field, bokeh');
    }
  }

  if (selection.moodPreset) {
    const preset = getMoodPreset(selection.moodPreset);
    if (preset && preset.aesthetics.mood_atmosphere) {
      parts.push(`${preset.aesthetics.mood_atmosphere} atmosphere`);
    }
  }

  return parts.join(', ');
}







