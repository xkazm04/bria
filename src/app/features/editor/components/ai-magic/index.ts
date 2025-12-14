/**
 * AI Magic Components
 *
 * Note: AIFeatureCard has been replaced by UnifiedCard from @/components/ui/UnifiedCard.
 * All AI feature cards now use the unified card component directly.
 */

export { AIMagicPanel } from './AIMagicPanel';
export { SceneDirectorCard } from './SceneDirectorCard';
export { ProductPhotographerCard } from './ProductPhotographerCard';
export { CleanupWizardCard } from './CleanupWizardCard';
export { MoodTransformerCard } from './MoodTransformerCard';
export { VariationsCard } from './VariationsCard';

// Re-export UnifiedCard types for backward compatibility
export type {
  PreviewProps,
  ControlsProps,
  ErrorDisplayProps,
  ActionButtonProps,
  InfoTextProps,
  ResultsGridProps,
  SectionProps,
} from '@/components/ui/UnifiedCard';






