'use client';

import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GripVertical, Info, Download, Copy, GitBranch } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Artifact } from '@/lib/artifact';
import { getOperationLabel, getOperationCategory } from '@/lib/artifact';

interface ComparisonSliderProps {
  /** Before image URL (legacy mode) */
  beforeImage?: string;
  /** After image URL (legacy mode) */
  afterImage?: string;
  /** Before artifact (artifact mode) */
  beforeArtifact?: Artifact;
  /** After artifact (artifact mode) */
  afterArtifact?: Artifact;
  beforeLabel?: string;
  afterLabel?: string;
  initialPosition?: number;
  /** Show artifact info badges */
  showArtifactInfo?: boolean;
  /** Callback when an artifact action is triggered */
  onArtifactAction?: (action: 'download' | 'copy', artifact: Artifact) => void;
  className?: string;
}

const formatTimestamp = (timestamp: number): string => {
  return new Date(timestamp).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export function ComparisonSlider({
  beforeImage,
  afterImage,
  beforeArtifact,
  afterArtifact,
  beforeLabel,
  afterLabel,
  initialPosition = 50,
  showArtifactInfo = true,
  onArtifactAction,
  className = '',
}: ComparisonSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [sliderPosition, setSliderPosition] = useState(initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const [showBeforeInfo, setShowBeforeInfo] = useState(false);
  const [showAfterInfo, setShowAfterInfo] = useState(false);

  // Determine images from artifacts or direct URLs
  const before = useMemo(() => {
    if (beforeArtifact) {
      return {
        url: beforeArtifact.imageUrl,
        label: beforeLabel || beforeArtifact.label || beforeArtifact.source.operationLabel,
        artifact: beforeArtifact,
      };
    }
    return {
      url: beforeImage || '',
      label: beforeLabel || 'Before',
      artifact: undefined,
    };
  }, [beforeArtifact, beforeImage, beforeLabel]);

  const after = useMemo(() => {
    if (afterArtifact) {
      return {
        url: afterArtifact.imageUrl,
        label: afterLabel || afterArtifact.label || afterArtifact.source.operationLabel,
        artifact: afterArtifact,
      };
    }
    return {
      url: afterImage || '',
      label: afterLabel || 'After',
      artifact: undefined,
    };
  }, [afterArtifact, afterImage, afterLabel]);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.min(Math.max((x / rect.width) * 100, 0), 100);
    setSliderPosition(percentage);
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  }, [isDragging, handleMove]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleTouchStart = useCallback(() => {
    setIsDragging(true);
  }, []);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!isDragging || !e.touches[0]) return;
    handleMove(e.touches[0].clientX);
  }, [isDragging, handleMove]);

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleTouchEnd);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

  if (!before.url || !after.url) {
    return (
      <div className={cn('flex items-center justify-center bg-gray-100 rounded-lg', className)}>
        <p className="text-sm text-gray-500">Two images required for comparison</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn('relative overflow-hidden select-none', className)}
      style={{ cursor: isDragging ? 'ew-resize' : 'default' }}
      data-testid="comparison-slider"
    >
      {/* After Image (Background) */}
      <img
        src={after.url}
        alt={after.label}
        className="w-full h-full object-contain"
        draggable={false}
      />

      {/* Before Image (Clipped) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ width: `${sliderPosition}%` }}
      >
        <img
          src={before.url}
          alt={before.label}
          className="w-full h-full object-contain"
          style={{
            width: containerRef.current?.offsetWidth || '100%',
            maxWidth: 'none',
          }}
          draggable={false}
        />
      </div>

      {/* Slider Line */}
      <motion.div
        className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg"
        style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
        animate={{ boxShadow: isDragging ? '0 0 20px rgba(255,255,255,0.5)' : '0 0 10px rgba(0,0,0,0.3)' }}
        data-testid="comparison-slider-handle"
      >
        {/* Handle */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center cursor-ew-resize"
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
          data-testid="comparison-slider-grip"
        >
          <GripVertical className="w-5 h-5 text-gray-400" />
        </div>
      </motion.div>

      {/* Before Label & Info */}
      <div className="absolute top-3 left-3 flex items-center gap-2">
        <div className="px-2 py-1 bg-black/50 rounded text-xs text-white font-medium">
          {before.label}
        </div>
        {showArtifactInfo && before.artifact && (
          <button
            onClick={() => setShowBeforeInfo(!showBeforeInfo)}
            className={cn(
              'p-1 rounded transition-colors',
              showBeforeInfo ? 'bg-white/30' : 'bg-black/30 hover:bg-black/50'
            )}
            title="Show artifact info"
            data-testid="comparison-before-info-btn"
          >
            <Info className="w-3.5 h-3.5 text-white" />
          </button>
        )}
      </div>

      {/* After Label & Info */}
      <div className="absolute top-3 right-3 flex items-center gap-2">
        {showArtifactInfo && after.artifact && (
          <button
            onClick={() => setShowAfterInfo(!showAfterInfo)}
            className={cn(
              'p-1 rounded transition-colors',
              showAfterInfo ? 'bg-white/30' : 'bg-black/30 hover:bg-black/50'
            )}
            title="Show artifact info"
            data-testid="comparison-after-info-btn"
          >
            <Info className="w-3.5 h-3.5 text-white" />
          </button>
        )}
        <div className="px-2 py-1 bg-black/50 rounded text-xs text-white font-medium">
          {after.label}
        </div>
      </div>

      {/* Before Artifact Info Panel */}
      <AnimatePresence>
        {showBeforeInfo && before.artifact && (
          <ArtifactInfoPanel
            artifact={before.artifact}
            position="left"
            onClose={() => setShowBeforeInfo(false)}
            onAction={onArtifactAction}
          />
        )}
      </AnimatePresence>

      {/* After Artifact Info Panel */}
      <AnimatePresence>
        {showAfterInfo && after.artifact && (
          <ArtifactInfoPanel
            artifact={after.artifact}
            position="right"
            onClose={() => setShowAfterInfo(false)}
            onAction={onArtifactAction}
          />
        )}
      </AnimatePresence>

      {/* Provenance connection indicator */}
      {before.artifact && after.artifact && after.artifact.source.sourceArtifactId === before.artifact.id && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-black/60 rounded-full text-xs text-white flex items-center gap-2">
          <GitBranch className="w-3.5 h-3.5" />
          <span>Derived from source</span>
        </div>
      )}
    </div>
  );
}

