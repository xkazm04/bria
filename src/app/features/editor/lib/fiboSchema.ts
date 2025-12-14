/**
 * FIBO Schema Definition for Schema-Driven Form Generation
 *
 * This schema describes the FIBOStructuredPrompt structure and maps
 * each field to UI controls. Adding a new FIBO parameter here automatically
 * creates its UI control.
 */

import type {
  FIBOStructuredPrompt,
  CameraAngle,
  LightingCondition,
  LightingDirection,
  ShadowType,
  DepthOfField,
  CompositionType,
  MoodType,
} from '@/lib/types';

// ==================== Schema Field Types ====================

export type FieldType = 'text' | 'select' | 'slider' | 'chips' | 'textarea' | 'number';

export interface SchemaFieldOption {
  value: string;
  label: string;
  description?: string;
}

export interface SliderConfig {
  min: number;
  max: number;
  step: number;
  formatValue?: (value: number) => string;
  parseValue?: (value: string) => number;
  leftLabel?: string;
  rightLabel?: string;
}

export interface SchemaField {
  key: string;
  label: string;
  type: FieldType;
  options?: SchemaFieldOption[];
  sliderConfig?: SliderConfig;
  placeholder?: string;
  description?: string;
  defaultValue?: string | number;
}

export interface SchemaSection {
  id: string;
  title: string;
  icon: string; // Lucide icon name
  fields: SchemaField[];
  path: string[]; // JSON path to this section (e.g., ['photographic_characteristics'])
}

// ==================== Schema-Specific Field Options ====================
// These are prefixed with SCHEMA_ to avoid conflicts with cameraSettings.ts

const SCHEMA_CAMERA_ANGLE_OPTIONS: SchemaFieldOption[] = [
  { value: 'eye-level', label: 'Eye Level', description: 'Standard viewing height' },
  { value: 'low-angle', label: 'Low Angle', description: 'Looking up, dramatic effect' },
  { value: 'high-angle', label: 'High Angle', description: 'Looking down, diminishing effect' },
  { value: 'birds-eye', label: "Bird's Eye", description: 'Top-down aerial view' },
  { value: 'worms-eye', label: "Worm's Eye", description: 'Extreme low angle from ground' },
  { value: 'dutch-angle', label: 'Dutch Angle', description: 'Tilted frame for tension' },
];

const SCHEMA_LIGHTING_CONDITION_OPTIONS: SchemaFieldOption[] = [
  { value: 'natural', label: 'Natural', description: 'Outdoor daylight' },
  { value: 'studio', label: 'Studio', description: 'Controlled professional lighting' },
  { value: 'golden-hour', label: 'Golden Hour', description: 'Warm sunset/sunrise light' },
  { value: 'dramatic', label: 'Dramatic', description: 'High contrast, moody' },
  { value: 'soft', label: 'Soft', description: 'Diffused, gentle light' },
  { value: 'hard', label: 'Hard', description: 'Sharp shadows, high contrast' },
  { value: 'backlit', label: 'Backlit', description: 'Light from behind subject' },
  { value: 'rim-light', label: 'Rim Light', description: 'Edge lighting for separation' },
];

const SCHEMA_LIGHTING_DIRECTION_OPTIONS: SchemaFieldOption[] = [
  { value: 'front', label: 'Front', description: 'Direct frontal lighting' },
  { value: 'side-left', label: 'Side Left', description: 'Light from left side' },
  { value: 'side-right', label: 'Side Right', description: 'Light from right side' },
  { value: 'back', label: 'Back', description: 'Backlighting' },
  { value: 'top', label: 'Top', description: 'Overhead lighting' },
  { value: 'bottom', label: 'Bottom', description: 'Underlighting' },
];

const SCHEMA_SHADOW_OPTIONS: SchemaFieldOption[] = [
  { value: 'soft', label: 'Soft', description: 'Gentle, diffused shadows' },
  { value: 'medium', label: 'Medium', description: 'Balanced shadows' },
  { value: 'hard', label: 'Hard', description: 'Sharp, defined shadows' },
];

const SCHEMA_DEPTH_OF_FIELD_OPTIONS: SchemaFieldOption[] = [
  { value: 'deep', label: 'Deep', description: 'Everything in focus' },
  { value: 'moderate', label: 'Moderate', description: 'Balanced focus' },
  { value: 'shallow', label: 'Shallow', description: 'Blurred background (bokeh)' },
];

