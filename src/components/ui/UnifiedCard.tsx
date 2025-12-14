'use client';

import React, { createContext, useContext, ReactNode, useState, useCallback, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LucideIcon, Heart, MoreVertical, Play, Star, Clock, Hash, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AnimatedProgressRing } from '@/components/ui/AnimatedProgressRing';
import {
  borderColors,
  backgroundColors,
  textColors,
  semanticColors,
  getGradientByAccentColor,
  getHoverBorderByAccentColor,
} from '@/lib/design/tokens';

// ==================== Types ====================

type AccentColor = 'violet' | 'blue' | 'green' | 'orange' | 'pink' | 'cyan' | 'amber' | 'gray';
type CardVariant = 'default' | 'compact' | 'thumbnail' | 'feature';
type CardSize = 'sm' | 'md' | 'lg';

interface UnifiedCardContextValue {
  isLoading: boolean;
  disabled: boolean;
  accentColor: AccentColor;
  variant: CardVariant;
  size: CardSize;
  isFavorite: boolean;
  isSelected: boolean;
  isHovered: boolean;
  setIsHovered: (hovered: boolean) => void;
}

interface UnifiedCardProps {
  children: ReactNode;
  isLoading?: boolean;
  disabled?: boolean;
  accentColor?: AccentColor;
  variant?: CardVariant;
  size?: CardSize;
  isFavorite?: boolean;
  isSelected?: boolean;
  onClick?: () => void;
  onHover?: () => void;
  onHoverEnd?: () => void;
  className?: string;
  'data-testid'?: string;
}

interface GradientHeaderProps {
  children?: ReactNode;
  gradient?: string;
  className?: string;
  'data-testid'?: string;
}

interface IconBadgeProps {
  icon: React.ElementType;
  gradient?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  'data-testid'?: string;
}

interface FavoriteButtonProps {
  isFavorite?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  className?: string;
  'data-testid'?: string;
}

interface PreviewProps {
  imageUrl: string;
  aspectRatio?: 'square' | 'video' | 'portrait';
  label?: string;
  alt?: string;
  className?: string;
  'data-testid'?: string;
}

interface ControlsProps {
  children: ReactNode;
  className?: string;
  'data-testid'?: string;
}

interface SectionProps {
  label: string;
  children: ReactNode;
  badge?: string;
  className?: string;
  'data-testid'?: string;
}

interface ErrorDisplayProps {
  error: string | null;
  className?: string;
  'data-testid'?: string;
}

interface ActionButtonProps {
  onClick: () => void;
  disabled?: boolean;
  icon?: React.ElementType;
  loadingText?: string;
  children: ReactNode;
  gradient?: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  'data-testid'?: string;
}

interface InfoTextProps {
  children: ReactNode;
  className?: string;
  'data-testid'?: string;
}

interface ResultsGridProps {
  results: { url: string; label: string }[];
  onSelect: (url: string, label: string) => void;
  columns?: 2 | 3 | 4;
  label?: string;
  showLabels?: boolean;
  className?: string;
  'data-testid'?: string;
}

interface ContentProps {
  children: ReactNode;
  className?: string;
  'data-testid'?: string;
}

interface TitleProps {
  children: ReactNode;
  badge?: string;
  badgeVariant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  className?: string;
  'data-testid'?: string;
}

interface DescriptionProps {
  children: ReactNode;
  lines?: 1 | 2 | 3;
  className?: string;
  'data-testid'?: string;
}

interface MetaRowProps {
  children: ReactNode;
  className?: string;
  'data-testid'?: string;
}

interface MetaItemProps {
  icon?: React.ElementType;
  children: ReactNode;
  className?: string;
  'data-testid'?: string;
}

interface TagsProps {
  tags: string[];
  maxVisible?: number;
  className?: string;
  'data-testid'?: string;
}

interface RatingProps {
  rating: number;
  totalRatings?: number;
  size?: 'xs' | 'sm';
  className?: string;
  'data-testid'?: string;
}

