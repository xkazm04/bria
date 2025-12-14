/**
 * Recipe Enhancer
 *
 * Applies user-defined recipe presets to FIBO structured prompts.
 * Recipes are quick, reusable configurations that combine
 * lighting, camera, mood, and keyword settings.
 */

import type { FIBOStructuredPrompt } from '../../types';
import type {
  PromptEnhancer,
  EnhancerConfig,
  EnhancerContext,
  EnhancementResult,
  EnhancementCategory,
} from '../types';
import { DEFAULT_ENHANCER_CONFIG, ENHANCER_PRIORITIES } from '../types';
import {
  mergeLighting,
  mergePhotographic,
  blendAesthetics,
  appendKeywordsToContext,
  clonePrompt,
  shouldBlockModification,
  mergeColorSchemes,
} from '../utils';
import type { LightingSettings, AestheticSettings, PhotographicCharacteristics } from '../../types';

/**
 * Recipe definition - a reusable set of prompt enhancements
 */
export interface Recipe {
  id: string;
  name: string;
  description?: string;

  // What aspects this recipe modifies
  lighting?: Partial<LightingSettings>;
  camera?: Partial<PhotographicCharacteristics>;
  aesthetics?: Partial<AestheticSettings>;
  artisticStyle?: string;
  styleMedium?: string;

  // Keywords
  styleKeywords: string[];
  negativeKeywords: string[];

  // Configuration
  isActive: boolean;
  priority: number; // Lower = applied first (default recipes have higher priority)
}

export interface RecipeEnhancerOptions {
  recipe: Recipe | null;
  strength?: number;
}

/**
 * Creates a Recipe enhancer instance
 */
export function createRecipeEnhancer(options: RecipeEnhancerOptions): PromptEnhancer {
  const { recipe, strength = 1.0 } = options;

  const categories: EnhancementCategory[] = [];
  if (recipe) {
    if (recipe.lighting) categories.push('lighting');
    if (recipe.camera) categories.push('camera');
    if (recipe.aesthetics) {
      categories.push('aesthetics');
      if (recipe.aesthetics.color_scheme) categories.push('colorScheme');
      if (recipe.aesthetics.composition) categories.push('composition');
    }
    if (recipe.artisticStyle || recipe.styleMedium) categories.push('artisticStyle');
    if (recipe.styleKeywords.length > 0) categories.push('keywords');
  }

  const config: EnhancerConfig = {
    ...DEFAULT_ENHANCER_CONFIG,
    enabled: recipe !== null && recipe.isActive,
    strength,
    priority: recipe?.priority ?? ENHANCER_PRIORITIES.RECIPE,
    categories,
    allowOverwrite: true, // Recipes typically override other settings
  };

  return {
    id: recipe?.id || 'recipe',
    name: recipe?.name || 'Recipe',
    type: 'recipe',
    config,

    isReady: () => {
      return recipe !== null && recipe.isActive;
    },

    apply: (prompt: FIBOStructuredPrompt, context: EnhancerContext): EnhancementResult => {
      if (!recipe || !recipe.isActive) {
        return {
          prompt,
          modifiedCategories: [],
          addedKeywords: [],
          addedNegativeKeywords: [],
        };
      }

      let result = clonePrompt(prompt);
      const modifiedCategories: EnhancementCategory[] = [];
      const addedKeywords: string[] = [];
      const addedNegativeKeywords: string[] = [];

      // Apply lighting
      if (
        recipe.lighting &&
        !shouldBlockModification('lighting', context.modifiedCategories, config.allowOverwrite ?? true, true)
      ) {
        result.lighting = mergeLighting(result.lighting, recipe.lighting);
        modifiedCategories.push('lighting');
      }

      // Apply camera settings
      if (
        recipe.camera &&
        !shouldBlockModification('camera', context.modifiedCategories, config.allowOverwrite ?? true, true)
      ) {
        result.photographic_characteristics = mergePhotographic(
          result.photographic_characteristics,
          recipe.camera
        );
        modifiedCategories.push('camera');
      }

      // Apply aesthetics
      if (
        recipe.aesthetics &&
        !shouldBlockModification('aesthetics', context.modifiedCategories, config.allowOverwrite ?? true, true)
      ) {
        result.aesthetics = blendAesthetics({
          base: result.aesthetics,
          overlay: recipe.aesthetics,
          factor: strength,
        });
        modifiedCategories.push('aesthetics');

        if (recipe.aesthetics.color_scheme) {
          modifiedCategories.push('colorScheme');
        }
        if (recipe.aesthetics.composition) {
          modifiedCategories.push('composition');
        }
      }

      // Apply artistic style
      if (
        (recipe.artisticStyle || recipe.styleMedium) &&
        !shouldBlockModification('artisticStyle', context.modifiedCategories, config.allowOverwrite ?? true, true)
      ) {
        if (recipe.artisticStyle) {
          result.artistic_style = recipe.artisticStyle;
        }
        if (recipe.styleMedium) {
          result.style_medium = recipe.styleMedium;
        }
        modifiedCategories.push('artisticStyle');
      }

      // Append style keywords
      if (recipe.styleKeywords.length > 0) {
        result.context = appendKeywordsToContext(
          result.context,
          recipe.styleKeywords,
          strength
        );
        addedKeywords.push(...recipe.styleKeywords);
        modifiedCategories.push('keywords');
      }

      // Collect negative keywords
      if (recipe.negativeKeywords.length > 0) {
        addedNegativeKeywords.push(...recipe.negativeKeywords);
      }

      return {
        prompt: result,
        modifiedCategories,
        addedKeywords,
        addedNegativeKeywords,
      };
    },

    getStyleKeywords: () => {
      if (!recipe || !recipe.isActive) return [];
      return recipe.styleKeywords || [];
    },

    getNegativeKeywords: () => {
      if (!recipe || !recipe.isActive) return [];
      return recipe.negativeKeywords || [];
    },
  };
}

