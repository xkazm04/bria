/**
 * Prompt Enhancement Pipeline Store
 *
 * Manages prompt enhancers and executes them in a deterministic order
 * with priority controls and category locking.
 */

import { create } from 'zustand';
import type { FIBOStructuredPrompt } from '../types';
import type {
  PromptEnhancementStore,
  PromptEnhancer,
  EnhancerConfig,
  EnhancerContext,
  PipelineConfig,
  PipelineResult,
  EnhancementCategory,
} from './types';
import { DEFAULT_PIPELINE_CONFIG, ENHANCER_PRIORITIES } from './types';
import { clonePrompt, mergeKeywords } from './utils';

// ==================== Storage Keys ====================

const STORAGE_KEY = 'bria-prompt-enhancement-config';

// ==================== Initial State ====================

const initialState = {
  enhancers: new Map<string, PromptEnhancer>(),
  executionOrder: [] as string[],
  pipelineConfig: { ...DEFAULT_PIPELINE_CONFIG },
  enabled: true,
};

// ==================== Store ====================

export const usePromptEnhancementStore = create<PromptEnhancementStore>((set, get) => ({
  ...initialState,

  // ==================== Enhancer Management ====================

  registerEnhancer: (enhancer: PromptEnhancer) => {
    set((state) => {
      const newEnhancers = new Map(state.enhancers);
      newEnhancers.set(enhancer.id, enhancer);

      // Recalculate execution order based on priority
      const allEnhancers = Array.from(newEnhancers.values());
      const newOrder = allEnhancers
        .sort((a, b) => a.config.priority - b.config.priority)
        .map((e) => e.id);

      return {
        enhancers: newEnhancers,
        executionOrder: newOrder,
      };
    });
  },

  unregisterEnhancer: (id: string) => {
    set((state) => {
      const newEnhancers = new Map(state.enhancers);
      newEnhancers.delete(id);

      return {
        enhancers: newEnhancers,
        executionOrder: state.executionOrder.filter((eid) => eid !== id),
      };
    });
  },

  updateEnhancerConfig: (id: string, config: Partial<EnhancerConfig>) => {
    set((state) => {
      const enhancer = state.enhancers.get(id);
      if (!enhancer) return state;

      const updatedEnhancer: PromptEnhancer = {
        ...enhancer,
        config: { ...enhancer.config, ...config },
      };

      const newEnhancers = new Map(state.enhancers);
      newEnhancers.set(id, updatedEnhancer);

      // Recalculate execution order if priority changed
      let newOrder = state.executionOrder;
      if (config.priority !== undefined) {
        const allEnhancers = Array.from(newEnhancers.values());
        newOrder = allEnhancers
          .sort((a, b) => a.config.priority - b.config.priority)
          .map((e) => e.id);
      }

      return {
        enhancers: newEnhancers,
        executionOrder: newOrder,
      };
    });
  },

  setExecutionOrder: (order: string[]) => {
    set({ executionOrder: order });
  },

  // ==================== Pipeline Configuration ====================

  updatePipelineConfig: (config: Partial<PipelineConfig>) => {
    set((state) => ({
      pipelineConfig: { ...state.pipelineConfig, ...config },
    }));
  },

  setEnabled: (enabled: boolean) => {
    set({ enabled });
  },

  // ==================== Pipeline Execution ====================

  enhance: (prompt: FIBOStructuredPrompt): PipelineResult => {
    const state = get();

    // If pipeline is disabled, return original prompt
    if (!state.enabled) {
      return {
        prompt,
        keywords: [],
        negativeKeywords: [],
        appliedEnhancers: [],
        modifiedCategories: [],
      };
    }

    // Initialize context
    const context: EnhancerContext = {
      originalPrompt: clonePrompt(prompt),
      modifiedCategories: new Set<EnhancementCategory>(),
      accumulatedKeywords: [],
      accumulatedNegativeKeywords: [],
    };

    // Execute enhancers in order
    let currentPrompt = clonePrompt(prompt);
    const appliedEnhancers: string[] = [];
    const allModifiedCategories: EnhancementCategory[] = [];

    for (const enhancerId of state.executionOrder) {
      const enhancer = state.enhancers.get(enhancerId);

      // Skip if enhancer doesn't exist, is disabled, or isn't ready
      if (!enhancer || !enhancer.config.enabled || !enhancer.isReady()) {
        continue;
      }

      // Apply enhancer
      const result = enhancer.apply(currentPrompt, context);

      // Update current prompt
      currentPrompt = result.prompt;

      // Track applied enhancer
      appliedEnhancers.push(enhancerId);

      // Update context with modified categories
      for (const category of result.modifiedCategories) {
        context.modifiedCategories.add(category);
        if (!allModifiedCategories.includes(category)) {
          allModifiedCategories.push(category);
        }
      }

      // Accumulate keywords
      context.accumulatedKeywords.push(...result.addedKeywords);
      context.accumulatedNegativeKeywords.push(...result.addedNegativeKeywords);
    }

    // Apply global strength modifier if < 1.0
    // (This would require blending with original, currently we keep full result)

    return {
      prompt: currentPrompt,
      keywords: mergeKeywords(context.accumulatedKeywords),
      negativeKeywords: mergeKeywords(context.accumulatedNegativeKeywords),
      appliedEnhancers,
      modifiedCategories: allModifiedCategories,
    };
  },

  // ==================== Getters ====================

  getActiveEnhancers: () => {
    const state = get();
    return state.executionOrder
      .map((id) => state.enhancers.get(id))
      .filter((e): e is PromptEnhancer => e !== undefined && e.config.enabled && e.isReady());
  },

  getCombinedKeywords: () => {
    const state = get();
    const allKeywords: string[][] = [];

    for (const enhancer of state.enhancers.values()) {
      if (enhancer.config.enabled && enhancer.isReady()) {
        allKeywords.push(enhancer.getStyleKeywords());
      }
    }

    return mergeKeywords(...allKeywords);
  },

  getCombinedNegativeKeywords: () => {
    const state = get();
    const allKeywords: string[][] = [];

    for (const enhancer of state.enhancers.values()) {
      if (enhancer.config.enabled && enhancer.isReady()) {
        allKeywords.push(enhancer.getNegativeKeywords());
      }
    }

    return mergeKeywords(...allKeywords);
  },
}));

// ==================== Selector Hooks ====================

export const useActiveEnhancers = () => {
  return usePromptEnhancementStore((state) => state.getActiveEnhancers());
};

export const usePipelineConfig = () => {
  return usePromptEnhancementStore((state) => state.pipelineConfig);
};

export const useIsPipelineEnabled = () => {
  return usePromptEnhancementStore((state) => state.enabled);
};

export const useEnhancerById = (id: string) => {
  return usePromptEnhancementStore((state) => state.enhancers.get(id));
};

export const useExecutionOrder = () => {
  return usePromptEnhancementStore((state) => state.executionOrder);
};
