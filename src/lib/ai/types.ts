/**
 * AI Feature Types
 */

// ==================== LLM Types ====================

export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

// ==================== Pipeline Types ====================

export interface PipelineStep {
  id: string;
  name: string;
  description: string;
  execute: () => Promise<StepResult>;
  dependsOn?: string[];
}

export interface StepResult {
  success: boolean;
  data?: unknown;
  error?: string;
  imageUrl?: string;
}

export interface PipelineResult {
  success: boolean;
  steps: { id: string; result: StepResult }[];
  finalImage?: string;
  error?: string;
}

// ==================== Feature-Specific Types ====================

// Scene Director
export interface SceneAnalysis {
  mainSubjects: string[];
  environment: string;
  timeOfDay: string;
  weather: string;
  mood: string;
  style: string;
  keyElements: string[];
  suggestedAspectRatio: string;
  enhancedPrompt: string;
  refinementSteps: { instruction: string; priority: number }[];
}

// Product Photographer
export interface ProductAnalysis {
  productCategory: string;
  keyFeatures: string[];
  targetMarket: string;
  suggestedBackgrounds: {
    id: string;
    name: string;
    prompt: string;
    lighting: string;
  }[];
  optimalLighting: string;
  bestAngles: string[];
}

// Cleanup Wizard
export interface CleanupAnalysis {
  detectedIssues: {
    id: string;
    type: 'object' | 'artifact' | 'inconsistency';
    description: string;
    severity: 'low' | 'medium' | 'high';
    boundingBox?: { x: number; y: number; width: number; height: number };
    suggestedFill?: string;
  }[];
  removalOrder: string[];
  estimatedSteps: number;
}

// Mood Transformer
export interface MoodTransformation {
  originalMood: string;
  targetMood: string;
  technicalSpecs: {
    lighting: string;
    colorGrade: string;
    atmosphere: string;
    contrast: string;
    saturation: string;
  };
  refinementInstructions: string[];
  suggestedAspectRatio?: string;
}

// Variations Generator
export interface VariationPlan {
  sceneType: string;
  preserveElements: string[];
  variations: {
    id: string;
    name: string;
    description: string;
    refinementPrompt: string;
    changes: {
      lighting?: string;
      colorScheme?: string;
      atmosphere?: string;
      timeOfDay?: string;
      weather?: string;
    };
  }[];
}

// ==================== API Request/Response Types ====================

export interface SceneDirectorRequest {
  description: string;
  aspectRatio?: string;
}

export interface ProductPhotographerRequest {
  imageUrl: string;
  presets?: ('ecommerce' | 'lifestyle' | 'premium' | 'studio')[];
}

export interface CleanupWizardRequest {
  imageUrl: string;
  autoCleanAll?: boolean;
  selectedIssues?: string[];
}

export interface MoodTransformerRequest {
  imageUrl: string;
  targetMood: string;
  structuredPrompt?: unknown;
}

export interface VariationsRequest {
  imageUrl: string;
  category?: 'time' | 'weather' | 'seasons' | 'styles' | 'smart';
  count?: number;
  structuredPrompt?: unknown;
}

export interface AIFeatureResponse {
  success: boolean;
  images?: { url: string; label?: string; description?: string }[];
  error?: string;
  steps?: { name: string; status: 'completed' | 'failed' | 'skipped' }[];
}






