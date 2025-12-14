'use client';

import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Search,
  Filter,
  Star,
  TrendingUp,
  Clock,
  SortAsc,
  Heart,
  Grid,
  List,
  Download,
  Upload,
  Plus,
  BookOpen,
  Users,
  ChevronDown,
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
  useIsGalleryOpen,
  useRecipeFilters,
  RECIPE_CATEGORIES,
  type Recipe,
  type RecipeCategory,
  type RecipeDifficulty,
} from '../../lib/recipes';
import { RecipeCard } from './RecipeCard';

// ==================== Types ====================

interface RecipeGalleryProps {
  onApplyRecipe?: (recipe: Recipe) => void;
  'data-testid'?: string;
}

type TabType = 'my-recipes' | 'community';
type ViewMode = 'grid' | 'list';
type SortOption = 'popular' | 'recent' | 'rating' | 'name';

// ==================== Constants ====================

const SORT_OPTIONS: { value: SortOption; label: string; icon: React.ElementType }[] = [
  { value: 'popular', label: 'Most Popular', icon: TrendingUp },
  { value: 'recent', label: 'Most Recent', icon: Clock },
  { value: 'rating', label: 'Highest Rated', icon: Star },
  { value: 'name', label: 'Name (A-Z)', icon: SortAsc },
];

