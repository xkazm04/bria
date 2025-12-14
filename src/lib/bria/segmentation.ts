/**
 * AI Segmentation Service
 *
 * Provides smart mask auto-detection using Bria's mask generator API
 * Enables one-click object selection instead of manual painting
 */

import { getBriaClient } from './client';

export interface SegmentationResult {
  masks: SegmentedMask[];
  error?: string;
}

export interface SegmentedMask {
  id: string;
  maskDataUrl: string;
  bounds: MaskBounds;
  area: number;
  centroid: { x: number; y: number };
}

export interface MaskBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PointQuery {
  x: number;
  y: number;
  imageWidth: number;
  imageHeight: number;
}

/**
 * Analyze mask data to extract bounds and statistics
 */
function analyzeMaskData(
  maskDataUrl: string,
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D
): { bounds: MaskBounds; area: number; centroid: { x: number; y: number } } | null {
  const img = new Image();

  return new Promise((resolve) => {
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      let minX = canvas.width;
      let minY = canvas.height;
      let maxX = 0;
      let maxY = 0;
      let area = 0;
      let sumX = 0;
      let sumY = 0;

      for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
          const idx = (y * canvas.width + x) * 4;
          // Check alpha or white pixels
          if (data[idx] > 127 || data[idx + 3] > 127) {
            minX = Math.min(minX, x);
            minY = Math.min(minY, y);
            maxX = Math.max(maxX, x);
            maxY = Math.max(maxY, y);
            area++;
            sumX += x;
            sumY += y;
          }
        }
      }

      if (area === 0) {
        resolve(null);
        return;
      }

      resolve({
        bounds: {
          x: minX,
          y: minY,
          width: maxX - minX,
          height: maxY - minY,
        },
        area,
        centroid: {
          x: sumX / area,
          y: sumY / area,
        },
      });
    };

    img.onerror = () => resolve(null);
    img.src = maskDataUrl;
  }) as unknown as { bounds: MaskBounds; area: number; centroid: { x: number; y: number } } | null;
}

/**
 * Check if a point is inside a mask
 */
export function isPointInMask(
  mask: SegmentedMask,
  point: PointQuery
): boolean {
  const { bounds } = mask;
  return (
    point.x >= bounds.x &&
    point.x <= bounds.x + bounds.width &&
    point.y >= bounds.y &&
    point.y <= bounds.y + bounds.height
  );
}

/**
 * Find mask at a specific point
 */
export function findMaskAtPoint(
  masks: SegmentedMask[],
  point: PointQuery
): SegmentedMask | null {
  // Sort by area (smallest first) so we select the most specific object
  const sortedMasks = [...masks].sort((a, b) => a.area - b.area);

  for (const mask of sortedMasks) {
    if (isPointInMask(mask, point)) {
      return mask;
    }
  }

  return null;
}

/**
 * Convert base64 mask to colored overlay data URL
 */
export function maskToColoredOverlay(
  maskBase64: string,
  color: string = 'rgba(59, 130, 246, 0.5)'
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      // Draw original mask
      ctx.drawImage(img, 0, 0);

      // Get image data and apply color
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      // Parse color
      const colorMatch = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      const r = colorMatch ? parseInt(colorMatch[1]) : 59;
      const g = colorMatch ? parseInt(colorMatch[2]) : 130;
      const b = colorMatch ? parseInt(colorMatch[3]) : 246;
      const a = colorMatch && colorMatch[4] ? parseFloat(colorMatch[4]) * 255 : 128;

      for (let i = 0; i < data.length; i += 4) {
        if (data[i] > 127 || data[i + 3] > 127) {
          data[i] = r;
          data[i + 1] = g;
          data[i + 2] = b;
          data[i + 3] = a;
        } else {
          data[i + 3] = 0;
        }
      }

      ctx.putImageData(imageData, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };

    img.onerror = () => reject(new Error('Failed to load mask image'));

    // Handle both data URL and raw base64
    if (maskBase64.startsWith('data:')) {
      img.src = maskBase64;
    } else {
      img.src = `data:image/png;base64,${maskBase64}`;
    }
  });
}

