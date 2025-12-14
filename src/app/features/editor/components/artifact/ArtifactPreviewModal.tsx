'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Download,
  Copy,
  Heart,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  ZoomIn,
  ZoomOut,
  Info,
  Layers,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Artifact, ArtifactActionType } from '@/lib/artifact';
import { getOperationCategory } from '@/lib/artifact';
import { ArtifactProvenanceViewer } from './ArtifactProvenanceViewer';

interface ArtifactPreviewModalProps {
  artifact: Artifact | null;
  artifacts?: Artifact[];
  isOpen: boolean;
  onClose: () => void;
  onAction?: (action: ArtifactActionType, artifact: Artifact) => void;
  onNavigate?: (artifact: Artifact) => void;
}

function formatParams(params: unknown): string[] {
  if (!params || typeof params !== 'object') return [];
  const p = params as Record<string, unknown>;

  const lines: string[] = [];
  const add = (label: string, value: unknown) => {
    if (value === undefined || value === null) return;
    const v = typeof value === 'string' ? value : JSON.stringify(value);
    const trimmed = v.length > 80 ? `${v.slice(0, 77)}...` : v;
    lines.push(`${label}: ${trimmed}`);
  };

  add('prompt', p.prompt);
  add('instruction', p.instruction);
  add('seed', p.seed);
  add('steps', p.steps);
  add('aspectRatio', p.aspectRatio);
  add('guidanceScale', p.guidanceScale);
  add('negativePrompt', p.negativePrompt);
  add('maskUrl', p.maskUrl);
  add('sourceImageUrl', p.sourceImageUrl);

  // Fallback: show a couple other keys if nothing matched
  if (lines.length === 0) {
    Object.keys(p)
      .filter((k) => !['structuredPrompt'].includes(k))
      .slice(0, 3)
      .forEach((k) => add(k, p[k]));
  }

  return lines.slice(0, 4);
}

function buildPipelineTrace(current: Artifact, all: Artifact[]): Artifact[] {
  const byId = new Map(all.map((a) => [a.id, a]));
  const trace: Artifact[] = [];
  const visited = new Set<string>();

  let node: Artifact | undefined = current;
  while (node && !visited.has(node.id)) {
    visited.add(node.id);
    trace.push(node);
    const parentId: string | undefined = node.source.sourceArtifactId;
    node = parentId ? byId.get(parentId) : undefined;
  }

  return trace.reverse();
}

