'use client';

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  Info,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  borderColors,
  backgroundColors,
  textColors,
} from '@/lib/design/tokens';
import type {
  PipelineStep,
  OperationParams,
  ExpandParams,
  GenFillParams,
  BlurBgParams,
  ReplaceBgParams,
  FiboGenerateParams,
  FiboRefineParams,
  MoodTransformerParams,
  SceneDirectorParams,
  VariationsParams,
} from '../../lib/pipeline/types';
import { OPERATION_REGISTRY } from '../../lib/pipeline/registry';

// ==================== Types ====================

interface StepParamsEditorProps {
  step: PipelineStep;
  onParamsChange: (stepId: string, params: Partial<OperationParams>) => void;
  disabled?: boolean;
}

// ==================== Param Field Components ====================

interface NumberFieldProps {
  label: string;
  value: number | undefined;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
  disabled?: boolean;
}

function NumberField({
  label,
  value,
  onChange,
  min = 0,
  max = 1,
  step = 0.1,
  hint,
  disabled,
}: NumberFieldProps) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <label className={cn('text-xs font-medium', textColors.secondary)}>
          {label}
        </label>
        {hint && (
          <span className={cn('text-xs', textColors.muted)}>{hint}</span>
        )}
      </div>
      <input
        type="range"
        value={value ?? min}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        data-testid={`param-slider-${label.toLowerCase().replace(/\s+/g, '-')}`}
      />
      <div className="flex justify-between text-[10px] text-gray-400">
        <span>{min}</span>
        <span className="font-medium text-gray-600">{(value ?? min).toFixed(2)}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

interface TextFieldProps {
  label: string;
  value: string | undefined;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  hint?: string;
  disabled?: boolean;
  required?: boolean;
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  multiline,
  hint,
  disabled,
  required,
}: TextFieldProps) {
  const Component = multiline ? 'textarea' : 'input';
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <label className={cn('text-xs font-medium', textColors.secondary)}>
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
        {hint && (
          <span className={cn('text-xs', textColors.muted)}>{hint}</span>
        )}
      </div>
      <Component
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className={cn(
          'w-full px-3 py-2 text-sm border rounded-lg transition-colors',
          borderColors.primary,
          'focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          multiline && 'min-h-[80px] resize-y'
        )}
        data-testid={`param-text-${label.toLowerCase().replace(/\s+/g, '-')}`}
      />
    </div>
  );
}

interface SelectFieldProps {
  label: string;
  value: string | undefined;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  hint?: string;
  disabled?: boolean;
}

