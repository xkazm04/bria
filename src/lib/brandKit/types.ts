/**
 * Brand Kit Types and Interfaces
 *
 * Defines the structure for brand identity management including
 * color palettes, lighting styles, and photography preferences
 */

import type { FIBOStructuredPrompt, LightingSettings, PhotographicCharacteristics, AestheticSettings } from '../types';
import type { LightingPresetId, CameraPresetId, MoodPresetId } from '../fibo/presets';

// ==================== Color Palette ====================

export interface BrandColor {
  id: string;
  name: string;
  hex: string;
  role: 'primary' | 'secondary' | 'accent' | 'background' | 'text' | 'custom';
}

export interface ColorPalette {
  id: string;
  name: string;
  colors: BrandColor[];
  createdAt: number;
  updatedAt: number;
}

// ==================== Lighting Style ====================

export interface LightingStyle {
  id: string;
  name: string;
  description: string;
  presetId?: LightingPresetId;
  customSettings?: LightingSettings;
}

// ==================== Photography Style ====================

export interface PhotographyStyle {
  id: string;
  name: string;
  description: string;
  cameraPreset?: CameraPresetId;
  moodPreset?: MoodPresetId;
  customPhotographic?: Partial<PhotographicCharacteristics>;
  customAesthetics?: Partial<AestheticSettings>;
}

// ==================== FIBO Preset Reference ====================

export interface FIBOPresetConfig {
  lightingPreset: LightingPresetId | null;
  cameraPreset: CameraPresetId | null;
  moodPreset: MoodPresetId | null;
}

// ==================== Brand Kit ====================

export interface BrandKit {
  id: string;
  name: string;
  description?: string;

  // Visual identity
  colorPalette: ColorPalette;

  // Preferred styles
  lightingStyles: LightingStyle[];
  photographyStyles: PhotographyStyle[];

  // Default FIBO presets when brand is active
  defaultFiboPresets: FIBOPresetConfig;

  // Style prompt modifiers (appended to all generations)
  styleKeywords: string[];
  negativeKeywords: string[];

  // Artistic direction
  artisticStyle?: string;
  styleMedium?: string;

  // Metadata
  isActive: boolean;
  isDefault: boolean;
  createdAt: number;
  updatedAt: number;
}

// ==================== Style Lock ====================

export interface StyleLockState {
  enabled: boolean;
  lockColorPalette: boolean;
  lockLighting: boolean;
  lockCamera: boolean;
  lockMood: boolean;
  lockArtisticStyle: boolean;
}

// ==================== Brand Kit Store State ====================

export interface BrandKitState {
  // All saved brand kits
  brandKits: BrandKit[];

  // Currently active brand kit (null if none)
  activeBrandKitId: string | null;

  // Style lock configuration
  styleLock: StyleLockState;

  // Last used settings (for quick access)
  lastUsedColorPaletteId: string | null;
  lastUsedLightingStyleId: string | null;
  lastUsedPhotographyStyleId: string | null;
}

// ==================== Brand Kit Actions ====================

export interface BrandKitActions {
  // Brand Kit CRUD
  createBrandKit: (kit: Omit<BrandKit, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateBrandKit: (id: string, updates: Partial<BrandKit>) => void;
  deleteBrandKit: (id: string) => void;
  duplicateBrandKit: (id: string, newName: string) => string;

  // Active brand kit
  setActiveBrandKit: (id: string | null) => void;
  getActiveBrandKit: () => BrandKit | null;

  // Style Lock
  setStyleLock: (enabled: boolean) => void;
  updateStyleLockSettings: (settings: Partial<StyleLockState>) => void;

  // Color Palette
  updateColorPalette: (kitId: string, palette: ColorPalette) => void;
  addColorToPalette: (kitId: string, color: Omit<BrandColor, 'id'>) => void;
  removeColorFromPalette: (kitId: string, colorId: string) => void;
  updateColor: (kitId: string, colorId: string, updates: Partial<BrandColor>) => void;

  // Lighting Styles
  addLightingStyle: (kitId: string, style: Omit<LightingStyle, 'id'>) => void;
  removeLightingStyle: (kitId: string, styleId: string) => void;
  updateLightingStyle: (kitId: string, styleId: string, updates: Partial<LightingStyle>) => void;

  // Photography Styles
  addPhotographyStyle: (kitId: string, style: Omit<PhotographyStyle, 'id'>) => void;
  removePhotographyStyle: (kitId: string, styleId: string) => void;
  updatePhotographyStyle: (kitId: string, styleId: string, updates: Partial<PhotographyStyle>) => void;

  // Apply brand kit to structured prompt
  applyBrandKitToPrompt: (prompt: FIBOStructuredPrompt) => FIBOStructuredPrompt;

  // Persistence
  loadFromStorage: () => void;
  saveToStorage: () => void;
  exportBrandKit: (id: string) => string;
  importBrandKit: (json: string) => string | null;

  // Reset
  reset: () => void;
}

// ==================== Combined Store Type ====================

export type BrandKitStore = BrandKitState & BrandKitActions;

// ==================== Default Values ====================

export const DEFAULT_STYLE_LOCK: StyleLockState = {
  enabled: false,
  lockColorPalette: true,
  lockLighting: true,
  lockCamera: true,
  lockMood: true,
  lockArtisticStyle: true,
};

export const DEFAULT_COLOR_ROLES: Array<{ role: BrandColor['role']; name: string }> = [
  { role: 'primary', name: 'Primary' },
  { role: 'secondary', name: 'Secondary' },
  { role: 'accent', name: 'Accent' },
  { role: 'background', name: 'Background' },
  { role: 'text', name: 'Text' },
];

export const EMPTY_COLOR_PALETTE: ColorPalette = {
  id: '',
  name: 'Untitled Palette',
  colors: [],
  createdAt: 0,
  updatedAt: 0,
};

export const EMPTY_FIBO_PRESETS: FIBOPresetConfig = {
  lightingPreset: null,
  cameraPreset: null,
  moodPreset: null,
};
