/**
 * Recipe System - Public API
 *
 * @deprecated This module is deprecated. Use '../workflows' instead.
 * This file provides backwards compatibility re-exports.
 */

// Re-export everything from workflows for backwards compatibility
export {
  // Types
  type Recipe,
  type RecipeWorkflow,
  type RecipeCategory,
  type RecipeDifficulty,
  type RecipeFilters,
  type RecipeExport,
  type RecipeCategoryInfo,
  type RecipeAuthor,
  type RecipeCommunityStats,
  type AIFeatureSettings,
  type FIBOPresetSettings,
  type SceneDirectorSettings,
  type ProductPhotographerSettings,
  type CleanupWizardSettings,
  type MoodTransformerSettings,
  type VariationsSettings,

  // Type guards
  isSceneDirectorSettings,
  isProductPhotographerSettings,
  isCleanupWizardSettings,
  isMoodTransformerSettings,
  isVariationsSettings,
  getFeatureIdFromSettings,
  RECIPE_CATEGORIES,

  // Store
  useRecipesStore,
  useRecipes,
  useCommunityRecipes,
  useSelectedRecipe,
  useRecipeFilters,
  useIsGalleryOpen,
  useIsSaveDialogOpen,
  useUserFavorites,
  useUserRatings,

  // Presets
  BUILTIN_RECIPES,
  SAMPLE_COMMUNITY_RECIPES,
} from '../workflows';
