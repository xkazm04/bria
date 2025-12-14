'use client';

import { useState, useCallback, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Image as ImageIcon,
  RefreshCw,
  Plus,
  Filter,
  SortAsc,
  SortDesc,
  Heart,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ArtifactCard } from './ArtifactCard';
import type {
  Artifact,
  ArtifactActionType,
  ArtifactSourceOperation,
} from '@/lib/artifact';
import { useArtifactStore } from '@/lib/artifact';

interface ArtifactGalleryProps {
  /** Artifacts to display (if not provided, uses store) */
  artifacts?: Artifact[];
  /** Title for the gallery */
  title?: string;
  /** Number of columns */
  columns?: 2 | 3 | 4;
  /** Whether to show filter controls */
  showFilters?: boolean;
  /** Whether to show sort controls */
  showSort?: boolean;
  /** Callback when artifact action is triggered */
  onArtifactAction?: (action: ArtifactActionType, artifact: Artifact) => void;
  /** Callback to generate more */
  onGenerateMore?: () => void;
  /** Whether to show empty placeholder */
  showEmptyPlaceholder?: boolean;
  /** Max height before scrolling */
  maxHeight?: string;
  /** Class name */
  className?: string;
}

const OPERATION_FILTERS: { value: ArtifactSourceOperation | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'fibo-generate', label: 'FIBO Generate' },
  { value: 'scene-director', label: 'Scene Director' },
  { value: 'product-photographer', label: 'Product Photo' },
  { value: 'cleanup-wizard', label: 'Cleanup' },
  { value: 'mood-transformer', label: 'Mood' },
  { value: 'variations', label: 'Variations' },
  { value: 'enhance', label: 'Enhance' },
  { value: 'remove-bg', label: 'Remove BG' },
  { value: 'gen-fill', label: 'Gen Fill' },
];

