'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  X,
  Users,
  Layers,
  Settings,
  Home,
  Wand2,
  Save,
  Download,
  Share2,
  ChevronLeft,
  Info,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import {
  InfiniteCanvas,
  CharacterPanel,
  useInfiniteCanvasStore,
  useArtboardsArray,
  useActiveArtboard,
} from '@/app/features/infinite-canvas';
import { KeyboardShortcutsOverlay } from '@/app/features/editor/components';
import {
  suggestCompositeFromLayout,
  generateCompositeInstructions,
  extractLightingInfo,
  extractPerspectiveInfo,
} from '@/app/features/infinite-canvas/lib/spatialContext';

export default function InfiniteCanvasEditor() {
  const [showCharacterPanel, setShowCharacterPanel] = useState(false);
  const [showInfoPanel, setShowInfoPanel] = useState(false);
  const [isCompositing, setIsCompositing] = useState(false);
  const [compositeError, setCompositeError] = useState<string | null>(null);

  const {
    isProcessing,
    setProcessing,
    setError,
    setArtboardImage,
    addArtboard,
    setArtboardStatus,
    spatialRelationships,
    updateSpatialRelationships,
    addConnection,
  } = useInfiniteCanvasStore();

  const artboards = useArtboardsArray();
  const activeArtboard = useActiveArtboard();

  // Update spatial relationships periodically
  useEffect(() => {
    updateSpatialRelationships();
  }, [artboards.length, updateSpatialRelationships]);

  // Handle composite request
  const handleCompositeRequest = useCallback(
    async (characterId: string, backgroundId: string) => {
      const character = artboards.find((a) => a.id === characterId);
      const background = artboards.find((a) => a.id === backgroundId);

      if (!character?.image || !background?.image) {
        setCompositeError('Both character and background must have images');
        return;
      }

      setIsCompositing(true);
      setCompositeError(null);
      setProcessing(true, null, 'Compositing...');

      try {
        // Build composite context
        const context = suggestCompositeFromLayout(artboards, spatialRelationships);

        if (!context) {
          throw new Error('Could not determine composite context');
        }

        // Get lighting and perspective info
        const lightingInfo = extractLightingInfo(background.structuredPrompt);
        const perspectiveInfo = extractPerspectiveInfo(background.structuredPrompt);

        // Call composite API
        const response = await fetch('/api/canvas/composite', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            characterImage: character.image,
            backgroundImage: background.image,
            targetPosition: context.targetPosition
              ? {
                  x: context.targetPosition.x / background.size.width,
                  y: context.targetPosition.y / background.size.height,
                }
              : { x: 0.5, y: 0.5 },
            scaleRatio: context.scaleRatio || 0.5,
            matchLighting: true,
            matchPerspective: true,
            lightingDescription: `${lightingInfo.conditions} lighting from ${lightingInfo.direction}`,
            perspectiveDescription: `${perspectiveInfo.angle} view`,
            characterDescription: character.metadata.label,
          }),
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || 'Composite failed');
        }

        // Create output artboard with the result
        const outputId = addArtboard({
          position: {
            x: background.transform.position.x + background.size.width + 100,
            y: background.transform.position.y,
          },
          size: background.size,
          role: 'output',
          label: `Composite: ${character.metadata.label} + ${background.metadata.label}`,
        });

        if (result.compositeUrl) {
          setArtboardImage(outputId, result.compositeUrl, 'AI Composite');
        }

        // Add connections to show the composite relationship
        addConnection(characterId, outputId, 'composite');
        addConnection(backgroundId, outputId, 'composite');

      } catch (error) {
        console.error('Composite error:', error);
        setCompositeError(
          error instanceof Error ? error.message : 'Composite operation failed'
        );
      } finally {
        setIsCompositing(false);
        setProcessing(false);
      }
    },
    [artboards, spatialRelationships, setProcessing, setArtboardImage, addArtboard, addConnection]
  );

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-4">
          <Link
            href="/editor/light"
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            data-testid="back-to-editor-link"
          >
            <ChevronLeft className="w-5 h-5" />
            <span className="text-sm font-medium">Back to Editor</span>
          </Link>
          <div className="w-px h-6 bg-gray-200" />
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-500" />
            <h1 className="font-semibold text-gray-800">Infinite Canvas</h1>
            <span className="px-2 py-0.5 text-xs bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full">
              Beta
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Artboard Count */}
          <div className="px-3 py-1.5 text-sm text-gray-600 bg-gray-100 rounded-lg">
            {artboards.length} artboard{artboards.length !== 1 ? 's' : ''}
          </div>

          {/* Info Button */}
          <button
            onClick={() => setShowInfoPanel(!showInfoPanel)}
            className={cn(
              'p-2 rounded-lg transition-colors',
              showInfoPanel
                ? 'bg-blue-100 text-blue-600'
                : 'text-gray-600 hover:bg-gray-100'
            )}
            data-testid="info-panel-toggle-btn"
          >
            <Info className="w-5 h-5" />
          </button>

          {/* Character Panel Toggle */}
          <button
            onClick={() => setShowCharacterPanel(!showCharacterPanel)}
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-lg transition-colors',
              showCharacterPanel
                ? 'bg-purple-100 text-purple-600'
                : 'text-gray-600 hover:bg-gray-100'
            )}
            data-testid="character-panel-toggle-btn"
          >
            <Users className="w-5 h-5" />
            <span className="text-sm font-medium">Characters</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Infinite Canvas */}
        <div className="flex-1">
          <InfiniteCanvas
            onCompositeRequest={handleCompositeRequest}
          />
        </div>

        {/* Info Panel */}
        <AnimatePresence>
          {showInfoPanel && (
            <motion.div
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              className="w-80 bg-white border-l border-gray-200 p-4 overflow-y-auto"
              data-testid="info-panel"
            >
              <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-500" />
                Spatial AI Canvas
              </h2>

              <div className="space-y-4">
                {/* Feature Description */}
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4">
                  <h3 className="font-medium text-gray-800 mb-2">
                    How It Works
                  </h3>
                  <ul className="text-sm text-gray-600 space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-purple-500 text-white text-xs flex items-center justify-center shrink-0 mt-0.5">
                        1
                      </span>
                      Create artboards and assign roles (Character, Background, etc.)
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-purple-500 text-white text-xs flex items-center justify-center shrink-0 mt-0.5">
                        2
                      </span>
                      Position them spatially to indicate creative intent
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-purple-500 text-white text-xs flex items-center justify-center shrink-0 mt-0.5">
                        3
                      </span>
                      AI detects relationships and suggests composites
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-purple-500 text-white text-xs flex items-center justify-center shrink-0 mt-0.5">
                        4
                      </span>
                      One-click to auto-composite with matched lighting & perspective
                    </li>
                  </ul>
                </div>

                {/* Keyboard Shortcuts */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <h3 className="font-medium text-gray-800 mb-2">
                    Keyboard Shortcuts
                  </h3>
                  <div className="text-sm text-gray-600 space-y-1.5">
                    <div className="flex justify-between">
                      <span>Select Tool</span>
                      <kbd className="px-1.5 py-0.5 bg-gray-200 rounded text-xs">V</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span>Pan Tool</span>
                      <kbd className="px-1.5 py-0.5 bg-gray-200 rounded text-xs">H</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span>Add Artboard</span>
                      <kbd className="px-1.5 py-0.5 bg-gray-200 rounded text-xs">A</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span>Connect</span>
                      <kbd className="px-1.5 py-0.5 bg-gray-200 rounded text-xs">C</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span>Zoom In</span>
                      <kbd className="px-1.5 py-0.5 bg-gray-200 rounded text-xs">Ctrl +</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span>Zoom Out</span>
                      <kbd className="px-1.5 py-0.5 bg-gray-200 rounded text-xs">Ctrl -</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span>Zoom to Fit</span>
                      <kbd className="px-1.5 py-0.5 bg-gray-200 rounded text-xs">Ctrl 0</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span>Toggle Pan</span>
                      <kbd className="px-1.5 py-0.5 bg-gray-200 rounded text-xs">Space</kbd>
                    </div>
                  </div>
                </div>

                {/* Artboard Roles */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <h3 className="font-medium text-gray-800 mb-2">
                    Artboard Roles
                  </h3>
                  <div className="text-sm space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-purple-500" />
                      <span className="text-gray-700">Character</span>
                      <span className="text-gray-400 text-xs ml-auto">Primary subject</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-green-500" />
                      <span className="text-gray-700">Background</span>
                      <span className="text-gray-400 text-xs ml-auto">Scene/environment</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-amber-500" />
                      <span className="text-gray-700">Prop</span>
                      <span className="text-gray-400 text-xs ml-auto">Object to add</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-indigo-500" />
                      <span className="text-gray-700">Reference</span>
                      <span className="text-gray-400 text-xs ml-auto">Style guide</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-blue-500" />
                      <span className="text-gray-700">Frame</span>
                      <span className="text-gray-400 text-xs ml-auto">Storyboard frame</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-pink-500" />
                      <span className="text-gray-700">Output</span>
                      <span className="text-gray-400 text-xs ml-auto">Generated result</span>
                    </div>
                  </div>
                </div>

                {/* Active Artboard Info */}
                {activeArtboard && (
                  <div className="bg-blue-50 rounded-xl p-4">
                    <h3 className="font-medium text-gray-800 mb-2">
                      Selected Artboard
                    </h3>
                    <div className="text-sm text-gray-600 space-y-1">
                      <div>
                        <span className="text-gray-500">Label:</span>{' '}
                        {activeArtboard.metadata.label}
                      </div>
                      <div>
                        <span className="text-gray-500">Role:</span>{' '}
                        {activeArtboard.metadata.role}
                      </div>
                      <div>
                        <span className="text-gray-500">Size:</span>{' '}
                        {activeArtboard.size.width} × {activeArtboard.size.height}
                      </div>
                      <div>
                        <span className="text-gray-500">Has Image:</span>{' '}
                        {activeArtboard.image ? 'Yes' : 'No'}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Character Panel */}
        <CharacterPanel
          isOpen={showCharacterPanel}
          onClose={() => setShowCharacterPanel(false)}
        />
      </div>

      {/* Error Toast */}
      <AnimatePresence>
        {compositeError && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50"
            data-testid="error-toast"
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
          >
            <div className="bg-red-500 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-3">
              <span>{compositeError}</span>
              <button
                onClick={() => setCompositeError(null)}
                className="p-1 hover:bg-red-600 rounded"
                aria-label="Dismiss error message"
                data-testid="error-toast-dismiss-btn"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Processing Overlay */}
      <AnimatePresence>
        {isCompositing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            data-testid="compositing-overlay"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="compositing-title"
            aria-describedby="compositing-description"
            aria-busy="true"
          >
            <div className="bg-white rounded-2xl p-8 shadow-2xl flex flex-col items-center gap-4">
              <div className="w-16 h-16 relative" aria-hidden="true">
                <div className="absolute inset-0 border-4 border-purple-200 rounded-full" />
                <div className="absolute inset-0 border-4 border-transparent border-t-purple-500 rounded-full animate-spin" />
                <Wand2 className="absolute inset-0 m-auto w-6 h-6 text-purple-500" />
              </div>
              <div className="text-center">
                <h3 id="compositing-title" className="font-semibold text-gray-800">AI Compositing</h3>
                <p id="compositing-description" className="text-sm text-gray-500 mt-1">
                  Matching lighting and perspective...
                </p>
              </div>
              {/* Screen reader live region for status updates */}
              <div role="status" aria-live="polite" className="sr-only">
                AI compositing in progress. Matching lighting and perspective. Please wait.
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Keyboard Shortcuts Overlay - triggered by ? key */}
      <KeyboardShortcutsOverlay />
    </div>
  );
}
