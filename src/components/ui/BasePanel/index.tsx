'use client';

/**
 * BasePanel - Unified Panel System
 *
 * A compound component system that provides consistent patterns for all
 * panel, sidebar, and toolbar components in the application.
 *
 * Features:
 * - Collapsible state with smooth animations
 * - Tab/section headers with consistent styling
 * - Scrollable content areas
 * - Action footers
 * - Framer-motion animations
 * - Consistent accessibility (ARIA labels, keyboard navigation)
 * - Theming support (light/dark variants)
 *
 * Usage:
 * ```tsx
 * <BasePanel variant="sidebar" collapsed={collapsed} onToggleCollapse={toggle}>
 *   <BasePanel.Header title="Panel Title" icon={<Icon />}>
 *     <BasePanel.HeaderAction icon={<Settings />} onClick={...} />
 *   </BasePanel.Header>
 *   <BasePanel.Content>
 *     <BasePanel.Section title="Section" icon={<Icon />} defaultOpen>
 *       ...content...
 *     </BasePanel.Section>
 *   </BasePanel.Content>
 *   <BasePanel.Footer>
 *     <BasePanel.Actions>
 *       <Button>Apply</Button>
 *     </BasePanel.Actions>
 *   </BasePanel.Footer>
 * </BasePanel>
 * ```
 */

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
  type ComponentPropsWithoutRef,
  forwardRef,
} from 'react';
import { motion, AnimatePresence, type HTMLMotionProps } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  borderColors,
  backgroundColors,
  textColors,
  semanticColors,
  focusRing,
  shadows,
  featureGradients,
} from '@/lib/design/tokens';

// ==================== Types ====================

export type PanelVariant = 'sidebar' | 'floating' | 'embedded' | 'toolbar';
export type PanelPosition = 'left' | 'right' | 'bottom' | 'top';
export type PanelColorScheme = 'light' | 'dark' | 'glass';

export interface BasePanelContextValue {
  /** Panel variant type */
  variant: PanelVariant;
  /** Color scheme */
  colorScheme: PanelColorScheme;
  /** Whether panel is collapsed */
  collapsed: boolean;
  /** Toggle collapse callback */
  onToggleCollapse?: () => void;
  /** Panel position (for sidebars) */
  position: PanelPosition;
  /** Whether panel is currently loading */
  isLoading?: boolean;
  /** Whether panel is disabled */
  disabled?: boolean;
}

export interface BasePanelProps extends Omit<HTMLMotionProps<'aside'>, 'children'> {
  /** Panel variant */
  variant?: PanelVariant;
  /** Color scheme */
  colorScheme?: PanelColorScheme;
  /** Whether panel is collapsed (controlled) */
  collapsed?: boolean;
  /** Callback to toggle collapse */
  onToggleCollapse?: () => void;
  /** Panel position */
  position?: PanelPosition;
  /** Width when expanded (px) */
  expandedWidth?: number;
  /** Width when collapsed (px) */
  collapsedWidth?: number;
  /** Whether panel is loading */
  isLoading?: boolean;
  /** Whether panel is disabled */
  disabled?: boolean;
  /** Panel children */
  children: ReactNode;
  /** Test ID for automated testing */
  'data-testid'?: string;
}

// ==================== Context ====================

const BasePanelContext = createContext<BasePanelContextValue | null>(null);

export function usePanelContext() {
  const context = useContext(BasePanelContext);
  if (!context) {
    throw new Error('Panel components must be used within BasePanel');
  }
  return context;
}

// ==================== Color Scheme Styles ====================

