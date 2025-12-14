/**
 * Hook for applying Brand Kit settings to FIBO prompts
 *
 * Automatically applies brand kit constraints when Style Lock is enabled
 */

import { useCallback } from 'react';
import { useBrandKitStore, useIsStyleLockEnabled, useActiveBrandKit } from '@/lib/brandKit';
import type { FIBOStructuredPrompt } from '@/lib/types';

export interface UseBrandKitPromptResult {
  /** Whether style lock is enabled and a brand kit is active */
  isStyleLockActive: boolean;
  /** The currently active brand kit (if any) */
  activeBrandKit: ReturnType<typeof useActiveBrandKit>;
  /** Apply brand kit constraints to a structured prompt */
  applyBrandKit: (prompt: FIBOStructuredPrompt) => FIBOStructuredPrompt;
  /** Get the negative keywords from the active brand kit */
  getNegativeKeywords: () => string[];
  /** Get additional style keywords to append to prompts */
  getStyleKeywords: () => string[];
}

export function useBrandKitPrompt(): UseBrandKitPromptResult {
  const isStyleLockActive = useIsStyleLockEnabled();
  const activeBrandKit = useActiveBrandKit();
  const { applyBrandKitToPrompt } = useBrandKitStore();

  const applyBrandKit = useCallback(
    (prompt: FIBOStructuredPrompt): FIBOStructuredPrompt => {
      return applyBrandKitToPrompt(prompt);
    },
    [applyBrandKitToPrompt]
  );

  const getNegativeKeywords = useCallback((): string[] => {
    if (!isStyleLockActive || !activeBrandKit) return [];
    return activeBrandKit.negativeKeywords || [];
  }, [isStyleLockActive, activeBrandKit]);

  const getStyleKeywords = useCallback((): string[] => {
    if (!isStyleLockActive || !activeBrandKit) return [];
    return activeBrandKit.styleKeywords || [];
  }, [isStyleLockActive, activeBrandKit]);

  return {
    isStyleLockActive,
    activeBrandKit,
    applyBrandKit,
    getNegativeKeywords,
    getStyleKeywords,
  };
}
