'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Layers, MessageSquare, Sliders, Target, Code2, Palette, Dna, ChevronLeft, ChevronRight, Clapperboard, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LayersTab } from './LayersTab';
import { AIAssistantTab } from './AIAssistantTab';
import { GenerationTab, type GenerationSettings } from './GenerationTab';
import { TrainingTab } from './TrainingTab';
import { FiboBidirectionalEditor } from './FiboBidirectionalEditor';
import { BrandKitPanel } from './brand-kit';
import { StyleDNAPanel } from './style-dna';
import { ActionsPanel } from './actions';
import { useOptionalUIDensity } from '../contexts/UIDensityContext';
import type { CameraUISettings } from '../lib/cameraSettings';
import type { FIBOStructuredPrompt } from '@/lib/types';
import type { ActionExecutionContext } from '../lib/actions';
import {
  borderColors,
  backgroundColors,
  textColors,
  semanticColors,
  featureGradients,
  shadows,
  focusRing,
} from '@/lib/design/tokens';

export type SidebarTab = 'layers' | 'assistant' | 'generation' | 'training' | 'fibo' | 'brand' | 'dna' | 'actions';

interface LeftSidebarProps {
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  canvasA: { image: string | null };
  canvasB: { image: string | null };
  activeCanvas: 'A' | 'B';
  onCanvasSelect: (canvas: 'A' | 'B') => void;
  onGenerate: (prompt: string, cameraSettings: CameraUISettings) => void;
  onGenerationSettingsChange?: (settings: GenerationSettings) => void;
  isProcessing: boolean;
  onApply: () => void;
  onSelectTrainedModel?: (modelId: string, prefix: string) => void;
  /** Current structured prompt for FIBO editor */
  structuredPrompt?: FIBOStructuredPrompt | null;
  /** Callback when structured prompt changes */
  onStructuredPromptChange?: (prompt: FIBOStructuredPrompt) => void;
  /** Whether the sidebar is collapsed */
  collapsed?: boolean;
  /** Callback to toggle collapsed state */
  onToggleCollapse?: () => void;
  /** Current image for action execution */
  currentImage?: string | null;
  /** Callback when action completes */
  onActionComplete?: (resultUrl: string) => void;
  /** Callback when action fails */
  onActionError?: (error: string) => void;
}

const TABS = [
  { id: 'layers' as const, label: 'Layers', icon: Layers },
  { id: 'assistant' as const, label: 'AI', icon: MessageSquare },
  { id: 'generation' as const, label: 'Generate', icon: Sliders },
  { id: 'actions' as const, label: 'Actions', icon: Clapperboard },
  { id: 'fibo' as const, label: 'FIBO', icon: Code2 },
  { id: 'brand' as const, label: 'Brand', icon: Palette },
  { id: 'dna' as const, label: 'DNA', icon: Dna },
  { id: 'training' as const, label: 'Train', icon: Target },
];

// Default width constants (used when density context not available)
const DEFAULT_EXPANDED_WIDTH = 320;
const DEFAULT_COLLAPSED_WIDTH = 56;

