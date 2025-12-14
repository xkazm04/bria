/**
 * useActions Hook
 *
 * Provides action recording and execution capabilities for the editor
 */

import { useCallback, useMemo } from 'react';
import {
  useWorkflowsStore,
  useRecordingState,
  useExecutionState,
  useActions as useActionsSelector,
  executeWorkflow,
  validateWorkflowContext,
  estimateExecutionTime,
  TOOL_TO_STEP_TYPE,
  isActionWorkflow,
} from '../lib/workflows';
import type { ActionWorkflow, WorkflowExecutionContext } from '../lib/workflows';
import type { ToolId } from '../components/BottomToolbar';
import type { FIBOStructuredPrompt } from '@/lib/types';

// Legacy type alias for backwards compatibility
type Action = ActionWorkflow;

export interface UseActionsOptions {
  currentImage?: string | null;
  structuredPrompt?: FIBOStructuredPrompt | null;
  mask?: string;
  prompt?: string;
}

export interface UseActionsReturn {
  // Recording
  isRecording: boolean;
  recordedStepCount: number;
  startRecording: () => void;
  stopRecording: () => Action | null;
  cancelRecording: () => void;
  recordToolOperation: (toolId: ToolId, params?: Record<string, unknown>) => void;

  // Execution
  isExecuting: boolean;
  currentStepName: string;
  executionProgress: number;
  runAction: (action: Action) => Promise<string | null>;
  canRunAction: (action: Action) => { valid: boolean; issues: string[] };
  getEstimatedTime: (action: Action) => number;

  // Actions management
  actions: Action[];
  builtInActions: Action[];
  customActions: Action[];
}

export function useActions(options: UseActionsOptions = {}): UseActionsReturn {
  const { currentImage, structuredPrompt, mask, prompt } = options;

  const recording = useRecordingState();
  const execution = useExecutionState();
  const allActions = useActionsSelector();
  const {
    startRecording,
    stopRecording,
    cancelRecording,
    recordStep,
    setExecutionState,
    incrementUsageCount,
  } = useWorkflowsStore();

  // Filter to only action workflows
  const actions = allActions;

  // Split actions by type
  const { builtInActions, customActions } = useMemo(() => {
    return {
      builtInActions: actions.filter((a) => a.isBuiltIn),
      customActions: actions.filter((a) => !a.isBuiltIn),
    };
  }, [actions]);

  // Record a tool operation
  const recordToolOperation = useCallback(
    (toolId: ToolId, params?: Record<string, unknown>) => {
      if (!recording.isRecording) return;

      const stepType = TOOL_TO_STEP_TYPE[toolId];
      if (!stepType) return;

      // Generate human-readable name
      const stepNames: Record<ToolId, string> = {
        aperture: 'Aperture Adjustment',
        focus: 'Focus Adjustment',
        contrast: 'Contrast Enhancement',
        erase: 'Erase Object',
        blend: 'Blend Content',
        expand: 'Expand Canvas',
        'remove-bg': 'Remove Background',
        enhance: 'Enhance (2x Upscale)',
        'gen-fill': 'Generative Fill',
      };

      recordStep(stepType, stepNames[toolId] || toolId, params);
    },
    [recording.isRecording, recordStep]
  );

  // Run an action
  const runAction = useCallback(
    async (action: Action): Promise<string | null> => {
      if (!currentImage || execution.isExecuting) return null;

      const context: WorkflowExecutionContext = {
        image: currentImage,
        structuredPrompt: structuredPrompt ?? undefined,
        mask,
        prompt,
        onProgress: (stepIndex, total, stepName) => {
          setExecutionState({
            isExecuting: true,
            currentStepIndex: stepIndex,
            totalSteps: total,
            currentStepName: stepName,
            progress: ((stepIndex + 1) / total) * 100,
          });
        },
      };

      setExecutionState({
        isExecuting: true,
        currentStepIndex: 0,
        totalSteps: action.steps.filter((s) => s.enabled).length,
        currentStepName: 'Starting...',
        progress: 0,
        errors: [],
      });

      try {
        const result = await executeWorkflow(action, context);

        if (result.success && result.resultImageUrl) {
          incrementUsageCount(action.id);
          return result.resultImageUrl;
        }

        if (result.errors.length > 0) {
          setExecutionState({
            errors: result.errors,
          });
        }

        return null;
      } finally {
        setExecutionState({
          isExecuting: false,
          currentStepIndex: 0,
          totalSteps: 0,
          currentStepName: '',
          progress: 0,
        });
      }
    },
    [currentImage, structuredPrompt, mask, prompt, execution.isExecuting, setExecutionState, incrementUsageCount]
  );

  // Check if action can run
  const canRunAction = useCallback(
    (action: Action) => {
      if (!currentImage) {
        return { valid: false, issues: ['No image loaded'] };
      }

      return validateWorkflowContext(action, {
        image: currentImage,
        structuredPrompt: structuredPrompt ?? undefined,
        mask,
        prompt,
      });
    },
    [currentImage, structuredPrompt, mask, prompt]
  );

  // Get estimated time for action
  const getEstimatedTime = useCallback((action: Action) => {
    return estimateExecutionTime(action);
  }, []);

  return {
    // Recording
    isRecording: recording.isRecording,
    recordedStepCount: recording.recordedSteps.length,
    startRecording,
    stopRecording,
    cancelRecording,
    recordToolOperation,

    // Execution
    isExecuting: execution.isExecuting,
    currentStepName: execution.currentStepName,
    executionProgress: execution.progress,
    runAction,
    canRunAction,
    getEstimatedTime,

    // Actions
    actions,
    builtInActions,
    customActions,
  };
}
