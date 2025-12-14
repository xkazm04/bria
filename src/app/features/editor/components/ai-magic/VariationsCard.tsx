'use client';

import { useState, useCallback, useMemo } from 'react';
import { RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { UnifiedCard } from '@/components/ui/UnifiedCard';
import { StyleDNAIndicator } from '../style-dna';
import { SaveRecipeButton } from '../recipes';
import { usePromptEnhancement } from '@/hooks';
import { featureSelectionStyles } from '@/lib/design/tokens';
import { trackedVariationsGenerator, type Artifact } from '@/lib/artifact';
import type { FIBOStructuredPrompt } from '@/lib/types';
import type { VariationsSettings } from '../../lib/recipes';

interface TrackedResult {
  url: string;
  label: string;
  description: string;
  artifact?: Artifact;
}

interface VariationsCardProps {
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

const VARIATION_CATEGORIES = [
  { id: 'time', name: 'Time of Day', icon: '🕐', description: 'Sunrise to night' },
  { id: 'weather', name: 'Weather', icon: '🌤️', description: 'Sun, rain, snow' },
  { id: 'seasons', name: 'Seasons', icon: '🍂', description: 'Spring to winter' },
  { id: 'styles', name: 'Art Styles', icon: '🎨', description: 'Cinematic, vintage...' },
  { id: 'smart', name: 'Smart Mix', icon: '✨', description: 'Best of everything' },
];

export function VariationsCard({
  imageUrl,
  structuredPrompt,
  onGenerate,
  isLoading,
  setIsLoading,
  sourceArtifactId,
  sourceCanvas,
}: VariationsCardProps) {
  const [category, setCategory] = useState('smart');
  const [count, setCount] = useState<2 | 4 | 6>(6);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<TrackedResult[]>([]);

  // Unified prompt enhancement (combines Brand Kit + Style DNA)
  const { isEnhancementActive, isStyleDNAActive, getStyleKeywords } = usePromptEnhancement();

  // Current settings for recipe saving
  const currentSettings = useMemo((): VariationsSettings => ({
    featureId: 'variations',
    category: category as 'time' | 'weather' | 'seasons' | 'styles' | 'smart',
    count,
  }), [category, count]);

  const handleGenerate = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setResults([]);

    try {
      // Use tracked API that auto-creates artifacts with provenance
      const response = await trackedVariationsGenerator(
        imageUrl,
        category,
        count,
        structuredPrompt,
        {
          sourceArtifactId,
          sourceCanvas,
          tags: isEnhancementActive ? ['enhanced', category] : [category],
        }
      );

      if (!response.success) {
        throw new Error(response.error || 'Variations generation failed');
      }

      // Results now include artifacts with full provenance
      const trackedResults: TrackedResult[] = (response.images || []).map((img) => ({
        url: img.url,
        label: img.label || 'Variation',
        description: img.description || '',
        artifact: img.artifact,
      }));

      setResults(trackedResults);

      // Send first result to canvas with artifact
      if (trackedResults[0]) {
        onGenerate(trackedResults[0].url, trackedResults[0].label, trackedResults[0].artifact);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setIsLoading(false);
    }
  }, [imageUrl, category, count, structuredPrompt, onGenerate, setIsLoading, isEnhancementActive, sourceArtifactId, sourceCanvas]);

  return (
    <UnifiedCard
      isLoading={isLoading}
      accentColor="pink"
      data-testid="variations-card"
    >
      <UnifiedCard.Preview
        imageUrl={imageUrl}
        aspectRatio="video"
        label="Original"
        alt="Source image"
        data-testid="variations-preview"
      />

      <UnifiedCard.Controls data-testid="variations-controls">
        {/* Category Selection */}
        <UnifiedCard.Section label="Variation Type">
          <div className="grid grid-cols-5 gap-1">
            {VARIATION_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                disabled={isLoading}
                className={cn(
                  'flex flex-col items-center gap-0.5 p-2 rounded-lg border transition-all',
                  category === cat.id
                    ? featureSelectionStyles.variations.selected
                    : featureSelectionStyles.variations.unselected
                )}
                title={cat.description}
                data-testid={`variations-category-${cat.id}`}
              >
                <span className="text-base">{cat.icon}</span>
                <span className="text-[8px] font-medium leading-tight text-center">
                  {cat.name}
                </span>
              </button>
            ))}
          </div>
        </UnifiedCard.Section>

        {/* Count Selection */}
        <UnifiedCard.Section label="Number of variations">
          <div className="flex gap-1">
            {([2, 4, 6] as const).map((n) => (
              <button
                key={n}
                onClick={() => setCount(n)}
                disabled={isLoading}
                className={cn(
                  'flex-1 py-1.5 text-xs font-medium rounded-lg border transition-all',
                  count === n
                    ? featureSelectionStyles.variations.selected
                    : featureSelectionStyles.variations.unselected
                )}
                data-testid={`variations-count-${n}`}
              >
                {n}
              </button>
            ))}
          </div>
        </UnifiedCard.Section>
      </UnifiedCard.Controls>

      <UnifiedCard.ResultsGrid
        results={results}
        onSelect={(url, label) => {
          const result = results.find((r) => r.url === url);
          onGenerate(url, label, result?.artifact);
        }}
        columns={3}
        label="Generated Variations"
        showLabels={true}
        data-testid="variations-results"
      />

      <UnifiedCard.ErrorDisplay error={error} data-testid="variations-error" />

      <UnifiedCard.ActionButton
        onClick={handleGenerate}
        icon={RefreshCw}
        loadingText={`Generating ${count} variations...`}
        data-testid="variations-generate-btn"
      >
        Generate {count} Variations
      </UnifiedCard.ActionButton>

      <UnifiedCard.InfoText data-testid="variations-info">
        AI creates diverse versions while preserving your composition
      </UnifiedCard.InfoText>

      {/* Save Recipe Button */}
      <UnifiedCard.Footer>
        <SaveRecipeButton
          aiFeatureSettings={currentSettings}
          styleDNAKeywords={isEnhancementActive ? getStyleKeywords() : undefined}
          styleDNAStrength={isEnhancementActive ? 0.8 : undefined}
          variant="text"
          size="sm"
          accentColor="pink"
          data-testid="variations-save-recipe-btn"
        />
        {/* Style DNA Indicator - shows when Style DNA specifically is active */}
        {isStyleDNAActive && (
          <StyleDNAIndicator size="sm" />
        )}
      </UnifiedCard.Footer>
    </UnifiedCard>
  );
}






