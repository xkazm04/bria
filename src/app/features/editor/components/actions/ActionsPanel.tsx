'use client';

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  Upload,
  Package,
  User,
  Mountain,
  Sparkles,
  Eraser,
  Zap,
  Folder,
  ChevronDown,
  AlertCircle,
  Check,
  Copy,
  Trash2,
  Edit2,
  Download,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  useWorkflowsStore,
  useActions,
  useRecordingState,
  useExecutionState,
  executeWorkflow,
  validateWorkflowContext,
  WORKFLOW_CATEGORIES,
  type ActionWorkflow,
  type WorkflowCategory,
  type WorkflowExecutionContext,
} from '../../lib/workflows';

// Legacy type alias
type Action = ActionWorkflow;
type ActionCategory = WorkflowCategory;
type ActionExecutionContext = WorkflowExecutionContext;
const ACTION_CATEGORIES = WORKFLOW_CATEGORIES;
import { ActionListItem } from './ActionListItem';
import { ActionStepEditor, StepTypeSelector } from './ActionStepEditor';
import { RecordingControls } from './RecordingIndicator';

const CATEGORY_ICONS: Record<ActionCategory | string, React.ElementType> = {
  product: Package,
  portrait: User,
  landscape: Mountain,
  creative: Sparkles,
  cleanup: Eraser,
  enhancement: Zap,
  custom: Folder,
};

interface ActionsPanelProps {
  /** Current image for action execution */
  currentImage: string | null;
  /** Context for action execution */
  executionContext?: Partial<ActionExecutionContext>;
  /** Callback when action completes */
  onActionComplete?: (resultUrl: string) => void;
  /** Callback when action fails */
  onActionError?: (error: string) => void;
  /** Whether the panel is disabled */
  disabled?: boolean;
}