function SelectField({
  label,
  value,
  onChange,
  options,
  hint,
  disabled,
}: SelectFieldProps) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <label className={cn('text-xs font-medium', textColors.secondary)}>
          {label}
        </label>
        {hint && (
          <span className={cn('text-xs', textColors.muted)}>{hint}</span>
        )}
      </div>
      <select
        value={value ?? options[0]?.value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={cn(
          'w-full px-3 py-2 text-sm border rounded-lg transition-colors',
          borderColors.primary,
          'focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400',
          'disabled:opacity-50 disabled:cursor-not-allowed'
        )}
        data-testid={`param-select-${label.toLowerCase().replace(/\s+/g, '-')}`}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

// ==================== Operation-Specific Editors ====================

interface ExpandParamsEditorProps {
  params: ExpandParams;
  onChange: (params: Partial<ExpandParams>) => void;
  disabled?: boolean;
}

function ExpandParamsEditor({ params, onChange, disabled }: ExpandParamsEditorProps) {
  return (
    <div className="space-y-3">
      <NumberField
        label="Expand Up"
        value={params.expandUp}
        onChange={(v) => onChange({ expandUp: v })}
        min={0}
        max={0.5}
        step={0.05}
        hint="ratio"
        disabled={disabled}
      />
      <NumberField
        label="Expand Down"
        value={params.expandDown}
        onChange={(v) => onChange({ expandDown: v })}
        min={0}
        max={0.5}
        step={0.05}
        hint="ratio"
        disabled={disabled}
      />
      <NumberField
        label="Expand Left"
        value={params.expandLeft}
        onChange={(v) => onChange({ expandLeft: v })}
        min={0}
        max={0.5}
        step={0.05}
        hint="ratio"
        disabled={disabled}
      />
      <NumberField
        label="Expand Right"
        value={params.expandRight}
        onChange={(v) => onChange({ expandRight: v })}
        min={0}
        max={0.5}
        step={0.05}
        hint="ratio"
        disabled={disabled}
      />
    </div>
  );
}

interface BlurBgParamsEditorProps {
  params: BlurBgParams;
  onChange: (params: Partial<BlurBgParams>) => void;
  disabled?: boolean;
}

function BlurBgParamsEditor({ params, onChange, disabled }: BlurBgParamsEditorProps) {
  return (
    <SelectField
      label="Blur Level"
      value={params.blurLevel}
      onChange={(v) => onChange({ blurLevel: v as 'low' | 'medium' | 'high' })}
      options={[
        { value: 'low', label: 'Low' },
        { value: 'medium', label: 'Medium' },
        { value: 'high', label: 'High' },
      ]}
      disabled={disabled}
    />
  );
}

interface GenFillParamsEditorProps {
  params: GenFillParams;
  onChange: (params: Partial<GenFillParams>) => void;
  disabled?: boolean;
}

function GenFillParamsEditor({ params, onChange, disabled }: GenFillParamsEditorProps) {
  return (
    <div className="space-y-3">
      <TextField
        label="Fill Prompt"
        value={params.prompt}
        onChange={(v) => onChange({ prompt: v })}
        placeholder="Describe what to generate..."
        multiline
        required
        disabled={disabled}
      />
      <div className={cn('p-2 rounded-lg flex items-start gap-2', backgroundColors.subtle)}>
        <Info className={cn('w-4 h-4 mt-0.5 flex-shrink-0', textColors.muted)} />
        <span className={cn('text-xs', textColors.muted)}>
          Mask will be drawn during execution. The area you paint will be filled with AI-generated content.
        </span>
      </div>
    </div>
  );
}

interface ReplaceBgParamsEditorProps {
  params: ReplaceBgParams;
  onChange: (params: Partial<ReplaceBgParams>) => void;
  disabled?: boolean;
}

function ReplaceBgParamsEditor({ params, onChange, disabled }: ReplaceBgParamsEditorProps) {
  return (
    <div className="space-y-3">
      <TextField
        label="Background Prompt"
        value={params.prompt}
        onChange={(v) => onChange({ prompt: v })}
        placeholder="Describe the new background..."
        multiline
        required
        disabled={disabled}
      />
      <TextField
        label="Negative Prompt"
        value={params.negativePrompt}
        onChange={(v) => onChange({ negativePrompt: v })}
        placeholder="What to avoid..."
        multiline
        disabled={disabled}
      />
    </div>
  );
}

interface FiboGenerateParamsEditorProps {
  params: FiboGenerateParams;
  onChange: (params: Partial<FiboGenerateParams>) => void;
  disabled?: boolean;
}

function FiboGenerateParamsEditor({ params, onChange, disabled }: FiboGenerateParamsEditorProps) {
  return (
    <div className="space-y-3">
      <TextField
        label="Prompt"
        value={params.prompt}
        onChange={(v) => onChange({ prompt: v })}
        placeholder="Describe the image to generate..."
        multiline
        required
        disabled={disabled}
      />
      <SelectField
        label="Aspect Ratio"
        value={params.aspectRatio}
        onChange={(v) => onChange({ aspectRatio: v as FiboGenerateParams['aspectRatio'] })}
        options={[
          { value: '1:1', label: 'Square (1:1)' },
          { value: '16:9', label: 'Landscape (16:9)' },
          { value: '9:16', label: 'Portrait (9:16)' },
          { value: '4:3', label: 'Classic (4:3)' },
          { value: '3:4', label: 'Portrait Classic (3:4)' },
        ]}
        disabled={disabled}
      />
      <NumberField
        label="Steps"
        value={params.steps}
        onChange={(v) => onChange({ steps: Math.round(v) })}
        min={10}
        max={50}
        step={1}
        disabled={disabled}
      />
      <NumberField
        label="Guidance Scale"
        value={params.guidanceScale}
        onChange={(v) => onChange({ guidanceScale: v })}
        min={1}
        max={15}
        step={0.5}
        disabled={disabled}
      />
      <TextField
        label="Negative Prompt"
        value={params.negativePrompt}
        onChange={(v) => onChange({ negativePrompt: v })}
        placeholder="What to avoid..."
        multiline
        disabled={disabled}
      />
    </div>
  );
}

interface FiboRefineParamsEditorProps {
  params: FiboRefineParams;
  onChange: (params: Partial<FiboRefineParams>) => void;
  disabled?: boolean;
}

function FiboRefineParamsEditor({ params, onChange, disabled }: FiboRefineParamsEditorProps) {
  return (
    <div className="space-y-3">
      <TextField
        label="Refinement Instruction"
        value={params.instruction}
        onChange={(v) => onChange({ instruction: v })}
        placeholder="Describe how to modify the image..."
        multiline
        required
        disabled={disabled}
      />
      <NumberField
        label="Guidance Scale"
        value={params.guidanceScale}
        onChange={(v) => onChange({ guidanceScale: v })}
        min={1}
        max={15}
        step={0.5}
        disabled={disabled}
      />
    </div>
  );
}

interface MoodTransformerParamsEditorProps {
  params: MoodTransformerParams;
  onChange: (params: Partial<MoodTransformerParams>) => void;
  disabled?: boolean;
}

function MoodTransformerParamsEditor({ params, onChange, disabled }: MoodTransformerParamsEditorProps) {
  return (
    <div className="space-y-3">
      <SelectField
        label="Target Mood"
        value={params.targetMood}
        onChange={(v) => onChange({ targetMood: v })}
        options={[
          { value: 'warm', label: 'Warm & Cozy' },
          { value: 'cool', label: 'Cool & Calm' },
          { value: 'dramatic', label: 'Dramatic' },
          { value: 'romantic', label: 'Romantic' },
          { value: 'energetic', label: 'Energetic' },
          { value: 'mysterious', label: 'Mysterious' },
          { value: 'peaceful', label: 'Peaceful' },
          { value: 'nostalgic', label: 'Nostalgic' },
          { value: 'futuristic', label: 'Futuristic' },
        ]}
        disabled={disabled}
      />
    </div>
  );
}

interface SceneDirectorParamsEditorProps {
  params: SceneDirectorParams;
  onChange: (params: Partial<SceneDirectorParams>) => void;
  disabled?: boolean;
}

function SceneDirectorParamsEditor({ params, onChange, disabled }: SceneDirectorParamsEditorProps) {
  return (
    <div className="space-y-3">
      <TextField
        label="Scene Description"
        value={params.description}
        onChange={(v) => onChange({ description: v })}
        placeholder="Describe the cinematic scene..."
        multiline
        required
        disabled={disabled}
      />
      <TextField
        label="Visual Style"
        value={params.style}
        onChange={(v) => onChange({ style: v })}
        placeholder="e.g., noir, sci-fi, fantasy..."
        disabled={disabled}
      />
    </div>
  );
}

interface VariationsParamsEditorProps {
  params: VariationsParams;
  onChange: (params: Partial<VariationsParams>) => void;
  disabled?: boolean;
}

function VariationsParamsEditor({ params, onChange, disabled }: VariationsParamsEditorProps) {
  return (
    <div className="space-y-3">
      <SelectField
        label="Variation Category"
        value={params.category}
        onChange={(v) => onChange({ category: v as VariationsParams['category'] })}
        options={[
          { value: 'smart', label: 'Smart (Auto-detect)' },
          { value: 'time', label: 'Time of Day' },
          { value: 'weather', label: 'Weather' },
          { value: 'seasons', label: 'Seasons' },
          { value: 'styles', label: 'Art Styles' },
        ]}
        disabled={disabled}
      />
      <NumberField
        label="Count"
        value={params.count}
        onChange={(v) => onChange({ count: Math.round(v) })}
        min={1}
        max={6}
        step={1}
        hint="1-6"
        disabled={disabled}
      />
    </div>
  );
}

// ==================== Main Component ====================

export function StepParamsEditor({
  step,
  onParamsChange,
  disabled = false,
}: StepParamsEditorProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const metadata = OPERATION_REGISTRY[step.params.type];

  // Check if this operation type has configurable params
  const hasParams = useMemo(() => {
    const type = step.params.type;
    return [
      'expand',
      'blur-bg',
      'gen-fill',
      'replace-bg',
      'fibo-generate',
      'fibo-refine',
      'mood-transformer',
      'scene-director',
      'variations',
    ].includes(type);
  }, [step.params.type]);

  const handleChange = useCallback(
    (params: Partial<OperationParams>) => {
      onParamsChange(step.id, params);
    },
    [step.id, onParamsChange]
  );

  if (!hasParams) {
    return null;
  }

  const renderEditor = () => {
    switch (step.params.type) {
      case 'expand':
        return (
          <ExpandParamsEditor
            params={step.params as ExpandParams}
            onChange={handleChange}
            disabled={disabled}
          />
        );
      case 'blur-bg':
        return (
          <BlurBgParamsEditor
            params={step.params as BlurBgParams}
            onChange={handleChange}
            disabled={disabled}
          />
        );
      case 'gen-fill':
        return (
          <GenFillParamsEditor
            params={step.params as GenFillParams}
            onChange={handleChange}
            disabled={disabled}
          />
        );
      case 'replace-bg':
        return (
          <ReplaceBgParamsEditor
            params={step.params as ReplaceBgParams}
            onChange={handleChange}
            disabled={disabled}
          />
        );
      case 'fibo-generate':
        return (
          <FiboGenerateParamsEditor
            params={step.params as FiboGenerateParams}
            onChange={handleChange}
            disabled={disabled}
          />
        );
      case 'fibo-refine':
        return (
          <FiboRefineParamsEditor
            params={step.params as FiboRefineParams}
            onChange={handleChange}
            disabled={disabled}
          />
        );
      case 'mood-transformer':
        return (
          <MoodTransformerParamsEditor
            params={step.params as MoodTransformerParams}
            onChange={handleChange}
            disabled={disabled}
          />
        );
      case 'scene-director':
        return (
          <SceneDirectorParamsEditor
            params={step.params as SceneDirectorParams}
            onChange={handleChange}
            disabled={disabled}
          />
        );
      case 'variations':
        return (
          <VariationsParamsEditor
            params={step.params as VariationsParams}
            onChange={handleChange}
            disabled={disabled}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="mt-2">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={cn(
          'flex items-center gap-1 px-2 py-1 text-xs rounded transition-colors',
          'hover:bg-gray-100',
          textColors.muted
        )}
        disabled={disabled}
        data-testid={`step-params-toggle-${step.id}`}
      >
        {isExpanded ? (
          <ChevronDown className="w-3 h-3" />
        ) : (
          <ChevronRight className="w-3 h-3" />
        )}
        Configure parameters
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div
              className={cn(
                'mt-2 p-3 rounded-lg border',
                borderColors.tertiary,
                backgroundColors.subtle
              )}
              data-testid={`step-params-editor-${step.id}`}
            >
              {renderEditor()}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default StepParamsEditor;
