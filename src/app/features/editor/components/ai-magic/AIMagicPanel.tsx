'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Wand2,
  Clapperboard,
  Camera,
  Eraser,
  Palette,
  RefreshCw,
  ChevronLeft,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AnimatedProgressRing } from '@/components/ui/AnimatedProgressRing';
import { SceneDirectorCard } from './SceneDirectorCard';
import { ProductPhotographerCard } from './ProductPhotographerCard';
import { CleanupWizardCard } from './CleanupWizardCard';
import { MoodTransformerCard } from './MoodTransformerCard';
import { VariationsCard } from './VariationsCard';
import {
  RecipeGallery,
  SaveRecipeDialog,
  RecipeQuickApply,
} from '../recipes';
import { useRecipesStore, type Recipe } from '../../lib/recipes';
import type { AIFeatureId } from '@/hooks/useAIMagic';
import type { FIBOStructuredPrompt } from '@/lib/types';
import {
  featureGradients,
  borderColors,
  backgroundColors,
  textColors,
  semanticColors,
} from '@/lib/design/tokens';

// ==================== Types ====================

interface AIMagicPanelProps {
  isOpen: boolean;
  onClose: () => void;
  currentImageUrl: string | null;
  structuredPrompt?: FIBOStructuredPrompt | null;
  onImageGenerated: (imageUrl: string, label?: string) => void;
}

interface FeatureConfig {
  id: AIFeatureId;
  name: string;
  icon: React.ElementType;
  description: string;
  color: string;
  requiresImage: boolean;
}

// ==================== Constants ====================

const FEATURES: FeatureConfig[] = [
  {
    id: 'scene-director',
    name: 'Scene Director',
    icon: Clapperboard,
    description: 'Describe a scene, get a polished image',
    color: featureGradients.sceneDirector,
    requiresImage: false,
  },
  {
    id: 'product-photographer',
    name: 'Product Shots',
    icon: Camera,
    description: 'Professional product photography',
    color: featureGradients.product,
    requiresImage: true,
  },
  {
    id: 'cleanup-wizard',
    name: 'Cleanup Wizard',
    icon: Eraser,
    description: 'Remove unwanted elements',
    color: featureGradients.cleanup,
    requiresImage: true,
  },
  {
    id: 'mood-transformer',
    name: 'Mood Transform',
    icon: Palette,
    description: 'Change the mood & atmosphere',
    color: featureGradients.mood,
    requiresImage: true,
  },
  {
    id: 'variations',
    name: 'Variations',
    icon: RefreshCw,
    description: 'Generate 6 unique variations',
    color: featureGradients.variations,
    requiresImage: true,
  },
];

// ==================== Component ====================

