'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Image as ImageIcon,
  Camera,
  Sliders,
  Lightbulb,
  SunDim,
  Zap,
  Play,
  Wand2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { CollapsibleSection } from './CollapsibleSection';
import { Slider } from '@/components/ui/Slider';
import { ChipGroup } from '@/components/ui/ChipGroup';
import {
  type CameraUISettings,
  DEFAULT_CAMERA_SETTINGS,
  CAMERA_ANGLE_OPTIONS,
  LIGHTING_OPTIONS,
  DEPTH_OF_FIELD_OPTIONS,
} from '../lib/cameraSettings';

const AI_PROMPT_SUGGESTIONS = [
  'A serene mountain landscape at golden hour',
  'Portrait with soft studio lighting',
  'Abstract geometric patterns with gradients',
  'Cozy interior with warm natural light',
  'Futuristic cityscape at night with neon lights',
  'Macro photograph of a water droplet on a leaf',
];

interface AIAssistantTabProps {
  onGenerate: (prompt: string, settings: CameraUISettings) => void;
  onApply?: () => void;
  isProcessing?: boolean;
  hasChanges?: boolean;
}

export function AIAssistantTab({ onGenerate, onApply, isProcessing, hasChanges }: AIAssistantTabProps) {
  const [prompt, setPrompt] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [settings, setSettings] = useState<CameraUISettings>(DEFAULT_CAMERA_SETTINGS);
  const [isGenerated, setIsGenerated] = useState(false);

  const updateSettings = useCallback(<K extends keyof CameraUISettings>(
    key: K,
    value: CameraUISettings[K]
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleGenerate = useCallback(() => {
    if (prompt.trim()) {
      onGenerate(prompt, settings);
      setIsGenerated(true);
    }
  }, [prompt, settings, onGenerate]);

  const handleApply = useCallback(() => {
    onApply?.();
  }, [onApply]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 space-y-4 overflow-y-auto">
      {/* Prompt Input */}
      <div className="relative">
        <div className="bg-gray-50 rounded-xl border border-gray-200 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-400/20 transition-all">
          <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-100">
            <Sparkles className="w-4 h-4 text-blue-500" />
            <span className="text-xs font-medium text-gray-500">AI Prompt</span>
            <div className="flex-1" />
            <button
              onClick={() => setShowSuggestions(!showSuggestions)}
              className="text-xs text-blue-500 hover:text-blue-600 flex items-center gap-1"
            >
              <Lightbulb className="w-3 h-3" />
              Ideas
            </button>
          </div>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your image..."
            rows={3}
            className="w-full px-3 py-2 text-sm text-gray-800 placeholder-gray-400 bg-transparent outline-none resize-none"
          />
          <div className="flex items-center justify-between px-3 py-2 border-t border-gray-100">
            <div className="flex items-center gap-1">
              <button className="p-1.5 rounded text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                <ImageIcon className="w-4 h-4" />
              </button>
              <button className="p-1.5 rounded text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                <Sliders className="w-4 h-4" />
              </button>
            </div>
            <button
              onClick={handleGenerate}
              disabled={!prompt.trim() || isProcessing}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500 text-white text-xs font-medium rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Zap className="w-3 h-3" />
              {isProcessing ? 'Generating...' : 'Generate'}
            </button>
          </div>
        </div>

        {/* Suggestions Dropdown */}
        <AnimatePresence>
          {showSuggestions && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="absolute top-full left-0 right-0 mt-2 p-2 bg-white rounded-lg shadow-lg border border-gray-200 z-10"
            >
              <div className="text-xs font-medium text-gray-500 mb-2 px-1">Quick ideas</div>
              {AI_PROMPT_SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setPrompt(s);
                    setShowSuggestions(false);
                  }}
                  className="w-full text-left px-2 py-1.5 text-xs text-gray-700 hover:bg-blue-50 hover:text-blue-700 rounded transition-colors"
                >
                  {s}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Camera Settings */}
      <CollapsibleSection title="Camera Settings" icon={Camera} defaultOpen>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-gray-500 mb-1.5 block">Angle</label>
            <ChipGroup
              options={CAMERA_ANGLE_OPTIONS.slice(0, 3).map((opt) => ({
                value: opt.value,
                label: opt.label,
              }))}
              value={settings.cameraAngle}
              onChange={(value) => updateSettings('cameraAngle', value as CameraUISettings['cameraAngle'])}
              variant="light"
              size="sm"
            />
          </div>
          <Slider
            value={settings.focalLength}
            onChange={(value) => updateSettings('focalLength', value)}
            min={14}
            max={200}
            label="Focal Length"
            formatValue={(v) => `${v}mm`}
            variant="light"
          />
          <div>
            <label className="text-xs text-gray-500 mb-1.5 block">Depth of Field</label>
            <ChipGroup
              options={DEPTH_OF_FIELD_OPTIONS.map((opt) => ({
                value: opt.value,
                label: opt.label,
              }))}
              value={settings.depthOfField}
              onChange={(value) => updateSettings('depthOfField', value as CameraUISettings['depthOfField'])}
              variant="light"
              size="sm"
            />
          </div>
        </div>
      </CollapsibleSection>

      {/* Lighting */}
      <CollapsibleSection title="Lighting" icon={SunDim}>
        <ChipGroup
          options={LIGHTING_OPTIONS.slice(0, 4).map((opt) => ({
            value: opt.value,
            label: opt.label,
          }))}
          value={settings.lightingCondition}
          onChange={(value) => updateSettings('lightingCondition', value as CameraUISettings['lightingCondition'])}
          variant="light"
          size="sm"
        />
      </CollapsibleSection>
      </div>

      {/* Apply Button */}
      {onApply && (
        <div className="pt-3 mt-3 border-t border-gray-200">
          <button
            onClick={handleApply}
            disabled={isProcessing || (!isGenerated && !hasChanges)}
            className={cn(
              'w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-all',
              'bg-gradient-to-r from-blue-500 to-cyan-500 text-white',
              'hover:shadow-lg hover:shadow-blue-500/25',
              'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none'
            )}
            data-testid="ai-assistant-apply-btn"
          >
            <Wand2 className="w-4 h-4" />
            {isProcessing ? 'Applying...' : 'Apply to Canvas'}
          </button>
        </div>
      )}
    </div>
  );
}