interface ActionsRowProps {
  children: ReactNode;
  className?: string;
  'data-testid'?: string;
}

interface MenuButtonProps {
  children?: ReactNode;
  isOpen?: boolean;
  onToggle?: () => void;
  className?: string;
  'data-testid'?: string;
}

interface MenuProps {
  children: ReactNode;
  isOpen: boolean;
  onClose: () => void;
  className?: string;
  'data-testid'?: string;
}

interface MenuItemProps {
  icon?: React.ElementType;
  onClick: () => void;
  variant?: 'default' | 'danger';
  children: ReactNode;
  className?: string;
  'data-testid'?: string;
}

interface ProgressOverlayProps {
  progress?: number;
  className?: string;
  'data-testid'?: string;
}

interface HoverActionsProps {
  children: ReactNode;
  className?: string;
  'data-testid'?: string;
}

interface FooterProps {
  children: ReactNode;
  className?: string;
  'data-testid'?: string;
}

// ==================== Context ====================

const UnifiedCardContext = createContext<UnifiedCardContextValue>({
  isLoading: false,
  disabled: false,
  accentColor: 'violet',
  variant: 'default',
  size: 'md',
  isFavorite: false,
  isSelected: false,
  isHovered: false,
  setIsHovered: () => {},
});

const useUnifiedCard = () => useContext(UnifiedCardContext);

// ==================== Badge Variants ====================

const BADGE_VARIANTS = {
  default: 'bg-gray-100 text-gray-700',
  success: 'bg-green-100 text-green-700',
  warning: 'bg-yellow-100 text-yellow-700',
  error: 'bg-red-100 text-red-700',
  info: 'bg-blue-100 text-blue-700',
};

// ==================== Main Component ====================

function UnifiedCardRoot({
  children,
  isLoading = false,
  disabled = false,
  accentColor = 'violet',
  variant = 'default',
  size = 'md',
  isFavorite = false,
  isSelected = false,
  onClick,
  onHover,
  onHoverEnd,
  className,
  'data-testid': testId,
}: UnifiedCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
    onHover?.();
  }, [onHover]);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    onHoverEnd?.();
  }, [onHoverEnd]);

  const baseClasses = cn(
    'relative rounded-xl border overflow-hidden transition-all',
    borderColors.primary,
    backgroundColors.surface,
    isSelected && 'border-blue-500 ring-2 ring-blue-500/30',
    disabled && 'opacity-50 cursor-not-allowed',
    onClick && !disabled && 'cursor-pointer hover:border-gray-300 hover:shadow-md'
  );

  const variantClasses = {
    default: 'space-y-4',
    compact: 'flex items-center gap-3 p-2.5',
    thumbnail: '',
    feature: 'group',
  };

  const WrapperComponent = onClick && !disabled ? motion.button : motion.div;

  return (
    <UnifiedCardContext.Provider
      value={{
        isLoading,
        disabled,
        accentColor,
        variant,
        size,
        isFavorite,
        isSelected,
        isHovered,
        setIsHovered,
      }}
    >
      <WrapperComponent
        onClick={onClick && !disabled ? onClick : undefined}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        whileHover={onClick ? { scale: 1.02 } : undefined}
        whileTap={onClick ? { scale: 0.98 } : undefined}
        className={cn(baseClasses, variantClasses[variant], className)}
        data-testid={testId}
      >
        {children}
      </WrapperComponent>
    </UnifiedCardContext.Provider>
  );
}

// ==================== Gradient Header ====================

function GradientHeader({
  children,
  gradient,
  className,
  'data-testid': testId,
}: GradientHeaderProps) {
  const { accentColor } = useUnifiedCard();
  const gradientClass = gradient || getGradientByAccentColor(accentColor);

  return (
    <div
      className={cn('relative h-20 bg-gradient-to-br', gradientClass, className)}
      data-testid={testId || 'unified-card-header'}
    >
      {children}
    </div>
  );
}

