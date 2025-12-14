/**
 * useStyleDNAPrompt Hook
 *
 * Provides functions to apply Style DNA to prompts and get negative keywords
 * for use in AI generation operations
 */

import { useCallback } from 'react';
import {
  useStyleDNAStore,
  useActiveStyleDNA,
  useIsStyleDNAEnabled,
  useStyleDNAApplicationSettings,
  type StyleDNA,
  type StyleDNAApplicationSettings,
} from '@/lib/styleDna';
import type { FIBOStructuredPrompt } from '@/lib/types';

export interface StyleDNAPromptResult {
  /** Apply Style DNA to a structured prompt */
  applyStyleDNA: (prompt: FIBOStructuredPrompt) => FIBOStructuredPrompt;

  /** Get negative keywords from Style DNA */
  getNegativeKeywords: () => string[];

  /** Get consistency keywords from Style DNA */
  getStyleKeywords: () => string[];

  /** Whether Style DNA is active and ready */
  isStyleDNAActive: boolean;

  /** The active Style DNA (if any) */
  activeStyleDNA: StyleDNA | null;

  /** Current application settings */
  applicationSettings: StyleDNAApplicationSettings;
}

export function useStyleDNAPrompt(): StyleDNAPromptResult {
  const activeStyleDNA = useActiveStyleDNA();
  const isEnabled = useIsStyleDNAEnabled();
  const applyStyleDNAToPrompt = useStyleDNAStore((state) => state.applyStyleDNAToPrompt);
  const getStyleDNANegativeKeywords = useStyleDNAStore((state) => state.getStyleDNANegativeKeywords);
  const applicationSettings = useStyleDNAApplicationSettings();

  const applyStyleDNA = useCallback(
    (prompt: FIBOStructuredPrompt): FIBOStructuredPrompt => {
      if (!isEnabled) return prompt;
      return applyStyleDNAToPrompt(prompt);
    },
    [isEnabled, applyStyleDNAToPrompt]
  );

  const getNegativeKeywords = useCallback((): string[] => {
    if (!isEnabled) return [];
    return getStyleDNANegativeKeywords();
  }, [isEnabled, getStyleDNANegativeKeywords]);

  const getStyleKeywords = useCallback((): string[] => {
    if (!isEnabled || !activeStyleDNA) return [];
    return activeStyleDNA.consistencyKeywords;
  }, [isEnabled, activeStyleDNA]);

  return {
    applyStyleDNA,
    getNegativeKeywords,
    getStyleKeywords,
    isStyleDNAActive: isEnabled,
    activeStyleDNA,
    applicationSettings,
  };
}

/**
 * Utility function to enhance a text prompt with Style DNA keywords
 */
export function enhancePromptWithStyleDNA(
  prompt: string,
  styleKeywords: string[],
  strength: number = 0.8
): string {
  if (styleKeywords.length === 0 || strength === 0) return prompt;

  // Add keywords based on strength
  const keywordCount = Math.ceil(styleKeywords.length * strength);
  const selectedKeywords = styleKeywords.slice(0, keywordCount);

  if (selectedKeywords.length === 0) return prompt;

  return `${prompt}, ${selectedKeywords.join(', ')}`;
}

/**
 * Build a negative prompt from Style DNA avoid keywords
 */
export function buildNegativePrompt(
  baseNegative: string,
  avoidKeywords: string[]
): string {
  if (avoidKeywords.length === 0) return baseNegative;

  const combined = baseNegative
    ? `${baseNegative}, ${avoidKeywords.join(', ')}`
    : avoidKeywords.join(', ');

  return combined;
}
