'use client';

/**
 * JsonEditorPanel - Live JSON editor with bidirectional binding
 *
 * Allows power users to directly edit the FIBO JSON while keeping
 * UI controls in sync. Changes are reflected instantly in both views.
 */

import { useState, useCallback, useRef, useEffect, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Code2,
  Copy,
  Check,
  Download,
  RefreshCw,
  AlertCircle,
  Maximize2,
  Minimize2,
  FileJson,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { IconButton, Button } from '@/components/ui';
import type { FIBOStructuredPrompt } from '@/lib/types';

export interface JsonEditorPanelProps {
  json: string;
  onChange: (json: string) => void;
  onFormat?: () => void;
  isValid: boolean;
  error: string | null;
  lastEditSource: 'ui' | 'json' | null;
  disabled?: boolean;
  variant?: 'dark' | 'light' | 'glass';
  className?: string;
}

function JsonEditorPanelComponent({
  json,
  onChange,
  onFormat,
  isValid,
  error,
  lastEditSource,
  disabled = false,
  variant = 'dark',
  className,
}: JsonEditorPanelProps) {
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [localJson, setLocalJson] = useState(json);

  // Sync localJson with prop when changed from UI
  useEffect(() => {
    if (lastEditSource === 'ui') {
      setLocalJson(json);
    }
  }, [json, lastEditSource]);

  // Handle local changes with debounce
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newValue = e.target.value;
      setLocalJson(newValue);
      onChange(newValue);
    },
    [onChange]
  );

  // Handle copy to clipboard
  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }, [json]);

  // Handle download
  const handleDownload = useCallback(() => {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fibo-prompt.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [json]);

  // Handle format/prettify
  const handleFormat = useCallback(() => {
    if (onFormat) {
      onFormat();
    }
  }, [onFormat]);

  // Variant styles
  const variantStyles = {
    dark: {
      container: 'bg-zinc-900/50 border-white/10',
      header: 'border-white/10 bg-zinc-900/80',
      editor: 'bg-zinc-950 text-emerald-400',
      lineNumbers: 'text-white/20',
      error: 'text-red-400 bg-red-500/10 border-red-500/20',
      badge: 'bg-emerald-500/20 text-emerald-400',
      badgeError: 'bg-red-500/20 text-red-400',
    },
    light: {
      container: 'bg-gray-50 border-gray-200',
      header: 'border-gray-200 bg-gray-100',
      editor: 'bg-white text-emerald-600',
      lineNumbers: 'text-gray-300',
      error: 'text-red-600 bg-red-50 border-red-200',
      badge: 'bg-emerald-100 text-emerald-700',
      badgeError: 'bg-red-100 text-red-700',
    },
    glass: {
      container: 'bg-white/10 backdrop-blur-xl border-white/20',
      header: 'border-white/20 bg-white/5',
      editor: 'bg-black/30 text-emerald-300',
      lineNumbers: 'text-white/20',
      error: 'text-red-300 bg-red-500/10 border-red-500/20',
      badge: 'bg-emerald-500/20 text-emerald-300',
      badgeError: 'bg-red-500/20 text-red-300',
    },
  };

  const styles = variantStyles[variant];

  // Calculate line numbers
  const lineCount = localJson.split('\n').length;
  const lineNumbers = Array.from({ length: lineCount }, (_, i) => i + 1);

  return (
    <div
      className={cn(
        'flex flex-col rounded-2xl border overflow-hidden',
        styles.container,
        isExpanded && 'fixed inset-4 z-50',
        className
      )}
      data-testid="json-editor-panel"
    >
      {/* Header */}
      <div
        className={cn(
          'flex items-center justify-between px-4 py-3 border-b',
          styles.header
        )}
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4 text-emerald-500" />
            <span className="text-sm font-medium">JSON Editor</span>
          </div>

          {/* Status badge */}
          <span
            className={cn(
              'px-2 py-0.5 rounded-full text-[10px] font-medium',
              isValid ? styles.badge : styles.badgeError
            )}
            data-testid="json-status-badge"
          >
            {isValid ? 'Valid' : 'Invalid'}
          </span>

          {/* Sync indicator */}
          {lastEditSource && (
            <span className="text-[10px] text-white/40 flex items-center gap-1">
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-1.5 h-1.5 rounded-full bg-violet-400"
              />
              {lastEditSource === 'ui' ? 'From UI' : 'Editing'}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <IconButton
            icon={<RefreshCw className="w-3.5 h-3.5" />}
            size="xs"
            variant="ghost"
            onClick={handleFormat}
            title="Format JSON"
            disabled={!isValid || disabled}
            data-testid="json-format-btn"
          />
          <IconButton
            icon={
              copied ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )
            }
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
          <IconButton
            icon={
              isExpanded ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )
            }
            size="xs"
            variant="ghost"
            onClick={() => setIsExpanded(!isExpanded)}
            title={isExpanded ? 'Minimize' : 'Maximize'}
            data-testid="json-expand-btn"
          />
        </div>
      </div>

      {/* Error message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={cn(
              'px-4 py-2 border-b flex items-center gap-2',
              styles.error
            )}
            data-testid="json-error-message"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="text-xs truncate">{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Editor */}
      <div className={cn('flex-1 overflow-auto', isExpanded && 'min-h-0')}>
        <div className="flex min-h-full">
          {/* Line numbers */}
          <div
            className={cn(
              'p-4 pr-2 text-right select-none font-mono text-xs',
              styles.lineNumbers
            )}
            aria-hidden="true"
          >
            {lineNumbers.map((num) => (
              <div key={num} className="leading-5">
                {num}
              </div>
            ))}
          </div>

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={localJson}
            onChange={handleChange}
            disabled={disabled}
            spellCheck={false}
            className={cn(
              'flex-1 p-4 pl-2 font-mono text-xs leading-5 resize-none',
              'bg-transparent outline-none',
              isExpanded ? 'min-h-full' : 'min-h-[300px]',
              styles.editor,
              disabled && 'opacity-50 cursor-not-allowed'
            )}
            data-testid="json-editor-textarea"
          />
        </div>
      </div>

      {/* Footer with helpful tip */}
      <div className="px-4 py-2 border-t border-white/10 bg-black/20">
        <p className="text-[10px] text-white/40 flex items-center gap-1.5">
          <FileJson className="w-3 h-3" />
          Edit JSON directly - changes sync with UI controls instantly
        </p>
      </div>
    </div>
  );
}

export const JsonEditorPanel = memo(JsonEditorPanelComponent);
