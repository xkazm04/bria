/**
 * React Hook for the Transformation System
 *
 * Provides an easy-to-use interface for managing transformation stacks,
 * applying transformations, and handling user presets.
 */

import { useState, useCallback, useEffect, useMemo } from 'react';
import type { FIBOStructuredPrompt } from '@/lib/types';
import {
  type Transformation,
  type TransformationStack,
  type TransformationCategory,
  type GenerationSettings,
  getAllTransformations,
  getTransformationById,
  getTransformationsByCategory,
  applyTransformationStack,
  composeTransformations,
  interpolateTransformations,
  createUserPreset,
  deleteUserPreset,
  loadUserPresets,
  exportUserPresets,
  importUserPresets,
} from '../lib/transformations';

// ==================== Types ====================

export interface UseTransformationsOptions {
  /** Initial transformation IDs to select */
  initialSelections?: string[];
  /** Initial mode */
  initialMode?: 'stack' | 'blend';
  /** Callback when transformations are applied */
  onApply?: (
    prompt: FIBOStructuredPrompt,
    settings: GenerationSettings
  ) => void;
}

export interface UseTransformationsReturn {
  // State
  selectedIds: string[];
  weights: Record<string, number>;
  mode: 'stack' | 'blend';
  selectedTransformations: Transformation[];

  // Categorized transformations
  styleTransformations: Transformation[];
  cameraTransformations: Transformation[];
  lightingTransformations: Transformation[];
  moodTransformations: Transformation[];
  userTransformations: Transformation[];
  allTransformations: Transformation[];

  // Preview
  previewStack: TransformationStack;
  previewResult: {
    prompt: FIBOStructuredPrompt;
    settings: GenerationSettings;
  } | null;

  // Actions
  selectTransformation: (id: string) => void;
  deselectTransformation: (id: string) => void;
  toggleTransformation: (id: string) => void;
  clearSelections: () => void;
  setSelections: (ids: string[]) => void;

  // Weight management
  setWeight: (id: string, weight: number) => void;
  resetWeights: () => void;

  // Mode
  setMode: (mode: 'stack' | 'blend') => void;
  toggleMode: () => void;

  // Apply
  applyTransformations: (basePrompt: FIBOStructuredPrompt) => {
    prompt: FIBOStructuredPrompt;
    settings: GenerationSettings;
  };

  // User presets
  saveAsPreset: (
    name: string,
    description: string,
    basePrompt: FIBOStructuredPrompt
  ) => Transformation;
  deletePreset: (id: string) => boolean;
  exportPresets: () => string;
  importPresets: (json: string) => Transformation[];
  reloadUserPresets: () => void;

  // Utilities
  getTransformationById: (id: string) => Transformation | undefined;
  searchTransformations: (query: string) => Transformation[];
}

// ==================== Hook Implementation ====================