/**
 * Segment Anything-style mask refinement
 * Takes a coarse selection and refines it based on edge detection
 */
export function refineMaskEdges(
  maskDataUrl: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      ctx.drawImage(img, 0, 0);

      // Simple edge smoothing via blur and threshold
      ctx.filter = 'blur(1px)';
      ctx.drawImage(canvas, 0, 0);
      ctx.filter = 'none';

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      // Threshold to clean up edges
      for (let i = 0; i < data.length; i += 4) {
        const alpha = data[i + 3];
        if (alpha > 100) {
          data[i] = 255;
          data[i + 1] = 255;
          data[i + 2] = 255;
          data[i + 3] = 255;
        } else {
          data[i] = 0;
          data[i + 1] = 0;
          data[i + 2] = 0;
          data[i + 3] = 0;
        }
      }

      ctx.putImageData(imageData, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };

    img.onerror = () => reject(new Error('Failed to load mask for refinement'));
    img.src = maskDataUrl;
  });
}

/**
 * Combine multiple masks into one
 */
export function combineMasks(maskDataUrls: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    if (maskDataUrls.length === 0) {
      reject(new Error('No masks to combine'));
      return;
    }

    if (maskDataUrls.length === 1) {
      resolve(maskDataUrls[0]);
      return;
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      reject(new Error('Could not get canvas context'));
      return;
    }

    let loadedCount = 0;
    const images: HTMLImageElement[] = [];

    maskDataUrls.forEach((url, index) => {
      const img = new Image();
      img.onload = () => {
        images[index] = img;
        loadedCount++;

        if (loadedCount === maskDataUrls.length) {
          // Set canvas size based on first image
          canvas.width = images[0].width;
          canvas.height = images[0].height;

          // Clear canvas
          ctx.fillStyle = 'black';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Combine masks using lighter blend mode
          ctx.globalCompositeOperation = 'lighter';
          images.forEach((img) => {
            ctx.drawImage(img, 0, 0);
          });

          resolve(canvas.toDataURL('image/png'));
        }
      };

      img.onerror = () => reject(new Error(`Failed to load mask ${index}`));
      img.src = url;
    });
  });
}

export class SegmentationService {
  private cachedMasks: SegmentedMask[] | null = null;
  private cachedImageHash: string | null = null;

  /**
   * Generate masks for all detected objects in the image
   */
  async generateMasks(imageBase64: string): Promise<SegmentationResult> {
    try {
      const client = getBriaClient();

      if (!client.isAvailable()) {
        return {
          masks: [],
          error: 'Bria API key not configured',
        };
      }

      // Clean up base64 if needed
      const cleanBase64 = imageBase64.startsWith('data:')
        ? imageBase64.replace(/^data:image\/\w+;base64,/, '')
        : imageBase64;

      const result = await client.getMasks(cleanBase64);

      // Convert raw masks to segmented mask objects
      const segmentedMasks: SegmentedMask[] = result.masks.map((maskBase64, index) => {
        const maskDataUrl = maskBase64.startsWith('data:')
          ? maskBase64
          : `data:image/png;base64,${maskBase64}`;

        return {
          id: `mask-${index}`,
          maskDataUrl,
          // Default bounds - will be analyzed client-side
          bounds: { x: 0, y: 0, width: 0, height: 0 },
          area: 0,
          centroid: { x: 0, y: 0 },
        };
      });

      return { masks: segmentedMasks };
    } catch (error) {
      console.error('[Segmentation] Error generating masks:', error);
      return {
        masks: [],
        error: error instanceof Error ? error.message : 'Failed to generate masks',
      };
    }
  }

  /**
   * Clear cached masks
   */
  clearCache(): void {
    this.cachedMasks = null;
    this.cachedImageHash = null;
  }
}

// Singleton instance
let serviceInstance: SegmentationService | null = null;

export function getSegmentationService(): SegmentationService {
  if (!serviceInstance) {
    serviceInstance = new SegmentationService();
  }
  return serviceInstance;
}
