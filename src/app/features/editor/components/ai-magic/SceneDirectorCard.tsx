'use client';

import { useState, useCallback, useMemo } from 'react';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { UnifiedCard } from '@/components/ui/UnifiedCard';
import { StyleDNAIndicator } from '../style-dna';
import { SaveRecipeButton } from '../recipes';
import { usePromptEnhancement, enhanceTextPromptWithKeywords } from '@/hooks';
import {
  borderColors,
  backgroundColors,
  textColors,
  featureSelectionStyles,
} from '@/lib/design/tokens';
import type { SceneDirectorSettings } from '../../lib/recipes';

interface SceneDirectorCardProps {
  onGenerate: (imageUrl: string, label?: string) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const ASPECT_RATIOS = ['1:1', '16:9', '9:16', '4:3', '3:4'];

const EXAMPLE_PROMPTS = [
  'A cozy coffee shop at night, rain on windows, warm lights',
  'Cyberpunk city street, neon signs, wet pavement reflections',
  'Peaceful mountain lake at sunrise, mist, golden light',
  'Minimalist product studio with soft shadows',
];

export function SceneDirectorCard({
  onGenerate,
  isLoading,
  setIsLoading,
}: SceneDirectorCardProps) {
  const [description, setDescription] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [error, setError] = useState<string | null>(null);

  // Unified prompt enhancement (combines Brand Kit + Style DNA)
  const { isEnhancementActive, isStyleDNAActive, getStyleKeywords } = usePromptEnhancement();

  // Current settings for recipe saving
  const currentSettings = useMemo((): SceneDirectorSettings => ({
    featureId: 'scene-director',
    description,
    aspectRatio: aspectRatio as '1:1' | '16:9' | '9:16' | '4:3' | '3:4',
  }), [description, aspectRatio]);

  const handleGenerate = useCallback(async () => {
    if (!description.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      // Enhance prompt with combined keywords from all active enhancers
      let enhancedDescription = description;
      if (isEnhancementActive) {
        const keywords = getStyleKeywords();
        enhancedDescription = enhanceTextPromptWithKeywords(description, keywords, 0.8);
      }

      const response = await fetch('/api/ai/scene-director', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: enhancedDescription, aspectRatio }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to direct scene');
      }

      if (data.images?.[0]?.url) {
        onGenerate(data.images[0].url, 'Scene Director');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setIsLoading(false);
    }
  }, [description, aspectRatio, onGenerate, setIsLoading, isEnhancementActive, getStyleKeywords]);

  return (
    <UnifiedCard
      isLoading={isLoading}
      disabled={!description.trim()}
      accentColor="violet"
      data-testid="scene-director-card"
    >
      <UnifiedCard.Controls data-testid="scene-director-controls">
        {/* Description Input */}
        <UnifiedCard.Section label="Describe your scene">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="A cozy coffee shop at night..."
            className={cn(
              'w-full h-24 px-3 py-2 text-sm border rounded-lg resize-none',
              borderColors.primary,
              'focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500'
            )}
            disabled={isLoading}
            data-testid="scene-director-description-input"
          />
        </UnifiedCard.Section>

        {/* Quick Examples */}
        <UnifiedCard.Section label="Quick examples">
          <div className="flex flex-wrap gap-1">
            {EXAMPLE_PROMPTS.map((prompt, i) => (
              <button
                key={i}
                onClick={() => setDescription(prompt)}
                className={cn(
                  'px-2 py-1 text-[10px] rounded-md transition-colors truncate max-w-full',
                  backgroundColors.subtle,
                  'hover:bg-gray-200',
                  textColors.tertiary
                )}
                disabled={isLoading}
                data-testid={`scene-director-example-${i}`}
              >
                {prompt.substring(0, 30)}...
              </button>
            ))}
          </div>
        </UnifiedCard.Section>

        {/* Aspect Ratio */}
        <UnifiedCard.Section label="Aspect Ratio">
          <div className="flex gap-1">
            {ASPECT_RATIOS.map((ratio) => (
              <button
                key={ratio}
                onClick={() => setAspectRatio(ratio)}
                disabled={isLoading}
                className={cn(
                  'flex-1 py-1.5 text-xs font-medium rounded-lg border transition-all',
                  aspectRatio === ratio
                    ? featureSelectionStyles.sceneDirector.selected
                    : featureSelectionStyles.sceneDirector.unselected
                )}
                data-testid={`scene-director-ratio-${ratio}`}
              >
                {ratio}
              </button>
            ))}
          </div>
        </UnifiedCard.Section>
      </UnifiedCard.Controls>

      <UnifiedCard.ErrorDisplay error={error} data-testid="scene-director-error" />

      <UnifiedCard.ActionButton
        onClick={handleGenerate}
        icon={Sparkles}
        loadingText="Directing..."
        data-testid="scene-director-generate-btn"
      >
        Direct Scene
      </UnifiedCard.ActionButton>

      <UnifiedCard.InfoText data-testid="scene-director-info">
        AI analyzes your description, generates, and refines automatically
      </UnifiedCard.InfoText>

      {/* Save Recipe Button */}
      <UnifiedCard.Footer>
        <SaveRecipeButton
          aiFeatureSettings={currentSettings}
          styleDNAKeywords={isEnhancementActive ? getStyleKeywords() : undefined}
          styleDNAStrength={isEnhancementActive ? 0.8 : undefined}
          variant="text"
          size="sm"
          accentColor="violet"
          disabled={!description.trim()}
          data-testid="scene-director-save-recipe-btn"
        />
        {/* Style DNA Indicator - shows when Style DNA specifically is active */}
        {isStyleDNAActive && (
          <StyleDNAIndicator size="sm" />
        )}
      </UnifiedCard.Footer>
    </UnifiedCard>
  );
}






