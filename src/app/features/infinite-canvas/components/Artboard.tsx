'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  MoreHorizontal,
  Upload,
  Image as ImageIcon,
  X,
  RotateCcw,
  Copy,
  Trash2,
  Tag,
  Edit2,
  Link2,
  Loader2,
  AlertCircle,
  User,
  Mountain,
  Package,
  Eye,
  Sparkles,
  Film,
  Box,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { fileToDataUrl } from '@/lib/utils';
import { useInfiniteCanvasStore } from '../lib/store';
import type { Artboard as ArtboardType, Point, ArtboardRole } from '../lib/types';
import { ARTBOARD_ROLE_COLORS, ARTBOARD_ROLE_LABELS } from '../lib/types';

interface ArtboardProps {
  artboard: ArtboardType;
  isSelected: boolean;
  isActive: boolean;
  onSelect: (id: string, e: React.MouseEvent) => void;
  onMove: (id: string, position: Point) => void;
  zoom: number;
}

const ROLE_ICONS: Record<ArtboardRole, React.ElementType> = {
  character: User,
  background: Mountain,
  prop: Package,
  reference: Eye,
  output: Sparkles,
  storyboard: Film,
  generic: Box,
};

export function Artboard({
  artboard,
  isSelected,
  isActive,
  onSelect,
  onMove,
  zoom,
}: ArtboardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isDropTarget, setIsDropTarget] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editLabel, setEditLabel] = useState(artboard.metadata.label);
  const [dragOffset, setDragOffset] = useState<Point>({ x: 0, y: 0 });

  const {
    setArtboardImage,
    setArtboardLabel,
    setArtboardRole,
    clearArtboard,
    removeArtboard,
    duplicateArtboard,
    undoArtboard,
    canUndoArtboard,
  } = useInfiniteCanvasStore();

  const roleColor = ARTBOARD_ROLE_COLORS[artboard.metadata.role];
  const RoleIcon = ROLE_ICONS[artboard.metadata.role];

  // Handle drag start
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.target !== containerRef.current) return;
      e.stopPropagation();

      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) {
        setDragOffset({
          x: e.clientX / zoom - artboard.transform.position.x,
          y: e.clientY / zoom - artboard.transform.position.y,
        });
      }

      setIsDragging(true);
      onSelect(artboard.id, e);
    },
    [artboard.id, artboard.transform.position, zoom, onSelect]
  );

  // Handle drag
  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const newPosition: Point = {
        x: e.clientX / zoom - dragOffset.x,
        y: e.clientY / zoom - dragOffset.y,
      };
      onMove(artboard.id, newPosition);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset, zoom, artboard.id, onMove]);

  // Handle file drop
  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      setIsDropTarget(false);

      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        const dataUrl = await fileToDataUrl(file);
        setArtboardImage(artboard.id, dataUrl, 'Upload');
      }
    },
    [artboard.id, setArtboardImage]
  );

  // Handle file select
  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && file.type.startsWith('image/')) {
        const dataUrl = await fileToDataUrl(file);
        setArtboardImage(artboard.id, dataUrl, 'Upload');
      }
    },
    [artboard.id, setArtboardImage]
  );

  // Handle label edit
  const handleLabelSubmit = useCallback(() => {
    if (editLabel.trim()) {
      setArtboardLabel(artboard.id, editLabel.trim());
    }
    setIsEditing(false);
  }, [artboard.id, editLabel, setArtboardLabel]);

  // Handle role change
  const handleRoleChange = useCallback(
    (role: ArtboardRole) => {
      setArtboardRole(artboard.id, role);
      setShowMenu(false);
    },
    [artboard.id, setArtboardRole]
  );

  // Click handler for content area
  const handleContentClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onSelect(artboard.id, e);
    },
    [artboard.id, onSelect]
  );

  return (
    <motion.div
      ref={containerRef}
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
        'bg-white rounded-xl overflow-hidden',
        'border-2 transition-colors',
        isActive ? 'border-blue-500' : isSelected ? 'border-transparent' : 'border-gray-200',
        isDragging && 'cursor-grabbing opacity-90'
      )}
      onMouseDown={handleMouseDown}
      data-testid={`artboard-${artboard.id}`}
    >
      {/* Header */}
      <div
        className={cn(
          'flex items-center justify-between px-3 py-2 border-b',
          'bg-gradient-to-r from-gray-50 to-gray-100'
        )}
        style={{
          borderBottomColor: `${roleColor}40`,
        }}
        onClick={handleContentClick}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {/* Role Badge */}
          <div
            className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-white text-xs font-medium shrink-0"
            style={{ backgroundColor: roleColor }}
            data-testid={`artboard-role-badge-${artboard.id}`}
          >
            <RoleIcon className="w-3 h-3" />
            <span>{ARTBOARD_ROLE_LABELS[artboard.metadata.role]}</span>
          </div>

          {/* Label */}
          {isEditing ? (
            <input
              type="text"
              value={editLabel}
              onChange={(e) => setEditLabel(e.target.value)}
              onBlur={handleLabelSubmit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleLabelSubmit();
                if (e.key === 'Escape') {
                  setEditLabel(artboard.metadata.label);
                  setIsEditing(false);
                }
              }}
              className="flex-1 min-w-0 px-2 py-0.5 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
              data-testid={`artboard-label-input-${artboard.id}`}
            />
          ) : (
            <span
              className="text-sm font-medium text-gray-700 truncate cursor-text"
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
              }}
              data-testid={`artboard-label-${artboard.id}`}
            >
              {artboard.metadata.label}
            </span>
          )}
        </div>

        {/* Menu Button */}
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="p-1 rounded hover:bg-gray-200 transition-colors"
            data-testid={`artboard-menu-btn-${artboard.id}`}
          >
            <MoreHorizontal className="w-4 h-4 text-gray-500" />
          </button>

          {/* Dropdown Menu */}
          {showMenu && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowMenu(false)}
              />
              <div
                className="absolute right-0 top-full mt-1 z-20 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1"
                data-testid={`artboard-menu-${artboard.id}`}
              >
                {/* Role Selection */}
                <div className="px-2 py-1 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Set Role
                </div>
                {(Object.keys(ARTBOARD_ROLE_COLORS) as ArtboardRole[]).map((role) => {
                  const Icon = ROLE_ICONS[role];
                  return (
                    <button
                      key={role}
                      onClick={() => handleRoleChange(role)}
                      className={cn(
                        'w-full px-3 py-1.5 text-left text-sm flex items-center gap-2 hover:bg-gray-100',
                        artboard.metadata.role === role && 'bg-gray-100'
                      )}
                      data-testid={`artboard-role-${role}-btn-${artboard.id}`}
                    >
                      <Icon className="w-4 h-4" style={{ color: ARTBOARD_ROLE_COLORS[role] }} />
                      {ARTBOARD_ROLE_LABELS[role]}
                    </button>
                  );
                })}

                <div className="h-px bg-gray-200 my-1" />

                {/* Actions */}
                <button
                  onClick={() => {
                    setIsEditing(true);
                    setShowMenu(false);
                  }}
                  className="w-full px-3 py-1.5 text-left text-sm flex items-center gap-2 hover:bg-gray-100"
                  data-testid={`artboard-edit-label-btn-${artboard.id}`}
                >
                  <Edit2 className="w-4 h-4 text-gray-500" />
                  Edit Label
                </button>
                <button
                  onClick={() => {
                    duplicateArtboard(artboard.id);
                    setShowMenu(false);
                  }}
                  className="w-full px-3 py-1.5 text-left text-sm flex items-center gap-2 hover:bg-gray-100"
                  data-testid={`artboard-duplicate-btn-${artboard.id}`}
                >
                  <Copy className="w-4 h-4 text-gray-500" />
                  Duplicate
                </button>
                {canUndoArtboard(artboard.id) && (
                  <button
                    onClick={() => {
                      undoArtboard(artboard.id);
                      setShowMenu(false);
                    }}
                    className="w-full px-3 py-1.5 text-left text-sm flex items-center gap-2 hover:bg-gray-100"
                    data-testid={`artboard-undo-btn-${artboard.id}`}
                  >
                    <RotateCcw className="w-4 h-4 text-gray-500" />
                    Undo
                  </button>
                )}
                <button
                  onClick={() => {
                    clearArtboard(artboard.id);
                    setShowMenu(false);
                  }}
                  className="w-full px-3 py-1.5 text-left text-sm flex items-center gap-2 hover:bg-gray-100"
                  data-testid={`artboard-clear-btn-${artboard.id}`}
                >
                  <X className="w-4 h-4 text-gray-500" />
                  Clear Image
                </button>

                <div className="h-px bg-gray-200 my-1" />

                <button
                  onClick={() => {
                    removeArtboard(artboard.id);
                    setShowMenu(false);
                  }}
                  className="w-full px-3 py-1.5 text-left text-sm flex items-center gap-2 hover:bg-red-50 text-red-600"
                  data-testid={`artboard-delete-btn-${artboard.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Artboard
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Content */}
      <div
        className={cn(
          'relative w-full flex-1',
          'transition-colors'
        )}
        style={{ height: artboard.size.height - 48 }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDropTarget(true);
        }}
        onDragLeave={() => setIsDropTarget(false)}
        onDrop={handleDrop}
        onClick={handleContentClick}
      >
        {/* Status Overlays */}
        {artboard.status === 'loading' && (
          <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
          </div>
        )}

        {artboard.status === 'processing' && (
          <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10">
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
              <span className="text-sm text-gray-600">Processing...</span>
            </div>
          </div>
        )}

        {artboard.status === 'error' && (
          <div className="absolute inset-0 bg-red-50 flex items-center justify-center z-10">
            <div className="flex flex-col items-center gap-2 text-red-600">
              <AlertCircle className="w-8 h-8" />
              <span className="text-sm">{artboard.error || 'An error occurred'}</span>
            </div>
          </div>
        )}

        {/* Image Content */}
        {artboard.image ? (
          <div className="w-full h-full flex items-center justify-center bg-[#f5f5f5]">
            {/* Checkerboard for transparency */}
            <div
              className="absolute inset-0 opacity-50"
              style={{
                backgroundImage: `
                  linear-gradient(45deg, #e0e0e0 25%, transparent 25%),
                  linear-gradient(-45deg, #e0e0e0 25%, transparent 25%),
                  linear-gradient(45deg, transparent 75%, #e0e0e0 75%),
                  linear-gradient(-45deg, transparent 75%, #e0e0e0 75%)
                `,
                backgroundSize: '16px 16px',
                backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
              }}
            />
            <img
              src={artboard.image}
              alt={artboard.metadata.label}
              className="relative max-w-full max-h-full object-contain"
              draggable={false}
            />
          </div>
        ) : (
          /* Drop Zone */
          <div
            className={cn(
              'w-full h-full flex flex-col items-center justify-center',
              'transition-colors',
              isDropTarget ? 'bg-blue-50' : 'bg-gray-50'
            )}
          >
            <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              data-testid={`artboard-file-input-${artboard.id}`}
            />

            <motion.div
              className="flex flex-col items-center gap-3 pointer-events-none"
              animate={{ scale: isDropTarget ? 1.05 : 1 }}
            >
              <div
                className={cn(
                  'p-4 rounded-2xl',
                  isDropTarget ? 'bg-blue-100' : 'bg-gray-100'
                )}
              >
                {isDropTarget ? (
                  <Upload className="w-8 h-8 text-blue-500" />
                ) : (
                  <ImageIcon className="w-8 h-8 text-gray-400" />
                )}
              </div>

              <div className="text-center">
                <p
                  className={cn(
                    'text-sm font-medium',
                    isDropTarget ? 'text-blue-600' : 'text-gray-600'
                  )}
                >
                  {isDropTarget ? 'Drop image here' : 'Drag & drop an image'}
                </p>
                <p className="text-xs text-gray-400 mt-1">or click to browse</p>
              </div>
            </motion.div>
          </div>
        )}

        {/* Frame Index (for storyboard) */}
        {artboard.metadata.role === 'storyboard' &&
          artboard.metadata.frameIndex !== undefined && (
            <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/60 text-white text-xs rounded font-mono">
              Frame {artboard.metadata.frameIndex + 1}
            </div>
          )}
      </div>

      {/* Resize Handles (when selected) */}
      {isSelected && (
        <>
          {/* Corner handles */}
          <div className="absolute -bottom-2 -right-2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-se-resize" />
          <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-sw-resize" />
          <div className="absolute -top-2 -right-2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-ne-resize" />
          <div className="absolute -top-2 -left-2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-nw-resize" />
        </>
      )}
    </motion.div>
  );
}