// ==================== Icon Badge ====================

function IconBadge({
  icon: Icon,
  gradient,
  size = 'md',
  className,
  'data-testid': testId,
}: IconBadgeProps) {
  const { accentColor } = useUnifiedCard();
  const gradientClass = gradient || getGradientByAccentColor(accentColor);

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  const iconSizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  return (
    <div
      className={cn(
        'rounded-xl flex items-center justify-center bg-gradient-to-br',
        gradientClass,
        sizeClasses[size],
        className
      )}
      data-testid={testId || 'unified-card-icon-badge'}
    >
      <Icon className={cn(iconSizeClasses[size], textColors.inverted)} />
    </div>
  );
}

// ==================== Favorite Button ====================

function FavoriteButton({
  isFavorite: propIsFavorite,
  onClick,
  className,
  'data-testid': testId,
}: FavoriteButtonProps) {
  const { isFavorite: contextIsFavorite } = useUnifiedCard();
  const isFav = propIsFavorite ?? contextIsFavorite;

  return (
    <button
      onClick={onClick}
      className={cn(
        'p-1.5 rounded-lg bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-colors',
        className
      )}
      data-testid={testId || 'unified-card-favorite-btn'}
    >
      <Heart
        className={cn(
          'w-4 h-4',
          isFav ? 'fill-red-500 text-red-500' : textColors.inverted
        )}
      />
    </button>
  );
}

// ==================== Preview ====================

function Preview({
  imageUrl,
  aspectRatio = 'video',
  label,
  alt = 'Preview image',
  className,
  'data-testid': testId,
}: PreviewProps) {
  const aspectClasses = {
    square: 'aspect-square',
    video: 'aspect-video',
    portrait: 'aspect-[3/4]',
  };

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg',
        backgroundColors.subtle,
        'border',
        borderColors.primary,
        aspectClasses[aspectRatio],
        className
      )}
      data-testid={testId || 'unified-card-preview'}
    >
      <img src={imageUrl} alt={alt} className="w-full h-full object-contain" />
      {label && (
        <div
          className={cn(
            'absolute bottom-2 left-2 px-2 py-1 rounded text-[10px]',
            backgroundColors.overlayHeavy,
            textColors.inverted
          )}
        >
          {label}
        </div>
      )}
    </div>
  );
}

// ==================== Controls ====================

function Controls({ children, className, 'data-testid': testId }: ControlsProps) {
  return (
    <div className={cn('space-y-4', className)} data-testid={testId || 'unified-card-controls'}>
      {children}
    </div>
  );
}

// ==================== Section ====================

function Section({ label, children, badge, className, 'data-testid': testId }: SectionProps) {
  return (
    <div className={className} data-testid={testId}>
      <label className={cn('text-xs font-medium mb-1.5 block', textColors.tertiary)}>
        {label}
        {badge && <span className={cn('ml-1', textColors.muted)}>({badge})</span>}
      </label>
      {children}
    </div>
  );
}

// ==================== Error Display ====================

function ErrorDisplay({ error, className, 'data-testid': testId }: ErrorDisplayProps) {
  if (!error) return null;

  return (
    <div
      className={cn(
        'p-2 rounded-lg text-xs border',
        semanticColors.error.bg,
        semanticColors.error.border,
        semanticColors.error.text,
        className
      )}
      data-testid={testId || 'unified-card-error'}
    >
      {error}
    </div>
  );
}

// ==================== Action Button ====================

