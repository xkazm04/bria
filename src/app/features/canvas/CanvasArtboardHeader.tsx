'use client';

/**
 * Artboard Header Component
 */

import { useState, useCallback, memo } from 'react';
import { MoreHorizontal, Edit2, Copy, RotateCcw, X, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ArtboardRole } from './CanvasTypes';
import { ROLE_COLORS, ROLE_LABELS } from './CanvasTypes';
import { CanvasArtboardMenu } from './CanvasArtboardMenu';

interface CanvasArtboardHeaderProps {
  id: string;
  label: string;
  role: ArtboardRole;
  canUndo: boolean;
  onLabelChange: (label: string) => void;
  onRoleChange: (role: ArtboardRole) => void;
  onDuplicate: () => void;
  onClear: () => void;
  onDelete: () => void;
  onUndo: () => void;
  onClick: (e: React.MouseEvent) => void;
}

export const CanvasArtboardHeader = memo(function CanvasArtboardHeader({
  id,
  label,
  role,
  canUndo,
  onLabelChange,
  onRoleChange,
  onDuplicate,
  onClear,
  onDelete,
  onUndo,
  onClick,
}: CanvasArtboardHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(label);
  const [showMenu, setShowMenu] = useState(false);

  const roleColor = ROLE_COLORS[role];

  const handleSubmit = useCallback(() => {
    if (editValue.trim()) {
      onLabelChange(editValue.trim());
    } else {
      setEditValue(label);
    }
    setIsEditing(false);
  }, [editValue, label, onLabelChange]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit();
    if (e.key === 'Escape') {
      setEditValue(label);
      setIsEditing(false);
    }
  }, [handleSubmit, label]);

  return (
    <div
      className="flex items-center justify-between px-3 py-2 border-b bg-gradient-to-r from-gray-50 to-gray-100"
      style={{ borderBottomColor: `${roleColor}40` }}
      onClick={onClick}
    >
      <div className="flex items-center gap-2 min-w-0 flex-1">
        {/* Role Badge */}
        <div
          className="flex items-center gap-1 px-2 py-0.5 rounded-full text-white text-xs font-medium shrink-0"
          style={{ backgroundColor: roleColor }}
        >
          {ROLE_LABELS[role]}
        </div>

        {/* Label */}
        {isEditing ? (
          <input
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleSubmit}
            onKeyDown={handleKeyDown}
            className="flex-1 min-w-0 px-2 py-0.5 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span
            className="text-sm font-medium text-gray-700 truncate cursor-text"
            onClick={(e) => {
              e.stopPropagation();
              setIsEditing(true);
            }}
          >
            {label}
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
        >
          <MoreHorizontal className="w-4 h-4 text-gray-500" />
        </button>

        {showMenu && (
          <CanvasArtboardMenu
            role={role}
            canUndo={canUndo}
            onClose={() => setShowMenu(false)}
            onRoleChange={(r) => { onRoleChange(r); setShowMenu(false); }}
            onEditLabel={() => { setIsEditing(true); setShowMenu(false); }}
            onDuplicate={() => { onDuplicate(); setShowMenu(false); }}
            onUndo={() => { onUndo(); setShowMenu(false); }}
            onClear={() => { onClear(); setShowMenu(false); }}
            onDelete={() => { onDelete(); setShowMenu(false); }}
          />
        )}
      </div>
    </div>
  );
});