const colorSchemeStyles: Record<PanelColorScheme, {
  bg: string;
  border: string;
  text: string;
  headerBg: string;
  headerText: string;
  sectionBg: string;
  sectionBorder: string;
  muted: string;
  subtle: string;
  hover: string;
}> = {
  light: {
    bg: backgroundColors.surface,
    border: borderColors.primary,
    text: textColors.primary,
    headerBg: '',
    headerText: textColors.primary,
    sectionBg: backgroundColors.surfaceMuted,
    sectionBorder: borderColors.secondary,
    muted: textColors.muted,
    subtle: textColors.subtle,
    hover: semanticColors.hover.bg,
  },
  dark: {
    bg: 'bg-gray-900',
    border: 'border-gray-700',
    text: 'text-white',
    headerBg: 'bg-gray-800',
    headerText: 'text-white',
    sectionBg: 'bg-gray-800',
    sectionBorder: 'border-gray-700',
    muted: 'text-gray-400',
    subtle: 'text-gray-500',
    hover: 'hover:bg-gray-800',
  },
  glass: {
    bg: 'bg-white/80 backdrop-blur-xl',
    border: 'border-white/20',
    text: textColors.primary,
    headerBg: 'bg-white/50',
    headerText: textColors.primary,
    sectionBg: 'bg-white/30',
    sectionBorder: 'border-white/20',
    muted: textColors.muted,
    subtle: textColors.subtle,
    hover: 'hover:bg-white/50',
  },
};

// ==================== Default Widths ====================

const DEFAULT_WIDTHS: Record<PanelVariant, { expanded: number; collapsed: number }> = {
  sidebar: { expanded: 320, collapsed: 56 },
  floating: { expanded: 320, collapsed: 0 },
  embedded: { expanded: 320, collapsed: 56 },
  toolbar: { expanded: 0, collapsed: 0 }, // Toolbar uses auto width
};

// ==================== Base Panel ====================

