'use client';

import { Dna } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useActiveStyleDNA, useIsStyleDNAEnabled, useStyleDNAApplicationSettings } from '@/lib/styleDna';

interface StyleDNAIndicatorProps {
  className?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

/**
 * Visual indicator showing when Style DNA is active
 * Can be added to generation panels to show style consistency is applied
 */
export function StyleDNAIndicator({
  className,
  showLabel = true,
  size = 'sm',
}: StyleDNAIndicatorProps) {
  const activeStyleDNA = useActiveStyleDNA();
  const isEnabled = useIsStyleDNAEnabled();
  const settings = useStyleDNAApplicationSettings();

  if (!isEnabled || !activeStyleDNA) {
    return null;
  }

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-1',
    md: 'text-xs px-2.5 py-1.5',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
  };

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full',
        'bg-gradient-to-r from-purple-100 to-pink-100 border border-purple-200',
        sizeClasses[size],
        className
      )}
      title={`Style DNA "${activeStyleDNA.name}" active at ${Math.round(settings.strength * 100)}% strength`}
      data-testid="style-dna-indicator"
    >
      <Dna className={cn(iconSizes[size], 'text-purple-600')} />
      {showLabel && (
        <span className="font-medium text-purple-700 truncate max-w-[100px]">
          {activeStyleDNA.name}
        </span>
      )}
      <span className="font-bold text-purple-600">
        {Math.round(settings.strength * 100)}%
      </span>
    </div>
  );
}

/**
 * Compact badge for showing Style DNA is active in headers
 */
export function StyleDNABadge({ className }: { className?: string }) {
  const isEnabled = useIsStyleDNAEnabled();

  if (!isEnabled) {
    return null;
  }

  return (
    <div
      className={cn(
        'flex items-center justify-center w-6 h-6 rounded-full',
        'bg-gradient-to-br from-purple-500 to-pink-500 shadow-sm',
        className
      )}
      title="Style DNA Active"
      data-testid="style-dna-badge"
    >
      <Dna className="w-3.5 h-3.5 text-white" />
    </div>
  );
}
