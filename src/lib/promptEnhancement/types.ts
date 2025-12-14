/**
 * Prompt Enhancement Pipeline Types
 *
 * Unified types for prompt enhancement with pluggable enhancers
 */

import type { FIBOStructuredPrompt, LightingSettings, AestheticSettings, PhotographicCharacteristics } from '../types';

// ==================== Core Enhancement Types ====================

/**
 * Priority levels for enhancers (lower number = higher priority)
 */
export type EnhancerPriority = number;

/**
 * Enhancement categories - what aspects of the prompt can be modified
 */
export type EnhancementCategory =
  | 'lighting'
  | 'camera'
  | 'aesthetics'
  | 'colorScheme'
  | 'artisticStyle'
  | 'keywords'
  | 'composition';

/**
 * Context passed to enhancers during application
 */
export interface EnhancerContext {
  /** Original prompt before any enhancements */
  originalPrompt: FIBOStructuredPrompt;
  /** Categories already modified by previous enhancers */
  modifiedCategories: Set<EnhancementCategory>;
  /** Accumulated keywords from all enhancers */
  accumulatedKeywords: string[];
  /** Accumulated negative keywords from all enhancers */
  accumulatedNegativeKeywords: string[];
}

/**
 * Result of applying an enhancer
 */
export interface EnhancementResult {
  /** The enhanced prompt */
  prompt: FIBOStructuredPrompt;
  /** Categories that were modified */
  modifiedCategories: EnhancementCategory[];
  /** Keywords added */
  addedKeywords: string[];
  /** Negative keywords added */
  addedNegativeKeywords: string[];
}

/**
 * Configuration for how an enhancer should be applied
 */
export interface EnhancerConfig {
  /** Whether this enhancer is enabled */
  enabled: boolean;
  /** Strength of application (0-1) */
  strength: number;
  /** Priority order (lower = applied first) */
  priority: EnhancerPriority;
  /** Which categories this enhancer can modify */
  categories?: EnhancementCategory[];
  /** Whether to allow overwriting values set by lower-priority enhancers */
  allowOverwrite?: boolean;
}

// ==================== Enhancer Interface ====================

/**
 * Base interface for all prompt enhancers
 */
export interface PromptEnhancer {
  /** Unique identifier for this enhancer */
  id: string;
  /** Human-readable name */
  name: string;
  /** Type identifier */
  type: 'brand-kit' | 'style-dna' | 'recipe' | 'custom';
  /** Current configuration */
  config: EnhancerConfig;
  /** Whether this enhancer is ready to be applied */
  isReady: () => boolean;
  /** Apply enhancements to a prompt */
  apply: (prompt: FIBOStructuredPrompt, context: EnhancerContext) => EnhancementResult;
  /** Get style keywords from this enhancer */
  getStyleKeywords: () => string[];
  /** Get negative keywords from this enhancer */
  getNegativeKeywords: () => string[];
}

// ==================== Pipeline Configuration ====================

/**
 * Strategy for how multiple enhancers are composed
 */
export type CompositionStrategy = 'sequential' | 'weighted' | 'prioritized';

/**
 * Pipeline configuration
 */
export interface PipelineConfig {
  /** How enhancers are composed */
  strategy: CompositionStrategy;
  /** Whether to respect category locking (prevent overwrites) */
  respectCategoryLocking: boolean;
  /** Global strength multiplier (0-1) */
  globalStrength: number;
}

/**
 * Pipeline execution result
 */
export interface PipelineResult {
  /** The final enhanced prompt */
  prompt: FIBOStructuredPrompt;
  /** All keywords accumulated from enhancers */
  keywords: string[];
  /** All negative keywords accumulated */
  negativeKeywords: string[];
  /** Which enhancers were applied */
  appliedEnhancers: string[];
  /** Categories that were modified */
  modifiedCategories: EnhancementCategory[];
}

// ==================== Common Enhancement Operations ====================

/**
 * Color scheme merging options
 */
export interface ColorSchemeMergeOptions {
  /** Base color scheme */
  base: string;
  /** Additional color information to merge */
  overlay: string;
  /** How to merge (append, prepend, replace) */
  mode: 'append' | 'prepend' | 'replace';
}

/**
 * Lighting override options
 */
export interface LightingOverrideOptions {
  /** Source lighting settings */
  source: Partial<LightingSettings>;
  /** Target lighting settings */
  target: LightingSettings;
  /** Strength of override (0-1) */
  strength: number;
}

/**
 * Aesthetic blending options
 */
export interface AestheticBlendOptions {
  /** Base aesthetic settings */
  base: AestheticSettings;
  /** Overlay aesthetic settings */
  overlay: Partial<AestheticSettings>;
  /** Blend factor (0 = all base, 1 = all overlay) */
  factor: number;
}

// ==================== Store State ====================

/**
 * State for the prompt enhancement pipeline store
 */
export interface PromptEnhancementState {
  /** Registered enhancers */
  enhancers: Map<string, PromptEnhancer>;
  /** Enhancer execution order (by id) */
  executionOrder: string[];
  /** Pipeline configuration */
  pipelineConfig: PipelineConfig;
  /** Whether the pipeline is enabled */
  enabled: boolean;
}

/**
 * Actions for the prompt enhancement pipeline store
 */
export interface PromptEnhancementActions {
  /** Register an enhancer */
  registerEnhancer: (enhancer: PromptEnhancer) => void;
  /** Unregister an enhancer */
  unregisterEnhancer: (id: string) => void;
  /** Update enhancer config */
  updateEnhancerConfig: (id: string, config: Partial<EnhancerConfig>) => void;
  /** Set execution order */
  setExecutionOrder: (order: string[]) => void;
  /** Update pipeline config */
  updatePipelineConfig: (config: Partial<PipelineConfig>) => void;
  /** Enable/disable pipeline */
  setEnabled: (enabled: boolean) => void;
  /** Execute the pipeline on a prompt */
  enhance: (prompt: FIBOStructuredPrompt) => PipelineResult;
  /** Get all active enhancers */
  getActiveEnhancers: () => PromptEnhancer[];
  /** Get combined keywords from all active enhancers */
  getCombinedKeywords: () => string[];
  /** Get combined negative keywords from all active enhancers */
  getCombinedNegativeKeywords: () => string[];
}

/**
 * Combined store type
 */
export type PromptEnhancementStore = PromptEnhancementState & PromptEnhancementActions;

// ==================== Default Values ====================

export const DEFAULT_ENHANCER_CONFIG: EnhancerConfig = {
  enabled: true,
  strength: 1.0,
  priority: 50,
  allowOverwrite: false,
};

export const DEFAULT_PIPELINE_CONFIG: PipelineConfig = {
  strategy: 'prioritized',
  respectCategoryLocking: true,
  globalStrength: 1.0,
};

// ==================== Priority Constants ====================

/**
 * Default priority levels for different enhancer types
 * Lower number = higher priority (applied first)
 */
export const ENHANCER_PRIORITIES = {
  RECIPE: 10,      // Recipes have highest priority (user-defined presets)
  BRAND_KIT: 20,   // Brand Kit is second (brand consistency)
  STYLE_DNA: 30,   // Style DNA is third (learned patterns)
  CUSTOM: 50,      // Custom enhancers have default priority
} as const;
