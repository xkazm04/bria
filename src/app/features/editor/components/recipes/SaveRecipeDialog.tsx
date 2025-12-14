'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Save,
  Wand2,
  Tag,
  Info,
  ChevronDown,
  Package,
  User,
  Camera,
  Share2,
  Palette,
  Clapperboard,
  Star,
  Mountain,
  Eraser,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  borderColors,
  backgroundColors,
  textColors,
  featureGradients,
} from '@/lib/design/tokens';
import {
  useRecipesStore,
  useIsSaveDialogOpen,
  RECIPE_CATEGORIES,
  type RecipeCategory,
  type AIFeatureSettings,
  type FIBOPresetSettings,
} from '../../lib/recipes';

// ==================== Types ====================

interface SaveRecipeDialogProps {
  defaultSettings?: {
    aiFeatureSettings?: AIFeatureSettings;
    fiboPresets?: FIBOPresetSettings;
    styleDNAKeywords?: string[];
    styleDNAStrength?: number;
  };
  onSaved?: (recipeId: string) => void;
  'data-testid'?: string;
}

// ==================== Constants ====================

const CATEGORY_ICONS: Record<RecipeCategory, React.ElementType> = {
  product: Package,
  portrait: User,
  landscape: Mountain,
  'social-media': Share2,
  creative: Palette,
  cinematic: Clapperboard,
  cleanup: Eraser,
  enhancement: Sparkles,
  custom: Star,
};

const SUGGESTED_TAGS = [
  'professional',
  'creative',
  'vintage',
  'modern',
  'dramatic',
  'soft',
  'vibrant',
  'minimal',
  'cinematic',
  'natural',
  'studio',
  'outdoor',
  'portrait',
  'product',
  'landscape',
  'social',
];

// ==================== Component ====================

