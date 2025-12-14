'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import type { ToolId } from '../components/BottomToolbar';
import type { FIBOStructuredPrompt } from '@/lib/types';
import {
  executeToolOperation,
  type ToolOperationContext,
  type ToolOperationResult,
} from '../lib/toolOperations';
import {
  ApiOperationError,
  transformError,
  getOperationDisplayName,
} from '../lib/errors';

export type EnhancedOperationState = 'idle' | 'loading' | 'success' | 'error';

export interface ToolOperationWithError {
  toolId: string;
  state: EnhancedOperationState;
  error: ApiOperationError | null;
  /** Last successful result URL */
  resultUrl?: string;
}

export interface UseToolOperationWithErrorOptions {
  /** Duration in ms for success state before returning to idle */
  successDuration?: number;
  /** Duration in ms for error state before auto-clearing (0 = never auto-clear) */
  errorDuration?: number;
  /** Callback when operation succeeds */
  onSuccess?: (toolId: ToolId, resultUrl: string) => void;
  /** Callback when operation fails */
  onError?: (toolId: ToolId, error: ApiOperationError) => void;
}

/**
 * Enhanced hook for tool operations with typed error handling.
 * Provides graceful error states with user-friendly messages and retry capabilities.
 */
export function useToolOperationWithError(options: UseToolOperationWithErrorOptions = {}) {
  const { successDuration = 1500, errorDuration = 0, onSuccess, onError } = options;

  const [toolStates, setToolStates] = useState<Record<string, ToolOperationWithError>>({});
  const timeoutRefs = useRef<Record<string, NodeJS.Timeout>>({});
  const retryContextRefs = useRef<Record<string, ToolOperationContext>>({});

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
   * Execute a tool operation with typed error handling
   */
  const executeOperation = useCallback(async (
    toolId: ToolId,
    context: ToolOperationContext
  ): Promise<ToolOperationResult> => {
    clearToolTimeout(toolId);

    // Store context for retry
    retryContextRefs.current[toolId] = context;

    // Start loading state
    setToolStates((prev) => ({
      ...prev,
      [toolId]: { toolId, state: 'loading', error: null },
    }));

    try {
      const result = await executeToolOperation(toolId, context);

      if (result.success && result.resultUrl) {
        // Success state
        setToolStates((prev) => ({
          ...prev,
          [toolId]: {
            toolId,
            state: 'success',
            error: null,
            resultUrl: result.resultUrl,
          },
        }));

        onSuccess?.(toolId, result.resultUrl);

        // Return to idle after success duration
        if (successDuration > 0) {
          timeoutRefs.current[toolId] = setTimeout(() => {
            setToolStates((prev) => ({
              ...prev,
              [toolId]: { ...prev[toolId], state: 'idle' },
            }));
          }, successDuration);
        }
      } else {
        // Error state with typed error
        const error = result.error || transformError(toolId, result.errorMessage || 'Operation failed');

        setToolStates((prev) => ({
          ...prev,
          [toolId]: { toolId, state: 'error', error },
        }));

        onError?.(toolId, error);

        // Auto-clear error after duration (if set)
        if (errorDuration > 0) {
          timeoutRefs.current[toolId] = setTimeout(() => {
            setToolStates((prev) => ({
              ...prev,
              [toolId]: { ...prev[toolId], state: 'idle', error: null },
            }));
          }, errorDuration);
        }
      }

      return result;
    } catch (err) {
      // Unexpected error
      const error = transformError(toolId, err);

      setToolStates((prev) => ({
        ...prev,
        [toolId]: { toolId, state: 'error', error },
      }));

      onError?.(toolId, error);

      // Auto-clear error after duration (if set)
      if (errorDuration > 0) {
        timeoutRefs.current[toolId] = setTimeout(() => {
          setToolStates((prev) => ({
            ...prev,
            [toolId]: { ...prev[toolId], state: 'idle', error: null },
          }));
        }, errorDuration);
      }

      return {
        success: false,
        error,
        errorMessage: error.userMessage,
      };
    }
  }, [clearToolTimeout, successDuration, errorDuration, onSuccess, onError]);

  /**
   * Retry a failed operation
   */
  const retryOperation = useCallback(async (toolId: ToolId): Promise<ToolOperationResult | null> => {
    const context = retryContextRefs.current[toolId];
    if (!context) {
      console.warn(`[useToolOperationWithError] No context available for retry: ${toolId}`);
      return null;
    }

    // Wait for retry delay if error specifies one
    const currentState = toolStates[toolId];
    if (currentState?.error?.retryDelay && currentState.error.retryDelay > 0) {
      await new Promise((resolve) => setTimeout(resolve, currentState.error!.retryDelay));
    }

    return executeOperation(toolId, context);
  }, [toolStates, executeOperation]);

  /**
   * Clear error for a specific tool
   */
  const clearError = useCallback((toolId: string) => {
    clearToolTimeout(toolId);
    setToolStates((prev) => ({
      ...prev,
      [toolId]: { ...prev[toolId], state: 'idle', error: null },
    }));
  }, [clearToolTimeout]);

  /**
   * Clear all errors
   */
  const clearAllErrors = useCallback(() => {
    Object.keys(toolStates).forEach((toolId) => {
      if (toolStates[toolId]?.error) {
        clearToolTimeout(toolId);
      }
    });
    setToolStates((prev) => {
      const newStates = { ...prev };
      Object.keys(newStates).forEach((toolId) => {
        if (newStates[toolId]?.error) {
          newStates[toolId] = { ...newStates[toolId], state: 'idle', error: null };
        }
      });
      return newStates;
    });
  }, [toolStates, clearToolTimeout]);

  /**
   * Reset tool to idle state
   */
  const resetTool = useCallback((toolId: string) => {
    clearToolTimeout(toolId);
    delete retryContextRefs.current[toolId];
    setToolStates((prev) => ({
      ...prev,
      [toolId]: { toolId, state: 'idle', error: null },
    }));
  }, [clearToolTimeout]);

  /**
   * Get operation state for a specific tool
   */
  const getToolState = useCallback((toolId: string): EnhancedOperationState => {
    return toolStates[toolId]?.state || 'idle';
  }, [toolStates]);

  /**
   * Get error for a specific tool
   */
  const getToolError = useCallback((toolId: string): ApiOperationError | null => {
    return toolStates[toolId]?.error || null;
  }, [toolStates]);

  /**
   * Check if any tool is currently loading
   */
  const isAnyLoading = Object.values(toolStates).some((s) => s.state === 'loading');

  /**
   * Check if any tool has an error
   */
  const hasAnyError = Object.values(toolStates).some((s) => s.state === 'error' && s.error);

  /**
   * Get all current errors
   */
  const getAllErrors = useCallback((): Array<{ toolId: string; error: ApiOperationError }> => {
    return Object.values(toolStates)
      .filter((s): s is ToolOperationWithError & { error: ApiOperationError } =>
        s.state === 'error' && s.error !== null
      )
      .map((s) => ({ toolId: s.toolId, error: s.error }));
  }, [toolStates]);

  return {
    toolStates,
    executeOperation,
    retryOperation,
    clearError,
    clearAllErrors,
    resetTool,
    getToolState,
    getToolError,
    getAllErrors,
    isAnyLoading,
    hasAnyError,
  };
}

export type UseToolOperationWithErrorReturn = ReturnType<typeof useToolOperationWithError>;

/**
 * Props for components that display tool operation errors
 */
export interface ToolOperationErrorDisplayProps {
  /** The tool ID with the error */
  toolId: string;
  /** The typed error */
  error: ApiOperationError;
  /** Callback to retry the operation */
  onRetry: () => void;
  /** Callback to dismiss the error */
  onDismiss: () => void;
}
