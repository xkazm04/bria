'use client';

/**
 * Export Panel - Export settings and button
 */

import { memo, useCallback, useState } from 'react';
import { Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  borderColors,
  backgroundColors,
  textColors,
  semanticColors,
  inputStyles,
} from '@/lib/design/tokens';

interface ExportPanelProps {
  onExport?: (format: string, scale: string) => void;
}

export const ExportPanel = memo(function ExportPanel({ onExport }: ExportPanelProps) {
  const [format, setFormat] = useState('png');
  const [scale, setScale] = useState('1x');

  const handleExport = useCallback(() => {
    onExport?.(format, scale);
  }, [format, scale, onExport]);

  return (
    <div className={cn('p-4 border-t', borderColors.primary, backgroundColors.surfaceMuted)}>
      <div className={cn('text-xs font-medium mb-3', textColors.muted)}>Export</div>
      <div className="space-y-2">
        <select
          value={format}
          onChange={(e) => setFormat(e.target.value)}
          className={cn(
            'w-full px-3 py-2 text-sm rounded-lg outline-none',
            inputStyles.select.default,
            inputStyles.select.focus
          )}
          data-testid="export-format-select"
        >
          <option value="png">PNG</option>
          <option value="jpg">JPG</option>
          <option value="webp">WebP</option>
        </select>
        <div className="flex gap-2">
          <select
            value={scale}
            onChange={(e) => setScale(e.target.value)}
            className={cn(
              'flex-1 px-2 py-2 text-sm rounded-lg',
              inputStyles.select.default
            )}
            data-testid="export-scale-select"
          >
            <option value="1x">1x</option>
            <option value="2x">2x</option>
            <option value="4x">4x</option>
          </select>
          <button
            onClick={handleExport}
            className={cn(
              'flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg transition-colors',
              semanticColors.active.bgSolid,
              textColors.inverted,
              'hover:bg-blue-600'
            )}
            data-testid="export-btn"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>
    </div>
  );
});



