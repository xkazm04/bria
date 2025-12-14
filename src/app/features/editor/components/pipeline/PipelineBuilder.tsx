'use client';

import { useState, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import {
  X,
  Plus,
  Play,
  Pause,
  RotateCcw,
  Trash2,
  GripVertical,
  ChevronDown,
  ChevronRight,
  Eye,
  Save,
  Bookmark,
  Check,
  AlertCircle,
  Loader2,
  Sparkles,
  Wand2,
  Download,
  Upload,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  borderColors,
  backgroundColors,
  textColors,
  semanticColors,
  featureGradients,
  shadows,
} from '@/lib/design/tokens';
import type { FIBOStructuredPrompt } from '@/lib/types';
import { useArtifactStore } from '@/lib/artifact';
import type {
  Pipeline,
  PipelineStep,
  PipelineOperationType,
  StepStatus,
  PipelineExecutionStatus,
} from '../../lib/pipeline/types';
import {
  OPERATION_REGISTRY,
  OPERATION_CATEGORIES,
  getOperationsByCategory,
} from '../../lib/pipeline/registry';
import { BUILT_IN_PRESETS, PRESET_CATEGORIES } from '../../lib/pipeline/presets';
import {
  createStep,
  removeStep,
  toggleStep,
  reorderSteps,
  createPipelineFromPreset,
  updateStepParams,
} from '../../lib/pipeline/factory';
import { StepParamsEditor } from './StepParamsEditor';
import type { OperationParams } from '../../lib/pipeline/types';

// ==================== Types ====================

interface PipelineBuilderProps {
  isOpen: boolean;
  onClose: () => void;
  pipeline: Pipeline;
  onPipelineChange: (pipeline: Pipeline) => void;
  onExecute: (input?: { imageUrl: string; structuredPrompt?: FIBOStructuredPrompt }) => void;
  onPause: () => void;
  onReset: () => void;
  onSavePreset?: (name: string) => void;
  onExportJson?: () => string;
  onImportJson?: (json: string) => void;
  savedPipelines?: Array<{ id: string; name: string; updatedAt: number }>;
  onSaveToLibrary?: (name?: string) => void;
  onLoadFromLibrary?: (id: string) => void;
  onDeleteFromLibrary?: (id: string) => void;
  executionStatus: PipelineExecutionStatus;
  currentImageUrl: string | null;
}

// ==================== Step Status Indicator ====================

function StepStatusIndicator({ status }: { status: StepStatus }) {
  switch (status) {
    case 'pending':
      return <div className="w-2 h-2 rounded-full bg-gray-300" data-testid="step-status-pending" />;
    case 'running':
      return (
        <Loader2
          className="w-4 h-4 text-blue-500 animate-spin"
          data-testid="step-status-running"
        />
      );
    case 'completed':
      return (
        <div
          className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center"
          data-testid="step-status-completed"
        >
          <Check className="w-3 h-3 text-white" />
        </div>
      );
    case 'failed':
      return (
        <div
          className="w-4 h-4 rounded-full bg-red-500 flex items-center justify-center"
          data-testid="step-status-failed"
        >
          <AlertCircle className="w-3 h-3 text-white" />
        </div>
      );
    case 'skipped':
      return <div className="w-2 h-2 rounded-full bg-gray-400" data-testid="step-status-skipped" />;
  }
}

// ==================== Pipeline Step Item ====================

interface StepItemProps {
  step: PipelineStep;
  index: number;
  onToggle: () => void;
  onRemove: () => void;
  onPreview: () => void;
  onParamsChange: (stepId: string, params: Partial<OperationParams>) => void;
  isRunning: boolean;
}

function StepItem({
  step,
  index,
  onToggle,
  onRemove,
  onPreview,
  onParamsChange,
  isRunning,
}: StepItemProps) {
  const metadata = OPERATION_REGISTRY[step.params.type];

  return (
    <Reorder.Item
      value={step}
      id={step.id}
      className={cn(
        'rounded-lg border transition-all',
        step.enabled
          ? cn(borderColors.primary, backgroundColors.surface)
          : cn(borderColors.tertiary, 'bg-gray-50/50'),
        !step.enabled && 'opacity-60'
      )}
      data-testid={`pipeline-step-${index}`}
    >
      <div className="flex items-center gap-3 p-3">
        {/* Drag Handle */}
        <div className="cursor-grab active:cursor-grabbing" data-testid={`step-drag-handle-${index}`}>
          <GripVertical className={cn('w-4 h-4', textColors.subtle)} />
        </div>

        {/* Step Number */}
        <div
          className={cn(
            'w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium',
            step.enabled
              ? 'bg-blue-100 text-blue-600'
              : 'bg-gray-100 text-gray-400'
          )}
        >
          {index + 1}
        </div>

        {/* Status */}
        <StepStatusIndicator status={step.status} />

        {/* Step Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                'text-sm font-medium truncate',
                step.enabled ? textColors.primary : textColors.muted
              )}
            >
              {step.name}
            </span>
            {step.duration && (
              <span className={cn('text-xs', textColors.subtle)}>
                {(step.duration / 1000).toFixed(1)}s
              </span>
            )}
          </div>
          <span className={cn('text-xs', textColors.muted)}>
            {metadata?.description || step.params.type}
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          {step.resultUrl && (
            <button
              onClick={onPreview}
              className={cn(
                'p-1.5 rounded-lg transition-colors',
                'hover:bg-gray-100',
                textColors.subtle,
                'hover:text-gray-700'
              )}
              title="Preview result"
              data-testid={`step-preview-btn-${index}`}
            >
              <Eye className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onToggle}
            disabled={isRunning}
            className={cn(
              'p-1.5 rounded-lg transition-colors',
              step.enabled
                ? 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                : 'bg-gray-100 text-gray-400 hover:bg-gray-200',
              isRunning && 'opacity-50 cursor-not-allowed'
            )}
            title={step.enabled ? 'Disable step' : 'Enable step'}
            data-testid={`step-toggle-btn-${index}`}
          >
            {step.enabled ? (
              <Check className="w-4 h-4" />
            ) : (
              <X className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={onRemove}
            disabled={isRunning}
            className={cn(
              'p-1.5 rounded-lg transition-colors',
              'hover:bg-red-100 hover:text-red-600',
              textColors.subtle,
              isRunning && 'opacity-50 cursor-not-allowed'
            )}
            title="Remove step"
            data-testid={`step-remove-btn-${index}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Step Parameters Editor */}
      <div className="px-3 pb-3">
        <StepParamsEditor
          step={step}
          onParamsChange={onParamsChange}
          disabled={isRunning}
        />
      </div>
    </Reorder.Item>
  );
}

// ==================== Operation Picker ====================

interface OperationPickerProps {
  onSelect: (type: PipelineOperationType) => void;
  onClose: () => void;
}

function OperationPicker({ onSelect, onClose }: OperationPickerProps) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>('basic');

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={cn(
        'absolute left-0 right-0 top-full mt-2 rounded-xl border z-20',
        backgroundColors.surface,
        borderColors.primary,
        shadows.dropdown
      )}
      data-testid="operation-picker"
    >
      <div className="p-2 max-h-64 overflow-y-auto">
        {OPERATION_CATEGORIES.map((category) => {
          const operations = getOperationsByCategory(category.id);
          const isExpanded = expandedCategory === category.id;

          return (
            <div key={category.id} className="mb-1">
              <button
                onClick={() =>
                  setExpandedCategory(isExpanded ? null : category.id)
                }
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-colors',
                  'hover:bg-gray-50',
                  textColors.secondary
                )}
                data-testid={`category-${category.id}`}
              >
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
                <span className="text-sm font-medium">{category.name}</span>
                <span className={cn('text-xs ml-auto', textColors.muted)}>
                  {operations.length}
                </span>
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pl-6 space-y-1 py-1">
                      {operations.map((op) => (
                        <button
                          key={op.type}
                          onClick={() => {
                            onSelect(op.type);
                            onClose();
                          }}
                          className={cn(
                            'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-colors',
                            'hover:bg-blue-50 hover:text-blue-600'
                          )}
                          data-testid={`operation-${op.type}`}
                        >
                          <Sparkles className="w-4 h-4" />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium truncate">
                              {op.name}
                            </div>
                            <div className={cn('text-xs truncate', textColors.muted)}>
                              {op.description}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

// ==================== Preset Picker ====================

interface PresetPickerProps {
  onSelect: (presetId: string) => void;
  onClose: () => void;
}

function PresetPicker({ onSelect, onClose }: PresetPickerProps) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(
    PRESET_CATEGORIES[0]?.id || null
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={cn(
        'absolute left-0 right-0 top-full mt-2 rounded-xl border z-20',
        backgroundColors.surface,
        borderColors.primary,
        shadows.dropdown
      )}
      data-testid="preset-picker"
    >
      <div className="p-2 max-h-80 overflow-y-auto">
        {PRESET_CATEGORIES.map((category) => {
          const presets = BUILT_IN_PRESETS.filter(
            (p) => p.category === category.id
          );
          if (presets.length === 0) return null;
          const isExpanded = expandedCategory === category.id;

          return (
            <div key={category.id} className="mb-1">
              <button
                onClick={() =>
                  setExpandedCategory(isExpanded ? null : category.id)
                }
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-colors',
                  'hover:bg-gray-50',
                  textColors.secondary
                )}
                data-testid={`preset-category-${category.id}`}
              >
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
                <span className="text-sm font-medium">{category.name}</span>
                <span className={cn('text-xs ml-auto', textColors.muted)}>
                  {presets.length}
                </span>
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pl-6 space-y-1 py-1">
                      {presets.map((preset) => (
                        <button
                          key={preset.id}
                          onClick={() => {
                            onSelect(preset.id);
                            onClose();
                          }}
                          className={cn(
                            'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-colors',
                            'hover:bg-violet-50 hover:text-violet-600'
                          )}
                          data-testid={`preset-${preset.id}`}
                        >
                          <Bookmark className="w-4 h-4" />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium truncate">
                              {preset.name}
                            </div>
                            <div className={cn('text-xs truncate', textColors.muted)}>
                              {preset.template.steps.length} steps
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

// ==================== Main Component ====================

export function PipelineBuilder({
  isOpen,
  onClose,
  pipeline,
  onPipelineChange,
  onExecute,
  onPause,
  onReset,
  onSavePreset,
  onExportJson,
  onImportJson,
  savedPipelines = [],
  onSaveToLibrary,
  onLoadFromLibrary,
  onDeleteFromLibrary,
  executionStatus,
  currentImageUrl,
}: PipelineBuilderProps) {
  const [showOperationPicker, setShowOperationPicker] = useState(false);
  const [showPresetPicker, setShowPresetPicker] = useState(false);
  const [previewStepId, setPreviewStepId] = useState<string | null>(null);
  const [inputMode, setInputMode] = useState<'canvas' | 'artifact'>('canvas');
  const [selectedArtifactId, setSelectedArtifactId] = useState<string>('');
  const [showLibrary, setShowLibrary] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const { artifacts } = useArtifactStore();

  const isRunning = executionStatus === 'running';
  const isPaused = executionStatus === 'paused';
  const enabledStepsCount = pipeline.steps.filter((s) => s.enabled).length;

  const selectableArtifacts = useMemo(
    () => artifacts.filter((a) => !!a.imageUrl),
    [artifacts]
  );

  const selectedArtifact = useMemo(
    () => selectableArtifacts.find((a) => a.id === selectedArtifactId) || null,
    [selectableArtifacts, selectedArtifactId]
  );

  const effectiveInput = useMemo(() => {
    if (inputMode === 'artifact') return selectedArtifact?.imageUrl || null;
    return currentImageUrl;
  }, [inputMode, selectedArtifact, currentImageUrl]);

  const effectiveStructuredPrompt = useMemo(() => {
    if (inputMode === 'artifact') return selectedArtifact?.structuredPrompt || undefined;
    return undefined;
  }, [inputMode, selectedArtifact]);

  const handleExport = useCallback(() => {
    if (!onExportJson) return;
    const json = onExportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pipeline.name || 'pipeline'}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, [onExportJson, pipeline.name]);

  const handleImportFile = useCallback(async (file: File) => {
    if (!onImportJson) return;
    const text = await file.text();
    onImportJson(text);
  }, [onImportJson]);

  // Handle adding a new operation
  const handleAddOperation = useCallback(
    (type: PipelineOperationType) => {
      const step = createStep({
        type,
        params: {},
      } as Parameters<typeof createStep>[0]);
      onPipelineChange({
        ...pipeline,
        steps: [...pipeline.steps, step],
        updatedAt: Date.now(),
      });
    },
    [pipeline, onPipelineChange]
  );

  // Handle loading a preset
  const handleLoadPreset = useCallback(
    (presetId: string) => {
      const preset = BUILT_IN_PRESETS.find((p) => p.id === presetId);
      if (preset) {
        const newPipeline = createPipelineFromPreset(preset);
        onPipelineChange(newPipeline);
      }
    },
    [onPipelineChange]
  );

  // Handle step removal
  const handleRemoveStep = useCallback(
    (stepId: string) => {
      onPipelineChange(removeStep(pipeline, stepId));
    },
    [pipeline, onPipelineChange]
  );

  // Handle step toggle
  const handleToggleStep = useCallback(
    (stepId: string) => {
      onPipelineChange(toggleStep(pipeline, stepId));
    },
    [pipeline, onPipelineChange]
  );

  // Handle reorder
  const handleReorder = useCallback(
    (reorderedSteps: PipelineStep[]) => {
      onPipelineChange({
        ...pipeline,
        steps: reorderedSteps,
        updatedAt: Date.now(),
      });
    },
    [pipeline, onPipelineChange]
  );

  // Handle preview
  const handlePreview = useCallback((stepId: string) => {
    setPreviewStepId(stepId);
  }, []);

  // Handle step params change
  const handleStepParamsChange = useCallback(
    (stepId: string, params: Partial<OperationParams>) => {
      onPipelineChange(updateStepParams(pipeline, stepId, params as Parameters<typeof updateStepParams>[2]));
    },
    [pipeline, onPipelineChange]
  );

  // Compute execution progress
  const progress = useMemo(() => {
    if (enabledStepsCount === 0) return 0;
    const completed = pipeline.steps.filter(
      (s) => s.enabled && (s.status === 'completed' || s.status === 'failed')
    ).length;
    return (completed / enabledStepsCount) * 100;
  }, [pipeline.steps, enabledStepsCount]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
            data-testid="pipeline-builder-backdrop"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '-100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '-100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={cn(
              'fixed left-0 top-0 bottom-0 z-50 w-96 flex flex-col',
              backgroundColors.surface,
              shadows.modal
            )}
            data-testid="pipeline-builder-panel"
          >
            {/* Header */}
            <div
              className={cn(
                'flex items-center justify-between px-4 py-3 border-b',
                'bg-gradient-to-r',
                featureGradients.primary,
                textColors.inverted
              )}
            >
              <div className="flex items-center gap-2">
                <Wand2 className="w-5 h-5" />
                <div>
                  <h2 className="font-semibold text-sm">Pipeline Builder</h2>
                  <p className="text-xs opacity-80">
                    {enabledStepsCount} step{enabledStepsCount !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                data-testid="pipeline-builder-close-btn"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Progress Bar */}
            {isRunning && (
              <div className="h-1 bg-gray-100">
                <motion.div
                  className="h-full bg-blue-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            )}

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {/* Input Source */}
              <div className="mb-4 space-y-2" data-testid="pipeline-input-source">
                <div className="flex items-center justify-between">
                  <span className={cn('text-xs font-medium', textColors.muted)}>Input</span>
                  <button
                    type="button"
                    onClick={() => setShowLibrary((v) => !v)}
                    className={cn('text-xs', textColors.subtle, 'hover:text-gray-700')}
                    data-testid="pipeline-library-toggle"
                  >
                    Library
                  </button>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setInputMode('canvas')}
                    className={cn(
                      'flex-1 px-3 py-2 rounded-lg border text-sm transition-colors',
                      inputMode === 'canvas'
                        ? 'bg-blue-50 border-blue-200 text-blue-700'
                        : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                    )}
                    data-testid="pipeline-input-canvas"
                  >
                    Current canvas
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode('artifact')}
                    className={cn(
                      'flex-1 px-3 py-2 rounded-lg border text-sm transition-colors',
                      inputMode === 'artifact'
                        ? 'bg-blue-50 border-blue-200 text-blue-700'
                        : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                    )}
                    data-testid="pipeline-input-artifact"
                  >
                    Artifact
                  </button>
                </div>

                {inputMode === 'artifact' && (
                  <select
                    value={selectedArtifactId}
                    onChange={(e) => setSelectedArtifactId(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white"
                    data-testid="pipeline-artifact-select"
                  >
                    <option value="">Select an artifact…</option>
                    {selectableArtifacts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.label || a.source.operationLabel} • {new Date(a.createdAt).toLocaleString()}
                      </option>
                    ))}
                  </select>
                )}

                {showLibrary && (
                  <div className="rounded-lg border border-gray-200 bg-white p-2" data-testid="pipeline-library">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-gray-600">Saved pipelines</span>
                      {onSaveToLibrary && (
                        <button
                          type="button"
                          onClick={() => {
                            const name = prompt('Save pipeline name:', pipeline.name);
                            onSaveToLibrary(name || undefined);
                          }}
                          className={cn('text-xs', semanticColors.active.text, 'hover:text-blue-600')}
                          data-testid="pipeline-library-save-btn"
                        >
                          Save current
                        </button>
                      )}
                    </div>
                    {savedPipelines.length === 0 ? (
                      <div className="text-xs text-gray-500">No saved pipelines yet.</div>
                    ) : (
                      <div className="space-y-1 max-h-40 overflow-auto pr-1">
                        {savedPipelines.map((p) => (
                          <div key={p.id} className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onLoadFromLibrary?.(p.id)}
                              className="flex-1 text-left px-2 py-1.5 rounded hover:bg-gray-50 text-xs text-gray-700"
                              data-testid={`pipeline-library-load-${p.id}`}
                            >
                              {p.name}
                              <span className="text-[10px] text-gray-400 ml-2">
                                {new Date(p.updatedAt).toLocaleDateString()}
                              </span>
                            </button>
                            {onDeleteFromLibrary && (
                              <button
                                type="button"
                                onClick={() => onDeleteFromLibrary(p.id)}
                                className="px-2 py-1.5 rounded hover:bg-red-50 text-xs text-red-600"
                                title="Delete"
                                data-testid={`pipeline-library-delete-${p.id}`}
                              >
                                ×
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleExport}
                        disabled={!onExportJson}
                        className={cn(
                          'flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors',
                          'border-gray-200 hover:bg-gray-50',
                          (!onExportJson) && 'opacity-50 cursor-not-allowed'
                        )}
                        data-testid="pipeline-export-btn"
                      >
                        <Download className="w-4 h-4" />
                        Export JSON
                      </button>

                      <input
                        ref={importInputRef}
                        type="file"
                        accept="application/json"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImportFile(file);
                          e.currentTarget.value = '';
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => importInputRef.current?.click()}
                        disabled={!onImportJson}
                        className={cn(
                          'flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors',
                          'border-gray-200 hover:bg-gray-50',
                          (!onImportJson) && 'opacity-50 cursor-not-allowed'
                        )}
                        data-testid="pipeline-import-btn"
                      >
                        <Upload className="w-4 h-4" />
                        Import JSON
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Actions Bar */}
              <div className="flex items-center gap-2 mb-4 relative">
                <button
                  onClick={() => {
                    setShowOperationPicker(!showOperationPicker);
                    setShowPresetPicker(false);
                  }}
                  disabled={isRunning}
                  className={cn(
                    'flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border transition-all',
                    borderColors.primary,
                    'hover:border-blue-400 hover:bg-blue-50',
                    isRunning && 'opacity-50 cursor-not-allowed'
                  )}
                  data-testid="add-operation-btn"
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-sm">Add Step</span>
                </button>
                <button
                  onClick={() => {
                    setShowPresetPicker(!showPresetPicker);
                    setShowOperationPicker(false);
                  }}
                  disabled={isRunning}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2 rounded-lg border transition-all',
                    borderColors.primary,
                    'hover:border-violet-400 hover:bg-violet-50',
                    isRunning && 'opacity-50 cursor-not-allowed'
                  )}
                  title="Load preset pipeline"
                  data-testid="load-preset-btn"
                >
                  <Bookmark className="w-4 h-4" />
                </button>

                <AnimatePresence>
                  {showOperationPicker && (
                    <OperationPicker
                      onSelect={handleAddOperation}
                      onClose={() => setShowOperationPicker(false)}
                    />
                  )}
                  {showPresetPicker && (
                    <PresetPicker
                      onSelect={handleLoadPreset}
                      onClose={() => setShowPresetPicker(false)}
                    />
                  )}
                </AnimatePresence>
              </div>

              {/* Steps List */}
              {pipeline.steps.length === 0 ? (
                <div
                  className={cn(
                    'flex flex-col items-center justify-center py-12 rounded-xl border-2 border-dashed',
                    borderColors.tertiary
                  )}
                  data-testid="empty-pipeline-state"
                >
                  <Sparkles className={cn('w-10 h-10 mb-3', textColors.subtle)} />
                  <p className={cn('text-sm font-medium', textColors.secondary)}>
                    No steps added yet
                  </p>
                  <p className={cn('text-xs', textColors.muted)}>
                    Add operations or load a preset
                  </p>
                </div>
              ) : (
                <Reorder.Group
                  axis="y"
                  values={pipeline.steps}
                  onReorder={handleReorder}
                  className="space-y-2"
                >
                  {pipeline.steps.map((step, index) => (
                    <StepItem
                      key={step.id}
                      step={step}
                      index={index}
                      onToggle={() => handleToggleStep(step.id)}
                      onRemove={() => handleRemoveStep(step.id)}
                      onPreview={() => handlePreview(step.id)}
                      onParamsChange={handleStepParamsChange}
                      isRunning={isRunning}
                    />
                  ))}
                </Reorder.Group>
              )}

              {/* No Image Warning */}
              {!effectiveInput && enabledStepsCount > 0 && (
                <div
                  className={cn(
                    'mt-4 p-3 rounded-lg flex items-start gap-2',
                    semanticColors.warning.bg,
                    semanticColors.warning.border,
                    'border'
                  )}
                  data-testid="no-image-warning"
                >
                  <AlertCircle className={cn('w-4 h-4 mt-0.5 flex-shrink-0', semanticColors.warning.text)} />
                  <div>
                    <p className={cn('text-sm font-medium', semanticColors.warning.text)}>
                      No input image
                    </p>
                    <p className={cn('text-xs', textColors.muted)}>
                      Select an input image before running the pipeline
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div
              className={cn(
                'flex items-center gap-2 px-4 py-3 border-t',
                borderColors.primary,
                backgroundColors.surfaceMuted
              )}
            >
              {/* Reset */}
              <button
                onClick={onReset}
                disabled={
                  isRunning ||
                  pipeline.steps.every((s) => s.status === 'pending')
                }
                className={cn(
                  'p-2 rounded-lg transition-colors',
                  'hover:bg-gray-100',
                  textColors.subtle,
                  'disabled:opacity-50 disabled:cursor-not-allowed'
                )}
                title="Reset pipeline"
                data-testid="pipeline-reset-btn"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              {/* Save Preset */}
              {onSavePreset && (
                <button
                  onClick={() => {
                    const name = prompt('Enter preset name:', pipeline.name);
                    if (name) onSavePreset(name);
                  }}
                  disabled={isRunning || pipeline.steps.length === 0}
                  className={cn(
                    'p-2 rounded-lg transition-colors',
                    'hover:bg-gray-100',
                    textColors.subtle,
                    'disabled:opacity-50 disabled:cursor-not-allowed'
                  )}
                  title="Save as preset"
                  data-testid="pipeline-save-preset-btn"
                >
                  <Save className="w-4 h-4" />
                </button>
              )}

              {/* Spacer */}
              <div className="flex-1" />

              {/* Execute/Pause Button */}
              <button
                onClick={
                  isRunning
                    ? onPause
                    : () => {
                        if (!effectiveInput) return;
                        onExecute({ imageUrl: effectiveInput, structuredPrompt: effectiveStructuredPrompt });
                      }
                }
                disabled={
                  enabledStepsCount === 0 || (!effectiveInput && !isRunning)
                }
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all',
                  'bg-gradient-to-r',
                  isRunning
                    ? 'from-yellow-500 to-orange-500'
                    : featureGradients.primary,
                  textColors.inverted,
                  'hover:shadow-lg hover:scale-[1.02]',
                  'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100'
                )}
                data-testid="pipeline-execute-btn"
              >
                {isRunning ? (
                  <>
                    <Pause className="w-4 h-4" />
                    Pause
                  </>
                ) : isPaused ? (
                  <>
                    <Play className="w-4 h-4" />
                    Resume
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Run Pipeline
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default PipelineBuilder;
