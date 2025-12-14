'use client';

import { useState, useCallback, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  RotateCcw,
  Maximize2,
  Minimize2,
  Grid2x2,
  Square,
  Upload,
  Image as ImageIcon,
  Link as LinkIcon,
  ZoomIn,
  ZoomOut,
  Move,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { fileToDataUrl } from '@/lib/utils';
import type { CanvasState } from '@/lib/types';

export type CanvasLayout = 'single-a' | 'single-b' | 'dual' | 'stacked';

export interface ResponsiveCanvasProps {
  canvasA: CanvasState;
  canvasB: CanvasState;
  activeCanvas: 'A' | 'B';
  layout: CanvasLayout;
  onLayoutChange: (layout: CanvasLayout) => void;
  onActiveCanvasChange: (canvas: 'A' | 'B') => void;
  onImageDrop: (canvas: 'A' | 'B', image: string) => void;
  onClear: (canvas: 'A' | 'B') => void;
  onReset: (canvas: 'A' | 'B') => void;
  className?: string;
  showLayoutControls?: boolean;
  variant?: 'figma' | 'ai-native' | 'leonardo';
}

export function ResponsiveCanvas({
  canvasA,
  canvasB,
  activeCanvas,
  layout,
  onLayoutChange,
  onActiveCanvasChange,
  onImageDrop,
  onClear,
  onReset,
  className,
  showLayoutControls = true,
  variant = 'figma',
}: ResponsiveCanvasProps) {
  const [zoom, setZoom] = useState(100);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileDrop = useCallback(
    async (canvas: 'A' | 'B', e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      // Check for artifact drag data first
      const artifactData = e.dataTransfer.getData('application/x-artifact');
      if (artifactData) {
        try {
          const parsed = JSON.parse(artifactData);
          if (parsed.imageUrl) {
            onImageDrop(canvas, parsed.imageUrl);
            return;
          }
        } catch {
          // Fall through to other handling
        }
      }

      // Check for image URL from text/plain (fallback)
      const textData = e.dataTransfer.getData('text/plain');
      if (textData && (textData.startsWith('http') || textData.startsWith('data:image'))) {
        onImageDrop(canvas, textData);
        return;
      }

      // Handle file drop
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        const dataUrl = await fileToDataUrl(file);
        onImageDrop(canvas, dataUrl);
      }
    },
    [onImageDrop]
  );

  const handleFileSelect = useCallback(
    async (canvas: 'A' | 'B', e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && file.type.startsWith('image/')) {
        const dataUrl = await fileToDataUrl(file);
        onImageDrop(canvas, dataUrl);
      }
    },
    [onImageDrop]
  );

  const renderCanvas = (id: 'A' | 'B', state: CanvasState, isVisible: boolean) => {
    if (!isVisible) return null;

    const isActive = activeCanvas === id;

    return (
      <motion.div
        key={`canvas-${id}`}
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className={cn(
          'relative flex-1 min-w-[300px] min-h-[200px]',
          'rounded-xl overflow-hidden',
          'bg-white border-2 transition-all duration-200',
          isActive
            ? 'border-blue-500 shadow-lg shadow-blue-500/10'
            : 'border-gray-200 hover:border-gray-300',
          variant === 'figma' && 'shadow-sm',
          variant === 'leonardo' && isActive && 'ring-2 ring-blue-400/30',
        )}
        onClick={() => onActiveCanvasChange(id)}
        data-testid={`responsive-canvas-${id}`}
      >
        {/* Canvas Header */}
        <div className={cn(
          'absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-3 py-2',
          'bg-gradient-to-b from-white/95 to-white/0',
          variant === 'leonardo' && 'from-gray-50/95'
        )}>
          <div className="flex items-center gap-2">
            <span className={cn(
              'px-2 py-0.5 rounded text-xs font-medium',
              isActive
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-600'
            )}>
              {id}
            </span>
            {state.isLoading && (
              <div className="flex items-center gap-1.5 text-xs text-blue-600">
                <div className="w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                Processing
              </div>
            )}
          </div>

          {state.image && (
            <div className="flex items-center gap-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onReset(id);
                }}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                title="Reset"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onClear(id);
                }}
                className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                title="Clear"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Canvas Content */}
        {state.image ? (
          <div className="w-full h-full flex items-center justify-center p-8 bg-[#f5f5f5]">
            {/* Checkerboard pattern for transparency */}
            <div
              className="absolute inset-0 opacity-50"
              style={{
                backgroundImage: `
                  linear-gradient(45deg, #e0e0e0 25%, transparent 25%),
                  linear-gradient(-45deg, #e0e0e0 25%, transparent 25%),
                  linear-gradient(45deg, transparent 75%, #e0e0e0 75%),
                  linear-gradient(-45deg, transparent 75%, #e0e0e0 75%)
                `,
                backgroundSize: '20px 20px',
                backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
              }}
            />
            <img
              src={state.image}
              alt={`Canvas ${id}`}
              className="relative max-w-full max-h-full object-contain rounded-lg shadow-md"
              style={{ transform: `scale(${zoom / 100})` }}
              draggable={false}
            />
          </div>
        ) : (
          <DropArea
            canvasId={id}
            onFileDrop={(e) => handleFileDrop(id, e)}
            onFileSelect={(e) => handleFileSelect(id, e)}
            isDragging={isDragging}
            setIsDragging={setIsDragging}
            variant={variant}
          />
        )}
      </motion.div>
    );
  };

  const showCanvasA = layout === 'single-a' || layout === 'dual' || layout === 'stacked';
  const showCanvasB = layout === 'single-b' || layout === 'dual' || layout === 'stacked';

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* Layout Controls */}
      {showLayoutControls && (
        <div className={cn(
          'flex items-center justify-between px-4 py-2 border-b',
          variant === 'figma' && 'bg-gray-50 border-gray-200',
          variant === 'ai-native' && 'bg-white border-gray-100',
          variant === 'leonardo' && 'bg-gray-100 border-gray-200',
        )}>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-white border border-gray-200">
            <button
              onClick={() => onLayoutChange('single-a')}
              className={cn(
                'p-1.5 rounded transition-colors',
                layout === 'single-a'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-500 hover:bg-gray-100'
              )}
              title="Canvas A only"
            >
              <Square className="w-4 h-4" />
            </button>
            <button
              onClick={() => onLayoutChange('dual')}
              className={cn(
                'p-1.5 rounded transition-colors',
                layout === 'dual'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-500 hover:bg-gray-100'
              )}
              title="Dual canvas"
            >
              <Grid2x2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onLayoutChange('single-b')}
              className={cn(
                'p-1.5 rounded transition-colors',
                layout === 'single-b'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-500 hover:bg-gray-100'
              )}
              title="Canvas B only"
            >
              <Square className="w-4 h-4" />
            </button>
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setZoom(Math.max(25, zoom - 25))}
              className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs text-gray-500 w-12 text-center font-mono">
              {zoom}%
            </span>
            <button
              onClick={() => setZoom(Math.min(200, zoom + 25))}
              className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Canvas Area */}
      <div className={cn(
        'flex-1 p-4 overflow-auto',
        variant === 'figma' && 'bg-gray-100',
        variant === 'ai-native' && 'bg-gradient-to-br from-gray-50 to-blue-50/30',
        variant === 'leonardo' && 'bg-[#1a1a2e] bg-opacity-5',
      )}>
        <div className={cn(
          'h-full flex gap-4',
          layout === 'stacked' && 'flex-col',
          (layout === 'dual' || layout === 'stacked') && 'flex-wrap'
        )}>
          <AnimatePresence mode="popLayout">
            {renderCanvas('A', canvasA, showCanvasA)}
            {renderCanvas('B', canvasB, showCanvasB)}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

