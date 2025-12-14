'use client';

import { Palette, Camera, Sun, Sparkles, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { StyleDNA } from '@/lib/styleDna';

interface StyleDNAPatternPreviewProps {
  dna: StyleDNA;
}

export function StyleDNAPatternPreview({ dna }: StyleDNAPatternPreviewProps) {
  const { aggregatedPatterns, templatePrompt } = dna;

  const sections = [
    {
      id: 'color',
      title: 'Color Grading',
      icon: Palette,
      iconColor: 'text-pink-500',
      bgColor: 'bg-pink-50',
      items: [
        { label: 'Contrast', value: aggregatedPatterns.colorGrading.contrast },
        { label: 'Saturation', value: aggregatedPatterns.colorGrading.saturation },
        { label: 'Shadows', value: aggregatedPatterns.colorGrading.shadows },
        { label: 'Highlights', value: aggregatedPatterns.colorGrading.highlights },
      ],
    },
    {
      id: 'lighting',
      title: 'Lighting',
      icon: Sun,
      iconColor: 'text-amber-500',
      bgColor: 'bg-amber-50',
      items: [
        { label: 'Source', value: aggregatedPatterns.lighting.primaryLightSource },
        { label: 'Style', value: aggregatedPatterns.lighting.lightingStyle },
        { label: 'Direction', value: aggregatedPatterns.lighting.direction },
        { label: 'Shadows', value: aggregatedPatterns.lighting.shadowCharacter },
      ],
    },
    {
      id: 'composition',
      title: 'Composition',
      icon: Camera,
      iconColor: 'text-blue-500',
      bgColor: 'bg-blue-50',
      items: [
        { label: 'Type', value: aggregatedPatterns.composition.dominantComposition },
        { label: 'Placement', value: aggregatedPatterns.composition.subjectPlacement },
        { label: 'Neg. Space', value: aggregatedPatterns.composition.negativeSpace },
        { label: 'Balance', value: aggregatedPatterns.composition.frameBalance },
      ],
    },
    {
      id: 'aesthetics',
      title: 'Aesthetics',
      icon: Sparkles,
      iconColor: 'text-purple-500',
      bgColor: 'bg-purple-50',
      items: [
        { label: 'Temperature', value: aggregatedPatterns.aesthetics.colorTemperature },
        { label: 'Mood', value: aggregatedPatterns.aesthetics.overallMood },
        { label: 'Detail', value: aggregatedPatterns.aesthetics.detailLevel },
        { label: 'Texture', value: aggregatedPatterns.aesthetics.texturePreference },
      ],
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-purple-500" />
          Learned Patterns
        </h4>
        <span className="px-2 py-0.5 text-[10px] font-medium text-green-600 bg-green-100 rounded-full">
          {Math.round(dna.overallConfidence * 100)}% confidence
        </span>
      </div>

      {/* Pattern Grid */}
      <div className="grid grid-cols-2 gap-2">
        {sections.map((section) => (
          <div
            key={section.id}
            className={cn('p-2.5 rounded-lg', section.bgColor)}
          >
            <div className="flex items-center gap-1.5 mb-2">
              <section.icon className={cn('w-3.5 h-3.5', section.iconColor)} />
              <span className="text-xs font-medium text-gray-700">{section.title}</span>
            </div>
            <div className="space-y-1">
              {section.items.slice(0, 3).map((item) => (
                <div key={item.label} className="flex justify-between text-[10px]">
                  <span className="text-gray-500">{item.label}</span>
                  <span className="font-medium text-gray-700 truncate ml-2 max-w-[60%] text-right">
                    {item.value || 'N/A'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Dominant Colors */}
      {aggregatedPatterns.aesthetics.dominantColors.length > 0 && (
        <div className="p-2.5 bg-gray-50 rounded-lg">
          <h5 className="text-xs font-medium text-gray-700 mb-2">Dominant Colors</h5>
          <div className="flex items-center gap-2">
            {aggregatedPatterns.aesthetics.dominantColors.slice(0, 5).map((color, i) => (
              <span
                key={i}
                className="px-2 py-1 text-xs font-medium bg-white border border-gray-200 rounded"
              >
                {color}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Style Info */}
      {(templatePrompt.artistic_style || templatePrompt.style_medium) && (
        <div className="p-2.5 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg">
          <h5 className="text-xs font-medium text-gray-700 mb-2">Style Profile</h5>
          <div className="flex flex-wrap gap-2">
            {templatePrompt.artistic_style && (
              <span className="px-2 py-1 text-xs font-medium text-purple-700 bg-purple-100 rounded-full">
                {templatePrompt.artistic_style}
              </span>
            )}
            {templatePrompt.style_medium && (
              <span className="px-2 py-1 text-xs font-medium text-pink-700 bg-pink-100 rounded-full">
                {templatePrompt.style_medium}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Info */}
      <div className="flex gap-2 p-2 bg-white rounded-lg border border-gray-200">
        <Info className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
        <p className="text-[10px] text-gray-500">
          These patterns were extracted from {dna.referenceImages.length} reference images and
          will be applied to all AI generations when Style DNA is enabled.
        </p>
      </div>
    </div>
  );
}
