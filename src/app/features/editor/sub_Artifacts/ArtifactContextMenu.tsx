'use client';

/**
 * Artifact Context Menu - Right-click menu for artifact actions
 */

import { memo, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Eye,
  Download,
  Copy,
  Heart,
  Trash2,
  Share2,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Artifact, ArtifactActionType } from '@/lib/artifact';

interface ArtifactContextMenuProps {
  artifact: Artifact;
  position: { x: number; y: number };
  onAction: (action: ArtifactActionType, artifact: Artifact) => void;
  onClose: () => void;
}

const MENU_ITEMS: Array<{
  action: ArtifactActionType;
  icon: React.ElementType;
  label: string;
  variant?: 'default' | 'danger';
}> = [
  { action: 'preview', icon: Eye, label: 'Preview' },
  { action: 'copy-to-canvas', icon: Copy, label: 'Copy to Canvas' },
  { action: 'download', icon: Download, label: 'Download' },
  { action: 'favorite', icon: Heart, label: 'Toggle Favorite' },
  { action: 'delete', icon: Trash2, label: 'Delete', variant: 'danger' },
];

export const ArtifactContextMenu = memo(function ArtifactContextMenu({
  artifact,
  position,
  onAction,
  onClose,
}: ArtifactContextMenuProps) {
  // Close on escape or click outside
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const handleClick = () => onClose();

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('click', handleClick);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('click', handleClick);
    };
  }, [onClose]);

  const handleAction = useCallback(
    (action: ArtifactActionType) => {
      onAction(action, artifact);
      onClose();
    },
    [artifact, onAction, onClose]
  );

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.1 }}
      className="fixed z-50 min-w-[160px] py-1 bg-white rounded-lg border border-gray-200 shadow-lg"
      style={{ left: position.x, top: position.y }}
      onClick={(e) => e.stopPropagation()}
      data-testid="artifact-context-menu"
    >
      {MENU_ITEMS.map((item) => {
        const Icon = item.icon;
        const isFavorite = item.action === 'favorite' && artifact.isFavorite;

        return (
          <button
            key={item.action}
            onClick={() => handleAction(item.action)}
            className={cn(
              'w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors',
              item.variant === 'danger'
                ? 'text-red-600 hover:bg-red-50'
                : 'text-gray-700 hover:bg-gray-100'
            )}
            data-testid={`context-${item.action}-btn`}
          >
            <Icon
              className={cn(
                'w-4 h-4',
                isFavorite && 'text-red-500 fill-current'
              )}
            />
            {item.action === 'favorite'
              ? isFavorite
                ? 'Remove from Favorites'
                : 'Add to Favorites'
              : item.label}
          </button>
        );
      })}
    </motion.div>
  );
});



