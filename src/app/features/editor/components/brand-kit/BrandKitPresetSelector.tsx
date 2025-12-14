'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sun, Camera, Sparkles, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBrandKitStore } from '@/lib/brandKit';
import type { FIBOPresetConfig } from '@/lib/brandKit';
import {
  LIGHTING_PRESETS,
  CAMERA_ANGLE_PRESETS,
  MOOD_PRESETS,
  type LightingPresetId,
  type CameraPresetId,
  type MoodPresetId,
} from '@/lib/fibo/presets';

interface BrandKitPresetSelectorProps {
  kitId: string;
  presets: FIBOPresetConfig;
  className?: string;
  readOnly?: boolean;
}

type PresetCategory = 'lighting' | 'camera' | 'mood';

interface PresetOption {
  id: string;
  label: string;
  description: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export function BrandKitPresetSelector({
  kitId,
  presets,
  className,
  readOnly = false,
}: BrandKitPresetSelectorProps) {
  const { updateBrandKit } = useBrandKitStore();
  const [expandedCategory, setExpandedCategory] = useState<PresetCategory | null>(null);

  const lightingOptions: PresetOption[] = Object.values(LIGHTING_PRESETS).map((p) => ({
    id: p.id,
    label: p.label,
    description: p.description,
  }));

  const cameraOptions: PresetOption[] = Object.values(CAMERA_ANGLE_PRESETS).map((p) => ({
    id: p.id,
    label: p.label,
    description: p.description,
  }));

  const moodOptions: PresetOption[] = Object.values(MOOD_PRESETS).map((p) => ({
    id: p.id,
    label: p.label,
    description: p.description,
  }));

  const handleSelectPreset = (category: PresetCategory, presetId: string | null) => {
    const newPresets: FIBOPresetConfig = { ...presets };

    switch (category) {
      case 'lighting':
        newPresets.lightingPreset = presetId as LightingPresetId | null;
        break;
      case 'camera':
        newPresets.cameraPreset = presetId as CameraPresetId | null;
        break;
      case 'mood':
        newPresets.moodPreset = presetId as MoodPresetId | null;
        break;
    }

    updateBrandKit(kitId, { defaultFiboPresets: newPresets });
  };

  const renderCategoryCard = (
    category: PresetCategory,
    icon: React.ReactNode,
    label: string,
    options: PresetOption[],
    selectedId: string | null
  ) => {
    const isExpanded = expandedCategory === category;
    const selectedOption = options.find((o) => o.id === selectedId);

    return (
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <button
          onClick={() => !readOnly && setExpandedCategory(isExpanded ? null : category)}
          className={cn(
            'w-full flex items-center gap-3 p-3 text-left transition-colors',
            !readOnly && 'hover:bg-gray-50',
            isExpanded && 'bg-gray-50'
          )}
          disabled={readOnly}
          data-testid={`preset-category-${category}`}
        >
          <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
            {icon}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-700">{label}</p>
            <p className="text-xs text-gray-500 truncate">
              {selectedOption ? selectedOption.label : 'Not set'}
            </p>
          </div>
          {selectedId && (
            <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
              <Check className="w-3 h-3 text-green-600" />
            </div>
          )}
        </button>

        <motion.div
          initial={false}
          animate={{ height: isExpanded ? 'auto' : 0 }}
          className="overflow-hidden"
        >
          <div className="p-3 pt-0 border-t border-gray-100">
            <div className="grid grid-cols-2 gap-2 mt-3">
              {/* None option */}
              <button
                onClick={() => handleSelectPreset(category, null)}
                className={cn(
                  'p-2 rounded-md text-left transition-all text-xs',
                  selectedId === null
                    ? 'bg-blue-100 border-2 border-blue-500 text-blue-700'
                    : 'bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100'
                )}
                data-testid={`preset-option-${category}-none`}
              >
                <p className="font-medium">None</p>
                <p className="text-[10px] opacity-70 mt-0.5">No preset applied</p>
              </button>

              {options.map((option) => (
                <button
                  key={option.id}
                  onClick={() => handleSelectPreset(category, option.id)}
                  className={cn(
                    'p-2 rounded-md text-left transition-all text-xs',
                    selectedId === option.id
                      ? 'bg-blue-100 border-2 border-blue-500 text-blue-700'
                      : 'bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100'
                  )}
                  data-testid={`preset-option-${category}-${option.id}`}
                >
                  <p className="font-medium truncate">{option.label}</p>
                  <p className="text-[10px] opacity-70 truncate mt-0.5">{option.description}</p>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    );
  };

  return (
    <div className={cn('space-y-3', className)}>
      <h3 className="text-sm font-medium text-gray-700">Default FIBO Presets</h3>
      <p className="text-xs text-gray-500">
        These presets will be automatically applied when Style Lock is enabled
      </p>

      <div className="space-y-2">
        {renderCategoryCard(
          'lighting',
          <Sun className="w-4 h-4" />,
          'Lighting Style',
          lightingOptions,
          presets.lightingPreset
        )}

        {renderCategoryCard(
          'camera',
          <Camera className="w-4 h-4" />,
          'Camera Style',
          cameraOptions,
          presets.cameraPreset
        )}

        {renderCategoryCard(
          'mood',
          <Sparkles className="w-4 h-4" />,
          'Mood & Atmosphere',
          moodOptions,
          presets.moodPreset
        )}
      </div>
    </div>
  );
}
