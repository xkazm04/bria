'use client';

import { useState, useCallback, useMemo } from 'react';
import { Palette } from 'lucide-react';
import { cn } from '@/lib/utils';
import { UnifiedCard } from '@/components/ui/UnifiedCard';
import { StyleDNAIndicator } from '../style-dna';
import { SaveRecipeButton } from '../recipes';
import { usePromptEnhancement, enhanceTextPromptWithKeywords } from '@/hooks';
import {
  borderColors,
  featureSelectionStyles,
} from '@/lib/design/tokens';
import { trackedMoodTransformer, type Artifact } from '@/lib/artifact';
import type { FIBOStructuredPrompt } from '@/lib/types';
import type { MoodTransformerSettings } from '../../lib/recipes';

interface MoodTransformerCardProps {
  imageUrl: string;
  structuredPrompt?: FIBOStructuredPrompt;
  /** Callback with imageUrl, label, and the created artifact */
  onGenerate: (imageUrl: string, label?: string, artifact?: Artifact) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  /** Source artifact ID for provenance tracking */
  sourceArtifactId?: string;
  /** Source canvas for provenance tracking */
  sourceCanvas?: 'A' | 'B';
}

const MOOD_PRESETS = [
  { id: 'cinematic', name: 'Cinematic', icon: '🎬', description: 'Movie-like drama' },
  { id: 'noir', name: 'Film Noir', icon: '🖤', description: '1940s mystery' },
  { id: 'romantic', name: 'Romantic', icon: '💕', description: 'Warm & intimate' },
  { id: 'mysterious', name: 'Mysterious', icon: '🌙', description: 'Dark & enigmatic' },
  { id: 'vibrant', name: 'Vibrant', icon: '🌈', description: 'Bold & colorful' },
  { id: 'vintage', name: 'Vintage', icon: '📷', description: 'Retro film look' },
  { id: 'dreamy', name: 'Dreamy', icon: '☁️', description: 'Soft & ethereal' },
  { id: 'epic', name: 'Epic', icon: '⚔️', description: 'Grand & powerful' },
];

export function MoodTransformerCard({
  imageUrl,
  structuredPrompt,
  onGenerate,
  isLoading,
  setIsLoading,
  sourceArtifactId,
  sourceCanvas,
}: MoodTransformerCardProps) {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [customMood, setCustomMood] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Unified prompt enhancement (combines Brand Kit + Style DNA)
  const {
    isEnhancementActive,
    isStyleDNAActive,
    getStyleKeywords,
  } = usePromptEnhancement();

  // Current settings for recipe saving
  const currentSettings = useMemo((): MoodTransformerSettings => ({
    featureId: 'mood-transformer',
    selectedMood,
    customMood,
  }), [selectedMood, customMood]);

  const handleTransform = useCallback(async () => {
    const mood = selectedMood || customMood.trim();
    if (!mood) return;

    setIsLoading(true);
    setError(null);

    try {
      // Enhance mood with combined keywords from all active enhancers
      let enhancedMood = mood;
      if (isEnhancementActive) {
        const keywords = getStyleKeywords();
        enhancedMood = enhanceTextPromptWithKeywords(mood, keywords, 0.8);
      }

      // Use tracked API that auto-creates artifacts with provenance
      const response = await trackedMoodTransformer(
        imageUrl,
        enhancedMood,
        structuredPrompt,
        {
          sourceArtifactId,
          sourceCanvas,
          tags: isEnhancementActive ? ['enhanced', mood] : [mood],
          label: `Mood: ${mood}`,
        }
      );

      if (!response.success) {
        throw new Error(response.error || 'Mood transformation failed');
      }

      // Result now includes artifact with full provenance
      if (response.images?.[0]) {
        const result = response.images[0];
        onGenerate(result.url, mood, result.artifact);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setIsLoading(false);
    }
  }, [imageUrl, selectedMood, customMood, structuredPrompt, onGenerate, setIsLoading, isEnhancementActive, getStyleKeywords, sourceArtifactId, sourceCanvas]);

  return (
    <UnifiedCard
      isLoading={isLoading}
      disabled={!selectedMood && !customMood.trim()}
      accentColor="orange"
      data-testid="mood-transformer-card"
    >
      <UnifiedCard.Preview
        imageUrl={imageUrl}
        aspectRatio="video"
        alt="Image to transform"
        data-testid="mood-transformer-preview"
      />

      <UnifiedCard.Controls data-testid="mood-transformer-controls">
        {/* Mood Presets */}
        <UnifiedCard.Section label="Choose a mood">
          <div className="grid grid-cols-4 gap-1.5">
            {MOOD_PRESETS.map((mood) => (
              <button
                key={mood.id}
                onClick={() => {
                  setSelectedMood(mood.id);
                  setCustomMood('');
                }}
                disabled={isLoading}
                className={cn(
                  'flex flex-col items-center gap-0.5 p-2 rounded-lg border transition-all',
                  selectedMood === mood.id
                    ? featureSelectionStyles.mood.selected
                    : featureSelectionStyles.mood.unselected
                )}
                title={mood.description}
                data-testid={`mood-transformer-mood-${mood.id}`}
              >
                <span className="text-lg">{mood.icon}</span>
                <span className="text-[9px] font-medium">
                  {mood.name}
                </span>
              </button>
            ))}
          </div>
        </UnifiedCard.Section>

        {/* Custom Mood */}
        <UnifiedCard.Section label="Or describe your own">
          <input
            type="text"
            value={customMood}
            onChange={(e) => {
              setCustomMood(e.target.value);
              setSelectedMood(null);
            }}
            placeholder="e.g., 1970s disco party vibe"
            className={cn(
              'w-full px-3 py-2 text-sm border rounded-lg',
              borderColors.primary,
              'focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500'
            )}
            disabled={isLoading}
            data-testid="mood-transformer-custom-mood-input"
          />
        </UnifiedCard.Section>
      </UnifiedCard.Controls>

      <UnifiedCard.ErrorDisplay error={error} data-testid="mood-transformer-error" />

      <UnifiedCard.ActionButton
        onClick={handleTransform}
        icon={Palette}
        loadingText="Transforming..."
        data-testid="mood-transformer-generate-btn"
      >
        Transform Mood
      </UnifiedCard.ActionButton>

      <UnifiedCard.InfoText data-testid="mood-transformer-info">
        AI adjusts lighting, colors, and atmosphere to match the mood
      </UnifiedCard.InfoText>

      {/* Save Recipe Button */}
      <UnifiedCard.Footer>
        <SaveRecipeButton
          aiFeatureSettings={currentSettings}
          styleDNAKeywords={isEnhancementActive ? getStyleKeywords() : undefined}
          styleDNAStrength={isEnhancementActive ? 0.8 : undefined}
          variant="text"
          size="sm"
          accentColor="orange"
          disabled={!selectedMood && !customMood.trim()}
          data-testid="mood-transformer-save-recipe-btn"
        />
        {/* Style DNA Indicator - shows when Style DNA specifically is active */}
        {isStyleDNAActive && (
          <StyleDNAIndicator size="sm" />
        )}
      </UnifiedCard.Footer>
    </UnifiedCard>
  );
}






