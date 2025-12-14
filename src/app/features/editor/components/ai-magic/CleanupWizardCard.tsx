'use client';

import { useState, useCallback, useMemo } from 'react';
import { Eraser, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { UnifiedCard } from '@/components/ui/UnifiedCard';
import { SaveRecipeButton } from '../recipes';
import {
  borderColors,
  textColors,
  semanticColors,
  featureSelectionStyles,
} from '@/lib/design/tokens';
import type { CleanupWizardSettings } from '../../lib/recipes';

interface CleanupWizardCardProps {
  imageUrl: string;
  onGenerate: (imageUrl: string, label?: string) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const CLEANUP_MODES = [
  { id: 'enhance', name: 'Auto Enhance', description: 'Improve quality & clarity', icon: '✨' },
  { id: 'remove', name: 'Remove Object', description: 'Erase unwanted elements', icon: '🗑️' },
  { id: 'fill', name: 'Smart Fill', description: 'Replace area with AI content', icon: '🎨' },
];

export function CleanupWizardCard({
  imageUrl,
  onGenerate,
  isLoading,
  setIsLoading,
}: CleanupWizardCardProps) {
  const [mode, setMode] = useState<'enhance' | 'remove' | 'fill'>('enhance');
  const [fillPrompt, setFillPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Current settings for recipe saving
  const currentSettings = useMemo((): CleanupWizardSettings => ({
    featureId: 'cleanup-wizard',
    mode,
    fillPrompt: mode === 'fill' ? fillPrompt : undefined,
  }), [mode, fillPrompt]);

  const handleCleanup = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // For now, we only support enhance mode without mask
      // Full mask support would require the MaskPainter component
      const response = await fetch('/api/ai/cleanup-wizard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl,
          fillPrompt: mode === 'fill' ? fillPrompt : undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Cleanup failed');
      }

      if (data.images?.[0]?.url) {
        onGenerate(data.images[0].url, 'Cleaned Image');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setIsLoading(false);
    }
  }, [imageUrl, mode, fillPrompt, onGenerate, setIsLoading]);

  return (
    <UnifiedCard
      isLoading={isLoading}
      accentColor="green"
      data-testid="cleanup-wizard-card"
    >
      <UnifiedCard.Preview
        imageUrl={imageUrl}
        aspectRatio="video"
        alt="Image to clean"
        data-testid="cleanup-wizard-preview"
      />

      <UnifiedCard.Controls data-testid="cleanup-wizard-controls">
        {/* Mode Selection */}
        <UnifiedCard.Section label="Cleanup Mode">
          <div className="space-y-1.5">
            {CLEANUP_MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id as 'enhance' | 'remove' | 'fill')}
                disabled={isLoading || (m.id !== 'enhance')} // Only enhance works without mask
                className={cn(
                  'w-full flex items-center gap-2 p-2 rounded-lg border transition-all text-left',
                  mode === m.id
                    ? featureSelectionStyles.cleanup.selected
                    : featureSelectionStyles.cleanup.unselected,
                  m.id !== 'enhance' && semanticColors.disabled.opacity
                )}
                data-testid={`cleanup-wizard-mode-${m.id}`}
              >
                <span className="text-lg">{m.icon}</span>
                <div className="flex-1">
                  <p className="text-xs font-medium">
                    {m.name}
                    {m.id !== 'enhance' && ' (Requires mask)'}
                  </p>
                  <p className={cn('text-[10px]', textColors.muted)}>{m.description}</p>
                </div>
              </button>
            ))}
          </div>
        </UnifiedCard.Section>

        {/* Fill Prompt (only for fill mode) */}
        {mode === 'fill' && (
          <UnifiedCard.Section label="What should fill the area?">
            <input
              type="text"
              value={fillPrompt}
              onChange={(e) => setFillPrompt(e.target.value)}
              placeholder="e.g., brick wall, blue sky, grass"
              className={cn(
                'w-full px-3 py-2 text-sm border rounded-lg',
                borderColors.primary,
                'focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500'
              )}
              disabled={isLoading}
              data-testid="cleanup-wizard-fill-prompt-input"
            />
          </UnifiedCard.Section>
        )}

        {/* Info for mask modes */}
        {mode !== 'enhance' && (
          <div className={cn('p-2 rounded-lg border', semanticColors.warning.bg, semanticColors.warning.border)}>
            <p className={cn('text-xs', semanticColors.warning.text)}>
              💡 Use the mask painter tool from the bottom toolbar for precise object removal.
            </p>
          </div>
        )}
      </UnifiedCard.Controls>

      <UnifiedCard.ErrorDisplay error={error} data-testid="cleanup-wizard-error" />

      <UnifiedCard.ActionButton
        onClick={handleCleanup}
        icon={mode === 'enhance' ? Sparkles : Eraser}
        loadingText="Cleaning..."
        data-testid="cleanup-wizard-generate-btn"
      >
        {mode === 'enhance' ? 'Enhance Image' : 'Clean Up'}
      </UnifiedCard.ActionButton>

      {/* Save Recipe Button */}
      <UnifiedCard.Footer className="justify-end">
        <SaveRecipeButton
          aiFeatureSettings={currentSettings}
          variant="text"
          size="sm"
          accentColor="green"
          data-testid="cleanup-wizard-save-recipe-btn"
        />
      </UnifiedCard.Footer>
    </UnifiedCard>
  );
}