function ActionButton({
  onClick,
  disabled: buttonDisabled,
  icon: Icon,
  loadingText = 'Processing...',
  children,
  gradient,
  variant = 'primary',
  size = 'md',
  className,
  'data-testid': testId,
}: ActionButtonProps) {
  const { isLoading, disabled: contextDisabled, accentColor } = useUnifiedCard();
  const isDisabled = buttonDisabled ?? (isLoading || contextDisabled);
  const gradientClass = gradient || getGradientByAccentColor(accentColor);

  const sizeClasses = {
    sm: 'py-1.5 text-xs',
    md: 'py-2.5 text-sm',
    lg: 'py-3 text-base',
  };

  const variantClasses = {
    primary: isDisabled
      ? cn(semanticColors.disabled.bg, semanticColors.disabled.text, 'cursor-not-allowed')
      : cn('bg-gradient-to-r', gradientClass, textColors.inverted, 'shadow-lg hover:shadow-xl'),
    secondary: cn(
      'border',
      borderColors.primary,
      textColors.secondary,
      'hover:bg-gray-50',
      isDisabled && 'opacity-50 cursor-not-allowed'
    ),
    ghost: cn(
      textColors.muted,
      'hover:bg-gray-100 hover:text-gray-700',
      isDisabled && 'opacity-50 cursor-not-allowed'
    ),
  };

  return (
    <button
      onClick={onClick}
      disabled={isDisabled}
      className={cn(
        'w-full flex items-center justify-center gap-2 rounded-xl font-medium transition-all',
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
      data-testid={testId || 'unified-card-action-btn'}
    >
      {isLoading ? (
        <>
          <AnimatedProgressRing
            size="xs"
            variant="violet"
            className="shadow-none"
            data-testid={testId ? `${testId}-loading-ring` : 'unified-card-loading-ring'}
          />
          <span>{loadingText}</span>
        </>
      ) : (
        <>
          {Icon && <Icon className="w-4 h-4" />}
          <span>{children}</span>
        </>
      )}
    </button>
  );
}

// ==================== Info Text ====================

function InfoText({ children, className, 'data-testid': testId }: InfoTextProps) {
  return (
    <p
      className={cn('text-[10px] text-center', textColors.subtle, className)}
      data-testid={testId || 'unified-card-info'}
    >
      {children}
    </p>
  );
}

// ==================== Results Grid ====================

function ResultsGrid({
  results,
  onSelect,
  columns = 4,
  label = 'Generated Results',
  showLabels = false,
  className,
  'data-testid': testId,
}: ResultsGridProps) {
  const { accentColor } = useUnifiedCard();

  if (results.length === 0) return null;

  const hoverColor = getHoverBorderByAccentColor(accentColor);

  return (
    <div className={className} data-testid={testId || 'unified-card-results'}>
      <label className={cn('text-xs font-medium mb-1.5 block', textColors.tertiary)}>{label}</label>
      <div className={cn('grid gap-1', columns === 2 ? 'grid-cols-2' : columns === 3 ? 'grid-cols-3' : 'grid-cols-4')}>
        {results.map((result, i) => (
          <button
            key={i}
            onClick={() => onSelect(result.url, result.label)}
            className={cn(
              'group relative aspect-square rounded overflow-hidden border transition-colors',
              borderColors.primary,
              hoverColor
            )}
            data-testid={`unified-card-result-${i}`}
          >
            <img src={result.url} alt={result.label} className="w-full h-full object-cover" />
            {showLabels && (
              <div className="absolute inset-x-0 bottom-0 p-1 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <p className={cn('text-[9px] font-medium truncate', textColors.inverted)}>
                  {result.label}
                </p>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

// ==================== Content ====================

function Content({ children, className, 'data-testid': testId }: ContentProps) {
  return (
    <div className={cn('p-3 space-y-2', className)} data-testid={testId || 'unified-card-content'}>
      {children}
    </div>
  );
}

// ==================== Title ====================

function Title({
  children,
  badge,
  badgeVariant = 'default',
  className,
  'data-testid': testId,
}: TitleProps) {
  return (
    <div className="flex items-start justify-between gap-2">
      <h3
        className={cn('text-sm font-semibold leading-tight', textColors.primary, className)}
        data-testid={testId || 'unified-card-title'}
      >
        {children}
      </h3>
      {badge && (
        <span
          className={cn(
            'px-1.5 py-0.5 rounded text-[9px] font-medium shrink-0',
            BADGE_VARIANTS[badgeVariant]
          )}
        >
          {badge}
        </span>
      )}
    </div>
  );
}

// ==================== Description ====================

function Description({ children, lines = 2, className, 'data-testid': testId }: DescriptionProps) {
  const lineClasses = {
    1: 'line-clamp-1',
    2: 'line-clamp-2',
    3: 'line-clamp-3',
  };

  return (
    <p
      className={cn('text-xs', textColors.muted, lineClasses[lines], className)}
      data-testid={testId || 'unified-card-description'}
    >
      {children}
    </p>
  );
}

// ==================== Meta Row ====================

function MetaRow({ children, className, 'data-testid': testId }: MetaRowProps) {
  return (
    <div
      className={cn('flex items-center gap-3 text-[10px]', textColors.subtle, className)}
      data-testid={testId || 'unified-card-meta-row'}
    >
      {children}
    </div>
  );
}

// ==================== Meta Item ====================

function MetaItem({ icon: Icon, children, className, 'data-testid': testId }: MetaItemProps) {
  return (
    <div className={cn('flex items-center gap-1', className)} data-testid={testId}>
      {Icon && <Icon className="w-3 h-3" />}
      <span>{children}</span>
    </div>
  );
}

// ==================== Tags ====================

function Tags({ tags, maxVisible = 3, className, 'data-testid': testId }: TagsProps) {
  if (tags.length === 0) return null;

  return (
    <div className={cn('flex flex-wrap gap-1', className)} data-testid={testId || 'unified-card-tags'}>
      {tags.slice(0, maxVisible).map((tag) => (
        <span
          key={tag}
          className={cn('px-1.5 py-0.5 rounded text-[9px]', backgroundColors.subtle, textColors.muted)}
        >
          #{tag}
        </span>
      ))}
      {tags.length > maxVisible && (
        <span className={cn('text-[9px]', textColors.subtle)}>+{tags.length - maxVisible}</span>
      )}
    </div>
  );
}

// ==================== Rating ====================

const RatingStars = memo(function RatingStars({
  rating,
  totalRatings,
  size = 'sm',
  className,
  'data-testid': testId,
}: RatingProps) {
  const fullStars = Math.floor(rating);
  const partialStar = rating - fullStars;
  const iconSize = size === 'xs' ? 'w-3 h-3' : 'w-3.5 h-3.5';
  const textSize = size === 'xs' ? 'text-[9px]' : 'text-[10px]';

  return (
    <div className={cn('flex items-center gap-1', className)} data-testid={testId || 'unified-card-rating'}>
      <div className="flex">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={cn(
              iconSize,
              i < fullStars
                ? 'fill-yellow-400 text-yellow-400'
                : i === fullStars && partialStar > 0
                ? 'fill-yellow-400/50 text-yellow-400'
                : 'text-gray-300'
            )}
          />
        ))}
      </div>
      {totalRatings !== undefined && (
        <span className={cn(textSize, textColors.muted)}>
          {rating.toFixed(1)} ({totalRatings})
        </span>
      )}
    </div>
  );
});

// ==================== Actions Row ====================

function ActionsRow({ children, className, 'data-testid': testId }: ActionsRowProps) {
  return (
    <div
      className={cn('flex items-center gap-1 pt-2 border-t border-gray-100', className)}
      data-testid={testId || 'unified-card-actions-row'}
    >
      {children}
    </div>
  );
}

// ==================== Menu Button ====================

function MenuButton({
  children,
  isOpen,
  onToggle,
  className,
  'data-testid': testId,
}: MenuButtonProps) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        'p-1.5 rounded-lg transition-colors',
        isOpen ? 'bg-gray-100 text-gray-600' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100',
        className
      )}
      data-testid={testId || 'unified-card-menu-btn'}
    >
      {children || <MoreVertical className="w-4 h-4" />}
    </button>
  );
}

// ==================== Menu ====================

function Menu({ children, isOpen, onClose, className, 'data-testid': testId }: MenuProps) {
  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-10" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        className={cn(
          'absolute right-0 top-full mt-1 z-20 w-36 py-1 bg-white rounded-lg border shadow-lg',
          borderColors.primary,
          className
        )}
        data-testid={testId || 'unified-card-menu'}
      >
        {children}
      </motion.div>
    </>
  );
}

