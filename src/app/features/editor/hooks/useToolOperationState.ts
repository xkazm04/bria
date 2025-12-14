'use client';

import { useState, useCallback, useRef, useEffect } from 'react';

export type OperationState = 'idle' | 'loading' | 'success' | 'error';

export interface ToolOperationState {
  toolId: string;
  state: OperationState;
  error?: string;
}

interface UseToolOperationStateOptions {
  /** Duration in ms for success/error states before returning to idle */
  feedbackDuration?: number;
}

/**
 * Hook to manage operation states for toolbar tools with micro-interaction feedback
 */
export function useToolOperationState(options: UseToolOperationStateOptions = {}) {
  const { feedbackDuration = 1500 } = options;

  const [toolStates, setToolStates] = useState<Record<string, ToolOperationState>>({});
  const timeoutRefs = useRef<Record<string, NodeJS.Timeout>>({});

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      Object.values(timeoutRefs.current).forEach(clearTimeout);
    };
  }, []);

  const clearToolTimeout = useCallback((toolId: string) => {
    if (timeoutRefs.current[toolId]) {
      clearTimeout(timeoutRefs.current[toolId]);
      delete timeoutRefs.current[toolId];
    }
  }, []);

  /**
   * Start loading state for a tool
   */
  const startOperation = useCallback((toolId: string) => {
    clearToolTimeout(toolId);
    setToolStates((prev) => ({
      ...prev,
      [toolId]: { toolId, state: 'loading' },
    }));
  }, [clearToolTimeout]);

  /**
   * Complete operation with success
   */
  const completeOperation = useCallback((toolId: string) => {
    clearToolTimeout(toolId);

    setToolStates((prev) => ({
      ...prev,
      [toolId]: { toolId, state: 'success' },
    }));

    // Return to idle after feedback duration
    timeoutRefs.current[toolId] = setTimeout(() => {
      setToolStates((prev) => ({
        ...prev,
        [toolId]: { toolId, state: 'idle' },
      }));
    }, feedbackDuration);
  }, [clearToolTimeout, feedbackDuration]);

  /**
   * Complete operation with error
   */
  const failOperation = useCallback((toolId: string, error?: string) => {
    clearToolTimeout(toolId);

    setToolStates((prev) => ({
      ...prev,
      [toolId]: { toolId, state: 'error', error },
    }));

    // Return to idle after feedback duration
    timeoutRefs.current[toolId] = setTimeout(() => {
      setToolStates((prev) => ({
        ...prev,
        [toolId]: { toolId, state: 'idle' },
      }));
    }, feedbackDuration);
  }, [clearToolTimeout, feedbackDuration]);

  /**
   * Reset tool to idle state
   */
  const resetTool = useCallback((toolId: string) => {
    clearToolTimeout(toolId);
    setToolStates((prev) => ({
      ...prev,
      [toolId]: { toolId, state: 'idle' },
    }));
  }, [clearToolTimeout]);

  /**
   * Get operation state for a specific tool
   */
  const getToolState = useCallback((toolId: string): OperationState => {
    return toolStates[toolId]?.state || 'idle';
  }, [toolStates]);

  /**
   * Check if any tool is currently loading
   */
  const isAnyLoading = Object.values(toolStates).some((s) => s.state === 'loading');

  return {
    toolStates,
    startOperation,
    completeOperation,
    failOperation,
    resetTool,
    getToolState,
    isAnyLoading,
  };
}

export type UseToolOperationStateReturn = ReturnType<typeof useToolOperationState>;
