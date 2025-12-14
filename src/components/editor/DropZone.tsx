'use client';

import { useState, useCallback, type DragEvent } from 'react';
import { motion } from 'framer-motion';
import { Upload, Image as ImageIcon, Link as LinkIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { fileToDataUrl } from '@/lib/utils';

export interface DropZoneProps {
  onImageDrop: (imageUrl: string) => void;
  disabled?: boolean;
  className?: string;
  variant?: 'default' | 'minimal' | 'glass';
}

export function DropZone({
  onImageDrop,
  disabled = false,
  className,
  variant = 'default',
}: DropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragOver(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    async (e: DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);

      if (disabled) return;

      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        const dataUrl = await fileToDataUrl(file);
        onImageDrop(dataUrl);
      }
    },
    [disabled, onImageDrop]
  );

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && file.type.startsWith('image/')) {
        const dataUrl = await fileToDataUrl(file);
        onImageDrop(dataUrl);
      }
    },
    [onImageDrop]
  );

  const handleUrlSubmit = useCallback(() => {
    if (urlInput.trim()) {
      onImageDrop(urlInput.trim());
      setUrlInput('');
      setShowUrlInput(false);
    }
  }, [urlInput, onImageDrop]);

  const variantStyles = {
    default: {
      container: cn(
        'border-2 border-dashed rounded-2xl',
        isDragOver
          ? 'border-violet-500 bg-violet-500/10'
          : 'border-white/20 hover:border-white/30 bg-white/5',
      ),
      icon: 'text-white/30',
      text: 'text-white/50',
    },
    minimal: {
      container: cn(
        'border border-dashed rounded-xl',
        isDragOver
          ? 'border-blue-500 bg-blue-50'
          : 'border-gray-300 hover:border-gray-400 bg-gray-50',
      ),
      icon: 'text-gray-400',
      text: 'text-gray-500',
    },
    glass: {
      container: cn(
        'border border-dashed rounded-2xl backdrop-blur-xl',
        isDragOver
          ? 'border-cyan-400 bg-cyan-500/20'
          : 'border-white/30 hover:border-white/40 bg-white/10',
      ),
      icon: 'text-white/40',
      text: 'text-white/60',
    },
  };

  const styles = variantStyles[variant];

  return (
    <motion.div
      className={cn(
        'relative flex flex-col items-center justify-center',
        'w-full h-full min-h-[200px]',
        'transition-all duration-200',
        styles.container,
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      animate={{
        scale: isDragOver ? 1.02 : 1,
      }}
      transition={{ duration: 0.2 }}
    >
      <input
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        disabled={disabled}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
      />

      <motion.div
        className="flex flex-col items-center gap-3 pointer-events-none"
        animate={{ scale: isDragOver ? 1.1 : 1 }}
        transition={{ duration: 0.2 }}
      >
        {isDragOver ? (
          <Upload className={cn('w-12 h-12', styles.icon)} />
        ) : (
          <ImageIcon className={cn('w-12 h-12', styles.icon)} />
        )}

        <div className="text-center">
          <p className={cn('text-sm font-medium', styles.text)}>
            {isDragOver ? 'Drop image here' : 'Drag & drop an image'}
          </p>
          <p className={cn('text-xs mt-1', styles.text, 'opacity-70')}>
            or click to browse
          </p>
        </div>
      </motion.div>

      {/* URL Input Toggle */}
      {!showUrlInput && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setShowUrlInput(true);
          }}
          className={cn(
            'absolute bottom-4 flex items-center gap-1.5',
            'px-3 py-1.5 rounded-full',
            'text-xs font-medium',
            'bg-white/10 hover:bg-white/15',
            'text-white/60 hover:text-white/80',
            'transition-colors duration-150',
            'pointer-events-auto'
          )}
        >
          <LinkIcon className="w-3 h-3" />
          Paste URL
        </button>
      )}

      {/* URL Input */}
      {showUrlInput && (
        <div
          className="absolute bottom-4 left-4 right-4 flex gap-2 pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()}
            placeholder="https://example.com/image.jpg"
            className={cn(
              'flex-1 h-8 px-3 rounded-lg',
              'text-xs',
              'bg-white/10 border border-white/20',
              'text-white placeholder-white/40',
              'focus:outline-none focus:ring-2 focus:ring-violet-500/50'
            )}
            autoFocus
          />
          <button
            type="button"
            onClick={handleUrlSubmit}
            className={cn(
              'h-8 px-3 rounded-lg',
              'text-xs font-medium',
              'bg-violet-500/30 hover:bg-violet-500/40',
              'text-violet-300',
              'transition-colors duration-150'
            )}
          >
            Load
          </button>
          <button
            type="button"
            onClick={() => setShowUrlInput(false)}
            className={cn(
              'h-8 px-2 rounded-lg',
              'text-xs',
              'bg-white/10 hover:bg-white/15',
              'text-white/60',
              'transition-colors duration-150'
            )}
          >
            Cancel
          </button>
        </div>
      )}
    </motion.div>
  );
}
