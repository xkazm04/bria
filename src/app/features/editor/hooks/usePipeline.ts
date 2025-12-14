/**
 * usePipeline Hook
 *
 * Manages pipeline state and execution within the editor context.
 * Provides a high-level API for pipeline operations.
 */

import { useState, useCallback, useRef } from 'react';
import type { FIBOStructuredPrompt } from '@/lib/types';
import type {
  Pipeline,
  PipelineStep,
  PipelineOperationType,
  PipelineExecutionStatus,
  PipelineExecutionResult,
  StepExecutionResult,
  PipelineHistoryEntry,
} from '../lib/pipeline/types';
import {
  createEmptyPipeline,
  createStep,
  createPipelineFromPreset,
  addStep,
  removeStep,
  updateStep,
  toggleStep,
  reorderSteps,
  resetPipelineStatus,
  clonePipeline,
  updateStepParams,
  markStepRunning,
  markStepCompleted,
  markStepFailed,
  serializePipeline,
  deserializePipeline,
  pipelineToPreset,
  generateId,
} from '../lib/pipeline/factory';
import { executePipeline, validatePipeline } from '../lib/pipeline/executor';
import { getPresetById, BUILT_IN_PRESETS } from '../lib/pipeline/presets';

// ==================== Types ====================

interface UsePipelineOptions {
  /** Callback when pipeline execution starts */
  onExecutionStart?: () => void;
  /** Callback when a step completes */
  onStepComplete?: (result: StepExecutionResult, step: PipelineStep) => void;
  /** Callback when pipeline completes */
  onExecutionComplete?: (result: PipelineExecutionResult) => void;
  /** Callback when pipeline fails */
  onExecutionError?: (error: unknown) => void;
}

interface UsePipelineReturn {
  // State
  pipeline: Pipeline;
  executionStatus: PipelineExecutionStatus;
  executionResult: PipelineExecutionResult | null;
  history: PipelineHistoryEntry[];
  savedPipelines: PipelineLibraryEntry[];

  // Pipeline management
  createNewPipeline: (name?: string) => void;
  loadPreset: (presetId: string) => void;
  savePipeline: () => string;
  loadPipeline: (json: string) => void;
  duplicatePipeline: (newName?: string) => void;
  renamePipeline: (name: string) => void;
  savePipelineToLibrary: (name?: string) => string;
  loadPipelineFromLibrary: (id: string) => void;
  deletePipelineFromLibrary: (id: string) => void;

  // Step management
  addOperation: (type: PipelineOperationType, params?: Record<string, unknown>) => void;
  removeStepById: (stepId: string) => void;
  toggleStepById: (stepId: string) => void;
  updateStepById: (stepId: string, updates: Partial<PipelineStep>) => void;
  updateStepParamsById: (stepId: string, params: Record<string, unknown>) => void;
  moveStep: (fromIndex: number, toIndex: number) => void;
  reorderStepsList: (steps: PipelineStep[]) => void;

  // Execution
  execute: (inputUrl: string, structuredPrompt?: FIBOStructuredPrompt) => Promise<PipelineExecutionResult | null>;
  pause: () => void;
  resume: () => void;
  cancel: () => void;
  reset: () => void;

  // Validation
  validate: () => { valid: boolean; errors: string[] };
  canExecute: (hasInputImage: boolean) => boolean;

  // Preset management
  saveAsPreset: (name: string, category?: string) => string;
  getAvailablePresets: () => typeof BUILT_IN_PRESETS;
}

// ==================== Local Storage Keys ====================

const STORAGE_KEY_PIPELINE = 'bria-editor-pipeline';
const STORAGE_KEY_HISTORY = 'bria-editor-pipeline-history';
const STORAGE_KEY_CUSTOM_PRESETS = 'bria-editor-custom-presets';
const STORAGE_KEY_PIPELINE_LIBRARY = 'bria-editor-pipeline-library';

export interface PipelineLibraryEntry {
  id: string;
  name: string;
  json: string;
  updatedAt: number;
}

// ==================== Hook ====================

