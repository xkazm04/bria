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
  Dna,
  Edit2,
  Check,
  X,
  AlertCircle,
  Play,
  Loader2,
  Eye,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useStyleDNAStore } from '@/lib/styleDna';
import type { StyleDNA } from '@/lib/styleDna';
import { StyleDNAToggle } from './StyleDNAToggle';
import { StyleDNAReferenceImages } from './StyleDNAReferenceImages';
import { StyleDNAPatternPreview } from './StyleDNAPatternPreview';

interface StyleDNAPanelProps {
  className?: string;
}

interface StyleDNAItemProps {
  dna: StyleDNA;
  isActive: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onSelect: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onExport: () => void;
  onRename: (name: string) => void;
  onStartAnalysis: () => void;
}

function StyleDNAItem({
  dna,
  isActive,
  isExpanded,
  onToggleExpand,
  onSelect,
  onDelete,
  onDuplicate,
  onExport,
  onRename,
  onStartAnalysis,
}: StyleDNAItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(dna.name);

  const handleSaveName = () => {
    if (editName.trim()) {
      onRename(editName.trim());
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditName(dna.name);
    setIsEditing(false);
  };

  const statusConfig = {
    draft: { label: 'Draft', color: 'text-gray-500', bg: 'bg-gray-100' },
    analyzing: { label: 'Analyzing', color: 'text-blue-500', bg: 'bg-blue-100' },
    ready: { label: 'Ready', color: 'text-green-500', bg: 'bg-green-100' },
    error: { label: 'Error', color: 'text-red-500', bg: 'bg-red-100' },
  };

  const status = statusConfig[dna.trainingStatus];

  return (
    <div
      className={cn(
        'rounded-xl border transition-all',
        isActive
          ? 'border-purple-500 bg-purple-50/50 shadow-sm'
          : 'border-gray-200 bg-white hover:border-gray-300'
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2 p-3">
        <button
          onClick={onToggleExpand}
          className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
          data-testid={`style-dna-expand-${dna.id}`}
        >
          {isExpanded ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>

        {/* DNA icon with confidence indicator */}
        <div className="relative">
          <div className={cn(
            'w-8 h-8 rounded-lg flex items-center justify-center',
            dna.trainingStatus === 'ready'
              ? 'bg-gradient-to-br from-purple-500 to-pink-500'
              : 'bg-gray-200'
          )}>
            <Dna className={cn(
              'w-4 h-4',
              dna.trainingStatus === 'ready' ? 'text-white' : 'text-gray-500'
            )} />
          </div>
          {dna.overallConfidence > 0 && (
            <div
              className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-white border border-gray-200 flex items-center justify-center"
              title={`${Math.round(dna.overallConfidence * 100)}% confidence`}
            >
              <span className="text-[8px] font-bold text-purple-600">
                {Math.round(dna.overallConfidence * 100)}
              </span>
            </div>
          )}
        </div>

        {/* Name */}
        {isEditing ? (
          <div className="flex-1 flex items-center gap-1">
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="flex-1 px-2 py-1 text-sm bg-white border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveName();
                if (e.key === 'Escape') handleCancelEdit();
              }}
              data-testid={`style-dna-name-input-${dna.id}`}
            />
            <button
              onClick={handleSaveName}
              className="p-1 text-green-600 hover:bg-green-100 rounded"
              data-testid={`style-dna-save-name-${dna.id}`}
            >
              <Check className="w-4 h-4" />
            </button>
            <button
              onClick={handleCancelEdit}
              className="p-1 text-gray-500 hover:bg-gray-200 rounded"
              data-testid={`style-dna-cancel-name-${dna.id}`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex-1 min-w-0">
            <button
              onClick={onSelect}
              className="w-full text-left"
              data-testid={`style-dna-select-${dna.id}`}
            >
              <p className="text-sm font-medium text-gray-800 truncate">{dna.name}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-gray-500">
                  {dna.referenceImages.length} images
                </span>
                <span className={cn('px-1.5 py-0.5 text-[10px] font-medium rounded', status.bg, status.color)}>
                  {status.label}
                </span>
              </div>
            </button>
          </div>
        )}

        {/* Active indicator */}
        {isActive && !isEditing && (
          <span className="px-2 py-0.5 text-[10px] font-semibold text-purple-600 bg-purple-100 rounded-full">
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
              data-testid={`style-dna-edit-${dna.id}`}
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onDuplicate}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
              title="Duplicate"
              data-testid={`style-dna-duplicate-${dna.id}`}
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onExport}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
              title="Export"
              data-testid={`style-dna-export-${dna.id}`}
            >
              <Download className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onDelete}
              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
              title="Delete"
              data-testid={`style-dna-delete-${dna.id}`}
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
              {/* Reference Images */}
              <StyleDNAReferenceImages styleDnaId={dna.id} images={dna.referenceImages} />

              {/* Analysis Button */}
              {dna.referenceImages.length >= 3 && dna.trainingStatus !== 'ready' && (
                <button
                  onClick={onStartAnalysis}
                  disabled={dna.trainingStatus === 'analyzing'}
                  className={cn(
                    'w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition-all',
                    dna.trainingStatus === 'analyzing'
                      ? 'bg-gray-100 text-gray-400 cursor-wait'
                      : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg hover:shadow-xl'
                  )}
                  data-testid={`style-dna-analyze-${dna.id}`}
                >
                  {dna.trainingStatus === 'analyzing' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Extract Style DNA</span>
                    </>
                  )}
                </button>
              )}

              {dna.referenceImages.length > 0 && dna.referenceImages.length < 3 && (
                <p className="text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded-lg">
                  Add at least 3 reference images to extract Style DNA patterns.
                </p>
              )}

              {/* Pattern Preview */}
              {dna.trainingStatus === 'ready' && (
                <StyleDNAPatternPreview dna={dna} />
              )}

              {/* Consistency Keywords */}
              {dna.consistencyKeywords.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                    Learned Keywords
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {dna.consistencyKeywords.slice(0, 10).map((keyword, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 text-xs font-medium text-purple-700 bg-purple-100 rounded-full"
                      >
                        {keyword}
                      </span>
                    ))}
                    {dna.consistencyKeywords.length > 10 && (
                      <span className="px-2 py-1 text-xs text-gray-500">
                        +{dna.consistencyKeywords.length - 10} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Error Message */}
              {dna.trainingStatus === 'error' && dna.errorMessage && (
                <div className="flex items-center gap-2 px-3 py-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle className="w-4 h-4" />
                  {dna.errorMessage}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function StyleDNAPanel({ className }: StyleDNAPanelProps) {
  const styleDNAs = useStyleDNAStore((state) => state.styleDNAs);
  const activeStyleDNAId = useStyleDNAStore((state) => state.activeStyleDNAId);
  const createStyleDNA = useStyleDNAStore((state) => state.createStyleDNA);
  const deleteStyleDNA = useStyleDNAStore((state) => state.deleteStyleDNA);
  const duplicateStyleDNA = useStyleDNAStore((state) => state.duplicateStyleDNA);
  const setActiveStyleDNA = useStyleDNAStore((state) => state.setActiveStyleDNA);
  const updateStyleDNA = useStyleDNAStore((state) => state.updateStyleDNA);
  const exportStyleDNA = useStyleDNAStore((state) => state.exportStyleDNA);
  const importStyleDNA = useStyleDNAStore((state) => state.importStyleDNA);
  const loadFromStorage = useStyleDNAStore((state) => state.loadFromStorage);
  const startAnalysis = useStyleDNAStore((state) => state.startAnalysis);

  const activeStyleDNA = styleDNAs.find((dna) => dna.id === activeStyleDNAId) || null;

  const [expandedDnaId, setExpandedDnaId] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  // Load from storage on mount
  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  const handleCreateDNA = () => {
    const id = createStyleDNA(`Style DNA ${styleDNAs.length + 1}`);
    setExpandedDnaId(id);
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
        const id = importStyleDNA(text);
        if (id) {
          setExpandedDnaId(id);
          setImportError(null);
        } else {
          setImportError('Invalid Style DNA file');
        }
      } catch {
        setImportError('Failed to read file');
      }
    };
    input.click();
  };

  const handleExport = (dnaId: string) => {
    const json = exportStyleDNA(dnaId);
    if (!json) return;

    const dna = styleDNAs.find((d) => d.id === dnaId);
    const filename = `${dna?.name || 'style-dna'}.json`.replace(/\s+/g, '-').toLowerCase();

    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDuplicate = (dnaId: string) => {
    const dna = styleDNAs.find((d) => d.id === dnaId);
    if (!dna) return;
    const newId = duplicateStyleDNA(dnaId, `${dna.name} (Copy)`);
    setExpandedDnaId(newId);
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Style DNA Toggle */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-3 border border-purple-200">
        <StyleDNAToggle />
      </div>

      {/* Style DNAs Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Dna className="w-4 h-4 text-purple-500" />
          <h2 className="text-sm font-semibold text-gray-700">Style DNA Library</h2>
          <span className="px-1.5 py-0.5 text-[10px] font-medium text-gray-500 bg-gray-100 rounded">
            {styleDNAs.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleImport}
            className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
            title="Import Style DNA"
            data-testid="import-style-dna-btn"
          >
            <Upload className="w-4 h-4" />
          </button>
          <button
            onClick={handleCreateDNA}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:from-purple-600 hover:to-pink-600 shadow-sm transition-all"
            data-testid="create-style-dna-btn"
          >
            <Plus className="w-3.5 h-3.5" />
            New DNA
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

      {/* Style DNAs List */}
      <div className="space-y-2">
        {styleDNAs.length === 0 ? (
          <div className="py-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-300">
            <Dna className="w-10 h-10 mx-auto text-gray-300 mb-2" />
            <p className="text-sm text-gray-500">No Style DNAs yet</p>
            <p className="text-xs text-gray-400 mt-1">
              Create one to learn your brand's visual identity
            </p>
            <button
              onClick={handleCreateDNA}
              className="mt-3 px-4 py-2 text-xs font-medium text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
              data-testid="create-first-style-dna-btn"
            >
              Create Your First Style DNA
            </button>
          </div>
        ) : (
          styleDNAs.map((dna) => (
            <StyleDNAItem
              key={dna.id}
              dna={dna}
              isActive={activeStyleDNA?.id === dna.id}
              isExpanded={expandedDnaId === dna.id}
              onToggleExpand={() => setExpandedDnaId(expandedDnaId === dna.id ? null : dna.id)}
              onSelect={() => setActiveStyleDNA(activeStyleDNA?.id === dna.id ? null : dna.id)}
              onDelete={() => deleteStyleDNA(dna.id)}
              onDuplicate={() => handleDuplicate(dna.id)}
              onExport={() => handleExport(dna.id)}
              onRename={(name) => updateStyleDNA(dna.id, { name })}
              onStartAnalysis={() => startAnalysis(dna.id)}
            />
          ))
        )}
      </div>

      {/* Info */}
      {styleDNAs.length > 0 && (
        <div className="p-3 bg-purple-50 rounded-lg border border-purple-100">
          <p className="text-xs text-purple-700">
            <strong>Tip:</strong> Upload 5-10 reference images that represent your brand's visual
            style. Style DNA will learn and apply these patterns to all AI generations automatically.
          </p>
        </div>
      )}
    </div>
  );
}
