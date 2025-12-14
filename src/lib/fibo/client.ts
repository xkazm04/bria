/**
 * FIBO API Client
 *
 * JSON-native text-to-image model with structured prompt control
 * https://fal.ai/models/bria/fibo/generate
 */

import type {
  FIBOResponse,
  FIBOStructuredPrompt,
  FIBOGenerateOptions,
  AspectRatio
} from '../types';

const FAL_API_BASE = 'https://fal.run/bria/fibo';

export class FiboClient {
  private apiKey: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.FAL_KEY || '';
  }

  /**
   * Check if FIBO API is available
   */
  isAvailable(): boolean {
    return !!this.apiKey;
  }

  /**
   * Make authenticated request to fal.ai API
   */
  private async request<T>(
    endpoint: string,
    body: Record<string, unknown>
  ): Promise<T> {
    const url = `${FAL_API_BASE}${endpoint}`;

    console.log(`[FIBO] POST ${endpoint}`);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Key ${this.apiKey}`,
      },
      body: JSON.stringify({
        ...body,
        sync_mode: true, // Wait for result
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[FIBO] API Error: ${response.status} - ${errorText}`);
      throw new Error(`FIBO API error: ${response.status}`);
    }

    return response.json();
  }

  // ==================== Core Operations ====================

  /**
   * Generate image from text prompt
   * VLM transforms short prompt into structured JSON, then generates image
   */
  async generate(
    prompt: string,
    options: FIBOGenerateOptions = {}
  ): Promise<FIBOResponse> {
    const {
      seed = 5555,
      steps = 50,
      aspectRatio = '1:1',
      guidanceScale = 5,
      negativePrompt,
    } = options;

    const body: Record<string, unknown> = {
      prompt,
      seed,
      steps_num: steps,
      aspect_ratio: aspectRatio,
      guidance_scale: guidanceScale,
    };

    if (negativePrompt) {
      body.negative_prompt = negativePrompt;
    }

    return this.request<FIBOResponse>('/generate', body);
  }

  /**
   * Get structured prompt from short text
   * Converts user intent into detailed JSON schema
   */
  async getStructuredPrompt(prompt: string): Promise<{ structured_prompt: FIBOStructuredPrompt }> {
    return this.request<{ structured_prompt: FIBOStructuredPrompt }>(
      '/generate/structured_prompt',
      { prompt }
    );
  }

  /**
   * Inspire mode - Extract structured prompt from reference image
   * Returns detailed specifications from vision-language analysis
   */
  async inspire(
    imageUrl: string,
    options: FIBOGenerateOptions = {}
  ): Promise<FIBOResponse> {
    const {
      seed = 5555,
      steps = 50,
      aspectRatio = '1:1',
      guidanceScale = 5,
    } = options;

    return this.request<FIBOResponse>('/generate', {
      image_url: imageUrl,
      prompt: 'recreate this image with the same style and composition',
      seed,
      steps_num: steps,
      aspect_ratio: aspectRatio,
      guidance_scale: guidanceScale,
    });
  }

  /**
   * Refine mode - Modify specific attributes without resetting the scene
   * Updates only requested attributes based on instruction
   */
  async refine(
    imageUrl: string,
    structuredPrompt: FIBOStructuredPrompt,
    instruction: string,
    options: FIBOGenerateOptions = {}
  ): Promise<FIBOResponse> {
    const {
      seed,
      steps = 50,
      aspectRatio = '1:1',
      guidanceScale = 5,
    } = options;

    const body: Record<string, unknown> = {
      image_url: imageUrl,
      structured_prompt: JSON.stringify(structuredPrompt),
      prompt: instruction,
      steps_num: steps,
      aspect_ratio: aspectRatio,
      guidance_scale: guidanceScale,
    };

    if (seed) {
      body.seed = seed;
    }

    return this.request<FIBOResponse>('/generate', body);
  }

  /**
   * Generate with full structured prompt control
   * Bypass VLM and use direct JSON specification
   */
  async generateWithStructuredPrompt(
    structuredPrompt: FIBOStructuredPrompt,
    options: FIBOGenerateOptions = {}
  ): Promise<FIBOResponse> {
    const {
      seed = 5555,
      steps = 50,
      aspectRatio = '1:1',
      guidanceScale = 5,
    } = options;

    return this.request<FIBOResponse>('/generate', {
      structured_prompt: JSON.stringify(structuredPrompt),
      prompt: structuredPrompt.short_description,
      seed,
      steps_num: steps,
      aspect_ratio: aspectRatio,
      guidance_scale: guidanceScale,
    });
  }
}

// Singleton instance
let clientInstance: FiboClient | null = null;

export function getFiboClient(): FiboClient {
  if (!clientInstance) {
    clientInstance = new FiboClient();
  }
  return clientInstance;
}

// ==================== Default Structured Prompt ====================

export const DEFAULT_STRUCTURED_PROMPT: FIBOStructuredPrompt = {
  short_description: '',
  objects: [],
  background_setting: '',
  photographic_characteristics: {
    camera_angle: 'eye-level',
    lens_focal_length: '50mm',
    depth_of_field: 'moderate',
    focus: 'center subject',
  },
  lighting: {
    conditions: 'natural',
    direction: 'front',
    shadows: 'soft',
  },
  aesthetics: {
    composition: 'rule-of-thirds',
    color_scheme: 'natural colors',
    mood_atmosphere: 'neutral',
  },
  style_medium: 'photography',
  context: '',
  artistic_style: 'photorealistic',
};
