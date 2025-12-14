/**
 * Custom React Hooks
 */

export { useFiboInspire } from './useFiboInspire';
export { useTraining, type TrainingProject, type IPType, type TrainingStatus, type CreateTrainingParams, type GenerateWithModelParams } from './useTraining';
export { useAIMagic, type AIFeatureId } from './useAIMagic';
export { useTrackedAIMagic } from './useTrackedAIMagic';
export { useStyleDNAPrompt, enhancePromptWithStyleDNA, buildNegativePrompt, type StyleDNAPromptResult } from './useStyleDNAPrompt';

// Unified prompt enhancement (replaces separate Brand Kit and Style DNA hooks)
export {
  usePromptEnhancement,
  enhanceTextPromptWithKeywords,
  buildCombinedNegativePrompt,
  type UsePromptEnhancementResult,
} from './usePromptEnhancement';







