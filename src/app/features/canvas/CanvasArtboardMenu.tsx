'use client';

/**
 * Artboard Dropdown Menu
 */

import { memo } from 'react';
import { Edit2, Copy, RotateCcw, X, Trash2, User, Mountain, Package, Eye, Sparkles, Film, Box } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ArtboardRole } from './CanvasTypes';
import { ROLE_COLORS, ROLE_LABELS } from './CanvasTypes';

interface CanvasArtboardMenuProps {
  role: ArtboardRole;
  canUndo: boolean;
  onClose: () => void;
  onRoleChange: (role: ArtboardRole) => void;
  onEditLabel: () => void;
  onDuplicate: () => void;
  onUndo: () => void;
  onClear: () => void;
  onDelete: () => void;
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

const ROLES = Object.keys(ROLE_COLORS) as ArtboardRole[];

export const CanvasArtboardMenu = memo(function CanvasArtboardMenu({
  role,
  canUndo,
  onClose,
  onRoleChange,
  onEditLabel,
  onDuplicate,
  onUndo,
  onClear,
  onDelete,
}: CanvasArtboardMenuProps) {
  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-10" onClick={onClose} />
      
      {/* Menu */}
      <div className="absolute right-0 top-full mt-1 z-20 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1">
        {/* Role Selection */}
        <div className="px-2 py-1 text-xs font-semibold text-gray-500 uppercase tracking-wide">
          Set Role
        </div>
        {ROLES.map((r) => {
          const Icon = ROLE_ICONS[r];
          return (
            <button
              key={r}
              onClick={() => onRoleChange(r)}
              className={cn(
                'w-full px-3 py-1.5 text-left text-sm flex items-center gap-2 hover:bg-gray-100',
                role === r && 'bg-gray-100'
              )}
            >
              <Icon className="w-4 h-4" style={{ color: ROLE_COLORS[r] }} />
              {ROLE_LABELS[r]}
            </button>
          );
        })}

        <div className="h-px bg-gray-200 my-1" />

        {/* Actions */}
        <button
          onClick={onEditLabel}
          className="w-full px-3 py-1.5 text-left text-sm flex items-center gap-2 hover:bg-gray-100"
        >
          <Edit2 className="w-4 h-4 text-gray-500" />
          Edit Label
        </button>
        <button
          onClick={onDuplicate}
          className="w-full px-3 py-1.5 text-left text-sm flex items-center gap-2 hover:bg-gray-100"
        >
          <Copy className="w-4 h-4 text-gray-500" />
          Duplicate
        </button>
        {canUndo && (
          <button
            onClick={onUndo}
            className="w-full px-3 py-1.5 text-left text-sm flex items-center gap-2 hover:bg-gray-100"
          >
            <RotateCcw className="w-4 h-4 text-gray-500" />
            Undo
          </button>
        )}
        <button
          onClick={onClear}
          className="w-full px-3 py-1.5 text-left text-sm flex items-center gap-2 hover:bg-gray-100"
        >
          <X className="w-4 h-4 text-gray-500" />
          Clear Image
        </button>

        <div className="h-px bg-gray-200 my-1" />

        <button
          onClick={onDelete}
          className="w-full px-3 py-1.5 text-left text-sm flex items-center gap-2 hover:bg-red-50 text-red-600"
        >
          <Trash2 className="w-4 h-4" />
          Delete Artboard
        </button>
      </div>
    </>
  );
});




