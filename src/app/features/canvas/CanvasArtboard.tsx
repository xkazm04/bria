'use client';

/**
 * Canvas Artboard Component
 */

import { useCallback, memo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { Artboard, ArtboardRole, Point } from './CanvasTypes';
import { ROLE_COLORS } from './CanvasTypes';
import { CanvasArtboardHeader } from './CanvasArtboardHeader';
import { CanvasArtboardContent } from './CanvasArtboardContent';

interface CanvasArtboardProps {
  artboard: Artboard;
  isSelected: boolean;
  isActive: boolean;
  isDragging: boolean;
  isConnectSource: boolean;
  onSelect: (id: string, e: React.MouseEvent) => void;
  onDragStart: (id: string, e: React.MouseEvent) => void;
  onImageChange: (id: string, image: string) => void;
  onLabelChange: (id: string, label: string) => void;
  onRoleChange: (id: string, role: ArtboardRole) => void;
  onDuplicate: (id: string) => void;
  onClear: (id: string) => void;
  onDelete: (id: string) => void;
  onUndo: (id: string) => void;
  canUndo: boolean;
}

export const CanvasArtboard = memo(function CanvasArtboard({
  artboard,
  isSelected,
  isActive,
  isDragging,
  isConnectSource,
  onSelect,
  onDragStart,
  onImageChange,
  onLabelChange,
  onRoleChange,
  onDuplicate,
  onClear,
  onDelete,
  onUndo,
  canUndo,
}: CanvasArtboardProps) {
  const roleColor = ROLE_COLORS[artboard.metadata.role];

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(artboard.id, e);
    onDragStart(artboard.id, e);
  }, [artboard.id, onSelect, onDragStart]);

  const handleContentClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(artboard.id, e);
  }, [artboard.id, onSelect]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{
        opacity: 1,
        scale: 1,
        boxShadow: isSelected
          ? `0 0 0 3px ${roleColor}, 0 10px 25px -5px rgba(0,0,0,0.2)`
          : '0 4px 6px -1px rgba(0,0,0,0.1)',
      }}
      exit={{ opacity: 0, scale: 0.9 }}
      style={{
        position: 'absolute',
        left: artboard.transform.position.x,
        top: artboard.transform.position.y,
        width: artboard.size.width,
        height: artboard.size.height,
      }}
      className={cn(
        'bg-white rounded-xl overflow-hidden border-2 transition-colors',
        isActive ? 'border-blue-500' : isSelected ? 'border-transparent' : 'border-gray-200',
        isDragging && 'cursor-grabbing opacity-90',
        isConnectSource && 'ring-4 ring-purple-500/50'
      )}
      onMouseDown={handleMouseDown}
    >
      <CanvasArtboardHeader
        id={artboard.id}
        label={artboard.metadata.label}
        role={artboard.metadata.role}
        canUndo={canUndo}
        onLabelChange={(label) => onLabelChange(artboard.id, label)}
        onRoleChange={(role) => onRoleChange(artboard.id, role)}
        onDuplicate={() => onDuplicate(artboard.id)}
        onClear={() => onClear(artboard.id)}
        onDelete={() => onDelete(artboard.id)}
        onUndo={() => onUndo(artboard.id)}
        onClick={handleContentClick}
      />

      <CanvasArtboardContent
        id={artboard.id}
        image={artboard.image}
        status={artboard.status}
        error={artboard.error}
        label={artboard.metadata.label}
        height={artboard.size.height - 48}
        frameIndex={artboard.metadata.frameIndex}
        isStoryboard={artboard.metadata.role === 'storyboard'}
        onImageChange={(image) => onImageChange(artboard.id, image)}
        onClick={handleContentClick}
      />

      {/* Selection Handles */}
      {isSelected && !isDragging && (
        <>
          <div className="absolute -bottom-2 -right-2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-se-resize" />
          <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-sw-resize" />
          <div className="absolute -top-2 -right-2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-ne-resize" />
          <div className="absolute -top-2 -left-2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-nw-resize" />
        </>
      )}
    </motion.div>
  );
});