const SCHEMA_COMPOSITION_OPTIONS: SchemaFieldOption[] = [
  { value: 'rule-of-thirds', label: 'Rule of Thirds', description: 'Subject off-center' },
  { value: 'center', label: 'Centered', description: 'Subject in center' },
  { value: 'golden-ratio', label: 'Golden Ratio', description: 'Natural spiral composition' },
  { value: 'symmetrical', label: 'Symmetrical', description: 'Mirror-like balance' },
  { value: 'asymmetrical', label: 'Asymmetrical', description: 'Dynamic imbalance' },
];

const SCHEMA_MOOD_OPTIONS: SchemaFieldOption[] = [
  { value: 'warm', label: 'Warm', description: 'Cozy, inviting feel' },
  { value: 'cool', label: 'Cool', description: 'Calm, blue tones' },
  { value: 'moody', label: 'Moody', description: 'Dark, atmospheric' },
  { value: 'vibrant', label: 'Vibrant', description: 'Saturated, energetic' },
  { value: 'ethereal', label: 'Ethereal', description: 'Dreamy, soft' },
  { value: 'dark', label: 'Dark', description: 'Low-key, mysterious' },
  { value: 'peaceful', label: 'Peaceful', description: 'Serene, tranquil' },
  { value: 'dramatic', label: 'Dramatic', description: 'High contrast, intense' },
];

const SCHEMA_STYLE_MEDIUM_OPTIONS: SchemaFieldOption[] = [
  { value: 'photography', label: 'Photography', description: 'Photorealistic' },
  { value: 'digital art', label: 'Digital Art', description: 'Digital illustration' },
  { value: 'oil painting', label: 'Oil Painting', description: 'Traditional oil paint style' },
  { value: 'watercolor', label: 'Watercolor', description: 'Soft watercolor style' },
  { value: 'anime', label: 'Anime', description: 'Japanese animation style' },
  { value: 'cinematic', label: 'Cinematic', description: 'Movie-like quality' },
  { value: '3D render', label: '3D Render', description: 'CGI rendering' },
  { value: 'pencil sketch', label: 'Pencil Sketch', description: 'Hand-drawn sketch' },
];

const SCHEMA_ARTISTIC_STYLE_OPTIONS: SchemaFieldOption[] = [
  { value: 'photorealistic', label: 'Photorealistic', description: 'Lifelike detail' },
  { value: 'impressionist', label: 'Impressionist', description: 'Loose brushstrokes' },
  { value: 'minimalist', label: 'Minimalist', description: 'Clean, simple' },
  { value: 'surrealist', label: 'Surrealist', description: 'Dreamlike, impossible' },
  { value: 'pop art', label: 'Pop Art', description: 'Bold, commercial style' },
  { value: 'concept art', label: 'Concept Art', description: 'Imaginative visualization' },
  { value: 'anime', label: 'Anime', description: 'Japanese animation style' },
  { value: 'cinematic', label: 'Cinematic', description: 'Film-like quality' },
  { value: 'octane', label: 'Octane Render', description: 'High-quality 3D' },
];

// ==================== Full Schema Definition ====================

