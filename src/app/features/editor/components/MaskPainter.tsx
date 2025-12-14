'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brush, Eraser, RotateCcw, Check, X, Wand2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Slider } from '@/components/ui/Slider';
import { SmartMaskDetector } from './SmartMaskDetector';

interface MaskPainterProps {
  imageUrl: string;
  width: number;
  height: number;
  onMaskComplete: (maskDataUrl: string) => void;
  onCancel: () => void;
  initialBrushSize?: number;
  enableSmartMask?: boolean;
}

type DrawMode = 'paint' | 'erase';
type MaskMode = 'manual' | 'smart';

export function MaskPainter({
  imageUrl,
  width,
  height,
  onMaskComplete,
  onCancel,
  initialBrushSize = 30,
  enableSmartMask = true,
}: MaskPainterProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushSize, setBrushSize] = useState(initialBrushSize);
  const [drawMode, setDrawMode] = useState<DrawMode>('paint');
  const [lastPos, setLastPos] = useState<{ x: number; y: number } | null>(null);
  const [maskMode, setMaskMode] = useState<MaskMode>('manual');

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas with transparent background
    ctx.clearRect(0, 0, width, height);
  }, [width, height]);

  const getCanvasCoords = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }, []);

  const draw = useCallback((x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = drawMode === 'paint' ? 'source-over' : 'destination-out';
    ctx.fillStyle = 'rgba(255, 255, 255, 1)';
    ctx.beginPath();
    ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
    ctx.fill();

    // Draw line from last position for smooth strokes
    if (lastPos) {
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(255, 255, 255, 1)';
      ctx.beginPath();
      ctx.moveTo(lastPos.x, lastPos.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    }

    setLastPos({ x, y });
  }, [brushSize, drawMode, lastPos]);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const coords = getCanvasCoords(e);
    setLastPos(coords);
    draw(coords.x, coords.y);
  }, [getCanvasCoords, draw]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const coords = getCanvasCoords(e);
    draw(coords.x, coords.y);
  }, [isDrawing, getCanvasCoords, draw]);

  const handleMouseUp = useCallback(() => {
    setIsDrawing(false);
    setLastPos(null);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsDrawing(false);
    setLastPos(null);
  }, []);

  const clearMask = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
  }, [width, height]);

  const handleComplete = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Export mask as data URL
    const maskDataUrl = canvas.toDataURL('image/png');
    onMaskComplete(maskDataUrl);
  }, [onMaskComplete]);

  // Handle smart mask completion - merge into manual canvas
  const handleSmartMaskComplete = useCallback((smartMaskDataUrl: string) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      // If no canvas, just pass through
      onMaskComplete(smartMaskDataUrl);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      onMaskComplete(smartMaskDataUrl);
      return;
    }

    // Load smart mask and draw it onto the canvas
    const img = new Image();
    img.onload = () => {
      // Use lighter blend to combine smart mask with any existing manual painting
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(img, 0, 0, width, height);
      ctx.globalCompositeOperation = 'source-over';

      // Switch back to manual mode with the combined mask
      setMaskMode('manual');
    };
    img.src = smartMaskDataUrl;
  }, [width, height, onMaskComplete]);

  // If in smart mask mode, render SmartMaskDetector
  if (maskMode === 'smart') {
    return (
      <SmartMaskDetector
        imageUrl={imageUrl}
        width={width}
        height={height}
        onMaskSelected={handleSmartMaskComplete}
        onCancel={() => setMaskMode('manual')}
        allowMultipleSelection={true}
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 flex flex-col bg-black/80"
      data-testid="mask-painter"
    >
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-900/90 border-b border-gray-700">
        <div className="flex items-center gap-3">
          {/* Smart Mask Toggle */}
          {enableSmartMask && (
            <button
              onClick={() => setMaskMode('smart')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                'bg-gradient-to-r from-violet-600 to-indigo-600 text-white',
                'hover:from-violet-500 hover:to-indigo-500',
                'shadow-lg shadow-violet-500/25 border border-violet-500/20'
              )}
              data-testid="smart-mask-toggle-btn"
            >
              <Wand2 className="w-4 h-4" />
              <Sparkles className="w-3 h-3" />
              Smart Select
            </button>
          )}

          {/* Divider */}
          {enableSmartMask && (
            <div className="h-6 w-px bg-gray-700" />
          )}

          {/* Mode Toggle */}
          <div className="flex items-center gap-1 p-1 bg-gray-800 rounded-lg">
            <button
              onClick={() => setDrawMode('paint')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-all',
                drawMode === 'paint'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-400 hover:text-white'
              )}
              data-testid="mask-paint-btn"
            >
              <Brush className="w-4 h-4" />
              Paint
            </button>
            <button
              onClick={() => setDrawMode('erase')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-all',
                drawMode === 'erase'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-400 hover:text-white'
              )}
              data-testid="mask-erase-btn"
            >
              <Eraser className="w-4 h-4" />
              Erase
            </button>
          </div>

          {/* Brush Size */}
          <div className="w-40">
            <Slider
              value={brushSize}
              onChange={setBrushSize}
              min={5}
              max={100}
              label="Brush"
              formatValue={(v) => `${v}px`}
              variant="dark"
            />
          </div>

          {/* Clear */}
          <button
            onClick={clearMask}
            className="flex items-center gap-1.5 px-3 py-1.5 text-gray-400 hover:text-white text-sm font-medium transition-colors"
            data-testid="mask-clear-btn"
          >
            <RotateCcw className="w-4 h-4" />
            Clear
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onCancel}
            className="flex items-center gap-1.5 px-4 py-2 text-gray-400 hover:text-white text-sm font-medium transition-colors"
            data-testid="mask-cancel-btn"
          >
            <X className="w-4 h-4" />
            Cancel
          </button>
          <button
            onClick={handleComplete}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition-colors"
            data-testid="mask-apply-btn"
          >
            <Check className="w-4 h-4" />
            Apply Mask
          </button>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="flex-1 flex items-center justify-center p-8 overflow-auto">
        <div className="relative">
          {/* Background Image */}
          <img
            src={imageUrl}
            alt="Source"
            className="max-w-full max-h-full object-contain"
            style={{ width, height }}
            draggable={false}
          />

          {/* Mask Canvas Overlay */}
          <canvas
            ref={canvasRef}
            width={width}
            height={height}
            className="absolute inset-0 cursor-crosshair"
            style={{
              mixBlendMode: 'normal',
              backgroundColor: 'transparent',
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseLeave}
            data-testid="mask-canvas"
          />

          {/* Mask Preview Overlay */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'rgba(255, 0, 0, 0.3)',
              mixBlendMode: 'multiply',
              maskImage: canvasRef.current ? `url(${canvasRef.current.toDataURL()})` : 'none',
              WebkitMaskImage: canvasRef.current ? `url(${canvasRef.current.toDataURL()})` : 'none',
            }}
          />
        </div>
      </div>

      {/* Instructions */}
      <div className="px-4 py-2 bg-gray-900/90 border-t border-gray-700 text-center">
        <div className="flex items-center justify-center gap-4">
          {enableSmartMask && (
            <span className="flex items-center gap-1.5 text-xs text-violet-400">
              <Wand2 className="w-3.5 h-3.5" />
              Try &quot;Smart Select&quot; for AI-powered one-click object detection
            </span>
          )}
          <span className="text-xs text-gray-400">
            Paint over the area you want to {drawMode === 'paint' ? 'select' : 'deselect'}.
            White areas will be affected by the operation.
          </span>
        </div>
      </div>
    </motion.div>
  );
}
