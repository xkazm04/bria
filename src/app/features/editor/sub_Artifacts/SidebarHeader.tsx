'use client';

/**
 * Sidebar Header - Header section with title and filters
 */

import { memo } from 'react';
import {
  Image as ImageIcon,
  RefreshCw,
  Heart,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  borderColors,
  textColors,
  semanticColors,
} from '@/lib/design/tokens';

interface SidebarHeaderProps {
  title: string;
  count: number;
  showFavoritesOnly: boolean;
  onToggleFavorites: () => void;
  onGenerateMore?: () => void;
  collapsed: boolean;
  showFavoritesFilter?: boolean;
}

export const SidebarHeader = memo(function SidebarHeader({
  title,
  count,
  showFavoritesOnly,
  onToggleFavorites,
  onGenerateMore,
  collapsed,
  showFavoritesFilter = true,
}: SidebarHeaderProps) {
  return (
    <div
      className={cn(
        'px-4 py-3 border-b flex items-center',
        borderColors.primary,
        collapsed ? 'justify-center pt-10' : 'justify-between'
      )}
    >
      {collapsed ? (
        <ImageIcon className={cn('w-5 h-5', textColors.muted)} />
      ) : (
        <>
          <div className="flex items-center gap-2">
            <span className={cn('text-sm font-medium', textColors.secondary)}>
              {title}
            </span>
            {count > 0 && (
              <span className={cn('text-xs', textColors.subtle)}>
                ({count})
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            {showFavoritesFilter && (
              <button
                onClick={onToggleFavorites}
                className={cn(
                  'p-1.5 rounded transition-colors',
                  showFavoritesOnly
                    ? 'text-red-500 bg-red-50'
                    : cn(textColors.subtle, semanticColors.hover.text, 'hover:bg-gray-100')
                )}
                title={showFavoritesOnly ? 'Show all' : 'Show favorites only'}
                data-testid="sidebar-favorites-filter-btn"
              >
                <Heart className={cn('w-3.5 h-3.5', showFavoritesOnly && 'fill-current')} />
              </button>
            )}
            {onGenerateMore && (
              <button
                onClick={onGenerateMore}
                className={cn('text-xs flex items-center gap-1', semanticColors.active.text, 'hover:text-blue-600')}
                data-testid="generate-more-btn"
              >
                <RefreshCw className="w-3 h-3" />
                Generate
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
});



