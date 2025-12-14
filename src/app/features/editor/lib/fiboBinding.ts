/**
 * Bidirectional JSON-UI Binding Layer for FIBO Parameters
 *
 * This layer synchronizes UI control states with the underlying JSON structure.
 * Changes to either UI controls or the raw JSON are reflected instantly in both views.
 */

import type { FIBOStructuredPrompt } from '@/lib/types';
import {
  FIBO_SCHEMA,
  createDefaultPrompt,
  getValueAtPath,
  setValueAtPath,
  type SchemaSection,
  type SchemaField,
} from './fiboSchema';

// ==================== Binding State Types ====================

export interface BindingState {
  prompt: FIBOStructuredPrompt;
  rawJson: string;
  isJsonValid: boolean;
  jsonError: string | null;
  lastEditSource: 'ui' | 'json' | null;
}

export interface BindingActions {
  // UI-driven updates
  updateField: (sectionId: string, fieldKey: string, value: unknown) => void;
  updateNestedField: (path: string[], key: string, value: unknown) => void;

  // JSON-driven updates
  updateRawJson: (json: string) => void;

  // Bulk updates
  setPrompt: (prompt: FIBOStructuredPrompt) => void;
  resetToDefault: () => void;

  // Validation
  validateJson: (json: string) => { valid: boolean; error: string | null };
}

// ==================== Binding Utilities ====================

/**
 * Parse raw JSON string to FIBOStructuredPrompt
 */
export function parseJsonToPrompt(
  json: string
): { prompt: FIBOStructuredPrompt | null; error: string | null } {
  try {
    const parsed = JSON.parse(json);
    // Basic validation - check for required fields
    if (typeof parsed !== 'object' || parsed === null) {
      return { prompt: null, error: 'Invalid JSON: must be an object' };
    }
    // Merge with defaults to ensure all required fields exist
    const prompt = mergeWithDefaults(parsed);
    return { prompt, error: null };
  } catch (e) {
    return {
      prompt: null,
      error: e instanceof Error ? e.message : 'Invalid JSON syntax',
    };
  }
}

/**
 * Merge partial prompt with defaults
 */
export function mergeWithDefaults(
  partial: Partial<FIBOStructuredPrompt>
): FIBOStructuredPrompt {
  const defaults = createDefaultPrompt();
  return {
    ...defaults,
    ...partial,
    photographic_characteristics: {
      ...defaults.photographic_characteristics,
      ...(partial.photographic_characteristics || {}),
    },
    lighting: {
      ...defaults.lighting,
      ...(partial.lighting || {}),
    },
    aesthetics: {
      ...defaults.aesthetics,
      ...(partial.aesthetics || {}),
    },
  };
}

/**
 * Format prompt as pretty-printed JSON
 */
export function formatPromptAsJson(prompt: FIBOStructuredPrompt): string {
  return JSON.stringify(prompt, null, 2);
}

/**
 * Create initial binding state
 */
export function createInitialBindingState(
  initialPrompt?: FIBOStructuredPrompt | null
): BindingState {
  const prompt = initialPrompt || createDefaultPrompt();
  return {
    prompt,
    rawJson: formatPromptAsJson(prompt),
    isJsonValid: true,
    jsonError: null,
    lastEditSource: null,
  };
}

// ==================== Binding Reducer ====================

export type BindingAction =
  | { type: 'UPDATE_FIELD'; sectionId: string; fieldKey: string; value: unknown }
  | { type: 'UPDATE_NESTED_FIELD'; path: string[]; key: string; value: unknown }
  | { type: 'UPDATE_RAW_JSON'; json: string }
  | { type: 'SET_PROMPT'; prompt: FIBOStructuredPrompt }
  | { type: 'RESET_TO_DEFAULT' };

