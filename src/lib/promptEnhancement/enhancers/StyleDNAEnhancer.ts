/**
 * Style DNA Enhancer
 *
 * Applies learned visual patterns from Style DNA to FIBO structured prompts.
 * Uses application settings to determine which aspects to apply and at what strength.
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
  appendColorModifiers,
  overrideLighting,
  blendAesthetics,
  appendKeywordsToContext,
  clonePrompt,
  shouldBlockModification,
  mergeColorSchemes,
} from '../utils';
import type { StyleDNA, StyleDNAApplicationSettings } from '../../styleDna/types';

export interface StyleDNAEnhancerOptions {
  styleDNA: StyleDNA | null;
  applicationSettings: StyleDNAApplicationSettings;
}

/**
 * Creates a Style DNA enhancer instance
 */
export function createStyleDNAEnhancer(options: StyleDNAEnhancerOptions): PromptEnhancer {
  const { styleDNA, applicationSettings } = options;

  const isReady = styleDNA !== null &&
    applicationSettings.enabled &&
    styleDNA.trainingStatus === 'ready';

  const config: EnhancerConfig = {
    ...DEFAULT_ENHANCER_CONFIG,
    enabled: isReady,
    strength: applicationSettings.strength,
    priority: ENHANCER_PRIORITIES.STYLE_DNA,
    categories: [
      applicationSettings.applyLighting ? 'lighting' : null,
      applicationSettings.applyComposition ? 'composition' : null,
      applicationSettings.applyAesthetics ? 'aesthetics' : null,
      applicationSettings.applyColorGrading ? 'colorScheme' : null,
      applicationSettings.applyKeywords ? 'keywords' : null,
    ].filter((c): c is EnhancementCategory => c !== null),
  };

  return {
    id: 'style-dna',
    name: 'Style DNA',
    type: 'style-dna',
    config,

    isReady: () => {
      return styleDNA !== null &&
        applicationSettings.enabled &&
        styleDNA.trainingStatus === 'ready';
    },

    apply: (prompt: FIBOStructuredPrompt, context: EnhancerContext): EnhancementResult => {
      if (!styleDNA || !applicationSettings.enabled || styleDNA.trainingStatus !== 'ready') {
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
      const patterns = styleDNA.aggregatedPatterns;
      const strength = applicationSettings.strength;

      // Apply color grading influence
      if (
        applicationSettings.applyColorGrading &&
        patterns.colorGrading &&
        !shouldBlockModification('colorScheme', context.modifiedCategories, config.allowOverwrite ?? false, true)
      ) {
        const colorInfluence = appendColorModifiers(
          '',
          {
            contrast: patterns.colorGrading.contrast,
            saturation: patterns.colorGrading.saturation,
          }
        );

        if (colorInfluence) {
          result.aesthetics = {
            ...result.aesthetics,
            color_scheme: mergeColorSchemes({
              base: result.aesthetics?.color_scheme || '',
              overlay: colorInfluence,
              mode: 'append',
            }),
          };
          modifiedCategories.push('colorScheme');
        }
      }

      // Apply lighting (only if strength >= 0.5)
      if (
        applicationSettings.applyLighting &&
        patterns.lighting &&
        styleDNA.templatePrompt.lighting &&
        strength >= 0.5 &&
        !shouldBlockModification('lighting', context.modifiedCategories, config.allowOverwrite ?? false, true)
      ) {
        result.lighting = overrideLighting({
          source: styleDNA.templatePrompt.lighting,
          target: result.lighting,
          strength,
        });
        modifiedCategories.push('lighting');
      }

      // Apply composition (affects aesthetics)
      if (
        applicationSettings.applyComposition &&
        patterns.composition &&
        patterns.composition.dominantComposition &&
        !shouldBlockModification('composition', context.modifiedCategories, config.allowOverwrite ?? false, true)
      ) {
        result.aesthetics = {
          ...result.aesthetics,
          composition: patterns.composition.dominantComposition as typeof result.aesthetics.composition,
        };
        modifiedCategories.push('composition');
      }

      // Apply aesthetics (mood and color temperature)
      if (
        applicationSettings.applyAesthetics &&
        patterns.aesthetics &&
        !shouldBlockModification('aesthetics', context.modifiedCategories, config.allowOverwrite ?? false, true)
      ) {
        // Apply mood
        if (patterns.aesthetics.overallMood && patterns.aesthetics.overallMood !== 'neutral') {
          result.aesthetics = {
            ...result.aesthetics,
            mood_atmosphere: patterns.aesthetics.overallMood as typeof result.aesthetics.mood_atmosphere,
          };
        }

        // Apply color temperature influence
        if (patterns.aesthetics.colorTemperature && patterns.aesthetics.colorTemperature !== 'neutral') {
          const currentScheme = result.aesthetics?.color_scheme || '';
          if (!currentScheme.includes(patterns.aesthetics.colorTemperature)) {
            result.aesthetics = {
              ...result.aesthetics,
              color_scheme: mergeColorSchemes({
                base: currentScheme,
                overlay: `${patterns.aesthetics.colorTemperature} tones`,
                mode: 'append',
              }),
            };
          }
        }

        modifiedCategories.push('aesthetics');
      }

      // Apply artistic style from template (only if strength >= 0.7)
      if (
        applicationSettings.applyAesthetics &&
        strength >= 0.7 &&
        !shouldBlockModification('artisticStyle', context.modifiedCategories, config.allowOverwrite ?? false, true)
      ) {
        if (styleDNA.templatePrompt.artistic_style) {
          result.artistic_style = styleDNA.templatePrompt.artistic_style;
          modifiedCategories.push('artisticStyle');
        }
        if (styleDNA.templatePrompt.style_medium) {
          result.style_medium = styleDNA.templatePrompt.style_medium;
        }
      }

      // Apply consistency keywords to context
      if (applicationSettings.applyKeywords && styleDNA.consistencyKeywords.length > 0) {
        // Apply strength by limiting keywords
        const keywordsToAdd = styleDNA.consistencyKeywords.slice(
          0,
          Math.ceil(styleDNA.consistencyKeywords.length * strength)
        );

        if (keywordsToAdd.length > 0) {
          result.context = appendKeywordsToContext(result.context, keywordsToAdd, 1.0);
          addedKeywords.push(...keywordsToAdd);
          modifiedCategories.push('keywords');
        }
      }

      // Collect negative keywords
      if (styleDNA.avoidKeywords.length > 0) {
        addedNegativeKeywords.push(...styleDNA.avoidKeywords);
      }

      return {
        prompt: result,
        modifiedCategories,
        addedKeywords,
        addedNegativeKeywords,
      };
    },

    getStyleKeywords: () => {
      if (!styleDNA || !applicationSettings.enabled || styleDNA.trainingStatus !== 'ready') {
        return [];
      }
      return styleDNA.consistencyKeywords || [];
    },

    getNegativeKeywords: () => {
      if (!styleDNA || !applicationSettings.enabled || styleDNA.trainingStatus !== 'ready') {
        return [];
      }
      return styleDNA.avoidKeywords || [];
    },
  };
}

/**
 * Type guard to check if an enhancer is a Style DNA enhancer
 */
export function isStyleDNAEnhancer(enhancer: PromptEnhancer): boolean {
  return enhancer.type === 'style-dna';
}