export const FIBO_SCHEMA: SchemaSection[] = [
  {
    id: 'description',
    title: 'Description',
    icon: 'FileText',
    path: [],
    fields: [
      {
        key: 'short_description',
        label: 'Short Description',
        type: 'textarea',
        placeholder: 'Describe the image...',
        description: 'Brief description of the image content',
        defaultValue: '',
      },
      {
        key: 'background_setting',
        label: 'Background Setting',
        type: 'text',
        placeholder: 'e.g., urban cityscape, forest clearing...',
        description: 'The background environment',
        defaultValue: '',
      },
      {
        key: 'context',
        label: 'Context',
        type: 'text',
        placeholder: 'e.g., commercial product shot, editorial...',
        description: 'Usage context for the image',
        defaultValue: '',
      },
    ],
  },
  {
    id: 'camera',
    title: 'Camera',
    icon: 'Camera',
    path: ['photographic_characteristics'],
    fields: [
      {
        key: 'camera_angle',
        label: 'Camera Angle',
        type: 'select',
        options: SCHEMA_CAMERA_ANGLE_OPTIONS,
        defaultValue: 'eye-level',
      },
      {
        key: 'lens_focal_length',
        label: 'Focal Length',
        type: 'slider',
        sliderConfig: {
          min: 14,
          max: 200,
          step: 1,
          formatValue: (v) => `${v}mm`,
          parseValue: (v) => parseInt(v.replace('mm', '')) || 50,
          leftLabel: '14mm (Wide)',
          rightLabel: '200mm (Telephoto)',
        },
        defaultValue: '50mm',
      },
      {
        key: 'depth_of_field',
        label: 'Depth of Field',
        type: 'chips',
        options: SCHEMA_DEPTH_OF_FIELD_OPTIONS,
        defaultValue: 'moderate',
      },
      {
        key: 'focus',
        label: 'Focus Point',
        type: 'text',
        placeholder: 'e.g., subject face, foreground object...',
        defaultValue: 'center',
      },
    ],
  },
  {
    id: 'lighting',
    title: 'Lighting',
    icon: 'Sun',
    path: ['lighting'],
    fields: [
      {
        key: 'conditions',
        label: 'Lighting Conditions',
        type: 'chips',
        options: SCHEMA_LIGHTING_CONDITION_OPTIONS,
        defaultValue: 'natural',
      },
      {
        key: 'direction',
        label: 'Light Direction',
        type: 'select',
        options: SCHEMA_LIGHTING_DIRECTION_OPTIONS,
        defaultValue: 'front',
      },
      {
        key: 'shadows',
        label: 'Shadow Intensity',
        type: 'chips',
        options: SCHEMA_SHADOW_OPTIONS,
        defaultValue: 'soft',
      },
    ],
  },
  {
    id: 'aesthetics',
    title: 'Aesthetics',
    icon: 'Palette',
    path: ['aesthetics'],
    fields: [
      {
        key: 'composition',
        label: 'Composition',
        type: 'select',
        options: SCHEMA_COMPOSITION_OPTIONS,
        defaultValue: 'rule-of-thirds',
      },
      {
        key: 'color_scheme',
        label: 'Color Scheme',
        type: 'text',
        placeholder: 'e.g., warm earth tones, cool blues...',
        defaultValue: 'natural',
      },
      {
        key: 'mood_atmosphere',
        label: 'Mood',
        type: 'chips',
        options: SCHEMA_MOOD_OPTIONS,
        defaultValue: 'neutral',
      },
    ],
  },
  {
    id: 'style',
    title: 'Style',
    icon: 'Paintbrush',
    path: [],
    fields: [
      {
        key: 'style_medium',
        label: 'Medium',
        type: 'select',
        options: SCHEMA_STYLE_MEDIUM_OPTIONS,
        defaultValue: 'photography',
      },
      {
        key: 'artistic_style',
        label: 'Artistic Style',
        type: 'select',
        options: SCHEMA_ARTISTIC_STYLE_OPTIONS,
        defaultValue: 'photorealistic',
      },
    ],
  },
];

// ==================== Default Prompt Generation ====================

export function createDefaultPrompt(): FIBOStructuredPrompt {
  return {
    short_description: '',
    objects: [],
    background_setting: '',
    photographic_characteristics: {
      camera_angle: 'eye-level' as CameraAngle,
      lens_focal_length: '50mm',
      depth_of_field: 'moderate' as DepthOfField,
      focus: 'center',
    },
    lighting: {
      conditions: 'natural' as LightingCondition,
      direction: 'front' as LightingDirection,
      shadows: 'soft' as ShadowType,
    },
    aesthetics: {
      composition: 'rule-of-thirds' as CompositionType,
      color_scheme: 'natural',
      mood_atmosphere: 'neutral' as MoodType,
    },
    style_medium: 'photography',
    context: '',
    artistic_style: 'photorealistic',
  };
}

// ==================== Schema Utilities ====================

/**
 * Get a value from a nested object using a path array
 */
export function getValueAtPath(
  obj: Record<string, unknown>,
  path: string[],
  key: string
): unknown {
  let current: unknown = obj;
  for (const segment of path) {
    if (current && typeof current === 'object' && segment in current) {
      current = (current as Record<string, unknown>)[segment];
    } else {
      return undefined;
    }
  }
  if (current && typeof current === 'object' && key in current) {
    return (current as Record<string, unknown>)[key];
  }
  return undefined;
}

/**
 * Set a value in a nested object using a path array, returning a new object
 */
export function setValueAtPath(
  obj: Record<string, unknown>,
  path: string[],
  key: string,
  value: unknown
): Record<string, unknown> {
  if (path.length === 0) {
    return { ...obj, [key]: value };
  }

  const [first, ...rest] = path;
  const nested = (obj[first] as Record<string, unknown>) || {};

  return {
    ...obj,
    [first]: setValueAtPath(nested, rest, key, value),
  };
}

/**
 * Get field definition by section ID and field key
 */
export function getFieldDefinition(
  sectionId: string,
  fieldKey: string
): SchemaField | undefined {
  const section = FIBO_SCHEMA.find((s) => s.id === sectionId);
  if (!section) return undefined;
  return section.fields.find((f) => f.key === fieldKey);
}

/**
 * Get all field keys from the schema
 */
export function getAllFieldKeys(): string[] {
  const keys: string[] = [];
  for (const section of FIBO_SCHEMA) {
    for (const field of section.fields) {
      keys.push(field.key);
    }
  }
  return keys;
}