const formatDate = (timestamp: number): string => {
  return new Date(timestamp).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export function ArtifactPreviewModal({
  artifact,
  artifacts = [],
  isOpen,
  onClose,
  onAction,
  onNavigate,
}: ArtifactPreviewModalProps) {
  // Use artifact ID as key to reset local state
  const artifactKey = artifact?.id ?? 'none';

  const [zoom, setZoom] = useState(1);
  const [showInfo, setShowInfo] = useState(false);
  const [showProvenance, setShowProvenance] = useState(false);

  // Reset zoom when artifact changes using useMemo to trigger re-render
  const initialZoom = useMemo(() => 1, [artifactKey]);
  useEffect(() => {
    // Only reset if zoom is not already at initial
    if (zoom !== initialZoom) {
      setZoom(initialZoom);
    }
    // Intentionally only depend on artifactKey
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [artifactKey]);

  // Find current index for navigation
  const currentIndex = artifact ? artifacts.findIndex((a) => a.id === artifact.id) : -1;
  const canNavigatePrev = currentIndex > 0;
  const canNavigateNext = currentIndex < artifacts.length - 1 && currentIndex >= 0;

  const handleNavigatePrev = useCallback(() => {
    if (canNavigatePrev && onNavigate) {
      onNavigate(artifacts[currentIndex - 1]);
    }
  }, [canNavigatePrev, currentIndex, artifacts, onNavigate]);

  const handleNavigateNext = useCallback(() => {
    if (canNavigateNext && onNavigate) {
      onNavigate(artifacts[currentIndex + 1]);
    }
  }, [canNavigateNext, currentIndex, artifacts, onNavigate]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowLeft':
          handleNavigatePrev();
          break;
        case 'ArrowRight':
          handleNavigateNext();
          break;
        case '+':
        case '=':
          setZoom((z) => Math.min(z + 0.25, 3));
          break;
        case '-':
          setZoom((z) => Math.max(z - 0.25, 0.5));
          break;
        case '0':
          setZoom(1);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, handleNavigatePrev, handleNavigateNext]);

  if (!artifact) return null;

  const category = getOperationCategory(artifact.source.operation);
  const pipelineTrace = buildPipelineTrace(artifact, artifacts);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
          onClick={onClose}
          data-testid="artifact-preview-modal"
        >
          {/* Modal Content */}
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.95 }}
            className="relative max-w-[90vw] max-h-[90vh] flex"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Main Image Area */}
            <div className="relative bg-gray-900 rounded-l-xl overflow-hidden">
              {/* Top toolbar */}
              <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start z-10 bg-gradient-to-b from-black/50 to-transparent">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'px-2 py-1 rounded text-xs font-medium text-white',
                      category === 'FIBO' && 'bg-purple-500/80',
                      category === 'Bria Edit' && 'bg-blue-500/80',
                      category === 'AI Magic' && 'bg-pink-500/80',
                      category === 'Basic' && 'bg-gray-500/80'
                    )}
                  >
                    {artifact.source.operationLabel}
                  </span>
                  {artifact.isFavorite && (
                    <Heart className="w-4 h-4 text-red-500 fill-current" />
                  )}
                </div>
                <button
                  onClick={onClose}
                  className="p-2 bg-black/40 rounded-full text-white hover:bg-black/60 transition-colors"
                  data-testid="preview-close-btn"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Image */}
              <div className="flex items-center justify-center min-w-[400px] min-h-[400px] max-w-[70vw] max-h-[80vh] overflow-auto p-12">
                <motion.img
                  src={artifact.imageUrl}
                  alt={artifact.label || artifact.source.operationLabel}
                  className="max-w-full max-h-full object-contain"
                  style={{ transform: `scale(${zoom})` }}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  draggable={false}
                />
              </div>

              {/* Bottom toolbar */}
              <div className="absolute bottom-0 left-0 right-0 p-4 flex justify-center gap-2 bg-gradient-to-t from-black/50 to-transparent">
                <button
                  onClick={() => setZoom((z) => Math.max(z - 0.25, 0.5))}
                  className="p-2 bg-black/40 rounded-full text-white hover:bg-black/60 transition-colors"
                  title="Zoom out (−)"
                  data-testid="preview-zoom-out-btn"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setZoom(1)}
                  className="px-3 py-2 bg-black/40 rounded-full text-white text-xs hover:bg-black/60 transition-colors min-w-[60px]"
                  title="Reset zoom (0)"
                  data-testid="preview-zoom-reset-btn"
                >
                  {Math.round(zoom * 100)}%
                </button>
                <button
                  onClick={() => setZoom((z) => Math.min(z + 0.25, 3))}
                  className="p-2 bg-black/40 rounded-full text-white hover:bg-black/60 transition-colors"
                  title="Zoom in (+)"
                  data-testid="preview-zoom-in-btn"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
              </div>

              {/* Navigation arrows */}
              {canNavigatePrev && (
                <button
                  onClick={handleNavigatePrev}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/40 rounded-full text-white hover:bg-black/60 transition-colors"
                  data-testid="preview-prev-btn"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              )}
              {canNavigateNext && (
                <button
                  onClick={handleNavigateNext}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/40 rounded-full text-white hover:bg-black/60 transition-colors"
                  data-testid="preview-next-btn"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              )}
            </div>

            {/* Info Sidebar */}
            <AnimatePresence mode="wait">
              {(showInfo || showProvenance) && (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: showProvenance ? 380 : 280, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white rounded-r-xl overflow-hidden flex flex-col"
                >
                  {showProvenance ? (
                    <ArtifactProvenanceViewer
                      artifact={artifact}
                      onClose={() => setShowProvenance(false)}
                      onAction={onAction}
                    />
                  ) : (
                    <>
                      {/* Info header */}
                      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                        <span className="text-sm font-medium text-gray-700">Details</span>
                        <button
                          onClick={() => setShowInfo(false)}
                          className="p-1 text-gray-400 hover:text-gray-600"
                          data-testid="preview-info-close-btn"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Info content */}
                      <div className="flex-1 overflow-auto p-4 space-y-4">
                        {/* Pipeline Trace */}
                        {pipelineTrace.length > 1 && (
                          <div data-testid="artifact-pipeline-trace">
                            <label className="text-xs text-gray-500">Pipeline trace</label>
                            <div className="mt-2 space-y-2">
                              {pipelineTrace.map((stepArtifact, idx) => {
                                const stepCategory = getOperationCategory(stepArtifact.source.operation);
                                const isCurrent = stepArtifact.id === artifact.id;
                                const paramLines = formatParams(stepArtifact.params);

                                return (
                                  <button
                                    key={stepArtifact.id}
                                    type="button"
                                    onClick={() => onNavigate?.(stepArtifact)}
                                    className={cn(
                                      'w-full text-left rounded-lg border px-3 py-2 transition-colors',
                                      isCurrent
                                        ? 'border-blue-300 bg-blue-50'
                                        : 'border-gray-200 hover:bg-gray-50'
                                    )}
                                    disabled={!onNavigate}
                                    title={onNavigate ? 'Open artifact' : undefined}
                                    data-testid={`pipeline-trace-step-${idx}`}
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="min-w-0">
                                        <div className="text-sm font-medium text-gray-900 truncate">
                                          {idx + 1}. {stepArtifact.source.operationLabel}
                                        </div>
                                        <div className="text-xs text-gray-500 truncate">
                                          {stepCategory}
                                          {stepArtifact.label ? ` • ${stepArtifact.label}` : ''}
                                        </div>
                                      </div>
                                      <span className="text-[10px] text-gray-400 flex-shrink-0">
                                        {formatDate(stepArtifact.createdAt)}
                                      </span>
                                    </div>

                                    {paramLines.length > 0 && (
                                      <div className="mt-2 rounded bg-white/70 border border-gray-100 px-2 py-1">
                                        {paramLines.map((line) => (
                                          <div key={line} className="text-[10px] text-gray-600 truncate">
                                            {line}
                                          </div>
                                        ))}
                                      </div>
                                    )}

                                    {stepArtifact.source.sourceArtifactId && (
                                      <div className="mt-2 text-[10px] text-gray-500 flex items-center gap-1">
                                        <GitBranch className="w-3 h-3" />
                                        from {stepArtifact.source.sourceArtifactId}
                                      </div>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Label */}
                        {artifact.label && (
                          <div>
                            <label className="text-xs text-gray-500">Label</label>
                            <p className="text-sm text-gray-900">{artifact.label}</p>
                          </div>
                        )}

                        {/* Description */}
                        {artifact.description && (
                          <div>
                            <label className="text-xs text-gray-500">Description</label>
                            <p className="text-sm text-gray-900">{artifact.description}</p>
                          </div>
                        )}

                        {/* Operation */}
                        <div>
                          <label className="text-xs text-gray-500">Operation</label>
                          <p className="text-sm text-gray-900">{artifact.source.operationLabel}</p>
                          <p className="text-xs text-gray-500">{category}</p>
                        </div>

                        {/* Timestamp */}
                        <div>
                          <label className="text-xs text-gray-500">Created</label>
                          <p className="text-sm text-gray-900">{formatDate(artifact.createdAt)}</p>
                        </div>

                        {/* Dimensions */}
                        {artifact.width && artifact.height && (
                          <div>
                            <label className="text-xs text-gray-500">Dimensions</label>
                            <p className="text-sm text-gray-900">
                              {artifact.width} × {artifact.height}
                            </p>
                          </div>
                        )}

                        {/* Tags */}
                        {artifact.tags && artifact.tags.length > 0 && (
                          <div>
                            <label className="text-xs text-gray-500">Tags</label>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {artifact.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Source artifact */}
                        {artifact.source.sourceArtifactId && (
                          <div>
                            <label className="text-xs text-gray-500">Derived from</label>
                            <button
                              onClick={() => setShowProvenance(true)}
                              className="text-sm text-blue-500 hover:text-blue-600 flex items-center gap-1"
                              data-testid="preview-view-provenance-btn"
                            >
                              <GitBranch className="w-3.5 h-3.5" />
                              View history chain
                            </button>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Action buttons (floating) */}
            <div className="absolute -right-14 top-4 flex flex-col gap-2">
              <button
                onClick={() => onAction?.('download', artifact)}
                className="p-3 bg-white rounded-full shadow-lg text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                title="Download"
                data-testid="preview-download-btn"
              >
                <Download className="w-5 h-5" />
              </button>
              <button
                onClick={() => onAction?.('copy-to-canvas', artifact)}
                className="p-3 bg-white rounded-full shadow-lg text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                title="Copy to canvas"
                data-testid="preview-copy-btn"
              >
                <Copy className="w-5 h-5" />
              </button>
              <button
                onClick={() => onAction?.('use-as-input', artifact)}
                className="p-3 bg-white rounded-full shadow-lg text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                title="Use as input"
                data-testid="preview-use-input-btn"
              >
                <Layers className="w-5 h-5" />
              </button>
              <button
                onClick={() => onAction?.('favorite', artifact)}
                className={cn(
                  'p-3 bg-white rounded-full shadow-lg transition-colors',
                  artifact.isFavorite
                    ? 'text-red-500 hover:text-red-600'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                )}
                title={artifact.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                data-testid="preview-favorite-btn"
              >
                <Heart className={cn('w-5 h-5', artifact.isFavorite && 'fill-current')} />
              </button>
              <button
                onClick={() => {
                  setShowProvenance(false);
                  setShowInfo(!showInfo);
                }}
                className={cn(
                  'p-3 bg-white rounded-full shadow-lg transition-colors',
                  showInfo
                    ? 'text-blue-500 hover:text-blue-600'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                )}
                title="Show details"
                data-testid="preview-info-btn"
              >
                <Info className="w-5 h-5" />
              </button>
              <button
                onClick={() => {
                  setShowInfo(false);
                  setShowProvenance(!showProvenance);
                }}
                className={cn(
                  'p-3 bg-white rounded-full shadow-lg transition-colors',
                  showProvenance
                    ? 'text-blue-500 hover:text-blue-600'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                )}
                title="View history"
                data-testid="preview-provenance-btn"
              >
                <GitBranch className="w-5 h-5" />
              </button>
            </div>
          </motion.div>

          {/* Navigation hint */}
          {artifacts.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/60 rounded-full text-white text-xs">
              {currentIndex + 1} of {artifacts.length} • Use ← → to navigate
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
