'use client';

/**
 * Compact Style Preset List - Redesigned for space efficiency
 * Shows style presets as a scrollable list instead of carousel
 */

import { memo, useCallback } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { STYLE_PRESETS, type StylePreset } from '../lib/stylePresets';

export interface StylePresetListProps {
  selectedPresetId: string;
  onPresetSelect: (presetId: string) => void;
  disabled?: boolean;
  className?: string;
}

const PresetItem = memo(function PresetItem({
  preset,
  isSelected,
  onClick,
  disabled,
}: {
  preset: StylePreset;
  isSelected: boolean;
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-left',
        'border',
        isSelected
          ? 'bg-blue-50 border-blue-200 text-blue-700'
          : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
      data-testid={`style-preset-${preset.id}`}
    >
      {/* Color indicator */}
      <div
        className="w-8 h-8 rounded-lg flex-shrink-0"
        style={{ background: preset.colorGradient || '#6b7280' }}
      />
      
      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium truncate">{preset.name}</span>
          {isSelected && <Check className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />}
        </div>
        <p className="text-xs text-gray-500 truncate">{preset.description}</p>
      </div>
    </button>
  );
});

export const StylePresetList = memo(function StylePresetList({
  selectedPresetId,
  onPresetSelect,
  disabled = false,
  className,
}: StylePresetListProps) {
  const handleSelect = useCallback((presetId: string) => {
    if (!disabled) {
      onPresetSelect(presetId);
    }
  }, [disabled, onPresetSelect]);

  return (
    <div className={cn('space-y-1.5', className)} data-testid="style-preset-list">
      <label className="block text-xs font-medium text-gray-600 mb-2">
        Style Presets
      </label>
      <div className="space-y-1 max-h-[200px] overflow-y-auto pr-1">
        {STYLE_PRESETS.map((preset) => (
          <PresetItem
            key={preset.id}
            preset={preset}
            isSelected={selectedPresetId === preset.id}
            onClick={() => handleSelect(preset.id)}
            disabled={disabled}
          />
        ))}
      </div>
    </div>
  );
});

export default StylePresetList;




