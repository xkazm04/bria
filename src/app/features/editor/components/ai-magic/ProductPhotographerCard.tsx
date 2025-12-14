'use client';

import { useState, useCallback, useMemo } from 'react';
import { Camera, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { UnifiedCard } from '@/components/ui/UnifiedCard';
import { SaveRecipeButton } from '../recipes';
import {
  featureSelectionStyles,
  featureIconColors,
} from '@/lib/design/tokens';
import type { ProductPhotographerSettings } from '../../lib/recipes';

interface ProductPhotographerCardProps {
  imageUrl: string;
  onGenerate: (imageUrl: string, label?: string) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const PRESETS = [
  { id: 'white', name: 'E-commerce White', icon: '⬜', description: 'Clean white background' },
  { id: 'lifestyle', name: 'Lifestyle', icon: '🏠', description: 'Natural setting' },
  { id: 'premium', name: 'Premium Dark', icon: '🖤', description: 'Luxury feel' },
  { id: 'studio', name: 'Studio', icon: '📷', description: 'Professional gradient' },
];

export function ProductPhotographerCard({
  imageUrl,
  onGenerate,
  isLoading,
  setIsLoading,
}: ProductPhotographerCardProps) {
  const [selectedPresets, setSelectedPresets] = useState<string[]>(['white', 'lifestyle', 'premium', 'studio']);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<{ url: string; label: string }[]>([]);

  // Current settings for recipe saving
  const currentSettings = useMemo((): ProductPhotographerSettings => ({
    featureId: 'product-photographer',
    presets: selectedPresets,
  }), [selectedPresets]);

  const togglePreset = useCallback((id: string) => {
    setSelectedPresets(prev =>
      prev.includes(id)
        ? prev.filter(p => p !== id)
        : [...prev, id]
    );
  }, []);

  const handleGenerate = useCallback(async () => {
    if (selectedPresets.length === 0) return;

    setIsLoading(true);
    setError(null);
    setResults([]);

    try {
      const response = await fetch('/api/ai/product-photographer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl, presets: selectedPresets }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate product shots');
      }

      setResults(data.images || []);

      // Send first result to canvas
      if (data.images?.[0]?.url) {
        onGenerate(data.images[0].url, 'Product Shot');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setIsLoading(false);
    }
  }, [imageUrl, selectedPresets, onGenerate, setIsLoading]);

  return (
    <UnifiedCard
      isLoading={isLoading}
      disabled={selectedPresets.length === 0}
      accentColor="blue"
      data-testid="product-photographer-card"
    >
      <UnifiedCard.Preview
        imageUrl={imageUrl}
        aspectRatio="square"
        label="Source Image"
        alt="Product"
        data-testid="product-photographer-preview"
      />

      <UnifiedCard.Controls data-testid="product-photographer-controls">
        {/* Preset Selection */}
        <UnifiedCard.Section label="Background Styles" badge={`${selectedPresets.length} selected`}>
          <div className="grid grid-cols-2 gap-2">
            {PRESETS.map((preset) => {
              const isSelected = selectedPresets.includes(preset.id);
              return (
                <button
                  key={preset.id}
                  onClick={() => togglePreset(preset.id)}
                  disabled={isLoading}
                  className={cn(
                    'flex items-center gap-2 p-2 rounded-lg border transition-all text-left',
                    isSelected
                      ? featureSelectionStyles.product.selected
                      : featureSelectionStyles.product.unselected
                  )}
                  data-testid={`product-photographer-preset-${preset.id}`}
                >
                  <span className="text-lg">{preset.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">
                      {preset.name}
                    </p>
                  </div>
                  {isSelected && (
                    <Check className={cn('w-4 h-4 shrink-0', featureIconColors.product)} />
                  )}
                </button>
              );
            })}
          </div>
        </UnifiedCard.Section>
      </UnifiedCard.Controls>

      <UnifiedCard.ResultsGrid
        results={results}
        onSelect={onGenerate}
        columns={4}
        label="Generated Shots"
        data-testid="product-photographer-results"
      />

      <UnifiedCard.ErrorDisplay error={error} data-testid="product-photographer-error" />

      <UnifiedCard.ActionButton
        onClick={handleGenerate}
        icon={Camera}
        loadingText="Creating shots..."
        data-testid="product-photographer-generate-btn"
      >
        Create {selectedPresets.length} Product Shots
      </UnifiedCard.ActionButton>

      {/* Save Recipe Button */}
      <UnifiedCard.Footer className="justify-end">
        <SaveRecipeButton
          aiFeatureSettings={currentSettings}
          variant="text"
          size="sm"
          accentColor="blue"
          disabled={selectedPresets.length === 0}
          data-testid="product-photographer-save-recipe-btn"
        />
      </UnifiedCard.Footer>
    </UnifiedCard>
  );
}






