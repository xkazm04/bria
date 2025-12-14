'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useEditorStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { ResponsiveCanvas, type CanvasLayout } from '@/components/editor/ResponsiveCanvas';
import {
  EditorHeader,
  LeftSidebar,
  BottomToolbar,
  RightSidebar,
  StatusBar,
  MaskPainter,
  ComparisonSlider,
  AIMagicPanel,
  KeyboardShortcutsOverlay,
  InlineErrorState,
  PipelineBuilder,
  NextStepsToast,
  FocusModeOverlay,
  getFocusModeCanvasClasses,
  getFocusModeToolbarClasses,
  getFocusModeSidebarClasses,
  type SidebarTab,
  type ToolId,
  type Output,
  type GenerationSettings,
} from '@/app/features/editor/components';
import {
  executeToolOperation,
  toolRequiresMask,
  toolRequiresPrompt,
  toolUsesFibo,
  generateImage,
  applyPresetToPrompt,
  applyCameraSettingsToPrompt,
  getCameraPromptModifier,
  swapCanvases,
  exportImageFromUrl,
  ApiOperationError,
  transformError,
  createValidationError,
  type CameraUISettings,
  type ExportFormat,
  type ExportScale,
} from '@/app/features/editor/lib';
import {
  useKeyboardShortcuts,
  useSidebarCollapse,
  useArtifacts,
  useToolOperationWithError,
  usePipeline,
  useOperationRecommendations,
  useUIDensity,
  useFocusMode,
} from '@/app/features/editor/hooks';
import { usePromptEnhancement } from '@/hooks';
import { UIDensityProvider, useUIDensityContext } from '@/app/features/editor/contexts';
import { DEFAULT_STRUCTURED_PROMPT } from '@/lib/fibo/client';
import type { AspectRatio, FIBOStructuredPrompt } from '@/lib/types';
import { useBrandKitStore } from '@/lib/brandKit';
import type { Artifact, ArtifactSourceOperation } from '@/lib/artifact';