interface ArtifactInfoPanelProps {
  artifact: Artifact;
  position: 'left' | 'right';
  onClose: () => void;
  onAction?: (action: 'download' | 'copy', artifact: Artifact) => void;
}

function ArtifactInfoPanel({ artifact, position, onClose, onAction }: ArtifactInfoPanelProps) {
  const category = getOperationCategory(artifact.source.operation);

  const categoryColors: Record<string, string> = {
    FIBO: 'bg-purple-500',
    'Bria Edit': 'bg-blue-500',
    'AI Magic': 'bg-pink-500',
    Basic: 'bg-gray-400',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className={cn(
        'absolute top-12 w-56 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden z-10',
        position === 'left' ? 'left-3' : 'right-3'
      )}
      data-testid={`comparison-info-panel-${position}`}
    >
      <div className="p-3 space-y-2">
        {/* Operation */}
        <div className="flex items-center gap-2">
          <span className={cn('w-2 h-2 rounded-full', categoryColors[category] || 'bg-gray-400')} />
          <span className="text-sm font-medium text-gray-900">{artifact.source.operationLabel}</span>
        </div>

        {/* Description */}
        {artifact.description && (
          <p className="text-xs text-gray-600 line-clamp-2">{artifact.description}</p>
        )}

        {/* Timestamp */}
        <p className="text-[10px] text-gray-400">{formatTimestamp(artifact.createdAt)}</p>

        {/* Dimensions */}
        {artifact.width && artifact.height && (
          <p className="text-[10px] text-gray-400">
            {artifact.width} × {artifact.height}
          </p>
        )}

        {/* Source */}
        {artifact.source.sourceArtifactId && (
          <div className="flex items-center gap-1 text-[10px] text-gray-500">
            <GitBranch className="w-3 h-3" />
            <span>Derived artifact</span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex border-t border-gray-100">
        <button
          onClick={() => onAction?.('download', artifact)}
          className="flex-1 py-2 text-xs text-gray-600 hover:bg-gray-50 flex items-center justify-center gap-1"
          data-testid={`comparison-download-${position}-btn`}
        >
          <Download className="w-3.5 h-3.5" />
          Download
        </button>
        <button
          onClick={() => onAction?.('copy', artifact)}
          className="flex-1 py-2 text-xs text-gray-600 hover:bg-gray-50 flex items-center justify-center gap-1 border-l border-gray-100"
          data-testid={`comparison-copy-${position}-btn`}
        >
          <Copy className="w-3.5 h-3.5" />
          To Canvas
        </button>
      </div>
    </motion.div>
  );
}
