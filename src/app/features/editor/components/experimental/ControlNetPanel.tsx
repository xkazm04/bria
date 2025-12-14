'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Beaker,
  Eye,
  Mountain,
  PersonStanding,
  Sparkles,
  Loader2,
  ChevronDown,
  ChevronUp,
  Info,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Slider } from '@/components/ui/Slider';
import type { FiboToolbarSettings } from '../FiboToolbar';

// ==================== Types ====================

export type ControlNetType = 'canny' | 'depth' | 'pose';

export interface ControlTypeConfig {
  id: ControlNetType;
  label: string;
  description: string;
  icon: React.ElementType;
  enabled: boolean;
  strength: number;
}

export interface ControlNetOptions {
  controls: ControlTypeConfig[];
  combineFibo: boolean;
  preserveStructure: boolean;
  prompt: string;
}

// ==================== Constants ====================

const DEFAULT_CONTROLS: ControlTypeConfig[] = [
  {
    id: 'canny',
    label: 'Canny Edge',
    description: 'Preserve edge structure and outlines',
    icon: Eye,
    enabled: true,
    strength: 0.7,
  },
  {
    id: 'depth',
    label: 'Depth Map',
    description: 'Maintain spatial depth relationships',
    icon: Mountain,
    enabled: false,
    strength: 0.5,
  },
  {
    id: 'pose',
    label: 'Pose',
    description: 'Keep human pose and positioning',
    icon: PersonStanding,
    enabled: false,
    strength: 0.8,
  },
];

// ==================== Component ====================

interface ControlNetPanelProps {
  sourceImageUrl: string | null;
  onGenerate: (options: ControlNetOptions) => Promise<void>;
  isProcessing: boolean;
  fiboSettings?: FiboToolbarSettings;
}

