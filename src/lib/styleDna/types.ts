/**
 * Style DNA Types and Interfaces
 *
 * Defines the structure for learning and applying visual identity
 * from reference images across all AI operations
 */

import type {
  FIBOStructuredPrompt,
  LightingSettings,
  PhotographicCharacteristics,
  AestheticSettings,
} from '../types';

// ==================== Core Style DNA Types ====================

/**
 * Color grading curve data extracted from images
 */
export interface ColorGradingCurve {
  shadows: string; // HSL or descriptive
  midtones: string;
  highlights: string;
  contrast: 'low' | 'medium' | 'high' | 'very-high';
  saturation: 'desaturated' | 'natural' | 'vibrant' | 'oversaturated';
}

/**
 * Composition preference patterns
 */
export interface CompositionPreference {
  dominantComposition: string; // e.g., 'rule-of-thirds', 'centered', 'asymmetrical'
  aspectRatioPreference: string; // e.g., '16:9', '1:1', '4:5'
  subjectPlacement: string; // e.g., 'center', 'left-third', 'right-third'
  negativeSpace: 'minimal' | 'balanced' | 'generous';
  frameBalance: string;
}

/**
 * Lighting tendency patterns
 */
export interface LightingTendency {
  primaryLightSource: string;
  lightingStyle: string;
  direction: string;
  shadowCharacter: string;
  contrastLevel: string;
  mood: string;
}

/**
 * Aesthetic choice patterns
 */
export interface AestheticChoice {
  colorPalette: string[];
  dominantColors: string[];
  colorTemperature: 'warm' | 'neutral' | 'cool';
  colorHarmony: string; // e.g., 'complementary', 'analogous', 'triadic'
  texturePreference: string;
  detailLevel: 'minimal' | 'moderate' | 'rich';
  overallMood: string;
}

/**
 * Individual reference image analysis result
 */
export interface ReferenceImageAnalysis {
  id: string;
  imageUrl: string;
  thumbnailUrl?: string;
  uploadedAt: number;
  structuredPrompt: FIBOStructuredPrompt;
  colorGrading: ColorGradingCurve;
  composition: Partial<CompositionPreference>;
  lighting: Partial<LightingTendency>;
  aesthetics: Partial<AestheticChoice>;
  extractedKeywords: string[];
  confidence: number; // 0-1 confidence score
}

/**
 * Aggregated Style DNA learned from multiple images
 */
export interface StyleDNA {
  id: string;
  name: string;
  description?: string;

  // Reference images used to build this DNA
  referenceImages: ReferenceImageAnalysis[];

  // Aggregated patterns (computed from all references)
  aggregatedPatterns: {
    colorGrading: ColorGradingCurve;
    composition: CompositionPreference;
    lighting: LightingTendency;
    aesthetics: AestheticChoice;
  };

  // Merged FIBO prompt template
  templatePrompt: Partial<FIBOStructuredPrompt>;

  // Consistency keywords (appear across multiple images)
  consistencyKeywords: string[];

  // Negative keywords (things to avoid)
  avoidKeywords: string[];

  // Confidence score for the overall DNA
  overallConfidence: number;

  // Metadata
  isActive: boolean;
  createdAt: number;
  updatedAt: number;
  trainingStatus: 'draft' | 'analyzing' | 'ready' | 'error';
  errorMessage?: string;
}

// ==================== Style DNA Application ====================

/**
 * Controls for how Style DNA is applied
 */
export interface StyleDNAApplicationSettings {
  enabled: boolean;
  applyColorGrading: boolean;
  applyLighting: boolean;
  applyComposition: boolean;
  applyAesthetics: boolean;
  applyKeywords: boolean;
  strength: number; // 0-1, how strongly to apply the DNA
}

// ==================== Store State ====================

export interface StyleDNAState {
  // All saved Style DNAs
  styleDNAs: StyleDNA[];

  // Currently active Style DNA
  activeStyleDNAId: string | null;

  // Application settings
  applicationSettings: StyleDNAApplicationSettings;

  // Analysis queue
  analysisQueue: {
    styleDnaId: string;
    imageUrls: string[];
    status: 'queued' | 'processing' | 'completed' | 'failed';
    progress: number;
  } | null;
}

