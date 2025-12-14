'use client';

import { useState, useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';

// ==================== Types ====================

export type DensityLevel = 'compact' | 'comfortable' | 'spacious';
export type ToolbarMode = 'full' | 'icon-only';
export type LayoutOrientation = 'horizontal' | 'vertical';

export interface DensityConfig {
  level: DensityLevel;
  toolbarMode: ToolbarMode;
  orientation: LayoutOrientation;
  sidebarWidth: number;
  collapsedWidth: number;
  spacing: SpacingScale;
  typography: TypographyScale;
  thumbnailSize: ThumbnailSize;
}

export interface SpacingScale {
  xs: string;  // gap-0.5 | gap-1 | gap-2
  sm: string;  // gap-1 | gap-2 | gap-3
  md: string;  // gap-2 | gap-3 | gap-4
  lg: string;  // gap-3 | gap-4 | gap-6
  xl: string;  // gap-4 | gap-6 | gap-8
  padding: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
  };
}

export interface TypographyScale {
  xs: string;   // text-[9px] | text-[10px] | text-xs
  sm: string;   // text-[10px] | text-xs | text-sm
  md: string;   // text-xs | text-sm | text-base
  lg: string;   // text-sm | text-base | text-lg
  icon: {
    xs: string; // w-3 h-3 | w-4 h-4 | w-5 h-5
    sm: string; // w-4 h-4 | w-5 h-5 | w-6 h-6
    md: string; // w-5 h-5 | w-6 h-6 | w-7 h-7
  };
}

export interface ThumbnailSize {
  small: number;  // 48 | 64 | 80
  medium: number; // 64 | 80 | 96
  large: number;  // 80 | 96 | 128
}

export interface ViewportInfo {
  width: number;
  height: number;
  isUltrawide: boolean;      // > 2000px width
  isVertical: boolean;        // height > width
  isCompact: boolean;         // < 1200px width
  pixelDensity: number;
}

export interface CanvasInfo {
  zoomLevel: number;
  availableWidth: number;
  availableHeight: number;
}

export interface DensityPreferences {
  viewportHash: string;
  level: DensityLevel;
  toolbarMode: ToolbarMode;
  autoAdjust: boolean;
}

// ==================== Constants ====================

const STORAGE_KEY = 'bria-ui-density-preferences';

// Viewport thresholds
const VIEWPORT_THRESHOLDS = {
  ultrawide: 2000,
  large: 1600,
  medium: 1200,
  compact: 900,
} as const;

// Sidebar widths based on viewport
const SIDEBAR_WIDTHS: Record<DensityLevel, { expanded: number; collapsed: number }> = {
  compact: { expanded: 260, collapsed: 48 },
  comfortable: { expanded: 320, collapsed: 56 },
  spacious: { expanded: 380, collapsed: 64 },
};

// Spacing scales
const SPACING_SCALES: Record<DensityLevel, SpacingScale> = {
  compact: {
    xs: 'gap-0.5',
    sm: 'gap-1',
    md: 'gap-2',
    lg: 'gap-3',
    xl: 'gap-4',
    padding: {
      xs: 'p-1',
      sm: 'p-1.5',
      md: 'p-2',
      lg: 'p-3',
    },
  },
  comfortable: {
    xs: 'gap-1',
    sm: 'gap-2',
    md: 'gap-3',
    lg: 'gap-4',
    xl: 'gap-6',
    padding: {
      xs: 'p-1.5',
      sm: 'p-2',
      md: 'p-3',
      lg: 'p-4',
    },
  },
  spacious: {
    xs: 'gap-2',
    sm: 'gap-3',
    md: 'gap-4',
    lg: 'gap-6',
    xl: 'gap-8',
    padding: {
      xs: 'p-2',
      sm: 'p-3',
      md: 'p-4',
      lg: 'p-6',
    },
  },
};

// Typography scales
const TYPOGRAPHY_SCALES: Record<DensityLevel, TypographyScale> = {
  compact: {
    xs: 'text-[9px]',
    sm: 'text-[10px]',
    md: 'text-xs',
    lg: 'text-sm',
    icon: {
      xs: 'w-3 h-3',
      sm: 'w-4 h-4',
      md: 'w-5 h-5',
    },
  },
  comfortable: {
    xs: 'text-[10px]',
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
    icon: {
      xs: 'w-4 h-4',
      sm: 'w-5 h-5',
      md: 'w-6 h-6',
    },
  },
  spacious: {
    xs: 'text-xs',
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    icon: {
      xs: 'w-5 h-5',
      sm: 'w-6 h-6',
      md: 'w-7 h-7',
    },
  },
};

// Thumbnail sizes
const THUMBNAIL_SIZES: Record<DensityLevel, ThumbnailSize> = {
  compact: { small: 48, medium: 64, large: 80 },
  comfortable: { small: 64, medium: 80, large: 96 },
  spacious: { small: 80, medium: 96, large: 128 },
};

