'use client';

import { useCallback, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { STYLE_PRESETS, type StylePreset } from '../lib/stylePresets';
import { StylePresetCard } from './StylePresetCard';
import { useStylePresetPreview, type PreviewState } from '../hooks/useStylePresetPreview';
import type { FIBOStructuredPrompt } from '@/lib/types';

export interface StylePresetSelectorProps {
  selectedPresetId: string;
  onPresetSelect: (presetId: string) => void;
  /** Current source image URL for generating live previews */
  sourceImageUrl?: string | null;
  /** Current structured prompt for the source image */
  structuredPrompt?: FIBOStructuredPrompt | null;
  /** Label to show above the selector */
  label?: string;
  /** Additional class name */
  className?: string;
  /** Disable interactions */
  disabled?: boolean;
}

/**
 * Horizontal scrolling style preset selector with visual preview cards.
 * Uses gap-3 spacing and displays 48x48px thumbnails for each style.
 */
export function StylePresetSelector({
  selectedPresetId,
  onPresetSelect,
  sourceImageUrl,
  structuredPrompt,
  label = 'Style Presets',
  className,
  disabled = false,
}: StylePresetSelectorProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [hoveredPresetId, setHoveredPresetId] = useState<string | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Use the preview hook for live style previews
  const {
    previewState,
    requestPreview,
    cancelPreview,
    clearPreview,
  } = useStylePresetPreview(sourceImageUrl || null, structuredPrompt || null, {
    debounceMs: 600,
    lowQuality: true,
  });

  const updateScrollButtons = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const { scrollLeft, scrollWidth, clientWidth } = container;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 1);
  }, []);

  const handleScroll = useCallback(() => {
    updateScrollButtons();
  }, [updateScrollButtons]);

  const scrollBy = useCallback((direction: 'left' | 'right') => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const scrollAmount = 160; // Roughly 2 cards
    container.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  }, []);

  const handlePresetHover = useCallback((presetId: string) => {
    if (disabled) return;
    setHoveredPresetId(presetId);
    if (sourceImageUrl && structuredPrompt) {
      requestPreview(presetId);
    }
  }, [disabled, sourceImageUrl, structuredPrompt, requestPreview]);

  const handlePresetHoverEnd = useCallback(() => {
    setHoveredPresetId(null);
    cancelPreview();
    clearPreview();
  }, [cancelPreview, clearPreview]);

  const handlePresetSelect = useCallback((presetId: string) => {
    if (disabled) return;
    onPresetSelect(presetId);
  }, [disabled, onPresetSelect]);

  return (
    <div className={cn('space-y-2', className)} data-testid="style-preset-selector">
      {/* Label */}
      {label && (
        <label className="block text-xs font-medium text-white/60">
          {label}
        </label>
      )}

      {/* Scroll Container with Navigation */}
      <div className="relative group">
        {/* Left Scroll Button */}
        {canScrollLeft && (
          <button
            data-testid="style-preset-scroll-left"
            onClick={() => scrollBy('left')}
            className={cn(
              'absolute left-0 top-1/2 -translate-y-1/2 z-10',
              'w-7 h-7 rounded-full',
              'bg-black/60 backdrop-blur-sm',
              'flex items-center justify-center',
              'text-white/70 hover:text-white hover:bg-black/80',
              'transition-all duration-200',
              'opacity-0 group-hover:opacity-100',
              '-translate-x-1 group-hover:translate-x-0'
            )}
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}

        {/* Horizontal Scroll Container */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className={cn(
            'flex gap-3 overflow-x-auto pb-1 px-0.5',
            'scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent',
            '[&::-webkit-scrollbar]:h-1',
            '[&::-webkit-scrollbar-thumb]:rounded-full',
            '[&::-webkit-scrollbar-thumb]:bg-white/10',
            '[&::-webkit-scrollbar-thumb:hover]:bg-white/20'
          )}
          style={{ scrollSnapType: 'x mandatory' }}
        >
          {STYLE_PRESETS.map((preset) => (
            <StylePresetCard
              key={preset.id}
              preset={preset}
              isSelected={selectedPresetId === preset.id}
              isHovered={hoveredPresetId === preset.id}
              onClick={() => handlePresetSelect(preset.id)}
              onHover={() => handlePresetHover(preset.id)}
              onHoverEnd={handlePresetHoverEnd}
              previewState={hoveredPresetId === preset.id ? previewState : null}
              className="scroll-snap-align-start"
            />
          ))}
        </div>

        {/* Right Scroll Button */}
        {canScrollRight && (
          <button
            data-testid="style-preset-scroll-right"
            onClick={() => scrollBy('right')}
            className={cn(
              'absolute right-0 top-1/2 -translate-y-1/2 z-10',
              'w-7 h-7 rounded-full',
              'bg-black/60 backdrop-blur-sm',
              'flex items-center justify-center',
              'text-white/70 hover:text-white hover:bg-black/80',
              'transition-all duration-200',
              'opacity-0 group-hover:opacity-100',
              'translate-x-1 group-hover:translate-x-0'
            )}
            aria-label="Scroll right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

export default StylePresetSelector;