export function SaveRecipeDialog({
  defaultSettings,
  onSaved,
  'data-testid': testId,
}: SaveRecipeDialogProps) {
  const isOpen = useIsSaveDialogOpen();
  const { closeSaveDialog, saveCurrentSettings, pendingRecipeSettings } = useRecipesStore();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<RecipeCategory>('custom');
  const [tags, setTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState('');
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get settings from pending or default
  const settings = pendingRecipeSettings || defaultSettings;

  // Reset form when dialog opens
  useEffect(() => {
    if (isOpen) {
      setName('');
      setDescription('');
      setCategory('custom');
      setTags([]);
      setCustomTag('');
      setError(null);
    }
  }, [isOpen]);

  const handleAddTag = useCallback((tag: string) => {
    const normalizedTag = tag.toLowerCase().trim();
    if (normalizedTag && !tags.includes(normalizedTag) && tags.length < 10) {
      setTags((prev) => [...prev, normalizedTag]);
    }
    setCustomTag('');
  }, [tags]);

  const handleRemoveTag = useCallback((tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  }, []);

  const handleSave = useCallback(() => {
    if (!name.trim()) {
      setError('Please enter a recipe name');
      return;
    }

    if (!description.trim()) {
      setError('Please enter a description');
      return;
    }

    try {
      const recipe = saveCurrentSettings(
        name.trim(),
        description.trim(),
        category,
        tags,
        settings?.aiFeatureSettings,
        settings?.fiboPresets,
        settings?.styleDNAKeywords,
        settings?.styleDNAStrength
      );

      onSaved?.(recipe.id);
      closeSaveDialog();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save recipe');
    }
  }, [
    name,
    description,
    category,
    tags,
    settings,
    saveCurrentSettings,
    onSaved,
    closeSaveDialog,
  ]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && customTag.trim()) {
        e.preventDefault();
        handleAddTag(customTag);
      }
    },
    [customTag, handleAddTag]
  );

  const CategoryIcon = CATEGORY_ICONS[category];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeSaveDialog}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
          />

          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={cn(
              'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50',
              'w-full max-w-md rounded-2xl shadow-2xl',
              backgroundColors.surface,
              'overflow-hidden'
            )}
            data-testid={testId || 'save-recipe-dialog'}
          >
            {/* Header */}
            <div
              className={cn(
                'flex items-center justify-between px-5 py-4',
                'bg-gradient-to-r',
                featureGradients.aiMagic,
                textColors.inverted
              )}
            >
              <div className="flex items-center gap-2">
                <Wand2 className="w-5 h-5" />
                <div>
                  <h2 className="font-semibold">Save Recipe</h2>
                  <p className="text-xs opacity-80">Create a reusable workflow</p>
                </div>
              </div>
              <button
                onClick={closeSaveDialog}
                className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                data-testid="save-recipe-dialog-close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto">
              {/* Recipe Name */}
              <div>
                <label className={cn('text-xs font-medium mb-1.5 block', textColors.tertiary)}>
                  Recipe Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Cinematic Portrait"
                  className={cn(
                    'w-full px-3 py-2.5 text-sm border rounded-xl',
                    borderColors.primary,
                    'focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500'
                  )}
                  data-testid="save-recipe-name-input"
                />
              </div>

              {/* Description */}
              <div>
                <label className={cn('text-xs font-medium mb-1.5 block', textColors.tertiary)}>
                  Description *
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what this recipe does..."
                  rows={3}
                  className={cn(
                    'w-full px-3 py-2.5 text-sm border rounded-xl resize-none',
                    borderColors.primary,
                    'focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500'
                  )}
                  data-testid="save-recipe-description-input"
                />
              </div>

              {/* Category */}
              <div>
                <label className={cn('text-xs font-medium mb-1.5 block', textColors.tertiary)}>
                  Category
                </label>
                <div className="relative">
                  <button
                    onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                    className={cn(
                      'w-full flex items-center justify-between px-3 py-2.5 text-sm border rounded-xl transition-colors',
                      borderColors.primary,
                      'hover:border-gray-300'
                    )}
                    data-testid="save-recipe-category-select"
                  >
                    <div className="flex items-center gap-2">
                      <CategoryIcon className="w-4 h-4 text-gray-500" />
                      <span>{RECIPE_CATEGORIES.find((c) => c.id === category)?.label}</span>
                    </div>
                    <ChevronDown
                      className={cn(
                        'w-4 h-4 text-gray-400 transition-transform',
                        isCategoryOpen && 'rotate-180'
                      )}
                    />
                  </button>

                  <AnimatePresence>
                    {isCategoryOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className={cn(
                          'absolute top-full left-0 right-0 mt-1 z-10 rounded-xl border shadow-lg',
                          borderColors.primary,
                          backgroundColors.surface
                        )}
                      >
                        {RECIPE_CATEGORIES.map((cat) => {
                          const Icon = CATEGORY_ICONS[cat.id];
                          return (
                            <button
                              key={cat.id}
                              onClick={() => {
                                setCategory(cat.id);
                                setIsCategoryOpen(false);
                              }}
                              className={cn(
                                'w-full flex items-center gap-2 px-3 py-2 text-sm text-left hover:bg-gray-50 transition-colors',
                                category === cat.id && 'bg-violet-50 text-violet-700'
                              )}
                              data-testid={`save-recipe-category-${cat.id}`}
                            >
                              <Icon className="w-4 h-4" />
                              <div>
                                <span className="font-medium">{cat.label}</span>
                                <p className={cn('text-[10px]', textColors.muted)}>
                                  {cat.description}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className={cn('text-xs font-medium mb-1.5 block', textColors.tertiary)}>
                  <Tag className="w-3 h-3 inline mr-1" />
                  Tags
                </label>

                {/* Selected tags */}
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-2">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className={cn(
                          'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs',
                          'bg-violet-100 text-violet-700'
                        )}
                      >
                        #{tag}
                        <button
                          onClick={() => handleRemoveTag(tag)}
                          className="hover:text-violet-900"
                          data-testid={`save-recipe-remove-tag-${tag}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* Custom tag input */}
                <input
                  type="text"
                  value={customTag}
                  onChange={(e) => setCustomTag(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Add custom tag..."
                  className={cn(
                    'w-full px-3 py-2 text-sm border rounded-lg mb-2',
                    borderColors.primary,
                    'focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500'
                  )}
                  data-testid="save-recipe-tag-input"
                />

                {/* Suggested tags */}
                <div className="flex flex-wrap gap-1">
                  {SUGGESTED_TAGS.filter((t) => !tags.includes(t))
                    .slice(0, 8)
                    .map((tag) => (
                      <button
                        key={tag}
                        onClick={() => handleAddTag(tag)}
                        className={cn(
                          'px-2 py-0.5 rounded text-[10px] transition-colors',
                          backgroundColors.subtle,
                          textColors.muted,
                          'hover:bg-gray-200'
                        )}
                        data-testid={`save-recipe-suggested-tag-${tag}`}
                      >
                        #{tag}
                      </button>
                    ))}
                </div>
              </div>

              {/* Settings preview */}
              {settings && (
                <div
                  className={cn(
                    'p-3 rounded-xl border',
                    borderColors.tertiary,
                    backgroundColors.subtle
                  )}
                >
                  <div className="flex items-center gap-1.5 mb-2">
                    <Info className="w-3.5 h-3.5 text-blue-500" />
                    <span className={cn('text-xs font-medium', textColors.tertiary)}>
                      Included Settings
                    </span>
                  </div>
                  <ul className={cn('text-[10px] space-y-1', textColors.muted)}>
                    {settings.aiFeatureSettings && (
                      <li>AI Feature: {settings.aiFeatureSettings.featureId}</li>
                    )}
                    {settings.fiboPresets?.lightingPreset && (
                      <li>Lighting: {settings.fiboPresets.lightingPreset}</li>
                    )}
                    {settings.fiboPresets?.cameraPreset && (
                      <li>Camera: {settings.fiboPresets.cameraPreset}</li>
                    )}
                    {settings.fiboPresets?.moodPreset && (
                      <li>Mood: {settings.fiboPresets.moodPreset}</li>
                    )}
                    {settings.styleDNAKeywords && settings.styleDNAKeywords.length > 0 && (
                      <li>Style DNA: {settings.styleDNAKeywords.join(', ')}</li>
                    )}
                  </ul>
                </div>
              )}

              {/* Error */}
              {error && (
                <div
                  className={cn(
                    'p-2 rounded-lg text-xs border',
                    'bg-red-50 border-red-200 text-red-600'
                  )}
                  data-testid="save-recipe-error"
                >
                  {error}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className={cn('flex items-center gap-2 px-5 py-4 border-t', borderColors.primary)}>
              <button
                onClick={closeSaveDialog}
                className={cn(
                  'flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  borderColors.primary,
                  'border hover:bg-gray-50'
                )}
                data-testid="save-recipe-cancel-btn"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all',
                  'bg-gradient-to-r',
                  featureGradients.aiMagic,
                  textColors.inverted,
                  'hover:shadow-lg'
                )}
                data-testid="save-recipe-save-btn"
              >
                <Save className="w-4 h-4" />
                Save Recipe
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export type { SaveRecipeDialogProps };