// ==================== Utility Functions ====================

/**
 * Generate a hash for the current viewport configuration
 * Used to store preferences per viewport setup
 */
function generateViewportHash(width: number, height: number): string {
  // Round to nearest 100 to group similar viewports
  const roundedWidth = Math.round(width / 100) * 100;
  const roundedHeight = Math.round(height / 100) * 100;
  const isVertical = height > width;
  const isUltrawide = width > VIEWPORT_THRESHOLDS.ultrawide;

  return `${roundedWidth}x${roundedHeight}-${isVertical ? 'v' : 'h'}-${isUltrawide ? 'uw' : 'std'}`;
}

/**
 * Calculate optimal density level based on viewport
 */
function calculateOptimalDensity(viewport: ViewportInfo): DensityLevel {
  if (viewport.isCompact) return 'compact';
  if (viewport.isUltrawide) return 'spacious';
  return 'comfortable';
}

/**
 * Calculate toolbar mode based on canvas zoom
 */
function calculateToolbarMode(canvasZoom: number, viewportWidth: number): ToolbarMode {
  // When zoomed out far (< 50%), compress toolbar
  if (canvasZoom < 0.5) return 'icon-only';
  // On compact screens, prefer icon-only
  if (viewportWidth < VIEWPORT_THRESHOLDS.compact) return 'icon-only';
  return 'full';
}

/**
 * Calculate layout orientation based on viewport
 */
function calculateOrientation(viewport: ViewportInfo): LayoutOrientation {
  return viewport.isVertical ? 'horizontal' : 'vertical';
}

// ==================== Storage Functions ====================

const DEFAULT_PREFERENCES: DensityPreferences = {
  viewportHash: '',
  level: 'comfortable',
  toolbarMode: 'full',
  autoAdjust: true,
};

let cachedPreferences: Map<string, DensityPreferences> | null = null;

function getStoredPreferences(): Map<string, DensityPreferences> {
  if (typeof window === 'undefined') {
    return new Map();
  }

  if (cachedPreferences !== null) {
    return cachedPreferences;
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      cachedPreferences = new Map(Object.entries(parsed));
      return cachedPreferences;
    }
  } catch {
    // Ignore parse errors
  }

  cachedPreferences = new Map();
  return cachedPreferences;
}

function savePreferences(preferences: Map<string, DensityPreferences>): void {
  if (typeof window === 'undefined') return;

  try {
    const obj = Object.fromEntries(preferences);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
    cachedPreferences = preferences;
  } catch {
    // Ignore storage errors
  }
}

function subscribeToStorage(callback: () => void) {
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedPreferences = null;
      callback();
    }
  };
  window.addEventListener('storage', handleStorage);
  return () => window.removeEventListener('storage', handleStorage);
}

function getServerSnapshot(): Map<string, DensityPreferences> {
  return new Map();
}

// ==================== Hook ====================

export interface UseUIDensityOptions {
  canvasZoom?: number;
  enableAutoAdjust?: boolean;
}

export interface UseUIDensityReturn {
  // Current configuration
  config: DensityConfig;
  viewport: ViewportInfo;

  // Density level controls
  densityLevel: DensityLevel;
  setDensityLevel: (level: DensityLevel) => void;

  // Toolbar controls
  toolbarMode: ToolbarMode;
  setToolbarMode: (mode: ToolbarMode) => void;

  // Auto-adjust controls
  autoAdjust: boolean;
  setAutoAdjust: (enabled: boolean) => void;

  // Computed values for easy access
  sidebarWidth: number;
  collapsedWidth: number;
  spacing: SpacingScale;
  typography: TypographyScale;
  thumbnailSize: ThumbnailSize;
  orientation: LayoutOrientation;

  // CSS class helpers
  getSpacingClass: (size: keyof SpacingScale) => string;
  getPaddingClass: (size: keyof SpacingScale['padding']) => string;
  getTextClass: (size: keyof TypographyScale) => string;
  getIconClass: (size: keyof TypographyScale['icon']) => string;
}

