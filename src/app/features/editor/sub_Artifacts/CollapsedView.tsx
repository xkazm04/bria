'use client';

/**
 * Collapsed View - Compact artifact display when sidebar is collapsed
 */

import { memo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Image as ImageIcon, Heart, Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Artifact, ArtifactActionType } from '@/lib/artifact';
import { artifactToOutput } from '@/lib/artifact';
import {
  borderColors,
  backgroundColors,
  textColors,
  semanticColors,
  focusRing,
} from '@/lib/design/tokens';
import type { Output } from './ArtifactTypes';

interface CollapsedViewProps {
  artifacts: Artifact[];
  outputs: Output[];
  useArtifactStoreMode: boolean;
  onAction: (action: ArtifactActionType, artifact: Artifact) => void;
  onOutputClick: (output: Output) => void;
  onExport?: () => void;
}

export const CollapsedView = memo(function CollapsedView({
  artifacts,
  outputs,
  useArtifactStoreMode,
  onAction,
  onOutputClick,
  onExport,
}: CollapsedViewProps) {
  const displayItems = useArtifactStoreMode
    ? artifacts.slice(0, 4)
    : outputs.slice(0, 4);

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
        className="flex-1 p-2 overflow-auto"
      >
        <div className="flex flex-col gap-2">
          {displayItems.map((item) => {
            const output = useArtifactStoreMode
              ? artifactToOutput(item as Artifact)
              : (item as Output);
            const artifact = item as Artifact;

            return (
              <div
                key={output.id}
                className={cn(
                  'relative aspect-square rounded-lg cursor-pointer transition-all overflow-hidden border',
                  backgroundColors.subtle,
                  borderColors.primary,
                  'hover:border-blue-400'
                )}
                onClick={() =>
                  useArtifactStoreMode
                    ? onAction('copy-to-canvas', artifact)
                    : onOutputClick(output)
                }
                data-testid={`output-collapsed-${output.id}`}
              >
                {output.imageUrl ? (
                  <img
                    src={output.imageUrl}
                    alt={`Output ${output.id}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <ImageIcon className={cn('w-4 h-4', textColors.subtle)} />
                  </div>
                )}
                {useArtifactStoreMode && artifact.isFavorite && (
                  <div className="absolute top-0.5 left-0.5">
                    <Heart className="w-2.5 h-2.5 text-red-500 fill-current" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Collapsed Export Button */}
      {onExport && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className={cn('p-2 border-t', borderColors.primary, backgroundColors.surfaceMuted)}
        >
          <button
            onClick={onExport}
            className={cn(
              'w-full flex items-center justify-center p-3 rounded-lg transition-colors',
              semanticColors.active.bgSolid,
              textColors.inverted,
              'hover:bg-blue-600',
              focusRing.default,
              'focus-visible:ring-offset-2'
            )}
            title="Export PNG (1x)"
            data-testid="export-collapsed-btn"
          >
            <Download className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </>
  );
});