export function useTransformations(
  options: UseTransformationsOptions = {}
): UseTransformationsReturn {
  const { initialSelections = [], initialMode = 'stack', onApply } = options;

  // Core state
  const [selectedIds, setSelectedIds] = useState<string[]>(initialSelections);
  const [weights, setWeights] = useState<Record<string, number>>({});
  const [mode, setMode] = useState<'stack' | 'blend'>(initialMode);
  const [userPresetsVersion, setUserPresetsVersion] = useState(0);

  // Load user presets on mount
  useEffect(() => {
    loadUserPresets();
  }, []);

  // Memoized categorized transformations
  const styleTransformations = useMemo(
    () => getTransformationsByCategory('style'),
    [userPresetsVersion]
  );

  const cameraTransformations = useMemo(
    () => getTransformationsByCategory('camera'),
    [userPresetsVersion]
  );

  const lightingTransformations = useMemo(
    () => getTransformationsByCategory('lighting'),
    [userPresetsVersion]
  );

  const moodTransformations = useMemo(
    () => getTransformationsByCategory('mood'),
    [userPresetsVersion]
  );

  const userTransformations = useMemo(
    () => getTransformationsByCategory('user'),
    [userPresetsVersion]
  );

  const allTransformations = useMemo(
    () => getAllTransformations(),
    [userPresetsVersion]
  );

  // Selected transformations as objects
  const selectedTransformations = useMemo(
    () =>
      selectedIds
        .map((id) => getTransformationById(id))
        .filter((t): t is Transformation => t !== undefined),
    [selectedIds]
  );

  // Preview stack
  const previewStack = useMemo<TransformationStack>(
    () => ({
      transformationIds: selectedIds,
      weights: mode === 'blend' ? weights : undefined,
      useInterpolation: mode === 'blend',
    }),
    [selectedIds, weights, mode]
  );

  // Selection actions
  const selectTransformation = useCallback((id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev;
      return [...prev, id];
    });
  }, []);

  const deselectTransformation = useCallback((id: string) => {
    setSelectedIds((prev) => prev.filter((i) => i !== id));
    setWeights((prev) => {
      const newWeights = { ...prev };
      delete newWeights[id];
      return newWeights;
    });
  }, []);

  const toggleTransformation = useCallback((id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((i) => i !== id);
      }
      return [...prev, id];
    });
  }, []);

  const clearSelections = useCallback(() => {
    setSelectedIds([]);
    setWeights({});
  }, []);

  const setSelections = useCallback((ids: string[]) => {
    setSelectedIds(ids);
  }, []);

  // Weight management
  const setWeight = useCallback((id: string, weight: number) => {
    setWeights((prev) => ({ ...prev, [id]: Math.max(0, Math.min(1, weight)) }));
  }, []);

  const resetWeights = useCallback(() => {
    const defaultWeight = selectedIds.length > 0 ? 1 / selectedIds.length : 1;
    const newWeights: Record<string, number> = {};
    for (const id of selectedIds) {
      newWeights[id] = defaultWeight;
    }
    setWeights(newWeights);
  }, [selectedIds]);

  // Mode management
  const toggleMode = useCallback(() => {
    setMode((prev) => (prev === 'stack' ? 'blend' : 'stack'));
  }, []);

  // Apply transformations
  const applyTransformations = useCallback(
    (basePrompt: FIBOStructuredPrompt) => {
      const result = applyTransformationStack(basePrompt, previewStack);
      onApply?.(result.prompt, result.settings);
      return result;
    },
    [previewStack, onApply]
  );

  // Preview result
  const previewResult = useMemo(() => {
    if (selectedIds.length === 0) return null;
    // We need a base prompt for preview, so we'll use a minimal default
    // In practice, this should be computed with the actual base prompt
    return null; // Preview is computed in applyTransformations with actual base
  }, [selectedIds]);

  // User preset management
  const saveAsPreset = useCallback(
    (
      name: string,
      description: string,
      basePrompt: FIBOStructuredPrompt
    ): Transformation => {
      const { prompt, settings } = applyTransformationStack(basePrompt, previewStack);
      const preset = createUserPreset(
        name,
        description,
        prompt as Partial<FIBOStructuredPrompt>,
        settings,
        selectedIds
      );
      setUserPresetsVersion((v) => v + 1);
      return preset;
    },
    [previewStack, selectedIds]
  );

  const deletePreset = useCallback((id: string): boolean => {
    const result = deleteUserPreset(id);
    if (result) {
      setSelectedIds((prev) => prev.filter((i) => i !== id));
      setUserPresetsVersion((v) => v + 1);
    }
    return result;
  }, []);

  const handleExportPresets = useCallback((): string => {
    return exportUserPresets();
  }, []);

  const handleImportPresets = useCallback((json: string): Transformation[] => {
    const imported = importUserPresets(json);
    setUserPresetsVersion((v) => v + 1);
    return imported;
  }, []);

  const reloadUserPresets = useCallback(() => {
    loadUserPresets();
    setUserPresetsVersion((v) => v + 1);
  }, []);

  // Search
  const searchTransformations = useCallback(
    (query: string): Transformation[] => {
      const lowerQuery = query.toLowerCase();
      return allTransformations.filter(
        (t) =>
          t.name.toLowerCase().includes(lowerQuery) ||
          t.description.toLowerCase().includes(lowerQuery) ||
          t.tags?.some((tag) => tag.toLowerCase().includes(lowerQuery))
      );
    },
    [allTransformations]
  );

  return {
    // State
    selectedIds,
    weights,
    mode,
    selectedTransformations,

    // Categorized
    styleTransformations,
    cameraTransformations,
    lightingTransformations,
    moodTransformations,
    userTransformations,
    allTransformations,

    // Preview
    previewStack,
    previewResult,

    // Selection actions
    selectTransformation,
    deselectTransformation,
    toggleTransformation,
    clearSelections,
    setSelections,

    // Weight management
    setWeight,
    resetWeights,

    // Mode
    setMode,
    toggleMode,

    // Apply
    applyTransformations,

    // User presets
    saveAsPreset,
    deletePreset,
    exportPresets: handleExportPresets,
    importPresets: handleImportPresets,
    reloadUserPresets,

    // Utilities
    getTransformationById,
    searchTransformations,
  };
}

export default useTransformations;
