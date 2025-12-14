'use client';

/**
 * Compact Action List Item - Space efficient design
 */

import { memo } from 'react';
import { Play, MoreVertical, Clock, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ActionWorkflow } from '../../lib/workflows';

type Action = ActionWorkflow;

interface ActionListItemProps {
  action: Action;
  onPlay: () => void;
  onMenuClick: () => void;
  isExecuting: boolean;
  executionProgress: number;
  disabled: boolean;
}

export const ActionListItem = memo(function ActionListItem({
  action,
  onPlay,
  onMenuClick,
  isExecuting,
  executionProgress,
  disabled,
}: ActionListItemProps) {
  const enabledSteps = action.steps.filter((s) => s.enabled).length;
  const estimatedTime = Math.ceil((enabledSteps * 3) ); // ~3s per step

  return (
    <div
      className={cn(
        'group flex items-center gap-2 px-2 py-1.5 rounded-lg transition-all',
        'border border-transparent',
        isExecuting 
          ? 'bg-blue-50 border-blue-200' 
          : 'hover:bg-gray-50 hover:border-gray-200',
        disabled && !isExecuting && 'opacity-50'
      )}
      data-testid={`action-item-${action.id}`}
    >
      {/* Play button */}
      <button
        onClick={onPlay}
        disabled={disabled || isExecuting}
        className={cn(
          'w-7 h-7 flex items-center justify-center rounded-md transition-colors flex-shrink-0',
          isExecuting
            ? 'bg-blue-500 text-white'
            : 'bg-gray-100 text-gray-600 hover:bg-blue-500 hover:text-white',
          disabled && !isExecuting && 'cursor-not-allowed'
        )}
        title={isExecuting ? `Running ${Math.round(executionProgress)}%` : 'Run action'}
      >
        {isExecuting ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Play className="w-3.5 h-3.5" />
        )}
      </button>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium text-gray-900 truncate">{action.name}</span>
          {action.isBuiltIn && (
            <span className="px-1 py-0.5 text-[9px] bg-blue-100 text-blue-600 rounded flex-shrink-0">
              Built-in
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-[10px] text-gray-400">
          <span>{enabledSteps} steps</span>
          <span className="flex items-center gap-0.5">
            <Clock className="w-2.5 h-2.5" />
            ~{estimatedTime}s
          </span>
        </div>
      </div>

      {/* Menu button */}
      <button
        onClick={onMenuClick}
        className={cn(
          'w-6 h-6 flex items-center justify-center rounded transition-colors flex-shrink-0',
          'text-gray-400 hover:text-gray-600 hover:bg-gray-100',
          'opacity-0 group-hover:opacity-100'
        )}
        title="More options"
      >
        <MoreVertical className="w-3.5 h-3.5" />
      </button>

      {/* Progress bar */}
      {isExecuting && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-100 overflow-hidden rounded-b-lg">
          <div 
            className="h-full bg-blue-500 transition-all duration-300"
            style={{ width: `${executionProgress}%` }}
          />
        </div>
      )}
    </div>
  );
});