/**
 * Type guard to check if an enhancer is a Recipe enhancer
 */
export function isRecipeEnhancer(enhancer: PromptEnhancer): boolean {
  return enhancer.type === 'recipe';
}

// ==================== Default Recipes ====================

export const DEFAULT_RECIPES: Recipe[] = [
  {
    id: 'cinematic-drama',
    name: 'Cinematic Drama',
    description: 'High contrast, dramatic lighting for cinematic shots',
    lighting: {
      conditions: 'dramatic',
      direction: 'side-left',
      shadows: 'hard',
    },
    camera: {
      camera_angle: 'low-angle',
      lens_focal_length: '35mm',
      depth_of_field: 'shallow',
    },
    aesthetics: {
      composition: 'rule-of-thirds',
      color_scheme: 'high contrast, cinematic color grading',
      mood_atmosphere: 'dramatic',
    },
    styleKeywords: ['cinematic', 'film grain', 'movie still'],
    negativeKeywords: ['amateur', 'snapshot', 'bright'],
    isActive: false,
    priority: ENHANCER_PRIORITIES.RECIPE,
  },
  {
    id: 'soft-portrait',
    name: 'Soft Portrait',
    description: 'Flattering soft lighting for portrait photography',
    lighting: {
      conditions: 'soft',
      direction: 'front',
      shadows: 'soft',
    },
    camera: {
      camera_angle: 'eye-level',
      lens_focal_length: '85mm',
      depth_of_field: 'shallow',
    },
    aesthetics: {
      composition: 'center',
      color_scheme: 'warm skin tones, soft pastels',
      mood_atmosphere: 'warm',
    },
    styleKeywords: ['portrait photography', 'soft focus', 'beautiful bokeh'],
    negativeKeywords: ['harsh lighting', 'hard shadows'],
    isActive: false,
    priority: ENHANCER_PRIORITIES.RECIPE,
  },
  {
    id: 'product-clean',
    name: 'Clean Product',
    description: 'Clean, professional product photography',
    lighting: {
      conditions: 'studio',
      direction: 'front',
      shadows: 'soft',
    },
    camera: {
      camera_angle: 'eye-level',
      lens_focal_length: '50mm',
      depth_of_field: 'deep',
    },
    aesthetics: {
      composition: 'center',
      color_scheme: 'clean white, neutral background',
      mood_atmosphere: 'neutral',
    },
    styleKeywords: ['product photography', 'commercial', 'professional', 'clean background'],
    negativeKeywords: ['cluttered', 'distracting background'],
    isActive: false,
    priority: ENHANCER_PRIORITIES.RECIPE,
  },
];
