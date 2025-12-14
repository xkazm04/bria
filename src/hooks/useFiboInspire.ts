/**
 * Hook for FIBO Inspire Mode
 * 
 * Extracts structured prompts from images and generates inspired variations
 */

import { useState, useCallback } from 'react';
import type { FIBOStructuredPrompt, FIBOResponse, AspectRatio } from '@/lib/types';

interface InspireState {
  isLoading: boolean;
  isExtracting: boolean;
  error: string | null;
  extractedPrompt: FIBOStructuredPrompt | null;
  generatedImage: string | null;
}

interface InspireResult {
  imageUrl: string;
  structuredPrompt: FIBOStructuredPrompt;
  seed?: number;
}

export function useFiboInspire() {
  const [state, setState] = useState<InspireState>({
    isLoading: false,
    isExtracting: false,
    error: null,
    extractedPrompt: null,
    generatedImage: null,
  });

  /**
   * Extract structured prompt from an image
   */
  const extractPrompt = useCallback(async (imageUrl: string): Promise<FIBOStructuredPrompt | null> => {
    setState((prev) => ({ ...prev, isExtracting: true, error: null }));

    try {
      const response = await fetch('/api/fibo/structured-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to extract prompt');
      }

      const data = await response.json();
      const prompt = data.structured_prompt || data.structuredPrompt;

      setState((prev) => ({
        ...prev,
        isExtracting: false,
        extractedPrompt: prompt,
      }));

      return prompt;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Extraction failed';
      setState((prev) => ({
        ...prev,
        isExtracting: false,
        error: message,
      }));
      return null;
    }
  }, []);

  /**
   * Generate an inspired image from a reference
   */
  const inspire = useCallback(async (
    imageUrl: string,
    refinementPrompt?: string,
    options?: {
      aspectRatio?: AspectRatio;
      seed?: number;
    }
  ): Promise<InspireResult | null> => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await fetch('/api/fibo/inspire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl,
          refinementPrompt,
          ...options,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Inspire generation failed');
      }

      const data: FIBOResponse = await response.json();
      
      const result: InspireResult = {
        imageUrl: data.image?.url || data.images?.[0]?.url || '',
        structuredPrompt: data.structured_prompt,
        seed: undefined, // Add seed if available in response
      };

      setState((prev) => ({
        ...prev,
        isLoading: false,
        generatedImage: result.imageUrl,
        extractedPrompt: result.structuredPrompt,
      }));

      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Generation failed';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: message,
      }));
      return null;
    }
  }, []);

  /**
   * Refine an image using its structured prompt
   */
  const refine = useCallback(async (
    imageUrl: string,
    structuredPrompt: FIBOStructuredPrompt,
    instruction: string,
    options?: {
      aspectRatio?: AspectRatio;
      seed?: number;
    }
  ): Promise<InspireResult | null> => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await fetch('/api/fibo/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl,
          structuredPrompt,
          instruction,
          ...options,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Refine generation failed');
      }

      const data: FIBOResponse = await response.json();
      
      const result: InspireResult = {
        imageUrl: data.image?.url || data.images?.[0]?.url || '',
        structuredPrompt: data.structured_prompt,
      };

      setState((prev) => ({
        ...prev,
        isLoading: false,
        generatedImage: result.imageUrl,
        extractedPrompt: result.structuredPrompt,
      }));

      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Refinement failed';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: message,
      }));
      return null;
    }
  }, []);

  /**
   * Clear the current state
   */
  const reset = useCallback(() => {
    setState({
      isLoading: false,
      isExtracting: false,
      error: null,
      extractedPrompt: null,
      generatedImage: null,
    });
  }, []);

  return {
    ...state,
    extractPrompt,
    inspire,
    refine,
    reset,
  };
}

export default useFiboInspire;







