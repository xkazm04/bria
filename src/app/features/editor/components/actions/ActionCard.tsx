'use client';

import { useState } from 'react';
import {
  Play,
  MoreVertical,
  Copy,
  Trash2,
  Edit2,
  Download,
  Clock,
  Hash,
  Package,
  User,
  Mountain,
  Sparkles,
  Eraser,
  Zap,
  Folder,
  Film,
  Aperture,
  Share2,
  PlayCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { UnifiedCard } from '@/components/ui/UnifiedCard';
import { AnimatedProgressRing } from '@/components/ui/AnimatedProgressRing';
import type { ActionWorkflow, WorkflowCategory } from '../../lib/workflows';

type Action = ActionWorkflow;
type ActionCategory = WorkflowCategory;

const CATEGORY_ICONS: Record<ActionCategory | string, React.ElementType> = {
  product: Package,
  portrait: User,
  landscape: Mountain,
  creative: Sparkles,
  cleanup: Eraser,
  enhancement: Zap,
  custom: Folder,
};

const ACTION_ICONS: Record<string, React.ElementType> = {
  package: Package,
  film: Film,
  zap: Zap,
  aperture: Aperture,
  'share-2': Share2,
  eraser: Eraser,
  'play-circle': PlayCircle,
  sparkles: Sparkles,
};

interface ActionCardProps {
  action: Action;
  onPlay: (action: Action) => void;
  onDuplicate?: (action: Action) => void;
  onDelete?: (action: Action) => void;
  onEdit?: (action: Action) => void;
  onExport?: (action: Action) => void;
  isExecuting?: boolean;
  executionProgress?: number;
  disabled?: boolean;
}

export function ActionCard({
  action,
  onPlay,
  onDuplicate,
  onDelete,
  onEdit,
  onExport,
  isExecuting = false,
  executionProgress = 0,
  disabled = false,
}: ActionCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  const CategoryIcon = CATEGORY_ICONS[action.category] || Folder;
  const ActionIcon = ACTION_ICONS[action.icon] || PlayCircle;
  const enabledSteps = action.steps.filter((s) => s.enabled).length;
  const estimatedTime = Math.ceil((enabledSteps * 3000) / 1000); // ~3s per step

  const handlePlay = () => {
    if (!disabled && !isExecuting) {
      onPlay(action);
    }
  };

  return (
    <UnifiedCard
      isLoading={isExecuting}
      disabled={disabled && !isExecuting}
      accentColor="blue"
      className={cn(
        isExecuting && 'border-blue-400 shadow-lg shadow-blue-500/10'
      )}
      data-testid={`action-card-${action.id}`}
    >
      {/* Progress overlay */}
      <UnifiedCard.ProgressOverlay progress={executionProgress} />

      <div className="relative p-3">
        {/* Header */}
        <div className="flex items-start gap-3">
          {/* Icon */}
          <UnifiedCard.IconBadge
            icon={ActionIcon}
            gradient={action.isBuiltIn
              ? 'from-blue-500 to-cyan-500'
              : 'from-purple-500 to-pink-500'}
          />

          {/* Content */}
          <div className="flex-1 min-w-0">
            <UnifiedCard.Title
              badge={action.isBuiltIn ? 'Built-in' : undefined}
              badgeVariant="info"
            >
              {action.name}
            </UnifiedCard.Title>
            <UnifiedCard.Description lines={1}>
              {action.description}
            </UnifiedCard.Description>
          </div>

          {/* Menu */}
          <div className="relative">
            <UnifiedCard.MenuButton
              isOpen={showMenu}
              onToggle={() => setShowMenu(!showMenu)}
              data-testid={`action-menu-btn-${action.id}`}
            />

            {/* Dropdown menu */}
            <UnifiedCard.Menu isOpen={showMenu} onClose={() => setShowMenu(false)}>
              {!action.isBuiltIn && onEdit && (
                <UnifiedCard.MenuItem
                  icon={Edit2}
                  onClick={() => {
                    setShowMenu(false);
                    onEdit(action);
                  }}
                  data-testid={`action-edit-btn-${action.id}`}
                >
                  Edit
                </UnifiedCard.MenuItem>
              )}
              {onDuplicate && (
                <UnifiedCard.MenuItem
                  icon={Copy}
                  onClick={() => {
                    setShowMenu(false);
                    onDuplicate(action);
                  }}
                  data-testid={`action-duplicate-btn-${action.id}`}
                >
                  Duplicate
                </UnifiedCard.MenuItem>
              )}
              {onExport && (
                <UnifiedCard.MenuItem
                  icon={Download}
                  onClick={() => {
                    setShowMenu(false);
                    onExport(action);
                  }}
                  data-testid={`action-export-btn-${action.id}`}
                >
                  Export
                </UnifiedCard.MenuItem>
              )}
              {!action.isBuiltIn && onDelete && (
                <UnifiedCard.MenuItem
                  icon={Trash2}
                  variant="danger"
                  onClick={() => {
                    setShowMenu(false);
                    onDelete(action);
                  }}
                  data-testid={`action-delete-btn-${action.id}`}
                >
                  Delete
                </UnifiedCard.MenuItem>
              )}
            </UnifiedCard.Menu>
          </div>
        </div>

        {/* Meta info */}
        <UnifiedCard.MetaRow className="mt-3">
          <UnifiedCard.MetaItem icon={CategoryIcon}>
            <span className="capitalize">{action.category}</span>
          </UnifiedCard.MetaItem>
          <UnifiedCard.MetaItem icon={Hash}>
            {enabledSteps} steps
          </UnifiedCard.MetaItem>
          <UnifiedCard.MetaItem icon={Clock}>
            ~{estimatedTime}s
          </UnifiedCard.MetaItem>
        </UnifiedCard.MetaRow>

        {/* Play button */}
        <button
          onClick={handlePlay}
          disabled={disabled || isExecuting}
          className={cn(
            'w-full mt-3 py-2 rounded-lg text-xs font-medium transition-all',
            'flex items-center justify-center gap-1.5',
            isExecuting
              ? 'bg-blue-500 text-white cursor-wait'
              : 'bg-gray-100 text-gray-700 hover:bg-blue-500 hover:text-white',
            disabled && !isExecuting && 'cursor-not-allowed'
          )}
          data-testid={`action-play-btn-${action.id}`}
        >
          {isExecuting ? (
            <AnimatedProgressRing
              progress={executionProgress}
              variant="blue"
              size="xs"
              data-testid={`action-progress-${action.id}`}
            />
          ) : (
            <Play className="w-3.5 h-3.5" />
          )}
          {isExecuting ? `Running... ${Math.round(executionProgress)}%` : 'Run Action'}
        </button>
      </div>
    </UnifiedCard>
  );
}
