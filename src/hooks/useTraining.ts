/**
 * Hook for Bria Tailored Generation (Training)
 * 
 * Manages training projects, datasets, and model generation
 */

import { useState, useCallback, useEffect, useRef } from 'react';

// ==================== Types ====================

export type IPType =
  | 'multi_object_set'
  | 'defined_character'
  | 'character_variants'
  | 'stylized_scene'
  | 'object_variants'
  | 'icons'
  | 'other';

export type TrainingStatus =
  | 'Created'
  | 'InProgress'
  | 'Completed'
  | 'Failed'
  | 'Stopping'
  | 'Stopped';

export interface TrainingProject {
  id: string;
  name: string;
  description?: string;
  ipType: IPType;
  status: TrainingStatus;
  progress?: number;
  createdAt: string;
  modelId?: string;
  generationPrefix?: string;
}

export interface TrainingDataset {
  id: string;
  projectId: string;
  name: string;
  imageCount: number;
  status: 'draft' | 'completed';
  captionPrefix?: string;
}

export interface CreateTrainingParams {
  projectName: string;
  datasetName?: string;
  ipType: IPType;
  imageUrls: string[];
  trainingVersion: 'light' | 'max';
}

export interface GenerateWithModelParams {
  modelId: string;
  prompt: string;
  seed?: number;
  aspectRatio?: string;
  includeGenerationPrefix?: boolean;
}

interface TrainingState {
  projects: TrainingProject[];
  isLoading: boolean;
  error: string | null;
  activeTrainingId: string | null;
}

// ==================== Hook ====================

export function useTraining() {
  const [state, setState] = useState<TrainingState>({
    projects: [],
    isLoading: false,
    error: null,
    activeTrainingId: null,
  });

  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  /**
   * Fetch all training projects
   */
  const fetchProjects = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await fetch('/api/fibo/training');
      
      if (!response.ok) {
        throw new Error('Failed to fetch projects');
      }

      const data = await response.json();
      
      setState((prev) => ({
        ...prev,
        isLoading: false,
        projects: data.projects || [],
      }));

      return data.projects;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch projects';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: message,
      }));
      return [];
    }
  }, []);

  /**
   * Start a new training workflow
   */
  const startTraining = useCallback(async (params: CreateTrainingParams) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await fetch('/api/fibo/training', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to start training');
      }

      const result = await response.json();

      // Add to projects list
      const newProject: TrainingProject = {
        id: result.projectId,
        name: params.projectName,
        ipType: params.ipType,
        status: 'InProgress',
        progress: 0,
        createdAt: new Date().toISOString(),
        modelId: result.modelId,
      };

      setState((prev) => ({
        ...prev,
        isLoading: false,
        projects: [newProject, ...prev.projects],
        activeTrainingId: result.modelId,
      }));

      // Start polling for status
      startPolling(result.modelId);

      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Training failed to start';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: message,
      }));
      throw error;
    }
  }, []);

  /**
   * Check training status for a model
   */
  const checkStatus = useCallback(async (modelId: string) => {
    try {
      const response = await fetch(`/api/fibo/training/${modelId}`);
      
      if (!response.ok) {
        throw new Error('Failed to check status');
      }

      const status = await response.json();

      // Update project in state
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((project) =>
          project.modelId === modelId
            ? {
                ...project,
                status: status.status,
                progress: status.progress,
                generationPrefix: status.generationPrefix,
              }
            : project
        ),
      }));

      // Stop polling if training is complete
      if (['Completed', 'Failed', 'Stopped'].includes(status.status)) {
        stopPolling();
        setState((prev) => ({ ...prev, activeTrainingId: null }));
      }

      return status;
    } catch (error) {
      console.error('Status check failed:', error);
      return null;
    }
  }, []);

  /**
   * Generate image with a trained model
   */
  const generateWithModel = useCallback(async (params: GenerateWithModelParams) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await fetch(`/api/fibo/training/${params.modelId}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: params.prompt,
          seed: params.seed,
          aspectRatio: params.aspectRatio,
          includeGenerationPrefix: params.includeGenerationPrefix ?? true,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Generation failed');
      }

      const result = await response.json();

      setState((prev) => ({ ...prev, isLoading: false }));

      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Generation failed';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: message,
      }));
      throw error;
    }
  }, []);

  /**
   * Stop training for a model
   */
  const stopTraining = useCallback(async (modelId: string) => {
    try {
      const response = await fetch(`/api/fibo/training/${modelId}/stop`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to stop training');
      }

      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((project) =>
          project.modelId === modelId
            ? { ...project, status: 'Stopping' as TrainingStatus }
            : project
        ),
      }));

      return true;
    } catch (error) {
      console.error('Failed to stop training:', error);
      return false;
    }
  }, []);

  /**
   * Delete a project
   */
  const deleteProject = useCallback(async (projectId: string) => {
    try {
      const response = await fetch(`/api/fibo/training/${projectId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete project');
      }

      setState((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== projectId),
      }));

      return true;
    } catch (error) {
      console.error('Failed to delete project:', error);
      return false;
    }
  }, []);

  // ==================== Polling ====================

  const startPolling = useCallback((modelId: string) => {
    stopPolling(); // Clear any existing polling

    pollingRef.current = setInterval(() => {
      checkStatus(modelId);
    }, 10000); // Poll every 10 seconds
  }, [checkStatus]);

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopPolling();
    };
  }, [stopPolling]);

  // Resume polling for active training on mount
  useEffect(() => {
    if (state.activeTrainingId) {
      startPolling(state.activeTrainingId);
    }
  }, [state.activeTrainingId, startPolling]);

  return {
    ...state,
    fetchProjects,
    startTraining,
    checkStatus,
    generateWithModel,
    stopTraining,
    deleteProject,
  };
}

export default useTraining;







