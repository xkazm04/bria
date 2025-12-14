'use client';

import { motion } from 'framer-motion';
import { X, RotateCcw, Maximize2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DropZone } from './DropZone';
import { IconButton } from '@/components/ui';
import type { CanvasState } from '@/lib/types';

export interface CanvasProps {
  id: 'A' | 'B';
  state: CanvasState;
  isActive: boolean;
  onClick: () => void;
  onImageDrop: (image: string) => void;
  onClear: () => void;
  onReset: () => void;
  variant?: 'dark' | 'light' | 'glass';
  className?: string;
}

export function Canvas({
  id,
  state,
  isActive,
  onClick,
  onImageDrop,
  onClear,
  onReset,
  variant = 'dark',
  className,
}: CanvasProps) {
  const variantStyles = {
    dark: {
      container: cn(
        'bg-zinc-900/50 border-2 rounded-2xl',
        isActive
          ? 'border-violet-500 ring-4 ring-violet-500/20'
          : 'border-white/10 hover:border-white/20'
      ),
      label: isActive
        ? 'bg-violet-500 text-white'
        : 'bg-zinc-800 text-white/70',
      image: 'bg-zinc-950',
    },
    light: {
      container: cn(
        'bg-white border-2 rounded-xl shadow-sm',
        isActive
          ? 'border-blue-500 ring-4 ring-blue-500/20'
          : 'border-gray-200 hover:border-gray-300'
      ),
      label: isActive
        ? 'bg-blue-500 text-white'
        : 'bg-gray-100 text-gray-600',
      image: 'bg-gray-100',
    },
    glass: {
      container: cn(
        'bg-white/10 backdrop-blur-xl border rounded-2xl',
        isActive
          ? 'border-cyan-400 ring-4 ring-cyan-400/20'
          : 'border-white/20 hover:border-white/30'
      ),
      label: isActive
        ? 'bg-cyan-500/80 text-white backdrop-blur-sm'
        : 'bg-white/20 text-white/70 backdrop-blur-sm',
      image: 'bg-black/20',
    },
  };

  const styles = variantStyles[variant];

  return (
    <motion.div
      className={cn(
        'relative flex-1 overflow-hidden transition-all duration-200',
        styles.container,
        className
      )}
      onClick={onClick}
      whileHover={{ scale: isActive ? 1 : 1.005 }}
      transition={{ duration: 0.15 }}
    >
      {/* Canvas Label */}
      <div
        className={cn(
          'absolute top-3 left-3 z-10',
          'px-2.5 py-1 rounded-lg',
          'text-xs font-semibold',
          'transition-all duration-200',
          styles.label
        )}
      >
        Canvas {id}
      </div>

      {/* Action Buttons */}
      {state.image && (
        <div className="absolute top-3 right-3 z-10 flex gap-1">
          <IconButton
            icon={<RotateCcw className="w-3.5 h-3.5" />}
            size="xs"
            variant="secondary"
            onClick={(e) => {
              e.stopPropagation();
              onReset();
            }}
            title="Reset to original"
          />
          <IconButton
            icon={<X className="w-3.5 h-3.5" />}
            size="xs"
            variant="danger"
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            title="Clear canvas"
          />
        </div>
      )}

      {/* Loading Overlay */}
      {state.isLoading && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-3 border-violet-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-white/80">Processing...</span>
          </div>
        </div>
      )}

      {/* Image Display or Drop Zone */}
      {state.image ? (
        <div className={cn('w-full h-full p-2', styles.image)}>
          <img
            src={state.image}
            alt={`Canvas ${id}`}
            className="w-full h-full object-contain rounded-xl"
          />
        </div>
      ) : (
        <DropZone
          onImageDrop={onImageDrop}
          variant={variant === 'light' ? 'minimal' : variant === 'glass' ? 'glass' : 'default'}
          className="absolute inset-2"
        />
      )}
    </motion.div>
  );
}
