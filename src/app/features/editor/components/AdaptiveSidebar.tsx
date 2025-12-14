'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useOptionalUIDensity } from '../contexts/UIDensityContext';
import {
  borderColors,
  backgroundColors,
  textColors,
  shadows,
  semanticColors,
  focusRing,
} from '@/lib/design/tokens';

// ==================== Types ====================

export interface AdaptiveSidebarProps {
  /** Content to render inside the sidebar */
  children: React.ReactNode;
  /** Position of the sidebar */
  position: 'left' | 'right';
  /** Whether the sidebar is collapsed */
  collapsed?: boolean;
  /** Callback to toggle collapsed state */
  onToggleCollapse?: () => void;
  /** Override expanded width (uses density system if not provided) */
  expandedWidth?: number;
  /** Override collapsed width (uses density system if not provided) */
  collapsedWidth?: number;
  /** Header content */
  header?: React.ReactNode;
  /** Footer content */
  footer?: React.ReactNode;
  /** Additional class names */
  className?: string;
  /** Test ID for testing */
  'data-testid'?: string;
}

// ==================== Default Constants ====================

const DEFAULT_EXPANDED_WIDTH = 320;
const DEFAULT_COLLAPSED_WIDTH = 56;

// ==================== Component ====================

export function AdaptiveSidebar({
  children,
  position,
  collapsed = false,
  onToggleCollapse,
  expandedWidth: propExpandedWidth,
  collapsedWidth: propCollapsedWidth,
  header,
  footer,
  className,
  'data-testid': testId,
}: AdaptiveSidebarProps) {
  // Get density context (optional - works without provider too)
  const density = useOptionalUIDensity();

  // Calculate widths - use props first, then density system, then defaults
  const expandedWidth = propExpandedWidth ?? density?.sidebarWidth ?? DEFAULT_EXPANDED_WIDTH;
  const collapsedWidth = propCollapsedWidth ?? density?.collapsedWidth ?? DEFAULT_COLLAPSED_WIDTH;

  // Get spacing and typography from density system
  const padding = density?.spacing.padding ?? {
    xs: 'p-1.5',
    sm: 'p-2',
    md: 'p-3',
    lg: 'p-4',
  };

  const typography = density?.typography ?? {
    xs: 'text-[10px]',
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
    icon: { xs: 'w-4 h-4', sm: 'w-5 h-5', md: 'w-6 h-6' },
  };

  const isLeft = position === 'left';

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? collapsedWidth : expandedWidth }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      className={cn(
        'flex flex-col overflow-hidden relative',
        backgroundColors.surface,
        isLeft ? 'border-r' : 'border-l',
        borderColors.primary,
        className
      )}
      data-testid={testId}
    >
      {/* Collapse Toggle Button */}
      {onToggleCollapse && (
        <button
          onClick={onToggleCollapse}
          className={cn(
            'absolute top-2 z-10 w-6 h-6 flex items-center justify-center',
            backgroundColors.surface,
            'border',
            borderColors.primary,
            'rounded-full',
            shadows.card,
            textColors.muted,
            semanticColors.hover.text,
            semanticColors.hover.bg,
            'transition-colors',
            focusRing.default,
            isLeft ? 'right-2' : 'left-2'
          )}
          aria-label={collapsed ? `Expand ${position} sidebar` : `Collapse ${position} sidebar`}
          data-testid={`${position}-sidebar-toggle-btn`}
        >
          {isLeft ? (
            collapsed ? <ChevronRight className={typography.icon.xs} /> : <ChevronLeft className={typography.icon.xs} />
          ) : (
            collapsed ? <ChevronLeft className={typography.icon.xs} /> : <ChevronRight className={typography.icon.xs} />
          )}
        </button>
      )}

      {/* Header */}
      {header && (
        <div className={cn('border-b', borderColors.primary, collapsed ? padding.sm : padding.md)}>
          <AnimatePresence mode="wait">
            {collapsed ? (
              <motion.div
                key="collapsed-header"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center justify-center"
              >
                {/* Minimal collapsed header - just icons */}
              </motion.div>
            ) : (
              <motion.div
                key="expanded-header"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {header}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className={cn('flex-1 overflow-y-auto', padding.md)}
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Collapsed state content - icons only */}
        <AnimatePresence>
          {collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={cn('flex-1 flex flex-col items-center pt-10', padding.sm)}
            >
              {/* Collapsed content is handled by parent component */}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      {footer && (
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={cn('border-t', borderColors.primary)}
            >
              {footer}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </motion.aside>
  );
}
