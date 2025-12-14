'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Copy, Check, Edit2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBrandKitStore } from '@/lib/brandKit';
import type { BrandColor, ColorPalette } from '@/lib/brandKit';

interface ColorPaletteEditorProps {
  kitId: string;
  palette: ColorPalette;
  className?: string;
  readOnly?: boolean;
}

interface ColorSwatchProps {
  color: BrandColor;
  onEdit?: (color: BrandColor) => void;
  onDelete?: () => void;
  readOnly?: boolean;
}

const ROLE_LABELS: Record<BrandColor['role'], string> = {
  primary: 'Primary',
  secondary: 'Secondary',
  accent: 'Accent',
  background: 'Background',
  text: 'Text',
  custom: 'Custom',
};

function ColorSwatch({ color, onEdit, onDelete, readOnly }: ColorSwatchProps) {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(color.name);
  const [editHex, setEditHex] = useState(color.hex);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(color.hex);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [color.hex]);

  const handleSave = () => {
    if (onEdit) {
      onEdit({ ...color, name: editName, hex: editHex });
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditName(color.name);
    setEditHex(color.hex);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <motion.div
        layout
        className="p-3 bg-gray-50 rounded-lg border border-gray-200 space-y-2"
      >
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={editHex}
            onChange={(e) => setEditHex(e.target.value)}
            className="w-8 h-8 rounded cursor-pointer border-0"
            data-testid={`color-picker-${color.id}`}
          />
          <input
            type="text"
            value={editHex}
            onChange={(e) => setEditHex(e.target.value)}
            className="flex-1 px-2 py-1 text-xs font-mono bg-white border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="#000000"
            data-testid={`color-hex-input-${color.id}`}
          />
        </div>
        <input
          type="text"
          value={editName}
          onChange={(e) => setEditName(e.target.value)}
          className="w-full px-2 py-1 text-sm bg-white border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="Color name"
          data-testid={`color-name-input-${color.id}`}
        />
        <div className="flex gap-1 justify-end">
          <button
            onClick={handleCancel}
            className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded transition-colors"
            data-testid={`color-cancel-btn-${color.id}`}
          >
            <X className="w-4 h-4" />
          </button>
          <button
            onClick={handleSave}
            className="p-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-100 rounded transition-colors"
            data-testid={`color-save-btn-${color.id}`}
          >
            <Check className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      className="group relative flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors"
    >
      {/* Color Preview */}
      <div
        className="w-10 h-10 rounded-lg shadow-sm border border-gray-200 shrink-0"
        style={{ backgroundColor: color.hex }}
      />

      {/* Color Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700 truncate">{color.name}</span>
          <span className="px-1.5 py-0.5 text-[10px] font-medium text-gray-500 bg-gray-100 rounded">
            {ROLE_LABELS[color.role]}
          </span>
        </div>
        <span className="text-xs font-mono text-gray-400">{color.hex.toUpperCase()}</span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={handleCopy}
          className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded transition-colors"
          title="Copy hex code"
          data-testid={`color-copy-btn-${color.id}`}
        >
          {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
        </button>

        {!readOnly && (
          <>
            <button
              onClick={() => setIsEditing(true)}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded transition-colors"
              title="Edit color"
              data-testid={`color-edit-btn-${color.id}`}
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={onDelete}
              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
              title="Delete color"
              data-testid={`color-delete-btn-${color.id}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
}

export function ColorPaletteEditor({
  kitId,
  palette,
  className,
  readOnly = false,
}: ColorPaletteEditorProps) {
  const { addColorToPalette, removeColorFromPalette, updateColor } = useBrandKitStore();
  const [isAddingColor, setIsAddingColor] = useState(false);
  const [newColorHex, setNewColorHex] = useState('#6366F1');
  const [newColorName, setNewColorName] = useState('');
  const [newColorRole, setNewColorRole] = useState<BrandColor['role']>('custom');

  const handleAddColor = () => {
    if (!newColorHex || !newColorName) return;

    addColorToPalette(kitId, {
      name: newColorName,
      hex: newColorHex,
      role: newColorRole,
    });

    setNewColorName('');
    setNewColorHex('#6366F1');
    setNewColorRole('custom');
    setIsAddingColor(false);
  };

  const handleEditColor = (colorId: string, updates: BrandColor) => {
    updateColor(kitId, colorId, updates);
  };

  const handleDeleteColor = (colorId: string) => {
    removeColorFromPalette(kitId, colorId);
  };

  return (
    <div className={cn('space-y-3', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-700">Color Palette</h3>
        {!readOnly && (
          <button
            onClick={() => setIsAddingColor(true)}
            className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
            data-testid="add-color-btn"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Color
          </button>
        )}
      </div>

      {/* Color Swatches Grid */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {/* Palette Preview Bar */}
        <div className="flex h-8">
          {palette.colors.length > 0 ? (
            palette.colors.map((color, index) => (
              <div
                key={color.id}
                className="flex-1 first:rounded-tl-xl last:rounded-tr-xl"
                style={{ backgroundColor: color.hex }}
                title={`${color.name}: ${color.hex}`}
              />
            ))
          ) : (
            <div className="flex-1 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 animate-pulse" />
          )}
        </div>

        {/* Color List */}
        <div className="p-2 space-y-1 max-h-64 overflow-y-auto">
          <AnimatePresence mode="popLayout">
            {palette.colors.map((color) => (
              <ColorSwatch
                key={color.id}
                color={color}
                onEdit={(updates) => handleEditColor(color.id, updates)}
                onDelete={() => handleDeleteColor(color.id)}
                readOnly={readOnly}
              />
            ))}

            {/* Add Color Form */}
            {isAddingColor && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="p-3 bg-blue-50 rounded-lg border border-blue-200 space-y-3"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer border-0"
                    data-testid="new-color-picker"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={newColorName}
                      onChange={(e) => setNewColorName(e.target.value)}
                      placeholder="Color name"
                      className="w-full px-2 py-1.5 text-sm bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      data-testid="new-color-name-input"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newColorHex}
                        onChange={(e) => setNewColorHex(e.target.value)}
                        placeholder="#000000"
                        className="flex-1 px-2 py-1.5 text-xs font-mono bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        data-testid="new-color-hex-input"
                      />
                      <select
                        value={newColorRole}
                        onChange={(e) => setNewColorRole(e.target.value as BrandColor['role'])}
                        className="px-2 py-1.5 text-xs bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        data-testid="new-color-role-select"
                      >
                        <option value="primary">Primary</option>
                        <option value="secondary">Secondary</option>
                        <option value="accent">Accent</option>
                        <option value="background">Background</option>
                        <option value="text">Text</option>
                        <option value="custom">Custom</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => setIsAddingColor(false)}
                    className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-200 rounded-md transition-colors"
                    data-testid="cancel-add-color-btn"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddColor}
                    disabled={!newColorHex || !newColorName}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-md transition-colors"
                    data-testid="confirm-add-color-btn"
                  >
                    Add Color
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {palette.colors.length === 0 && !isAddingColor && (
            <div className="py-6 text-center">
              <p className="text-sm text-gray-500">No colors in palette</p>
              {!readOnly && (
                <button
                  onClick={() => setIsAddingColor(true)}
                  className="mt-2 text-xs text-blue-600 hover:underline"
                  data-testid="add-first-color-btn"
                >
                  Add your first color
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