export function ArtifactGallery({
  artifacts: externalArtifacts,
  title = 'Artifacts',
  columns = 2,
  showFilters = true,
  showSort = true,
  onArtifactAction,
  onGenerateMore,
  showEmptyPlaceholder = true,
  maxHeight,
  className,
}: ArtifactGalleryProps) {
  const {
    sort,
    setSort,
    getFilteredArtifacts,
    deleteArtifact,
    toggleFavorite,
  } = useArtifactStore();

  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [selectedOperation, setSelectedOperation] = useState<ArtifactSourceOperation | 'all'>('all');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  // Use external artifacts if provided, otherwise use filtered store artifacts
  const artifacts = useMemo(() => {
    if (externalArtifacts) return externalArtifacts;

    let filtered = getFilteredArtifacts();

    if (selectedOperation !== 'all') {
      filtered = filtered.filter((a) => a.source.operation === selectedOperation);
    }

    if (showFavoritesOnly) {
      filtered = filtered.filter((a) => a.isFavorite);
    }

    return filtered;
  }, [externalArtifacts, getFilteredArtifacts, selectedOperation, showFavoritesOnly]);

  const handleSortChange = useCallback(() => {
    setSort({
      field: sort.field,
      order: sort.order === 'asc' ? 'desc' : 'asc',
    });
  }, [sort, setSort]);

  const handleAction = useCallback(
    (action: ArtifactActionType, artifact: Artifact) => {
      // Handle some actions internally
      switch (action) {
        case 'favorite':
          toggleFavorite(artifact.id);
          break;
        case 'delete':
          deleteArtifact(artifact.id);
          break;
        default:
          onArtifactAction?.(action, artifact);
      }
    },
    [toggleFavorite, deleteArtifact, onArtifactAction]
  );

  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
  };

  return (
    <div className={cn('flex flex-col', className)} data-testid="artifact-gallery">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">{title}</span>
          <span className="text-xs text-gray-400">({artifacts.length})</span>
        </div>
        <div className="flex items-center gap-1">
          {showSort && (
            <button
              onClick={handleSortChange}
              className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
              title={`Sort ${sort.order === 'asc' ? 'descending' : 'ascending'}`}
              data-testid="artifact-sort-btn"
            >
              {sort.order === 'asc' ? (
                <SortAsc className="w-4 h-4" />
              ) : (
                <SortDesc className="w-4 h-4" />
              )}
            </button>
          )}
          {showFilters && (
            <button
              onClick={() => setShowFilterPanel(!showFilterPanel)}
              className={cn(
                'p-1.5 rounded transition-colors',
                showFilterPanel
                  ? 'text-blue-600 bg-blue-50'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              )}
              title="Filter"
              data-testid="artifact-filter-btn"
            >
              <Filter className="w-4 h-4" />
            </button>
          )}
          {onGenerateMore && (
            <button
              onClick={onGenerateMore}
              className="text-xs text-blue-500 hover:text-blue-600 flex items-center gap-1 ml-2"
              data-testid="artifact-generate-more-btn"
            >
              <RefreshCw className="w-3 h-3" />
              Generate
            </button>
          )}
        </div>
      </div>

      {/* Filter Panel */}
      <AnimatePresence>
        {showFilterPanel && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-b border-gray-200 overflow-hidden"
          >
            <div className="p-3 space-y-3 bg-gray-50">
              {/* Operation filter */}
              <div>
                <label className="text-xs text-gray-500 mb-1.5 block">Operation</label>
                <div className="flex flex-wrap gap-1">
                  {OPERATION_FILTERS.map((op) => (
                    <button
                      key={op.value}
                      onClick={() => setSelectedOperation(op.value)}
                      className={cn(
                        'px-2 py-1 text-xs rounded-full transition-colors',
                        selectedOperation === op.value
                          ? 'bg-blue-500 text-white'
                          : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
                      )}
                      data-testid={`artifact-filter-op-${op.value}`}
                    >
                      {op.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Favorites filter */}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showFavoritesOnly}
                  onChange={(e) => setShowFavoritesOnly(e.target.checked)}
                  className="rounded border-gray-300 text-blue-500 focus:ring-blue-500"
                  data-testid="artifact-filter-favorites"
                />
                <Heart className="w-3.5 h-3.5 text-red-500" />
                <span className="text-xs text-gray-600">Favorites only</span>
              </label>

              {/* Clear filters */}
              {(selectedOperation !== 'all' || showFavoritesOnly) && (
                <button
                  onClick={() => {
                    setSelectedOperation('all');
                    setShowFavoritesOnly(false);
                  }}
                  className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
                  data-testid="artifact-clear-filters-btn"
                >
                  <X className="w-3 h-3" />
                  Clear filters
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Gallery Grid */}
      <div
        className="flex-1 p-3 overflow-auto"
        style={maxHeight ? { maxHeight } : undefined}
        data-testid="artifact-gallery-grid"
      >
        {artifacts.length > 0 ? (
          <div className={cn('grid gap-2', gridCols[columns])}>
            <AnimatePresence mode="popLayout">
              {artifacts.map((artifact) => (
                <ArtifactCard
                  key={artifact.id}
                  artifact={artifact}
                  size="md"
                  showLabel
                  showTimestamp
                  showProvenance
                  onAction={handleAction}
                  onClick={(a) => handleAction('preview', a)}
                />
              ))}
            </AnimatePresence>
          </div>
        ) : showEmptyPlaceholder ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <ImageIcon className="w-12 h-12 text-gray-300 mb-3" />
            <p className="text-sm text-gray-500">No artifacts yet</p>
            <p className="text-xs text-gray-400 mt-1">
              Generate images to see them here
            </p>
            {onGenerateMore && (
              <button
                onClick={onGenerateMore}
                className="mt-4 px-4 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
                data-testid="artifact-empty-generate-btn"
              >
                <Plus className="w-4 h-4" />
                Generate
              </button>
            )}
          </div>
        ) : null}
      </div>

      {/* New Variation Button */}
      {artifacts.length > 0 && onGenerateMore && (
        <div className="p-3 pt-0">
          <button
            onClick={onGenerateMore}
            className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-xs text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors flex items-center justify-center gap-1"
            data-testid="artifact-new-variation-btn"
          >
            <Plus className="w-3 h-3" />
            New Variation
          </button>
        </div>
      )}
    </div>
  );
}