function BasePanelRoot({
  variant = 'sidebar',
  colorScheme = 'light',
  collapsed = false,
  onToggleCollapse,
  position = 'left',
  expandedWidth,
  collapsedWidth,
  isLoading = false,
  disabled = false,
  children,
  className,
  'data-testid': testId,
  ...props
}: BasePanelProps) {
  const widths = DEFAULT_WIDTHS[variant];
  const finalExpandedWidth = expandedWidth ?? widths.expanded;
  const finalCollapsedWidth = collapsedWidth ?? widths.collapsed;
  const styles = colorSchemeStyles[colorScheme];

  const contextValue: BasePanelContextValue = {
    variant,
    colorScheme,
    collapsed,
    onToggleCollapse,
    position,
    isLoading,
    disabled,
  };

  // Border position based on panel position
  const borderClass = position === 'left' ? 'border-r' : position === 'right' ? 'border-l' : position === 'bottom' ? 'border-t' : 'border-b';

  if (variant === 'floating') {
    return (
      <BasePanelContext.Provider value={contextValue}>
        <AnimatePresence>
          {!collapsed && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onToggleCollapse}
                className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
                data-testid={testId ? `${testId}-backdrop` : undefined}
              />
              {/* Panel */}
              <motion.aside
                initial={{ x: position === 'right' ? '100%' : '-100%', opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: position === 'right' ? '100%' : '-100%', opacity: 0 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className={cn(
                  'fixed z-50 flex flex-col overflow-hidden',
                  position === 'right' ? 'right-0 top-0 bottom-0' : 'left-0 top-0 bottom-0',
                  styles.bg,
                  shadows.modal,
                  className
                )}
                style={{ width: finalExpandedWidth }}
                data-testid={testId}
                {...props}
              >
                {children}
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      </BasePanelContext.Provider>
    );
  }

  if (variant === 'toolbar') {
    return (
      <BasePanelContext.Provider value={contextValue}>
        <div
          className={cn(
            'flex items-center gap-2',
            styles.bg,
            'border',
            styles.border,
            'rounded-xl',
            'px-2 py-1.5',
            shadows.card,
            className
          )}
          data-testid={testId}
        >
          {children}
        </div>
      </BasePanelContext.Provider>
    );
  }

  return (
    <BasePanelContext.Provider value={contextValue}>
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? finalCollapsedWidth : finalExpandedWidth }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className={cn(
          'flex flex-col overflow-hidden relative',
          borderClass,
          styles.bg,
          styles.border,
          className
        )}
        data-testid={testId}
        {...props}
      >
        {children}
      </motion.aside>
    </BasePanelContext.Provider>
  );
}

// ==================== Panel Header ====================

export interface PanelHeaderProps {
  /** Header title */
  title?: string;
  /** Header icon */
  icon?: ReactNode;
  /** Subtitle or description */
  subtitle?: string;
  /** Count badge (e.g., number of items) */
  count?: number;
  /** Custom gradient for header background */
  gradient?: string;
  /** Whether to show collapse toggle */
  showCollapseToggle?: boolean;
  /** Whether to show close button (for floating panels) */
  showCloseButton?: boolean;
  /** Close callback */
  onClose?: () => void;
  /** Header children (action buttons, etc.) */
  children?: ReactNode;
  /** Additional className */
  className?: string;
  /** Test ID */
  'data-testid'?: string;
}

function PanelHeader({
  title,
  icon,
  subtitle,
  count,
  gradient,
  showCollapseToggle = true,
  showCloseButton = false,
  onClose,
  children,
  className,
  'data-testid': testId,
}: PanelHeaderProps) {
  const { collapsed, onToggleCollapse, position, colorScheme, variant } = usePanelContext();
  const styles = colorSchemeStyles[colorScheme];

  const CollapseIcon = position === 'left'
    ? (collapsed ? ChevronRight : ChevronLeft)
    : (collapsed ? ChevronLeft : ChevronRight);

  return (
    <div
      className={cn(
        'flex items-center justify-between px-3 py-2 border-b',
        styles.border,
        gradient ? `bg-gradient-to-r ${gradient} text-white` : styles.headerBg,
        className
      )}
      data-testid={testId}
    >
      {/* Left: Icon + Title */}
      <AnimatePresence mode="wait">
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 min-w-0 flex-1"
          >
            {icon && (
              <div className={cn(
                'flex-shrink-0',
                gradient ? 'text-white' : styles.text
              )}>
                {icon}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                {title && (
                  <h2 className={cn(
                    'text-sm font-semibold truncate',
                    gradient ? 'text-white' : styles.headerText
                  )}>
                    {title}
                  </h2>
                )}
                {typeof count === 'number' && (
                  <span className={cn(
                    'px-1.5 py-0.5 text-[10px] font-medium rounded-full',
                    gradient ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                  )}>
                    {count}
                  </span>
                )}
              </div>
              {subtitle && (
                <p className={cn(
                  'text-xs truncate',
                  gradient ? 'text-white/80' : styles.muted
                )}>
                  {subtitle}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Right: Actions */}
      <div className={cn('flex items-center gap-1', collapsed && 'mx-auto')}>
        {!collapsed && children}

        {showCloseButton && variant === 'floating' && (
          <button
            onClick={onClose ?? onToggleCollapse}
            className={cn(
              'p-1.5 rounded-lg transition-colors',
              gradient ? 'hover:bg-white/20 text-white' : cn(styles.muted, styles.hover)
            )}
            aria-label="Close panel"
            data-testid={testId ? `${testId}-close-btn` : 'panel-close-btn'}
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {showCollapseToggle && variant !== 'floating' && onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className={cn(
              'w-6 h-6 flex items-center justify-center rounded-md transition-colors',
              gradient ? 'hover:bg-white/20 text-white' : cn(styles.muted, styles.hover),
              focusRing.default
            )}
            aria-label={collapsed ? 'Expand panel' : 'Collapse panel'}
            data-testid={testId ? `${testId}-toggle-btn` : 'panel-toggle-btn'}
          >
            <CollapseIcon className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

// ==================== Panel Header Action ====================

export interface PanelHeaderActionProps extends ComponentPropsWithoutRef<'button'> {
  /** Action icon */
  icon: ReactNode;
  /** Tooltip text */
  tooltip?: string;
}

function PanelHeaderAction({
  icon,
  tooltip,
  className,
  ...props
}: PanelHeaderActionProps) {
  const { colorScheme } = usePanelContext();
  const styles = colorSchemeStyles[colorScheme];

  return (
    <button
      title={tooltip}
      className={cn(
        'p-1.5 rounded-lg transition-colors',
        styles.muted,
        styles.hover,
        className
      )}
      {...props}
    >
      {icon}
    </button>
  );
}

// ==================== Panel Content ====================

export interface PanelContentProps {
  /** Content children */
  children: ReactNode;
  /** Whether content should be scrollable */
  scrollable?: boolean;
  /** Padding configuration */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Additional className */
  className?: string;
  /** Test ID */
  'data-testid'?: string;
}

const paddingClasses = {
  none: '',
  sm: 'p-2',
  md: 'p-4',
  lg: 'p-6',
};

function PanelContent({
  children,
  scrollable = true,
  padding = 'md',
  className,
  'data-testid': testId,
}: PanelContentProps) {
  const { collapsed } = usePanelContext();

  return (
    <AnimatePresence mode="wait">
      {!collapsed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className={cn(
            'flex-1',
            scrollable && 'overflow-y-auto',
            paddingClasses[padding],
            className
          )}
          data-testid={testId}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ==================== Panel Section (Collapsible) ====================

export interface PanelSectionProps {
  /** Section title */
  title: string;
  /** Section icon */
  icon?: React.ComponentType<{ className?: string }>;
  /** Whether section is open by default */
  defaultOpen?: boolean;
  /** Controlled open state */
  isOpen?: boolean;
  /** Callback when section is toggled */
  onToggle?: (isOpen: boolean) => void;
  /** Section children */
  children: ReactNode;
  /** Additional className */
  className?: string;
  /** Content className */
  contentClassName?: string;
  /** Test ID */
  'data-testid'?: string;
}

function PanelSection({
  title,
  icon: Icon,
  defaultOpen = false,
  isOpen: controlledIsOpen,
  onToggle,
  children,
  className,
  contentClassName,
  'data-testid': testId,
}: PanelSectionProps) {
  const { colorScheme } = usePanelContext();
  const styles = colorSchemeStyles[colorScheme];
  const [internalIsOpen, setInternalIsOpen] = useState(defaultOpen);

  const isOpen = controlledIsOpen ?? internalIsOpen;
  const handleToggle = useCallback(() => {
    const newValue = !isOpen;
    setInternalIsOpen(newValue);
    onToggle?.(newValue);
  }, [isOpen, onToggle]);

  return (
    <div
      className={cn(
        'rounded-lg border overflow-hidden',
        styles.sectionBorder,
        styles.sectionBg,
        className
      )}
      data-testid={testId}
    >
      <button
        onClick={handleToggle}
        className={cn(
          'w-full flex items-center gap-2 px-3 py-2.5 transition-colors',
          styles.hover
        )}
        aria-expanded={isOpen}
        data-testid={testId ? `${testId}-toggle` : undefined}
      >
        {Icon && <Icon className={cn('w-4 h-4', styles.subtle)} />}
        <span className={cn('flex-1 text-left text-sm font-medium', styles.text)}>
          {title}
        </span>
        <ChevronDown
          className={cn(
            'w-4 h-4 transition-transform duration-200',
            styles.subtle,
            isOpen && 'rotate-180'
          )}
        />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className={cn('px-3 pb-3 pt-1', contentClassName)}>
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ==================== Panel Tabs ====================

export interface PanelTab {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export interface PanelTabsProps {
  /** Available tabs */
  tabs: PanelTab[];
  /** Currently active tab ID */
  activeTab: string;
  /** Callback when tab changes */
  onTabChange: (tabId: string) => void;
  /** Additional className */
  className?: string;
  /** Test ID */
  'data-testid'?: string;
}

function PanelTabs({
  tabs,
  activeTab,
  onTabChange,
  className,
  'data-testid': testId,
}: PanelTabsProps) {
  const { collapsed, colorScheme } = usePanelContext();
  const styles = colorSchemeStyles[colorScheme];

  return (
    <div
      className={cn(
        'border-b px-2 py-2',
        styles.border,
        collapsed ? 'flex flex-col gap-1' : 'grid gap-1',
        !collapsed && `grid-cols-${Math.min(tabs.length, 4)}`,
        className
      )}
      style={!collapsed ? { gridTemplateColumns: `repeat(${Math.min(tabs.length, 4)}, 1fr)` } : undefined}
      role="tablist"
      aria-label="Panel navigation"
      data-testid={testId}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              'flex flex-col items-center justify-center gap-0.5 rounded-lg transition-all',
              focusRing.inset,
              collapsed ? 'p-2' : 'p-1.5',
              isActive
                ? 'bg-blue-50 text-blue-600 border border-blue-200'
                : cn(styles.muted, 'border border-transparent', styles.hover, 'hover:text-gray-700')
            )}
            role="tab"
            aria-selected={isActive}
            title={tab.label}
            data-testid={testId ? `${testId}-tab-${tab.id}` : `panel-tab-${tab.id}`}
          >
            {tab.icon && <tab.icon className="w-4 h-4" />}
            {!collapsed && (
              <span className="text-[10px] font-medium leading-tight">{tab.label}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ==================== Panel Tab Content ====================

export interface PanelTabContentProps {
  /** Tab ID this content belongs to */
  tabId: string;
  /** Currently active tab ID */
  activeTab: string;
  /** Tab content */
  children: ReactNode;
  /** Additional className */
  className?: string;
}

function PanelTabContent({
  tabId,
  activeTab,
  children,
  className,
}: PanelTabContentProps) {
  if (activeTab !== tabId) return null;

  return (
    <motion.div
      key={tabId}
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -10 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ==================== Panel Footer ====================

export interface PanelFooterProps {
  /** Footer children */
  children: ReactNode;
  /** Additional className */
  className?: string;
  /** Test ID */
  'data-testid'?: string;
}

function PanelFooter({
  children,
  className,
  'data-testid': testId,
}: PanelFooterProps) {
  const { collapsed, colorScheme } = usePanelContext();
  const styles = colorSchemeStyles[colorScheme];

  return (
    <AnimatePresence>
      {!collapsed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={cn(
            'border-t px-3 py-2',
            styles.border,
            className
          )}
          data-testid={testId}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ==================== Panel Actions ====================

export interface PanelActionsProps {
  /** Action buttons */
  children: ReactNode;
  /** Layout direction */
  direction?: 'horizontal' | 'vertical';
  /** Additional className */
  className?: string;
}

function PanelActions({
  children,
  direction = 'horizontal',
  className,
}: PanelActionsProps) {
  return (
    <div
      className={cn(
        'flex gap-2',
        direction === 'vertical' ? 'flex-col' : 'flex-row',
        className
      )}
    >
      {children}
    </div>
  );
}

// ==================== Panel Divider ====================

export interface PanelDividerProps {
  /** Optional label in the divider */
  label?: string;
  /** Additional className */
  className?: string;
}

function PanelDivider({ label, className }: PanelDividerProps) {
  const { colorScheme } = usePanelContext();
  const styles = colorSchemeStyles[colorScheme];

  if (label) {
    return (
      <div className={cn('relative my-3', className)}>
        <div className="absolute inset-0 flex items-center">
          <div className={cn('w-full border-t', styles.border)} />
        </div>
        <div className="relative flex justify-center">
          <span className={cn(
            'px-2 text-[10px] font-medium',
            styles.bg,
            styles.muted
          )}>
            {label}
          </span>
        </div>
      </div>
    );
  }

  return <div className={cn('border-t my-3', styles.border, className)} />;
}

// ==================== Panel Loading Overlay ====================

export interface PanelLoadingProps {
  /** Loading message */
  message?: string;
  /** Progress percentage (0-100) */
  progress?: number;
  /** Custom loading indicator */
  indicator?: ReactNode;
  /** Additional className */
  className?: string;
}

function PanelLoading({
  message = 'Loading...',
  progress,
  indicator,
  className,
}: PanelLoadingProps) {
  const { colorScheme } = usePanelContext();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={cn(
        'absolute inset-0 flex items-center justify-center z-10',
        backgroundColors.loadingOverlay,
        className
      )}
    >
      <div className="flex flex-col items-center gap-3">
        {indicator || (
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        )}
        {message && (
          <p className={cn('text-sm', textColors.tertiary)}>{message}</p>
        )}
        {typeof progress === 'number' && (
          <div className="w-32 h-1 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-blue-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ==================== Panel Empty State ====================

export interface PanelEmptyProps {
  /** Icon to display */
  icon?: React.ComponentType<{ className?: string }>;
  /** Empty state title */
  title: string;
  /** Empty state description */
  description?: string;
  /** Action button */
  action?: ReactNode;
  /** Additional className */
  className?: string;
}

function PanelEmpty({
  icon: Icon,
  title,
  description,
  action,
  className,
}: PanelEmptyProps) {
  const { colorScheme } = usePanelContext();
  const styles = colorSchemeStyles[colorScheme];

  return (
    <div className={cn('py-8 text-center', className)}>
      {Icon && <Icon className={cn('w-10 h-10 mx-auto mb-3', styles.subtle)} />}
      <p className={cn('text-sm font-medium', styles.text)}>{title}</p>
      {description && (
        <p className={cn('text-xs mt-1', styles.muted)}>{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ==================== Toolbar Components ====================

export interface ToolbarGroupProps {
  /** Group children (buttons) */
  children: ReactNode;
  /** Whether to show separator after group */
  separator?: boolean;
  /** Additional className */
  className?: string;
}

function ToolbarGroup({
  children,
  separator = false,
  className,
}: ToolbarGroupProps) {
  const { colorScheme } = usePanelContext();
  const styles = colorSchemeStyles[colorScheme];

  return (
    <>
      <div className={cn('flex items-center gap-1', className)}>
        {children}
      </div>
      {separator && (
        <div className={cn('w-px h-6 mx-1', 'bg-gray-200')} />
      )}
    </>
  );
}

export interface ToolbarButtonProps extends ComponentPropsWithoutRef<typeof motion.button> {
  /** Button icon */
  icon: ReactNode;
  /** Button label */
  label?: string;
  /** Whether button is active */
  isActive?: boolean;
  /** Tooltip text */
  tooltip?: string;
  /** Keyboard shortcut */
  shortcut?: string;
}

const ToolbarButton = forwardRef<HTMLButtonElement, ToolbarButtonProps>(
  ({ icon, label, isActive, tooltip, shortcut, className, disabled, ...props }, ref) => {
    const { colorScheme } = usePanelContext();

    return (
      <motion.button
        ref={ref}
        whileHover={!disabled ? { scale: 1.02 } : undefined}
        whileTap={!disabled ? { scale: 0.98 } : undefined}
        title={shortcut ? `${tooltip || label} (${shortcut})` : tooltip || label}
        disabled={disabled}
        className={cn(
          'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all',
          isActive
            ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/20'
            : 'text-gray-600 hover:bg-gray-100',
          disabled && 'opacity-40 cursor-not-allowed',
          focusRing.default,
          className
        )}
        {...props}
      >
        {icon}
        {label && <span>{label}</span>}
      </motion.button>
    );
  }
);
ToolbarButton.displayName = 'ToolbarButton';

// ==================== Compound Component Export ====================

export const BasePanel = Object.assign(BasePanelRoot, {
  Header: PanelHeader,
  HeaderAction: PanelHeaderAction,
  Content: PanelContent,
  Section: PanelSection,
  Tabs: PanelTabs,
  TabContent: PanelTabContent,
  Footer: PanelFooter,
  Actions: PanelActions,
  Divider: PanelDivider,
  Loading: PanelLoading,
  Empty: PanelEmpty,
  ToolbarGroup,
  ToolbarButton,
});

export default BasePanel;