export function bindingReducer(
  state: BindingState,
  action: BindingAction
): BindingState {
  switch (action.type) {
    case 'UPDATE_FIELD': {
      // Find the section to get the path
      const section = FIBO_SCHEMA.find((s) => s.id === action.sectionId);
      if (!section) return state;

      const newPrompt = setValueAtPath(
        state.prompt as unknown as Record<string, unknown>,
        section.path,
        action.fieldKey,
        action.value
      ) as unknown as FIBOStructuredPrompt;

      return {
        prompt: newPrompt,
        rawJson: formatPromptAsJson(newPrompt),
        isJsonValid: true,
        jsonError: null,
        lastEditSource: 'ui',
      };
    }

    case 'UPDATE_NESTED_FIELD': {
      const newPrompt = setValueAtPath(
        state.prompt as unknown as Record<string, unknown>,
        action.path,
        action.key,
        action.value
      ) as unknown as FIBOStructuredPrompt;

      return {
        prompt: newPrompt,
        rawJson: formatPromptAsJson(newPrompt),
        isJsonValid: true,
        jsonError: null,
        lastEditSource: 'ui',
      };
    }

    case 'UPDATE_RAW_JSON': {
      const { prompt, error } = parseJsonToPrompt(action.json);

      if (prompt) {
        return {
          prompt,
          rawJson: action.json, // Keep the raw input for editing
          isJsonValid: true,
          jsonError: null,
          lastEditSource: 'json',
        };
      }

      // Invalid JSON - keep old prompt but update rawJson for editing
      return {
        ...state,
        rawJson: action.json,
        isJsonValid: false,
        jsonError: error,
        lastEditSource: 'json',
      };
    }

    case 'SET_PROMPT': {
      return {
        prompt: action.prompt,
        rawJson: formatPromptAsJson(action.prompt),
        isJsonValid: true,
        jsonError: null,
        lastEditSource: null,
      };
    }

    case 'RESET_TO_DEFAULT': {
      const defaultPrompt = createDefaultPrompt();
      return {
        prompt: defaultPrompt,
        rawJson: formatPromptAsJson(defaultPrompt),
        isJsonValid: true,
        jsonError: null,
        lastEditSource: null,
      };
    }

    default:
      return state;
  }
}

// ==================== Field Value Getters ====================

/**
 * Get the current value for a specific field from the prompt
 */
export function getFieldValue(
  prompt: FIBOStructuredPrompt,
  section: SchemaSection,
  field: SchemaField
): unknown {
  const value = getValueAtPath(
    prompt as unknown as Record<string, unknown>,
    section.path,
    field.key
  );

  // Handle slider fields with parseValue
  if (field.type === 'slider' && field.sliderConfig?.parseValue && typeof value === 'string') {
    return field.sliderConfig.parseValue(value);
  }

  return value ?? field.defaultValue;
}

/**
 * Format field value for display/storage
 */
export function formatFieldValue(
  field: SchemaField,
  value: unknown
): unknown {
  // Handle slider fields with formatValue
  if (field.type === 'slider' && field.sliderConfig?.formatValue && typeof value === 'number') {
    return field.sliderConfig.formatValue(value);
  }

  return value;
}

// ==================== JSON Diff Utilities ====================

/**
 * Get the differences between two prompts
 */
export function getPromptDiff(
  oldPrompt: FIBOStructuredPrompt,
  newPrompt: FIBOStructuredPrompt
): Map<string, { old: unknown; new: unknown }> {
  const diff = new Map<string, { old: unknown; new: unknown }>();

  for (const section of FIBO_SCHEMA) {
    for (const field of section.fields) {
      const oldValue = getValueAtPath(
        oldPrompt as unknown as Record<string, unknown>,
        section.path,
        field.key
      );
      const newValue = getValueAtPath(
        newPrompt as unknown as Record<string, unknown>,
        section.path,
        field.key
      );

      if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
        const path = [...section.path, field.key].join('.');
        diff.set(path, { old: oldValue, new: newValue });
      }
    }
  }

  return diff;
}