export function LeftSidebar({
  activeTab,
  onTabChange,
  canvasA,
  canvasB,
  activeCanvas,
  onCanvasSelect,
  onGenerate,
  onGenerationSettingsChange,
  isProcessing,
  onApply,
  onSelectTrainedModel,
  structuredPrompt,
  onStructuredPromptChange,
  collapsed = false,
  onToggleCollapse,
  currentImage,
  onActionComplete,
  onActionError,
}: LeftSidebarProps) {
  // Get density context (optional - works without provider too)
  const density = useOptionalUIDensity();

  // Calculate widths - use density system if available, otherwise defaults
  const expandedWidth = density?.sidebarWidth ?? DEFAULT_EXPANDED_WIDTH;
  const collapsedWidth = density?.collapsedWidth ?? DEFAULT_COLLAPSED_WIDTH;

  // Get spacing and typography from density system
  const spacing = density?.spacing ?? {
    xs: 'gap-1',
    sm: 'gap-2',
    md: 'gap-3',
    lg: 'gap-4',
    xl: 'gap-6',
    padding: { xs: 'p-1.5', sm: 'p-2', md: 'p-3', lg: 'p-4' },
  };

  const typography = density?.typography ?? {
    xs: 'text-[10px]',
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
    icon: { xs: 'w-4 h-4', sm: 'w-5 h-5', md: 'w-6 h-6' },
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? collapsedWidth : expandedWidth }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      className={cn('flex flex-col overflow-hidden relative border-r', backgroundColors.surface, borderColors.primary)}
      data-testid="left-sidebar"
    >
      {/* Header with Logo & Collapse */}
      <div className={cn('flex items-center justify-between border-b', spacing.padding.sm, borderColors.primary)}>
        {!collapsed && (
          <div className={cn('flex items-center', spacing.sm)}>
            <div className={cn('rounded-lg flex items-center justify-center bg-gradient-to-br', typography.icon.sm, featureGradients.primary)}>
              <Sparkles className={cn(typography.icon.xs, 'text-white')} />
            </div>
            <span className={cn('font-semibold', typography.md, textColors.primary)}>Studio</span>
          </div>
        )}
        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className={cn(
              'flex items-center justify-center rounded-md',
              typography.icon.sm,
              textColors.muted,
              semanticColors.hover.text,
              semanticColors.hover.bg,
              'transition-colors',
              focusRing.default,
              collapsed && 'mx-auto'
            )}
            aria-label={collapsed ? 'Expand left sidebar' : 'Collapse left sidebar'}
            data-testid="left-sidebar-toggle-btn"
          >
            {collapsed ? <ChevronRight className={typography.icon.xs} /> : <ChevronLeft className={typography.icon.xs} />}
          </button>
        )}
      </div>

      {/* Tab Switcher - Second Row Grid Layout */}
      <div
        className={cn(
          'border-b',
          spacing.padding.sm,
          borderColors.primary,
          collapsed ? cn('flex flex-col', spacing.xs) : cn('grid grid-cols-4', spacing.xs)
        )}
        role="tablist"
        aria-label="Sidebar navigation"
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              'flex flex-col items-center justify-center rounded-lg transition-all',
              spacing.xs,
              focusRing.inset,
              collapsed ? spacing.padding.sm : spacing.padding.xs,
              activeTab === tab.id
                ? cn('bg-blue-50 text-blue-600 border border-blue-200')
                : cn(textColors.muted, 'border border-transparent hover:bg-gray-50 hover:text-gray-700')
            )}
            role="tab"
            aria-selected={activeTab === tab.id}
            title={tab.label}
            data-testid={`sidebar-tab-${tab.id}`}
          >
            <tab.icon className={typography.icon.xs} />
            {!collapsed && <span className={cn(typography.xs, 'font-medium leading-tight')}>{tab.label}</span>}
          </button>
        ))}
      </div>

      {/* Tab Content - Only shown when expanded */}
      <AnimatePresence mode="wait">
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className={cn('flex-1 overflow-y-auto', spacing.padding.md)}
          >
            <AnimatePresence mode="wait">
              {activeTab === 'layers' && (
                <motion.div
                  key="layers"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                >
                  <LayersTab
                    canvasA={canvasA}
                    canvasB={canvasB}
                    activeCanvas={activeCanvas}
                    onSelect={onCanvasSelect}
                  />
                </motion.div>
              )}
              {activeTab === 'assistant' && (
                <motion.div
                  key="assistant"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="h-full"
                >
                  <AIAssistantTab
                    onGenerate={onGenerate}
                    onApply={onApply}
                    isProcessing={isProcessing}
                    hasChanges={!!currentImage}
                  />
                </motion.div>
              )}
              {activeTab === 'generation' && (
                <motion.div
                  key="generation"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="h-full"
                >
                  <GenerationTab
                    onSettingsChange={onGenerationSettingsChange}
                    onApply={onApply}
                    isProcessing={isProcessing}
                  />
                </motion.div>
              )}
              {activeTab === 'fibo' && (
                <motion.div
                  key="fibo"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="h-full -mx-4 -mt-4"
                >
                  <FiboBidirectionalEditor
                    structuredPrompt={structuredPrompt ?? null}
                    onChange={onStructuredPromptChange ?? (() => {})}
                    onApply={onApply}
                    disabled={isProcessing}
                    initialViewMode="ui"
                    showViewModeToggle={true}
                    variant="light"
                    className="rounded-none border-0"
                  />
                </motion.div>
              )}
              {activeTab === 'brand' && (
                <motion.div
                  key="brand"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                >
                  <BrandKitPanel />
                </motion.div>
              )}
              {activeTab === 'dna' && (
                <motion.div
                  key="dna"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                >
                  <StyleDNAPanel />
                </motion.div>
              )}
              {activeTab === 'actions' && (
                <motion.div
                  key="actions"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="h-full -m-4"
                >
                  <ActionsPanel
                    currentImage={currentImage ?? null}
                    executionContext={{
                      structuredPrompt: structuredPrompt ?? undefined,
                    }}
                    onActionComplete={onActionComplete}
                    onActionError={onActionError}
                    disabled={isProcessing}
                  />
                </motion.div>
              )}
              {activeTab === 'training' && (
                <motion.div
                  key="training"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                >
                  <TrainingTab
                    onSelectModel={onSelectTrainedModel || (() => {})}
                    isProcessing={isProcessing}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.aside>
  );
}
