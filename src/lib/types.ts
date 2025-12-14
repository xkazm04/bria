/**
 * Core Type Definitions for Bria FIBO Editor
 */

// ==================== FIBO Structured Prompt Schema ====================

export interface FIBOStructuredPrompt {
  short_description: string;
  objects: PromptObject[];
  background_setting: string;
  photographic_characteristics: PhotographicCharacteristics;
  lighting: LightingSettings;
  aesthetics: AestheticSettings;
  style_medium: string;
  context: string;
  artistic_style: string;
  text_render?: string[];
}

export interface PhotographicCharacteristics {
  camera_angle: CameraAngle;
  lens_focal_length: string;
  depth_of_field: DepthOfField;
  focus: string;
}

export type CameraAngle =
  | 'eye-level'
  | 'low-angle'
  | 'high-angle'
  | 'dutch-angle'
  | 'birds-eye'
  | 'worms-eye'
  | string;

export type DepthOfField = 'deep' | 'moderate' | 'shallow' | string;

export interface LightingSettings {
  conditions: LightingCondition;
  direction: LightingDirection;
  shadows: ShadowType;
}

export type LightingCondition =
  | 'natural'
  | 'studio'
  | 'golden-hour'
  | 'dramatic'
  | 'soft'
  | 'hard'
  | 'backlit'
  | 'rim-light'
  | string;

export type LightingDirection =
  | 'front'
  | 'side-left'
  | 'side-right'
  | 'back'
  | 'top'
  | 'bottom'
  | string;

export type ShadowType = 'soft' | 'medium' | 'hard' | string;

export interface AestheticSettings {
  composition: CompositionType;
  color_scheme: string;
  mood_atmosphere: MoodType;
}

export type CompositionType =
  | 'rule-of-thirds'
  | 'center'
  | 'golden-ratio'
  | 'symmetrical'
  | 'asymmetrical'
  | string;

export type MoodType =
  | 'warm'
  | 'cool'
  | 'moody'
  | 'vibrant'
  | 'ethereal'
  | 'dark'
  | 'peaceful'
  | 'dramatic'
  | string;

export interface PromptObject {
  relationship: string;
  description?: string;
  location?: string;
  relative_size?: string;
  shape_and_color?: string;
  texture?: string;
  appearance_details?: string;
  number_of_objects?: number;
  pose?: string;
  expression?: string;
  clothing?: string;
  action?: string;
  gender?: string;
  skin_tone_and_texture?: string;
  orientation?: string;
}

// ==================== Editor State ====================

export interface CanvasState {
  id: 'A' | 'B';
  image: string | null;
  originalImage: string | null;
  structuredPrompt: FIBOStructuredPrompt | null;
  history: HistoryEntry[];
  historyIndex: number;
  isLoading: boolean;
}

export interface HistoryEntry {
  image: string;
  structuredPrompt: FIBOStructuredPrompt | null;
  operation: string;
  timestamp: number;
}

export interface EditorState {
  canvasA: CanvasState;
  canvasB: CanvasState;
  activeCanvas: 'A' | 'B';
  outputPreview: string | null;
  isProcessing: boolean;
  currentOperation: string | null;
  error: string | null;
}

// ==================== API Types ====================

export interface BriaResponse {
  result_url: string;
  seed?: number;
  request_id?: string;
}

export interface FIBOResponse {
  image: {
    url: string;
    content_type: string;
    file_name: string;
    file_size: number;
    width: number;
    height: number;
  };
  images?: Array<{
    url: string;
    width: number;
    height: number;
  }>;
  structured_prompt: FIBOStructuredPrompt;
}

export type BriaAction =
  | 'blur'
  | 'remove-background'
  | 'replace-background'
  | 'enhance'
  | 'expand'
  | 'erase'
  | 'gen-fill';

export interface ExpandOptions {
  expand_up?: number;
  expand_down?: number;
  expand_left?: number;
  expand_right?: number;
}

export interface GenFillOptions {
  mask: string;
  prompt: string;
  referenceImage?: string;
  seed?: number;
}

export interface FIBOGenerateOptions {
  seed?: number;
  steps?: number;
  aspectRatio?: AspectRatio;
  guidanceScale?: number;
  negativePrompt?: string;
}

export type AspectRatio =
  | '1:1'
  | '2:3'
  | '3:2'
  | '3:4'
  | '4:3'
  | '4:5'
  | '5:4'
  | '9:16'
  | '16:9';

// ==================== Quick Actions ====================

export interface QuickAction {
  id: string;
  label: string;
  shortLabel: string;
  icon: string;
  description: string;
  action: BriaAction | 'fibo-generate' | 'fibo-inspire' | 'fibo-refine';
  params?: Record<string, unknown>;
  requiresBothCanvases?: boolean;
}

export interface CrossCanvasAction {
  id: string;
  label: string;
  description: string;
  icon: string;
  sourceCanvas: 'A' | 'B';
  targetCanvas: 'A' | 'B';
  operations: Array<{
    action: string;
    canvas?: 'A' | 'B';
    params?: Record<string, unknown>;
  }>;
}

// ==================== UI Types ====================

export type DesignVariant = 'dark-studio' | 'light-minimal' | 'glass-modern';

export interface ThemeColors {
  background: string;
  foreground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  accent: string;
  muted: string;
  mutedForeground: string;
  border: string;
  ring: string;
  destructive: string;
  success: string;
}
