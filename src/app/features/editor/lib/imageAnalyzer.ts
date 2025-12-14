/**
 * Image Content Analyzer
 *
 * Analyzes image content to provide intelligent operation recommendations.
 * Uses client-side analysis techniques and can integrate with server-side ML.
 *
 * @module editor/lib/imageAnalyzer
 */

import type { ImageContentAnalysis } from './recommendations';

// ==================== Analysis Utilities ====================

/**
 * Analyze image dimensions and aspect ratio
 */
async function analyzeImageDimensions(
  imageData: string
): Promise<{ width: number; height: number; aspectRatio: ImageContentAnalysis['aspectRatio'] }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const { width, height } = img;
      const ratio = width / height;
      let aspectRatio: ImageContentAnalysis['aspectRatio'];

      if (ratio > 1.2) {
        aspectRatio = 'landscape';
      } else if (ratio < 0.8) {
        aspectRatio = 'portrait';
      } else {
        aspectRatio = 'square';
      }

      resolve({ width, height, aspectRatio });
    };
    img.onerror = () => reject(new Error('Failed to load image for analysis'));
    img.src = imageData;
  });
}

/**
 * Analyze if image is low resolution (needs upscaling)
 */
function isLowResolution(width: number, height: number): boolean {
  const pixels = width * height;
  // Consider low res if under 1 megapixel
  return pixels < 1_000_000;
}

/**
 * Basic color analysis using canvas
 * Samples image to detect dominant colors and contrast levels
 */
async function analyzeColors(
  imageData: string
): Promise<{ brightness: number; contrast: number; colorVariance: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ brightness: 0.5, contrast: 0.5, colorVariance: 0.5 });
          return;
        }

        // Sample at reduced resolution for performance
        const sampleSize = 100;
        canvas.width = sampleSize;
        canvas.height = sampleSize;
        ctx.drawImage(img, 0, 0, sampleSize, sampleSize);

        const imageDataObj = ctx.getImageData(0, 0, sampleSize, sampleSize);
        const data = imageDataObj.data;

        let totalBrightness = 0;
        let brightnessValues: number[] = [];
        let colorDistances: number[] = [];

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          // Calculate perceived brightness (luminance)
          const brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          totalBrightness += brightness;
          brightnessValues.push(brightness);

          // Calculate color distance from center (for color variance)
          const colorDist = Math.sqrt(
            Math.pow(r - 127.5, 2) +
            Math.pow(g - 127.5, 2) +
            Math.pow(b - 127.5, 2)
          ) / 220.8; // Normalize to 0-1
          colorDistances.push(colorDist);
        }

        const pixelCount = data.length / 4;
        const avgBrightness = totalBrightness / pixelCount;

        // Calculate contrast (standard deviation of brightness)
        const brightnessVariance =
          brightnessValues.reduce((sum, b) => sum + Math.pow(b - avgBrightness, 2), 0) /
          pixelCount;
        const contrastScore = Math.sqrt(brightnessVariance);

        // Calculate color variance
        const avgColorDist =
          colorDistances.reduce((a, b) => a + b, 0) / colorDistances.length;

        resolve({
          brightness: avgBrightness,
          contrast: Math.min(contrastScore * 3, 1), // Scale to 0-1
          colorVariance: avgColorDist,
        });
      } catch (err) {
        resolve({ brightness: 0.5, contrast: 0.5, colorVariance: 0.5 });
      }
    };

    img.onerror = () => resolve({ brightness: 0.5, contrast: 0.5, colorVariance: 0.5 });
    img.src = imageData;
  });
}

/**
 * Detect if image likely has a clear subject with background
 * Uses edge detection heuristics
 */
async function hasSubjectWithBackground(imageData: string): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(false);
          return;
        }

        const sampleSize = 100;
        canvas.width = sampleSize;
        canvas.height = sampleSize;
        ctx.drawImage(img, 0, 0, sampleSize, sampleSize);

        const imageDataObj = ctx.getImageData(0, 0, sampleSize, sampleSize);
        const data = imageDataObj.data;

        // Simple edge detection: count significant pixel differences
        let edgeCount = 0;
        const threshold = 30;

        for (let y = 1; y < sampleSize - 1; y++) {
          for (let x = 1; x < sampleSize - 1; x++) {
            const idx = (y * sampleSize + x) * 4;
            const rightIdx = idx + 4;
            const bottomIdx = idx + sampleSize * 4;

            // Horizontal edge
            const hDiff =
              Math.abs(data[idx] - data[rightIdx]) +
              Math.abs(data[idx + 1] - data[rightIdx + 1]) +
              Math.abs(data[idx + 2] - data[rightIdx + 2]);

            // Vertical edge
            const vDiff =
              Math.abs(data[idx] - data[bottomIdx]) +
              Math.abs(data[idx + 1] - data[bottomIdx + 1]) +
              Math.abs(data[idx + 2] - data[bottomIdx + 2]);

            if (hDiff > threshold * 3 || vDiff > threshold * 3) {
              edgeCount++;
            }
          }
        }

        // If edges are concentrated in center area, likely has subject
        const edgeRatio = edgeCount / (sampleSize * sampleSize);
        resolve(edgeRatio > 0.05 && edgeRatio < 0.4);
      } catch {
        resolve(false);
      }
    };

    img.onerror = () => resolve(false);
    img.src = imageData;
  });
}

