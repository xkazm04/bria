/**
 * Actions/Macros Module
 *
 * @deprecated This module is deprecated. Use '../workflows' instead.
 * This file provides backwards compatibility re-exports.
 */

// Re-export everything from workflows for backwards compatibility
export {
  // Types
  type Action,
  type ActionWorkflow,
  type ActionStep,
  type WorkflowStep,
  type ActionStepType,
  type ActionStepParams,
  type ActionCategory,
  type ActionExecutionState,
  type ActionStepError,
  type ActionRecordingState,
  type ActionExecutionResult,
  type ActionExport,
  type ExpandParams,
  type BlurParams,
  type GenFillParams,
  type FiboRefineParams,
  type PresetParams,
  ACTION_CATEGORIES,
  TOOL_TO_STEP_TYPE,

  // Store
  useActionsStore,
  useActions,
  useSelectedAction,
  useRecordingState,
  useExecutionState,

  // Presets
  BUILTIN_ACTIONS,
  getBuiltInAction,
  getBuiltInActionsByCategory,

  // Executor
  executeAction,
  validateActionContext,
  estimateExecutionTime,
} from '../workflows';

export type { ActionExecutionContext } from '../workflows';

// Re-export TOOL_TO_ACTION_STEP for backwards compatibility
export { TOOL_TO_STEP_TYPE as TOOL_TO_ACTION_STEP } from '../workflows';
