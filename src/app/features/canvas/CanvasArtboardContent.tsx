'use client';

/**
 * Artboard Content Area
 * Supports drag-drop of files and artifacts from the sidebar
 */

import { useState, useCallback, memo } from 'react';
import { motion } from 'framer-motion';
import { Upload, Image as ImageIcon, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { fileToDataUrl } from '@/lib/utils';
import type { ArtboardStatus } from './CanvasTypes';

// Artifact drag type constant
const ARTIFACT_DRAG_TYPE = 'application/x-artifact';

interface CanvasArtboardContentProps {
  id: string;
  image: string | null;
  status: ArtboardStatus;
  error?: string;
  label: string;
  height: number;
  frameIndex?: number;
  isStoryboard: boolean;
  onImageChange: (image: string) => void;
  onClick: (e: React.MouseEvent) => void;
}

export const CanvasArtboardContent = memo(function CanvasArtboardContent({
  id,
  image,
  status,
  error,
  label,
  height,
  frameIndex,
  isStoryboard,
  onImageChange,
  onClick,
}: CanvasArtboardContentProps) {
  const [isDropTarget, setIsDropTarget] = useState(false);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDropTarget(false);

    // Check for artifact drag data first
    const artifactData = e.dataTransfer.getData(ARTIFACT_DRAG_TYPE);
    if (artifactData) {
      try {
        const parsed = JSON.parse(artifactData);
        if (parsed.imageUrl) {
          onImageChange(parsed.imageUrl);
          return;
        }
      } catch {
        // Fall through to file handling
      }
    }

    // Check for image URL from text/plain (fallback)
    const textData = e.dataTransfer.getData('text/plain');
    if (textData && (textData.startsWith('http') || textData.startsWith('data:image'))) {
      onImageChange(textData);
      return;
    }

    // Handle file drop
    const file = e.dataTransfer.files[0];
    if (file?.type.startsWith('image/')) {
      const dataUrl = await fileToDataUrl(file);
      onImageChange(dataUrl);
    }
  }, [onImageChange]);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file?.type.startsWith('image/')) {
      const dataUrl = await fileToDataUrl(file);
      onImageChange(dataUrl);
    }
  }, [onImageChange]);

  return (
    <div
      className="relative w-full transition-colors"
      style={{ height }}
      onDragOver={(e) => { e.preventDefault(); setIsDropTarget(true); }}
      onDragLeave={() => setIsDropTarget(false)}
      onDrop={handleDrop}
      onClick={onClick}
    >
      {/* Status Overlays */}
      {status === 'loading' && (
        <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
        </div>
      )}

      {status === 'processing' && (
        <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
            <span className="text-sm text-gray-600">Processing...</span>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="absolute inset-0 bg-red-50 flex items-center justify-center z-10">
          <div className="flex flex-col items-center gap-2 text-red-600">
            <AlertCircle className="w-8 h-8" />
            <span className="text-sm">{error || 'An error occurred'}</span>
          </div>
        </div>
      )}

      {/* Image Content */}
      {image ? (
        <div className="w-full h-full flex items-center justify-center bg-[#f5f5f5]">
          {/* Checkerboard */}
          <div
            className="absolute inset-0 opacity-50"
            style={{
              backgroundImage: `
                linear-gradient(45deg, #e0e0e0 25%, transparent 25%),
                linear-gradient(-45deg, #e0e0e0 25%, transparent 25%),
                linear-gradient(45deg, transparent 75%, #e0e0e0 75%),
                linear-gradient(-45deg, transparent 75%, #e0e0e0 75%)
              `,
              backgroundSize: '16px 16px',
              backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
            }}
          />
          <img
            src={image}
            alt={label}
            className="relative max-w-full max-h-full object-contain"
            draggable={false}
          />
        </div>
      ) : (
        /* Drop Zone */
        <div
          className={cn(
            'w-full h-full flex flex-col items-center justify-center transition-colors',
            isDropTarget ? 'bg-blue-50' : 'bg-gray-50'
          )}
        >
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />

          <motion.div
            className="flex flex-col items-center gap-3 pointer-events-none"
            animate={{ scale: isDropTarget ? 1.05 : 1 }}
          >
            <div className={cn('p-4 rounded-2xl', isDropTarget ? 'bg-blue-100' : 'bg-gray-100')}>
              {isDropTarget ? (
                <Upload className="w-8 h-8 text-blue-500" />
              ) : (
                <ImageIcon className="w-8 h-8 text-gray-400" />
              )}
            </div>

            <div className="text-center">
              <p className={cn('text-sm font-medium', isDropTarget ? 'text-blue-600' : 'text-gray-600')}>
                {isDropTarget ? 'Drop image here' : 'Drag & drop an image'}
              </p>
              <p className="text-xs text-gray-400 mt-1">or click to browse</p>
            </div>
          </motion.div>
        </div>
      )}

      {/* Frame Index for storyboard */}
      {isStoryboard && frameIndex !== undefined && (
        <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/60 text-white text-xs rounded font-mono">
          Frame {frameIndex + 1}
        </div>
      )}
    </div>
  );
});




