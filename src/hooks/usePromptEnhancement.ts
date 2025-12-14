/**
 * usePromptEnhancement Hook
 *
 * Unified hook for applying all prompt enhancements (Brand Kit, Style DNA, Recipes)
 * through the PromptEnhancementPipeline.
 *
 * This replaces the need to use useBrandKitPrompt and useStyleDNAPrompt separately.
 */

import { useCallback, useEffect, useMemo } from 'react';
import type { FIBOStructuredPrompt } from '@/lib/types';
import {
  usePromptEnhancementStore,
  createBrandKitEnhancer,
  createStyleDNAEnhancer,
  type PipelineResult,
} from '@/lib/promptEnhancement';
import { useBrandKitStore, useActiveBrandKit, useStyleLock } from '@/lib/brandKit';
import {
  useStyleDNAStore,
  useActiveStyleDNA,
  useStyleDNAApplicationSettings,
  useIsStyleDNAEnabled,
} from '@/lib/styleDna';

export interface UsePromptEnhancementResult {
  /** Apply all enhancements to a structured prompt */
  enhance: (prompt: FIBOStructuredPrompt) => FIBOStructuredPrompt;

  /** Get full pipeline result with metadata */
  enhanceWithMetadata: (prompt: FIBOStructuredPrompt) => PipelineResult;

  /** Get all style keywords from active enhancers */
  getStyleKeywords: () => string[];

  /** Get all negative keywords from active enhancers */
  getNegativeKeywords: () => string[];

  /** Whether any enhancement is active */
  isEnhancementActive: boolean;

  /** Whether Brand Kit enhancement is active */
  isBrandKitActive: boolean;

  /** Whether Style DNA enhancement is active */
  isStyleDNAActive: boolean;

  /** IDs of currently active enhancers */
  activeEnhancerIds: string[];
}

/**
 * Hook for unified prompt enhancement
 *
 * Automatically registers Brand Kit and Style DNA enhancers based on their
 * respective store states. Provides a single API for all prompt enhancements.
 */
export function usePromptEnhancement(): UsePromptEnhancementResult {
  // Brand Kit state
  const activeBrandKit = useActiveBrandKit();
  const styleLock = useStyleLock();

  // Style DNA state
  const activeStyleDNA = useActiveStyleDNA();
  const styleDNASettings = useStyleDNAApplicationSettings();
  const isStyleDNAEnabled = useIsStyleDNAEnabled();

  // Pipeline store
  const pipelineStore = usePromptEnhancementStore();
  const {
    registerEnhancer,
    unregisterEnhancer,
    enhance: pipelineEnhance,
    getCombinedKeywords,
    getCombinedNegativeKeywords,
    getActiveEnhancers,
    enabled: pipelineEnabled,
  } = pipelineStore;

  // Register/update Brand Kit enhancer when its state changes
  useEffect(() => {
    const brandKitEnhancer = createBrandKitEnhancer({
      brandKit: activeBrandKit,
      styleLock,
    });

    if (activeBrandKit && styleLock.enabled) {
      registerEnhancer(brandKitEnhancer);
    } else {
      unregisterEnhancer('brand-kit');
    }

    // Cleanup on unmount
    return () => {
      // We don't unregister on unmount as the enhancer might be used elsewhere
    };
  }, [activeBrandKit, styleLock, registerEnhancer, unregisterEnhancer]);

  // Register/update Style DNA enhancer when its state changes
  useEffect(() => {
    const styleDNAEnhancer = createStyleDNAEnhancer({
      styleDNA: activeStyleDNA,
      applicationSettings: styleDNASettings,
    });

    if (activeStyleDNA && styleDNASettings.enabled && activeStyleDNA.trainingStatus === 'ready') {
      registerEnhancer(styleDNAEnhancer);
    } else {
      unregisterEnhancer('style-dna');
    }

    return () => {
      // We don't unregister on unmount
    };
  }, [activeStyleDNA, styleDNASettings, registerEnhancer, unregisterEnhancer]);

  // Memoized enhancement function
  const enhance = useCallback(
    (prompt: FIBOStructuredPrompt): FIBOStructuredPrompt => {
      const result = pipelineEnhance(prompt);
      return result.prompt;
    },
    [pipelineEnhance]
  );

  // Full result with metadata
  const enhanceWithMetadata = useCallback(
    (prompt: FIBOStructuredPrompt): PipelineResult => {
      return pipelineEnhance(prompt);
    },
    [pipelineEnhance]
  );

  // Get style keywords
  const getStyleKeywords = useCallback((): string[] => {
    return getCombinedKeywords();
  }, [getCombinedKeywords]);

  // Get negative keywords
  const getNegativeKeywords = useCallback((): string[] => {
    return getCombinedNegativeKeywords();
  }, [getCombinedNegativeKeywords]);

  // Compute active state
  const isBrandKitActive = useMemo(() => {
    return activeBrandKit !== null && styleLock.enabled;
  }, [activeBrandKit, styleLock.enabled]);

  const isStyleDNAActive = useMemo(() => {
    return isStyleDNAEnabled;
  }, [isStyleDNAEnabled]);

  const isEnhancementActive = useMemo(() => {
    return pipelineEnabled && (isBrandKitActive || isStyleDNAActive);
  }, [pipelineEnabled, isBrandKitActive, isStyleDNAActive]);

  const activeEnhancerIds = useMemo(() => {
    return getActiveEnhancers().map((e) => e.id);
  }, [getActiveEnhancers]);

  return {
    enhance,
    enhanceWithMetadata,
    getStyleKeywords,
    getNegativeKeywords,
    isEnhancementActive,
    isBrandKitActive,
    isStyleDNAActive,
    activeEnhancerIds,
  };
}

/**
 * Utility function to enhance a text prompt with keywords from the pipeline
 */
export function enhanceTextPromptWithKeywords(
  prompt: string,
  keywords: string[],
  strength: number = 0.8
): string {
  if (keywords.length === 0 || strength === 0) return prompt;

  const keywordCount = Math.ceil(keywords.length * strength);
  const selectedKeywords = keywords.slice(0, keywordCount);

  if (selectedKeywords.length === 0) return prompt;

  return `${prompt}, ${selectedKeywords.join(', ')}`;
}

/**
 * Build a negative prompt from multiple sources
 */
export function buildCombinedNegativePrompt(
  baseNegative: string,
  additionalKeywords: string[]
): string {
  if (additionalKeywords.length === 0) return baseNegative;

  return baseNegative
    ? `${baseNegative}, ${additionalKeywords.join(', ')}`
    : additionalKeywords.join(', ');
}

export default usePromptEnhancement;
