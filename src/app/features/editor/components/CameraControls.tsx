'use client';

/**
 * CameraControls - Visual camera settings with dials and sliders
 *
 * Replaces dropdown-based camera controls with visual interactive elements:
 * - Circular dial for camera angle
 * - Horizontal slider with lens markers for focal length
 * - Depth of field visualizer with blur gradient
 * - Match Camera button for AI-powered settings detection
 */

import { useCallback } from 'react';
import { Camera } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Panel,
  CircularDial,
  FocalLengthSlider,
  DepthOfFieldVisualizer,
  type CircularDialOption,
  type DepthOfFieldValue,
} from '@/components/ui';
import type { CameraAngle, DepthOfField, LightingCondition } from '@/lib/types';
import { MatchCameraButton } from './MatchCameraButton';

export type CameraControlsVariant = 'dark' | 'light';

// Map camera angles to circular dial positions (degrees, 0 = top, clockwise)
const CAMERA_ANGLE_OPTIONS: CircularDialOption[] = [
  { value: 'eye-level', label: 'Eye', angle: 0, description: 'Standard viewing height' },
  { value: 'high-angle', label: 'High', angle: 60, description: 'Looking down, diminishing effect' },
  { value: 'birds-eye', label: "Bird's", angle: 120, description: 'Top-down aerial view' },
  { value: 'worms-eye', label: "Worm's", angle: 180, description: 'Extreme low angle from ground' },
  { value: 'low-angle', label: 'Low', angle: 240, description: 'Looking up, dramatic effect' },
  { value: 'dutch-angle', label: 'Dutch', angle: 300, description: 'Tilted frame for tension' },
];

export interface CameraControlsProps {
  cameraAngle: CameraAngle;
  focalLength: number;
  depthOfField: DepthOfField;
  lightingCondition?: LightingCondition;
  onCameraAngleChange: (angle: CameraAngle) => void;
  onFocalLengthChange: (focalLength: number) => void;
  onDepthOfFieldChange: (dof: DepthOfField) => void;
  onLightingConditionChange?: (lighting: LightingCondition) => void;
  disabled?: boolean;
  className?: string;
  variant?: CameraControlsVariant;
  compact?: boolean;
  showMatchCamera?: boolean;
  'data-testid'?: string;
}

export function CameraControls({
  cameraAngle,
  focalLength,
  depthOfField,
  lightingCondition,
  onCameraAngleChange,
  onFocalLengthChange,
  onDepthOfFieldChange,
  onLightingConditionChange,
  disabled = false,
  className,
  variant = 'dark',
  compact = false,
  showMatchCamera = true,
  'data-testid': testId,
}: CameraControlsProps) {
  const handleAngleChange = useCallback(
    (value: string) => {
      onCameraAngleChange(value as CameraAngle);
    },
    [onCameraAngleChange]
  );

  const handleDofChange = useCallback(
    (value: DepthOfFieldValue) => {
      onDepthOfFieldChange(value as DepthOfField);
    },
    [onDepthOfFieldChange]
  );

  const handleMatchCameraDetected = useCallback(
    (settings: {
      cameraAngle: CameraAngle;
      focalLength: number;
      depthOfField: DepthOfField;
      lightingCondition: LightingCondition;
    }) => {
      onCameraAngleChange(settings.cameraAngle);
      onFocalLengthChange(settings.focalLength);
      onDepthOfFieldChange(settings.depthOfField);
      if (onLightingConditionChange) {
        onLightingConditionChange(settings.lightingCondition);
      }
    },
    [onCameraAngleChange, onFocalLengthChange, onDepthOfFieldChange, onLightingConditionChange]
  );

  return (
    <Panel
      title="Camera"
      icon={<Camera className="w-4 h-4" />}
      defaultOpen={!compact}
      variant={variant}
      className={className}
      data-testid={testId || 'camera-controls-panel'}
    >
      <div className="space-y-6">
        {/* Match Camera Button - AI-powered settings detection */}
        {showMatchCamera && (
          <MatchCameraButton
            onSettingsDetected={handleMatchCameraDetected}
            disabled={disabled}
            variant={variant}
            data-testid="match-camera-button"
          />
        )}

        {/* Camera Angle Dial */}
        <CircularDial
          value={cameraAngle}
          onChange={handleAngleChange}
          options={CAMERA_ANGLE_OPTIONS}
          label="Camera Angle"
          disabled={disabled}
          variant={variant}
          size={compact ? 140 : 160}
          data-testid="camera-angle-dial"
        />

        {/* Focal Length Slider */}
        <FocalLengthSlider
          value={focalLength}
          onChange={onFocalLengthChange}
          min={14}
          max={200}
          step={1}
          label="Focal Length"
          disabled={disabled}
          variant={variant}
          data-testid="focal-length-slider"
        />

        {/* Depth of Field Visualizer */}
        <DepthOfFieldVisualizer
          value={depthOfField as DepthOfFieldValue}
          onChange={handleDofChange}
          label="Depth of Field"
          disabled={disabled}
          variant={variant}
          showPreview={!compact}
          data-testid="dof-visualizer"
        />
      </div>
    </Panel>
  );
}