// ==================== Menu Item ====================

function MenuItem({
  icon: Icon,
  onClick,
  variant = 'default',
  children,
  className,
  'data-testid': testId,
}: MenuItemProps) {
  const variantClasses = {
    default: 'text-gray-700 hover:bg-gray-50',
    danger: 'text-red-600 hover:bg-red-50',
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full px-3 py-1.5 text-left text-xs flex items-center gap-2',
        variantClasses[variant],
        className
      )}
      data-testid={testId}
    >
      {Icon && <Icon className="w-3.5 h-3.5" />}
      {children}
    </button>
  );
}

// ==================== Progress Overlay ====================

function ProgressOverlay({ progress = 0, className, 'data-testid': testId }: ProgressOverlayProps) {
  const { isLoading } = useUnifiedCard();

  if (!isLoading) return null;

  return (
    <div
      className={cn('absolute inset-0 bg-blue-50/50 transition-all', className)}
      style={{ clipPath: `inset(0 ${100 - progress}% 0 0)` }}
      data-testid={testId || 'unified-card-progress-overlay'}
    />
  );
}

// ==================== Hover Actions ====================

function HoverActions({ children, className, 'data-testid': testId }: HoverActionsProps) {
  const { isHovered } = useUnifiedCard();

  return (
    <div
      className={cn(
        'absolute inset-0 bg-black/50 flex items-center justify-center gap-1 transition-opacity',
        isHovered ? 'opacity-100' : 'opacity-0',
        className
      )}
      data-testid={testId || 'unified-card-hover-actions'}
    >
      {children}
    </div>
  );
}

