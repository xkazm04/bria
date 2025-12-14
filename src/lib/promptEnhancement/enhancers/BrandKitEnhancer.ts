/**
 * Brand Kit Enhancer
 *
 * Applies Brand Kit settings to FIBO structured prompts.
 * Uses style lock settings to determine which aspects to override.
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
  hexColorsToScheme,
  mergeLighting,
  mergePhotographic,
  blendAesthetics,
  appendKeywordsToContext,
  clonePrompt,
  shouldBlockModification,
} from '../utils';
import type { BrandKit, StyleLockState } from '../../brandKit/types';
import {
  getLightingPreset,
  getCameraPreset,
  getMoodPreset,
  type LightingPresetId,
  type CameraPresetId,
  type MoodPresetId,
} from '../../fibo/presets';

export interface BrandKitEnhancerOptions {
  brandKit: BrandKit | null;
  styleLock: StyleLockState;
}

/**
 * Creates a Brand Kit enhancer instance
 */
export function createBrandKitEnhancer(options: BrandKitEnhancerOptions): PromptEnhancer {
  const { brandKit, styleLock } = options;

  const config: EnhancerConfig = {
    ...DEFAULT_ENHANCER_CONFIG,
    enabled: styleLock.enabled && brandKit !== null,
    priority: ENHANCER_PRIORITIES.BRAND_KIT,
    categories: [
      styleLock.lockLighting ? 'lighting' : null,
      styleLock.lockCamera ? 'camera' : null,
      styleLock.lockMood ? 'aesthetics' : null,
      styleLock.lockColorPalette ? 'colorScheme' : null,
      styleLock.lockArtisticStyle ? 'artisticStyle' : null,
      'keywords', // Always apply keywords if available
    ].filter((c): c is EnhancementCategory => c !== null),
  };

  return {
    id: 'brand-kit',
    name: 'Brand Kit',
    type: 'brand-kit',
    config,

    isReady: () => {
      return styleLock.enabled && brandKit !== null;
    },

    apply: (prompt: FIBOStructuredPrompt, context: EnhancerContext): EnhancementResult => {
      if (!brandKit || !styleLock.enabled) {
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

      // Apply lighting from default presets
      if (
        styleLock.lockLighting &&
        brandKit.defaultFiboPresets.lightingPreset &&
        !shouldBlockModification('lighting', context.modifiedCategories, config.allowOverwrite ?? false, true)
      ) {
        const preset = getLightingPreset(brandKit.defaultFiboPresets.lightingPreset as LightingPresetId);
        if (preset) {
          result.lighting = mergeLighting(result.lighting, preset.lighting);
          modifiedCategories.push('lighting');
        }
      }

      // Apply camera settings from default presets
      if (
        styleLock.lockCamera &&
        brandKit.defaultFiboPresets.cameraPreset &&
        !shouldBlockModification('camera', context.modifiedCategories, config.allowOverwrite ?? false, true)
      ) {
        const preset = getCameraPreset(brandKit.defaultFiboPresets.cameraPreset as CameraPresetId);
        if (preset && preset.photographic) {
          result.photographic_characteristics = mergePhotographic(
            result.photographic_characteristics,
            preset.photographic
          );
          modifiedCategories.push('camera');
        }
      }

      // Apply mood/aesthetics from default presets
      if (
        styleLock.lockMood &&
        brandKit.defaultFiboPresets.moodPreset &&
        !shouldBlockModification('aesthetics', context.modifiedCategories, config.allowOverwrite ?? false, true)
      ) {
        const preset = getMoodPreset(brandKit.defaultFiboPresets.moodPreset as MoodPresetId);
        if (preset && preset.aesthetics) {
          result.aesthetics = blendAesthetics({
            base: result.aesthetics,
            overlay: preset.aesthetics,
            factor: config.strength,
          });
          modifiedCategories.push('aesthetics');
        }
      }

      // Apply color scheme from palette if locked
      if (
        styleLock.lockColorPalette &&
        brandKit.colorPalette.colors.length > 0 &&
        !shouldBlockModification('colorScheme', context.modifiedCategories, config.allowOverwrite ?? false, true)
      ) {
        const hexColors = brandKit.colorPalette.colors.slice(0, 3).map((c) => c.hex);
        const colorScheme = hexColorsToScheme(hexColors);
        result.aesthetics = {
          ...result.aesthetics,
          color_scheme: colorScheme,
        };
        modifiedCategories.push('colorScheme');
      }

      // Apply artistic style if locked
      if (
        styleLock.lockArtisticStyle &&
        !shouldBlockModification('artisticStyle', context.modifiedCategories, config.allowOverwrite ?? false, true)
      ) {
        if (brandKit.artisticStyle) {
          result.artistic_style = brandKit.artisticStyle;
        }
        if (brandKit.styleMedium) {
          result.style_medium = brandKit.styleMedium;
        }
        if (brandKit.artisticStyle || brandKit.styleMedium) {
          modifiedCategories.push('artisticStyle');
        }
      }

      // Append style keywords to context
      if (brandKit.styleKeywords.length > 0) {
        result.context = appendKeywordsToContext(
          result.context,
          brandKit.styleKeywords,
          config.strength
        );
        addedKeywords.push(...brandKit.styleKeywords);
        modifiedCategories.push('keywords');
      }

      // Collect negative keywords
      if (brandKit.negativeKeywords.length > 0) {
        addedNegativeKeywords.push(...brandKit.negativeKeywords);
      }

      return {
        prompt: result,
        modifiedCategories,
        addedKeywords,
        addedNegativeKeywords,
      };
    },

    getStyleKeywords: () => {
      if (!brandKit || !styleLock.enabled) return [];
      return brandKit.styleKeywords || [];
    },

    getNegativeKeywords: () => {
      if (!brandKit || !styleLock.enabled) return [];
      return brandKit.negativeKeywords || [];
    },
  };
}

/**
 * Type guard to check if an enhancer is a Brand Kit enhancer
 */
export function isBrandKitEnhancer(enhancer: PromptEnhancer): boolean {
  return enhancer.type === 'brand-kit';
}
