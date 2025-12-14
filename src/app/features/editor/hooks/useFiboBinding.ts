/**
 * useFiboBinding Hook
 *
 * React hook for bidirectional binding between FIBO UI controls and JSON.
 * Provides seamless synchronization between visual controls and raw JSON editing.
 */

'use client';

import { useReducer, useCallback, useMemo, useEffect } from 'react';
import type { FIBOStructuredPrompt } from '@/lib/types';
import {
  bindingReducer,
  createInitialBindingState,
  getFieldValue,
  formatFieldValue,
  formatPromptAsJson,
  parseJsonToPrompt,
  type BindingState,
} from '../lib/fiboBinding';
import { FIBO_SCHEMA, type SchemaSection, type SchemaField } from '../lib/fiboSchema';

export interface UseFiboBindingOptions {
  /** Initial prompt to populate the binding state */
  initialPrompt?: FIBOStructuredPrompt | null;
  /** Callback when prompt changes */
  onChange?: (prompt: FIBOStructuredPrompt) => void;
  /** Debounce delay for JSON editing (ms) */
  debounceDelay?: number;
}

export interface UseFiboBindingReturn {
  /** Current binding state */
  state: BindingState;

  /** Schema sections for rendering */
  schema: SchemaSection[];

  /** Get the current value for a field */
  getFieldValue: (section: SchemaSection, field: SchemaField) => unknown;

  /** Update a field value from UI control */
  updateField: (sectionId: string, fieldKey: string, value: unknown) => void;

  /** Update raw JSON text */
  updateJson: (json: string) => void;

  /** Format and sync JSON (call after editing to prettify) */
  formatJson: () => void;

  /** Set entire prompt */
  setPrompt: (prompt: FIBOStructuredPrompt) => void;

  /** Reset to defaults */
  reset: () => void;

  /** Check if JSON is currently valid */
  isValid: boolean;

  /** Current JSON error message */
  jsonError: string | null;

  /** Source of last edit ('ui' or 'json') */
  lastEditSource: 'ui' | 'json' | null;
}

export function useFiboBinding(options: UseFiboBindingOptions = {}): UseFiboBindingReturn {
  const { initialPrompt, onChange } = options;

  // Initialize state with the binding reducer
  const [state, dispatch] = useReducer(
    bindingReducer,
    initialPrompt,
    (initial) => createInitialBindingState(initial)
  );

  // Notify parent of changes
  useEffect(() => {
    if (onChange && state.isJsonValid) {
      onChange(state.prompt);
    }
  }, [state.prompt, state.isJsonValid, onChange]);

  // Sync with external prompt changes
  useEffect(() => {
    if (initialPrompt && state.lastEditSource === null) {
      dispatch({ type: 'SET_PROMPT', prompt: initialPrompt });
    }
  }, [initialPrompt]);

  // Get field value with proper type handling
  const getFieldValueFn = useCallback(
    (section: SchemaSection, field: SchemaField): unknown => {
      return getFieldValue(state.prompt, section, field);
    },
    [state.prompt]
  );

  // Update a field from UI control
  const updateField = useCallback(
    (sectionId: string, fieldKey: string, value: unknown) => {
      // Find the field to check if we need to format the value
      const section = FIBO_SCHEMA.find((s) => s.id === sectionId);
      const field = section?.fields.find((f) => f.key === fieldKey);

      let formattedValue = value;
      if (field) {
        formattedValue = formatFieldValue(field, value);
      }

      dispatch({
        type: 'UPDATE_FIELD',
        sectionId,
        fieldKey,
        value: formattedValue,
      });
    },
    []
  );

  // Update raw JSON
  const updateJson = useCallback((json: string) => {
    dispatch({ type: 'UPDATE_RAW_JSON', json });
  }, []);

  // Format JSON (prettify after editing)
  const formatJson = useCallback(() => {
    if (state.isJsonValid) {
      dispatch({ type: 'SET_PROMPT', prompt: state.prompt });
    }
  }, [state.isJsonValid, state.prompt]);

  // Set entire prompt
  const setPrompt = useCallback((prompt: FIBOStructuredPrompt) => {
    dispatch({ type: 'SET_PROMPT', prompt });
  }, []);

  // Reset to defaults
  const reset = useCallback(() => {
    dispatch({ type: 'RESET_TO_DEFAULT' });
  }, []);

  return {
    state,
    schema: FIBO_SCHEMA,
    getFieldValue: getFieldValueFn,
    updateField,
    updateJson,
    formatJson,
    setPrompt,
    reset,
    isValid: state.isJsonValid,
    jsonError: state.jsonError,
    lastEditSource: state.lastEditSource,
  };
}
