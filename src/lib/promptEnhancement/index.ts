/**
 * Prompt Enhancement Pipeline
 *
 * Unified system for applying Brand Kit, Style DNA, and Recipe
 * enhancements to FIBO structured prompts.
 */

// Types
export type {
  PromptEnhancer,
  EnhancerConfig,
  EnhancerContext,
  EnhancementResult,
  EnhancementCategory,
  CompositionStrategy,
  PipelineConfig,
  PipelineResult,
  ColorSchemeMergeOptions,
  LightingOverrideOptions,
  AestheticBlendOptions,
  PromptEnhancementState,
  PromptEnhancementActions,
  PromptEnhancementStore,
  EnhancerPriority,
} from './types';

export {
  DEFAULT_ENHANCER_CONFIG,
  DEFAULT_PIPELINE_CONFIG,
  ENHANCER_PRIORITIES,
} from './types';

// Store
export {
  usePromptEnhancementStore,
  useActiveEnhancers,
  usePipelineConfig,
  useIsPipelineEnabled,
  useEnhancerById,
  useExecutionOrder,
} from './store';

// Utilities
export {
  mergeColorSchemes,
  hexColorsToScheme,
  appendColorModifiers,
  overrideLighting,
  mergeLighting,
  blendAesthetics,
  applyAestheticOverrides,
  mergePhotographic,
  appendKeywordsToContext,
  mergeKeywords,
  clonePrompt,
  detectModifiedCategories,
  shouldBlockModification,
} from './utils';

// Enhancers
export {
  createBrandKitEnhancer,
  isBrandKitEnhancer,
  type BrandKitEnhancerOptions,
  createStyleDNAEnhancer,
  isStyleDNAEnhancer,
  type StyleDNAEnhancerOptions,
  createRecipeEnhancer,
  isRecipeEnhancer,
  type Recipe,
  type RecipeEnhancerOptions,
  DEFAULT_RECIPES,
} from './enhancers';
