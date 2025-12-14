'use client';

import {
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GripVertical,
  Play,
  Pause,
  RotateCcw,
  Lock,
  Unlock,
  SplitSquareVertical,
  Layers,
  Eye,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  type CompareState,
  type CompareViewMode,
  type CompareModeConfig,
  createCompareState,
  updateSplitPosition,
  toggleAutoPan,
  calculateAutoPanPosition,
  setCompareMode,
  setOverlayOpacity,
  toggleCompareLock,
  resetCompareState,
} from '../lib/canvasTransfer';

interface BeforeAfterSplitViewProps {
  /** Original/before image URL */
  beforeImage: string;
  /** Processed/after image URL */
  afterImage: string;
  /** Label for before image */
  beforeLabel?: string;
  /** Label for after image */
  afterLabel?: string;
  /** Initial compare configuration */
  config?: CompareModeConfig;
  /** Callback when split position changes */
  onPositionChange?: (position: number) => void;
  /** Callback when auto-pan toggles */
  onAutoPanToggle?: (isActive: boolean) => void;
  /** Whether to show controls */
  showControls?: boolean;
  /** Whether to show keyboard hint */
  showKeyboardHint?: boolean;
  /** Custom class name */
  className?: string;
  /** Height of the component */
  height?: string | number;
}

