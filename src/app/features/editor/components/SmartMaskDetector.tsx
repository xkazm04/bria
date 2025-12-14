'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wand2, Loader2, MousePointer, Layers, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DetectedMask {
  id: string;
  maskDataUrl: string;
  bounds?: MaskBounds;
  area?: number;
  centroid?: { x: number; y: number };
  isHovered?: boolean;
  isSelected?: boolean;
}

interface MaskBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface SmartMaskDetectorProps {
  imageUrl: string;
  width: number;
  height: number;
  onMaskSelected: (maskDataUrl: string) => void;
  onMultipleMasksSelected?: (maskDataUrls: string[]) => void;
  onCancel: () => void;
  allowMultipleSelection?: boolean;
}

export function SmartMaskDetector({
  imageUrl,
  width,
  height,
  onMaskSelected,
  onMultipleMasksSelected,
  onCancel,
  allowMultipleSelection = true,
}: SmartMaskDetectorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const [masks, setMasks] = useState<DetectedMask[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hoveredMaskId, setHoveredMaskId] = useState<string | null>(null);
  const [selectedMaskIds, setSelectedMaskIds] = useState<Set<string>>(new Set());
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);

  // Analyze mask to get bounds and statistics
  const analyzeMask = useCallback(async (maskDataUrl: string): Promise<Partial<DetectedMask>> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          resolve({});
          return;
        }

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
          resolve({});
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

      img.onerror = () => resolve({});
      img.src = maskDataUrl;
    });
  }, []);

  // Check if point is inside mask
  const isPointInMask = useCallback(async (
    maskDataUrl: string,
    x: number,
    y: number,
    imgWidth: number,
    imgHeight: number
  ): Promise<boolean> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          resolve(false);
          return;
        }

        ctx.drawImage(img, 0, 0);

        // Scale coordinates to mask dimensions
        const scaleX = img.width / imgWidth;
        const scaleY = img.height / imgHeight;
        const maskX = Math.floor(x * scaleX);
        const maskY = Math.floor(y * scaleY);

        if (maskX < 0 || maskX >= img.width || maskY < 0 || maskY >= img.height) {
          resolve(false);
          return;
        }

        const pixel = ctx.getImageData(maskX, maskY, 1, 1).data;
        resolve(pixel[0] > 127 || pixel[3] > 127);
      };

      img.onerror = () => resolve(false);
      img.src = maskDataUrl;
    });
  }, []);

  // Fetch masks from API
  const fetchMasks = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/bria/segment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageUrl }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to detect objects');
      }

      const data = await response.json();

      // Analyze each mask to get bounds
      const analyzedMasks = await Promise.all(
        data.masks.map(async (mask: { id: string; maskDataUrl: string }) => {
          const analysis = await analyzeMask(mask.maskDataUrl);
          return {
            ...mask,
            ...analysis,
            isHovered: false,
            isSelected: false,
          };
        })
      );

      // Filter out empty masks and sort by area (smallest first for better selection)
      const validMasks = analyzedMasks
        .filter((m) => m.area && m.area > 100)
        .sort((a, b) => (a.area || 0) - (b.area || 0));

      setMasks(validMasks);
    } catch (err) {
      console.error('[SmartMask] Error:', err);
      setError(err instanceof Error ? err.message : 'Failed to detect objects');
    } finally {
      setIsLoading(false);
    }
  }, [imageUrl, analyzeMask]);

  // Initial mask detection
  useEffect(() => {
    fetchMasks();
  }, [fetchMasks]);

  // Handle mouse move for hover detection
  const handleMouseMove = useCallback(async (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (masks.length === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = width / rect.width;
    const scaleY = height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    setMousePos({ x, y });

    // Find mask under cursor (smallest first)
    let foundMaskId: string | null = null;

    for (const mask of masks) {
      const isInside = await isPointInMask(mask.maskDataUrl, x, y, width, height);
      if (isInside) {
        foundMaskId = mask.id;
        break; // Take smallest (first in sorted list)
      }
    }

    setHoveredMaskId(foundMaskId);
  }, [masks, width, height, isPointInMask]);

  // Handle click for selection
  const handleClick = useCallback(async (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (masks.length === 0 || !hoveredMaskId) return;

    const newSelectedIds = new Set(selectedMaskIds);

    if (allowMultipleSelection) {
      if (e.shiftKey || e.ctrlKey || e.metaKey) {
        // Toggle selection
        if (newSelectedIds.has(hoveredMaskId)) {
          newSelectedIds.delete(hoveredMaskId);
        } else {
          newSelectedIds.add(hoveredMaskId);
        }
      } else {
        // Single selection
        newSelectedIds.clear();
        newSelectedIds.add(hoveredMaskId);
      }
    } else {
      newSelectedIds.clear();
      newSelectedIds.add(hoveredMaskId);
    }

    setSelectedMaskIds(newSelectedIds);
  }, [masks, hoveredMaskId, selectedMaskIds, allowMultipleSelection]);

  // Draw overlay
  useEffect(() => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    // Draw all masks with different states
    masks.forEach((mask) => {
      const isHovered = mask.id === hoveredMaskId;
      const isSelected = selectedMaskIds.has(mask.id);

      if (!isHovered && !isSelected) return;

      const img = new Image();
      img.onload = () => {
        ctx.globalAlpha = 1;

        // Create colored overlay
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = img.width;
        tempCanvas.height = img.height;
        const tempCtx = tempCanvas.getContext('2d');

        if (!tempCtx) return;

        tempCtx.drawImage(img, 0, 0);
        const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
        const data = imageData.data;

        // Color based on state
        const color = isSelected
          ? { r: 34, g: 197, b: 94, a: 0.5 }  // Green for selected
          : { r: 59, g: 130, b: 246, a: 0.4 }; // Blue for hover

        for (let i = 0; i < data.length; i += 4) {
          if (data[i] > 127 || data[i + 3] > 127) {
            data[i] = color.r;
            data[i + 1] = color.g;
            data[i + 2] = color.b;
            data[i + 3] = color.a * 255;
          } else {
            data[i + 3] = 0;
          }
        }

        tempCtx.putImageData(imageData, 0, 0);

        // Scale and draw to overlay canvas
        ctx.drawImage(tempCanvas, 0, 0, width, height);

        // Draw border for selected masks
        if (isSelected && mask.bounds) {
          const scaleX = width / img.width;
          const scaleY = height / img.height;
          ctx.strokeStyle = 'rgba(34, 197, 94, 0.9)';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 5]);
          ctx.strokeRect(
            mask.bounds.x * scaleX - 2,
            mask.bounds.y * scaleY - 2,
            mask.bounds.width * scaleX + 4,
            mask.bounds.height * scaleY + 4
          );
          ctx.setLineDash([]);
        }
      };
      img.src = mask.maskDataUrl;
    });
  }, [masks, hoveredMaskId, selectedMaskIds, width, height]);

  // Combine selected masks and return
  const handleApply = useCallback(async () => {
    if (selectedMaskIds.size === 0) return;

    const selectedMasks = masks.filter((m) => selectedMaskIds.has(m.id));

    if (selectedMasks.length === 1) {
      onMaskSelected(selectedMasks[0].maskDataUrl);
    } else if (selectedMasks.length > 1 && onMultipleMasksSelected) {
      onMultipleMasksSelected(selectedMasks.map((m) => m.maskDataUrl));
    } else if (selectedMasks.length > 1) {
      // Combine masks into one
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      if (!ctx) return;

      ctx.fillStyle = 'black';
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      await Promise.all(
        selectedMasks.map((mask) => {
          return new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = () => {
              ctx.drawImage(img, 0, 0, width, height);
              resolve();
            };
            img.onerror = () => resolve();
            img.src = mask.maskDataUrl;
          });
        })
      );

      onMaskSelected(canvas.toDataURL('image/png'));
    }
  }, [masks, selectedMaskIds, width, height, onMaskSelected, onMultipleMasksSelected]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 flex flex-col bg-black/80"
      data-testid="smart-mask-detector"
    >
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-900/90 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-violet-400">
            <Wand2 className="w-5 h-5" />
            <span className="text-sm font-medium">Smart Mask Detection</span>
          </div>

          {/* Status indicator */}
          {isLoading && (
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Detecting objects...</span>
            </div>
          )}

          {!isLoading && masks.length > 0 && (
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <Layers className="w-4 h-4" />
              <span>{masks.length} objects detected</span>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 text-red-400 text-sm">
              <XCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onCancel}
            className="flex items-center gap-1.5 px-4 py-2 text-gray-400 hover:text-white text-sm font-medium transition-colors"
            data-testid="smart-mask-cancel-btn"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            disabled={selectedMaskIds.size === 0}
            className={cn(
              'flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg transition-colors',
              selectedMaskIds.size > 0
                ? 'bg-green-500 text-white hover:bg-green-600'
                : 'bg-gray-700 text-gray-500 cursor-not-allowed'
            )}
            data-testid="smart-mask-apply-btn"
          >
            <CheckCircle2 className="w-4 h-4" />
            Apply ({selectedMaskIds.size})
          </button>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="flex-1 flex items-center justify-center p-8 overflow-auto">
        <div className="relative">
          {/* Background Image */}
          <img
            src={imageUrl}
            alt="Source"
            className="max-w-full max-h-full object-contain"
            style={{ width, height }}
            draggable={false}
          />

          {/* Interactive Canvas */}
          <canvas
            ref={canvasRef}
            width={width}
            height={height}
            className="absolute inset-0 cursor-crosshair"
            style={{ backgroundColor: 'transparent' }}
            onMouseMove={handleMouseMove}
            onClick={handleClick}
            data-testid="smart-mask-canvas"
          />

          {/* Overlay Canvas for highlighting */}
          <canvas
            ref={overlayCanvasRef}
            width={width}
            height={height}
            className="absolute inset-0 pointer-events-none"
            style={{ backgroundColor: 'transparent' }}
          />

          {/* Loading overlay */}
          <AnimatePresence>
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center bg-black/50"
              >
                <div className="flex flex-col items-center gap-3 p-6 bg-gray-900/90 rounded-xl">
                  <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
                  <span className="text-white text-sm">AI is detecting objects...</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Instructions */}
      <div className="px-4 py-2 bg-gray-900/90 border-t border-gray-700">
        <div className="flex items-center justify-center gap-6 text-xs text-gray-400">
          <span className="flex items-center gap-1.5">
            <MousePointer className="w-3.5 h-3.5" />
            Hover to preview objects
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 flex items-center justify-center text-[10px] border border-gray-500 rounded">
              ⇧
            </span>
            Hold Shift+Click for multi-select
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
            Click to select
          </span>
        </div>
      </div>
    </motion.div>
  );
}