export function ControlNetPanel({
  sourceImageUrl,
  onGenerate,
  isProcessing,
  fiboSettings,
}: ControlNetPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [controls, setControls] = useState<ControlTypeConfig[]>(DEFAULT_CONTROLS);
  const [combineFibo, setCombineFibo] = useState(true);
  const [preserveStructure, setPreserveStructure] = useState(true);
  const [prompt, setPrompt] = useState('');

  const enabledControls = controls.filter((c) => c.enabled);
  const hasEnabledControls = enabledControls.length > 0;

  const handleToggleControl = useCallback((id: ControlNetType) => {
    setControls((prev) =>
      prev.map((control) =>
        control.id === id ? { ...control, enabled: !control.enabled } : control
      )
    );
  }, []);

  const handleStrengthChange = useCallback((id: ControlNetType, strength: number) => {
    setControls((prev) =>
      prev.map((control) =>
        control.id === id ? { ...control, strength } : control
      )
    );
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!sourceImageUrl || !hasEnabledControls) return;

    await onGenerate({
      controls,
      combineFibo,
      preserveStructure,
      prompt,
    });
  }, [sourceImageUrl, controls, combineFibo, preserveStructure, prompt, onGenerate, hasEnabledControls]);

  return (
    <div className="border border-dashed border-purple-200 rounded-xl bg-purple-50/50 overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-purple-100/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-purple-100">
            <Beaker className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-purple-900">MultiModal ControlNet</span>
              <span className="px-1.5 py-0.5 text-[10px] font-medium text-purple-600 bg-purple-100 rounded">
                🧪 Experimental
              </span>
            </div>
            <p className="text-xs text-purple-600/70">
              Combine spatial conditioning with FIBO
            </p>
          </div>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-purple-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-purple-400" />
        )}
      </button>

      {/* Expandable Content */}
      {isExpanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="px-4 pb-4 space-y-4"
        >
          {/* Info */}
          <div className="flex gap-2 p-2.5 bg-purple-100/50 rounded-lg">
            <Info className="w-4 h-4 text-purple-500 mt-0.5 shrink-0" />
            <p className="text-xs text-purple-700">
              Extract spatial conditions from your reference image and combine with FIBO's semantic control
              for precise generation.
            </p>
          </div>

          {/* No Image Warning */}
          {!sourceImageUrl && (
            <div className="flex gap-2 p-3 bg-orange-50 border border-orange-200 rounded-lg">
              <Zap className="w-4 h-4 text-orange-500 mt-0.5 shrink-0" />
              <p className="text-xs text-orange-700">
                Load an image into the canvas to use ControlNet features.
              </p>
            </div>
          )}

          {/* Control Types */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-purple-700">Control Types</label>
            {controls.map((control) => (
              <ControlTypeRow
                key={control.id}
                control={control}
                onToggle={() => handleToggleControl(control.id)}
                onStrengthChange={(strength) => handleStrengthChange(control.id, strength)}
                disabled={!sourceImageUrl || isProcessing}
              />
            ))}
          </div>

          {/* Options */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-purple-700">Options</label>
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={combineFibo}
                  onChange={(e) => setCombineFibo(e.target.checked)}
                  className="w-4 h-4 rounded border-purple-300 text-purple-600 focus:ring-purple-500"
                />
                <span className="text-xs text-purple-800">Apply current FIBO settings</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={preserveStructure}
                  onChange={(e) => setPreserveStructure(e.target.checked)}
                  className="w-4 h-4 rounded border-purple-300 text-purple-600 focus:ring-purple-500"
                />
                <span className="text-xs text-purple-800">Preserve spatial structure</span>
              </label>
            </div>
          </div>

          {/* Prompt */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-purple-700">Additional Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe what you want to generate..."
              className="w-full h-16 px-3 py-2 text-xs border border-purple-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 bg-white resize-none"
              disabled={!sourceImageUrl || isProcessing}
            />
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={!sourceImageUrl || isProcessing || !hasEnabledControls}
            className={cn(
              'w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition-all',
              !sourceImageUrl || !hasEnabledControls
                ? 'bg-purple-100 text-purple-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg hover:shadow-xl'
            )}
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate with ControlNet</span>
              </>
            )}
          </button>
        </motion.div>
      )}
    </div>
  );
}

// ==================== Control Type Row ====================

interface ControlTypeRowProps {
  control: ControlTypeConfig;
  onToggle: () => void;
  onStrengthChange: (strength: number) => void;
  disabled: boolean;
}

function ControlTypeRow({ control, onToggle, onStrengthChange, disabled }: ControlTypeRowProps) {
  const Icon = control.icon;

  return (
    <div
      className={cn(
        'p-3 rounded-lg border transition-all',
        control.enabled
          ? 'border-purple-300 bg-white'
          : 'border-purple-100 bg-purple-50/50'
      )}
    >
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={control.enabled}
            onChange={onToggle}
            disabled={disabled}
            className="w-4 h-4 rounded border-purple-300 text-purple-600 focus:ring-purple-500 disabled:opacity-50"
          />
          <Icon className={cn(
            'w-4 h-4',
            control.enabled ? 'text-purple-600' : 'text-purple-300'
          )} />
          <div>
            <span className={cn(
              'text-xs font-medium',
              control.enabled ? 'text-purple-900' : 'text-purple-400'
            )}>
              {control.label}
            </span>
            <p className={cn(
              'text-[10px]',
              control.enabled ? 'text-purple-600' : 'text-purple-300'
            )}>
              {control.description}
            </p>
          </div>
        </label>
      </div>

      {/* Strength Slider */}
      {control.enabled && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-3 pl-6"
        >
          <Slider
            value={control.strength}
            onChange={onStrengthChange}
            min={0}
            max={1}
            step={0.05}
            label="Strength"
            formatValue={(v) => v.toFixed(2)}
            variant="light"
            disabled={disabled}
          />
        </motion.div>
      )}
    </div>
  );
}

export default ControlNetPanel;







