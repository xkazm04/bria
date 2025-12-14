'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Layers,
  Plus,
  Trash2,
  Save,
  Download,
  Upload,
  ChevronDown,
  ChevronRight,
  Sliders,
  X,
  GripVertical,
  Blend,
  Copy,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FIBOStructuredPrompt } from '@/lib/types';
import {
  type Transformation,
  type TransformationStack,
  type TransformationCategory,
  getAllTransformations,
  getTransformationById,
  getTransformationsByCategory,
  applyTransformationStack,
  composeTransformations,
  interpolateTransformations,
  createUserPreset,
  deleteUserPreset,
  loadUserPresets,
  exportUserPresets,
  importUserPresets,
} from '../lib/transformations';

// ==================== Types ====================

interface TransformationPanelProps {
  /** Current base prompt */
  basePrompt: FIBOStructuredPrompt;
  /** Callback when transformation is applied */
  onApply: (
    prompt: FIBOStructuredPrompt,
    settings: { guidanceScale: number; steps: number }
  ) => void;
  /** Current selected transformation IDs */
  selectedTransformations?: string[];
  /** Callback when selections change */
  onSelectionsChange?: (transformationIds: string[]) => void;
  /** Additional class name */
  className?: string;
}

interface TransformationCardProps {
  transformation: Transformation;
  isSelected: boolean;
  weight?: number;
  onSelect: () => void;
  onWeightChange?: (weight: number) => void;
  onRemove?: () => void;
  showWeight?: boolean;
  draggable?: boolean;
}

interface CategorySectionProps {
  category: TransformationCategory;
  title: string;
  transformations: Transformation[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  defaultOpen?: boolean;
}

// ==================== TransformationCard Component ====================

function TransformationCard({
  transformation,
  isSelected,
  weight = 1,
  onSelect,
  onWeightChange,
  onRemove,
  showWeight = false,
  draggable = false,
}: TransformationCardProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={cn(
        'relative group rounded-lg border transition-all duration-200 cursor-pointer',
        'hover:shadow-md',
        isSelected
          ? 'border-blue-500 bg-blue-500/10 ring-1 ring-blue-500/30'
          : 'border-white/10 bg-white/5 hover:border-white/20'
      )}
      data-testid={`transformation-card-${transformation.id}`}
    >
      <div
        className="flex items-center gap-2 p-2"
        onClick={onSelect}
        data-testid={`transformation-card-${transformation.id}-select`}
      >
        {draggable && (
          <GripVertical
            className="w-4 h-4 text-white/30 cursor-grab active:cursor-grabbing"
            data-testid={`transformation-card-${transformation.id}-drag`}
          />
        )}

        {/* Color indicator or thumbnail */}
        <div
          className="w-8 h-8 rounded-md flex-shrink-0"
          style={{
            background:
              transformation.colorGradient ||
              'linear-gradient(135deg, #6b7280 0%, #9ca3af 100%)',
          }}
          data-testid={`transformation-card-${transformation.id}-thumbnail`}
        />

        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white truncate">
            {transformation.name}
          </p>
          <p className="text-xs text-white/50 truncate">
            {transformation.description}
          </p>
        </div>

        {isSelected && onRemove && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="p-1 rounded hover:bg-red-500/20 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
            data-testid={`transformation-card-${transformation.id}-remove`}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Weight slider when in interpolation mode */}
      {showWeight && isSelected && onWeightChange && (
        <div className="px-2 pb-2">
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="0"
              max="100"
              value={weight * 100}
              onChange={(e) => onWeightChange(Number(e.target.value) / 100)}
              className="flex-1 h-1 appearance-none bg-white/20 rounded-full
                         [&::-webkit-slider-thumb]:appearance-none
                         [&::-webkit-slider-thumb]:w-3
                         [&::-webkit-slider-thumb]:h-3
                         [&::-webkit-slider-thumb]:rounded-full
                         [&::-webkit-slider-thumb]:bg-blue-500
                         [&::-webkit-slider-thumb]:cursor-pointer"
              data-testid={`transformation-card-${transformation.id}-weight-slider`}
            />
            <span className="text-xs text-white/60 w-10 text-right">
              {Math.round(weight * 100)}%
            </span>
          </div>
        </div>
      )}
    </motion.div>
  );
}