// Inner component that uses density context
function BriaStudioInner() {
  const {
    canvasA,
    canvasB,
    activeCanvas,
    setActiveCanvas,
    setCanvasImage,
    setStructuredPrompt,
    clearCanvas,
    resetCanvas,
    isProcessing,
    setProcessing,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useEditorStore();

  const [layout, setLayout] = useState<CanvasLayout>('dual');
  const [activeTab, setActiveTab] = useState<SidebarTab>('layers');
  const [activeTool, setActiveTool] = useState<ToolId | ''>('');
  const [outputs, setOutputs] = useState<Output[]>([]);
  const [operationError, setOperationError] = useState<ApiOperationError | null>(null);
  const [showMaskPainter, setShowMaskPainter] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [showAIMagic, setShowAIMagic] = useState(false);
  const [showPipeline, setShowPipeline] = useState(false);
  const [generationSettings, setGenerationSettings] = useState<GenerationSettings>({
    preset: 'default',
    guidanceScale: 7.5,
    steps: 30,
    seed: 'Random',
    aspectRatio: '1:1',
  });

  const currentCanvas = activeCanvas === 'A' ? canvasA : canvasB;
  const pendingMaskOperationRef = useRef<{ tool: ToolId; prompt?: string } | null>(null);
  const lastRetryContextRef = useRef<{ type: 'generate' | 'tool' | 'mask'; context: unknown } | null>(null);

  // Unified prompt enhancement (Brand Kit + Style DNA + Recipes)
  const {
    enhance: enhancePrompt,
    isEnhancementActive,
    getStyleKeywords,
    getNegativeKeywords,
  } = usePromptEnhancement();
  const { loadFromStorage: loadBrandKits } = useBrandKitStore();

  // Tool operation hook with typed error handling
  const {
    toolStates,
    getToolState,
    getToolError,
    clearError: clearToolError,
  } = useToolOperationWithError();

  // Artifact system integration
  const {
    createFIBOArtifact,
    createBriaEditArtifact,
    createAIMagicArtifact,
    createUploadArtifact,
    handleAction: handleArtifactAction,
  } = useArtifacts();

  // Operation recommendations system
  const {
    recommendations,
    isToastVisible: isRecommendationsVisible,
    triggerRecommendations,
    dismissRecommendations,
    analyzeImage,
    selectRecommendation,
  } = useOperationRecommendations({
    enabled: true,
    maxRecommendations: 3,
    autoDismissMs: 8000,
    onRecommendationSelect: (toolId) => {
      // When user selects a recommendation, activate that tool
      handleToolChange(toolId);
    },
  });

  // Pipeline system integration
  const {
    pipeline,
    executionStatus: pipelineExecutionStatus,
    execute: executePipeline,
    pause: pausePipeline,
    reset: resetPipeline,
    saveAsPreset: savePipelineAsPreset,
    reorderStepsList: reorderPipelineSteps,
    savePipeline,
    loadPipeline,
    savedPipelines,
    savePipelineToLibrary,
    loadPipelineFromLibrary,
    deletePipelineFromLibrary,
  } = usePipeline({
    onExecutionStart: () => {
      setProcessing(true);
    },
    onStepComplete: (result, step) => {
      if (result.success && result.resultUrl) {
        // Add intermediate results to outputs
        const newOutput: Output = {
          id: `${Date.now()}-${step.id}`,
          imageUrl: result.resultUrl,
          timestamp: Date.now(),
        };
        setOutputs((prev) => [newOutput, ...prev]);
      }
    },
    onExecutionComplete: (result) => {
      setProcessing(false);
      if (result.status === 'completed' && result.outputUrl) {
        setCanvasImage(activeCanvas, result.outputUrl, 'Pipeline');
      }
    },
    onExecutionError: (error) => {
      setProcessing(false);
      setOperationError(transformError('pipeline', error));
    },
  });

  // Track the last artifact for provenance chain
  const lastArtifactRef = useRef<{ canvas: 'A' | 'B'; artifactId: string } | null>(null);

  // Sidebar collapse state with localStorage persistence and keyboard shortcuts
  const {
    leftCollapsed,
    rightCollapsed,
    toggleLeft,
    toggleRight,
  } = useSidebarCollapse();

  // Focus Mode - distraction-free editing with breathing animations
  const {
    state: focusModeState,
    toggle: toggleFocusMode,
    exit: exitFocusMode,
    setActiveTool: setFocusModeTool,
    reportToolAction,
  } = useFocusMode({
    enabled: true,
    idleTimeoutMs: 3000, // Hide toolbar after 3s idle
    breathingCycleMs: 4000, // 4-second breathing cycle
    onEnter: () => {
      // Optional: track analytics or show toast
    },
    onExit: () => {
      // Optional: restore any state
    },
  });

  // Load brand kits from localStorage on mount
  useEffect(() => {
    loadBrandKits();
  }, [loadBrandKits]);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onUndo: () => undo(activeCanvas),
    onRedo: () => redo(activeCanvas),
    onLayoutChange: setLayout,
    onActiveCanvasChange: setActiveCanvas,
    onSwapCanvases: handleSwapCanvases,
    onExport: () => handleExport('png', '1x'),
    onDelete: () => clearCanvas(activeCanvas),
    enabled: !showMaskPainter,
  });

  const handleImageDrop = useCallback((canvas: 'A' | 'B', image: string) => {
    setCanvasImage(canvas, image, 'Upload');
    // Create artifact for uploaded image
    const artifact = createUploadArtifact(image, {
      sourceCanvas: canvas,
    });
    lastArtifactRef.current = { canvas, artifactId: artifact.id };
    // Analyze uploaded image for intelligent recommendations
    analyzeImage(image);
  }, [setCanvasImage, createUploadArtifact, analyzeImage]);

  const handleGenerate = useCallback(async (prompt: string, cameraSettings: CameraUISettings) => {
    if (!prompt.trim()) return;

    setProcessing(true);
    setOperationError(null);

    // Store context for retry
    lastRetryContextRef.current = { type: 'generate', context: { prompt, cameraSettings } };

    try {
      // Build structured prompt with camera settings
      let builtPrompt = { ...DEFAULT_STRUCTURED_PROMPT, short_description: prompt };
      builtPrompt = applyPresetToPrompt(builtPrompt, generationSettings.preset);
      builtPrompt = applyCameraSettingsToPrompt(builtPrompt, cameraSettings);

      // Apply unified prompt enhancement (Brand Kit + Style DNA + Recipes)
      if (isEnhancementActive) {
        builtPrompt = enhancePrompt(builtPrompt);
      }

      // Add camera modifier to prompt
      const cameraModifier = getCameraPromptModifier(cameraSettings);
      let fullPrompt = cameraModifier ? `${prompt}, ${cameraModifier}` : prompt;

      // Add combined style keywords if any enhancement is active
      if (isEnhancementActive) {
        const styleKeywords = getStyleKeywords();
        if (styleKeywords.length > 0) {
          fullPrompt = `${fullPrompt}, ${styleKeywords.join(', ')}`;
        }
      }

      const seed = generationSettings.seed === 'Random'
        ? Math.floor(Math.random() * 999999)
        : parseInt(generationSettings.seed, 10) || undefined;

      // Get negative keywords from all active enhancers
      const negativeKeywords = isEnhancementActive ? getNegativeKeywords() : [];
      const negativePrompt = negativeKeywords.length > 0 ? negativeKeywords.join(', ') : undefined;

      const result = await generateImage(fullPrompt, {
        seed,
        steps: generationSettings.steps,
        aspectRatio: generationSettings.aspectRatio as AspectRatio,
        guidanceScale: generationSettings.guidanceScale,
        negativePrompt,
      });

      if (result.success && result.image) {
        const newOutput: Output = {
          id: Date.now().toString(),
          imageUrl: result.image.url,
          timestamp: Date.now(),
        };
        setOutputs((prev) => [newOutput, ...prev]);
        setCanvasImage(activeCanvas, result.image.url, isEnhancementActive ? 'FIBO Generate (Enhanced)' : 'FIBO Generate');

        if (result.structuredPrompt) {
          setStructuredPrompt(activeCanvas, result.structuredPrompt);
        }

        // Create artifact for generated image
        const sourceArtifactId = lastArtifactRef.current?.canvas === activeCanvas
          ? lastArtifactRef.current.artifactId
          : undefined;

        const artifact = createFIBOArtifact(result.image.url, {
          prompt: fullPrompt,
          structuredPrompt: result.structuredPrompt,
          seed,
          steps: generationSettings.steps,
          aspectRatio: generationSettings.aspectRatio as AspectRatio,
          guidanceScale: generationSettings.guidanceScale,
          negativePrompt,
        }, {
          sourceArtifactId,
          sourceCanvas: activeCanvas,
          label: isEnhancementActive ? 'FIBO Generate (Enhanced)' : 'FIBO Generate',
        });
        lastArtifactRef.current = { canvas: activeCanvas, artifactId: artifact.id };
      } else {
        setOperationError(transformError('fibo.generate', result.error || 'Generation failed'));
      }
    } catch (err) {
      setOperationError(transformError('fibo.generate', err));
    } finally {
      setProcessing(false);
    }
  }, [activeCanvas, generationSettings, setCanvasImage, setStructuredPrompt, setProcessing, isEnhancementActive, enhancePrompt, getStyleKeywords, getNegativeKeywords, createFIBOArtifact]);

  const handleToolChange = useCallback((tool: ToolId) => {
    setActiveTool(tool);
    setFocusModeTool(tool); // Sync with focus mode for ambient glow
    setOperationError(null);

    if (toolRequiresMask(tool) && currentCanvas.image) {
      pendingMaskOperationRef.current = { tool };
      setShowMaskPainter(true);
      reportToolAction(); // Exit focus mode on tool action
    }
  }, [currentCanvas.image, setFocusModeTool, reportToolAction]);

  const handleMaskComplete = useCallback(async (maskDataUrl: string) => {
    setShowMaskPainter(false);

    const operation = pendingMaskOperationRef.current;
    if (!operation || !currentCanvas.image) return;

    setProcessing(true);
    setOperationError(null);

    // Store context for retry
    lastRetryContextRef.current = {
      type: 'mask',
      context: { maskDataUrl, operation, image: currentCanvas.image, structuredPrompt: currentCanvas.structuredPrompt },
    };

    try {
      const result = await executeToolOperation(operation.tool, {
        image: currentCanvas.image,
        mask: maskDataUrl,
        prompt: operation.prompt || 'seamlessly fill the masked area',
        structuredPrompt: currentCanvas.structuredPrompt || undefined,
      });

      if (result.success && result.resultUrl) {
        const newOutput: Output = {
          id: Date.now().toString(),
          imageUrl: result.resultUrl,
          timestamp: Date.now(),
        };
        setOutputs((prev) => [newOutput, ...prev]);
        setCanvasImage(activeCanvas, result.resultUrl, operation.tool);

        // Create artifact for the operation result
        const sourceArtifactId = lastArtifactRef.current?.canvas === activeCanvas
          ? lastArtifactRef.current.artifactId
          : undefined;

        const briaOperation = operation.tool as ArtifactSourceOperation;
        const artifact = createBriaEditArtifact(result.resultUrl, briaOperation as 'blur' | 'remove-bg' | 'enhance' | 'expand' | 'erase' | 'gen-fill', {
          sourceImageUrl: currentCanvas.image || undefined,
          maskUrl: maskDataUrl,
          prompt: operation.prompt,
        }, {
          sourceArtifactId,
          sourceCanvas: activeCanvas,
          label: operation.tool,
        });
        lastArtifactRef.current = { canvas: activeCanvas, artifactId: artifact.id };

        // Trigger intelligent recommendations after successful mask operation
        triggerRecommendations(operation.tool);
        // Analyze the new result image for content-based recommendations
        analyzeImage(result.resultUrl);
      } else {
        setOperationError(result.error || transformError(operation.tool, result.errorMessage || 'Operation failed'));
      }
    } catch (err) {
      setOperationError(transformError(operation.tool, err));
    } finally {
      setProcessing(false);
      pendingMaskOperationRef.current = null;
    }
  }, [currentCanvas, activeCanvas, setCanvasImage, setProcessing, createBriaEditArtifact, triggerRecommendations, analyzeImage]);

  const handleApply = useCallback(async () => {
    if (!activeTool || !currentCanvas.image) {
      setOperationError(createValidationError('tool', 'Select a tool and ensure an image is loaded'));
      return;
    }

    if (toolRequiresMask(activeTool)) {
      pendingMaskOperationRef.current = { tool: activeTool };
      setShowMaskPainter(true);
      return;
    }

    if (toolRequiresPrompt(activeTool)) {
      setOperationError(createValidationError(activeTool, 'This tool requires a prompt. Use the mask painter with a prompt.'));
      return;
    }

    if (toolUsesFibo(activeTool) && !currentCanvas.structuredPrompt) {
      setOperationError(createValidationError(activeTool, 'This tool requires a structured prompt. Generate an image with FIBO first.'));
      return;
    }

    setProcessing(true);
    setOperationError(null);

    // Store context for retry
    lastRetryContextRef.current = {
      type: 'tool',
      context: { activeTool, image: currentCanvas.image, structuredPrompt: currentCanvas.structuredPrompt },
    };

    try {
      const result = await executeToolOperation(activeTool, {
        image: currentCanvas.image,
        structuredPrompt: currentCanvas.structuredPrompt || undefined,
      });

      if (result.success && result.resultUrl) {
        const newOutput: Output = {
          id: Date.now().toString(),
          imageUrl: result.resultUrl,
          timestamp: Date.now(),
        };
        setOutputs((prev) => [newOutput, ...prev]);
        setCanvasImage(activeCanvas, result.resultUrl, activeTool);

        // Create artifact for the tool result
        const sourceArtifactId = lastArtifactRef.current?.canvas === activeCanvas
          ? lastArtifactRef.current.artifactId
          : undefined;

        const briaOperation = activeTool as ArtifactSourceOperation;
        const artifact = createBriaEditArtifact(result.resultUrl, briaOperation as 'blur' | 'remove-bg' | 'enhance' | 'expand' | 'erase' | 'gen-fill', {
          sourceImageUrl: currentCanvas.image || undefined,
        }, {
          sourceArtifactId,
          sourceCanvas: activeCanvas,
          label: activeTool,
        });
        lastArtifactRef.current = { canvas: activeCanvas, artifactId: artifact.id };

        // Trigger intelligent recommendations after successful operation
        triggerRecommendations(activeTool);
        // Analyze the new result image for content-based recommendations
        analyzeImage(result.resultUrl);
      } else {
        setOperationError(result.error || transformError(activeTool, result.errorMessage || 'Operation failed'));
      }
    } catch (err) {
      setOperationError(transformError(activeTool, err));
    } finally {
      setProcessing(false);
    }
  }, [activeTool, currentCanvas, activeCanvas, setCanvasImage, setProcessing, createBriaEditArtifact, triggerRecommendations, analyzeImage]);

  const handleCopyToCanvas = useCallback((output: Output) => {
    if (output.imageUrl) {
      setCanvasImage(activeCanvas, output.imageUrl, 'Copy from output');
    }
  }, [activeCanvas, setCanvasImage]);

  // Handle artifact copy to canvas (for artifact mode)
  const handleArtifactCopyToCanvas = useCallback((artifact: Artifact) => {
    if (artifact.imageUrl) {
      setCanvasImage(activeCanvas, artifact.imageUrl, 'Copy from artifact');
      // Update provenance tracking
      lastArtifactRef.current = { canvas: activeCanvas, artifactId: artifact.id };
    }
  }, [activeCanvas, setCanvasImage]);

  const handleDownload = useCallback(async (output: Output) => {
    if (output.imageUrl) {
      await exportImageFromUrl(output.imageUrl, {
        format: 'png',
        scale: '1x',
        filename: `bria-output-${output.id}.png`,
      });
    }
  }, []);

  const handleExport = useCallback(async (format: string, scale: string) => {
    const image = currentCanvas.image;
    if (!image) {
      setOperationError(createValidationError('export', 'No image to export'));
      return;
    }

    try {
      await exportImageFromUrl(image, {
        format: format as ExportFormat,
        scale: scale as ExportScale,
        filename: `bria-export-${activeCanvas}-${Date.now()}.${format}`,
      });
    } catch (err) {
      setOperationError(transformError('export', err));
    }
  }, [currentCanvas.image, activeCanvas]);

  /**
   * Retry the last failed operation
   */
  const handleRetryOperation = useCallback(async () => {
    const retryContext = lastRetryContextRef.current;
    if (!retryContext || !operationError) return;

    // Wait for retry delay if specified
    if (operationError.retryDelay > 0) {
      await new Promise((resolve) => setTimeout(resolve, operationError.retryDelay));
    }

    // Clear error and retry based on context type
    setOperationError(null);

    switch (retryContext.type) {
      case 'generate': {
        const { prompt, cameraSettings } = retryContext.context as { prompt: string; cameraSettings: CameraUISettings };
        handleGenerate(prompt, cameraSettings);
        break;
      }
      case 'tool': {
        handleApply();
        break;
      }
      case 'mask': {
        const { maskDataUrl } = retryContext.context as { maskDataUrl: string };
        handleMaskComplete(maskDataUrl);
        break;
      }
    }
  }, [operationError, handleGenerate, handleApply, handleMaskComplete]);

  /**
   * Dismiss the current error
   */
  const handleDismissError = useCallback(() => {
    setOperationError(null);
    lastRetryContextRef.current = null;
  }, []);

  function handleSwapCanvases() {
    const { newA, newB } = swapCanvases(canvasA.image, canvasB.image);
    if (newA !== null) setCanvasImage('A', newA, 'Swap');
    else clearCanvas('A');
    if (newB !== null) setCanvasImage('B', newB, 'Swap');
    else clearCanvas('B');
  }

  const handleCompareToggle = useCallback(() => {
    if (canvasA.image && canvasB.image) {
      setShowComparison(!showComparison);
    }
  }, [canvasA.image, canvasB.image, showComparison]);

  const handleAIMagicToggle = useCallback(() => {
    setShowAIMagic(prev => !prev);
  }, []);

  const handlePipelineToggle = useCallback(() => {
    setShowPipeline(prev => !prev);
  }, []);

  const handlePipelineExecute = useCallback(async (input?: { imageUrl: string; structuredPrompt?: FIBOStructuredPrompt }) => {
    const imageUrl = input?.imageUrl || currentCanvas.image;
    const structured = input?.structuredPrompt || currentCanvas.structuredPrompt || undefined;
    if (!imageUrl) {
      setOperationError(createValidationError('pipeline', 'No input image selected. Please load an image first.'));
      return;
    }
    await executePipeline(imageUrl, structured);
  }, [currentCanvas.image, currentCanvas.structuredPrompt, executePipeline]);

  const handlePipelineSavePreset = useCallback((name: string) => {
    savePipelineAsPreset(name, 'custom');
  }, [savePipelineAsPreset]);

  const handlePipelineChange = useCallback((updatedPipeline: typeof pipeline) => {
    reorderPipelineSteps(updatedPipeline.steps);
  }, [reorderPipelineSteps]);

  const handleAIImageGenerated = useCallback((imageUrl: string, label?: string) => {
    // Add to outputs
    const newOutput: Output = {
      id: Date.now().toString(),
      imageUrl,
      timestamp: Date.now(),
    };
    setOutputs((prev) => [newOutput, ...prev]);

    // Set to active canvas
    setCanvasImage(activeCanvas, imageUrl, label || 'AI Magic');

    // Create artifact for AI Magic result
    const sourceArtifactId = lastArtifactRef.current?.canvas === activeCanvas
      ? lastArtifactRef.current.artifactId
      : undefined;

    // Determine AI Magic operation type from label
    const operationMap: Record<string, ArtifactSourceOperation> = {
      'Scene Director': 'scene-director',
      'Product Photographer': 'product-photographer',
      'Cleanup Wizard': 'cleanup-wizard',
      'Mood Transformer': 'mood-transformer',
      'Variations': 'variations',
    };
    const operation = (label ? operationMap[label] : undefined) || 'variations';

    const artifact = createAIMagicArtifact(imageUrl, operation as 'scene-director' | 'product-photographer' | 'cleanup-wizard' | 'mood-transformer' | 'variations', {}, {
      sourceArtifactId,
      sourceCanvas: activeCanvas,
      label: label || 'AI Magic',
    });
    lastArtifactRef.current = { canvas: activeCanvas, artifactId: artifact.id };
  }, [activeCanvas, setCanvasImage, createAIMagicArtifact]);

  // Handle structured prompt changes from FIBO bidirectional editor
  const handleStructuredPromptChange = useCallback((prompt: FIBOStructuredPrompt) => {
    setStructuredPrompt(activeCanvas, prompt);
  }, [activeCanvas, setStructuredPrompt]);

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Skip to Content Link for Keyboard Accessibility */}
      <a
        href="#main-content"
        className="skip-to-content"
        data-testid="skip-to-content"
      >
        Skip to main content
      </a>

      {/* Header */}
      <EditorHeader
        layout={layout}
        onLayoutChange={setLayout}
        activeCanvas={activeCanvas}
        onActiveCanvasChange={setActiveCanvas}
        canUndo={canUndo(activeCanvas)}
        canRedo={canRedo(activeCanvas)}
        onUndo={() => undo(activeCanvas)}
        onRedo={() => redo(activeCanvas)}
        onAIMagicClick={handleAIMagicToggle}
        isAIMagicOpen={showAIMagic}
        onPipelineClick={handlePipelineToggle}
        isPipelineOpen={showPipeline}
        pipelineStepCount={pipeline.steps.filter(s => s.enabled).length}
        isFocusModeActive={focusModeState.isActive}
        onFocusModeToggle={toggleFocusMode}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar with Tabs - dimmed in focus mode */}
        <div className={cn(getFocusModeSidebarClasses(focusModeState.isActive, focusModeState.isToolbarVisible))}>
          <LeftSidebar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            canvasA={canvasA}
            canvasB={canvasB}
            activeCanvas={activeCanvas}
            onCanvasSelect={setActiveCanvas}
            onGenerate={handleGenerate}
            onGenerationSettingsChange={setGenerationSettings}
            isProcessing={isProcessing}
            onApply={handleApply}
            structuredPrompt={currentCanvas.structuredPrompt}
            onStructuredPromptChange={handleStructuredPromptChange}
            collapsed={leftCollapsed}
            onToggleCollapse={toggleLeft}
          />
        </div>

        {/* Main Canvas Area */}
        <main id="main-content" className="flex-1 flex flex-col bg-gray-100 relative" tabIndex={-1}>
          {/* Typed Error Banner with Inline Error State */}
          <AnimatePresence>
            {operationError && (
              <div className="px-4 py-2" data-testid="operation-error-container">
                <InlineErrorState
                  error={operationError}
                  onRetry={operationError.canRetry ? handleRetryOperation : undefined}
                  onDismiss={handleDismissError}
                  data-testid="operation-error-state"
                />
              </div>
            )}
          </AnimatePresence>

          {/* Comparison Mode */}
          {showComparison && canvasA.image && canvasB.image ? (
            <div className="flex-1 p-4">
              <ComparisonSlider
                beforeImage={canvasA.image}
                afterImage={canvasB.image}
                beforeLabel="Canvas A"
                afterLabel="Canvas B"
                className="w-full h-full rounded-lg overflow-hidden shadow-lg"
              />
              <button
                onClick={() => setShowComparison(false)}
                className="absolute top-4 right-4 px-3 py-1.5 bg-gray-900/80 text-white text-sm rounded-lg hover:bg-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 focus-visible:ring-offset-gray-100"
                data-testid="exit-compare-btn"
              >
                Exit Compare
              </button>
            </div>
          ) : (
            // Canvas with breathing animation and ambient glow in focus mode
            <div
              className={cn(
                'flex-1 flex',
                getFocusModeCanvasClasses(
                  focusModeState.isActive,
                  focusModeState.glowColor,
                  focusModeState.breathingPhase
                ).wrapperClasses
              )}
              style={getFocusModeCanvasClasses(
                focusModeState.isActive,
                focusModeState.glowColor,
                focusModeState.breathingPhase
              ).style}
              data-testid="focus-mode-canvas-wrapper"
            >
              <ResponsiveCanvas
                canvasA={canvasA}
                canvasB={canvasB}
                activeCanvas={activeCanvas}
                layout={layout}
                onLayoutChange={setLayout}
                onActiveCanvasChange={setActiveCanvas}
                onImageDrop={handleImageDrop}
                onClear={clearCanvas}
                onReset={resetCanvas}
                showLayoutControls={false}
                variant="figma"
              />
            </div>
          )}

          {/* Compare Button */}
          {canvasA.image && canvasB.image && !showComparison && (
            <button
              onClick={handleCompareToggle}
              className="absolute top-4 right-4 px-3 py-1.5 bg-white border border-gray-200 text-gray-700 text-sm rounded-lg hover:bg-gray-50 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 focus-visible:ring-offset-gray-100"
              data-testid="compare-btn"
            >
              Compare
            </button>
          )}

          {/* Bottom Toolbar - dimmed in focus mode */}
          <div className={cn(getFocusModeToolbarClasses(focusModeState.isActive, focusModeState.isToolbarVisible))}>
            <BottomToolbar
              activeTool={activeTool}
              onToolChange={handleToolChange}
              disabled={!canvasA.image && !canvasB.image}
            />
          </div>

          {/* Mask Painter Overlay */}
          <AnimatePresence>
            {showMaskPainter && currentCanvas.image && (
              <MaskPainter
                imageUrl={currentCanvas.image}
                width={800}
                height={600}
                onMaskComplete={handleMaskComplete}
                onCancel={() => {
                  setShowMaskPainter(false);
                  pendingMaskOperationRef.current = null;
                }}
              />
            )}
          </AnimatePresence>
        </main>

        {/* Right Sidebar - Using Artifact mode - dimmed in focus mode */}
        <div className={cn(getFocusModeSidebarClasses(focusModeState.isActive, focusModeState.isToolbarVisible))}>
          <RightSidebar
            outputs={outputs}
            useArtifactStore={true}
            onCopyToCanvas={handleCopyToCanvas}
            onArtifactCopyToCanvas={handleArtifactCopyToCanvas}
            onDownload={handleDownload}
            onExport={handleExport}
            collapsed={rightCollapsed}
            onToggleCollapse={toggleRight}
          />
        </div>
      </div>

      {/* Status Bar */}
      <StatusBar
        isProcessing={isProcessing}
        activeCanvas={activeCanvas}
        canvasALoaded={!!canvasA.image}
        canvasBLoaded={!!canvasB.image}
      />

      {/* AI Magic Panel */}
      <AIMagicPanel
        isOpen={showAIMagic}
        onClose={() => setShowAIMagic(false)}
        currentImageUrl={currentCanvas.image}
        structuredPrompt={currentCanvas.structuredPrompt}
        onImageGenerated={handleAIImageGenerated}
      />

      {/* Keyboard Shortcuts Overlay - triggered by ? key */}
      <KeyboardShortcutsOverlay />

      {/* Pipeline Builder Panel */}
      <PipelineBuilder
        isOpen={showPipeline}
        onClose={() => setShowPipeline(false)}
        pipeline={pipeline}
        onPipelineChange={handlePipelineChange}
        onExecute={handlePipelineExecute}
        onPause={pausePipeline}
        onReset={resetPipeline}
        onSavePreset={handlePipelineSavePreset}
        onExportJson={savePipeline}
        onImportJson={loadPipeline}
        savedPipelines={savedPipelines.map(p => ({ id: p.id, name: p.name, updatedAt: p.updatedAt }))}
        onSaveToLibrary={(name) => savePipelineToLibrary(name)}
        onLoadFromLibrary={(id) => loadPipelineFromLibrary(id)}
        onDeleteFromLibrary={(id) => deletePipelineFromLibrary(id)}
        executionStatus={pipelineExecutionStatus}
        currentImageUrl={currentCanvas.image}
      />

      {/* Intelligent Operation Recommendations Toast */}
      <NextStepsToast
        recommendations={recommendations}
        isVisible={isRecommendationsVisible}
        onApply={selectRecommendation}
        onDismiss={dismissRecommendations}
        autoDismissMs={8000}
        position="bottom-right"
        title="Next Steps"
      />

      {/* Focus Mode Overlay - shows exit hint and active indicator */}
      <FocusModeOverlay
        focusState={focusModeState}
        onExit={exitFocusMode}
        showExitHint={true}
      />
    </div>
  );
}

// Main exported component with density provider wrapper
export default function BriaStudio() {
  return (
    <UIDensityProvider enableAutoAdjust={true}>
      <BriaStudioInner />
    </UIDensityProvider>
  );
}
