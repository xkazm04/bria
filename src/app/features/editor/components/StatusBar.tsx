'use client';

import { Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBrandKitStore } from '@/lib/brandKit';
import { StatusIndicator } from '@/components/ui/AnimatedProgressRing';

interface StatusBarProps {
  isProcessing: boolean;
  /** Progress value 0-100, undefined for indeterminate */
  progress?: number;
  activeCanvas: 'A' | 'B';
  canvasALoaded: boolean;
  canvasBLoaded: boolean;
}

export function StatusBar({
  isProcessing,
  progress,
  activeCanvas,
  canvasALoaded,
  canvasBLoaded,
}: StatusBarProps) {
  // Use store selectors directly to avoid hook issues
  const styleLock = useBrandKitStore((state) => state.styleLock);
  const brandKits = useBrandKitStore((state) => state.brandKits);
  const activeBrandKitId = useBrandKitStore((state) => state.activeBrandKitId);

  const activeBrandKit = brandKits.find((kit) => kit.id === activeBrandKitId) || null;
  const isStyleLockActive = styleLock.enabled && activeBrandKitId !== null;

  const statusMessage = isProcessing ? 'Processing...' : 'Ready';

  return (
    <div
      className="h-7 flex items-center justify-between px-4 bg-white border-t border-gray-200 text-[11px] text-gray-500"
      role="status"
      aria-live="polite"
      aria-busy={isProcessing}
      data-testid="status-bar"
    >
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <StatusIndicator
            isProcessing={isProcessing}
            progress={progress}
            data-testid="status-bar-indicator"
          />
          <span aria-label={isProcessing ? `Processing image${progress !== undefined ? `, ${progress}% complete` : ''}` : 'Ready for editing'}>
            {statusMessage}
          </span>
        </div>

        {/* Style Lock Indicator */}
        {isStyleLockActive && activeBrandKit && (
          <div
            className="flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full"
            data-testid="style-lock-indicator"
          >
            <Lock className="w-3 h-3" />
            <span className="font-medium truncate max-w-[120px]">{activeBrandKit.name}</span>
          </div>
        )}
      </div>
      <div className="flex items-center gap-4">
        <span>Canvas: {activeCanvas}</span>
        <span>A: {canvasALoaded ? 'Loaded' : 'Empty'}</span>
        <span>B: {canvasBLoaded ? 'Loaded' : 'Empty'}</span>
      </div>
    </div>
  );
}