// ==================== CategorySection Component ====================

function CategorySection({
  category,
  title,
  transformations,
  selectedIds,
  onToggle,
  defaultOpen = false,
}: CategorySectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const selectedCount = transformations.filter((t) =>
    selectedIds.includes(t.id)
  ).length;

  return (
    <div
      className="rounded-lg border border-white/10 bg-white/5 overflow-hidden"
      data-testid={`transformation-category-${category}`}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-2 px-3 py-2 hover:bg-white/5 transition-colors"
        data-testid={`transformation-category-${category}-toggle`}
      >
        {isOpen ? (
          <ChevronDown className="w-4 h-4 text-white/50" />
        ) : (
          <ChevronRight className="w-4 h-4 text-white/50" />
        )}
        <span className="flex-1 text-left text-sm font-medium text-white/80">
          {title}
        </span>
        {selectedCount > 0 && (
          <span
            className="px-2 py-0.5 text-xs rounded-full bg-blue-500/20 text-blue-400"
            data-testid={`transformation-category-${category}-count`}
          >
            {selectedCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-2 grid grid-cols-2 gap-2">
              {transformations.map((t) => (
                <TransformationCard
                  key={t.id}
                  transformation={t}
                  isSelected={selectedIds.includes(t.id)}
                  onSelect={() => onToggle(t.id)}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ==================== SavePresetModal Component ====================

interface SavePresetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, description: string) => void;
}

function SavePresetModal({ isOpen, onClose, onSave }: SavePresetModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleSave = () => {
    if (name.trim()) {
      onSave(name.trim(), description.trim());
      setName('');
      setDescription('');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="w-full max-w-md p-6 rounded-xl bg-gray-900 border border-white/10"
        data-testid="save-preset-modal"
      >
        <h3 className="text-lg font-semibold text-white mb-4">
          Save as Preset
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-white/60 mb-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Custom Style"
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10
                         text-white placeholder-white/30
                         focus:outline-none focus:border-blue-500"
              data-testid="save-preset-name-input"
            />
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe this preset..."
              rows={2}
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10
                         text-white placeholder-white/30 resize-none
                         focus:outline-none focus:border-blue-500"
              data-testid="save-preset-description-input"
            />
          </div>
        </div>

        <div className="flex gap-2 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-lg border border-white/10
                       text-white/70 hover:bg-white/5 transition-colors"
            data-testid="save-preset-cancel-btn"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            className={cn(
              'flex-1 px-4 py-2 rounded-lg font-medium transition-colors',
              name.trim()
                ? 'bg-blue-500 text-white hover:bg-blue-600'
                : 'bg-white/10 text-white/30 cursor-not-allowed'
            )}
            data-testid="save-preset-save-btn"
          >
            Save
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ==================== Main TransformationPanel Component ====================

export function TransformationPanel({
  basePrompt,
  onApply,
  selectedTransformations = [],
  onSelectionsChange,
  className,
}: TransformationPanelProps) {
  // State
  const [selectedIds, setSelectedIds] = useState<string[]>(selectedTransformations);
  const [weights, setWeights] = useState<Record<string, number>>({});
  const [useInterpolation, setUseInterpolation] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [userPresetsLoaded, setUserPresetsLoaded] = useState(false);

  // Load user presets on mount
  useEffect(() => {
    if (!userPresetsLoaded) {
      loadUserPresets();
      setUserPresetsLoaded(true);
    }
  }, [userPresetsLoaded]);

  // Get transformations by category
  const styleTransformations = useMemo(
    () => getTransformationsByCategory('style'),
    []
  );
  const cameraTransformations = useMemo(
    () => getTransformationsByCategory('camera'),
    []
  );
  const lightingTransformations = useMemo(
    () => getTransformationsByCategory('lighting'),
    []
  );
  const moodTransformations = useMemo(
    () => getTransformationsByCategory('mood'),
    []
  );
  const userTransformations = useMemo(
    () => getTransformationsByCategory('user'),
    [userPresetsLoaded]
  );

  // Get selected transformations
  const selectedTransformationsList = useMemo(
    () =>
      selectedIds
        .map((id) => getTransformationById(id))
        .filter((t): t is Transformation => t !== undefined),
    [selectedIds]
  );

  // Preview the composed transformation
  const composedPreview = useMemo(() => {
    if (selectedIds.length === 0) return null;

    const stack: TransformationStack = {
      transformationIds: selectedIds,
      weights: useInterpolation ? weights : undefined,
      useInterpolation,
    };

    return applyTransformationStack(basePrompt, stack);
  }, [selectedIds, weights, useInterpolation, basePrompt]);

  // Handlers
  const handleToggleTransformation = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const newIds = prev.includes(id)
        ? prev.filter((i) => i !== id)
        : [...prev, id];
      return newIds;
    });
  }, []);

  const handleRemoveTransformation = useCallback((id: string) => {
    setSelectedIds((prev) => prev.filter((i) => i !== id));
    setWeights((prev) => {
      const newWeights = { ...prev };
      delete newWeights[id];
      return newWeights;
    });
  }, []);

  const handleWeightChange = useCallback((id: string, weight: number) => {
    setWeights((prev) => ({ ...prev, [id]: weight }));
  }, []);

  const handleApply = useCallback(() => {
    if (composedPreview) {
      onApply(composedPreview.prompt, composedPreview.settings);
    }
  }, [composedPreview, onApply]);

  const handleSaveAsPreset = useCallback(
    (name: string, description: string) => {
      if (selectedIds.length === 0) return;

      const stack: TransformationStack = {
        transformationIds: selectedIds,
        weights: useInterpolation ? weights : undefined,
        useInterpolation,
      };

      const { prompt, settings } = applyTransformationStack(basePrompt, stack);

      createUserPreset(
        name,
        description,
        prompt as Partial<FIBOStructuredPrompt>,
        settings,
        selectedIds
      );

      // Force re-render to show new preset
      setUserPresetsLoaded(false);
    },
    [selectedIds, weights, useInterpolation, basePrompt]
  );

  const handleDeleteUserPreset = useCallback((id: string) => {
    deleteUserPreset(id);
    setSelectedIds((prev) => prev.filter((i) => i !== id));
    setUserPresetsLoaded(false);
  }, []);

  const handleExportPresets = useCallback(() => {
    const json = exportUserPresets();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bria-fibo-presets.json';
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const handleImportPresets = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          const json = ev.target?.result as string;
          importUserPresets(json);
          setUserPresetsLoaded(false);
        };
        reader.readAsText(file);
      }
    };
    input.click();
  }, []);

  const handleClearAll = useCallback(() => {
    setSelectedIds([]);
    setWeights({});
  }, []);

  // Sync selections with parent
  useEffect(() => {
    onSelectionsChange?.(selectedIds);
  }, [selectedIds, onSelectionsChange]);

  return (
    <div
      className={cn('flex flex-col h-full', className)}
      data-testid="transformation-panel"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-white/60" />
          <span className="text-sm font-medium text-white/80">
            Transformations
          </span>
          {selectedIds.length > 0 && (
            <span
              className="px-1.5 py-0.5 text-xs rounded bg-blue-500/20 text-blue-400"
              data-testid="transformation-panel-selection-count"
            >
              {selectedIds.length}
            </span>
          )}
        </div>

        {/* Mode toggle */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setUseInterpolation(false)}
            className={cn(
              'px-2 py-1 text-xs rounded transition-colors',
              !useInterpolation
                ? 'bg-blue-500/20 text-blue-400'
                : 'text-white/50 hover:text-white/70'
            )}
            data-testid="transformation-mode-stack-btn"
          >
            Stack
          </button>
          <button
            onClick={() => setUseInterpolation(true)}
            className={cn(
              'px-2 py-1 text-xs rounded transition-colors flex items-center gap-1',
              useInterpolation
                ? 'bg-blue-500/20 text-blue-400'
                : 'text-white/50 hover:text-white/70'
            )}
            data-testid="transformation-mode-blend-btn"
          >
            <Blend className="w-3 h-3" />
            Blend
          </button>
        </div>
      </div>

      {/* Selected Stack Preview */}
      {selectedIds.length > 0 && (
        <div className="p-3 border-b border-white/10 bg-white/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-white/60">Active Stack</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setShowSaveModal(true)}
                className="p-1 rounded hover:bg-white/10 text-white/60 hover:text-white"
                title="Save as preset"
                data-testid="transformation-save-preset-btn"
              >
                <Save className="w-4 h-4" />
              </button>
              <button
                onClick={handleClearAll}
                className="p-1 rounded hover:bg-white/10 text-white/60 hover:text-white"
                title="Clear all"
                data-testid="transformation-clear-all-btn"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <AnimatePresence mode="popLayout">
              {selectedTransformationsList.map((t) => (
                <TransformationCard
                  key={t.id}
                  transformation={t}
                  isSelected={true}
                  weight={weights[t.id] ?? 1 / selectedIds.length}
                  onSelect={() => {}}
                  onWeightChange={
                    useInterpolation
                      ? (w) => handleWeightChange(t.id, w)
                      : undefined
                  }
                  onRemove={() => handleRemoveTransformation(t.id)}
                  showWeight={useInterpolation}
                  draggable={!useInterpolation}
                />
              ))}
            </AnimatePresence>
          </div>

          {/* Apply button */}
          <button
            onClick={handleApply}
            className="w-full mt-3 px-4 py-2 rounded-lg bg-blue-500 text-white font-medium
                       hover:bg-blue-600 transition-colors"
            data-testid="transformation-apply-btn"
          >
            Apply {useInterpolation ? 'Blend' : 'Stack'}
          </button>
        </div>
      )}

      {/* Scrollable categories */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* User Presets (if any) */}
        {userTransformations.length > 0 && (
          <div
            className="rounded-lg border border-yellow-500/30 bg-yellow-500/5 overflow-hidden"
            data-testid="transformation-category-user"
          >
            <div className="flex items-center justify-between px-3 py-2">
              <span className="text-sm font-medium text-yellow-400">
                My Presets
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={handleExportPresets}
                  className="p-1 rounded hover:bg-white/10 text-white/60 hover:text-white"
                  title="Export presets"
                  data-testid="transformation-export-presets-btn"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  onClick={handleImportPresets}
                  className="p-1 rounded hover:bg-white/10 text-white/60 hover:text-white"
                  title="Import presets"
                  data-testid="transformation-import-presets-btn"
                >
                  <Upload className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-2 grid grid-cols-2 gap-2">
              {userTransformations.map((t) => (
                <div key={t.id} className="relative group">
                  <TransformationCard
                    transformation={t}
                    isSelected={selectedIds.includes(t.id)}
                    onSelect={() => handleToggleTransformation(t.id)}
                  />
                  <button
                    onClick={() => handleDeleteUserPreset(t.id)}
                    className="absolute top-1 right-1 p-1 rounded bg-red-500/20 text-red-400
                               opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete preset"
                    data-testid={`transformation-delete-user-preset-${t.id}-btn`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <CategorySection
          category="style"
          title="Style"
          transformations={styleTransformations}
          selectedIds={selectedIds}
          onToggle={handleToggleTransformation}
          defaultOpen={true}
        />

        <CategorySection
          category="camera"
          title="Camera"
          transformations={cameraTransformations}
          selectedIds={selectedIds}
          onToggle={handleToggleTransformation}
        />

        <CategorySection
          category="lighting"
          title="Lighting"
          transformations={lightingTransformations}
          selectedIds={selectedIds}
          onToggle={handleToggleTransformation}
        />

        <CategorySection
          category="mood"
          title="Mood"
          transformations={moodTransformations}
          selectedIds={selectedIds}
          onToggle={handleToggleTransformation}
        />
      </div>

      {/* Footer with import/export */}
      <div className="flex items-center justify-center gap-4 px-3 py-2 border-t border-white/10">
        <button
          onClick={handleExportPresets}
          className="flex items-center gap-1 text-xs text-white/50 hover:text-white/70 transition-colors"
          data-testid="transformation-footer-export-btn"
        >
          <Download className="w-3 h-3" />
          Export
        </button>
        <button
          onClick={handleImportPresets}
          className="flex items-center gap-1 text-xs text-white/50 hover:text-white/70 transition-colors"
          data-testid="transformation-footer-import-btn"
        >
          <Upload className="w-3 h-3" />
          Import
        </button>
      </div>

      {/* Save preset modal */}
      <SavePresetModal
        isOpen={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        onSave={handleSaveAsPreset}
      />
    </div>
  );
}

export default TransformationPanel;