export function ActionsPanel({
  currentImage,
  executionContext = {},
  onActionComplete,
  onActionError,
  disabled = false,
}: ActionsPanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ActionCategory | 'all'>('all');
  const [showCategoryFilter, setShowCategoryFilter] = useState(false);
  const [editingAction, setEditingAction] = useState<Action | null>(null);
  const [executingActionId, setExecutingActionId] = useState<string | null>(null);
  const [executionProgress, setExecutionProgress] = useState(0);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [menuActionId, setMenuActionId] = useState<string | null>(null);

  // Store state
  const actions = useActions();
  const recordingState = useRecordingState();
  const executionState = useExecutionState();
  const {
    startRecording,
    stopRecording,
    cancelRecording,
    duplicateAction,
    deleteAction,
    exportToClipboard,
    importFromClipboard,
    toggleStepEnabled,
    removeStep,
    reorderSteps,
    addStep,
    incrementUsageCount,
    setExecutionState,
  } = useWorkflowsStore();

  // Filtered actions
  const filteredActions = useMemo(() => {
    let result = actions;

    // Filter by category
    if (selectedCategory !== 'all') {
      result = result.filter((a) => a.category === selectedCategory);
    }

    // Filter by search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (a) =>
          a.name.toLowerCase().includes(query) ||
          a.description.toLowerCase().includes(query) ||
          a.tags.some((t) => t.toLowerCase().includes(query))
      );
    }

    // Sort by usage count (most used first), then by name
    return result.sort((a, b) => {
      if (a.isBuiltIn !== b.isBuiltIn) return a.isBuiltIn ? -1 : 1;
      if (a.usageCount !== b.usageCount) return b.usageCount - a.usageCount;
      return a.name.localeCompare(b.name);
    });
  }, [actions, selectedCategory, searchQuery]);

  // Show notification
  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  // Execute action
  const handlePlayAction = useCallback(
    async (action: Action) => {
      if (!currentImage || disabled || executingActionId) return;

      // Validate context
      const context: ActionExecutionContext = {
        image: currentImage,
        ...executionContext,
        onProgress: (stepIndex, total, stepName) => {
          setExecutionProgress(((stepIndex + 1) / total) * 100);
          setExecutionState({
            isExecuting: true,
            currentStepIndex: stepIndex,
            totalSteps: total,
            currentStepName: stepName,
            progress: ((stepIndex + 1) / total) * 100,
          });
        },
      };

      const validation = validateWorkflowContext(action, context);
      if (!validation.valid) {
        showNotification('error', `Cannot run: ${validation.issues[0]}`);
        return;
      }

      setExecutingActionId(action.id);
      setExecutionProgress(0);

      try {
        const result = await executeWorkflow(action, context);

        if (result.success && result.resultImageUrl) {
          incrementUsageCount(action.id);
          onActionComplete?.(result.resultImageUrl);
          showNotification('success', `${action.name} completed successfully`);
        } else {
          const errorMsg = result.errors[0]?.error || 'Unknown error';
          onActionError?.(errorMsg);
          showNotification('error', `Action failed: ${errorMsg}`);
        }
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unexpected error';
        onActionError?.(errorMsg);
        showNotification('error', errorMsg);
      } finally {
        setExecutingActionId(null);
        setExecutionProgress(0);
        setExecutionState({
          isExecuting: false,
          currentStepIndex: 0,
          totalSteps: 0,
          currentStepName: '',
          progress: 0,
        });
      }
    },
    [
      currentImage,
      disabled,
      executingActionId,
      executionContext,
      incrementUsageCount,
      onActionComplete,
      onActionError,
      setExecutionState,
      showNotification,
    ]
  );

  // Duplicate action
  const handleDuplicate = useCallback(
    (action: Action) => {
      const newAction = duplicateAction(action.id);
      if (newAction) {
        showNotification('success', `Duplicated "${action.name}"`);
        setEditingAction(newAction);
      }
    },
    [duplicateAction, showNotification]
  );

  // Delete action
  const handleDelete = useCallback(
    (action: Action) => {
      if (action.isBuiltIn) return;
      deleteAction(action.id);
      showNotification('success', `Deleted "${action.name}"`);
      if (editingAction?.id === action.id) {
        setEditingAction(null);
      }
    },
    [deleteAction, editingAction, showNotification]
  );

  // Export action
  const handleExport = useCallback(
    async (action: Action) => {
      try {
        await exportToClipboard([action.id]);
        showNotification('success', 'Action copied to clipboard');
      } catch {
        showNotification('error', 'Failed to export action');
      }
    },
    [exportToClipboard, showNotification]
  );

  // Import actions
  const handleImport = useCallback(async () => {
    try {
      const result = await importFromClipboard();
      if (result.imported > 0) {
        showNotification('success', `Imported ${result.imported} action(s)`);
      } else if (result.skipped > 0) {
        showNotification('error', 'Actions already exist');
      } else {
        showNotification('error', 'No valid actions found in clipboard');
      }
    } catch {
      showNotification('error', 'Failed to import actions');
    }
  }, [importFromClipboard, showNotification]);

  // Stop recording
  const handleStopRecording = useCallback(() => {
    const newAction = stopRecording();
    if (newAction) {
      showNotification('success', 'Action recorded! Click to edit.');
      setEditingAction(newAction);
    }
  }, [stopRecording, showNotification]);

  return (
    <div className="flex flex-col h-full" data-testid="actions-panel">
      {/* Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={cn(
              'mx-2 mb-2 px-3 py-2 rounded-lg text-xs flex items-center gap-2',
              notification.type === 'success'
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            )}
          >
            {notification.type === 'success' ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5" />
            )}
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="px-2 pb-3 border-b border-gray-200">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search actions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
            data-testid="actions-search-input"
          />
        </div>

        {/* Filters & Controls */}
        <div className="flex items-center justify-between mt-2">
          {/* Category filter */}
          <div className="relative">
            <button
              onClick={() => setShowCategoryFilter(!showCategoryFilter)}
              className={cn(
                'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-colors',
                selectedCategory !== 'all'
                  ? 'bg-blue-50 text-blue-600 border border-blue-200'
                  : 'bg-gray-50 text-gray-600 border border-gray-200 hover:border-gray-300'
              )}
              data-testid="category-filter-btn"
            >
              <Filter className="w-3.5 h-3.5" />
              {selectedCategory === 'all' ? 'All' : selectedCategory}
              <ChevronDown className="w-3 h-3" />
            </button>

            {showCategoryFilter && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowCategoryFilter(false)}
                />
                <div className="absolute left-0 top-full mt-1 z-20 w-40 py-1 bg-white rounded-lg border border-gray-200 shadow-lg">
                  <button
                    onClick={() => {
                      setSelectedCategory('all');
                      setShowCategoryFilter(false);
                    }}
                    className={cn(
                      'w-full px-3 py-1.5 text-left text-xs hover:bg-gray-50 flex items-center gap-2',
                      selectedCategory === 'all' && 'bg-blue-50 text-blue-600'
                    )}
                    data-testid="filter-all"
                  >
                    All Categories
                  </button>
                  {ACTION_CATEGORIES.map((cat) => {
                    const Icon = CATEGORY_ICONS[cat.id];
                    return (
                      <button
                        key={cat.id}
                        onClick={() => {
                          setSelectedCategory(cat.id);
                          setShowCategoryFilter(false);
                        }}
                        className={cn(
                          'w-full px-3 py-1.5 text-left text-xs hover:bg-gray-50 flex items-center gap-2',
                          selectedCategory === cat.id && 'bg-blue-50 text-blue-600'
                        )}
                        data-testid={`filter-${cat.id}`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Import/Export */}
          <div className="flex items-center gap-1">
            <button
              onClick={handleImport}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              title="Import from clipboard"
              data-testid="import-actions-btn"
            >
              <Upload className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Recording controls */}
        <div className="mt-2">
          <RecordingControls
            isRecording={recordingState.isRecording}
            onStartRecording={startRecording}
            onStopRecording={handleStopRecording}
            onCancelRecording={cancelRecording}
            stepCount={recordingState.recordedSteps.length}
            disabled={disabled || !currentImage}
          />
        </div>
      </div>

      {/* Actions list or editor */}
      <div className="flex-1 overflow-auto p-2">
        <AnimatePresence mode="wait">
          {editingAction ? (
            <motion.div
              key="editor"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-3"
            >
              {/* Back button */}
              <button
                onClick={() => setEditingAction(null)}
                className="text-xs text-blue-500 hover:text-blue-600 flex items-center gap-1"
                data-testid="back-to-list-btn"
              >
                <X className="w-3 h-3" /> Close editor
              </button>

              {/* Action info */}
              <div className="p-2 bg-gray-50 rounded-lg">
                <h3 className="text-xs font-medium text-gray-900">{editingAction.name}</h3>
                <p className="text-[10px] text-gray-500 mt-0.5 line-clamp-2">{editingAction.description}</p>
              </div>

              {/* Step editor */}
              <ActionStepEditor
                steps={editingAction.steps}
                isEditable={!editingAction.isBuiltIn}
                onReorder={(steps) => {
                  if (!editingAction.isBuiltIn) {
                    steps.forEach((step, idx) => {
                      reorderSteps(editingAction.id, step.order, idx);
                    });
                    const updated = actions.find((a) => a.id === editingAction.id);
                    if (updated) setEditingAction(updated);
                  }
                }}
                onToggleStepEnabled={(stepId) => {
                  toggleStepEnabled(editingAction.id, stepId);
                  const updated = actions.find((a) => a.id === editingAction.id);
                  if (updated) setEditingAction(updated);
                }}
                onRemoveStep={(stepId) => {
                  if (!editingAction.isBuiltIn) {
                    removeStep(editingAction.id, stepId);
                    const updated = actions.find((a) => a.id === editingAction.id);
                    if (updated) setEditingAction(updated);
                  }
                }}
              />

              {/* Add step */}
              {!editingAction.isBuiltIn && (
                <StepTypeSelector
                  onSelect={(type) => {
                    const STEP_NAMES: Record<string, string> = {
                      'remove-bg': 'Remove Background',
                      enhance: 'Enhance (2x)',
                      expand: 'Expand Canvas',
                      erase: 'Erase Object',
                      'gen-fill': 'Generative Fill',
                      'blur-bg': 'Blur Background',
                      aperture: 'Aperture (Bokeh)',
                      focus: 'Focus Sharpen',
                      contrast: 'Contrast Enhance',
                      'apply-preset': 'Apply Style',
                    };
                    addStep(editingAction.id, {
                      type,
                      name: STEP_NAMES[type] || type,
                      enabled: true,
                    });
                    const updated = actions.find((a) => a.id === editingAction.id);
                    if (updated) setEditingAction(updated);
                  }}
                  disabled={false}
                />
              )}

              {/* Run action */}
              <button
                onClick={() => handlePlayAction(editingAction)}
                disabled={disabled || !currentImage || executingActionId === editingAction.id}
                className={cn(
                  'w-full py-2 rounded-lg text-xs font-medium transition-all',
                  'bg-gradient-to-r from-blue-500 to-cyan-500 text-white',
                  'hover:shadow-lg hover:shadow-blue-500/20',
                  'disabled:opacity-50 disabled:cursor-not-allowed'
                )}
                data-testid="run-edited-action-btn"
              >
                {executingActionId === editingAction.id
                  ? `Running... ${Math.round(executionProgress)}%`
                  : 'Run Action'}
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="list"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-0.5"
            >
              {filteredActions.length > 0 ? (
                filteredActions.map((action) => (
                  <div key={action.id} className="relative">
                    <ActionListItem
                      action={action}
                      onPlay={() => handlePlayAction(action)}
                      onMenuClick={() => setMenuActionId(menuActionId === action.id ? null : action.id)}
                      isExecuting={executingActionId === action.id}
                      executionProgress={executingActionId === action.id ? executionProgress : 0}
                      disabled={disabled || !currentImage}
                    />
                    
                    {/* Context menu */}
                    {menuActionId === action.id && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setMenuActionId(null)} />
                        <div className="absolute right-0 top-full mt-1 z-20 w-32 py-1 bg-white rounded-lg border border-gray-200 shadow-lg">
                          {!action.isBuiltIn && (
                            <button
                              onClick={() => { setMenuActionId(null); setEditingAction(action); }}
                              className="w-full px-2.5 py-1.5 text-left text-[11px] text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                            >
                              <Edit2 className="w-3 h-3" /> Edit
                            </button>
                          )}
                          <button
                            onClick={() => { setMenuActionId(null); handleDuplicate(action); }}
                            className="w-full px-2.5 py-1.5 text-left text-[11px] text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                          >
                            <Copy className="w-3 h-3" /> Duplicate
                          </button>
                          <button
                            onClick={() => { setMenuActionId(null); handleExport(action); }}
                            className="w-full px-2.5 py-1.5 text-left text-[11px] text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                          >
                            <Download className="w-3 h-3" /> Export
                          </button>
                          {!action.isBuiltIn && (
                            <>
                              <div className="my-1 border-t border-gray-100" />
                              <button
                                onClick={() => { setMenuActionId(null); handleDelete(action); }}
                                className="w-full px-2.5 py-1.5 text-left text-[11px] text-red-600 hover:bg-red-50 flex items-center gap-2"
                              >
                                <Trash2 className="w-3 h-3" /> Delete
                              </button>
                            </>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                ))
              ) : (
                <div className="py-6 text-center">
                  <Folder className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-xs text-gray-500">
                    {searchQuery ? 'No actions found' : 'No actions yet'}
                  </p>
                  <p className="text-[10px] text-gray-400 mt-0.5">
                    {searchQuery ? 'Try a different search' : 'Start recording to create one'}
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
