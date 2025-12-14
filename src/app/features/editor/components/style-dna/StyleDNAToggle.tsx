'use client';

import { motion } from 'framer-motion';
import { Dna, Sliders, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useStyleDNAStore, useActiveStyleDNA, useIsStyleDNAEnabled } from '@/lib/styleDna';
import { useState } from 'react';

export function StyleDNAToggle() {
  const activeStyleDNA = useActiveStyleDNA();
  const isEnabled = useIsStyleDNAEnabled();
  const applicationSettings = useStyleDNAStore((state) => state.applicationSettings);
  const updateApplicationSettings = useStyleDNAStore((state) => state.updateApplicationSettings);

  const [showSettings, setShowSettings] = useState(false);

  const handleToggle = () => {
    updateApplicationSettings({ enabled: !applicationSettings.enabled });
  };

  const canEnable = activeStyleDNA && activeStyleDNA.trainingStatus === 'ready';

  return (
    <div className="space-y-3">
      {/* Main Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={cn(
            'w-8 h-8 rounded-lg flex items-center justify-center transition-all',
            isEnabled
              ? 'bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg shadow-purple-500/30'
              : 'bg-gray-200'
          )}>
            <Dna className={cn('w-4 h-4', isEnabled ? 'text-white' : 'text-gray-500')} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-800">Style DNA</h3>
            <p className="text-xs text-gray-500">
              {isEnabled
                ? `Using "${activeStyleDNA?.name}"`
                : canEnable
                ? 'Click to enable'
                : 'Select a ready DNA'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {canEnable && (
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={cn(
                'p-1.5 rounded-lg transition-colors',
                showSettings
                  ? 'bg-purple-100 text-purple-600'
                  : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              )}
              title="Settings"
              data-testid="style-dna-settings-btn"
            >
              <Sliders className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={handleToggle}
            disabled={!canEnable}
            className={cn(
              'relative w-11 h-6 rounded-full transition-all',
              isEnabled
                ? 'bg-gradient-to-r from-purple-500 to-pink-500'
                : 'bg-gray-300',
              !canEnable && 'opacity-50 cursor-not-allowed'
            )}
            data-testid="style-dna-toggle-btn"
          >
            <motion.div
              animate={{ x: isEnabled ? 20 : 2 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className="absolute top-1 w-4 h-4 bg-white rounded-full shadow"
            />
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && canEnable && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="space-y-3 pt-3 border-t border-purple-200"
        >
          {/* Strength Slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-gray-600">Application Strength</label>
              <span className="text-xs text-purple-600 font-medium">
                {Math.round(applicationSettings.strength * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={applicationSettings.strength * 100}
              onChange={(e) =>
                updateApplicationSettings({ strength: Number(e.target.value) / 100 })
              }
              className="w-full h-1.5 bg-gray-200 rounded-full appearance-none cursor-pointer
                         [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4
                         [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full
                         [&::-webkit-slider-thumb]:bg-gradient-to-r [&::-webkit-slider-thumb]:from-purple-500
                         [&::-webkit-slider-thumb]:to-pink-500 [&::-webkit-slider-thumb]:cursor-pointer
                         [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-purple-500/30"
              data-testid="style-dna-strength-slider"
            />
          </div>

          {/* Application Options */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { key: 'applyColorGrading', label: 'Colors' },
              { key: 'applyLighting', label: 'Lighting' },
              { key: 'applyComposition', label: 'Composition' },
              { key: 'applyAesthetics', label: 'Aesthetics' },
              { key: 'applyKeywords', label: 'Keywords' },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() =>
                  updateApplicationSettings({
                    [key]: !applicationSettings[key as keyof typeof applicationSettings],
                  })
                }
                className={cn(
                  'px-3 py-1.5 text-xs font-medium rounded-lg border transition-all',
                  applicationSettings[key as keyof typeof applicationSettings]
                    ? 'border-purple-500 bg-purple-50 text-purple-700'
                    : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
                )}
                data-testid={`style-dna-apply-${key}`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Info */}
          <div className="flex gap-2 p-2 bg-white/50 rounded-lg">
            <Info className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
            <p className="text-xs text-gray-600">
              Higher strength applies more of the learned style. Toggle individual aspects to fine-tune
              what gets applied.
            </p>
          </div>
        </motion.div>
      )}

      {/* No DNA Selected Warning */}
      {!activeStyleDNA && (
        <div className="flex gap-2 p-2 bg-amber-50 rounded-lg border border-amber-200">
          <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-700">
            Select a Style DNA from the library below to enable style consistency.
          </p>
        </div>
      )}

      {/* Not Ready Warning */}
      {activeStyleDNA && activeStyleDNA.trainingStatus !== 'ready' && (
        <div className="flex gap-2 p-2 bg-blue-50 rounded-lg border border-blue-200">
          <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
          <p className="text-xs text-blue-700">
            Add reference images and click "Extract Style DNA" to analyze patterns.
          </p>
        </div>
      )}
    </div>
  );
}
