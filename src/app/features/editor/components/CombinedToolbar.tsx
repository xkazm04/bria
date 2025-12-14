'use client';

import { useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BottomToolbar, type ToolId } from './BottomToolbar';
import { FiboToolbar, type FiboToolbarSettings } from './FiboToolbar';
import { ToolbarModeSwitch, type ToolbarMode } from './ToolbarModeSwitch';

interface CombinedToolbarProps {
  // Edit mode props
  activeTool: ToolId | '';
  onToolChange: (tool: ToolId) => void;
  
  // FIBO mode props
  fiboSettings: FiboToolbarSettings;
  onFiboSettingsChange: (settings: FiboToolbarSettings) => void;
  onFiboApply: () => void;
  
  // Common props
  disabled: boolean;
  isProcessing: boolean;
}

export function CombinedToolbar({
  activeTool,
  onToolChange,
  fiboSettings,
  onFiboSettingsChange,
  onFiboApply,
  disabled,
  isProcessing,
}: CombinedToolbarProps) {
  const [mode, setMode] = useState<ToolbarMode>('edit');

  const handleModeChange = useCallback((newMode: ToolbarMode) => {
    setMode(newMode);
  }, []);

  return (
    <div className="border-t border-gray-200 bg-white">
      {/* Mode Switcher */}
      <div className="flex items-center justify-center py-2 border-b border-gray-100">
        <ToolbarModeSwitch
          mode={mode}
          onModeChange={handleModeChange}
          disabled={disabled || isProcessing}
        />
      </div>

      {/* Toolbar Content */}
      <AnimatePresence mode="wait">
        {mode === 'edit' ? (
          <motion.div
            key="edit"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
          >
            <BottomToolbar
              activeTool={activeTool}
              onToolChange={onToolChange}
              disabled={disabled}
            />
          </motion.div>
        ) : (
          <motion.div
            key="fibo"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
          >
            <FiboToolbar
              settings={fiboSettings}
              onSettingsChange={onFiboSettingsChange}
              onApply={onFiboApply}
              disabled={disabled}
              isProcessing={isProcessing}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CombinedToolbar;