/**
 * Heuristic detection for portrait images
 * Based on aspect ratio and color distribution
 */
function detectPortraitHeuristic(
  aspectRatio: ImageContentAnalysis['aspectRatio'],
  colorAnalysis: { brightness: number; contrast: number; colorVariance: number }
): boolean {
  // Portraits often have:
  // - Portrait or square aspect ratio
  // - Moderate contrast (faces have shadows and highlights)
  // - Moderate color variance (skin tones, hair, etc.)
  if (aspectRatio === 'landscape') return false;

  const hasModerateContrast = colorAnalysis.contrast > 0.15 && colorAnalysis.contrast < 0.5;
  const hasModerateColorVariance =
    colorAnalysis.colorVariance > 0.2 && colorAnalysis.colorVariance < 0.6;

  return hasModerateContrast && hasModerateColorVariance;
}

/**
 * Heuristic detection for product images
 * Based on contrast and background simplicity
 */
function detectProductHeuristic(
  hasSubject: boolean,
  colorAnalysis: { brightness: number; contrast: number; colorVariance: number }
): boolean {
  // Product images often have:
  // - High brightness (white backgrounds common)
  // - Clear subject isolation
  // - Low color variance (clean backgrounds)
  const isHighBrightness = colorAnalysis.brightness > 0.6;
  const isLowColorVariance = colorAnalysis.colorVariance < 0.35;

  return hasSubject && isHighBrightness && isLowColorVariance;
}

/**
 * Detect if background appears busy/cluttered
 */
function detectBusyBackground(
  colorAnalysis: { brightness: number; contrast: number; colorVariance: number }
): boolean {
  // Busy backgrounds have high color variance and moderate-to-high contrast
  return colorAnalysis.colorVariance > 0.45 && colorAnalysis.contrast > 0.25;
}

/**
 * Determine overall content type
 */
function determineContentType(
  hasPortrait: boolean,
  hasProduct: boolean,
  aspectRatio: ImageContentAnalysis['aspectRatio'],
  colorAnalysis: { brightness: number; contrast: number; colorVariance: number }
): ImageContentAnalysis['contentType'] {
  if (hasPortrait) return 'portrait';
  if (hasProduct) return 'product';

  // Landscape heuristic
  if (
    aspectRatio === 'landscape' &&
    colorAnalysis.colorVariance > 0.4 &&
    colorAnalysis.contrast > 0.2
  ) {
    return 'landscape';
  }

  // Abstract heuristic (high color variance, unusual patterns)
  if (colorAnalysis.colorVariance > 0.6 || colorAnalysis.contrast > 0.45) {
    return 'abstract';
  }

  return 'mixed';
}

// ==================== Main Analysis Function ====================

/**
 * Perform comprehensive image content analysis
 * Combines multiple heuristics for intelligent recommendations
 */
export async function analyzeImageContent(
  imageData: string
): Promise<ImageContentAnalysis> {
  try {
    // Run analyses in parallel for performance
    const [dimensions, colorAnalysis, hasSubject] = await Promise.all([
      analyzeImageDimensions(imageData),
      analyzeColors(imageData),
      hasSubjectWithBackground(imageData),
    ]);

    // Derive additional properties
    const isLowRes = isLowResolution(dimensions.width, dimensions.height);
    const hasPortrait = detectPortraitHeuristic(dimensions.aspectRatio, colorAnalysis);
    const hasProduct = detectProductHeuristic(hasSubject, colorAnalysis);
    const hasBusyBg = detectBusyBackground(colorAnalysis);
    const contentType = determineContentType(
      hasPortrait,
      hasProduct,
      dimensions.aspectRatio,
      colorAnalysis
    );

    return {
      hasPortrait,
      hasProduct,
      hasSubjectWithBackground: hasSubject,
      isLowResolution: isLowRes,
      hasBusyBackground: hasBusyBg,
      aspectRatio: dimensions.aspectRatio,
      contentType,
    };
  } catch (error) {
    console.warn('[imageAnalyzer] Analysis failed, returning defaults:', error);

    // Return safe defaults on error
    return {
      hasPortrait: false,
      hasProduct: false,
      hasSubjectWithBackground: false,
      isLowResolution: false,
      hasBusyBackground: false,
      aspectRatio: 'square',
      contentType: 'mixed',
    };
  }
}

/**
 * Quick analysis for immediate feedback (subset of full analysis)
 */
export async function quickAnalyzeImage(
  imageData: string
): Promise<Pick<ImageContentAnalysis, 'isLowResolution' | 'aspectRatio'>> {
  try {
    const dimensions = await analyzeImageDimensions(imageData);
    return {
      isLowResolution: isLowResolution(dimensions.width, dimensions.height),
      aspectRatio: dimensions.aspectRatio,
    };
  } catch {
    return {
      isLowResolution: false,
      aspectRatio: 'square',
    };
  }
}