export function useUIDensity(options: UseUIDensityOptions = {}): UseUIDensityReturn {
  const { canvasZoom = 1, enableAutoAdjust = true } = options;

  // Get stored preferences with SSR safety
  const storedPrefs = useSyncExternalStore(
    subscribeToStorage,
    getStoredPreferences,
    getServerSnapshot
  );

  // Viewport state
  const [viewport, setViewport] = useState<ViewportInfo>(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1920,
    height: typeof window !== 'undefined' ? window.innerHeight : 1080,
    isUltrawide: false,
    isVertical: false,
    isCompact: false,
    pixelDensity: typeof window !== 'undefined' ? window.devicePixelRatio : 1,
  }));

  // Generate viewport hash
  const viewportHash = useMemo(
    () => generateViewportHash(viewport.width, viewport.height),
    [viewport.width, viewport.height]
  );

  // Get preferences for current viewport
  const currentPrefs = useMemo(() => {
    return storedPrefs.get(viewportHash) || { ...DEFAULT_PREFERENCES, viewportHash };
  }, [storedPrefs, viewportHash]);

  // Local state with fallback to stored preferences
  const [densityLevel, setDensityLevelState] = useState<DensityLevel>(currentPrefs.level);
  const [toolbarMode, setToolbarModeState] = useState<ToolbarMode>(currentPrefs.toolbarMode);
  const [autoAdjust, setAutoAdjustState] = useState<boolean>(currentPrefs.autoAdjust);

  // Sync with stored preferences when viewport changes
  useEffect(() => {
    setDensityLevelState(currentPrefs.level);
    setToolbarModeState(currentPrefs.toolbarMode);
    setAutoAdjustState(currentPrefs.autoAdjust);
  }, [currentPrefs]);

  // Update viewport info on resize
  useEffect(() => {
    const updateViewport = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;

      setViewport({
        width,
        height,
        isUltrawide: width > VIEWPORT_THRESHOLDS.ultrawide,
        isVertical: height > width,
        isCompact: width < VIEWPORT_THRESHOLDS.medium,
        pixelDensity: window.devicePixelRatio,
      });
    };

    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  // Auto-adjust density based on viewport when enabled
  useEffect(() => {
    if (!autoAdjust || !enableAutoAdjust) return;

    const optimalDensity = calculateOptimalDensity(viewport);
    if (optimalDensity !== densityLevel) {
      setDensityLevelState(optimalDensity);
    }

    const optimalToolbarMode = calculateToolbarMode(canvasZoom, viewport.width);
    if (optimalToolbarMode !== toolbarMode) {
      setToolbarModeState(optimalToolbarMode);
    }
  }, [viewport, canvasZoom, autoAdjust, enableAutoAdjust, densityLevel, toolbarMode]);

  // Save preferences
  const saveCurrentPreferences = useCallback(() => {
    const prefs: DensityPreferences = {
      viewportHash,
      level: densityLevel,
      toolbarMode,
      autoAdjust,
    };

    const allPrefs = new Map(storedPrefs);
    allPrefs.set(viewportHash, prefs);
    savePreferences(allPrefs);
  }, [viewportHash, densityLevel, toolbarMode, autoAdjust, storedPrefs]);

  // Setters with persistence
  const setDensityLevel = useCallback((level: DensityLevel) => {
    setDensityLevelState(level);
    setAutoAdjustState(false); // Disable auto-adjust when user manually changes
  }, []);

  const setToolbarMode = useCallback((mode: ToolbarMode) => {
    setToolbarModeState(mode);
  }, []);

  const setAutoAdjust = useCallback((enabled: boolean) => {
    setAutoAdjustState(enabled);
  }, []);

  // Save preferences when they change
  useEffect(() => {
    saveCurrentPreferences();
  }, [saveCurrentPreferences]);

  // Compute configuration
  const config = useMemo<DensityConfig>(() => {
    const widths = SIDEBAR_WIDTHS[densityLevel];
    // Override for ultrawide monitors
    const sidebarWidth = viewport.isUltrawide
      ? Math.max(widths.expanded, 320)
      : widths.expanded;

    return {
      level: densityLevel,
      toolbarMode,
      orientation: calculateOrientation(viewport),
      sidebarWidth,
      collapsedWidth: widths.collapsed,
      spacing: SPACING_SCALES[densityLevel],
      typography: TYPOGRAPHY_SCALES[densityLevel],
      thumbnailSize: THUMBNAIL_SIZES[densityLevel],
    };
  }, [densityLevel, toolbarMode, viewport]);

  // Helper functions
  const getSpacingClass = useCallback((size: keyof SpacingScale) => {
    const value = config.spacing[size];
    return typeof value === 'string' ? value : '';
  }, [config.spacing]);

  const getPaddingClass = useCallback((size: keyof SpacingScale['padding']) => {
    return config.spacing.padding[size];
  }, [config.spacing.padding]);

  const getTextClass = useCallback((size: keyof TypographyScale) => {
    const value = config.typography[size];
    return typeof value === 'string' ? value : '';
  }, [config.typography]);

  const getIconClass = useCallback((size: keyof TypographyScale['icon']) => {
    return config.typography.icon[size];
  }, [config.typography.icon]);

  return {
    config,
    viewport,
    densityLevel,
    setDensityLevel,
    toolbarMode,
    setToolbarMode,
    autoAdjust,
    setAutoAdjust,
    sidebarWidth: config.sidebarWidth,
    collapsedWidth: config.collapsedWidth,
    spacing: config.spacing,
    typography: config.typography,
    thumbnailSize: config.thumbnailSize,
    orientation: config.orientation,
    getSpacingClass,
    getPaddingClass,
    getTextClass,
    getIconClass,
  };
}
