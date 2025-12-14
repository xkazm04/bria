'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Eye,
  Download,
  Copy,
  Heart,
  Trash2,
  MoreHorizontal,
  GitBranch,
  Layers,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { UnifiedCard } from '@/components/ui/UnifiedCard';
import type { Artifact, ArtifactActionType } from '@/lib/artifact';
import { getOperationCategory } from '@/lib/artifact';

interface ArtifactCardProps {
  artifact: Artifact;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  showTimestamp?: boolean;
  showActions?: boolean;
  showProvenance?: boolean;
  isSelected?: boolean;
  onAction?: (action: ArtifactActionType, artifact: Artifact) => void;
  onClick?: (artifact: Artifact) => void;
  className?: string;
}

const formatTimestamp = (timestamp: number): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - timestamp;

  // Less than a minute
  if (diff < 60000) return 'Just now';
  // Less than an hour
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  // Less than a day
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  // Same year
  if (date.getFullYear() === now.getFullYear()) {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  // Different year
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' });
};

const sizeClasses = {
  sm: 'w-16 h-16',
  md: 'w-24 h-24',
  lg: 'w-32 h-32',
};

const actionButtonClasses = 'p-1.5 bg-white/20 rounded hover:bg-white/30 transition-colors focus:outline-none focus:ring-2 focus:ring-white/50';

export function ArtifactCard({
  artifact,
  size = 'md',
  showLabel = false,
  showTimestamp = false,
  showActions = true,
  showProvenance = false,
  isSelected = false,
  onAction,
  onClick,
  className,
}: ArtifactCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  const handleAction = useCallback(
    (e: React.MouseEvent, action: ArtifactActionType) => {
      e.stopPropagation();
      onAction?.(action, artifact);
    },
    [artifact, onAction]
  );

  const category = getOperationCategory(artifact.source.operation);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.15 }}
      className={cn(
        'group relative rounded-lg bg-gray-100 border overflow-hidden cursor-pointer transition-all',
        isSelected ? 'border-blue-500 ring-2 ring-blue-500/30' : 'border-gray-200 hover:border-blue-400',
        sizeClasses[size],
        className
      )}
      onClick={() => onClick?.(artifact)}
      data-testid={`artifact-card-${artifact.id}`}
    >
      {/* Image */}
      {artifact.imageUrl ? (
        <img
          src={artifact.thumbnailUrl || artifact.imageUrl}
          alt={artifact.label || `${artifact.source.operationLabel} result`}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <Layers className="w-6 h-6 text-gray-300" />
        </div>
      )}

      {/* Favorite indicator */}
      {artifact.isFavorite && (
        <div className="absolute top-1 left-1">
          <Heart className="w-3.5 h-3.5 text-red-500 fill-current" />
        </div>
      )}

      {/* Operation badge */}
      {showProvenance && (
        <div className="absolute top-1 right-1 px-1.5 py-0.5 bg-black/60 rounded text-[9px] text-white font-medium">
          {artifact.source.operationLabel}
        </div>
      )}

      {/* Source chain indicator */}
      {artifact.source.sourceArtifactId && showProvenance && (
        <div className="absolute bottom-1 left-1">
          <GitBranch className="w-3 h-3 text-white/80" />
        </div>
      )}

      {/* Hover overlay with actions */}
      {showActions && (
        <div
          className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1"
          data-testid={`artifact-actions-${artifact.id}`}
        >
          <button
            onClick={(e) => handleAction(e, 'preview')}
            className={actionButtonClasses}
            title="Preview"
            data-testid={`artifact-preview-${artifact.id}-btn`}
          >
            <Eye className="w-3.5 h-3.5 text-white" />
          </button>
          <button
            onClick={(e) => handleAction(e, 'download')}
            className={actionButtonClasses}
            title="Download"
            data-testid={`artifact-download-${artifact.id}-btn`}
          >
            <Download className="w-3.5 h-3.5 text-white" />
          </button>
          <button
            onClick={(e) => handleAction(e, 'copy-to-canvas')}
            className={actionButtonClasses}
            title="Copy to Canvas"
            data-testid={`artifact-copy-${artifact.id}-btn`}
          >
            <Copy className="w-3.5 h-3.5 text-white" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className={actionButtonClasses}
            title="More actions"
            data-testid={`artifact-more-${artifact.id}-btn`}
          >
            <MoreHorizontal className="w-3.5 h-3.5 text-white" />
          </button>
        </div>
      )}

      {/* More actions menu */}
      {showMenu && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          className="absolute top-full left-0 mt-1 w-36 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50"
          data-testid={`artifact-menu-${artifact.id}`}
        >
          <button
            onClick={(e) => {
              handleAction(e, 'use-as-input');
              setShowMenu(false);
            }}
            className="w-full px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
            data-testid={`artifact-use-input-${artifact.id}-btn`}
          >
            <Layers className="w-4 h-4" />
            Use as Input
          </button>
          <button
            onClick={(e) => {
              handleAction(e, 'compare');
              setShowMenu(false);
            }}
            className="w-full px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
            data-testid={`artifact-compare-${artifact.id}-btn`}
          >
            <GitBranch className="w-4 h-4" />
            Compare
          </button>
          <button
            onClick={(e) => {
              handleAction(e, 'favorite');
              setShowMenu(false);
            }}
            className="w-full px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
            data-testid={`artifact-favorite-${artifact.id}-btn`}
          >
            <Heart className={cn('w-4 h-4', artifact.isFavorite && 'fill-current text-red-500')} />
            {artifact.isFavorite ? 'Unfavorite' : 'Favorite'}
          </button>
          <button
            onClick={(e) => {
              handleAction(e, 'view-provenance');
              setShowMenu(false);
            }}
            className="w-full px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
            data-testid={`artifact-provenance-${artifact.id}-btn`}
          >
            <Clock className="w-4 h-4" />
            View History
          </button>
          <div className="border-t border-gray-100 my-1" />
          <button
            onClick={(e) => {
              handleAction(e, 'delete');
              setShowMenu(false);
            }}
            className="w-full px-3 py-1.5 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
            data-testid={`artifact-delete-${artifact.id}-btn`}
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </motion.div>
      )}

      {/* Label */}
      {showLabel && (artifact.label || artifact.source.operationLabel) && (
        <div className="absolute bottom-0 left-0 right-0 px-2 py-1 bg-gradient-to-t from-black/70 to-transparent">
          <p className="text-[10px] text-white font-medium truncate">
            {artifact.label || artifact.source.operationLabel}
          </p>
          {showTimestamp && (
            <p className="text-[8px] text-white/70 flex items-center gap-1">
              <Clock className="w-2.5 h-2.5" />
              {formatTimestamp(artifact.createdAt)}
            </p>
          )}
        </div>
      )}

      {/* Category indicator */}
      {size !== 'sm' && (
        <div
          className={cn(
            'absolute bottom-1 right-1 w-2 h-2 rounded-full',
            category === 'FIBO' && 'bg-purple-500',
            category === 'Bria Edit' && 'bg-blue-500',
            category === 'AI Magic' && 'bg-pink-500',
            category === 'Basic' && 'bg-gray-400'
          )}
          title={category}
        />
      )}
    </motion.div>
  );
}