// Drop Area Component
interface DropAreaProps {
  canvasId: 'A' | 'B';
  onFileDrop: (e: React.DragEvent) => void;
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isDragging: boolean;
  setIsDragging: (dragging: boolean) => void;
  variant: 'figma' | 'ai-native' | 'leonardo';
}

function DropArea({
  canvasId,
  onFileDrop,
  onFileSelect,
  isDragging,
  setIsDragging,
  variant,
}: DropAreaProps) {
  const [showUrlInput, setShowUrlInput] = useState(false);

  return (
    <div
      className={cn(
        'w-full h-full flex flex-col items-center justify-center',
        'transition-colors duration-200',
        isDragging
          ? 'bg-blue-50 border-blue-300'
          : variant === 'figma' ? 'bg-gray-50' : 'bg-white',
      )}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={onFileDrop}
      data-testid={`canvas-drop-area-${canvasId}`}
    >
      <input
        type="file"
        accept="image/*"
        onChange={onFileSelect}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />

      <motion.div
        className="flex flex-col items-center gap-3 pointer-events-none"
        animate={{ scale: isDragging ? 1.05 : 1 }}
      >
        <div className={cn(
          'p-4 rounded-2xl',
          isDragging ? 'bg-blue-100' : 'bg-gray-100',
        )}>
          {isDragging ? (
            <Upload className="w-8 h-8 text-blue-500" />
          ) : (
            <ImageIcon className="w-8 h-8 text-gray-400" />
          )}
        </div>

        <div className="text-center">
          <p className={cn(
            'text-sm font-medium',
            isDragging ? 'text-blue-600' : 'text-gray-600'
          )}>
            {isDragging ? 'Drop image here' : 'Drag & drop an image'}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            or click to browse
          </p>
        </div>
      </motion.div>
    </div>
  );
}