// ==================== Footer ====================

function Footer({ children, className, 'data-testid': testId }: FooterProps) {
  return (
    <div
      className={cn('flex items-center justify-between pt-2 border-t border-gray-100', className)}
      data-testid={testId || 'unified-card-footer'}
    >
      {children}
    </div>
  );
}

// ==================== Compound Component Export ====================

export const UnifiedCard = Object.assign(UnifiedCardRoot, {
  GradientHeader,
  IconBadge,
  FavoriteButton,
  Preview,
  Controls,
  Section,
  ErrorDisplay,
  ActionButton,
  InfoText,
  ResultsGrid,
  Content,
  Title,
  Description,
  MetaRow,
  MetaItem,
  Tags,
  Rating: RatingStars,
  ActionsRow,
  MenuButton,
  Menu,
  MenuItem,
  ProgressOverlay,
  HoverActions,
  Footer,
});

// Re-export types for consumers
export type {
  UnifiedCardProps,
  GradientHeaderProps,
  IconBadgeProps,
  FavoriteButtonProps,
  PreviewProps,
  ControlsProps,
  SectionProps,
  ErrorDisplayProps,
  ActionButtonProps,
  InfoTextProps,
  ResultsGridProps,
  ContentProps,
  TitleProps,
  DescriptionProps,
  MetaRowProps,
  MetaItemProps,
  TagsProps,
  RatingProps,
  ActionsRowProps,
  MenuButtonProps,
  MenuProps,
  MenuItemProps,
  ProgressOverlayProps,
  HoverActionsProps,
  FooterProps,
  AccentColor,
  CardVariant,
  CardSize,
};

// Export context hook for advanced use cases
export { useUnifiedCard };
