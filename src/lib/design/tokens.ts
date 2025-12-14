/**
 * Design Token System for Bria FIBO Dual-Canvas Image Editor
 *
 * This file centralizes all color values, gradients, and visual styles
 * to ensure consistency across the application and enable future theming.
 *
 * @module design/tokens
 */

// ==================== Feature Gradients ====================

/**
 * Feature-specific gradient classes for AI Magic features
 * Each feature has a distinct visual identity through color gradients
 */
export const featureGradients = {
  /** Scene Director - Creative/magical feel */
  sceneDirector: 'from-violet-500 to-purple-600',
  /** Product Photography - Professional/trustworthy */
  product: 'from-blue-500 to-cyan-500',
  /** Cleanup Wizard - Fresh/clean */
  cleanup: 'from-green-500 to-emerald-500',
  /** Mood Transformer - Warm/emotional */
  mood: 'from-orange-500 to-rose-500',
  /** Variations - Creative/playful */
  variations: 'from-pink-500 to-fuchsia-500',
  /** AI Magic panel header */
  aiMagic: 'from-violet-500 to-fuchsia-500',
  /** Primary action gradient (Apply, Generate buttons) */
  primary: 'from-blue-500 to-cyan-500',
} as const;

/**
 * Accent colors for each feature (solid colors for borders, backgrounds)
 */
export const featureAccentColors = {
  sceneDirector: {
    border: 'border-violet-500',
    bg: 'bg-violet-50',
    text: 'text-violet-700',
    ring: 'ring-violet-500/20',
  },
  product: {
    border: 'border-blue-500',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    ring: 'ring-blue-500/20',
  },
  cleanup: {
    border: 'border-green-500',
    bg: 'bg-green-50',
    text: 'text-green-700',
    ring: 'ring-green-500/20',
  },
  mood: {
    border: 'border-orange-500',
    bg: 'bg-orange-50',
    text: 'text-orange-700',
    ring: 'ring-orange-500/20',
  },
  variations: {
    border: 'border-pink-500',
    bg: 'bg-pink-50',
    text: 'text-pink-700',
    ring: 'ring-pink-500/20',
  },
} as const;

// ==================== Semantic Colors ====================

/**
 * Semantic color tokens for interactive states
 * Use these for consistent interaction feedback across the app
 */
export const semanticColors = {
  /** Active/selected state */
  active: {
    border: 'border-blue-500',
    bg: 'bg-blue-50',
    text: 'text-blue-600',
    bgSolid: 'bg-blue-500',
  },
  /** Hover state */
  hover: {
    border: 'hover:border-gray-300',
    bg: 'hover:bg-gray-50',
    text: 'hover:text-gray-700',
  },
  /** Disabled state */
  disabled: {
    border: 'border-gray-100',
    bg: 'bg-gray-50',
    text: 'text-gray-400',
    opacity: 'opacity-50',
  },
  /** Error state */
  error: {
    border: 'border-red-200',
    bg: 'bg-red-50',
    text: 'text-red-600',
  },
  /** Warning state */
  warning: {
    border: 'border-yellow-200',
    bg: 'bg-yellow-50',
    text: 'text-yellow-700',
  },
  /** Success state */
  success: {
    border: 'border-green-200',
    bg: 'bg-green-50',
    text: 'text-green-600',
  },
  /** Info state */
  info: {
    border: 'border-blue-200',
    bg: 'bg-blue-50',
    text: 'text-blue-600',
  },
} as const;

// ==================== Border Variants ====================

/**
 * Standardized border colors for consistent visual hierarchy
 * Primary: Main structural borders (sidebars, headers, panels)
 * Secondary: Sub-element borders (cards, inputs, sections)
 * Tertiary: Subtle separators and dividers
 */
export const borderColors = {
  /** Primary structural borders - Use for major layout elements */
  primary: 'border-gray-200',
  /** Secondary borders - Use for cards, inputs, nested elements */
  secondary: 'border-gray-200',
  /** Tertiary/subtle borders - Use for dividers within sections */
  tertiary: 'border-gray-100',
  /** Interactive element borders on hover */
  hoverInteractive: 'hover:border-gray-300',
  /** Focus ring for accessibility */
  focus: 'focus:border-blue-500',
  /** Dashed borders for drop zones, placeholders */
  dashed: 'border-dashed border-gray-300',
  /** Dashed borders hover state */
  dashedHover: 'hover:border-blue-400',
} as const;

// ==================== Background Colors ====================

