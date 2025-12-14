/**
 * Export Utilities
 *
 * Handles image export with format and scale options
 */

export type ExportFormat = 'png' | 'jpg' | 'webp';
export type ExportScale = '1x' | '2x' | '4x';

export interface ExportOptions {
  format: ExportFormat;
  scale: ExportScale;
  quality?: number; // 0-1 for jpg/webp
  filename?: string;
}

/**
 * Get scale multiplier from scale string
 */
function getScaleMultiplier(scale: ExportScale): number {
  switch (scale) {
    case '1x': return 1;
    case '2x': return 2;
    case '4x': return 4;
    default: return 1;
  }
}

/**
 * Get MIME type from format
 */
function getMimeType(format: ExportFormat): string {
  switch (format) {
    case 'png': return 'image/png';
    case 'jpg': return 'image/jpeg';
    case 'webp': return 'image/webp';
    default: return 'image/png';
  }
}

/**
 * Export image from data URL with specified options
 */
export async function exportImage(
  imageDataUrl: string,
  options: ExportOptions
): Promise<void> {
  const { format, scale, quality = 0.92, filename } = options;
  const multiplier = getScaleMultiplier(scale);

  // Create image element to get dimensions
  const img = new Image();
  img.crossOrigin = 'anonymous';

  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = imageDataUrl;
  });

  // Create canvas for export
  const canvas = document.createElement('canvas');
  canvas.width = img.width * multiplier;
  canvas.height = img.height * multiplier;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to get canvas context');
  }

  // Draw scaled image
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  // Convert to blob
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('Failed to create blob'));
      },
      getMimeType(format),
      format === 'png' ? undefined : quality
    );
  });

  // Download
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || `bria-export-${Date.now()}.${format}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export image from URL (fetches and exports)
 */
export async function exportImageFromUrl(
  imageUrl: string,
  options: ExportOptions
): Promise<void> {
  // For external URLs, we need to handle CORS
  if (imageUrl.startsWith('http') && !imageUrl.startsWith('data:')) {
    // Try to fetch and convert to data URL
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
      return exportImage(dataUrl, options);
    } catch {
      // If fetch fails, try direct download
      const link = document.createElement('a');
      link.href = imageUrl;
      link.download = options.filename || `bria-export-${Date.now()}.${options.format}`;
      link.click();
      return;
    }
  }

  return exportImage(imageUrl, options);
}

/**
 * Copy image to clipboard
 */
export async function copyImageToClipboard(imageDataUrl: string): Promise<void> {
  const img = new Image();
  img.crossOrigin = 'anonymous';

  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = imageDataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Failed to get canvas context');

  ctx.drawImage(img, 0, 0);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('Failed to create blob'));
      },
      'image/png'
    );
  });

  await navigator.clipboard.write([
    new ClipboardItem({ 'image/png': blob }),
  ]);
}

/**
 * Get image dimensions from data URL
 */
export async function getImageDimensions(
  imageDataUrl: string
): Promise<{ width: number; height: number }> {
  const img = new Image();

  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = imageDataUrl;
  });

  return { width: img.width, height: img.height };
}
