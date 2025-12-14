/**
 * Hook for AI Magic Features
 */

import { useState, useCallback } from 'react';

export type AIFeatureId = 'scene-director' | 'product-photographer' | 'cleanup-wizard' | 'mood-transformer' | 'variations';

interface AIResult {
  url: string;
  label?: string;
  description?: string;
}

interface AIState {
  isLoading: boolean;
  error: string | null;
  results: AIResult[];
  activeFeature: AIFeatureId | null;
}

export function useAIMagic() {
  const [state, setState] = useState<AIState>({
    isLoading: false,
    error: null,
    results: [],
    activeFeature: null,
  });

  const setActiveFeature = useCallback((feature: AIFeatureId | null) => {
    setState(prev => ({ ...prev, activeFeature: feature, error: null }));
  }, []);

  const clearResults = useCallback(() => {
    setState(prev => ({ ...prev, results: [], error: null }));
  }, []);

  // Scene Director
  const executeSceneDirector = useCallback(async (
    description: string,
    aspectRatio?: string
  ) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await fetch('/api/ai/scene-director', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description, aspectRatio }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Scene direction failed');
      }

      setState(prev => ({
        ...prev,
        isLoading: false,
        results: data.images || [],
      }));

      return data.images;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed';
      setState(prev => ({ ...prev, isLoading: false, error: message }));
      throw error;
    }
  }, []);

  // Product Photographer
  const executeProductPhotographer = useCallback(async (
    imageUrl: string,
    presets?: string[]
  ) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await fetch('/api/ai/product-photographer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl, presets }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Product photography failed');
      }

      setState(prev => ({
        ...prev,
        isLoading: false,
        results: data.images || [],
      }));

      return data.images;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed';
      setState(prev => ({ ...prev, isLoading: false, error: message }));
      throw error;
    }
  }, []);

  // Cleanup Wizard
  const executeCleanupWizard = useCallback(async (
    imageUrl: string,
    mask?: string,
    fillPrompt?: string
  ) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await fetch('/api/ai/cleanup-wizard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl, mask, fillPrompt }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Cleanup failed');
      }

      setState(prev => ({
        ...prev,
        isLoading: false,
        results: data.images || [],
      }));

      return data.images;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed';
      setState(prev => ({ ...prev, isLoading: false, error: message }));
      throw error;
    }
  }, []);

  // Mood Transformer
  const executeMoodTransformer = useCallback(async (
    imageUrl: string,
    targetMood: string,
    structuredPrompt?: unknown
  ) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await fetch('/api/ai/mood-transformer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl, targetMood, structuredPrompt }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Mood transformation failed');
      }

      setState(prev => ({
        ...prev,
        isLoading: false,
        results: data.images || [],
      }));

      return data.images;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed';
      setState(prev => ({ ...prev, isLoading: false, error: message }));
      throw error;
    }
  }, []);

  // Variations Generator
  const executeVariations = useCallback(async (
    imageUrl: string,
    category?: string,
    count?: number,
    structuredPrompt?: unknown
  ) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await fetch('/api/ai/variations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl, category, count, structuredPrompt }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Variations generation failed');
      }

      setState(prev => ({
        ...prev,
        isLoading: false,
        results: data.images || [],
      }));

      return data.images;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed';
      setState(prev => ({ ...prev, isLoading: false, error: message }));
      throw error;
    }
  }, []);

  return {
    ...state,
    setActiveFeature,
    clearResults,
    executeSceneDirector,
    executeProductPhotographer,
    executeCleanupWizard,
    executeMoodTransformer,
    executeVariations,
  };
}

export default useAIMagic;