/**
 * Background color tokens for surfaces and containers
 */
export const backgroundColors = {
  /** Primary surface (cards, panels) */
  surface: 'bg-white',
  /** Secondary/muted surface */
  surfaceMuted: 'bg-gray-50',
  /** Subtle backgrounds for sections */
  subtle: 'bg-gray-100',
  /** Overlay backgrounds */
  overlay: 'bg-black/20',
  overlayHeavy: 'bg-black/50',
  overlayLight: 'bg-white/80',
  /** Loading/processing overlay */
  loadingOverlay: 'bg-white/80 backdrop-blur-sm',
} as const;

// ==================== Text Colors ====================

/**
 * Text color tokens for typography hierarchy
 */
export const textColors = {
  /** Primary text - headings, important content */
  primary: 'text-gray-900',
  /** Secondary text - body text, descriptions */
  secondary: 'text-gray-700',
  /** Tertiary text - labels, captions */
  tertiary: 'text-gray-600',
  /** Muted text - hints, placeholders */
  muted: 'text-gray-500',
  /** Subtle text - timestamps, meta info */
  subtle: 'text-gray-400',
  /** Inverted text for dark backgrounds */
  inverted: 'text-white',
} as const;

// ==================== Shadow Tokens ====================

/**
 * Shadow tokens for elevation and depth
 */
export const shadows = {
  /** Subtle shadow for cards */
  card: 'shadow-sm',
  /** Medium shadow for dropdowns, modals */
  dropdown: 'shadow-md',
  /** Strong shadow for important elements */
  elevated: 'shadow-lg',
  /** Extra strong for modals */
  modal: 'shadow-2xl',
  /** Colored shadows for buttons */
  primary: 'shadow-lg shadow-blue-500/20',
  primaryHover: 'hover:shadow-blue-500/30',
  violet: 'shadow-lg shadow-violet-500/20',
  violetHover: 'hover:shadow-violet-500/30',
  /** Logo glow effect */
  logoGlow: 'shadow-lg shadow-blue-500/20',
} as const;

// ==================== Button Variants ====================

/**
 * Button style combinations for different contexts
 */
export const buttonStyles = {
  /** Primary gradient button (main actions) */
  primary: {
    base: 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white',
    hover: 'hover:shadow-lg hover:shadow-blue-500/30 hover:scale-[1.01]',
    disabled: 'disabled:opacity-50 disabled:cursor-not-allowed',
    shadow: 'shadow-lg shadow-blue-500/20',
  },
  /** Secondary button (less emphasis) */
  secondary: {
    base: 'bg-white border border-gray-200 text-gray-700',
    hover: 'hover:border-gray-300 hover:bg-gray-50',
    disabled: 'disabled:opacity-50 disabled:cursor-not-allowed',
  },
  /** Ghost button (minimal) */
  ghost: {
    base: 'text-gray-500',
    hover: 'hover:text-gray-700 hover:bg-gray-100',
    disabled: 'disabled:opacity-40 disabled:cursor-not-allowed',
  },
  /** Icon button */
  icon: {
    base: 'p-2 rounded-lg text-gray-500',
    hover: 'hover:text-gray-700 hover:bg-gray-100',
    active: 'text-blue-600 bg-blue-50',
    disabled: 'disabled:opacity-40 disabled:cursor-not-allowed',
  },
  /** Tool button (bottom toolbar) - with premium gradient active state */
  tool: {
    base: 'px-3 py-2 rounded-lg text-gray-600',
    hover: 'hover:bg-gray-100',
    active: 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/20',
    focus: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 focus-visible:ring-offset-2 focus-visible:ring-offset-white',
    disabled: 'disabled:opacity-40 disabled:cursor-not-allowed',
    /** Framer Motion scales */
    scale: {
      hover: 1.02,
      tap: 0.98,
    },
  },
} as const;

// ==================== Input Variants ====================

/**
 * Input field style combinations
 */
export const inputStyles = {
  /** Standard input */
  base: {
    default: 'border border-gray-200 bg-white text-gray-900 rounded-lg',
    placeholder: 'placeholder-gray-400',
    focus: 'focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500',
    disabled: 'disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed',
  },
  /** Select dropdown */
  select: {
    default: 'border border-gray-200 bg-white text-gray-900 rounded-lg',
    focus: 'focus:border-blue-400 focus:ring-1 focus:ring-blue-400/20',
  },
} as const;

// ==================== Feature-Specific Input Styles ====================

