'use client';

import { useState } from 'react';
import { motion, Reorder, useDragControls } from 'framer-motion';
import {
  GripVertical,
  Trash2,
  ChevronDown,
  ChevronUp,
  ToggleLeft,
  ToggleRight,
  Wand2,
  Sparkles,
  Maximize2,
  Eraser,
  Aperture,
  Focus,
  Contrast,
  Image as ImageIcon,
  Palette,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { WorkflowStep, ActionStepType } from '../../lib/workflows';

type ActionStep = WorkflowStep;

const STEP_TYPE_ICONS: Record<ActionStepType, React.ElementType> = {
  'remove-bg': Wand2,
  enhance: Sparkles,
  expand: Maximize2,
  erase: Eraser,
  'gen-fill': ImageIcon,
  'blur-bg': Aperture,
  aperture: Aperture,
  focus: Focus,
  contrast: Contrast,
  'fibo-refine': Palette,
  'fibo-inspire': Sparkles,
  'apply-preset': Palette,
};

const STEP_TYPE_LABELS: Record<ActionStepType, string> = {
  'remove-bg': 'Remove Background',
  enhance: 'Enhance (2x)',
  expand: 'Expand Canvas',
  erase: 'Erase Object',
  'gen-fill': 'Generative Fill',
  'blur-bg': 'Blur Background',
  aperture: 'Aperture (Bokeh)',
  focus: 'Focus Sharpen',
  contrast: 'Contrast Enhance',
  'fibo-refine': 'FIBO Refine',
  'fibo-inspire': 'FIBO Inspire',
  'apply-preset': 'Apply Style Preset',
};

interface ActionStepItemProps {
  step: ActionStep;
  index: number;
  isEditable: boolean;
  onToggleEnabled: () => void;
  onRemove: () => void;
  onUpdateParams?: (params: Record<string, unknown>) => void;
}

function ActionStepItem({
  step,
  index,
  isEditable,
  onToggleEnabled,
  onRemove,
  onUpdateParams,
}: ActionStepItemProps) {
  const [expanded, setExpanded] = useState(false);
  const dragControls = useDragControls();
  const Icon = STEP_TYPE_ICONS[step.type] || Wand2;

  return (
    <Reorder.Item
      value={step}
      id={step.id}
      dragControls={dragControls}
      dragListener={false}
      className={cn(
        'relative rounded-lg border transition-all',
        step.enabled
          ? 'bg-white border-gray-200'
          : 'bg-gray-50 border-gray-100 opacity-60'
      )}
    >
      <div className="p-2.5">
        {/* Main row */}
        <div className="flex items-center gap-2">
          {/* Drag handle */}
          {isEditable && (
            <button
              className="p-1 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing touch-none"
              onPointerDown={(e) => dragControls.start(e)}
              data-testid={`step-drag-handle-${step.id}`}
            >
              <GripVertical className="w-4 h-4" />
            </button>
          )}

          {/* Step number */}
          <div
            className={cn(
              'w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold',
              step.enabled
                ? 'bg-blue-100 text-blue-600'
                : 'bg-gray-100 text-gray-400'
            )}
          >
            {index + 1}
          </div>

          {/* Icon */}
          <div
            className={cn(
              'w-7 h-7 rounded-lg flex items-center justify-center',
              step.enabled ? 'bg-blue-50 text-blue-500' : 'bg-gray-100 text-gray-400'
            )}
          >
            <Icon className="w-4 h-4" />
          </div>

          {/* Name */}
          <div className="flex-1 min-w-0">
            <span
              className={cn(
                'text-xs font-medium truncate',
                step.enabled ? 'text-gray-700' : 'text-gray-400'
              )}
            >
              {step.name}
            </span>
          </div>

          {/* Enable toggle */}
          <button
            onClick={onToggleEnabled}
            className={cn(
              'p-1 transition-colors',
              step.enabled ? 'text-blue-500' : 'text-gray-300 hover:text-gray-400'
            )}
            title={step.enabled ? 'Disable step' : 'Enable step'}
            data-testid={`step-toggle-${step.id}`}
          >
            {step.enabled ? (
              <ToggleRight className="w-5 h-5" />
            ) : (
              <ToggleLeft className="w-5 h-5" />
            )}
          </button>

          {/* Expand button (if has params) */}
          {step.params && Object.keys(step.params).length > 0 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="p-1 text-gray-400 hover:text-gray-600"
              data-testid={`step-expand-${step.id}`}
            >
              {expanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          )}

          {/* Delete button */}
          {isEditable && (
            <button
              onClick={onRemove}
              className="p-1 text-gray-400 hover:text-red-500"
              title="Remove step"
              data-testid={`step-delete-${step.id}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Expanded params */}
        {expanded && step.params && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-2 pt-2 border-t border-gray-100"
          >
            <div className="space-y-2">
              {Object.entries(step.params).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between text-xs">
                  <span className="text-gray-500 capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                  <span className="text-gray-700 font-mono">
                    {typeof value === 'number' ? value.toFixed(2) : String(value)}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </Reorder.Item>
  );
}

interface ActionStepEditorProps {
  steps: ActionStep[];
  isEditable: boolean;
  onReorder: (steps: ActionStep[]) => void;
  onToggleStepEnabled: (stepId: string) => void;
  onRemoveStep: (stepId: string) => void;
  onUpdateStepParams?: (stepId: string, params: Record<string, unknown>) => void;
}

export function ActionStepEditor({
  steps,
  isEditable,
  onReorder,
  onToggleStepEnabled,
  onRemoveStep,
  onUpdateStepParams,
}: ActionStepEditorProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-medium text-gray-500">Steps</span>
        <span className="text-[10px] text-gray-400">
          {steps.filter((s) => s.enabled).length} of {steps.length} enabled
        </span>
      </div>

      <Reorder.Group
        axis="y"
        values={steps}
        onReorder={onReorder}
        className="space-y-1.5"
      >
        {steps.map((step, index) => (
          <ActionStepItem
            key={step.id}
            step={step}
            index={index}
            isEditable={isEditable}
            onToggleEnabled={() => onToggleStepEnabled(step.id)}
            onRemove={() => onRemoveStep(step.id)}
            onUpdateParams={
              onUpdateStepParams
                ? (params) => onUpdateStepParams(step.id, params)
                : undefined
            }
          />
        ))}
      </Reorder.Group>

      {steps.length === 0 && (
        <div className="py-6 text-center text-xs text-gray-400">
          No steps in this action
        </div>
      )}
    </div>
  );
}

// Step type selector for adding new steps
interface StepTypeSelectorProps {
  onSelect: (type: ActionStepType) => void;
  disabled?: boolean;
}

export function StepTypeSelector({ onSelect, disabled }: StepTypeSelectorProps) {
  const [open, setOpen] = useState(false);

  const stepTypes: { type: ActionStepType; category: string }[] = [
    { type: 'remove-bg', category: 'Bria' },
    { type: 'enhance', category: 'Bria' },
    { type: 'expand', category: 'Bria' },
    { type: 'erase', category: 'Bria' },
    { type: 'gen-fill', category: 'Bria' },
    { type: 'blur-bg', category: 'Bria' },
    { type: 'aperture', category: 'FIBO' },
    { type: 'focus', category: 'FIBO' },
    { type: 'contrast', category: 'FIBO' },
    { type: 'apply-preset', category: 'Style' },
  ];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        disabled={disabled}
        className={cn(
          'w-full py-2 px-3 rounded-lg border-2 border-dashed text-xs',
          'transition-all flex items-center justify-center gap-1.5',
          disabled
            ? 'border-gray-200 text-gray-300 cursor-not-allowed'
            : 'border-gray-300 text-gray-500 hover:border-blue-400 hover:text-blue-500'
        )}
        data-testid="add-step-btn"
      >
        + Add Step
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 right-0 top-full mt-1 z-20 bg-white rounded-lg border border-gray-200 shadow-lg max-h-64 overflow-auto">
            {stepTypes.map(({ type, category }) => {
              const Icon = STEP_TYPE_ICONS[type];
              return (
                <button
                  key={type}
                  onClick={() => {
                    setOpen(false);
                    onSelect(type);
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center gap-2"
                  data-testid={`add-step-${type}`}
                >
                  <Icon className="w-4 h-4 text-gray-400" />
                  <span className="flex-1 text-xs text-gray-700">
                    {STEP_TYPE_LABELS[type]}
                  </span>
                  <span className="text-[10px] text-gray-400">{category}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
