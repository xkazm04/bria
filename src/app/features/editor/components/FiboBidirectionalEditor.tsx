'use client';

/**
 * FiboBidirectionalEditor - Combined UI + JSON editor with bidirectional binding
 *
 * This component brings together the schema-driven form and live JSON editor,
 * providing seamless synchronization between both views. Power users can edit
 * JSON directly while beginners use sliders - both see changes reflected instantly.
 */

import { memo, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  SplitSquareVertical,
  Code2,
  Sliders,
  LayoutGrid,
  Eye,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { IconButton, Button } from '@/components/ui';
import type { FIBOStructuredPrompt } from '@/lib/types';
import { useFiboBinding } from '../hooks/useFiboBinding';
import { FiboSchemaForm } from './FiboSchemaForm';
import { JsonEditorPanel } from './JsonEditorPanel';

export type ViewMode = 'split' | 'ui' | 'json';
export type ThemeVariant = 'dark' | 'light';

export interface FiboBidirectionalEditorProps {
  structuredPrompt: FIBOStructuredPrompt | null;
  onChange: (prompt: FIBOStructuredPrompt) => void;
  onApply?: () => void;
  disabled?: boolean;
  className?: string;
  /** Initial view mode */
  initialViewMode?: ViewMode;
  /** Show view mode toggle */
  showViewModeToggle?: boolean;
  /** Sections to display in UI mode */
  sections?: string[];
  /** Theme variant for styling */
  variant?: ThemeVariant;
}

// Theme-specific styles
const themeStyles = {
  dark: {
    container: '',
    header: 'border-white/10',
    headerText: 'text-white/60',
    toggleBg: 'bg-white/5',
    divider: 'divide-white/10',
    footer: 'border-white/10 bg-black/20',
    emptyIcon: 'text-white/20',
    emptyTitle: 'text-white/70',
    emptyText: 'text-white/50',
    errorText: 'text-red-400',
  },
  light: {
    container: 'bg-white',
    header: 'border-gray-200 bg-gray-50',
    headerText: 'text-gray-600',
    toggleBg: 'bg-gray-100',
    divider: 'divide-gray-200',
    footer: 'border-gray-200 bg-gray-50',
    emptyIcon: 'text-gray-300',
    emptyTitle: 'text-gray-700',
    emptyText: 'text-gray-500',
    errorText: 'text-red-600',
  },
};

function FiboBidirectionalEditorComponent({
  structuredPrompt,
  onChange,
  onApply,
  disabled = false,
  className,
  initialViewMode = 'split',
  showViewModeToggle = true,
  sections,
  variant = 'dark',
}: FiboBidirectionalEditorProps) {
  const [viewMode, setViewMode] = useState<ViewMode>(initialViewMode);
  const styles = themeStyles[variant];

  const {
    state,
    schema,
    getFieldValue,
    updateField,
    updateJson,
    formatJson,
    setPrompt,
    reset,
    isValid,
    jsonError,
    lastEditSource,
  } = useFiboBinding({
    initialPrompt: structuredPrompt,
    onChange,
  });

  // Handle prompt changes from the form
  const handleFormChange = useCallback(
    (prompt: FIBOStructuredPrompt) => {
      setPrompt(prompt);
    },
    [setPrompt]
  );

  // View mode icons
  const VIEW_MODE_OPTIONS = [
    { value: 'ui', icon: Sliders, label: 'UI Only' },
    { value: 'split', icon: SplitSquareVertical, label: 'Split View' },
    { value: 'json', icon: Code2, label: 'JSON Only' },
  ] as const;

  if (!structuredPrompt) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center p-8 text-center',
          styles.container,
          className
        )}
      >
        <Eye className={cn('w-12 h-12 mb-4', styles.emptyIcon)} />
        <h3 className={cn('text-lg font-medium mb-2', styles.emptyTitle)}>
          No FIBO Data Yet
        </h3>
        <p className={cn('text-sm max-w-xs', styles.emptyText)}>
          Upload an image and use "Analyze" to extract FIBO parameters, or
          start with defaults.
        </p>
        <Button
          variant="secondary"
          size="sm"
          className="mt-4"
          onClick={reset}
          data-testid="fibo-start-default-btn"
        >
          Start with Defaults
        </Button>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col h-full', styles.container, className)} data-testid="fibo-bidirectional-editor">
      {/* Header with view mode toggle */}
      {showViewModeToggle && (
        <div className={cn('flex items-center justify-between px-3 py-2 border-b', styles.header)}>
          <span className={cn('text-xs font-medium', styles.headerText)}>
            FIBO Parameters
          </span>

          <div className={cn('flex items-center gap-1 p-0.5 rounded-lg', styles.toggleBg)}>
            {VIEW_MODE_OPTIONS.map(({ value, icon: Icon, label }) => (
              <IconButton
                key={value}
                icon={<Icon className="w-3.5 h-3.5" />}
                size="xs"
                variant={viewMode === value ? 'primary' : 'ghost'}
                onClick={() => setViewMode(value)}
                title={label}
                data-testid={`fibo-view-mode-${value}-btn`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Content area */}
      <div className="flex-1 min-h-0 overflow-hidden">
        <AnimatePresence mode="wait">
          {viewMode === 'ui' && (
            <motion.div
              key="ui"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="h-full overflow-y-auto"
            >
              <FiboSchemaForm
                structuredPrompt={state.prompt}
                onChange={handleFormChange}
                disabled={disabled}
                sections={sections}
                variant={variant}
              />
            </motion.div>
          )}

          {viewMode === 'json' && (
            <motion.div
              key="json"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="h-full"
            >
              <JsonEditorPanel
                json={state.rawJson}
                onChange={updateJson}
                onFormat={formatJson}
                isValid={isValid}
                error={jsonError}
                lastEditSource={lastEditSource}
                disabled={disabled}
                className="h-full rounded-none border-0"
              />
            </motion.div>
          )}

          {viewMode === 'split' && (
            <motion.div
              key="split"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={cn('h-full grid grid-cols-2 divide-x', styles.divider)}
            >
              {/* UI Panel */}
              <div className="h-full overflow-y-auto">
                <FiboSchemaForm
                  structuredPrompt={state.prompt}
                  onChange={handleFormChange}
                  disabled={disabled}
                  sections={sections}
                  compact
                  variant={variant}
                />
              </div>

              {/* JSON Panel */}
              <div className="h-full overflow-hidden">
                <JsonEditorPanel
                  json={state.rawJson}
                  onChange={updateJson}
                  onFormat={formatJson}
                  isValid={isValid}
                  error={jsonError}
                  lastEditSource={lastEditSource}
                  disabled={disabled}
                  className="h-full rounded-none border-0"
                  variant={variant}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer with apply button */}
      {onApply && (
        <div className={cn('flex items-center justify-between px-3 py-2 border-t', styles.footer)}>
          <div className="flex items-center gap-2">
            {!isValid && (
              <span className={cn('text-xs', styles.errorText)}>
                Fix JSON errors before applying
              </span>
            )}
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={onApply}
            disabled={disabled || !isValid}
            data-testid="fibo-apply-btn"
          >
            Apply Changes
          </Button>
        </div>
      )}
    </div>
  );
}

export const FiboBidirectionalEditor = memo(FiboBidirectionalEditorComponent);
