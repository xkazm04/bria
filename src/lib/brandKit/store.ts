/**
 * Brand Kit State Management with Zustand
 *
 * Manages brand kit configuration, style lock, and persistence
 */

import { create } from 'zustand';
import type {
  BrandKitStore,
  BrandKit,
  BrandColor,
  ColorPalette,
  LightingStyle,
  PhotographyStyle,
  StyleLockState,
  FIBOPresetConfig,
} from './types';
import { DEFAULT_STYLE_LOCK, EMPTY_FIBO_PRESETS } from './types';
import type { FIBOStructuredPrompt } from '../types';
import {
  getLightingPreset,
  getCameraPreset,
  getMoodPreset,
  type LightingPresetId,
  type CameraPresetId,
  type MoodPresetId,
} from '../fibo/presets';

// ==================== Storage Keys ====================

const STORAGE_KEY = 'bria-brand-kits';
const STYLE_LOCK_KEY = 'bria-style-lock';

// ==================== Utility Functions ====================

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

function createDefaultColorPalette(): ColorPalette {
  const now = Date.now();
  return {
    id: generateId(),
    name: 'Brand Colors',
    colors: [
      { id: generateId(), name: 'Primary', hex: '#3B82F6', role: 'primary' },
      { id: generateId(), name: 'Secondary', hex: '#6366F1', role: 'secondary' },
      { id: generateId(), name: 'Accent', hex: '#8B5CF6', role: 'accent' },
      { id: generateId(), name: 'Background', hex: '#FFFFFF', role: 'background' },
      { id: generateId(), name: 'Text', hex: '#1F2937', role: 'text' },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

function createDefaultBrandKit(name: string = 'My Brand Kit'): BrandKit {
  const now = Date.now();
  return {
    id: generateId(),
    name,
    description: '',
    colorPalette: createDefaultColorPalette(),
    lightingStyles: [],
    photographyStyles: [],
    defaultFiboPresets: { ...EMPTY_FIBO_PRESETS },
    styleKeywords: [],
    negativeKeywords: [],
    artisticStyle: '',
    styleMedium: '',
    isActive: false,
    isDefault: false,
    createdAt: now,
    updatedAt: now,
  };
}

// ==================== Initial State ====================

const initialState = {
  brandKits: [],
  activeBrandKitId: null,
  styleLock: { ...DEFAULT_STYLE_LOCK },
  lastUsedColorPaletteId: null,
  lastUsedLightingStyleId: null,
  lastUsedPhotographyStyleId: null,
};

// ==================== Store ====================

export const useBrandKitStore = create<BrandKitStore>((set, get) => ({
  ...initialState,

  // ==================== Brand Kit CRUD ====================

  createBrandKit: (kit) => {
    const id = generateId();
    const now = Date.now();

    const newKit: BrandKit = {
      ...kit,
      id,
      colorPalette: kit.colorPalette || createDefaultColorPalette(),
      lightingStyles: kit.lightingStyles || [],
      photographyStyles: kit.photographyStyles || [],
      defaultFiboPresets: kit.defaultFiboPresets || { ...EMPTY_FIBO_PRESETS },
      styleKeywords: kit.styleKeywords || [],
      negativeKeywords: kit.negativeKeywords || [],
      isActive: false,
      isDefault: false,
      createdAt: now,
      updatedAt: now,
    };

    set((state) => ({
      brandKits: [...state.brandKits, newKit],
    }));

    get().saveToStorage();
    return id;
  },

  updateBrandKit: (id, updates) => {
    set((state) => ({
      brandKits: state.brandKits.map((kit) =>
        kit.id === id
          ? { ...kit, ...updates, updatedAt: Date.now() }
          : kit
      ),
    }));
    get().saveToStorage();
  },

  deleteBrandKit: (id) => {
    set((state) => ({
      brandKits: state.brandKits.filter((kit) => kit.id !== id),
      activeBrandKitId: state.activeBrandKitId === id ? null : state.activeBrandKitId,
    }));
    get().saveToStorage();
  },

  duplicateBrandKit: (id, newName) => {
    const original = get().brandKits.find((kit) => kit.id === id);
    if (!original) return '';

    const newId = generateId();
    const now = Date.now();

    const duplicate: BrandKit = {
      ...original,
      id: newId,
      name: newName,
      isActive: false,
      isDefault: false,
      createdAt: now,
      updatedAt: now,
      colorPalette: {
        ...original.colorPalette,
        id: generateId(),
        colors: original.colorPalette.colors.map((c) => ({ ...c, id: generateId() })),
      },
      lightingStyles: original.lightingStyles.map((s) => ({ ...s, id: generateId() })),
      photographyStyles: original.photographyStyles.map((s) => ({ ...s, id: generateId() })),
    };

    set((state) => ({
      brandKits: [...state.brandKits, duplicate],
    }));

    get().saveToStorage();
    return newId;
  },

  // ==================== Active Brand Kit ====================

  setActiveBrandKit: (id) => {
    set((state) => ({
      brandKits: state.brandKits.map((kit) => ({
        ...kit,
        isActive: kit.id === id,
      })),
      activeBrandKitId: id,
    }));
    get().saveToStorage();
  },

  getActiveBrandKit: () => {
    const state = get();
    return state.brandKits.find((kit) => kit.id === state.activeBrandKitId) || null;
  },

  // ==================== Style Lock ====================

  setStyleLock: (enabled) => {
    set((state) => ({
      styleLock: { ...state.styleLock, enabled },
    }));
    get().saveToStorage();
  },

  updateStyleLockSettings: (settings) => {
    set((state) => ({
      styleLock: { ...state.styleLock, ...settings },
    }));
    get().saveToStorage();
  },

  // ==================== Color Palette ====================

  updateColorPalette: (kitId, palette) => {
    set((state) => ({
      brandKits: state.brandKits.map((kit) =>
        kit.id === kitId
          ? { ...kit, colorPalette: { ...palette, updatedAt: Date.now() }, updatedAt: Date.now() }
          : kit
      ),
    }));
    get().saveToStorage();
  },

  addColorToPalette: (kitId, color) => {
    const newColor: BrandColor = {
      ...color,
      id: generateId(),
    };

    set((state) => ({
      brandKits: state.brandKits.map((kit) =>
        kit.id === kitId
          ? {
              ...kit,
              colorPalette: {
                ...kit.colorPalette,
                colors: [...kit.colorPalette.colors, newColor],
                updatedAt: Date.now(),
              },
              updatedAt: Date.now(),
            }
          : kit
      ),
    }));
    get().saveToStorage();
  },

  removeColorFromPalette: (kitId, colorId) => {
    set((state) => ({
      brandKits: state.brandKits.map((kit) =>
        kit.id === kitId
          ? {
              ...kit,
              colorPalette: {
                ...kit.colorPalette,
                colors: kit.colorPalette.colors.filter((c) => c.id !== colorId),
                updatedAt: Date.now(),
              },
              updatedAt: Date.now(),
            }
          : kit
      ),
    }));
    get().saveToStorage();
  },

  updateColor: (kitId, colorId, updates) => {
    set((state) => ({
      brandKits: state.brandKits.map((kit) =>
        kit.id === kitId
          ? {
              ...kit,
              colorPalette: {
                ...kit.colorPalette,
                colors: kit.colorPalette.colors.map((c) =>
                  c.id === colorId ? { ...c, ...updates } : c
                ),
                updatedAt: Date.now(),
              },
              updatedAt: Date.now(),
            }
          : kit
      ),
    }));
    get().saveToStorage();
  },

  // ==================== Lighting Styles ====================

  addLightingStyle: (kitId, style) => {
    const newStyle: LightingStyle = {
      ...style,
      id: generateId(),
    };

    set((state) => ({
      brandKits: state.brandKits.map((kit) =>
        kit.id === kitId
          ? {
              ...kit,
              lightingStyles: [...kit.lightingStyles, newStyle],
              updatedAt: Date.now(),
            }
          : kit
      ),
    }));
    get().saveToStorage();
  },

  removeLightingStyle: (kitId, styleId) => {
    set((state) => ({
      brandKits: state.brandKits.map((kit) =>
        kit.id === kitId
          ? {
              ...kit,
              lightingStyles: kit.lightingStyles.filter((s) => s.id !== styleId),
              updatedAt: Date.now(),
            }
          : kit
      ),
    }));
    get().saveToStorage();
  },

  updateLightingStyle: (kitId, styleId, updates) => {
    set((state) => ({
      brandKits: state.brandKits.map((kit) =>
        kit.id === kitId
          ? {
              ...kit,
              lightingStyles: kit.lightingStyles.map((s) =>
                s.id === styleId ? { ...s, ...updates } : s
              ),
              updatedAt: Date.now(),
            }
          : kit
      ),
    }));
    get().saveToStorage();
  },

  // ==================== Photography Styles ====================

  addPhotographyStyle: (kitId, style) => {
    const newStyle: PhotographyStyle = {
      ...style,
      id: generateId(),
    };

    set((state) => ({
      brandKits: state.brandKits.map((kit) =>
        kit.id === kitId
          ? {
              ...kit,
              photographyStyles: [...kit.photographyStyles, newStyle],
              updatedAt: Date.now(),
            }
          : kit
      ),
    }));
    get().saveToStorage();
  },

  removePhotographyStyle: (kitId, styleId) => {
    set((state) => ({
      brandKits: state.brandKits.map((kit) =>
        kit.id === kitId
          ? {
              ...kit,
              photographyStyles: kit.photographyStyles.filter((s) => s.id !== styleId),
              updatedAt: Date.now(),
            }
          : kit
      ),
    }));
    get().saveToStorage();
  },

  updatePhotographyStyle: (kitId, styleId, updates) => {
    set((state) => ({
      brandKits: state.brandKits.map((kit) =>
        kit.id === kitId
          ? {
              ...kit,
              photographyStyles: kit.photographyStyles.map((s) =>
                s.id === styleId ? { ...s, ...updates } : s
              ),
              updatedAt: Date.now(),
            }
          : kit
      ),
    }));
    get().saveToStorage();
  },

  // ==================== Apply Brand Kit to Prompt ====================

  applyBrandKitToPrompt: (prompt) => {
    const state = get();
    const activeKit = state.getActiveBrandKit();
    const { styleLock } = state;

    // If no active kit or style lock disabled, return original
    if (!activeKit || !styleLock.enabled) {
      return prompt;
    }

    let result = { ...prompt };

    // Apply lighting from default presets
    if (styleLock.lockLighting && activeKit.defaultFiboPresets.lightingPreset) {
      const preset = getLightingPreset(activeKit.defaultFiboPresets.lightingPreset);
      if (preset) {
        result.lighting = {
          ...result.lighting,
          ...preset.lighting,
        };
      }
    }

    // Apply camera settings from default presets
    if (styleLock.lockCamera && activeKit.defaultFiboPresets.cameraPreset) {
      const preset = getCameraPreset(activeKit.defaultFiboPresets.cameraPreset);
      if (preset && preset.photographic) {
        result.photographic_characteristics = {
          ...result.photographic_characteristics,
          ...preset.photographic,
        };
      }
    }

    // Apply mood/aesthetics from default presets
    if (styleLock.lockMood && activeKit.defaultFiboPresets.moodPreset) {
      const preset = getMoodPreset(activeKit.defaultFiboPresets.moodPreset);
      if (preset && preset.aesthetics) {
        result.aesthetics = {
          ...result.aesthetics,
          ...preset.aesthetics,
        };
      }
    }

    // Apply color scheme from palette if locked
    if (styleLock.lockColorPalette && activeKit.colorPalette.colors.length > 0) {
      const colorScheme = activeKit.colorPalette.colors
        .slice(0, 3)
        .map((c) => c.hex)
        .join(', ');
      result.aesthetics = {
        ...result.aesthetics,
        color_scheme: `brand colors (${colorScheme})`,
      };
    }

    // Apply artistic style if locked
    if (styleLock.lockArtisticStyle) {
      if (activeKit.artisticStyle) {
        result.artistic_style = activeKit.artisticStyle;
      }
      if (activeKit.styleMedium) {
        result.style_medium = activeKit.styleMedium;
      }
    }

    // Append style keywords to context
    if (activeKit.styleKeywords.length > 0) {
      const keywordsStr = activeKit.styleKeywords.join(', ');
      result.context = result.context
        ? `${result.context}, ${keywordsStr}`
        : keywordsStr;
    }

    return result;
  },

  // ==================== Persistence ====================

  loadFromStorage: () => {
    if (typeof window === 'undefined') return;

    try {
      const storedKits = localStorage.getItem(STORAGE_KEY);
      const storedLock = localStorage.getItem(STYLE_LOCK_KEY);

      if (storedKits) {
        const parsed = JSON.parse(storedKits);
        set({
          brandKits: parsed.brandKits || [],
          activeBrandKitId: parsed.activeBrandKitId || null,
          lastUsedColorPaletteId: parsed.lastUsedColorPaletteId || null,
          lastUsedLightingStyleId: parsed.lastUsedLightingStyleId || null,
          lastUsedPhotographyStyleId: parsed.lastUsedPhotographyStyleId || null,
        });
      }

      if (storedLock) {
        const parsedLock = JSON.parse(storedLock);
        set({
          styleLock: { ...DEFAULT_STYLE_LOCK, ...parsedLock },
        });
      }
    } catch (error) {
      console.error('Failed to load brand kits from storage:', error);
    }
  },

  saveToStorage: () => {
    if (typeof window === 'undefined') return;

    try {
      const state = get();

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          brandKits: state.brandKits,
          activeBrandKitId: state.activeBrandKitId,
          lastUsedColorPaletteId: state.lastUsedColorPaletteId,
          lastUsedLightingStyleId: state.lastUsedLightingStyleId,
          lastUsedPhotographyStyleId: state.lastUsedPhotographyStyleId,
        })
      );

      localStorage.setItem(STYLE_LOCK_KEY, JSON.stringify(state.styleLock));
    } catch (error) {
      console.error('Failed to save brand kits to storage:', error);
    }
  },

  exportBrandKit: (id) => {
    const kit = get().brandKits.find((k) => k.id === id);
    if (!kit) return '';

    return JSON.stringify(kit, null, 2);
  },

  importBrandKit: (json) => {
    try {
      const kit = JSON.parse(json) as BrandKit;

      // Validate required fields
      if (!kit.name || !kit.colorPalette) {
        throw new Error('Invalid brand kit format');
      }

      // Generate new IDs to avoid conflicts
      const newId = generateId();
      const now = Date.now();

      const importedKit: BrandKit = {
        ...kit,
        id: newId,
        isActive: false,
        isDefault: false,
        createdAt: now,
        updatedAt: now,
        colorPalette: {
          ...kit.colorPalette,
          id: generateId(),
          colors: kit.colorPalette.colors.map((c) => ({ ...c, id: generateId() })),
        },
        lightingStyles: (kit.lightingStyles || []).map((s) => ({ ...s, id: generateId() })),
        photographyStyles: (kit.photographyStyles || []).map((s) => ({ ...s, id: generateId() })),
      };

      set((state) => ({
        brandKits: [...state.brandKits, importedKit],
      }));

      get().saveToStorage();
      return newId;
    } catch (error) {
      console.error('Failed to import brand kit:', error);
      return null;
    }
  },

  // ==================== Reset ====================

  reset: () => {
    set(initialState);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(STYLE_LOCK_KEY);
    }
  },
}));

// ==================== Selector Hooks ====================

export const useActiveBrandKit = () => {
  return useBrandKitStore((state) => {
    return state.brandKits.find((kit) => kit.id === state.activeBrandKitId) || null;
  });
};

export const useStyleLock = () => {
  return useBrandKitStore((state) => state.styleLock);
};

export const useBrandKits = () => {
  return useBrandKitStore((state) => state.brandKits);
};

export const useIsStyleLockEnabled = () => {
  return useBrandKitStore((state) => state.styleLock.enabled && state.activeBrandKitId !== null);
};
