'use client';

/**
 * Right Sidebar - Artifacts and outputs panel
 * Refactored to use modular sub-components
 */

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Artifact, ArtifactActionType } from '@/lib/artifact';
import { useArtifactStore, artifactToOutput } from '@/lib/artifact';
import { ArtifactPreviewModal } from '../components/artifact/ArtifactPreviewModal';
import { useOptionalUIDensity } from '../contexts/UIDensityContext';
import {
  borderColors,
  backgroundColors,
  textColors,
  shadows,
  semanticColors,
  focusRing,
} from '@/lib/design/tokens';

import { ArtifactContextMenu } from './ArtifactContextMenu';
import { ArtifactGrid } from './ArtifactGrid';
import { LegacyOutputGrid } from './LegacyOutputGrid';
import { ExportPanel } from './ExportPanel';
import { SidebarHeader } from './SidebarHeader';
import { CollapsedView } from './CollapsedView';
import {
  type Output,
  type ArtifactContextMenuState,
  EXPANDED_WIDTH as DEFAULT_EXPANDED_WIDTH,
  COLLAPSED_WIDTH as DEFAULT_COLLAPSED_WIDTH,
} from './ArtifactTypes';

interface RightSidebarProps {
  outputs?: Output[];
  useArtifactStore?: boolean;
  onGenerateMore?: () => void;
  onPreview?: (output: Output) => void;
  onDownload?: (output: Output) => void;
  onCopyToCanvas?: (output: Output) => void;
  onArtifactCopyToCanvas?: (artifact: Artifact) => void;
  onExport?: (format: string, scale: string) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

// Re-export Output type for backwards compatibility
export type { Output };

export function RightSidebar({
  outputs = [],
  useArtifactStore: useArtifactStoreMode = false,
  onGenerateMore,
  onPreview,
  onDownload,
  onCopyToCanvas,
  onArtifactCopyToCanvas,
  onExport,
  collapsed = false,
  onToggleCollapse,
}: RightSidebarProps) {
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

  const [previewArtifact, setPreviewArtifact] = useState<Artifact | null>(null);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [contextMenu, setContextMenu] = useState<ArtifactContextMenuState>({
    artifact: null,
    position: null,
  });

  const { artifacts: storeArtifacts, getFilteredArtifacts, toggleFavorite, deleteArtifact } =
    useArtifactStore();

  const artifacts = useMemo(() => {
    if (useArtifactStoreMode) {
      let filtered = getFilteredArtifacts();
      if (showFavoritesOnly) filtered = filtered.filter((a) => a.isFavorite);
      return filtered;
    }
    return [];
  }, [useArtifactStoreMode, getFilteredArtifacts, showFavoritesOnly]);

  const displayOutputs = useMemo(() => {
    if (useArtifactStoreMode) return artifacts.map(artifactToOutput);
    return outputs.length > 0
      ? outputs
      : Array.from({ length: 6 }, (_, i) => ({ id: String(i + 1), imageUrl: null, timestamp: 0 }));
  }, [useArtifactStoreMode, artifacts, outputs]);

  const handleArtifactAction = useCallback(
    (action: ArtifactActionType, artifact: Artifact) => {
      switch (action) {
        case 'preview':
          setPreviewArtifact(artifact);
          break;
        case 'download':
          if (artifact.imageUrl) {
            const link = document.createElement('a');
            link.href = artifact.imageUrl;
            link.download = `bria-artifact-${artifact.id}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }
          break;
        case 'copy-to-canvas':
          onArtifactCopyToCanvas?.(artifact) ?? onCopyToCanvas?.(artifactToOutput(artifact));
          break;
        case 'favorite':
          toggleFavorite(artifact.id);
          break;
        case 'delete':
          deleteArtifact(artifact.id);
          break;
      }
    },
    [onArtifactCopyToCanvas, onCopyToCanvas, toggleFavorite, deleteArtifact]
  );

  const handleContextMenu = useCallback((artifact: Artifact, position: { x: number; y: number }) => {
    setContextMenu({ artifact, position });
  }, []);

  const hasContent = useArtifactStoreMode ? artifacts.length > 0 : outputs.length > 0;

  return (
    <>
      <motion.div
        initial={false}
        animate={{ width: collapsed ? collapsedWidth : expandedWidth }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className={cn('flex flex-col overflow-hidden relative border-l', backgroundColors.surface, borderColors.primary)}
        data-testid="right-sidebar"
      >
        {/* Collapse Toggle */}
        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className={cn(
              'absolute top-2 z-10 flex items-center justify-center',
              typography.icon.sm,
              backgroundColors.surface, 'border', borderColors.primary,
              'rounded-full', shadows.card, textColors.muted,
              semanticColors.hover.text, semanticColors.hover.bg,
              'transition-colors', focusRing.default, 'left-2'
            )}
            aria-label={collapsed ? 'Expand right sidebar' : 'Collapse right sidebar'}
            data-testid="right-sidebar-toggle-btn"
          >
            {collapsed ? <ChevronLeft className={typography.icon.xs} /> : <ChevronRight className={typography.icon.xs} />}
          </button>
        )}

        <div className="flex-1 flex flex-col">
          <SidebarHeader
            title={useArtifactStoreMode ? 'Artifacts' : 'Outputs'}
            count={useArtifactStoreMode ? artifacts.length : outputs.length}
            showFavoritesOnly={showFavoritesOnly}
            onToggleFavorites={() => setShowFavoritesOnly(!showFavoritesOnly)}
            onGenerateMore={onGenerateMore}
            collapsed={collapsed}
            showFavoritesFilter={useArtifactStoreMode}
          />

          <AnimatePresence mode="wait">
            {!collapsed && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={cn('flex-1 overflow-auto', spacing.padding.sm)}>
                {useArtifactStoreMode ? (
                  <ArtifactGrid artifacts={artifacts} onAction={handleArtifactAction} onContextMenu={handleContextMenu} />
                ) : (
                  <LegacyOutputGrid
                    outputs={displayOutputs}
                    onPreview={(o) => onPreview?.(o)}
                    onDownload={(o) => onDownload?.(o)}
                    onCopyToCanvas={(o) => onCopyToCanvas?.(o)}
                    onContextMenu={() => {}}
                  />
                )}
                <button
                  onClick={onGenerateMore}
                  className={cn(
                    'w-full mt-3 py-2 border-2 border-dashed rounded-lg transition-colors flex items-center justify-center',
                    typography.sm,
                    spacing.xs,
                    borderColors.dashed, textColors.muted, borderColors.dashedHover, 'hover:text-blue-500'
                  )}
                  data-testid="new-variation-btn"
                >
                  <Plus className={typography.icon.xs} />
                  New Variation
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {collapsed && (
              <CollapsedView
                artifacts={artifacts}
                outputs={displayOutputs}
                useArtifactStoreMode={useArtifactStoreMode}
                onAction={handleArtifactAction}
                onOutputClick={(o) => onCopyToCanvas?.(o)}
                onExport={() => onExport?.('png', '1x')}
              />
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {!collapsed && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><ExportPanel onExport={onExport} /></motion.div>}
        </AnimatePresence>
      </motion.div>

      {/* Context Menu */}
      <AnimatePresence>
        {contextMenu.artifact && contextMenu.position && (
          <ArtifactContextMenu
            artifact={contextMenu.artifact}
            position={contextMenu.position}
            onAction={handleArtifactAction}
            onClose={() => setContextMenu({ artifact: null, position: null })}
          />
        )}
      </AnimatePresence>

      {/* Preview Modal */}
      {useArtifactStoreMode && (
        <ArtifactPreviewModal
          artifact={previewArtifact}
          artifacts={artifacts}
          isOpen={!!previewArtifact}
          onClose={() => setPreviewArtifact(null)}
          onAction={handleArtifactAction}
          onNavigate={setPreviewArtifact}
        />
      )}
    </>
  );
}
