'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  GitBranch,
  ArrowRight,
  Clock,
  X,
  Download,
  Copy,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Artifact, ArtifactActionType } from '@/lib/artifact';
import { useArtifactStore, getOperationCategory } from '@/lib/artifact';

interface ArtifactProvenanceViewerProps {
  artifact: Artifact;
  onClose?: () => void;
  onAction?: (action: ArtifactActionType, artifact: Artifact) => void;
  className?: string;
}

const formatDate = (timestamp: number): string => {
  return new Date(timestamp).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

const categoryColors: Record<string, string> = {
  FIBO: 'bg-purple-500',
  'Bria Edit': 'bg-blue-500',
  'AI Magic': 'bg-pink-500',
  Basic: 'bg-gray-400',
};

export function ArtifactProvenanceViewer({
  artifact,
  onClose,
  onAction,
  className,
}: ArtifactProvenanceViewerProps) {
  const { getArtifactHistory } = useArtifactStore();

  // Get the full history chain for this artifact
  const history = useMemo(() => {
    return getArtifactHistory(artifact.id);
  }, [artifact.id, getArtifactHistory]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={cn(
        'bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden',
        className
      )}
      data-testid="artifact-provenance-viewer"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">Artifact History</span>
          <span className="text-xs text-gray-400">
            ({history.length} step{history.length !== 1 ? 's' : ''})
          </span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
            data-testid="provenance-close-btn"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Timeline */}
      <div className="p-4 overflow-auto max-h-96">
        <div className="relative">
          {/* Connection line */}
          {history.length > 1 && (
            <div className="absolute left-[31px] top-8 bottom-8 w-0.5 bg-gray-200" />
          )}

          {/* History steps */}
          <div className="space-y-4">
            {history.map((item, index) => {
              const category = getOperationCategory(item.source.operation);
              const isLast = index === history.length - 1;
              const isCurrent = item.id === artifact.id;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={cn(
                    'relative flex gap-3',
                    isCurrent && 'z-10'
                  )}
                  data-testid={`provenance-step-${item.id}`}
                >
                  {/* Step indicator */}
                  <div className="flex flex-col items-center">
                    <div
                      className={cn(
                        'w-4 h-4 rounded-full border-2 flex-shrink-0',
                        isCurrent
                          ? 'border-blue-500 bg-blue-500'
                          : 'border-gray-300 bg-white'
                      )}
                    />
                    {!isLast && (
                      <div className="w-0.5 h-4 bg-gray-200 mt-1" />
                    )}
                  </div>

                  {/* Step content */}
                  <div
                    className={cn(
                      'flex-1 p-3 rounded-lg border transition-all',
                      isCurrent
                        ? 'bg-blue-50 border-blue-200'
                        : 'bg-white border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      {/* Thumbnail */}
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                        <img
                          src={item.thumbnailUrl || item.imageUrl}
                          alt={item.label || item.source.operationLabel}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              'w-2 h-2 rounded-full',
                              categoryColors[category] || 'bg-gray-400'
                            )}
                          />
                          <span className="text-sm font-medium text-gray-900">
                            {item.source.operationLabel}
                          </span>
                          {isCurrent && (
                            <span className="px-1.5 py-0.5 bg-blue-500 text-white text-[10px] rounded font-medium">
                              Current
                            </span>
                          )}
                        </div>

                        {item.label && (
                          <p className="text-xs text-gray-600 mt-0.5 truncate">
                            {item.label}
                          </p>
                        )}

                        <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-1">
                          <Clock className="w-3 h-3" />
                          {formatDate(item.createdAt)}
                        </div>

                        {/* Parameters preview */}
                        {item.params && Object.keys(item.params).length > 0 && (
                          <div className="mt-2 text-[10px] text-gray-500 bg-gray-50 rounded px-2 py-1">
                            {Object.entries(item.params)
                              .slice(0, 3)
                              .map(([key, value]) => (
                                <span key={key} className="mr-2">
                                  <span className="font-medium">{key}:</span>{' '}
                                  {typeof value === 'string' ? value.slice(0, 20) : String(value)}
                                </span>
                              ))}
                            {Object.keys(item.params).length > 3 && '...'}
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-1">
                        <button
                          onClick={() => onAction?.('copy-to-canvas', item)}
                          className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
                          title="Copy to canvas"
                          data-testid={`provenance-copy-${item.id}-btn`}
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onAction?.('download', item)}
                          className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
                          title="Download"
                          data-testid={`provenance-download-${item.id}-btn`}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Arrow to next */}
                    {!isLast && (
                      <div className="absolute -bottom-2 left-[47px] text-gray-300">
                        <ArrowRight className="w-3 h-3 rotate-90" />
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer info */}
      <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
        <p className="text-xs text-gray-500">
          This artifact was created through {history.length} operation{history.length !== 1 ? 's' : ''}.
          Each step shows the transformation applied.
        </p>
      </div>
    </motion.div>
  );
}
