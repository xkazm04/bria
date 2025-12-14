'use client';

/**
 * StylePresetPreviewPopup Component
 *
 * Shows a live preview of how the current image would look
 * with a specific style preset applied. Appears on hover over
 * style preset buttons.
 */

import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AnimatedProgressRing } from '@/components/ui/AnimatedProgressRing';
import type { StylePreset } from '../lib/stylePresets';
import type { PreviewState } from '../hooks/useStylePresetPreview';

export interface StylePresetPreviewPopupProps {
  /** Whether the popup is visible */
  isVisible: boolean;
  /** The preset being previewed */
  preset: StylePreset;
  /** Current preview state from the hook */
  previewState: PreviewState;
  /** The original source image URL for comparison */
  sourceImageUrl?: string | null;
  /** Position of the popup relative to the trigger */
  position?: 'top' | 'bottom' | 'left' | 'right';
  /** Additional class name */
  className?: string;
}

export function StylePresetPreviewPopup({
  isVisible,
  preset,
  previewState,
  sourceImageUrl,
  position = 'right',
  className,
}: StylePresetPreviewPopupProps) {
  const positionStyles = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-3',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-3',
    left: 'right-full top-1/2 -translate-y-1/2 mr-3',
    right: 'left-full top-1/2 -translate-y-1/2 ml-3',
  };

  const animationVariants = {
    top: { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 } },
    bottom: { initial: { opacity: 0, y: -10 }, animate: { opacity: 1, y: 0 } },
    left: { initial: { opacity: 0, x: 10 }, animate: { opacity: 1, x: 0 } },
    right: { initial: { opacity: 0, x: -10 }, animate: { opacity: 1, x: 0 } },
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          data-testid={`style-preset-preview-popup-${preset.id}`}
          initial={animationVariants[position].initial}
          animate={animationVariants[position].animate}
          exit={animationVariants[position].initial}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className={cn(
            'absolute z-50',
            'w-64 rounded-xl overflow-hidden',
            'bg-white dark:bg-zinc-900',
            'border border-gray-200 dark:border-zinc-700',
            'shadow-xl shadow-black/10',
            positionStyles[position],
            className
          )}
        >
          {/* Header */}
          <div className="px-3 py-2 bg-gray-50 dark:bg-zinc-800 border-b border-gray-200 dark:border-zinc-700">
            <div className="flex items-center gap-2">
              <div
                className="w-4 h-4 rounded-full flex-shrink-0"
                style={{ background: preset.colorGradient || '#6b7280' }}
              />
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {preset.name}
                </h4>
              </div>
              <Sparkles className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
            </div>
            <p className="text-xs text-gray-500 dark:text-zinc-400 mt-0.5 line-clamp-1">
              {preset.description}
            </p>
          </div>

          {/* Preview Area */}
          <div className="relative aspect-[4/3] bg-gray-100 dark:bg-zinc-800">
            {/* Loading State */}
            {previewState.isLoading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gray-100/90 dark:bg-zinc-800/90">
                <AnimatedProgressRing
                  variant="blue"
                  size="md"
                  data-testid="style-preset-preview-loading-ring"
                />
                <span className="text-xs text-gray-500 dark:text-zinc-400">
                  Generating preview...
                </span>
              </div>
            )}

            {/* Error State */}
            {previewState.error && !previewState.isLoading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4">
                <AlertCircle className="w-6 h-6 text-amber-500" />
                <span className="text-xs text-center text-gray-500 dark:text-zinc-400">
                  {previewState.error}
                </span>
              </div>
            )}

            {/* Preview Image */}
            {previewState.imageUrl && !previewState.isLoading && (
              <img
                src={previewState.imageUrl}
                alt={`${preset.name} preview`}
                className="w-full h-full object-cover"
                data-testid={`style-preset-preview-image-${preset.id}`}
              />
            )}

            {/* No source image fallback - show gradient preview */}
            {!sourceImageUrl && !previewState.isLoading && !previewState.error && (
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{ background: preset.colorGradient || '#6b7280' }}
              >
                <div className="text-center">
                  <div className="text-white/90 text-sm font-medium">
                    {preset.name}
                  </div>
                  <div className="text-white/60 text-xs mt-1">
                    Upload image to preview
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Comparison Footer - Only show if we have both images */}
          {sourceImageUrl && previewState.imageUrl && !previewState.isLoading && (
            <div className="px-3 py-2 bg-gray-50 dark:bg-zinc-800 border-t border-gray-200 dark:border-zinc-700">
              <div className="flex items-center gap-2">
                <div className="flex-1 flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded overflow-hidden border border-gray-200 dark:border-zinc-600">
                    <img
                      src={sourceImageUrl}
                      alt="Original"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-[10px] text-gray-400">→</span>
                  <div className="w-6 h-6 rounded overflow-hidden border border-blue-400">
                    <img
                      src={previewState.imageUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <span className="text-[10px] text-gray-500 dark:text-zinc-400">
                  Click to apply
                </span>
              </div>
            </div>
          )}

          {/* Settings Preview */}
          <div className="px-3 py-2 border-t border-gray-200 dark:border-zinc-700">
            <div className="flex items-center gap-3 text-[10px] text-gray-500 dark:text-zinc-400">
              <span>
                Guidance: <span className="font-medium text-gray-700 dark:text-zinc-300">{preset.generationSettings.guidanceScale}</span>
              </span>
              <span>
                Steps: <span className="font-medium text-gray-700 dark:text-zinc-300">{preset.generationSettings.steps}</span>
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
