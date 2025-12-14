'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Keyboard } from 'lucide-react';
import { KEYBOARD_SHORTCUTS } from '../hooks/useKeyboardShortcuts';

interface KeyboardShortcutsOverlayProps {
  /** Controlled open state (optional) */
  isOpen?: boolean;
  /** Callback when overlay is closed */
  onClose?: () => void;
}

// Tool shortcuts formatted for display
const TOOL_SHORTCUTS_DISPLAY = [
  { keys: ['Q'], action: 'Aperture Tool' },
  { keys: ['W'], action: 'Focus Tool' },
  { keys: ['C'], action: 'Contrast Tool' },
  { keys: ['E'], action: 'Erase Tool' },
  { keys: ['D'], action: 'Blend Tool' },
  { keys: ['X'], action: 'Expand Tool' },
  { keys: ['R'], action: 'Remove Background' },
  { keys: ['N'], action: 'Enhance Tool' },
  { keys: ['G'], action: 'Gen-Fill Tool' },
];

export function KeyboardShortcutsOverlay({
  isOpen: controlledOpen,
  onClose,
}: KeyboardShortcutsOverlayProps) {
  const [internalOpen, setInternalOpen] = useState(false);

  // Use controlled or internal state
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const handleClose = useCallback(() => {
    if (onClose) {
      onClose();
    } else {
      setInternalOpen(false);
    }
  }, [onClose]);

  // Handle keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger when typing in inputs
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      // Toggle on ? key (Shift + / on most keyboards)
      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        if (controlledOpen === undefined) {
          setInternalOpen((prev) => !prev);
        }
      }

      // Close on Escape
      if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, controlledOpen, handleClose]);

  // Detect Mac for key display
  const isMac = typeof navigator !== 'undefined' && navigator.platform.toUpperCase().indexOf('MAC') >= 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xl"
            data-testid="shortcuts-overlay-backdrop"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="fixed z-50 inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:max-w-2xl md:w-full max-h-[85vh] overflow-hidden rounded-2xl bg-gray-900/95 backdrop-blur-xl border border-white/10 shadow-2xl"
            data-testid="shortcuts-overlay-modal"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500">
                  <Keyboard className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white">Keyboard Shortcuts</h2>
                  <p className="text-sm text-white/50">Press ? to toggle this panel</p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="p-2 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                data-testid="shortcuts-overlay-close-btn"
                aria-label="Close keyboard shortcuts"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(85vh-80px)]">
              {/* General Shortcuts */}
              <div className="mb-6">
                <h3 className="text-sm font-medium text-white/70 uppercase tracking-wide mb-4">
                  General
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {KEYBOARD_SHORTCUTS.map((shortcut, index) => {
                    const keys = isMac && shortcut.mac ? shortcut.mac : shortcut.keys;
                    return (
                      <ShortcutRow
                        key={index}
                        keys={keys}
                        action={shortcut.action}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Tool Shortcuts */}
              <div>
                <h3 className="text-sm font-medium text-white/70 uppercase tracking-wide mb-4">
                  Tools
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {TOOL_SHORTCUTS_DISPLAY.map((shortcut, index) => (
                    <ShortcutRow
                      key={index}
                      keys={shortcut.keys}
                      action={shortcut.action}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3 border-t border-white/10 bg-white/5">
              <p className="text-xs text-white/40 text-center">
                Press <kbd className="inline-block bg-white/10 rounded-md px-1.5 py-0.5 mx-1 text-white/60 font-mono text-xs">Esc</kbd> to close
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

interface ShortcutRowProps {
  keys: string[];
  action: string;
}

function ShortcutRow({ keys, action }: ShortcutRowProps) {
  return (
    <div
      className="flex items-center justify-between gap-3 py-1"
      data-testid={`shortcut-row-${action.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <span className="text-sm text-white/80">{action}</span>
      <div className="flex items-center gap-1">
        {keys.map((key, index) => (
          <span key={index}>
            <kbd className="inline-block bg-white/10 rounded-md px-2 py-1 text-white/60 font-mono text-xs min-w-[24px] text-center">
              {key}
            </kbd>
            {index < keys.length - 1 && (
              <span className="text-white/30 mx-0.5">+</span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

export default KeyboardShortcutsOverlay;
