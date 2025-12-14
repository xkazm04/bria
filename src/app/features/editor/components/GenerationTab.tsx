'use client';

import { useState, useCallback, useEffect } from 'react';
import { Sliders, RefreshCw, Play, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CollapsibleSection } from './CollapsibleSection';
import { Slider, Selection } from '@/components/ui';
import { STYLE_PRESETS } from '../lib/stylePresets';
import { StylePresetList } from './StylePresetList';
import type { FIBOStructuredPrompt } from '@/lib/types';
import {
  borderColors,
  backgroundColors,
  textColors,
} from '@/lib/design/tokens';

export interface GenerationSettings {
  preset: string;
  guidanceScale: number;
  steps: number;
  seed: string;
  aspectRatio: string;
}

interface GenerationTabProps {
  onSettingsChange?: (settings: GenerationSettings) => void;
  onApply?: () => void;
  initialSettings?: Partial<GenerationSettings>;
  /** Current source image URL for generating live previews */
  sourceImageUrl?: string | null;
  /** Current structured prompt for the source image */
  structuredPrompt?: FIBOStructuredPrompt | null;
  isProcessing?: boolean;
}

const ASPECT_RATIOS = [
  { value: '1:1', label: '1:1' },
  { value: '16:9', label: '16:9' },
  { value: '9:16', label: '9:16' },
  { value: '4:3', label: '4:3' },
  { value: '3:4', label: '3:4' },
];

export function GenerationTab({
  onSettingsChange,
  onApply,
  initialSettings,
  sourceImageUrl,
  structuredPrompt,
  isProcessing = false,
}: GenerationTabProps) {
  const [selectedPreset, setSelectedPreset] = useState(initialSettings?.preset || 'default');
  const [guidanceScale, setGuidanceScale] = useState(initialSettings?.guidanceScale || 7.5);
  const [steps, setSteps] = useState(initialSettings?.steps || 30);
  const [seed, setSeed] = useState(initialSettings?.seed || 'Random');
  const [aspectRatio, setAspectRatio] = useState(initialSettings?.aspectRatio || '1:1');
  const [hasChanges, setHasChanges] = useState(false);

  const notifyChange = useCallback(() => {
    onSettingsChange?.({
      preset: selectedPreset,
      guidanceScale,
      steps,
      seed,
      aspectRatio,
    });
  }, [selectedPreset, guidanceScale, steps, seed, aspectRatio, onSettingsChange]);

  useEffect(() => {
    notifyChange();
  }, [notifyChange]);

  const handlePresetChange = useCallback((presetId: string) => {
    setSelectedPreset(presetId);
    setHasChanges(true);

    // Apply preset's generation settings
    const preset = STYLE_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      setGuidanceScale(preset.generationSettings.guidanceScale);
      setSteps(preset.generationSettings.steps);
    }
  }, []);

  const handleApply = useCallback(() => {
    onApply?.();
    setHasChanges(false);
  }, [onApply]);

  const randomizeSeed = useCallback(() => {
    const newSeed = Math.floor(Math.random() * 999999).toString();
    setSeed(newSeed);
  }, []);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 space-y-4 overflow-y-auto">
        {/* Style Presets - Compact List */}
        <StylePresetList
          selectedPresetId={selectedPreset}
          onPresetSelect={handlePresetChange}
          disabled={isProcessing}
        />

        {/* Aspect Ratio */}
        <Selection
          value={aspectRatio}
          onChange={(v) => { setAspectRatio(v as string); setHasChanges(true); }}
          options={ASPECT_RATIOS}
          label="Aspect Ratio"
          variant="chips"
          theme="light"
          size="sm"
          data-testid="aspect-ratio-selection"
        />

        {/* Generation Settings */}
        <CollapsibleSection title="Generation Settings" icon={Sliders} defaultOpen>
          <div className="space-y-4">
            <Slider
              value={guidanceScale}
              onChange={(v) => { setGuidanceScale(v); setHasChanges(true); }}
              min={1}
              max={20}
              step={0.5}
              label="Guidance Scale"
              formatValue={(v) => v.toFixed(1)}
              variant="light"
            />
            <Slider
              value={steps}
              onChange={(v) => { setSteps(v); setHasChanges(true); }}
              min={10}
              max={100}
              step={5}
              label="Steps"
              variant="light"
            />
            <div className="flex items-center justify-between">
              <span className={cn('text-xs', textColors.muted)}>Seed</span>
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  value={seed}
                  onChange={(e) => { setSeed(e.target.value); setHasChanges(true); }}
                  className={cn(
                    'w-20 px-2 py-1 text-xs border rounded text-center',
                    backgroundColors.surfaceMuted,
                    borderColors.primary
                  )}
                  data-testid="generation-seed-input"
                />
                <button
                  onClick={randomizeSeed}
                  className={cn('p-1 transition-colors', textColors.subtle, 'hover:text-gray-600')}
                  title="Randomize seed"
                  data-testid="generation-randomize-seed-btn"
                >
                  <RefreshCw className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </CollapsibleSection>
      </div>

      {/* Apply Button */}
      {onApply && (
        <div className="pt-3 mt-3 border-t border-gray-200">
          <button
            onClick={handleApply}
            disabled={isProcessing || !hasChanges}
            className={cn(
              'w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-all',
              'bg-gradient-to-r from-purple-500 to-pink-500 text-white',
              'hover:shadow-lg hover:shadow-purple-500/25',
              'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none'
            )}
            data-testid="generation-apply-btn"
          >
            <Sparkles className="w-4 h-4" />
            {isProcessing ? 'Applying...' : 'Apply Style'}
          </button>
        </div>
      )}
    </div>
  );
}
