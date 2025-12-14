'use client';

/**
 * JSONPreview - JSON viewer/editor with optional live editing
 *
 * This component displays the FIBO structured prompt as JSON.
 * For full bidirectional editing, use JsonEditorPanel from the editor features.
 */

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, Download, Code2, Edit3, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IconButton, Button } from '@/components/ui';
import type { FIBOStructuredPrompt } from '@/lib/types';

export interface JSONPreviewProps {
  structuredPrompt: FIBOStructuredPrompt | null;
  /** Enable inline editing mode */
  editable?: boolean;
  /** Called when JSON is edited (requires editable=true) */
  onEdit?: (json: string) => void;
  /** Current JSON error (if any) */
  error?: string | null;
  variant?: 'dark' | 'light' | 'glass';
  className?: string;
}

export function JSONPreview({
  structuredPrompt,
  editable = false,
  onEdit,
  error,
  variant = 'dark',
  className,
}: JSONPreviewProps) {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState('');

  const handleCopy = useCallback(async () => {
    if (!structuredPrompt) return;

    await navigator.clipboard.writeText(JSON.stringify(structuredPrompt, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [structuredPrompt]);

  const handleDownload = useCallback(() => {
    if (!structuredPrompt) return;

    const blob = new Blob([JSON.stringify(structuredPrompt, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fibo-prompt.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [structuredPrompt]);

  const handleStartEdit = useCallback(() => {
    if (structuredPrompt) {
      setEditValue(JSON.stringify(structuredPrompt, null, 2));
      setIsEditing(true);
    }
  }, [structuredPrompt]);

  const handleEditChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditValue(e.target.value);
    if (onEdit) {
      onEdit(e.target.value);
    }
  }, [onEdit]);

  const handleCancelEdit = useCallback(() => {
    setIsEditing(false);
    setEditValue('');
  }, []);

  const variantStyles = {
    dark: {
      container: 'bg-zinc-900/50 border-white/10',
      header: 'border-white/10',
      code: 'bg-zinc-950 text-emerald-400',
      empty: 'text-white/40',
      error: 'text-red-400 bg-red-500/10 border-red-500/20',
    },
    light: {
      container: 'bg-gray-50 border-gray-200',
      header: 'border-gray-200',
      code: 'bg-white text-emerald-600',
      empty: 'text-gray-400',
      error: 'text-red-600 bg-red-50 border-red-200',
    },
    glass: {
      container: 'bg-white/10 backdrop-blur-xl border-white/20',
      header: 'border-white/20',
      code: 'bg-black/30 text-emerald-300',
      empty: 'text-white/50',
      error: 'text-red-300 bg-red-500/10 border-red-500/20',
    },
  };

  const styles = variantStyles[variant];

  return (
    <div
      className={cn(
        'flex flex-col rounded-2xl border overflow-hidden',
        styles.container,
        className
      )}
      data-testid="json-preview"
    >
      {/* Header */}
      <div
        className={cn(
          'flex items-center justify-between px-4 py-3 border-b',
          styles.header
        )}
      >
        <div className="flex items-center gap-2">
          <Code2 className="w-4 h-4 text-emerald-500" />
          <span className="text-sm font-medium">Structured Prompt</span>
          {isEditing && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/20 text-amber-400">
              Editing
            </span>
          )}
        </div>

        {structuredPrompt && (
          <div className="flex items-center gap-1">
            {editable && (
              <IconButton
                icon={isEditing ? <Eye className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                size="xs"
                variant="ghost"
                onClick={isEditing ? handleCancelEdit : handleStartEdit}
                title={isEditing ? 'View Mode' : 'Edit Mode'}
                data-testid="json-edit-toggle-btn"
              />
            )}
            <IconButton
              icon={copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              size="xs"
              variant="ghost"
              onClick={handleCopy}
              title="Copy JSON"
              data-testid="json-copy-btn"
            />
            <IconButton
              icon={<Download className="w-3.5 h-3.5" />}
              size="xs"
              variant="ghost"
              onClick={handleDownload}
              title="Download JSON"
              data-testid="json-download-btn"
            />
          </div>
        )}
      </div>

      {/* Error message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={cn('px-4 py-2 border-b text-xs', styles.error)}
            data-testid="json-error-message"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {structuredPrompt ? (
          isEditing ? (
            <textarea
              value={editValue}
              onChange={handleEditChange}
              spellCheck={false}
              className={cn(
                'w-full h-full min-h-[300px] p-4 rounded-xl text-xs font-mono',
                'resize-none outline-none',
                styles.code
              )}
              data-testid="json-edit-textarea"
            />
          ) : (
            <pre
              className={cn(
                'p-4 rounded-xl text-xs font-mono overflow-auto',
                'max-h-[400px]',
                styles.code
              )}
              data-testid="json-preview-content"
            >
              {JSON.stringify(structuredPrompt, null, 2)}
            </pre>
          )
        ) : (
          <div className="flex flex-col items-center justify-center py-12" data-testid="json-preview-empty">
            <Code2 className={cn('w-12 h-12 mb-3', styles.empty)} />
            <p className={cn('text-sm text-center', styles.empty)}>
              No structured prompt yet.
              <br />
              Upload an image and analyze it to see the JSON.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
