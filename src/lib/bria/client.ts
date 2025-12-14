/**
 * Bria AI API Client
 *
 * Handles all Bria image editing API operations
 * https://docs.bria.ai/image-editing/v2-endpoints
 */

import type { BriaResponse, ExpandOptions, GenFillOptions } from '../types';

const BRIA_API_BASE = 'https://engine.prod.bria-api.com/v1';

export class BriaClient {
  private apiToken: string;

  constructor(apiToken?: string) {
    this.apiToken = apiToken || process.env.BRIA_API_KEY || '';
  }

  /**
   * Check if Bria API is available
   */
  isAvailable(): boolean {
    return !!this.apiToken;
  }

  /**
   * Make authenticated request to Bria API
   */
  private async request<T>(
    endpoint: string,
    body: Record<string, unknown>
  ): Promise<T> {
    const url = `${BRIA_API_BASE}${endpoint}`;

    console.log(`[Bria] POST ${endpoint}`);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api_token': this.apiToken,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage: string;
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.message || errorData.error || errorData.detail || errorText;
      } catch {
        errorMessage = errorText || `${response.status} ${response.statusText}`;
      }
      console.error(`[Bria] API Error: ${response.status} - ${errorMessage}`);
      throw new Error(`Bria API error: ${response.status} - ${errorMessage}`);
    }

    return response.json();
  }

  /**
   * Convert image URL to base64
   */
  async imageUrlToBase64(imageUrl: string): Promise<string> {
    // If already base64, extract the data part
    if (imageUrl.startsWith('data:')) {
      return imageUrl.replace(/^data:image\/\w+;base64,/, '');
    }

    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.statusText}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    return buffer.toString('base64');
  }

  // ==================== Image Editing Operations ====================

  /**
   * Blur background of an image
   */
  async blurBackground(
    imageBase64: string,
    blurLevel: 'low' | 'medium' | 'high' = 'medium'
  ): Promise<BriaResponse> {
    return this.request<BriaResponse>('/background/blur', {
      file: imageBase64,
      blur_level: blurLevel,
    });
  }

  /**
   * Remove background from image
   */
  async removeBackground(imageBase64: string): Promise<BriaResponse> {
    return this.request<BriaResponse>('/background/remove', {
      file: imageBase64,
    });
  }

  /**
   * Replace background with AI-generated content
   */
  async replaceBackground(
    imageBase64: string,
    prompt: string,
    options?: { seed?: number }
  ): Promise<BriaResponse> {
    return this.request<BriaResponse>('/background/replace', {
      file: imageBase64,
      prompt,
      ...(options?.seed && { seed: options.seed }),
    });
  }

  /**
   * Enhance image resolution (2x upscale)
   */
  async enhance(imageBase64: string): Promise<BriaResponse> {
    return this.request<BriaResponse>('/image/enhance', {
      file: imageBase64,
    });
  }

  /**
   * Expand/outpaint image
   */
  async expand(
    imageBase64: string,
    options: ExpandOptions = {}
  ): Promise<BriaResponse> {
    const {
      expand_up = 0.2,
      expand_down = 0.2,
      expand_left = 0.2,
      expand_right = 0.2,
    } = options;

    return this.request<BriaResponse>('/image/expand', {
      file: imageBase64,
      expand_up,
      expand_down,
      expand_left,
      expand_right,
    });
  }

  /**
   * Erase object using mask
   */
  async erase(
    imageBase64: string,
    maskBase64: string
  ): Promise<BriaResponse> {
    return this.request<BriaResponse>('/erase', {
      file: imageBase64,
      mask: maskBase64,
    });
  }

  /**
   * Generative fill - insert/replace content using mask and prompt
   */
  async genFill(
    imageBase64: string,
    options: GenFillOptions
  ): Promise<BriaResponse> {
    const body: Record<string, unknown> = {
      file: imageBase64,
      mask: options.mask,
      prompt: options.prompt,
    };

    if (options.referenceImage) {
      body.reference_image = options.referenceImage;
    }
    if (options.seed) {
      body.seed = options.seed;
    }

    return this.request<BriaResponse>('/gen-fill', body);
  }

  /**
   * Get automatic masks for objects in image
   */
  async getMasks(imageBase64: string): Promise<{ masks: string[] }> {
    return this.request<{ masks: string[] }>('/objects/mask_generator', {
      file: imageBase64,
    });
  }
}

// Singleton instance
let clientInstance: BriaClient | null = null;

export function getBriaClient(): BriaClient {
  if (!clientInstance) {
    clientInstance = new BriaClient();
  }
  return clientInstance;
}
