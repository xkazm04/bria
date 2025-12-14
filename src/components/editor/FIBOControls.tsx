'use client';

/**
 * FIBOControls - Enhanced component with visual camera controls
 *
 * This component provides visual interactive controls for FIBO parameters,
 * featuring circular dials for camera angle, lens sliders, and DOF visualizers.
 */

import { useCallback } from 'react';
import {
  Sun,
  Palette,
  Eye,
} from 'lucide-react';
import { Panel, Slider, Selection } from '@/components/ui';
import { cn } from '@/lib/utils';
import type { FIBOStructuredPrompt, CameraAngle, DepthOfField } from '@/lib/types';
import { CameraControls } from '@/app/features/editor/components/CameraControls';

export interface FIBOControlsProps {
  structuredPrompt: FIBOStructuredPrompt | null;
  onChange: (updates: Partial<FIBOStructuredPrompt>) => void;
  onApply: () => void;
  disabled?: boolean;
  variant?: 'dark' | 'light' | 'glass';
  className?: string;
}

const LIGHTING_CONDITIONS = [
  { value: 'natural', label: 'Natural' },
  { value: 'studio', label: 'Studio' },
  { value: 'golden-hour', label: 'Golden Hour' },
  { value: 'dramatic', label: 'Dramatic' },
  { value: 'soft', label: 'Soft' },
  { value: 'backlit', label: 'Backlit' },
];

const MOOD_OPTIONS = [
  { value: 'warm', label: 'Warm' },
  { value: 'cool', label: 'Cool' },
  { value: 'moody', label: 'Moody' },
  { value: 'vibrant', label: 'Vibrant' },
  { value: 'ethereal', label: 'Ethereal' },
  { value: 'dramatic', label: 'Dramatic' },
];

const COMPOSITION_OPTIONS = [
  { value: 'rule-of-thirds', label: 'Rule of Thirds' },
  { value: 'center', label: 'Centered' },
  { value: 'golden-ratio', label: 'Golden Ratio' },
  { value: 'symmetrical', label: 'Symmetrical' },
];

