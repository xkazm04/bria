'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Camera, Palette, Sparkles, ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  LIGHTING_PRESETS,
  CAMERA_ANGLE_PRESETS,
  MOOD_PRESETS,
  getAllLightingPresets,
  getAllCameraPresets,
  getAllMoodPresets,
  type LightingPresetId,
  type CameraPresetId,
  type MoodPresetId,
  type LightingPreset,
  type CameraPreset,
  type MoodPreset,
} from '@/lib/fibo/presets';
import {
  borderColors,
  backgroundColors,
  textColors,
  semanticColors,
  featureGradients,
  shadows,
} from '@/lib/design/tokens';

export interface FiboToolbarSettings {
  lightingPreset: LightingPresetId | null;
  cameraPreset: CameraPresetId | null;
  moodPreset: MoodPresetId | null;
}

interface FiboToolbarProps {
  settings: FiboToolbarSettings;
  onSettingsChange: (settings: FiboToolbarSettings) => void;
  onApply: () => void;
  disabled: boolean;
  isProcessing: boolean;
}

interface PresetButtonProps<T extends LightingPreset | CameraPreset | MoodPreset> {
  preset: T;
  isSelected: boolean;
  onClick: () => void;
  disabled: boolean;
}

function PresetButton<T extends LightingPreset | CameraPreset | MoodPreset>({
  preset,
  isSelected,
  onClick,
  disabled,
}: PresetButtonProps<T>) {
  const IconComponent = preset.icon;
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      className={cn(
        'flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg border transition-all min-w-[60px]',
        isSelected
          ? cn(semanticColors.active.border, semanticColors.active.bg, 'text-blue-700', shadows.card)
          : cn(borderColors.primary, backgroundColors.surface, textColors.tertiary, 'hover:border-gray-300', semanticColors.hover.bg),
        disabled && 'opacity-50 cursor-not-allowed'
      )}
      title={preset.description}
      aria-label={preset.ariaLabel}
      aria-pressed={isSelected}
      data-testid={`fibo-preset-${preset.id}-btn`}
    >
      <span className="text-base leading-none" aria-hidden="true">
        <IconComponent className="w-4 h-4" aria-hidden={true} />
      </span>
      <span className="text-[9px] font-medium whitespace-nowrap">{preset.label}</span>
    </motion.button>
  );
}

interface PresetRowProps {
  label: string;
  sectionId: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  isExpanded?: boolean;
  onToggle?: () => void;
}

function PresetRow({ label, sectionId, icon, children, isExpanded = true, onToggle }: PresetRowProps) {
  const regionId = `fibo-${sectionId}-presets`;
  return (
    <div className="space-y-1" role="group" aria-labelledby={`fibo-${sectionId}-label`}>
      <button
        id={`fibo-${sectionId}-label`}
        onClick={onToggle}
        className={cn('flex items-center gap-1.5 text-xs font-medium transition-colors', textColors.muted, semanticColors.hover.text)}
        aria-expanded={isExpanded}
        aria-controls={regionId}
        data-testid={`fibo-${sectionId}-toggle-btn`}
      >
        <span aria-hidden="true">{icon}</span>
        <span>{label}</span>
        {onToggle && (
          isExpanded
            ? <ChevronUp className="w-3 h-3" aria-hidden="true" />
            : <ChevronDown className="w-3 h-3" aria-hidden="true" />
        )}
      </button>
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            id={regionId}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-wrap gap-1"
            role="group"
            aria-label={`${label} preset options`}
            data-testid={`fibo-${sectionId}-presets`}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FiboToolbar({
  settings,
  onSettingsChange,
  onApply,
  disabled,
  isProcessing,
}: FiboToolbarProps) {
  const [expandedSections, setExpandedSections] = useState({
    lighting: true,
    camera: true,
    mood: true,
  });

  const toggleSection = useCallback((section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  }, []);

  const handleLightingSelect = useCallback((id: LightingPresetId) => {
    onSettingsChange({
      ...settings,
      lightingPreset: settings.lightingPreset === id ? null : id,
    });
  }, [settings, onSettingsChange]);

  const handleCameraSelect = useCallback((id: CameraPresetId) => {
    onSettingsChange({
      ...settings,
      cameraPreset: settings.cameraPreset === id ? null : id,
    });
  }, [settings, onSettingsChange]);

  const handleMoodSelect = useCallback((id: MoodPresetId) => {
    onSettingsChange({
      ...settings,
      moodPreset: settings.moodPreset === id ? null : id,
    });
  }, [settings, onSettingsChange]);

  const hasSelections = settings.lightingPreset || settings.cameraPreset || settings.moodPreset;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className={cn('px-4 py-3 space-y-3 border-t', backgroundColors.surface, borderColors.primary)}
      role="region"
      aria-label="FIBO image style settings"
      data-testid="fibo-toolbar"
    >
      {/* Lighting Presets */}
      <PresetRow
        label="Lighting"
        sectionId="lighting"
        icon={<Sun className="w-3.5 h-3.5" />}
        isExpanded={expandedSections.lighting}
        onToggle={() => toggleSection('lighting')}
      >
        {getAllLightingPresets().map((preset) => (
          <PresetButton
            key={preset.id}
            preset={preset}
            isSelected={settings.lightingPreset === preset.id}
            onClick={() => handleLightingSelect(preset.id as LightingPresetId)}
            disabled={disabled}
          />
        ))}
      </PresetRow>

      {/* Camera Angle Presets */}
      <PresetRow
        label="Camera Angle"
        sectionId="camera"
        icon={<Camera className="w-3.5 h-3.5" />}
        isExpanded={expandedSections.camera}
        onToggle={() => toggleSection('camera')}
      >
        {getAllCameraPresets().map((preset) => (
          <PresetButton
            key={preset.id}
            preset={preset}
            isSelected={settings.cameraPreset === preset.id}
            onClick={() => handleCameraSelect(preset.id as CameraPresetId)}
            disabled={disabled}
          />
        ))}
      </PresetRow>

      {/* Mood Presets */}
      <PresetRow
        label="Mood"
        sectionId="mood"
        icon={<Palette className="w-3.5 h-3.5" />}
        isExpanded={expandedSections.mood}
        onToggle={() => toggleSection('mood')}
      >
        {getAllMoodPresets().map((preset) => (
          <PresetButton
            key={preset.id}
            preset={preset}
            isSelected={settings.moodPreset === preset.id}
            onClick={() => handleMoodSelect(preset.id as MoodPresetId)}
            disabled={disabled}
          />
        ))}
      </PresetRow>

      {/* Apply Button */}
      <div className={cn('flex justify-end pt-2 border-t', borderColors.tertiary)}>
        <motion.button
          onClick={onApply}
          disabled={disabled || isProcessing || !hasSelections}
          whileHover={{ scale: disabled ? 1 : 1.02 }}
          whileTap={{ scale: disabled ? 1 : 0.98 }}
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all',
            hasSelections
              ? cn('bg-gradient-to-r', featureGradients.primary, textColors.inverted, shadows.dropdown, 'hover:shadow-lg')
              : cn(semanticColors.disabled.bg, semanticColors.disabled.text, 'cursor-not-allowed')
          )}
          aria-label={isProcessing ? 'Applying FIBO settings' : 'Apply selected FIBO settings to image'}
          aria-busy={isProcessing}
          data-testid="fibo-apply-btn"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          {isProcessing ? 'Applying...' : 'Apply FIBO Settings'}
        </motion.button>
      </div>
    </motion.div>
  );
}

export default FiboToolbar;