/**
 * Feature-colored input styles for consistent theming across AI features
 * Each feature has matching focus states for its accent color
 */
export const featureInputStyles = {
  sceneDirector: {
    focus: 'focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500',
  },
  product: {
    focus: 'focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500',
  },
  cleanup: {
    focus: 'focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500',
  },
  mood: {
    focus: 'focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500',
  },
  variations: {
    focus: 'focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500',
  },
} as const;

// ==================== Feature-Specific Selection Styles ====================

/**
 * Selection/toggle button styles for each feature
 * Used for preset buttons, mode selectors, etc.
 */
export const featureSelectionStyles = {
  sceneDirector: {
    selected: 'border-violet-500 bg-violet-50 text-violet-700',
    unselected: 'border-gray-200 bg-white text-gray-600 hover:border-gray-300',
  },
  product: {
    selected: 'border-blue-500 bg-blue-50 text-blue-700',
    unselected: 'border-gray-200 bg-white text-gray-600 hover:border-gray-300',
  },
  cleanup: {
    selected: 'border-green-500 bg-green-50 text-green-700',
    unselected: 'border-gray-200 bg-white text-gray-600 hover:border-gray-300',
  },
  mood: {
    selected: 'border-orange-500 bg-orange-50 text-orange-700',
    unselected: 'border-gray-200 bg-white text-gray-600 hover:border-gray-300',
  },
  variations: {
    selected: 'border-pink-500 bg-pink-50 text-pink-700',
    unselected: 'border-gray-200 bg-white text-gray-600 hover:border-gray-300',
  },
} as const;

// ==================== Feature Icon Colors ====================

/**
 * Checkmark/icon colors for selected states
 */
export const featureIconColors = {
  sceneDirector: 'text-violet-500',
  product: 'text-blue-500',
  cleanup: 'text-green-500',
  mood: 'text-orange-500',
  variations: 'text-pink-500',
} as const;

// ==================== Focus Ring ====================

/**
 * Consistent focus ring styles for accessibility
 */
export const focusRing = {
  default: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
  offset: 'focus-visible:ring-offset-2',
  inset: 'focus-visible:ring-inset focus-visible:ring-2 focus-visible:ring-blue-500',
} as const;

// ==================== Animation Tokens ====================

/**
 * Transition duration and easing tokens
 */
export const transitions = {
  fast: 'transition-all duration-150',
  default: 'transition-all duration-200',
  slow: 'transition-all duration-300',
  colors: 'transition-colors',
  transform: 'transition-transform',
} as const;

// ==================== Composable Utilities ====================

/**
 * Get feature accent colors by accent color key
 * Useful for AIFeatureCard and similar components
 */
export function getAccentColorsByKey(accentColor: string) {
  switch (accentColor) {
    case 'blue':
      return featureAccentColors.product;
    case 'green':
      return featureAccentColors.cleanup;
    case 'orange':
      return featureAccentColors.mood;
    case 'pink':
      return featureAccentColors.variations;
    case 'violet':
    default:
      return featureAccentColors.sceneDirector;
  }
}

/**
 * Get gradient class by accent color key
 */
export function getGradientByAccentColor(accentColor: string): string {
  switch (accentColor) {
    case 'blue':
      return featureGradients.product;
    case 'green':
      return featureGradients.cleanup;
    case 'orange':
      return featureGradients.mood;
    case 'pink':
      return featureGradients.variations;
    case 'violet':
    default:
      return featureGradients.sceneDirector;
  }
}

/**
 * Get hover border color by accent color key
 */
export function getHoverBorderByAccentColor(accentColor: string): string {
  switch (accentColor) {
    case 'blue':
      return 'hover:border-blue-500';
    case 'green':
      return 'hover:border-green-500';
    case 'orange':
      return 'hover:border-orange-500';
    case 'pink':
      return 'hover:border-pink-500';
    case 'violet':
    default:
      return 'hover:border-violet-500';
  }
}

// ==================== Type Exports ====================

export type FeatureGradientKey = keyof typeof featureGradients;
export type FeatureAccentKey = keyof typeof featureAccentColors;
export type SemanticColorKey = keyof typeof semanticColors;
export type BorderColorKey = keyof typeof borderColors;
export type BackgroundColorKey = keyof typeof backgroundColors;
export type TextColorKey = keyof typeof textColors;
export type FeatureInputStyleKey = keyof typeof featureInputStyles;
export type FeatureSelectionStyleKey = keyof typeof featureSelectionStyles;
