'use client';

/**
 * Legacy Output Grid - Grid for legacy output display
 */

import { memo, useCallback, useState } from 'react';
import { Image as ImageIcon, Eye, Download, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Output, ArtifactDragData } from './ArtifactTypes';
import { ARTIFACT_DRAG_TYPE } from './ArtifactTypes';
import {
  borderColors,
  backgroundColors,
  textColors,
} from '@/lib/design/tokens';

interface LegacyOutputGridProps {
  outputs: Output[];
  onPreview: (output: Output) => void;
  onDownload: (output: Output) => void;
  onCopyToCanvas: (output: Output) => void;
  onContextMenu: (output: Output, position: { x: number; y: number }) => void;
}

export const LegacyOutputGrid = memo(function LegacyOutputGrid({
  outputs,
  onPreview,
  onDownload,
  onCopyToCanvas,
  onContextMenu,
}: LegacyOutputGridProps) {
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const handleDragStart = useCallback((e: React.DragEvent, output: Output) => {
    if (!output.imageUrl) return;

    setDraggedId(output.id);

    const dragData: ArtifactDragData = {
      artifactId: output.id,
      imageUrl: output.imageUrl,
    };

    e.dataTransfer.setData(ARTIFACT_DRAG_TYPE, JSON.stringify(dragData));
    e.dataTransfer.setData('text/plain', output.imageUrl);
    e.dataTransfer.effectAllowed = 'copy';

    // Create a small drag preview to avoid huge browser default preview
    const dragImg = document.createElement('img');
    dragImg.src = output.imageUrl;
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
    (e: React.MouseEvent, output: Output) => {
      e.preventDefault();
      if (output.imageUrl) {
        onContextMenu(output, { x: e.clientX, y: e.clientY });
      }
    },
    [onContextMenu]
  );

  return (
    <div className="grid grid-cols-2 gap-2">
      {outputs.map((output) => (
        <div
          key={output.id}
          draggable={!!output.imageUrl}
          onDragStart={(e) => handleDragStart(e, output)}
          onDragEnd={handleDragEnd}
          onContextMenu={(e) => handleContextMenu(e, output)}
          className={cn(
            'group relative aspect-square rounded-lg cursor-pointer transition-all overflow-hidden border',
            backgroundColors.subtle,
            borderColors.primary,
            'hover:border-blue-400',
            draggedId === output.id && 'opacity-50'
          )}
          data-testid={`output-item-${output.id}`}
        >
          {output.imageUrl ? (
            <img
              src={output.imageUrl}
              alt={`Output ${output.id}`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <ImageIcon className={cn('w-6 h-6', textColors.subtle)} />
            </div>
          )}
          <div
            className={cn(
              'absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1',
              backgroundColors.overlayHeavy
            )}
          >
            <button
              onClick={() => onPreview(output)}
              className="p-1.5 bg-white/20 rounded hover:bg-white/30 transition-colors"
              data-testid={`preview-output-${output.id}-btn`}
            >
              <Eye className={cn('w-3.5 h-3.5', textColors.inverted)} />
            </button>
            <button
              onClick={() => onDownload(output)}
              className="p-1.5 bg-white/20 rounded hover:bg-white/30 transition-colors"
              data-testid={`download-output-${output.id}-btn`}
            >
              <Download className={cn('w-3.5 h-3.5', textColors.inverted)} />
            </button>
            <button
              onClick={() => onCopyToCanvas(output)}
              className="p-1.5 bg-white/20 rounded hover:bg-white/30 transition-colors"
              data-testid={`copy-output-${output.id}-btn`}
            >
              <Copy className={cn('w-3.5 h-3.5', textColors.inverted)} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
});



