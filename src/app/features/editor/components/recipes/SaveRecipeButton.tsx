'use client';

import { useCallback } from 'react';
import { motion } from 'framer-motion';
import { BookmarkPlus, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  textColors,
} from '@/lib/design/tokens';
import {
  useWorkflowsStore,
  type AIFeatureSettings,
  type FIBOPresetSettings,
} from '../../lib/workflows';

// ==================== Types ====================

interface SaveRecipeButtonProps {
  /** AI feature settings to save */
  aiFeatureSettings?: AIFeatureSettings;
  /** FIBO preset settings to save */
  fiboPresets?: FIBOPresetSettings;
  /** Style DNA keywords */
  styleDNAKeywords?: string[];
  /** Style DNA strength */
  styleDNAStrength?: number;
  /** Button variant */
  variant?: 'icon' | 'text' | 'full';
  /** Button size */
  size?: 'sm' | 'md';
  /** Accent color for styling */
  accentColor?: string;
  /** Additional class names */
  className?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Test ID */
  'data-testid'?: string;
}

// ==================== Gradient map ====================

const ACCENT_GRADIENTS: Record<string, string> = {
  violet: 'from-violet-500 to-purple-600',
  blue: 'from-blue-500 to-cyan-500',
  green: 'from-green-500 to-emerald-500',
  orange: 'from-orange-500 to-rose-500',
  pink: 'from-pink-500 to-fuchsia-500',
};

const ACCENT_BORDERS: Record<string, string> = {
  violet: 'border-violet-300 hover:border-violet-400',
  blue: 'border-blue-300 hover:border-blue-400',
  green: 'border-green-300 hover:border-green-400',
  orange: 'border-orange-300 hover:border-orange-400',
  pink: 'border-pink-300 hover:border-pink-400',
};

const ACCENT_HOVER_BG: Record<string, string> = {
  violet: 'hover:bg-violet-50',
  blue: 'hover:bg-blue-50',
  green: 'hover:bg-green-50',
  orange: 'hover:bg-orange-50',
  pink: 'hover:bg-pink-50',
};

const ACCENT_TEXT: Record<string, string> = {
  violet: 'text-violet-600',
  blue: 'text-blue-600',
  green: 'text-green-600',
  orange: 'text-orange-600',
  pink: 'text-pink-600',
};

// ==================== Component ====================

export function SaveRecipeButton({
  aiFeatureSettings,
  fiboPresets,
  styleDNAKeywords,
  styleDNAStrength,
  variant = 'text',
  size = 'sm',
  accentColor = 'violet',
  className,
  disabled = false,
  'data-testid': testId,
}: SaveRecipeButtonProps) {
  const { openSaveDialog } = useWorkflowsStore();

  const handleClick = useCallback(() => {
    openSaveDialog({
      aiFeatureSettings,
      fiboPresets,
      styleDNAKeywords,
      styleDNAStrength,
    });
  }, [openSaveDialog, aiFeatureSettings, fiboPresets, styleDNAKeywords, styleDNAStrength]);

  const gradient = ACCENT_GRADIENTS[accentColor] || ACCENT_GRADIENTS.violet;
  const borderClass = ACCENT_BORDERS[accentColor] || ACCENT_BORDERS.violet;
  const hoverBg = ACCENT_HOVER_BG[accentColor] || ACCENT_HOVER_BG.violet;
  const textClass = ACCENT_TEXT[accentColor] || ACCENT_TEXT.violet;

  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const padding = size === 'sm' ? 'p-1.5' : 'p-2';
  const fontSize = size === 'sm' ? 'text-[10px]' : 'text-xs';

  if (variant === 'icon') {
    return (
      <motion.button
        onClick={handleClick}
        disabled={disabled}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={cn(
          padding,
          'rounded-lg border transition-colors',
          disabled
            ? 'opacity-50 cursor-not-allowed border-gray-200'
            : cn(borderClass, hoverBg),
          className
        )}
        title="Save as recipe"
        data-testid={testId || 'save-recipe-btn'}
      >
        <BookmarkPlus className={cn(iconSize, disabled ? textColors.muted : textClass)} />
      </motion.button>
    );
  }

  if (variant === 'text') {
    return (
      <motion.button
        onClick={handleClick}
        disabled={disabled}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className={cn(
          'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border transition-colors',
          fontSize,
          'font-medium',
          disabled
            ? 'opacity-50 cursor-not-allowed border-gray-200 text-gray-400'
            : cn(borderClass, hoverBg, textClass),
          className
        )}
        data-testid={testId || 'save-recipe-btn'}
      >
        <BookmarkPlus className={iconSize} />
        Save Recipe
      </motion.button>
    );
  }

  // Full variant with gradient
  return (
    <motion.button
      onClick={handleClick}
      disabled={disabled}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        'w-full flex items-center justify-center gap-2 py-2 rounded-xl transition-all',
        fontSize,
        'font-medium',
        disabled
          ? 'opacity-50 cursor-not-allowed bg-gray-100 text-gray-400'
          : cn('bg-gradient-to-r', gradient, textColors.inverted, 'shadow-md hover:shadow-lg'),
        className
      )}
      data-testid={testId || 'save-recipe-btn'}
    >
      <Sparkles className={iconSize} />
      Save as Recipe
    </motion.button>
  );
}

export type { SaveRecipeButtonProps };
