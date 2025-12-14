/**
 * Style DNA State Management with Zustand
 *
 * Manages Style DNA configuration, analysis, and application to prompts
 */

import { create } from 'zustand';
import type {
  StyleDNAStore,
  StyleDNA,
  ReferenceImageAnalysis,
  StyleDNAApplicationSettings,
} from './types';
import {
  DEFAULT_APPLICATION_SETTINGS,
  DEFAULT_COLOR_GRADING,
  DEFAULT_COMPOSITION,
  DEFAULT_LIGHTING_TENDENCY,
  DEFAULT_AESTHETIC_CHOICE,
} from './types';
import type { FIBOStructuredPrompt } from '../types';
import { analyzeReferenceImage, recomputeAggregatedPatterns } from './extraction';

// ==================== Storage Keys ====================

const STORAGE_KEY = 'bria-style-dnas';
const SETTINGS_KEY = 'bria-style-dna-settings';

// ==================== Utility Functions ====================

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

function createEmptyStyleDNA(name: string, description?: string): StyleDNA {
  const now = Date.now();
  return {
    id: generateId(),
    name,
    description,
    referenceImages: [],
    aggregatedPatterns: {
      colorGrading: DEFAULT_COLOR_GRADING,
      composition: DEFAULT_COMPOSITION,
      lighting: DEFAULT_LIGHTING_TENDENCY,
      aesthetics: DEFAULT_AESTHETIC_CHOICE,
    },
    templatePrompt: {},
    consistencyKeywords: [],
    avoidKeywords: [],
    overallConfidence: 0,
    isActive: false,
    createdAt: now,
    updatedAt: now,
    trainingStatus: 'draft',
  };
}

// ==================== Initial State ====================

const initialState = {
  styleDNAs: [],
  activeStyleDNAId: null,
  applicationSettings: { ...DEFAULT_APPLICATION_SETTINGS },
  analysisQueue: null,
};

// ==================== Store ====================

