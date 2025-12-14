'use client';

/**
 * Artifact Grid - Grid display of artifacts with drag support
 */

import { memo, useCallback, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Artifact, ArtifactActionType } from '@/lib/artifact';
import { ArtifactCard } from '../components/artifact/ArtifactCard';
import { ARTIFACT_DRAG_TYPE, type ArtifactDragData } from './ArtifactTypes';
import { textColors } from '@/lib/design/tokens';

interface ArtifactGridProps {
  artifacts: Artifact[];
  onAction: (action: ArtifactActionType, artifact: Artifact) => void;
  onContextMenu: (artifact: Artifact, position: { x: number; y: number }) => void;
}

export const ArtifactGrid = memo(function ArtifactGrid({
  artifacts,
  onAction,
  onContextMenu,
}: ArtifactGridProps) {
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const handleDragStart = useCallback((e: React.DragEvent, artifact: Artifact) => {
    if (!artifact.imageUrl) return;

    setDraggedId(artifact.id);

    const dragData: ArtifactDragData = {
      artifactId: artifact.id,
      imageUrl: artifact.imageUrl,
    };

    e.dataTransfer.setData(ARTIFACT_DRAG_TYPE, JSON.stringify(dragData));
    e.dataTransfer.setData('text/plain', artifact.imageUrl);
    e.dataTransfer.effectAllowed = 'copy';

    // Create a small drag preview to avoid huge browser default preview
    // Match ArtifactCard md size (w-24 h-24) => 96px
    const dragImg = document.createElement('img');
    dragImg.src = artifact.thumbnailUrl || artifact.imageUrl;
    dragImg.style.width = '96px';
    dragImg.style.height = '96px';
    dragImg.style.objectFit = 'cover';
    dragImg.style.borderRadius = '8px';
    dragImg.style.position = 'absolute';
    dragImg.style.top = '-1000px';
    dragImg.style.left = '-1000px';
    dragImg.style.pointerEvents = 'none';
    document.body.appendChild(dragImg);
    e.dataTransfer.setDragImage(dragImg, 48, 48);
    window.setTimeout(() => {
      dragImg.remove();
    }, 0);
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggedId(null);
  }, []);

  const handleContextMenu = useCallback(
    (e: React.MouseEvent, artifact: Artifact) => {
      e.preventDefault();
      onContextMenu(artifact, { x: e.clientX, y: e.clientY });
    },
    [onContextMenu]
  );

  if (artifacts.length === 0) {
    return (
      <div className="col-span-2 flex flex-col items-center justify-center py-8 text-center">
        <ImageIcon className={cn('w-10 h-10 mb-2', textColors.subtle)} />
        <p className={cn('text-xs', textColors.muted)}>No artifacts yet</p>
        <p className={cn('text-[10px] mt-1', textColors.subtle)}>
          Generate images to build your history
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      <AnimatePresence mode="popLayout">
        {artifacts.map((artifact) => (
          <div
            key={artifact.id}
            draggable={!!artifact.imageUrl}
            onDragStart={(e) => handleDragStart(e, artifact)}
            onDragEnd={handleDragEnd}
            onContextMenu={(e) => handleContextMenu(e, artifact)}
            className={cn(
              'cursor-grab active:cursor-grabbing transition-opacity',
              draggedId === artifact.id && 'opacity-50'
            )}
            data-testid={`artifact-drag-${artifact.id}`}
          >
            <ArtifactCard
              artifact={artifact}
              size="md"
              showLabel
              showProvenance
              showActions={false}
              onAction={onAction}
              onClick={(a) => onAction('preview', a)}
            />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
});