export function AIMagicPanel({
  isOpen,
  onClose,
  currentImageUrl,
  structuredPrompt,
  onImageGenerated,
}: AIMagicPanelProps) {
  const [activeFeature, setActiveFeature] = useState<AIFeatureId | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { openGallery, applyRecipe } = useRecipesStore();

  const handleBack = useCallback(() => {
    setActiveFeature(null);
  }, []);

  const handleFeatureSelect = useCallback((feature: FeatureConfig) => {
    if (feature.requiresImage && !currentImageUrl) {
      return; // Disabled
    }
    setActiveFeature(feature.id);
  }, [currentImageUrl]);

  // Handle recipe application
  const handleApplyRecipe = useCallback((recipe: Recipe) => {
    // If recipe has AI feature settings, activate that feature
    if (recipe.aiFeatureSettings) {
      setActiveFeature(recipe.aiFeatureSettings.featureId);
    }
    // The recipe settings will be applied by the respective feature card
    // via the recipe store's applyRecipe action which was already called
  }, []);

  const activeConfig = FEATURES.find(f => f.id === activeFeature);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={cn('fixed right-0 top-0 bottom-0 z-50 w-80 shadow-2xl flex flex-col', backgroundColors.surface)}
          >
            {/* Header */}
            <div className={cn(
              'flex items-center justify-between px-4 py-3 border-b',
              'bg-gradient-to-r',
              activeConfig ? activeConfig.color : featureGradients.aiMagic,
              textColors.inverted
            )}>
              <div className="flex items-center gap-2">
                {activeFeature ? (
                  <button
                    onClick={handleBack}
                    className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                    data-testid="ai-magic-back-btn"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                ) : (
                  <Wand2 className="w-5 h-5" />
                )}
                <div>
                  <h2 className="font-semibold text-sm">
                    {activeConfig ? activeConfig.name : 'AI Magic'}
                  </h2>
                  {!activeFeature && (
                    <p className="text-xs opacity-80">One-click intelligent features</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1">
                {/* Recipe Library Button */}
                {!activeFeature && (
                  <button
                    onClick={openGallery}
                    className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                    title="Recipe Library"
                    data-testid="ai-magic-recipe-library-btn"
                  >
                    <BookOpen className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                  data-testid="ai-magic-close-btn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
              <AnimatePresence mode="wait">
                {!activeFeature ? (
                  // Feature Selection Grid with Quick Recipes
                  <motion.div
                    key="grid"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-4"
                  >
                    {/* Quick Recipes Section */}
                    <RecipeQuickApply
                      currentImageUrl={currentImageUrl}
                      onApplyRecipe={handleApplyRecipe}
                      onOpenGallery={openGallery}
                      maxVisible={3}
                    />

                    {/* Divider */}
                    <div className="relative">
                      <div className={cn('absolute inset-0 flex items-center')}>
                        <div className={cn('w-full border-t', borderColors.tertiary)} />
                      </div>
                      <div className="relative flex justify-center">
                        <span className={cn('px-2 text-[10px] font-medium', backgroundColors.surface, textColors.muted)}>
                          or create new
                        </span>
                      </div>
                    </div>

                    {/* AI Features Grid */}
                    <div className="space-y-2">
                      {FEATURES.map((feature) => {
                        const isDisabled = feature.requiresImage && !currentImageUrl;
                        const Icon = feature.icon;

                        return (
                          <button
                            key={feature.id}
                            onClick={() => handleFeatureSelect(feature)}
                            disabled={isDisabled}
                            className={cn(
                              'w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left group',
                              isDisabled
                                ? cn(semanticColors.disabled.border, semanticColors.disabled.bg, 'cursor-not-allowed', semanticColors.disabled.opacity)
                                : cn(borderColors.primary, backgroundColors.surface, 'hover:border-gray-300 hover:shadow-md')
                            )}
                            data-testid={`ai-magic-feature-${feature.id}`}
                          >
                            <div className={cn(
                              'w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br',
                              feature.color,
                              isDisabled && semanticColors.disabled.opacity
                            )}>
                              <Icon className={cn('w-5 h-5', textColors.inverted)} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className={cn(
                                'text-sm font-medium',
                                isDisabled ? semanticColors.disabled.text : textColors.primary
                              )}>
                                {feature.name}
                              </h3>
                              <p className={cn(
                                'text-xs truncate',
                                isDisabled ? 'text-gray-300' : textColors.muted
                              )}>
                                {isDisabled ? 'Requires an image' : feature.description}
                              </p>
                            </div>
                            <Sparkles className={cn(
                              'w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity',
                              isDisabled ? 'hidden' : textColors.subtle
                            )} />
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                ) : (
                  // Active Feature Card
                  <motion.div
                    key={activeFeature}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    {activeFeature === 'scene-director' && (
                      <SceneDirectorCard
                        onGenerate={onImageGenerated}
                        isLoading={isLoading}
                        setIsLoading={setIsLoading}
                      />
                    )}
                    {activeFeature === 'product-photographer' && currentImageUrl && (
                      <ProductPhotographerCard
                        imageUrl={currentImageUrl}
                        onGenerate={onImageGenerated}
                        isLoading={isLoading}
                        setIsLoading={setIsLoading}
                      />
                    )}
                    {activeFeature === 'cleanup-wizard' && currentImageUrl && (
                      <CleanupWizardCard
                        imageUrl={currentImageUrl}
                        onGenerate={onImageGenerated}
                        isLoading={isLoading}
                        setIsLoading={setIsLoading}
                      />
                    )}
                    {activeFeature === 'mood-transformer' && currentImageUrl && (
                      <MoodTransformerCard
                        imageUrl={currentImageUrl}
                        structuredPrompt={structuredPrompt ?? undefined}
                        onGenerate={onImageGenerated}
                        isLoading={isLoading}
                        setIsLoading={setIsLoading}
                      />
                    )}
                    {activeFeature === 'variations' && currentImageUrl && (
                      <VariationsCard
                        imageUrl={currentImageUrl}
                        structuredPrompt={structuredPrompt ?? undefined}
                        onGenerate={onImageGenerated}
                        isLoading={isLoading}
                        setIsLoading={setIsLoading}
                      />
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Loading Overlay */}
            <AnimatePresence>
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className={cn('absolute inset-0 flex items-center justify-center z-10', backgroundColors.loadingOverlay)}
                >
                  <div className="flex flex-col items-center gap-3">
                    <AnimatedProgressRing
                      variant="violet"
                      size="lg"
                      data-testid="ai-magic-loading-ring"
                    />
                    <p className={cn('text-sm', textColors.tertiary)}>AI is working magic...</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Recipe Gallery Modal */}
          <RecipeGallery onApplyRecipe={handleApplyRecipe} />

          {/* Save Recipe Dialog */}
          <SaveRecipeDialog />
        </>
      )}
    </AnimatePresence>
  );
}

export default AIMagicPanel;