export function BeforeAfterSplitView({
  beforeImage,
  afterImage,
  beforeLabel = 'Original',
  afterLabel = 'Processed',
  config = {},
  onPositionChange,
  onAutoPanToggle,
  showControls = true,
  showKeyboardHint = true,
  className = '',
  height = '100%',
}: BeforeAfterSplitViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);

  const [state, setState] = useState<CompareState>(() => createCompareState(config));
  const [isDragging, setIsDragging] = useState(false);
  const [isHovering, setIsHovering] = useState(false);

  // Merge config with defaults
  const mergedConfig = useMemo<Required<CompareModeConfig>>(() => ({
    initialPosition: config.initialPosition ?? 50,
    autoPanSpeed: config.autoPanSpeed ?? 0.5,
    animationDuration: config.animationDuration ?? 300,
    minPosition: config.minPosition ?? 5,
    maxPosition: config.maxPosition ?? 95,
  }), [config]);

  // Handle position updates
  const handlePositionUpdate = useCallback((position: number) => {
    setState((prev) => updateSplitPosition(prev, position, mergedConfig));
    onPositionChange?.(position);
  }, [mergedConfig, onPositionChange]);

  // Handle mouse/touch move for dragging
  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current || state.isLocked) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = (x / rect.width) * 100;
    handlePositionUpdate(percentage);
  }, [handlePositionUpdate, state.isLocked]);

  // Mouse event handlers
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (state.isLocked) return;
    e.preventDefault();
    setIsDragging(true);
    // Stop auto-pan when user starts dragging
    if (state.isAutoPanning) {
      setState((prev) => toggleAutoPan(prev));
    }
  }, [state.isLocked, state.isAutoPanning]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  }, [isDragging, handleMove]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Touch event handlers
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (state.isLocked) return;
    setIsDragging(true);
    if (state.isAutoPanning) {
      setState((prev) => toggleAutoPan(prev));
    }
  }, [state.isLocked, state.isAutoPanning]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!isDragging || !e.touches[0]) return;
    handleMove(e.touches[0].clientX);
  }, [isDragging, handleMove]);

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Click on container to set position
  const handleContainerClick = useCallback((e: React.MouseEvent) => {
    if (state.isLocked || isDragging) return;
    const target = e.target as HTMLElement;
    // Don't update position if clicking on controls or handle
    if (target.closest('[data-control]') || target.closest('[data-handle]')) return;
    handleMove(e.clientX);
  }, [handleMove, state.isLocked, isDragging]);

  // Toggle auto-pan
  const handleToggleAutoPan = useCallback(() => {
    setState((prev) => {
      const newState = toggleAutoPan(prev);
      onAutoPanToggle?.(newState.isAutoPanning);
      return newState;
    });
  }, [onAutoPanToggle]);

  // Toggle lock
  const handleToggleLock = useCallback(() => {
    setState((prev) => toggleCompareLock(prev));
  }, []);

  // Reset to initial position
  const handleReset = useCallback(() => {
    setState(resetCompareState(config));
    onPositionChange?.(mergedConfig.initialPosition);
  }, [config, mergedConfig.initialPosition, onPositionChange]);

  // Change view mode
  const handleModeChange = useCallback((mode: CompareViewMode) => {
    setState((prev) => setCompareMode(prev, mode));
  }, []);

  // Handle overlay opacity change
  const handleOverlayOpacityChange = useCallback((opacity: number) => {
    setState((prev) => setOverlayOpacity(prev, opacity));
  }, []);

  // Auto-pan animation loop
  useEffect(() => {
    if (!state.isAutoPanning) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      return;
    }

    const animate = () => {
      setState((prev) => {
        if (!prev.isAutoPanning) return prev;
        const { position, direction } = calculateAutoPanPosition(prev, mergedConfig);
        return {
          ...prev,
          splitPosition: position,
          panDirection: direction,
        };
      });
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [state.isAutoPanning, mergedConfig]);

  // Global mouse/touch event listeners for dragging
  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove, { passive: false });
      window.addEventListener('touchend', handleTouchEnd);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

  // Keyboard shortcut for Space to toggle auto-pan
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

      if (e.code === 'Space' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        handleToggleAutoPan();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleToggleAutoPan]);

  // Cleanup animation on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  if (!beforeImage || !afterImage) {
    return (
      <div
        className={cn(
          'flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg',
          className
        )}
        style={{ height }}
        data-testid="before-after-split-view-empty"
      >
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Two images required for comparison
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative overflow-hidden select-none rounded-lg bg-gray-900',
        className
      )}
      style={{
        height,
        cursor: state.isLocked
          ? 'not-allowed'
          : isDragging
          ? 'ew-resize'
          : 'default',
      }}
      onClick={handleContainerClick}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      data-testid="before-after-split-view"
    >
      {/* Split View Mode */}
      {state.mode === 'split' && (
        <>
          {/* After Image (Background - Full) */}
          <img
            src={afterImage}
            alt={afterLabel}
            className="absolute inset-0 w-full h-full object-contain"
            draggable={false}
            data-testid="split-view-after-image"
          />

          {/* Before Image (Clipped) */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ width: `${state.splitPosition}%` }}
          >
            <img
              src={beforeImage}
              alt={beforeLabel}
              className="absolute inset-0 h-full object-contain"
              style={{
                width: containerRef.current?.offsetWidth || '100%',
                maxWidth: 'none',
              }}
              draggable={false}
              data-testid="split-view-before-image"
            />
          </div>

          {/* Divider Line */}
          <motion.div
            className="absolute top-0 bottom-0 w-0.5 bg-white/80"
            style={{
              left: `${state.splitPosition}%`,
              transform: 'translateX(-50%)',
            }}
            animate={{
              boxShadow: isDragging || state.isAutoPanning
                ? '0 0 20px rgba(255,255,255,0.6)'
                : '0 0 10px rgba(0,0,0,0.4)',
            }}
            data-testid="split-view-divider"
          >
            {/* Draggable Handle */}
            <div
              data-handle
              className={cn(
                'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
                'w-10 h-10 bg-white rounded-full shadow-xl',
                'flex items-center justify-center',
                state.isLocked
                  ? 'cursor-not-allowed opacity-50'
                  : 'cursor-ew-resize hover:scale-110',
                'transition-transform duration-150'
              )}
              onMouseDown={handleMouseDown}
              onTouchStart={handleTouchStart}
              data-testid="split-view-handle"
            >
              <GripVertical
                className={cn(
                  'w-5 h-5',
                  state.isAutoPanning ? 'text-blue-500' : 'text-gray-500'
                )}
              />
            </div>

            {/* Auto-pan indicator */}
            <AnimatePresence>
              {state.isAutoPanning && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full border-2 border-blue-400 pointer-events-none animate-pulse"
                  data-testid="auto-pan-indicator"
                />
              )}
            </AnimatePresence>
          </motion.div>
        </>
      )}

      {/* Overlay Mode */}
      {state.mode === 'overlay' && (
        <>
          <img
            src={beforeImage}
            alt={beforeLabel}
            className="absolute inset-0 w-full h-full object-contain"
            draggable={false}
          />
          <img
            src={afterImage}
            alt={afterLabel}
            className="absolute inset-0 w-full h-full object-contain"
            style={{ opacity: state.overlayOpacity }}
            draggable={false}
          />
          {/* Overlay opacity slider */}
          <div
            className="absolute bottom-16 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/60 rounded-full"
            data-control
          >
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={state.overlayOpacity}
              onChange={(e) => handleOverlayOpacityChange(parseFloat(e.target.value))}
              className="w-32 accent-blue-500"
              data-testid="overlay-opacity-slider"
            />
          </div>
        </>
      )}

      {/* Side by Side Mode */}
      {state.mode === 'side-by-side' && (
        <div className="absolute inset-0 flex">
          <div className="flex-1 relative border-r border-white/20">
            <img
              src={beforeImage}
              alt={beforeLabel}
              className="absolute inset-0 w-full h-full object-contain"
              draggable={false}
            />
            <div className="absolute top-3 left-3 px-2 py-1 bg-black/50 rounded text-xs text-white font-medium">
              {beforeLabel}
            </div>
          </div>
          <div className="flex-1 relative">
            <img
              src={afterImage}
              alt={afterLabel}
              className="absolute inset-0 w-full h-full object-contain"
              draggable={false}
            />
            <div className="absolute top-3 right-3 px-2 py-1 bg-black/50 rounded text-xs text-white font-medium">
              {afterLabel}
            </div>
          </div>
        </div>
      )}

      {/* Labels (Split Mode Only) */}
      {state.mode === 'split' && (
        <>
          <div className="absolute top-3 left-3 px-2 py-1 bg-black/50 rounded text-xs text-white font-medium pointer-events-none">
            {beforeLabel}
          </div>
          <div className="absolute top-3 right-3 px-2 py-1 bg-black/50 rounded text-xs text-white font-medium pointer-events-none">
            {afterLabel}
          </div>
        </>
      )}

      {/* Keyboard Hint */}
      <AnimatePresence>
        {showKeyboardHint && isHovering && !state.isAutoPanning && state.mode === 'split' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-16 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-black/70 rounded-full text-xs text-white/80 pointer-events-none"
            data-testid="keyboard-hint"
          >
            Press <kbd className="px-1.5 py-0.5 bg-white/20 rounded mx-1">Space</kbd> to auto-pan
          </motion.div>
        )}
      </AnimatePresence>

      {/* Auto-pan Active Indicator */}
      <AnimatePresence>
        {state.isAutoPanning && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-16 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-blue-500/80 rounded-full text-xs text-white font-medium pointer-events-none flex items-center gap-2"
            data-testid="auto-pan-status"
          >
            <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
            Auto-pan active
            <kbd className="px-1.5 py-0.5 bg-white/20 rounded">Space</kbd>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls */}
      <AnimatePresence>
        {showControls && (isHovering || isDragging || state.isAutoPanning) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2 py-1.5 bg-black/70 backdrop-blur-sm rounded-full"
            data-control
            data-testid="split-view-controls"
          >
            {/* View Mode Buttons */}
            <button
              onClick={() => handleModeChange('split')}
              className={cn(
                'p-2 rounded-full transition-colors',
                state.mode === 'split'
                  ? 'bg-white/20 text-white'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              )}
              title="Split View"
              data-testid="mode-split-btn"
            >
              <SplitSquareVertical className="w-4 h-4" />
            </button>

            <button
              onClick={() => handleModeChange('side-by-side')}
              className={cn(
                'p-2 rounded-full transition-colors',
                state.mode === 'side-by-side'
                  ? 'bg-white/20 text-white'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              )}
              title="Side by Side"
              data-testid="mode-side-by-side-btn"
            >
              <Layers className="w-4 h-4" />
            </button>

            <button
              onClick={() => handleModeChange('overlay')}
              className={cn(
                'p-2 rounded-full transition-colors',
                state.mode === 'overlay'
                  ? 'bg-white/20 text-white'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              )}
              title="Overlay"
              data-testid="mode-overlay-btn"
            >
              <Eye className="w-4 h-4" />
            </button>

            <div className="w-px h-5 bg-white/20 mx-1" />

            {/* Auto-pan Toggle (Split mode only) */}
            {state.mode === 'split' && (
              <button
                onClick={handleToggleAutoPan}
                className={cn(
                  'p-2 rounded-full transition-colors',
                  state.isAutoPanning
                    ? 'bg-blue-500 text-white'
                    : 'text-white/60 hover:text-white hover:bg-white/10'
                )}
                title={state.isAutoPanning ? 'Stop Auto-pan (Space)' : 'Start Auto-pan (Space)'}
                data-testid="auto-pan-toggle-btn"
              >
                {state.isAutoPanning ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
              </button>
            )}

            {/* Lock Toggle */}
            <button
              onClick={handleToggleLock}
              className={cn(
                'p-2 rounded-full transition-colors',
                state.isLocked
                  ? 'bg-amber-500 text-white'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              )}
              title={state.isLocked ? 'Unlock Comparison' : 'Lock Comparison'}
              data-testid="lock-toggle-btn"
            >
              {state.isLocked ? (
                <Lock className="w-4 h-4" />
              ) : (
                <Unlock className="w-4 h-4" />
              )}
            </button>

            {/* Reset */}
            <button
              onClick={handleReset}
              className="p-2 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors"
              title="Reset to Center"
              data-testid="reset-btn"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Position Indicator */}
      {state.mode === 'split' && (isDragging || state.isAutoPanning) && (
        <div
          className="absolute top-3 left-1/2 -translate-x-1/2 px-2 py-1 bg-black/70 rounded text-xs text-white font-mono pointer-events-none"
          data-testid="position-indicator"
        >
          {Math.round(state.splitPosition)}%
        </div>
      )}

      {/* Locked Overlay */}
      {state.isLocked && (
        <div className="absolute inset-0 bg-black/10 pointer-events-none" />
      )}
    </div>
  );
}

export default BeforeAfterSplitView;
