'use client';

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  ChevronRight,
  Star,
  TrendingUp,
  Heart,
  Play,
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
  useRecipes,
  useUserFavorites,
  type Recipe,
} from '../../lib/recipes';
import { RecipeCard } from './RecipeCard';

// ==================== Types ====================

interface RecipeQuickApplyProps {
  currentImageUrl: string | null;
  onApplyRecipe: (recipe: Recipe) => void;
  onOpenGallery?: () => void;
  maxVisible?: number;
  className?: string;
  'data-testid'?: string;
}

type QuickFilterType = 'recent' | 'popular' | 'favorites';

// ==================== Component ====================

export function RecipeQuickApply({
  currentImageUrl,
  onApplyRecipe,
  onOpenGallery,
  maxVisible = 4,
  className,
  'data-testid': testId,
}: RecipeQuickApplyProps) {
  const [activeFilter, setActiveFilter] = useState<QuickFilterType>('popular');
  const [isExpanded, setIsExpanded] = useState(false);

  const recipes = useRecipes();
  const userFavorites = useUserFavorites();
  const { openGallery, applyRecipe } = useRecipesStore();

  // Filter and sort recipes based on active filter
  const filteredRecipes = useMemo(() => {
    let result = [...recipes];

    // Filter based on whether image is required
    if (!currentImageUrl) {
      // Only show scene-director recipes when no image
      result = result.filter(
        (r) => r.aiFeatureSettings?.featureId === 'scene-director'
      );
    }

    switch (activeFilter) {
      case 'recent':
        result.sort((a, b) => b.updatedAt - a.updatedAt);
        break;
      case 'popular':
        result.sort(
          (a, b) =>
            (b.communityStats?.downloads || b.usageCount) -
            (a.communityStats?.downloads || a.usageCount)
        );
        break;
      case 'favorites':
        result = result.filter((r) => userFavorites.includes(r.id));
        result.sort((a, b) => b.usageCount - a.usageCount);
        break;
    }

    return result.slice(0, isExpanded ? maxVisible * 2 : maxVisible);
  }, [recipes, activeFilter, userFavorites, currentImageUrl, isExpanded, maxVisible]);

  const hasMoreRecipes = useMemo(() => {
    let count = recipes.length;
    if (!currentImageUrl) {
      count = recipes.filter(
        (r) => r.aiFeatureSettings?.featureId === 'scene-director'
      ).length;
    }
    if (activeFilter === 'favorites') {
      count = recipes.filter((r) => userFavorites.includes(r.id)).length;
    }
    return count > filteredRecipes.length;
  }, [recipes, currentImageUrl, activeFilter, userFavorites, filteredRecipes.length]);

  const handleApply = useCallback(
    (recipe: Recipe) => {
      const applied = applyRecipe(recipe.id);
      if (applied) {
        onApplyRecipe(applied);
      }
    },
    [applyRecipe, onApplyRecipe]
  );

  const handleOpenGallery = useCallback(() => {
    if (onOpenGallery) {
      onOpenGallery();
    } else {
      openGallery();
    }
  }, [onOpenGallery, openGallery]);

  const filterButtons: { id: QuickFilterType; label: string; icon: React.ElementType }[] = [
    { id: 'popular', label: 'Popular', icon: TrendingUp },
    { id: 'recent', label: 'Recent', icon: Star },
    { id: 'favorites', label: 'Favorites', icon: Heart },
  ];

  return (
    <div
      className={cn('space-y-3', className)}
      data-testid={testId || 'recipe-quick-apply'}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className={cn(
              'w-6 h-6 rounded-lg flex items-center justify-center',
              'bg-gradient-to-br',
              featureGradients.aiMagic
            )}
          >
            <Sparkles className={cn('w-3.5 h-3.5', textColors.inverted)} />
          </div>
          <h3 className={cn('text-sm font-medium', textColors.primary)}>
            Quick Recipes
          </h3>
        </div>
        <button
          onClick={handleOpenGallery}
          className={cn(
            'flex items-center gap-1 text-xs font-medium transition-colors',
            'text-violet-600 hover:text-violet-700'
          )}
          data-testid="recipe-quick-apply-open-gallery"
        >
          <BookOpen className="w-3.5 h-3.5" />
          View All
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Filter tabs */}
      <div className={cn('flex gap-1 p-1 rounded-lg', backgroundColors.subtle)}>
        {filterButtons.map((filter) => {
          const Icon = filter.icon;
          const isActive = activeFilter === filter.id;
          return (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id)}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-all',
                isActive
                  ? cn(backgroundColors.surface, 'shadow-sm text-violet-600')
                  : cn(textColors.muted, 'hover:text-gray-700')
              )}
              data-testid={`recipe-quick-apply-filter-${filter.id}`}
            >
              <Icon className="w-3 h-3" />
              {filter.label}
            </button>
          );
        })}
      </div>

      {/* Recipe list */}
      <div className="space-y-2">
        <AnimatePresence mode="popLayout">
          {filteredRecipes.length > 0 ? (
            filteredRecipes.map((recipe, index) => (
              <motion.div
                key={recipe.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ delay: index * 0.05 }}
              >
                <RecipeCard
                  recipe={recipe}
                  variant="compact"
                  showActions={false}
                  onApply={handleApply}
                />
              </motion.div>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={cn(
                'flex flex-col items-center justify-center py-6 rounded-xl border border-dashed',
                borderColors.dashed
              )}
            >
              {activeFilter === 'favorites' ? (
                <>
                  <Heart className={cn('w-8 h-8 mb-2', textColors.subtle)} />
                  <p className={cn('text-xs', textColors.muted)}>
                    No favorite recipes yet
                  </p>
                  <p className={cn('text-[10px]', textColors.subtle)}>
                    Heart recipes to add them here
                  </p>
                </>
              ) : !currentImageUrl ? (
                <>
                  <Sparkles className={cn('w-8 h-8 mb-2', textColors.subtle)} />
                  <p className={cn('text-xs', textColors.muted)}>
                    No recipes available
                  </p>
                  <p className={cn('text-[10px]', textColors.subtle)}>
                    Load an image to see more recipes
                  </p>
                </>
              ) : (
                <>
                  <BookOpen className={cn('w-8 h-8 mb-2', textColors.subtle)} />
                  <p className={cn('text-xs', textColors.muted)}>
                    No recipes found
                  </p>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Show more / View gallery */}
      {hasMoreRecipes && (
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={cn(
              'flex-1 py-2 rounded-lg text-xs font-medium border transition-colors',
              borderColors.primary,
              textColors.secondary,
              'hover:bg-gray-50'
            )}
            data-testid="recipe-quick-apply-toggle-expand"
          >
            {isExpanded ? 'Show Less' : 'Show More'}
          </button>
          <button
            onClick={handleOpenGallery}
            className={cn(
              'flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all',
              'bg-gradient-to-r',
              featureGradients.aiMagic,
              textColors.inverted,
              'hover:shadow-md'
            )}
            data-testid="recipe-quick-apply-browse-all"
          >
            <Play className="w-3 h-3" />
            Browse All
          </button>
        </div>
      )}
    </div>
  );
}

export type { RecipeQuickApplyProps };