// ==================== Store Actions ====================

export interface StyleDNAActions {
  // Style DNA CRUD
  createStyleDNA: (name: string, description?: string) => string;
  updateStyleDNA: (id: string, updates: Partial<StyleDNA>) => void;
  deleteStyleDNA: (id: string) => void;
  duplicateStyleDNA: (id: string, newName: string) => string;

  // Reference images
  addReferenceImages: (styleDnaId: string, imageUrls: string[]) => void;
  removeReferenceImage: (styleDnaId: string, imageId: string) => void;
  analyzeReferenceImage: (styleDnaId: string, imageUrl: string) => Promise<ReferenceImageAnalysis | null>;

  // Analysis
  startAnalysis: (styleDnaId: string) => Promise<void>;
  cancelAnalysis: () => void;
  recomputeAggregatedPatterns: (styleDnaId: string) => void;

  // Active DNA
  setActiveStyleDNA: (id: string | null) => void;
  getActiveStyleDNA: () => StyleDNA | null;

  // Application settings
  updateApplicationSettings: (settings: Partial<StyleDNAApplicationSettings>) => void;

  // Apply to prompts
  applyStyleDNAToPrompt: (prompt: FIBOStructuredPrompt) => FIBOStructuredPrompt;
  getStyleDNANegativeKeywords: () => string[];

  // Persistence
  loadFromStorage: () => void;
  saveToStorage: () => void;
  exportStyleDNA: (id: string) => string;
  importStyleDNA: (json: string) => string | null;

  // Reset
  reset: () => void;
}

// ==================== Combined Store Type ====================

export type StyleDNAStore = StyleDNAState & StyleDNAActions;

// ==================== Default Values ====================

export const DEFAULT_APPLICATION_SETTINGS: StyleDNAApplicationSettings = {
  enabled: true,
  applyColorGrading: true,
  applyLighting: true,
  applyComposition: true,
  applyAesthetics: true,
  applyKeywords: true,
  strength: 0.8,
};

export const DEFAULT_COLOR_GRADING: ColorGradingCurve = {
  shadows: 'neutral',
  midtones: 'neutral',
  highlights: 'neutral',
  contrast: 'medium',
  saturation: 'natural',
};

export const DEFAULT_COMPOSITION: CompositionPreference = {
  dominantComposition: 'rule-of-thirds',
  aspectRatioPreference: '1:1',
  subjectPlacement: 'center',
  negativeSpace: 'balanced',
  frameBalance: 'harmonious',
};

export const DEFAULT_LIGHTING_TENDENCY: LightingTendency = {
  primaryLightSource: 'natural',
  lightingStyle: 'soft',
  direction: 'front',
  shadowCharacter: 'soft',
  contrastLevel: 'medium',
  mood: 'neutral',
};

export const DEFAULT_AESTHETIC_CHOICE: AestheticChoice = {
  colorPalette: [],
  dominantColors: [],
  colorTemperature: 'neutral',
  colorHarmony: 'balanced',
  texturePreference: 'smooth',
  detailLevel: 'moderate',
  overallMood: 'neutral',
};

export const EMPTY_STYLE_DNA: Omit<StyleDNA, 'id' | 'createdAt' | 'updatedAt'> = {
  name: '',
  description: '',
  referenceImages: [],
  aggregatedPatterns: {
    colorGrading: DEFAULT_COLOR_GRADING,
    composition: DEFAULT_COMPOSITION,
    lighting: DEFAULT_LIGHTING_TENDENCY,
    aesthetics: DEFAULT_AESTHETIC_CHOICE,
  },
  templatePrompt: {},
  consistencyKeywords: [],
  avoidKeywords: [],
  overallConfidence: 0,
  isActive: false,
  trainingStatus: 'draft',
};

// ==================== Utility Types ====================

export type StyleDNATrainingStatus = StyleDNA['trainingStatus'];

export interface StyleDNAAnalysisProgress {
  total: number;
  completed: number;
  currentImage?: string;
  status: 'idle' | 'analyzing' | 'aggregating' | 'done' | 'error';
  error?: string;
}
