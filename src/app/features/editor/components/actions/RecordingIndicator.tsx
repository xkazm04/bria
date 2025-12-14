'use client';

import { motion } from 'framer-motion';
import { Circle, Square, Save, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { WorkflowRecordingState } from '../../lib/workflows';

type ActionRecordingState = WorkflowRecordingState;

interface RecordingIndicatorProps {
  recording: ActionRecordingState;
  onStop: () => void;
  onCancel: () => void;
  className?: string;
}

export function RecordingIndicator({
  recording,
  onStop,
  onCancel,
  className,
}: RecordingIndicatorProps) {
  if (!recording.isRecording) return null;

  const duration = recording.startTime
    ? Math.floor((Date.now() - recording.startTime) / 1000)
    : 0;
  const minutes = Math.floor(duration / 60);
  const seconds = duration % 60;

  const durationText = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const stepCountText = `${recording.recordedSteps.length} steps`;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={cn(
        'flex items-center gap-3 px-4 py-2 bg-red-50 border border-red-200 rounded-xl',
        className
      )}
      data-testid="recording-indicator"
      role="status"
      aria-live="assertive"
      aria-atomic="true"
      aria-label={`Recording in progress. Duration: ${durationText}. ${stepCountText} recorded.`}
    >
      {/* Recording dot */}
      <motion.div
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ repeat: Infinity, duration: 1 }}
        className="flex items-center gap-2"
        aria-hidden="true"
      >
        <Circle className="w-3 h-3 text-red-500 fill-red-500" />
        <span className="text-xs font-medium text-red-600">Recording</span>
      </motion.div>

      {/* Duration */}
      <span className="text-xs text-red-500 font-mono" aria-hidden="true">
        {durationText}
      </span>

      {/* Step count */}
      <div className="flex items-center gap-1 px-2 py-0.5 bg-red-100 rounded-full">
        <span className="text-[10px] font-medium text-red-600">
          {recording.recordedSteps.length} steps
        </span>
      </div>

      {/* Divider */}
      <div className="w-px h-4 bg-red-200" />

      {/* Actions */}
      <div className="flex items-center gap-1">
        <button
          onClick={onStop}
          disabled={recording.recordedSteps.length === 0}
          className={cn(
            'flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors',
            recording.recordedSteps.length > 0
              ? 'bg-red-500 text-white hover:bg-red-600'
              : 'bg-red-200 text-red-400 cursor-not-allowed'
          )}
          title="Save recording"
          data-testid="stop-recording-btn"
        >
          <Save className="w-3 h-3" />
          Save
        </button>
        <button
          onClick={onCancel}
          className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium text-red-500 hover:bg-red-100 transition-colors"
          title="Cancel recording"
          data-testid="cancel-recording-btn"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    </motion.div>
  );
}

interface RecordingControlsProps {
  isRecording: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onCancelRecording: () => void;
  stepCount?: number;
  disabled?: boolean;
}

export function RecordingControls({
  isRecording,
  onStartRecording,
  onStopRecording,
  onCancelRecording,
  stepCount = 0,
  disabled = false,
}: RecordingControlsProps) {
  if (isRecording) {
    return (
      <div
        className="flex items-center gap-2"
        role="status"
        aria-live="polite"
        aria-label={`Recording: ${stepCount} steps captured`}
      >
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 1 }}
          aria-hidden="true"
        >
          <Circle className="w-3 h-3 text-red-500 fill-red-500" />
        </motion.div>
        <span className="text-xs text-red-500 font-medium" aria-hidden="true">
          Recording ({stepCount} steps)
        </span>
        <button
          onClick={onStopRecording}
          disabled={stepCount === 0}
          className={cn(
            'p-1.5 rounded-lg transition-colors',
            stepCount > 0
              ? 'bg-red-500 text-white hover:bg-red-600'
              : 'bg-red-200 text-red-400 cursor-not-allowed'
          )}
          title="Stop & Save"
          aria-label={stepCount > 0 ? `Stop recording and save ${stepCount} steps` : 'No steps recorded yet'}
          data-testid="stop-rec-btn"
        >
          <Square className="w-3 h-3" aria-hidden="true" />
        </button>
        <button
          onClick={onCancelRecording}
          className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
          title="Cancel"
          aria-label="Cancel recording"
          data-testid="cancel-rec-btn"
        >
          <X className="w-3 h-3" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={onStartRecording}
      disabled={disabled}
      className={cn(
        'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
        disabled
          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
          : 'bg-red-50 text-red-600 hover:bg-red-100'
      )}
      aria-label="Start recording new workflow"
      data-testid="start-recording-btn"
    >
      <Circle className="w-3 h-3" aria-hidden="true" />
      Record New
    </button>
  );
}