const DIFFICULTY_OPTIONS: { value: RecipeDifficulty | null; label: string }[] = [
  { value: null, label: 'All Levels' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

// ==================== Component ====================

export function RecipeGallery({
  onApplyRecipe,
  'data-testid': testId,
}: RecipeGalleryProps) {
  const isOpen = useIsGalleryOpen();
  const filters = useRecipeFilters();
  const {
    closeGallery,
    setFilters,
    resetFilters,
    getFilteredRecipes,
    getFilteredCommunityRecipes,
    importFromClipboard,
    exportToClipboard,
    openSaveDialog,
    applyRecipe,
  } = useRecipesStore();

  const [activeTab, setActiveTab] = useState<TabType>('my-recipes');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  // Get filtered recipes based on active tab
  const recipes = useMemo(() => {
    return activeTab === 'my-recipes'
      ? getFilteredRecipes()
      : getFilteredCommunityRecipes();
  }, [activeTab, getFilteredRecipes, getFilteredCommunityRecipes, filters]);

  const handleApply = useCallback(
    (recipe: Recipe) => {
      const applied = applyRecipe(recipe.id);
      if (applied) {
        onApplyRecipe?.(applied);
        closeGallery();
      }
    },
    [applyRecipe, onApplyRecipe, closeGallery]
  );

  const handleImport = useCallback(async () => {
    const result = await importFromClipboard();
    setImportStatus(
      result.imported > 0
        ? `Imported ${result.imported} recipe(s)${result.skipped > 0 ? `, ${result.skipped} skipped` : ''}`
        : 'No valid recipes found in clipboard'
    );
    setTimeout(() => setImportStatus(null), 3000);
  }, [importFromClipboard]);

  const handleExport = useCallback(async () => {
    await exportToClipboard();
    setImportStatus('Recipes copied to clipboard!');
    setTimeout(() => setImportStatus(null), 3000);
  }, [exportToClipboard]);

  const selectedCategory = RECIPE_CATEGORIES.find((c) => c.id === filters.category);
  const selectedSort = SORT_OPTIONS.find((s) => s.value === filters.sortBy);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeGallery}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={cn(
              'fixed right-0 top-0 bottom-0 z-50 w-[420px] max-w-full shadow-2xl flex flex-col',
              backgroundColors.surface
            )}
            data-testid={testId || 'recipe-gallery'}
          >
            {/* Header */}
            <div
              className={cn(
                'flex items-center justify-between px-4 py-3 border-b',
                'bg-gradient-to-r',
                featureGradients.aiMagic,
                textColors.inverted
              )}
            >
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                <div>
                  <h2 className="font-semibold text-sm">Recipe Library</h2>
                  <p className="text-xs opacity-80">
                    {recipes.length} recipe{recipes.length !== 1 ? 's' : ''} available
                  </p>
                </div>
              </div>
              <button
                onClick={closeGallery}
                className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                data-testid="recipe-gallery-close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className={cn('flex border-b', borderColors.primary)}>
              <button
                onClick={() => setActiveTab('my-recipes')}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors',
                  activeTab === 'my-recipes'
                    ? 'text-violet-600 border-b-2 border-violet-600'
                    : cn(textColors.muted, 'hover:text-gray-700')
                )}
                data-testid="recipe-gallery-tab-my-recipes"
              >
                <BookOpen className="w-4 h-4" />
                My Recipes
              </button>
              <button
                onClick={() => setActiveTab('community')}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors',
                  activeTab === 'community'
                    ? 'text-violet-600 border-b-2 border-violet-600'
                    : cn(textColors.muted, 'hover:text-gray-700')
                )}
                data-testid="recipe-gallery-tab-community"
              >
                <Users className="w-4 h-4" />
                Community
              </button>
            </div>

            {/* Toolbar */}
            <div className={cn('px-4 py-3 space-y-3 border-b', borderColors.primary)}>
              {/* Search */}
              <div className="relative">
                <Search className={cn('absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4', textColors.muted)} />
                <input
                  type="text"
                  value={filters.searchQuery || ''}
                  onChange={(e) => setFilters({ searchQuery: e.target.value })}
                  placeholder="Search recipes..."
                  className={cn(
                    'w-full pl-9 pr-3 py-2 text-sm border rounded-lg',
                    borderColors.primary,
                    'focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500'
                  )}
                  data-testid="recipe-gallery-search"
                />
              </div>

              {/* Filter row */}
              <div className="flex items-center gap-2">
                {/* Category filter */}
                <div className="relative flex-1">
                  <button
                    onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                    className={cn(
                      'w-full flex items-center justify-between px-3 py-2 text-xs border rounded-lg',
                      borderColors.primary,
                      filters.category ? 'bg-violet-50 border-violet-300' : '',
                      'hover:border-gray-300'
                    )}
                    data-testid="recipe-gallery-category-filter"
                  >
                    <span className={filters.category ? 'text-violet-700' : textColors.muted}>
                      {selectedCategory?.label || 'All Categories'}
                    </span>
                    <ChevronDown className={cn('w-3.5 h-3.5', textColors.muted)} />
                  </button>

                  <AnimatePresence>
                    {isCategoryOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        className={cn(
                          'absolute top-full left-0 right-0 mt-1 z-20 rounded-lg border shadow-lg max-h-48 overflow-y-auto',
                          borderColors.primary,
                          backgroundColors.surface
                        )}
                      >
                        <button
                          onClick={() => {
                            setFilters({ category: null });
                            setIsCategoryOpen(false);
                          }}
                          className={cn(
                            'w-full px-3 py-2 text-xs text-left hover:bg-gray-50',
                            !filters.category && 'bg-violet-50 text-violet-700'
                          )}
                        >
                          All Categories
                        </button>
                        {RECIPE_CATEGORIES.map((cat) => (
                          <button
                            key={cat.id}
                            onClick={() => {
                              setFilters({ category: cat.id });
                              setIsCategoryOpen(false);
                            }}
                            className={cn(
                              'w-full px-3 py-2 text-xs text-left hover:bg-gray-50',
                              filters.category === cat.id && 'bg-violet-50 text-violet-700'
                            )}
                          >
                            {cat.label}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Sort */}
                <div className="relative flex-1">
                  <button
                    onClick={() => setIsSortOpen(!isSortOpen)}
                    className={cn(
                      'w-full flex items-center justify-between px-3 py-2 text-xs border rounded-lg',
                      borderColors.primary,
                      'hover:border-gray-300'
                    )}
                    data-testid="recipe-gallery-sort"
                  >
                    <span className={textColors.muted}>{selectedSort?.label || 'Sort by'}</span>
                    <ChevronDown className={cn('w-3.5 h-3.5', textColors.muted)} />
                  </button>

                  <AnimatePresence>
                    {isSortOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        className={cn(
                          'absolute top-full left-0 right-0 mt-1 z-20 rounded-lg border shadow-lg',
                          borderColors.primary,
                          backgroundColors.surface
                        )}
                      >
                        {SORT_OPTIONS.map((opt) => {
                          const Icon = opt.icon;
                          return (
                            <button
                              key={opt.value}
                              onClick={() => {
                                setFilters({ sortBy: opt.value });
                                setIsSortOpen(false);
                              }}
                              className={cn(
                                'w-full flex items-center gap-2 px-3 py-2 text-xs text-left hover:bg-gray-50',
                                filters.sortBy === opt.value && 'bg-violet-50 text-violet-700'
                              )}
                            >
                              <Icon className="w-3.5 h-3.5" />
                              {opt.label}
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Favorites toggle */}
                <button
                  onClick={() => setFilters({ showOnlyFavorites: !filters.showOnlyFavorites })}
                  className={cn(
                    'p-2 rounded-lg border transition-colors',
                    filters.showOnlyFavorites
                      ? 'bg-red-50 border-red-300 text-red-500'
                      : cn(borderColors.primary, textColors.muted, 'hover:border-gray-300')
                  )}
                  title="Show favorites only"
                  data-testid="recipe-gallery-favorites-toggle"
                >
                  <Heart className={cn('w-4 h-4', filters.showOnlyFavorites && 'fill-current')} />
                </button>

                {/* View mode */}
                <div className={cn('flex rounded-lg border overflow-hidden', borderColors.primary)}>
                  <button
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      'p-2 transition-colors',
                      viewMode === 'grid' ? 'bg-violet-50 text-violet-600' : textColors.muted
                    )}
                    data-testid="recipe-gallery-view-grid"
                  >
                    <Grid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={cn(
                      'p-2 transition-colors',
                      viewMode === 'list' ? 'bg-violet-50 text-violet-600' : textColors.muted
                    )}
                    data-testid="recipe-gallery-view-list"
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Active filters */}
              {(filters.category || filters.searchQuery || filters.showOnlyFavorites) && (
                <div className="flex items-center gap-2">
                  <span className={cn('text-[10px]', textColors.muted)}>Active filters:</span>
                  <button
                    onClick={resetFilters}
                    className="text-[10px] text-violet-600 hover:underline"
                    data-testid="recipe-gallery-clear-filters"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {recipes.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <BookOpen className={cn('w-12 h-12 mb-3', textColors.subtle)} />
                  <h3 className={cn('text-sm font-medium mb-1', textColors.primary)}>
                    No recipes found
                  </h3>
                  <p className={cn('text-xs mb-4', textColors.muted)}>
                    {filters.searchQuery
                      ? 'Try a different search term'
                      : activeTab === 'my-recipes'
                      ? 'Save your first recipe from AI Magic!'
                      : 'No community recipes match your filters'}
                  </p>
                  {activeTab === 'my-recipes' && (
                    <button
                      onClick={() => openSaveDialog()}
                      className={cn(
                        'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium',
                        'bg-gradient-to-r',
                        featureGradients.aiMagic,
                        textColors.inverted
                      )}
                      data-testid="recipe-gallery-create-first"
                    >
                      <Plus className="w-4 h-4" />
                      Create Recipe
                    </button>
                  )}
                </div>
              ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-2 gap-3">
                  {recipes.map((recipe) => (
                    <RecipeCard
                      key={recipe.id}
                      recipe={recipe}
                      variant="full"
                      onApply={handleApply}
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  {recipes.map((recipe) => (
                    <RecipeCard
                      key={recipe.id}
                      recipe={recipe}
                      variant="compact"
                      onApply={handleApply}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className={cn('px-4 py-3 border-t space-y-2', borderColors.primary)}>
              {/* Import status */}
              {importStatus && (
                <div
                  className={cn(
                    'text-xs text-center py-1.5 rounded-lg',
                    importStatus.includes('Imported') || importStatus.includes('copied')
                      ? 'bg-green-50 text-green-600'
                      : 'bg-yellow-50 text-yellow-600'
                  )}
                >
                  {importStatus}
                </div>
              )}

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleImport}
                  className={cn(
                    'flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium border transition-colors',
                    borderColors.primary,
                    textColors.secondary,
                    'hover:bg-gray-50'
                  )}
                  data-testid="recipe-gallery-import"
                >
                  <Download className="w-3.5 h-3.5" />
                  Import
                </button>
                <button
                  onClick={handleExport}
                  className={cn(
                    'flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium border transition-colors',
                    borderColors.primary,
                    textColors.secondary,
                    'hover:bg-gray-50'
                  )}
                  data-testid="recipe-gallery-export"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Export
                </button>
                <button
                  onClick={() => openSaveDialog()}
                  className={cn(
                    'flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-all',
                    'bg-gradient-to-r',
                    featureGradients.aiMagic,
                    textColors.inverted,
                    'hover:shadow-md'
                  )}
                  data-testid="recipe-gallery-create"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Create
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export type { RecipeGalleryProps };