export function FIBOControls({
  structuredPrompt,
  onChange,
  onApply,
  disabled = false,
  variant = 'dark',
  className,
}: FIBOControlsProps) {
  const photo = structuredPrompt?.photographic_characteristics;
  const lighting = structuredPrompt?.lighting;
  const aesthetics = structuredPrompt?.aesthetics;

  // Parse focal length to number for slider
  const focalLength = parseInt(photo?.lens_focal_length || '50') || 50;

  // Parse shadow to percentage
  const shadowToPercent = (shadow: string | undefined) => {
    switch (shadow) {
      case 'soft': return 20;
      case 'medium': return 50;
      case 'hard': return 80;
      default: return 50;
    }
  };

  const percentToShadow = (percent: number) => {
    if (percent < 35) return 'soft';
    if (percent < 65) return 'medium';
    return 'hard';
  };

  // Camera control handlers
  const handleCameraAngleChange = useCallback((angle: CameraAngle) => {
    onChange({
      photographic_characteristics: {
        ...photo,
        camera_angle: angle,
        lens_focal_length: photo?.lens_focal_length || '50mm',
        depth_of_field: photo?.depth_of_field || 'moderate',
        focus: photo?.focus || 'center',
      },
    });
  }, [onChange, photo]);

  const handleFocalLengthChange = useCallback((value: number) => {
    onChange({
      photographic_characteristics: {
        ...photo,
        camera_angle: photo?.camera_angle || 'eye-level',
        lens_focal_length: `${value}mm`,
        depth_of_field: photo?.depth_of_field || 'moderate',
        focus: photo?.focus || 'center',
      },
    });
  }, [onChange, photo]);

  const handleDepthOfFieldChange = useCallback((dof: DepthOfField) => {
    onChange({
      photographic_characteristics: {
        ...photo,
        camera_angle: photo?.camera_angle || 'eye-level',
        lens_focal_length: photo?.lens_focal_length || '50mm',
        depth_of_field: dof,
        focus: photo?.focus || 'center',
      },
    });
  }, [onChange, photo]);

  const handleLightingChange = useCallback((key: string, value: string) => {
    onChange({
      lighting: {
        ...lighting,
        conditions: lighting?.conditions || 'natural',
        direction: lighting?.direction || 'front',
        shadows: lighting?.shadows || 'soft',
        [key]: value,
      },
    });
  }, [onChange, lighting]);

  const handleAestheticsChange = useCallback((key: string, value: string) => {
    onChange({
      aesthetics: {
        ...aesthetics,
        composition: aesthetics?.composition || 'rule-of-thirds',
        color_scheme: aesthetics?.color_scheme || 'natural',
        mood_atmosphere: aesthetics?.mood_atmosphere || 'neutral',
        [key]: value,
      },
    });
  }, [onChange, aesthetics]);

  const variantStyles = {
    dark: 'divide-white/10',
    light: 'divide-gray-200',
    glass: 'divide-white/20',
  };

  // Map glass variant to dark for CameraControls (it only supports dark/light)
  const cameraControlsVariant = variant === 'glass' ? 'dark' : variant;

  if (!structuredPrompt) {
    return (
      <div className={cn('p-4 text-center', className)} data-testid="fibo-controls-empty">
        <Eye className="w-8 h-8 mx-auto mb-2 text-white/30" />
        <p className="text-sm text-white/50">
          Upload an image and click "Analyze" to extract FIBO parameters
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn('space-y-1 divide-y', variantStyles[variant], className)}
      data-testid="fibo-controls"
    >
      {/* Visual Camera Controls */}
      <CameraControls
        cameraAngle={(photo?.camera_angle as CameraAngle) || 'eye-level'}
        focalLength={focalLength}
        depthOfField={(photo?.depth_of_field as DepthOfField) || 'moderate'}
        onCameraAngleChange={handleCameraAngleChange}
        onFocalLengthChange={handleFocalLengthChange}
        onDepthOfFieldChange={handleDepthOfFieldChange}
        disabled={disabled}
        variant={cameraControlsVariant}
        data-testid="fibo-camera-controls"
      />

      {/* Lighting Controls */}
      <Panel
        title="Lighting"
        icon={<Sun className="w-4 h-4" />}
        defaultOpen={true}
        variant={cameraControlsVariant}
        data-testid="fibo-lighting-panel"
      >
        <Selection
          label="Conditions"
          value={lighting?.conditions || 'natural'}
          onChange={(v) => handleLightingChange('conditions', v as string)}
          options={LIGHTING_CONDITIONS}
          variant="chips"
          size="sm"
          disabled={disabled}
          theme={cameraControlsVariant}
          data-testid="fibo-lighting-conditions-chips"
        />

        <Slider
          label="Shadows"
          value={shadowToPercent(lighting?.shadows)}
          onChange={(v) => handleLightingChange('shadows', percentToShadow(v))}
          min={0}
          max={100}
          showValue={false}
          leftLabel="Soft"
          rightLabel="Hard"
          disabled={disabled}
          variant={cameraControlsVariant}
          data-testid="fibo-shadows-slider"
        />
      </Panel>

      {/* Aesthetics Controls */}
      <Panel
        title="Style"
        icon={<Palette className="w-4 h-4" />}
        defaultOpen={true}
        variant={cameraControlsVariant}
        data-testid="fibo-aesthetics-panel"
      >
        <Selection
          label="Mood"
          value={aesthetics?.mood_atmosphere || 'neutral'}
          onChange={(v) => handleAestheticsChange('mood_atmosphere', v as string)}
          options={MOOD_OPTIONS}
          variant="chips"
          size="sm"
          disabled={disabled}
          theme={cameraControlsVariant}
          data-testid="fibo-mood-chips"
        />

        <Selection
          label="Composition"
          value={aesthetics?.composition || 'rule-of-thirds'}
          onChange={(v) => handleAestheticsChange('composition', v as string)}
          options={COMPOSITION_OPTIONS}
          variant="chips"
          size="sm"
          disabled={disabled}
          theme={cameraControlsVariant}
          data-testid="fibo-composition-chips"
        />
      </Panel>
    </div>
  );
}
