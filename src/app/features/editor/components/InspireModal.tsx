'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Copy, Check } from 'lucide-react';
import { AnimatedProgressRing } from '@/components/ui/AnimatedProgressRing';
import { cn } from '@/lib/utils';
import type { FIBOStructuredPrompt, AspectRatio } from '@/lib/types';

interface InspireModalProps {
  isOpen: boolean;
  onClose: () => void;
  sourceImageUrl: string;
  onGenerate: (refinementPrompt: string, aspectRatio: AspectRatio) => void;
  isProcessing: boolean;
  extractedPrompt?: FIBOStructuredPrompt | null;
  onExtractPrompt: () => Promise<FIBOStructuredPrompt | null>;
}

const ASPECT_RATIOS: { value: AspectRatio; label: string }[] = [
  { value: '1:1', label: '1:1' },
  { value: '16:9', label: '16:9' },
  { value: '9:16', label: '9:16' },
  { value: '4:3', label: '4:3' },
  { value: '3:4', label: '3:4' },
];

export function InspireModal({
  isOpen,
  onClose,
  sourceImageUrl,
  onGenerate,
  isProcessing,
  extractedPrompt,
  onExtractPrompt,
}: InspireModalProps) {
  const [refinementPrompt, setRefinementPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [isExtracting, setIsExtracting] = useState(false);
  const [localPrompt, setLocalPrompt] = useState<FIBOStructuredPrompt | null>(null);
  const [copied, setCopied] = useState(false);

  // Extract prompt when modal opens
  useEffect(() => {
    if (isOpen && !extractedPrompt && !localPrompt) {
      handleExtract();
    }
  }, [isOpen]);

  const handleExtract = async () => {
    setIsExtracting(true);
    try {
      const prompt = await onExtractPrompt();
      setLocalPrompt(prompt);
    } catch (error) {
      console.error('Failed to extract prompt:', error);
    } finally {
      setIsExtracting(false);
    }
  };

  const handleGenerate = useCallback(() => {
    onGenerate(refinementPrompt, aspectRatio);
  }, [refinementPrompt, aspectRatio, onGenerate]);

  const handleCopyPrompt = useCallback(async () => {
    const prompt = extractedPrompt || localPrompt;
    if (prompt) {
      await navigator.clipboard.writeText(JSON.stringify(prompt, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [extractedPrompt, localPrompt]);

  const displayPrompt = extractedPrompt || localPrompt;

  // Close on escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isProcessing) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen, isProcessing, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !isProcessing && onClose()}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed z-50 inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:max-w-3xl md:w-full bg-white rounded-2xl shadow-2xl overflow-hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="inspire-modal-title"
            aria-describedby="inspire-modal-description"
            aria-busy={isProcessing || isExtracting}
            data-testid="inspire-modal"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500">
                  <Sparkles className="w-5 h-5 text-white" aria-hidden="true" />
                </div>
                <div>
                  <h2 id="inspire-modal-title" className="text-lg font-semibold text-gray-900">Inspire from Image</h2>
                  <p id="inspire-modal-description" className="text-sm text-gray-500">Extract style and generate variations</p>
                </div>
              </div>
              <button
                onClick={onClose}
                disabled={isProcessing}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
                aria-label="Close modal"
                data-testid="inspire-modal-close-btn"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 max-h-[calc(100vh-200px)] overflow-y-auto">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Left: Source Image */}
                <div className="space-y-3">
                  <label className="text-sm font-medium text-gray-700">Reference Image</label>
                  <div className="relative aspect-square rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
                    <img
                      src={sourceImageUrl}
                      alt="Reference"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>

                {/* Right: Extracted Prompt */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-700">Extracted Structured Prompt</label>
                    {displayPrompt && (
                      <button
                        onClick={handleCopyPrompt}
                        className="flex items-center gap-1 px-2 py-1 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3 h-3 text-green-500" />
                            <span className="text-green-500">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy JSON</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  <div className="relative h-[300px] rounded-xl bg-gray-50 border border-gray-200 overflow-hidden">
                    {/* Screen reader status announcements */}
                    <div role="status" aria-live="polite" className="sr-only">
                      {isExtracting && 'Analyzing image, please wait...'}
                      {!isExtracting && displayPrompt && 'Image analysis complete. Structured prompt extracted.'}
                    </div>
                    {isExtracting ? (
                      <div
                        className="absolute inset-0 flex items-center justify-center"
                        aria-busy="true"
                      >
                        <div className="flex flex-col items-center gap-3">
                          <AnimatedProgressRing
                            variant="blue"
                            size="lg"
                            data-testid="inspire-modal-loading-ring"
                          />
                          <span className="text-sm text-gray-500" aria-hidden="true">Analyzing image...</span>
                        </div>
                      </div>
                    ) : displayPrompt ? (
                      <div className="h-full p-4 overflow-y-auto">
                        <div className="space-y-3 text-sm">
                          <PromptField label="Description" value={displayPrompt.short_description} />
                          <PromptField 
                            label="Lighting" 
                            value={`${displayPrompt.lighting?.conditions || 'N/A'}, ${displayPrompt.lighting?.direction || ''}`} 
                          />
                          <PromptField 
                            label="Camera" 
                            value={`${displayPrompt.photographic_characteristics?.camera_angle || 'N/A'}, ${displayPrompt.photographic_characteristics?.lens_focal_length || ''}`} 
                          />
                          <PromptField 
                            label="Mood" 
                            value={displayPrompt.aesthetics?.mood_atmosphere || 'N/A'} 
                          />
                          <PromptField 
                            label="Style" 
                            value={displayPrompt.artistic_style || 'N/A'} 
                          />
                          <PromptField 
                            label="Background" 
                            value={displayPrompt.background_setting || 'N/A'} 
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <button
                          onClick={handleExtract}
                          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                        >
                          Extract Prompt
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Refinement Prompt */}
              <div className="mt-6 space-y-3">
                <label className="text-sm font-medium text-gray-700">
                  Refinement Prompt (optional)
                </label>
                <textarea
                  value={refinementPrompt}
                  onChange={(e) => setRefinementPrompt(e.target.value)}
                  placeholder="Add modifications like 'Make it warmer, add golden hour lighting...' or leave empty to recreate the image."
                  className="w-full h-20 px-4 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                />
              </div>

              {/* Aspect Ratio */}
              <div className="mt-4 space-y-2">
                <label className="text-sm font-medium text-gray-700">Aspect Ratio</label>
                <div className="flex gap-2">
                  {ASPECT_RATIOS.map((ratio) => (
                    <button
                      key={ratio.value}
                      onClick={() => setAspectRatio(ratio.value)}
                      className={cn(
                        'px-3 py-1.5 text-sm font-medium rounded-lg border transition-all',
                        aspectRatio === ratio.value
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                      )}
                    >
                      {ratio.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50">
              <button
                onClick={onClose}
                disabled={isProcessing}
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleGenerate}
                disabled={isProcessing || isExtracting}
                className={cn(
                  'flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl transition-all',
                  isProcessing || isExtracting
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40'
                )}
              >
                {isProcessing ? (
                  <>
                    <AnimatedProgressRing
                      variant="blue"
                      size="xs"
                      className="shadow-none"
                      data-testid="inspire-modal-generate-ring"
                    />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Inspired</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function PromptField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</span>
      <p className="text-gray-900 mt-0.5">{value}</p>
    </div>
  );
}

export default InspireModal;