export function usePipeline(options: UsePipelineOptions = {}): UsePipelineReturn {
  const {
    onExecutionStart,
    onStepComplete,
    onExecutionComplete,
    onExecutionError,
  } = options;

  // State
  const [pipeline, setPipeline] = useState<Pipeline>(() => {
    // Try to restore from localStorage
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY_PIPELINE);
      if (saved) {
        try {
          return deserializePipeline(saved);
        } catch {
          // Ignore parse errors
        }
      }
    }
    return createEmptyPipeline('My Pipeline');
  });

  const [executionStatus, setExecutionStatus] = useState<PipelineExecutionStatus>('idle');
  const [executionResult, setExecutionResult] = useState<PipelineExecutionResult | null>(null);
  const [history, setHistory] = useState<PipelineHistoryEntry[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY_HISTORY);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // Ignore parse errors
        }
      }
    }
    return [];
  });

  const [savedPipelines, setSavedPipelines] = useState<PipelineLibraryEntry[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY_PIPELINE_LIBRARY);
      if (saved) {
        try {
          return JSON.parse(saved) as PipelineLibraryEntry[];
        } catch {
          // ignore
        }
      }
    }
    return [];
  });

  // Refs for cancellation
  const abortControllerRef = useRef<AbortController | null>(null);
  const pausedRef = useRef(false);

  // Auto-save pipeline to localStorage
  const savePipelineToStorage = useCallback((p: Pipeline) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_PIPELINE, serializePipeline(p));
    }
  }, []);

  // Update pipeline with auto-save
  const updatePipeline = useCallback((p: Pipeline) => {
    setPipeline(p);
    savePipelineToStorage(p);
  }, [savePipelineToStorage]);

  // ==================== Pipeline Management ====================

  const createNewPipeline = useCallback((name?: string) => {
    const newPipeline = createEmptyPipeline(name || 'New Pipeline');
    updatePipeline(newPipeline);
    setExecutionStatus('idle');
    setExecutionResult(null);
  }, [updatePipeline]);

  const loadPreset = useCallback((presetId: string) => {
    const preset = getPresetById(presetId);
    if (preset) {
      const newPipeline = createPipelineFromPreset(preset);
      updatePipeline(newPipeline);
      setExecutionStatus('idle');
      setExecutionResult(null);
    }
  }, [updatePipeline]);

  const savePipeline = useCallback(() => {
    return serializePipeline(pipeline);
  }, [pipeline]);

  const loadPipeline = useCallback((json: string) => {
    const loaded = deserializePipeline(json);
    updatePipeline(loaded);
    setExecutionStatus('idle');
    setExecutionResult(null);
  }, [updatePipeline]);

  const duplicatePipeline = useCallback((newName?: string) => {
    const cloned = clonePipeline(pipeline, newName);
    updatePipeline(cloned);
  }, [pipeline, updatePipeline]);

  const renamePipeline = useCallback((name: string) => {
    updatePipeline({
      ...pipeline,
      name,
      updatedAt: Date.now(),
    });
  }, [pipeline, updatePipeline]);

  const persistLibrary = useCallback((entries: PipelineLibraryEntry[]) => {
    setSavedPipelines(entries);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_PIPELINE_LIBRARY, JSON.stringify(entries));
    }
  }, []);

  const savePipelineToLibrary = useCallback((name?: string) => {
    const json = serializePipeline(pipeline);
    const entry: PipelineLibraryEntry = {
      id: pipeline.id,
      name: name || pipeline.name || 'Pipeline',
      json,
      updatedAt: Date.now(),
    };

    const updated = [
      entry,
      ...savedPipelines.filter((p) => p.id !== entry.id),
    ].slice(0, 50);
    persistLibrary(updated);
    return entry.id;
  }, [pipeline, savedPipelines, persistLibrary]);

  const loadPipelineFromLibrary = useCallback((id: string) => {
    const entry = savedPipelines.find((p) => p.id === id);
    if (!entry) return;
    try {
      const loaded = deserializePipeline(entry.json);
      updatePipeline(loaded);
      setExecutionStatus('idle');
      setExecutionResult(null);
    } catch {
      // ignore
    }
  }, [savedPipelines, updatePipeline]);

  const deletePipelineFromLibrary = useCallback((id: string) => {
    const updated = savedPipelines.filter((p) => p.id !== id);
    persistLibrary(updated);
  }, [savedPipelines, persistLibrary]);

  // ==================== Step Management ====================

  const addOperation = useCallback((
    type: PipelineOperationType,
    params?: Record<string, unknown>
  ) => {
    const step = createStep({
      type,
      params: params || {},
    } as Parameters<typeof createStep>[0]);
    updatePipeline(addStep(pipeline, step));
  }, [pipeline, updatePipeline]);

  const removeStepById = useCallback((stepId: string) => {
    updatePipeline(removeStep(pipeline, stepId));
  }, [pipeline, updatePipeline]);

  const toggleStepById = useCallback((stepId: string) => {
    updatePipeline(toggleStep(pipeline, stepId));
  }, [pipeline, updatePipeline]);

  const updateStepById = useCallback((stepId: string, updates: Partial<PipelineStep>) => {
    updatePipeline(updateStep(pipeline, stepId, updates));
  }, [pipeline, updatePipeline]);

  const updateStepParamsById = useCallback((
    stepId: string,
    params: Record<string, unknown>
  ) => {
    updatePipeline(updateStepParams(pipeline, stepId, params as Parameters<typeof updateStepParams>[2]));
  }, [pipeline, updatePipeline]);

  const moveStep = useCallback((fromIndex: number, toIndex: number) => {
    updatePipeline(reorderSteps(pipeline, fromIndex, toIndex));
  }, [pipeline, updatePipeline]);

  const reorderStepsList = useCallback((steps: PipelineStep[]) => {
    updatePipeline({
      ...pipeline,
      steps,
      updatedAt: Date.now(),
    });
  }, [pipeline, updatePipeline]);

  // ==================== Execution ====================

  const execute = useCallback(async (
    inputUrl: string,
    structuredPrompt?: FIBOStructuredPrompt
  ): Promise<PipelineExecutionResult | null> => {
    // Validate first
    const validation = validatePipeline(pipeline);
    if (!validation.valid) {
      console.error('Pipeline validation failed:', validation.errors);
      return null;
    }

    // Create abort controller
    abortControllerRef.current = new AbortController();
    pausedRef.current = false;

    // Reset pipeline status
    const resetPipeline = resetPipelineStatus(pipeline);
    updatePipeline(resetPipeline);

    setExecutionStatus('running');
    onExecutionStart?.();

    try {
      const result = await executePipeline(resetPipeline, {
        inputUrl,
        structuredPrompt,
        signal: abortControllerRef.current.signal,
        onStepComplete: (stepResult, step) => {
          // Update step status in pipeline
          if (stepResult.success) {
            updatePipeline(markStepCompleted(
              pipeline,
              stepResult.stepId,
              stepResult.resultUrl || inputUrl,
              stepResult.duration
            ));
          } else {
            updatePipeline(markStepFailed(
              pipeline,
              stepResult.stepId,
              stepResult.error,
              stepResult.duration
            ));
          }
          onStepComplete?.(stepResult, step);
        },
        onProgress: (current, total, status) => {
          setExecutionStatus(status);
        },
      });

      setExecutionResult(result);
      setExecutionStatus(result.status);

      // Add to history
      const historyEntry: PipelineHistoryEntry = {
        id: generateId(),
        pipelineId: pipeline.id,
        pipelineName: pipeline.name,
        inputUrl,
        outputUrl: result.outputUrl,
        steps: result.stepResults.map((r, i) => ({
          name: pipeline.steps[i]?.name || 'Unknown',
          type: pipeline.steps[i]?.params.type || 'enhance',
          status: r.success ? 'completed' : 'failed',
          resultUrl: r.resultUrl,
        })),
        status: result.status,
        executedAt: Date.now(),
        duration: result.totalDuration,
      };
      setHistory(prev => {
        const updated = [historyEntry, ...prev].slice(0, 50); // Keep last 50
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(updated));
        }
        return updated;
      });

      onExecutionComplete?.(result);
      return result;
    } catch (error) {
      setExecutionStatus('failed');
      onExecutionError?.(error);
      return null;
    } finally {
      abortControllerRef.current = null;
    }
  }, [pipeline, updatePipeline, onExecutionStart, onStepComplete, onExecutionComplete, onExecutionError]);

  const pause = useCallback(() => {
    pausedRef.current = true;
    setExecutionStatus('paused');
  }, []);

  const resume = useCallback(() => {
    pausedRef.current = false;
    setExecutionStatus('running');
    // Note: Full resume would require re-executing from current step
    // This is a simplified implementation
  }, []);

  const cancel = useCallback(() => {
    abortControllerRef.current?.abort();
    setExecutionStatus('cancelled');
  }, []);

  const reset = useCallback(() => {
    const resetPipeline = resetPipelineStatus(pipeline);
    updatePipeline(resetPipeline);
    setExecutionStatus('idle');
    setExecutionResult(null);
  }, [pipeline, updatePipeline]);

  // ==================== Validation ====================

  const validate = useCallback(() => {
    return validatePipeline(pipeline);
  }, [pipeline]);

  const canExecute = useCallback((hasInputImage: boolean) => {
    const enabledSteps = pipeline.steps.filter(s => s.enabled);
    if (enabledSteps.length === 0) return false;

    // Check if first step requires an image
    const firstStep = enabledSteps[0];
    const needsImage = firstStep?.params.type !== 'fibo-generate' &&
                       firstStep?.params.type !== 'scene-director';

    return !needsImage || hasInputImage;
  }, [pipeline]);

  // ==================== Preset Management ====================

  const saveAsPreset = useCallback((name: string, category = 'custom') => {
    const preset = pipelineToPreset({ ...pipeline, name }, category);

    // Save to localStorage
    if (typeof window !== 'undefined') {
      const existing = localStorage.getItem(STORAGE_KEY_CUSTOM_PRESETS);
      const customPresets = existing ? JSON.parse(existing) : [];
      customPresets.push(preset);
      localStorage.setItem(STORAGE_KEY_CUSTOM_PRESETS, JSON.stringify(customPresets));
    }

    return preset.id;
  }, [pipeline]);

  const getAvailablePresets = useCallback(() => {
    return BUILT_IN_PRESETS;
  }, []);

  return {
    // State
    pipeline,
    executionStatus,
    executionResult,
    history,
    savedPipelines,

    // Pipeline management
    createNewPipeline,
    loadPreset,
    savePipeline,
    loadPipeline,
    duplicatePipeline,
    renamePipeline,
    savePipelineToLibrary,
    loadPipelineFromLibrary,
    deletePipelineFromLibrary,

    // Step management
    addOperation,
    removeStepById,
    toggleStepById,
    updateStepById,
    updateStepParamsById,
    moveStep,
    reorderStepsList,

    // Execution
    execute,
    pause,
    resume,
    cancel,
    reset,

    // Validation
    validate,
    canExecute,

    // Preset management
    saveAsPreset,
    getAvailablePresets,
  };
}

export default usePipeline;
