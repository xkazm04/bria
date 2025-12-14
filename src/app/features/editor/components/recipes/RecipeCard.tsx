'use client';

import { memo, useCallback } from 'react';
import {
  Star,
  Heart,
  Download,
  Play,
  Copy,
  Trash2,
  Share2,
  User,
  LucideIcon,
  Package,
  Camera,
  Palette,
  RefreshCw,
  Eraser,
  Clapperboard,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { UnifiedCard } from '@/components/ui/UnifiedCard';
import {
  backgroundColors,
  textColors,
  featureGradients,
} from '@/lib/design/tokens';
import type { Recipe, RecipeCategory } from '../../lib/recipes';
import { useRecipesStore } from '../../lib/recipes';

// ==================== Types ====================

interface RecipeCardProps {
  recipe: Recipe;
  variant?: 'compact' | 'full';
  showActions?: boolean;
  onApply?: (recipe: Recipe) => void;
  onSelect?: (recipe: Recipe) => void;
  className?: string;
  'data-testid'?: string;
}

// ==================== Constants ====================

const CATEGORY_ICONS: Record<RecipeCategory, LucideIcon> = {
  product: Package,
  portrait: User,
  landscape: Camera,
  'social-media': Share2,
  creative: Palette,
  cinematic: Clapperboard,
  cleanup: Eraser,
  enhancement: Sparkles,
  custom: Star,
};

const FEATURE_ICONS: Record<string, LucideIcon> = {
  'scene-director': Clapperboard,
  'product-photographer': Camera,
  'cleanup-wizard': Eraser,
  'mood-transformer': Palette,
  'variations': RefreshCw,
};

const DIFFICULTY_COLORS = {
  beginner: 'bg-green-100 text-green-700',
  intermediate: 'bg-yellow-100 text-yellow-700',
  advanced: 'bg-red-100 text-red-700',
};

const CATEGORY_GRADIENTS: Record<RecipeCategory, string> = {
  product: featureGradients.product,
  portrait: featureGradients.mood,
  landscape: featureGradients.cleanup,
  'social-media': featureGradients.variations,
  creative: featureGradients.sceneDirector,
  cinematic: 'from-amber-500 to-orange-600',
  cleanup: 'from-rose-500 to-pink-600',
  enhancement: 'from-emerald-500 to-teal-600',
  custom: 'from-gray-500 to-gray-600',
};

// RatingStars is now provided by UnifiedCard.Rating

// ==================== Main Component ====================

export const RecipeCard = memo(function RecipeCard({
  recipe,
  variant = 'full',
  showActions = true,
  onApply,
  onSelect,
  className,
  'data-testid': testId,
}: RecipeCardProps) {
  const {
    toggleFavorite,
    userFavorites,
    duplicateRecipe,
    deleteRecipe,
    shareRecipeAsUrl,
    downloadCommunityRecipe,
  } = useRecipesStore();

  const isFavorite = userFavorites.includes(recipe.id);
  const CategoryIcon = CATEGORY_ICONS[recipe.category] || Star;
  const FeatureIcon = recipe.aiFeatureSettings
    ? FEATURE_ICONS[recipe.aiFeatureSettings.featureId] || Palette
    : Palette;

  const handleApply = useCallback(() => {
    onApply?.(recipe);
  }, [recipe, onApply]);

  const handleSelect = useCallback(() => {
    onSelect?.(recipe);
  }, [recipe, onSelect]);

  const handleFavorite = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      toggleFavorite(recipe.id);
    },
    [recipe.id, toggleFavorite]
  );

  const handleDuplicate = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      duplicateRecipe(recipe.id);
    },
    [recipe.id, duplicateRecipe]
  );

  const handleDelete = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!recipe.isBuiltIn) {
        deleteRecipe(recipe.id);
      }
    },
    [recipe.id, recipe.isBuiltIn, deleteRecipe]
  );

  const handleShare = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      const url = shareRecipeAsUrl(recipe.id);
      if (url) {
        navigator.clipboard.writeText(url);
      }
    },
    [recipe.id, shareRecipeAsUrl]
  );

  const handleDownload = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      downloadCommunityRecipe(recipe.id);
    },
    [recipe.id, downloadCommunityRecipe]
  );

  if (variant === 'compact') {
    return (
      <UnifiedCard
        variant="compact"
        onClick={handleApply}
        className={className}
        data-testid={testId || `recipe-card-compact-${recipe.id}`}
      >
        <UnifiedCard.IconBadge icon={FeatureIcon} gradient={CATEGORY_GRADIENTS[recipe.category]} size="sm" />
        <div className="flex-1 min-w-0">
          <h4 className={cn('text-sm font-medium truncate', textColors.primary)}>
            {recipe.name}
          </h4>
          {recipe.communityStats && (
            <UnifiedCard.Rating
              rating={recipe.communityStats.averageRating}
              totalRatings={recipe.communityStats.totalRatings}
              size="xs"
            />
          )}
        </div>
        <Play className={cn('w-4 h-4', textColors.muted)} />
      </UnifiedCard>
    );
  }

  return (
    <UnifiedCard
      variant="feature"
      onClick={handleSelect}
      isFavorite={isFavorite}
      className={className}
      data-testid={testId || `recipe-card-${recipe.id}`}
    >
      {/* Header with gradient */}
      <UnifiedCard.GradientHeader gradient={CATEGORY_GRADIENTS[recipe.category]}>
        {/* Category Icon */}
        <div className="absolute top-2 left-2">
          <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <CategoryIcon className={cn('w-4 h-4', textColors.inverted)} />
          </div>
        </div>

        {/* Favorite button */}
        <UnifiedCard.FavoriteButton
          isFavorite={isFavorite}
          onClick={handleFavorite}
          className="absolute top-2 right-2"
          data-testid={`recipe-card-favorite-${recipe.id}`}
        />

        {/* Built-in badge */}
        {recipe.isBuiltIn && (
          <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-[9px] font-medium bg-white/20 backdrop-blur-sm text-white">
            Built-in
          </div>
        )}

        {/* Feature icon overlay */}
        <div className="absolute bottom-2 right-2 w-10 h-10 rounded-xl bg-white/90 shadow-lg flex items-center justify-center">
          <FeatureIcon
            className={cn('w-5 h-5', `text-${recipe.category === 'product' ? 'blue' : 'violet'}-500`)}
          />
        </div>
      </UnifiedCard.GradientHeader>

      {/* Content */}
      <UnifiedCard.Content>
        {/* Title and difficulty */}
        <UnifiedCard.Title
          badge={recipe.difficulty || undefined}
          badgeVariant={recipe.difficulty === 'beginner' ? 'success' : recipe.difficulty === 'advanced' ? 'error' : 'warning'}
        >
          {recipe.name}
        </UnifiedCard.Title>

        {/* Description */}
        <UnifiedCard.Description lines={2}>
          {recipe.description}
        </UnifiedCard.Description>

        {/* Tags */}
        {recipe.tags.length > 0 && (
          <UnifiedCard.Tags tags={recipe.tags} maxVisible={3} />
        )}

        {/* Community stats */}
        {recipe.communityStats && (
          <div className="flex items-center justify-between pt-1">
            <UnifiedCard.Rating
              rating={recipe.communityStats.averageRating}
              totalRatings={recipe.communityStats.totalRatings}
            />
            <UnifiedCard.MetaRow>
              <UnifiedCard.MetaItem icon={Download}>
                {recipe.communityStats.downloads}
              </UnifiedCard.MetaItem>
              <UnifiedCard.MetaItem icon={Heart}>
                {recipe.communityStats.favorites}
              </UnifiedCard.MetaItem>
            </UnifiedCard.MetaRow>
          </div>
        )}

        {/* Author */}
        {recipe.author && (
          <div className="flex items-center gap-1.5 pt-1">
            <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center">
              <User className="w-3 h-3 text-gray-500" />
            </div>
            <span className={cn('text-[10px]', textColors.muted)}>
              by {recipe.author.name}
            </span>
          </div>
        )}

        {/* Actions */}
        {showActions && (
          <UnifiedCard.ActionsRow>
            <button
              onClick={handleApply}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all',
                'bg-gradient-to-r',
                CATEGORY_GRADIENTS[recipe.category],
                textColors.inverted,
                'hover:shadow-md'
              )}
              data-testid={`recipe-card-apply-${recipe.id}`}
            >
              <Play className="w-3.5 h-3.5" />
              Apply
            </button>
            <button
              onClick={handleShare}
              className={cn(
                'p-1.5 rounded-lg transition-colors',
                backgroundColors.subtle,
                textColors.muted,
                'hover:bg-gray-200'
              )}
              title="Share recipe"
              data-testid={`recipe-card-share-${recipe.id}`}
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleDuplicate}
              className={cn(
                'p-1.5 rounded-lg transition-colors',
                backgroundColors.subtle,
                textColors.muted,
                'hover:bg-gray-200'
              )}
              title="Duplicate recipe"
              data-testid={`recipe-card-duplicate-${recipe.id}`}
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            {!recipe.isBuiltIn && (
              <button
                onClick={handleDelete}
                className={cn(
                  'p-1.5 rounded-lg transition-colors',
                  backgroundColors.subtle,
                  'text-red-400 hover:text-red-500 hover:bg-red-50'
                )}
                title="Delete recipe"
                data-testid={`recipe-card-delete-${recipe.id}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </UnifiedCard.ActionsRow>
        )}
      </UnifiedCard.Content>
    </UnifiedCard>
  );
});

export type { RecipeCardProps };
