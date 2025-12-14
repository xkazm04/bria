'use client';

import { motion } from 'framer-motion';
import { Edit3, Wand2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ToolbarMode = 'edit' | 'fibo';

interface ToolbarModeSwitchProps {
  mode: ToolbarMode;
  onModeChange: (mode: ToolbarMode) => void;
  disabled?: boolean;
}

const MODES = [
  {
    id: 'edit' as const,
    label: 'Edit Mode',
    icon: Edit3,
    description: 'Standard editing tools',
  },
  {
    id: 'fibo' as const,
    label: 'FIBO Mode',
    icon: Wand2,
    description: 'Lighting & camera presets',
  },
];

export function ToolbarModeSwitch({
  mode,
  onModeChange,
  disabled = false,
}: ToolbarModeSwitchProps) {
  return (
    <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg">
      {MODES.map((m) => (
        <button
          key={m.id}
          onClick={() => onModeChange(m.id)}
          disabled={disabled}
          className={cn(
            'relative flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all',
            mode === m.id
              ? 'text-white'
              : 'text-gray-600 hover:text-gray-800'
          )}
          title={m.description}
        >
          {mode === m.id && (
            <motion.div
              layoutId="toolbar-mode-indicator"
              className={cn(
                'absolute inset-0 rounded-md',
                m.id === 'fibo'
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-500'
                  : 'bg-gray-900'
              )}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}
          <m.icon className={cn(
            'relative w-3.5 h-3.5',
            mode === m.id ? 'text-white' : 'text-gray-500'
          )} />
          <span className="relative">{m.label}</span>
        </button>
      ))}
    </div>
  );
}

export default ToolbarModeSwitch;







