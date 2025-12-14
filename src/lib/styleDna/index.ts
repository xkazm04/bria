/**
 * Style DNA Module
 *
 * Learns visual identity from reference images and applies it
 * consistently across all AI operations
 */

// Types
export type {
  StyleDNA,
  ReferenceImageAnalysis,
  ColorGradingCurve,
  CompositionPreference,
  LightingTendency,
  AestheticChoice,
  StyleDNAApplicationSettings,
  StyleDNAState,
  StyleDNAActions,
  StyleDNAStore,
  StyleDNATrainingStatus,
  StyleDNAAnalysisProgress,
} from './types';

export {
  DEFAULT_APPLICATION_SETTINGS,
  DEFAULT_COLOR_GRADING,
  DEFAULT_COMPOSITION,
  DEFAULT_LIGHTING_TENDENCY,
  DEFAULT_AESTHETIC_CHOICE,
  EMPTY_STYLE_DNA,
} from './types';

// Store
export {
  useStyleDNAStore,
  useActiveStyleDNA,
  useStyleDNAs,
  useStyleDNAApplicationSettings,
  useIsStyleDNAEnabled,
  useAnalysisProgress,
} from './store';

// Extraction
export {
  analyzeReferenceImage,
  analyzeAllReferenceImages,
  recomputeAggregatedPatterns,
} from './extraction';
