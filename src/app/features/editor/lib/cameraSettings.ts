/**
 * Camera & Lighting Settings for FIBO
 *
 * Maps UI controls to FIBO structured prompt parameters
 */

import type {
  FIBOStructuredPrompt,
  CameraAngle,
  LightingCondition,
  DepthOfField,
} from '@/lib/types';

// ==================== Camera Angle Options ====================

export interface CameraAngleOption {
  value: CameraAngle;
  label: string;
  description: string;
}

export const CAMERA_ANGLE_OPTIONS: CameraAngleOption[] = [
  { value: 'eye-level', label: 'Eye Level', description: 'Standard viewing height' },
  { value: 'low-angle', label: 'Low Angle', description: 'Looking up, dramatic effect' },
  { value: 'high-angle', label: 'High Angle', description: 'Looking down, diminishing effect' },
  { value: 'birds-eye', label: 'Bird\'s Eye', description: 'Top-down aerial view' },
  { value: 'worms-eye', label: 'Worm\'s Eye', description: 'Extreme low angle from ground' },
  { value: 'dutch-angle', label: 'Dutch Angle', description: 'Tilted frame for tension' },
];

// ==================== Focal Length Presets ====================

export interface FocalLengthOption {
  value: number;
  label: string;
  description: string;
}

export const FOCAL_LENGTH_OPTIONS: FocalLengthOption[] = [
  { value: 14, label: '14mm', description: 'Ultra-wide, dramatic distortion' },
  { value: 24, label: '24mm', description: 'Wide angle, environmental' },
  { value: 35, label: '35mm', description: 'Standard wide, natural feel' },
  { value: 50, label: '50mm', description: 'Standard, natural perspective' },
  { value: 85, label: '85mm', description: 'Portrait, flattering compression' },
  { value: 135, label: '135mm', description: 'Telephoto, strong compression' },
  { value: 200, label: '200mm', description: 'Long telephoto, dramatic compression' },
];

// ==================== Lighting Options ====================

export interface LightingOption {
  value: LightingCondition;
  label: string;
  description: string;
}

export const LIGHTING_OPTIONS: LightingOption[] = [
  { value: 'natural', label: 'Natural', description: 'Outdoor daylight' },
  { value: 'studio', label: 'Studio', description: 'Controlled professional lighting' },
  { value: 'golden-hour', label: 'Golden Hour', description: 'Warm sunset/sunrise light' },
  { value: 'dramatic', label: 'Dramatic', description: 'High contrast, moody' },
  { value: 'soft', label: 'Soft', description: 'Diffused, gentle light' },
  { value: 'backlit', label: 'Backlit', description: 'Light from behind subject' },
  { value: 'rim-light', label: 'Rim Light', description: 'Edge lighting for separation' },
];

// ==================== Depth of Field Options ====================

export interface DepthOfFieldOption {
  value: DepthOfField;
  label: string;
  description: string;
}

export const DEPTH_OF_FIELD_OPTIONS: DepthOfFieldOption[] = [
  { value: 'shallow', label: 'Shallow', description: 'Blurred background (bokeh)' },
  { value: 'moderate', label: 'Moderate', description: 'Balanced focus' },
  { value: 'deep', label: 'Deep', description: 'Everything in focus' },
];

// ==================== UI Settings Interface ====================

export interface CameraUISettings {
  cameraAngle: CameraAngle;
  focalLength: number;
  depthOfField: DepthOfField;
  lightingCondition: LightingCondition;
}

export const DEFAULT_CAMERA_SETTINGS: CameraUISettings = {
  cameraAngle: 'eye-level',
  focalLength: 50,
  depthOfField: 'moderate',
  lightingCondition: 'natural',
};

// ==================== Apply Settings to Prompt ====================

export function applyCameraSettingsToPrompt(
  prompt: FIBOStructuredPrompt,
  settings: CameraUISettings
): FIBOStructuredPrompt {
  return {
    ...prompt,
    photographic_characteristics: {
      ...prompt.photographic_characteristics,
      camera_angle: settings.cameraAngle,
      lens_focal_length: `${settings.focalLength}mm`,
      depth_of_field: settings.depthOfField,
    },
    lighting: {
      ...prompt.lighting,
      conditions: settings.lightingCondition,
    },
  };
}

// ==================== Generate Prompt Modifiers ====================

export function getCameraPromptModifier(settings: CameraUISettings): string {
  const parts: string[] = [];

  // Camera angle
  if (settings.cameraAngle !== 'eye-level') {
    parts.push(`${settings.cameraAngle} shot`);
  }

  // Focal length
  if (settings.focalLength <= 24) {
    parts.push('wide angle lens');
  } else if (settings.focalLength >= 85) {
    parts.push(`${settings.focalLength}mm telephoto lens`);
  }

  // Depth of field
  if (settings.depthOfField === 'shallow') {
    parts.push('shallow depth of field, bokeh');
  } else if (settings.depthOfField === 'deep') {
    parts.push('deep focus, everything sharp');
  }

  // Lighting
  if (settings.lightingCondition !== 'natural') {
    parts.push(`${settings.lightingCondition} lighting`);
  }

  return parts.join(', ');
}
