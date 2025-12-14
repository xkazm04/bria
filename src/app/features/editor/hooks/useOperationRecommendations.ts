'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import type { ToolId } from '../components/BottomToolbar';
import type { OperationRecommendation, ImageContentAnalysis } from '../lib/recommendations';
import {
  getCombinedRecommendations,
  shouldShowRecommendations,
} from '../lib/recommendations';
import { analyzeImageContent, quickAnalyzeImage } from '../lib/imageAnalyzer';

// ==================== Types ====================

export interface UseOperationRecommendationsOptions {
  /** Whether recommendations are enabled */
  enabled?: boolean;
  /** Maximum recommendations to show */
  maxRecommendations?: number;
  /** Auto-dismiss timeout in ms */
  autoDismissMs?: number;
  /** Delay before analyzing image after load (ms) */
  analysisDelay?: number;
  /** Callback when a recommendation is selected */
  onRecommendationSelect?: (toolId: ToolId) => void;
}

export interface UseOperationRecommendationsReturn {
  /** Current recommendations to display */
  recommendations: OperationRecommendation[];
  /** Whether the toast is visible */
  isToastVisible: boolean;
  /** Current image analysis results */
  imageAnalysis: ImageContentAnalysis | null;
  /** Whether image analysis is in progress */
  isAnalyzing: boolean;
  /** Trigger recommendations after an operation completes */
  triggerRecommendations: (completedOperation: ToolId) => void;
  /** Dismiss the recommendations toast */
  dismissRecommendations: () => void;
  /** Analyze an image for content-based recommendations */
  analyzeImage: (imageData: string) => Promise<void>;
  /** Clear image analysis */
  clearAnalysis: () => void;
  /** Handle when user selects a recommendation */
  selectRecommendation: (toolId: ToolId) => void;
}

// ==================== Hook ====================

/**
 * Hook for managing intelligent operation recommendations
 *
 * Features:
 * - Workflow-based recommendations after operations complete
 * - Content-based recommendations from image analysis
 * - Auto-dismiss with hover-to-pause
 * - Debounced image analysis
 */
export function useOperationRecommendations(
  options: UseOperationRecommendationsOptions = {}
): UseOperationRecommendationsReturn {
  const {
    enabled = true,
    maxRecommendations = 3,
    autoDismissMs = 8000,
    analysisDelay = 500,
    onRecommendationSelect,
  } = options;

  // State
  const [recommendations, setRecommendations] = useState<OperationRecommendation[]>([]);
  const [isToastVisible, setIsToastVisible] = useState(false);
  const [imageAnalysis, setImageAnalysis] = useState<ImageContentAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Refs
  const analysisTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastOperationRef = useRef<ToolId | null>(null);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (analysisTimeoutRef.current) {
        clearTimeout(analysisTimeoutRef.current);
      }
    };
  }, []);

  /**
   * Trigger recommendations after an operation completes
   */
  const triggerRecommendations = useCallback(
    (completedOperation: ToolId) => {
      if (!enabled) return;

      // Check if this operation should trigger recommendations
      if (!shouldShowRecommendations(completedOperation)) {
        return;
      }

      lastOperationRef.current = completedOperation;

      // Get combined recommendations (workflow + content-based)
      const recs = getCombinedRecommendations(
        completedOperation,
        imageAnalysis ?? undefined,
        maxRecommendations
      );

      if (recs.length > 0) {
        setRecommendations(recs);
        setIsToastVisible(true);
      }
    },
    [enabled, imageAnalysis, maxRecommendations]
  );

  /**
   * Dismiss the recommendations toast
   */
  const dismissRecommendations = useCallback(() => {
    setIsToastVisible(false);
    // Keep recommendations in state briefly for exit animation
    setTimeout(() => {
      setRecommendations([]);
    }, 300);
  }, []);

  /**
   * Analyze an image for content-based recommendations
   * Uses debouncing to avoid analyzing during rapid changes
   */
  const analyzeImage = useCallback(
    async (imageData: string) => {
      if (!enabled || !imageData) return;

      // Clear any pending analysis
      if (analysisTimeoutRef.current) {
        clearTimeout(analysisTimeoutRef.current);
      }

      // Debounce analysis
      analysisTimeoutRef.current = setTimeout(async () => {
        setIsAnalyzing(true);

        try {
          // Do quick analysis first for immediate feedback
          const quickResult = await quickAnalyzeImage(imageData);

          // If low res, we can show recommendation immediately
          if (quickResult.isLowResolution && !isToastVisible) {
            const enhanceRec: OperationRecommendation = {
              toolId: 'enhance',
              label: '2x Upscale',
              reason: 'Image appears low resolution',
              priority: 100,
              category: 'enhancement',
            };
            setRecommendations([enhanceRec]);
            setIsToastVisible(true);
          }

          // Do full analysis in background
          const fullAnalysis = await analyzeImageContent(imageData);
          setImageAnalysis(fullAnalysis);

          // If we have a pending operation, refresh recommendations
          if (lastOperationRef.current) {
            const recs = getCombinedRecommendations(
              lastOperationRef.current,
              fullAnalysis,
              maxRecommendations
            );
            if (recs.length > 0 && isToastVisible) {
              setRecommendations(recs);
            }
          }
        } catch (error) {
          console.warn('[useOperationRecommendations] Image analysis failed:', error);
        } finally {
          setIsAnalyzing(false);
        }
      }, analysisDelay);
    },
    [enabled, analysisDelay, maxRecommendations, isToastVisible]
  );

  /**
   * Clear image analysis
   */
  const clearAnalysis = useCallback(() => {
    setImageAnalysis(null);
    lastOperationRef.current = null;

    if (analysisTimeoutRef.current) {
      clearTimeout(analysisTimeoutRef.current);
      analysisTimeoutRef.current = null;
    }
  }, []);

  /**
   * Handle when user selects a recommendation
   */
  const selectRecommendation = useCallback(
    (toolId: ToolId) => {
      dismissRecommendations();
      onRecommendationSelect?.(toolId);
    },
    [dismissRecommendations, onRecommendationSelect]
  );

  return {
    recommendations,
    isToastVisible,
    imageAnalysis,
    isAnalyzing,
    triggerRecommendations,
    dismissRecommendations,
    analyzeImage,
    clearAnalysis,
    selectRecommendation,
  };
}

export type { OperationRecommendation, ImageContentAnalysis };
