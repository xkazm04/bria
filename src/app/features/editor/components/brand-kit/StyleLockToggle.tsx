'use client';

import { motion } from 'framer-motion';
import { Lock, Unlock, Palette, Sun, Camera, Sparkles, Paintbrush } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBrandKitStore } from '@/lib/brandKit';
import type { StyleLockState } from '@/lib/brandKit';

interface StyleLockToggleProps {
  className?: string;
  variant?: 'compact' | 'expanded';
}

interface LockOptionProps {
  icon: React.ReactNode;
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

function LockOption({ icon, label, description, checked, onChange, disabled }: LockOptionProps) {
  return (
    <label
      className={cn(
        'flex items-start gap-3 p-2 rounded-lg cursor-pointer transition-colors',
        disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100',
        checked && !disabled && 'bg-blue-50'
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => !disabled && onChange(e.target.checked)}
        disabled={disabled}
        className="sr-only"
        data-testid={`style-lock-option-${label.toLowerCase().replace(/\s+/g, '-')}`}
      />
      <div
        className={cn(
          'mt-0.5 w-4 h-4 rounded border-2 flex items-center justify-center transition-colors',
          checked
            ? 'bg-blue-500 border-blue-500 text-white'
            : 'border-gray-300 bg-white'
        )}
      >
        {checked && (
          <motion.svg
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-3 h-3"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </motion.svg>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-gray-500">{icon}</span>
          <span className="text-sm font-medium text-gray-700">{label}</span>
        </div>
        <p className="text-xs text-gray-500 mt-0.5">{description}</p>
      </div>
    </label>
  );
}

export function StyleLockToggle({ className, variant = 'expanded' }: StyleLockToggleProps) {
  // Use store selectors directly
  const styleLock = useBrandKitStore((state) => state.styleLock);
  const brandKits = useBrandKitStore((state) => state.brandKits);
  const activeBrandKitId = useBrandKitStore((state) => state.activeBrandKitId);
  const setStyleLock = useBrandKitStore((state) => state.setStyleLock);
  const updateStyleLockSettings = useBrandKitStore((state) => state.updateStyleLockSettings);

  const activeBrandKit = brandKits.find((kit) => kit.id === activeBrandKitId) || null;

  const isEnabled = styleLock.enabled && activeBrandKit !== null;
  const canEnable = activeBrandKit !== null;

  const handleToggle = () => {
    if (!canEnable) return;
    setStyleLock(!styleLock.enabled);
  };

  const handleOptionChange = (key: keyof StyleLockState, value: boolean) => {
    updateStyleLockSettings({ [key]: value });
  };

  if (variant === 'compact') {
    return (
      <motion.button
        onClick={handleToggle}
        disabled={!canEnable}
        whileHover={{ scale: canEnable ? 1.02 : 1 }}
        whileTap={{ scale: canEnable ? 0.98 : 1 }}
        className={cn(
          'flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-sm transition-all',
          isEnabled
            ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md shadow-blue-500/20'
            : canEnable
            ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            : 'bg-gray-100 text-gray-400 cursor-not-allowed',
          className
        )}
        data-testid="style-lock-toggle-compact"
      >
        {isEnabled ? (
          <>
            <Lock className="w-4 h-4" />
            <span>Style Locked</span>
          </>
        ) : (
          <>
            <Unlock className="w-4 h-4" />
            <span>Style Lock</span>
          </>
        )}
      </motion.button>
    );
  }

  return (
    <div className={cn('space-y-3', className)}>
      {/* Main Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isEnabled ? (
            <Lock className="w-4 h-4 text-blue-500" />
          ) : (
            <Unlock className="w-4 h-4 text-gray-400" />
          )}
          <span className="text-sm font-medium text-gray-700">Style Lock</span>
        </div>
        <button
          onClick={handleToggle}
          disabled={!canEnable}
          className={cn(
            'relative w-11 h-6 rounded-full transition-colors',
            isEnabled ? 'bg-blue-500' : 'bg-gray-300',
            !canEnable && 'opacity-50 cursor-not-allowed'
          )}
          data-testid="style-lock-toggle"
          aria-label={isEnabled ? 'Disable style lock' : 'Enable style lock'}
        >
          <motion.div
            className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
            animate={{ left: isEnabled ? 24 : 4 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          />
        </button>
      </div>

      {!canEnable && (
        <p className="text-xs text-amber-600 bg-amber-50 px-2 py-1.5 rounded-md">
          Select a Brand Kit to enable Style Lock
        </p>
      )}

      {/* Lock Options */}
      {canEnable && (
        <motion.div
          initial={false}
          animate={{ height: isEnabled ? 'auto' : 0, opacity: isEnabled ? 1 : 0 }}
          className="overflow-hidden"
        >
          <div className="space-y-1 pt-2 border-t border-gray-200">
            <p className="text-xs text-gray-500 mb-2">
              Select which brand elements to lock when generating images:
            </p>

            <LockOption
              icon={<Palette className="w-3.5 h-3.5" />}
              label="Color Palette"
              description="Use brand colors in generations"
              checked={styleLock.lockColorPalette}
              onChange={(v) => handleOptionChange('lockColorPalette', v)}
              disabled={!isEnabled}
            />

            <LockOption
              icon={<Sun className="w-3.5 h-3.5" />}
              label="Lighting Style"
              description="Apply preferred lighting settings"
              checked={styleLock.lockLighting}
              onChange={(v) => handleOptionChange('lockLighting', v)}
              disabled={!isEnabled}
            />

            <LockOption
              icon={<Camera className="w-3.5 h-3.5" />}
              label="Camera Style"
              description="Use brand camera angle & lens"
              checked={styleLock.lockCamera}
              onChange={(v) => handleOptionChange('lockCamera', v)}
              disabled={!isEnabled}
            />

            <LockOption
              icon={<Sparkles className="w-3.5 h-3.5" />}
              label="Mood & Atmosphere"
              description="Maintain brand mood settings"
              checked={styleLock.lockMood}
              onChange={(v) => handleOptionChange('lockMood', v)}
              disabled={!isEnabled}
            />

            <LockOption
              icon={<Paintbrush className="w-3.5 h-3.5" />}
              label="Artistic Style"
              description="Apply brand artistic direction"
              checked={styleLock.lockArtisticStyle}
              onChange={(v) => handleOptionChange('lockArtisticStyle', v)}
              disabled={!isEnabled}
            />
          </div>
        </motion.div>
      )}
    </div>
  );
}