export const useStyleDNAStore = create<StyleDNAStore>((set, get) => ({
  ...initialState,

  // ==================== Style DNA CRUD ====================

  createStyleDNA: (name, description) => {
    const newDna = createEmptyStyleDNA(name, description);

    set((state) => ({
      styleDNAs: [...state.styleDNAs, newDna],
    }));

    get().saveToStorage();
    return newDna.id;
  },

  updateStyleDNA: (id, updates) => {
    set((state) => ({
      styleDNAs: state.styleDNAs.map((dna) =>
        dna.id === id
          ? { ...dna, ...updates, updatedAt: Date.now() }
          : dna
      ),
    }));
    get().saveToStorage();
  },

  deleteStyleDNA: (id) => {
    set((state) => ({
      styleDNAs: state.styleDNAs.filter((dna) => dna.id !== id),
      activeStyleDNAId: state.activeStyleDNAId === id ? null : state.activeStyleDNAId,
    }));
    get().saveToStorage();
  },

  duplicateStyleDNA: (id, newName) => {
    const original = get().styleDNAs.find((dna) => dna.id === id);
    if (!original) return '';

    const now = Date.now();
    const duplicate: StyleDNA = {
      ...original,
      id: generateId(),
      name: newName,
      isActive: false,
      createdAt: now,
      updatedAt: now,
      referenceImages: original.referenceImages.map((img) => ({
        ...img,
        id: generateId(),
      })),
    };

    set((state) => ({
      styleDNAs: [...state.styleDNAs, duplicate],
    }));

    get().saveToStorage();
    return duplicate.id;
  },

  // ==================== Reference Images ====================

  addReferenceImages: (styleDnaId, imageUrls) => {
    const newImages: ReferenceImageAnalysis[] = imageUrls.map((url) => ({
      id: generateId(),
      imageUrl: url,
      uploadedAt: Date.now(),
      structuredPrompt: {} as FIBOStructuredPrompt,
      colorGrading: DEFAULT_COLOR_GRADING,
      composition: {},
      lighting: {},
      aesthetics: {},
      extractedKeywords: [],
      confidence: 0,
    }));

    set((state) => ({
      styleDNAs: state.styleDNAs.map((dna) =>
        dna.id === styleDnaId
          ? {
              ...dna,
              referenceImages: [...dna.referenceImages, ...newImages],
              updatedAt: Date.now(),
              trainingStatus: 'draft' as const,
            }
          : dna
      ),
    }));

    get().saveToStorage();
  },

  removeReferenceImage: (styleDnaId, imageId) => {
    set((state) => ({
      styleDNAs: state.styleDNAs.map((dna) =>
        dna.id === styleDnaId
          ? {
              ...dna,
              referenceImages: dna.referenceImages.filter((img) => img.id !== imageId),
              updatedAt: Date.now(),
            }
          : dna
      ),
    }));

    // Recompute patterns after removing image
    const dna = get().styleDNAs.find((d) => d.id === styleDnaId);
    if (dna && dna.referenceImages.length > 0) {
      get().recomputeAggregatedPatterns(styleDnaId);
    }

    get().saveToStorage();
  },

  analyzeReferenceImage: async (styleDnaId, imageUrl) => {
    const analysis = await analyzeReferenceImage(imageUrl);

    if (analysis) {
      set((state) => ({
        styleDNAs: state.styleDNAs.map((dna) =>
          dna.id === styleDnaId
            ? {
                ...dna,
                referenceImages: dna.referenceImages.map((img) =>
                  img.imageUrl === imageUrl
                    ? { ...img, ...analysis }
                    : img
                ),
                updatedAt: Date.now(),
              }
            : dna
        ),
      }));
      get().saveToStorage();
    }

    return analysis;
  },

  // ==================== Analysis ====================

  startAnalysis: async (styleDnaId) => {
    const dna = get().styleDNAs.find((d) => d.id === styleDnaId);
    if (!dna || dna.referenceImages.length === 0) return;

    // Update status to analyzing
    set((state) => ({
      styleDNAs: state.styleDNAs.map((d) =>
        d.id === styleDnaId
          ? { ...d, trainingStatus: 'analyzing' as const, updatedAt: Date.now() }
          : d
      ),
      analysisQueue: {
        styleDnaId,
        imageUrls: dna.referenceImages.map((r) => r.imageUrl),
        status: 'processing' as const,
        progress: 0,
      },
    }));

    try {
      const analyzedImages: ReferenceImageAnalysis[] = [];

      for (let i = 0; i < dna.referenceImages.length; i++) {
        const ref = dna.referenceImages[i];

        // Check if already analyzed
        if (ref.confidence > 0) {
          analyzedImages.push(ref);
          continue;
        }

        // Update progress
        set((state) => ({
          analysisQueue: state.analysisQueue
            ? {
                ...state.analysisQueue,
                progress: (i / dna.referenceImages.length) * 100,
              }
            : null,
        }));

        const analysis = await analyzeReferenceImage(ref.imageUrl);
        if (analysis) {
          analyzedImages.push(analysis);

          // Update the specific image
          set((state) => ({
            styleDNAs: state.styleDNAs.map((d) =>
              d.id === styleDnaId
                ? {
                    ...d,
                    referenceImages: d.referenceImages.map((img) =>
                      img.id === ref.id ? { ...img, ...analysis } : img
                    ),
                  }
                : d
            ),
          }));
        } else {
          analyzedImages.push(ref);
        }
      }

      // Recompute aggregated patterns
      const updatedDna = get().styleDNAs.find((d) => d.id === styleDnaId);
      if (updatedDna) {
        const aggregatedPatterns = recomputeAggregatedPatterns({
          ...updatedDna,
          referenceImages: analyzedImages,
        });

        // Extract consistency keywords
        const allKeywords: string[] = [];
        const keywordCounts: Record<string, number> = {};
        for (const img of analyzedImages) {
          for (const kw of img.extractedKeywords) {
            allKeywords.push(kw);
            keywordCounts[kw] = (keywordCounts[kw] || 0) + 1;
          }
        }
        const threshold = Math.max(1, Math.ceil(analyzedImages.length * 0.3));
        const consistencyKeywords = Object.entries(keywordCounts)
          .filter(([, count]) => count >= threshold)
          .sort((a, b) => b[1] - a[1])
          .map(([kw]) => kw);

        // Calculate overall confidence
        const overallConfidence = analyzedImages.length > 0
          ? analyzedImages.reduce((sum, a) => sum + a.confidence, 0) / analyzedImages.length
          : 0;

        // Create template prompt from best analysis
        const bestAnalysis = analyzedImages.reduce((best, current) =>
          current.confidence > best.confidence ? current : best,
          analyzedImages[0]
        );

        const templatePrompt = bestAnalysis
          ? {
              lighting: bestAnalysis.structuredPrompt.lighting,
              photographic_characteristics: bestAnalysis.structuredPrompt.photographic_characteristics,
              aesthetics: bestAnalysis.structuredPrompt.aesthetics,
              artistic_style: bestAnalysis.structuredPrompt.artistic_style,
              style_medium: bestAnalysis.structuredPrompt.style_medium,
            }
          : {};

        set((state) => ({
          styleDNAs: state.styleDNAs.map((d) =>
            d.id === styleDnaId
              ? {
                  ...d,
                  referenceImages: analyzedImages,
                  aggregatedPatterns,
                  templatePrompt,
                  consistencyKeywords,
                  overallConfidence,
                  trainingStatus: 'ready' as const,
                  updatedAt: Date.now(),
                }
              : d
          ),
          analysisQueue: null,
        }));
      }
    } catch (error) {
      console.error('Analysis failed:', error);
      set((state) => ({
        styleDNAs: state.styleDNAs.map((d) =>
          d.id === styleDnaId
            ? {
                ...d,
                trainingStatus: 'error' as const,
                errorMessage: error instanceof Error ? error.message : 'Analysis failed',
                updatedAt: Date.now(),
              }
            : d
        ),
        analysisQueue: null,
      }));
    }

    get().saveToStorage();
  },

  cancelAnalysis: () => {
    const queue = get().analysisQueue;
    if (queue) {
      set((state) => ({
        styleDNAs: state.styleDNAs.map((d) =>
          d.id === queue.styleDnaId
            ? { ...d, trainingStatus: 'draft' as const, updatedAt: Date.now() }
            : d
        ),
        analysisQueue: null,
      }));
    }
    get().saveToStorage();
  },

  recomputeAggregatedPatterns: (styleDnaId) => {
    const dna = get().styleDNAs.find((d) => d.id === styleDnaId);
    if (!dna) return;

    const aggregatedPatterns = recomputeAggregatedPatterns(dna);

    set((state) => ({
      styleDNAs: state.styleDNAs.map((d) =>
        d.id === styleDnaId
          ? { ...d, aggregatedPatterns, updatedAt: Date.now() }
          : d
      ),
    }));

    get().saveToStorage();
  },

  // ==================== Active Style DNA ====================

  setActiveStyleDNA: (id) => {
    set((state) => ({
      styleDNAs: state.styleDNAs.map((dna) => ({
        ...dna,
        isActive: dna.id === id,
      })),
      activeStyleDNAId: id,
    }));
    get().saveToStorage();
  },

  getActiveStyleDNA: () => {
    const state = get();
    return state.styleDNAs.find((dna) => dna.id === state.activeStyleDNAId) || null;
  },

  // ==================== Application Settings ====================

  updateApplicationSettings: (settings) => {
    set((state) => ({
      applicationSettings: { ...state.applicationSettings, ...settings },
    }));
    get().saveToStorage();
  },

  // ==================== Apply Style DNA to Prompt ====================

  applyStyleDNAToPrompt: (prompt) => {
    const state = get();
    const activeDna = state.getActiveStyleDNA();
    const settings = state.applicationSettings;

    // If no active DNA or not enabled, return original
    if (!activeDna || !settings.enabled || activeDna.trainingStatus !== 'ready') {
      return prompt;
    }

    let result = { ...prompt };
    const patterns = activeDna.aggregatedPatterns;
    const strength = settings.strength;

    // Apply color grading influence
    if (settings.applyColorGrading && patterns.colorGrading) {
      const colorInfluence = [];
      if (patterns.colorGrading.contrast !== 'medium') {
        colorInfluence.push(`${patterns.colorGrading.contrast} contrast`);
      }
      if (patterns.colorGrading.saturation !== 'natural') {
        colorInfluence.push(`${patterns.colorGrading.saturation} saturation`);
      }

      if (colorInfluence.length > 0) {
        const currentScheme = result.aesthetics?.color_scheme || '';
        result.aesthetics = {
          ...result.aesthetics,
          color_scheme: currentScheme
            ? `${currentScheme}, ${colorInfluence.join(', ')}`
            : colorInfluence.join(', '),
        };
      }
    }

    // Apply lighting
    if (settings.applyLighting && patterns.lighting && activeDna.templatePrompt.lighting) {
      if (strength >= 0.5) {
        result.lighting = {
          ...result.lighting,
          conditions: activeDna.templatePrompt.lighting.conditions || result.lighting?.conditions || 'natural',
          direction: activeDna.templatePrompt.lighting.direction || result.lighting?.direction || 'front',
          shadows: activeDna.templatePrompt.lighting.shadows || result.lighting?.shadows || 'soft',
        };
      }
    }

    // Apply composition (affects photographic characteristics)
    if (settings.applyComposition && patterns.composition) {
      if (patterns.composition.dominantComposition) {
        result.aesthetics = {
          ...result.aesthetics,
          composition: patterns.composition.dominantComposition as typeof result.aesthetics.composition,
        };
      }
    }

    // Apply aesthetics
    if (settings.applyAesthetics && patterns.aesthetics) {
      if (patterns.aesthetics.overallMood && patterns.aesthetics.overallMood !== 'neutral') {
        result.aesthetics = {
          ...result.aesthetics,
          mood_atmosphere: patterns.aesthetics.overallMood as typeof result.aesthetics.mood_atmosphere,
        };
      }

      // Apply color temperature influence
      if (patterns.aesthetics.colorTemperature && patterns.aesthetics.colorTemperature !== 'neutral') {
        const currentScheme = result.aesthetics?.color_scheme || '';
        if (!currentScheme.includes(patterns.aesthetics.colorTemperature)) {
          result.aesthetics = {
            ...result.aesthetics,
            color_scheme: currentScheme
              ? `${currentScheme}, ${patterns.aesthetics.colorTemperature} tones`
              : `${patterns.aesthetics.colorTemperature} tones`,
          };
        }
      }
    }

    // Apply artistic style from template
    if (settings.applyAesthetics && activeDna.templatePrompt.artistic_style && strength >= 0.7) {
      result.artistic_style = activeDna.templatePrompt.artistic_style;
    }

    if (settings.applyAesthetics && activeDna.templatePrompt.style_medium && strength >= 0.7) {
      result.style_medium = activeDna.templatePrompt.style_medium;
    }

    // Apply consistency keywords to context
    if (settings.applyKeywords && activeDna.consistencyKeywords.length > 0) {
      const keywordsToAdd = activeDna.consistencyKeywords
        .slice(0, Math.ceil(activeDna.consistencyKeywords.length * strength));
      if (keywordsToAdd.length > 0) {
        const keywordsStr = keywordsToAdd.join(', ');
        result.context = result.context
          ? `${result.context}, ${keywordsStr}`
          : keywordsStr;
      }
    }

    return result;
  },

  getStyleDNANegativeKeywords: () => {
    const activeDna = get().getActiveStyleDNA();
    return activeDna?.avoidKeywords || [];
  },

  // ==================== Persistence ====================

  loadFromStorage: () => {
    if (typeof window === 'undefined') return;

    try {
      const storedDnas = localStorage.getItem(STORAGE_KEY);
      const storedSettings = localStorage.getItem(SETTINGS_KEY);

      if (storedDnas) {
        const parsed = JSON.parse(storedDnas);
        set({
          styleDNAs: parsed.styleDNAs || [],
          activeStyleDNAId: parsed.activeStyleDNAId || null,
        });
      }

      if (storedSettings) {
        const parsedSettings = JSON.parse(storedSettings);
        set({
          applicationSettings: { ...DEFAULT_APPLICATION_SETTINGS, ...parsedSettings },
        });
      }
    } catch (error) {
      console.error('Failed to load style DNAs from storage:', error);
    }
  },

  saveToStorage: () => {
    if (typeof window === 'undefined') return;

    try {
      const state = get();

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          styleDNAs: state.styleDNAs,
          activeStyleDNAId: state.activeStyleDNAId,
        })
      );

      localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.applicationSettings));
    } catch (error) {
      console.error('Failed to save style DNAs to storage:', error);
    }
  },

  exportStyleDNA: (id) => {
    const dna = get().styleDNAs.find((d) => d.id === id);
    if (!dna) return '';
    return JSON.stringify(dna, null, 2);
  },

  importStyleDNA: (json) => {
    try {
      const dna = JSON.parse(json) as StyleDNA;

      // Validate required fields
      if (!dna.name) {
        throw new Error('Invalid Style DNA format');
      }

      // Generate new IDs to avoid conflicts
      const newId = generateId();
      const now = Date.now();

      const importedDna: StyleDNA = {
        ...dna,
        id: newId,
        isActive: false,
        createdAt: now,
        updatedAt: now,
        referenceImages: (dna.referenceImages || []).map((img) => ({
          ...img,
          id: generateId(),
        })),
      };

      set((state) => ({
        styleDNAs: [...state.styleDNAs, importedDna],
      }));

      get().saveToStorage();
      return newId;
    } catch (error) {
      console.error('Failed to import Style DNA:', error);
      return null;
    }
  },

  // ==================== Reset ====================

  reset: () => {
    set(initialState);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(SETTINGS_KEY);
    }
  },
}));

// ==================== Selector Hooks ====================

export const useActiveStyleDNA = () => {
  return useStyleDNAStore((state) => {
    return state.styleDNAs.find((dna) => dna.id === state.activeStyleDNAId) || null;
  });
};

export const useStyleDNAs = () => {
  return useStyleDNAStore((state) => state.styleDNAs);
};

export const useStyleDNAApplicationSettings = () => {
  return useStyleDNAStore((state) => state.applicationSettings);
};

export const useIsStyleDNAEnabled = () => {
  return useStyleDNAStore((state) =>
    state.applicationSettings.enabled &&
    state.activeStyleDNAId !== null &&
    state.styleDNAs.find((d) => d.id === state.activeStyleDNAId)?.trainingStatus === 'ready'
  );
};

export const useAnalysisProgress = () => {
  return useStyleDNAStore((state) => state.analysisQueue);
};
