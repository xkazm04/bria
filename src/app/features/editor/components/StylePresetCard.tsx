'use client';

import { cn } from '@/lib/utils';
import { UnifiedCard } from '@/components/ui/UnifiedCard';
import { AnimatedProgressRing } from '@/components/ui/AnimatedProgressRing';
import type { StylePreset } from '../lib/stylePresets';
import type { PreviewState } from '../hooks/useStylePresetPreview';

export interface StylePresetCardProps {
  preset: StylePreset;
  isSelected: boolean;
  isHovered?: boolean;
  isLoading?: boolean;
  onClick: () => void;
  onHover?: () => void;
  onHoverEnd?: () => void;
  previewState?: PreviewState | null;
  className?: string;
}

/**
 * Visual preset card with 48x48px preview thumbnail showing the style effect.
 * Displays preset name in text-xs font-medium with subtle border ring.
 */
export function StylePresetCard({
  preset,
  isSelected,
  isHovered = false,
  isLoading = false,
  onClick,
  onHover,
  onHoverEnd,
  previewState,
  className,
}: StylePresetCardProps) {
  const showLoadingState = isHovered && (isLoading || previewState?.isLoading);
  const previewUrl = previewState?.imageUrl;

  return (
    <UnifiedCard
      variant="thumbnail"
      isSelected={isSelected}
      isLoading={showLoadingState}
      onClick={onClick}
      onHover={onHover}
      onHoverEnd={onHoverEnd}
      className={cn(
        'flex flex-col items-center gap-1.5 p-2 rounded-lg',
        'ring-1 transition-all duration-200',
        'min-w-[72px] shrink-0',
        isSelected
          ? 'ring-purple-500 bg-purple-500/20'
          : isHovered
          ? 'ring-purple-500 bg-white/10'
          : 'ring-white/10 bg-white/5 hover:ring-white/20',
        className
      )}
      data-testid={`style-preset-card-${preset.id}`}
    >
      {/* 48x48 Preview Thumbnail */}
      <div
        className={cn(
          'w-12 h-12 rounded-md overflow-hidden relative',
          'flex items-center justify-center',
          'transition-all duration-200',
          isSelected && 'ring-1 ring-purple-400/50'
        )}
        style={{
          background: preset.colorGradient || 'linear-gradient(135deg, #374151 0%, #4b5563 100%)',
        }}
        title={preset.description}
      >
        {/* Preview image if available */}
        {previewUrl && !showLoadingState && (
          <img
            src={previewUrl}
            alt={`${preset.name} preview`}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}

        {/* Loading spinner */}
        {showLoadingState && (
          <AnimatedProgressRing
            variant="violet"
            size="sm"
            className="shadow-none"
            data-testid={`style-preset-card-${preset.id}-loading`}
          />
        )}

        {/* Style icon overlay - visible when no preview */}
        {!previewUrl && !showLoadingState && (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-white/60 text-lg font-medium">
              {preset.name.charAt(0)}
            </span>
          </div>
        )}
      </div>

      {/* Preset Name */}
      <span
        className={cn(
          'text-xs font-medium whitespace-nowrap transition-colors',
          isSelected ? 'text-purple-300' : 'text-white/70'
        )}
      >
        {preset.name}
      </span>
    </UnifiedCard>
  );
}

export default StylePresetCard;
