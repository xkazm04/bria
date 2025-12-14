'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Trash2,
  Copy,
  Download,
  Upload,
  ChevronDown,
  ChevronRight,
  Folder,
  Edit2,
  Check,
  X,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBrandKitStore } from '@/lib/brandKit';
import type { BrandKit } from '@/lib/brandKit';
import { StyleLockToggle } from './StyleLockToggle';
import { ColorPaletteEditor } from './ColorPaletteEditor';
import { BrandKitPresetSelector } from './BrandKitPresetSelector';

interface BrandKitPanelProps {
  className?: string;
}

interface BrandKitItemProps {
  kit: BrandKit;
  isActive: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onSelect: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onExport: () => void;
  onRename: (name: string) => void;
}

function BrandKitItem({
  kit,
  isActive,
  isExpanded,
  onToggleExpand,
  onSelect,
  onDelete,
  onDuplicate,
  onExport,
  onRename,
}: BrandKitItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(kit.name);

  const handleSaveName = () => {
    if (editName.trim()) {
      onRename(editName.trim());
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditName(kit.name);
    setIsEditing(false);
  };

  return (
    <div
      className={cn(
        'rounded-xl border transition-all',
        isActive
          ? 'border-blue-500 bg-blue-50/50 shadow-sm'
          : 'border-gray-200 bg-white hover:border-gray-300'
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2 p-3">
        <button
          onClick={onToggleExpand}
          className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
          data-testid={`brand-kit-expand-${kit.id}`}
        >
          {isExpanded ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>

        {/* Color preview dots */}
        <div className="flex -space-x-1">
          {kit.colorPalette.colors.slice(0, 4).map((color) => (
            <div
              key={color.id}
              className="w-5 h-5 rounded-full border-2 border-white shadow-sm"
              style={{ backgroundColor: color.hex }}
            />
          ))}
        </div>

        {/* Name */}
        {isEditing ? (
          <div className="flex-1 flex items-center gap-1">
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="flex-1 px-2 py-1 text-sm bg-white border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveName();
                if (e.key === 'Escape') handleCancelEdit();
              }}
              data-testid={`brand-kit-name-input-${kit.id}`}
            />
            <button
              onClick={handleSaveName}
              className="p-1 text-green-600 hover:bg-green-100 rounded"
              data-testid={`brand-kit-save-name-${kit.id}`}
            >
              <Check className="w-4 h-4" />
            </button>
            <button
              onClick={handleCancelEdit}
              className="p-1 text-gray-500 hover:bg-gray-200 rounded"
              data-testid={`brand-kit-cancel-name-${kit.id}`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex-1 min-w-0">
            <button
              onClick={onSelect}
              className="w-full text-left"
              data-testid={`brand-kit-select-${kit.id}`}
            >
              <p className="text-sm font-medium text-gray-800 truncate">{kit.name}</p>
              {kit.description && (
                <p className="text-xs text-gray-500 truncate">{kit.description}</p>
              )}
            </button>
          </div>
        )}

        {/* Active indicator */}
        {isActive && !isEditing && (
          <span className="px-2 py-0.5 text-[10px] font-semibold text-blue-600 bg-blue-100 rounded-full">
            Active
          </span>
        )}

        {/* Actions */}
        {!isEditing && (
          <div className="flex items-center gap-0.5">
            <button
              onClick={() => setIsEditing(true)}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
              title="Rename"
              data-testid={`brand-kit-edit-${kit.id}`}
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onDuplicate}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
              title="Duplicate"
              data-testid={`brand-kit-duplicate-${kit.id}`}
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onExport}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
              title="Export"
              data-testid={`brand-kit-export-${kit.id}`}
            >
              <Download className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onDelete}
              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
              title="Delete"
              data-testid={`brand-kit-delete-${kit.id}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Expanded Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 space-y-4 border-t border-gray-100 pt-3">
              {/* Color Palette */}
              <ColorPaletteEditor kitId={kit.id} palette={kit.colorPalette} />

              {/* FIBO Presets */}
              <BrandKitPresetSelector
                kitId={kit.id}
                presets={kit.defaultFiboPresets}
              />

              {/* Style Keywords */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-gray-700">Style Keywords</h4>
                <textarea
                  value={kit.styleKeywords.join(', ')}
                  onChange={(e) => {
                    const keywords = e.target.value
                      .split(',')
                      .map((k) => k.trim())
                      .filter(Boolean);
                    useBrandKitStore.getState().updateBrandKit(kit.id, { styleKeywords: keywords });
                  }}
                  placeholder="e.g., professional, clean, modern"
                  className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={2}
                  data-testid={`brand-kit-keywords-${kit.id}`}
                />
                <p className="text-xs text-gray-500">
                  Separate keywords with commas. These will be added to all generations.
                </p>
              </div>

              {/* Artistic Style */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-600">Artistic Style</label>
                  <input
                    type="text"
                    value={kit.artisticStyle || ''}
                    onChange={(e) =>
                      useBrandKitStore.getState().updateBrandKit(kit.id, {
                        artisticStyle: e.target.value,
                      })
                    }
                    placeholder="e.g., minimalist"
                    className="w-full px-2.5 py-1.5 text-sm bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    data-testid={`brand-kit-artistic-style-${kit.id}`}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-600">Style Medium</label>
                  <input
                    type="text"
                    value={kit.styleMedium || ''}
                    onChange={(e) =>
                      useBrandKitStore.getState().updateBrandKit(kit.id, {
                        styleMedium: e.target.value,
                      })
                    }
                    placeholder="e.g., photography"
                    className="w-full px-2.5 py-1.5 text-sm bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    data-testid={`brand-kit-style-medium-${kit.id}`}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function BrandKitPanel({ className }: BrandKitPanelProps) {
  // Use store selectors directly
  const brandKits = useBrandKitStore((state) => state.brandKits);
  const activeBrandKitId = useBrandKitStore((state) => state.activeBrandKitId);
  const createBrandKit = useBrandKitStore((state) => state.createBrandKit);
  const deleteBrandKit = useBrandKitStore((state) => state.deleteBrandKit);
  const duplicateBrandKit = useBrandKitStore((state) => state.duplicateBrandKit);
  const setActiveBrandKit = useBrandKitStore((state) => state.setActiveBrandKit);
  const updateBrandKit = useBrandKitStore((state) => state.updateBrandKit);
  const exportBrandKit = useBrandKitStore((state) => state.exportBrandKit);
  const importBrandKit = useBrandKitStore((state) => state.importBrandKit);
  const loadFromStorage = useBrandKitStore((state) => state.loadFromStorage);

  const activeBrandKit = brandKits.find((kit) => kit.id === activeBrandKitId) || null;

  const [expandedKitId, setExpandedKitId] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  // Load from storage on mount
  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  const handleCreateKit = () => {
    const id = createBrandKit({
      name: `Brand Kit ${brandKits.length + 1}`,
      description: '',
      colorPalette: {
        id: '',
        name: 'Brand Colors',
        colors: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
      lightingStyles: [],
      photographyStyles: [],
      defaultFiboPresets: {
        lightingPreset: null,
        cameraPreset: null,
        moodPreset: null,
      },
      styleKeywords: [],
      negativeKeywords: [],
      isActive: false,
      isDefault: false,
    });
    setExpandedKitId(id);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        const id = importBrandKit(text);
        if (id) {
          setExpandedKitId(id);
          setImportError(null);
        } else {
          setImportError('Invalid brand kit file');
        }
      } catch {
        setImportError('Failed to read file');
      }
    };
    input.click();
  };

  const handleExport = (kitId: string) => {
    const json = exportBrandKit(kitId);
    if (!json) return;

    const kit = brandKits.find((k) => k.id === kitId);
    const filename = `${kit?.name || 'brand-kit'}.json`.replace(/\s+/g, '-').toLowerCase();

    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDuplicate = (kitId: string) => {
    const kit = brandKits.find((k) => k.id === kitId);
    if (!kit) return;
    const newId = duplicateBrandKit(kitId, `${kit.name} (Copy)`);
    setExpandedKitId(newId);
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Style Lock Toggle */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-3 border border-gray-200">
        <StyleLockToggle />
      </div>

      {/* Brand Kits Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Folder className="w-4 h-4 text-gray-500" />
          <h2 className="text-sm font-semibold text-gray-700">Brand Kits</h2>
          <span className="px-1.5 py-0.5 text-[10px] font-medium text-gray-500 bg-gray-100 rounded">
            {brandKits.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleImport}
            className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
            title="Import Brand Kit"
            data-testid="import-brand-kit-btn"
          >
            <Upload className="w-4 h-4" />
          </button>
          <button
            onClick={handleCreateKit}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg hover:from-blue-600 hover:to-cyan-600 shadow-sm transition-all"
            data-testid="create-brand-kit-btn"
          >
            <Plus className="w-3.5 h-3.5" />
            New Kit
          </button>
        </div>
      </div>

      {/* Import Error */}
      {importError && (
        <div className="flex items-center gap-2 px-3 py-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-4 h-4" />
          {importError}
          <button
            onClick={() => setImportError(null)}
            className="ml-auto p-0.5 hover:bg-red-100 rounded"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Brand Kits List */}
      <div className="space-y-2">
        {brandKits.length === 0 ? (
          <div className="py-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-300">
            <Folder className="w-10 h-10 mx-auto text-gray-300 mb-2" />
            <p className="text-sm text-gray-500">No brand kits yet</p>
            <p className="text-xs text-gray-400 mt-1">Create one to define your brand identity</p>
            <button
              onClick={handleCreateKit}
              className="mt-3 px-4 py-2 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              data-testid="create-first-brand-kit-btn"
            >
              Create Your First Brand Kit
            </button>
          </div>
        ) : (
          brandKits.map((kit) => (
            <BrandKitItem
              key={kit.id}
              kit={kit}
              isActive={activeBrandKit?.id === kit.id}
              isExpanded={expandedKitId === kit.id}
              onToggleExpand={() => setExpandedKitId(expandedKitId === kit.id ? null : kit.id)}
              onSelect={() => setActiveBrandKit(activeBrandKit?.id === kit.id ? null : kit.id)}
              onDelete={() => deleteBrandKit(kit.id)}
              onDuplicate={() => handleDuplicate(kit.id)}
              onExport={() => handleExport(kit.id)}
              onRename={(name) => updateBrandKit(kit.id, { name })}
            />
          ))
        )}
      </div>

      {/* Info */}
      {brandKits.length > 0 && (
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
          <p className="text-xs text-blue-700">
            <strong>Tip:</strong> Click on a Brand Kit to make it active. Enable Style Lock to
            automatically apply brand settings to all AI generations.
          </p>
        </div>
      )}
    </div>
  );
}
