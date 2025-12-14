'use client';

import { useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Copy,
  Clipboard,
  Sparkles,
  RefreshCw,
  Trash2,
  RotateCcw,
  Wand2,
  Download,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  destructive?: boolean;
  dividerBefore?: boolean;
}

interface CanvasContextMenuProps {
  x: number;
  y: number;
  isOpen: boolean;
  onClose: () => void;
  onInspire: () => void;
  onRefine: () => void;
  onCopy: () => void;
  onPaste: () => void;
  onClear: () => void;
  onReset: () => void;
  onDownload: () => void;
  hasImage: boolean;
  hasStructuredPrompt: boolean;
  hasClipboard: boolean;
}

export function CanvasContextMenu({
  x,
  y,
  isOpen,
  onClose,
  onInspire,
  onRefine,
  onCopy,
  onPaste,
  onClear,
  onReset,
  onDownload,
  hasImage,
  hasStructuredPrompt,
  hasClipboard,
}: CanvasContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on click outside
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  // Adjust position to stay within viewport
  const getAdjustedPosition = useCallback(() => {
    if (!menuRef.current) return { x, y };

    const menuRect = menuRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let adjustedX = x;
    let adjustedY = y;

    // Adjust horizontal position
    if (x + menuRect.width > viewportWidth - 16) {
      adjustedX = viewportWidth - menuRect.width - 16;
    }

    // Adjust vertical position
    if (y + menuRect.height > viewportHeight - 16) {
      adjustedY = viewportHeight - menuRect.height - 16;
    }

    return { x: adjustedX, y: adjustedY };
  }, [x, y]);

  const menuItems: MenuItem[] = [
    {
      id: 'copy',
      label: 'Copy',
      icon: <Copy className="w-4 h-4" />,
      onClick: () => { onCopy(); onClose(); },
      disabled: !hasImage,
    },
    {
      id: 'paste',
      label: 'Paste',
      icon: <Clipboard className="w-4 h-4" />,
      onClick: () => { onPaste(); onClose(); },
      disabled: !hasClipboard,
    },
    {
      id: 'download',
      label: 'Download',
      icon: <Download className="w-4 h-4" />,
      onClick: () => { onDownload(); onClose(); },
      disabled: !hasImage,
    },
    {
      id: 'inspire',
      label: 'Inspire',
      icon: <Sparkles className="w-4 h-4" />,
      onClick: () => { onInspire(); onClose(); },
      disabled: !hasImage,
      dividerBefore: true,
    },
    {
      id: 'refine',
      label: 'Refine with FIBO',
      icon: <Wand2 className="w-4 h-4" />,
      onClick: () => { onRefine(); onClose(); },
      disabled: !hasImage || !hasStructuredPrompt,
    },
    {
      id: 'reset',
      label: 'Reset to Original',
      icon: <RotateCcw className="w-4 h-4" />,
      onClick: () => { onReset(); onClose(); },
      disabled: !hasImage,
      dividerBefore: true,
    },
    {
      id: 'clear',
      label: 'Clear Canvas',
      icon: <Trash2 className="w-4 h-4" />,
      onClick: () => { onClear(); onClose(); },
      disabled: !hasImage,
      destructive: true,
    },
  ];

  const position = getAdjustedPosition();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={onClose}
          />

          {/* Menu */}
          <motion.div
            ref={menuRef}
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.15 }}
            style={{ left: position.x, top: position.y }}
            className="fixed z-50 min-w-[180px] bg-white rounded-lg shadow-xl border border-gray-200 py-1 overflow-hidden"
          >
            {menuItems.map((item) => (
              <div key={item.id}>
                {item.dividerBefore && (
                  <div className="h-px bg-gray-100 my-1" />
                )}
                <button
                  onClick={item.onClick}
                  disabled={item.disabled}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors',
                    item.disabled
                      ? 'text-gray-300 cursor-not-allowed'
                      : item.destructive
                        ? 'text-red-600 hover:bg-red-50'
                        : 'text-gray-700 hover:bg-gray-50'
                  )}
                >
                  <span className={cn(
                    item.disabled ? 'text-gray-300' : item.destructive ? 'text-red-500' : 'text-gray-500'
                  )}>
                    {item.icon}
                  </span>
                  <span className="font-medium">{item.label}</span>
                  {item.id === 'inspire' && (
                    <span className="ml-auto text-xs text-blue-500 font-medium">✨ New</span>
                  )}
                </button>
              </div>
            ))}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default CanvasContextMenu;







