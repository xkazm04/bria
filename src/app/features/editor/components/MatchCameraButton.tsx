'use client';

/**
 * MatchCameraButton - AI-powered camera settings detection
 *
 * Analyzes an uploaded image using vision AI to automatically detect
 * and populate camera settings (angle, focal length, depth of field, lighting).
 * Makes FIBO camera controls accessible to non-photographers.
 */

import { useState, useCallback, type ChangeEvent } from 'react';
import { Scan, Camera, Upload, CheckCircle, AlertCircle, Loader2, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { analyzeImageCamera, type CameraAnalysisResult } from '../lib/api';
import type { CameraAngle, DepthOfField, LightingCondition } from '@/lib/types';

export interface MatchCameraButtonProps {
  onSettingsDetected: (settings: {
    cameraAngle: CameraAngle;
    focalLength: number;
    depthOfField: DepthOfField;
    lightingCondition: LightingCondition;
  }) => void;
  disabled?: boolean;
  className?: string;
  variant?: 'dark' | 'light';
  'data-testid'?: string;
}

type AnalysisState = 'idle' | 'uploading' | 'analyzing' | 'success' | 'error';

export function MatchCameraButton({
  onSettingsDetected,
  disabled = false,
  className,
  variant = 'dark',
  'data-testid': testId,
}: MatchCameraButtonProps) {
  const [state, setState] = useState<AnalysisState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CameraAnalysisResult | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const handleFileSelect = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        setState('error');
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError('Image must be less than 10MB');
        setState('error');
        return;
      }

      setState('uploading');
      setError(null);
      setResult(null);

      try {
        // Convert file to base64
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        setState('analyzing');

        // Call analysis API
        const response = await analyzeImageCamera(base64);

        if (!response.success || !response.analysis) {
          throw new Error(response.error || 'Failed to analyze image');
        }

        setResult(response.analysis);
        setState('success');

        // Apply detected settings
        onSettingsDetected({
          cameraAngle: response.analysis.cameraAngle,
          focalLength: response.analysis.focalLength,
          depthOfField: response.analysis.depthOfField,
          lightingCondition: response.analysis.lightingCondition,
        });

        // Reset state after delay
        setTimeout(() => {
          setState('idle');
        }, 3000);
      } catch (err) {
        console.error('[MatchCamera] Analysis error:', err);
        setError(err instanceof Error ? err.message : 'Analysis failed');
        setState('error');
      }

      // Reset file input
      event.target.value = '';
    },
    [onSettingsDetected]
  );

  const getStatusMessage = (): string => {
    switch (state) {
      case 'uploading':
        return 'Uploading image...';
      case 'analyzing':
        return 'Analyzing camera settings...';
      case 'success':
        return 'Settings detected!';
      case 'error':
        return error || 'Analysis failed';
      default:
        return 'Match Camera';
    }
  };

  const getIcon = () => {
    switch (state) {
      case 'uploading':
      case 'analyzing':
        return <Loader2 className="w-4 h-4 animate-spin" />;
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-400" />;
      default:
        return <Scan className="w-4 h-4" />;
    }
  };

  const isDark = variant === 'dark';

  return (
    <div className={cn('relative', className)} data-testid={testId || 'match-camera-container'}>
      {/* Main Button */}
      <label
        className={cn(
          'relative cursor-pointer',
          disabled && 'cursor-not-allowed opacity-50'
        )}
      >
        <input
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          disabled={disabled || state === 'uploading' || state === 'analyzing'}
          className="sr-only"
          data-testid="match-camera-file-input"
        />
        <Button
          variant="secondary"
          size="sm"
          leftIcon={getIcon()}
          disabled={disabled || state === 'uploading' || state === 'analyzing'}
          className={cn(
            'w-full justify-start',
            isDark
              ? 'bg-violet-500/10 hover:bg-violet-500/20 border-violet-500/20'
              : 'bg-violet-50 hover:bg-violet-100 border-violet-200',
            state === 'success' && 'bg-green-500/10 border-green-500/30',
            state === 'error' && 'bg-red-500/10 border-red-500/30'
          )}
          data-testid="match-camera-btn"
          onClick={(e) => e.preventDefault()}
        >
          <span className="truncate">{getStatusMessage()}</span>
        </Button>
      </label>

      {/* Results Panel */}
      <AnimatePresence>
        {state === 'success' && result && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className={cn(
              'absolute top-full left-0 right-0 mt-2 p-3 rounded-lg z-50',
              isDark
                ? 'bg-zinc-900/95 border border-white/10'
                : 'bg-white border border-gray-200 shadow-lg'
            )}
            data-testid="match-camera-results"
          >
            <div className="flex items-center justify-between mb-2">
              <span
                className={cn(
                  'text-xs font-medium',
                  isDark ? 'text-green-400' : 'text-green-600'
                )}
              >
                Settings Applied
              </span>
              <button
                onClick={() => setShowDetails(!showDetails)}
                className={cn(
                  'text-xs flex items-center gap-1',
                  isDark ? 'text-white/60 hover:text-white' : 'text-gray-500 hover:text-gray-700'
                )}
                data-testid="match-camera-toggle-details"
              >
                <Info className="w-3 h-3" />
                {showDetails ? 'Hide' : 'Details'}
              </button>
            </div>

            {/* Quick Summary */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div
                className={cn(
                  'flex items-center gap-1.5',
                  isDark ? 'text-white/70' : 'text-gray-600'
                )}
              >
                <Camera className="w-3 h-3" />
                <span>{result.cameraAngle.replace('-', ' ')}</span>
              </div>
              <div
                className={cn(
                  'flex items-center gap-1.5',
                  isDark ? 'text-white/70' : 'text-gray-600'
                )}
              >
                <span className="font-mono">{result.focalLength}mm</span>
              </div>
              <div
                className={cn(
                  'flex items-center gap-1.5',
                  isDark ? 'text-white/70' : 'text-gray-600'
                )}
              >
                <span>DoF: {result.depthOfField}</span>
              </div>
              <div
                className={cn(
                  'flex items-center gap-1.5',
                  isDark ? 'text-white/70' : 'text-gray-600'
                )}
              >
                <span>{result.lightingCondition.replace('-', ' ')}</span>
              </div>
            </div>

            {/* Confidence Bar */}
            <div className="mt-2">
              <div
                className={cn(
                  'flex justify-between text-xs mb-1',
                  isDark ? 'text-white/50' : 'text-gray-500'
                )}
              >
                <span>Confidence</span>
                <span>{Math.round(result.confidence * 100)}%</span>
              </div>
              <div
                className={cn(
                  'h-1 rounded-full overflow-hidden',
                  isDark ? 'bg-white/10' : 'bg-gray-200'
                )}
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${result.confidence * 100}%` }}
                  transition={{ duration: 0.5 }}
                  className={cn(
                    'h-full rounded-full',
                    result.confidence > 0.7
                      ? 'bg-green-500'
                      : result.confidence > 0.4
                      ? 'bg-yellow-500'
                      : 'bg-red-500'
                  )}
                />
              </div>
            </div>

            {/* Detailed Reasoning */}
            <AnimatePresence>
              {showDetails && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="mt-3 pt-3 border-t border-white/10"
                >
                  <div className="space-y-2 text-xs">
                    {result.reasoning.angle && (
                      <div>
                        <span
                          className={cn(
                            'font-medium',
                            isDark ? 'text-white/80' : 'text-gray-700'
                          )}
                        >
                          Angle:
                        </span>
                        <p
                          className={cn(isDark ? 'text-white/50' : 'text-gray-500')}
                        >
                          {result.reasoning.angle}
                        </p>
                      </div>
                    )}
                    {result.reasoning.focal && (
                      <div>
                        <span
                          className={cn(
                            'font-medium',
                            isDark ? 'text-white/80' : 'text-gray-700'
                          )}
                        >
                          Focal Length:
                        </span>
                        <p
                          className={cn(isDark ? 'text-white/50' : 'text-gray-500')}
                        >
                          {result.reasoning.focal}
                        </p>
                      </div>
                    )}
                    {result.reasoning.dof && (
                      <div>
                        <span
                          className={cn(
                            'font-medium',
                            isDark ? 'text-white/80' : 'text-gray-700'
                          )}
                        >
                          Depth of Field:
                        </span>
                        <p
                          className={cn(isDark ? 'text-white/50' : 'text-gray-500')}
                        >
                          {result.reasoning.dof}
                        </p>
                      </div>
                    )}
                    {result.reasoning.lighting && (
                      <div>
                        <span
                          className={cn(
                            'font-medium',
                            isDark ? 'text-white/80' : 'text-gray-700'
                          )}
                        >
                          Lighting:
                        </span>
                        <p
                          className={cn(isDark ? 'text-white/50' : 'text-gray-500')}
                        >
                          {result.reasoning.lighting}
                        </p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hint Text */}
      {state === 'idle' && (
        <p
          className={cn(
            'text-xs mt-1',
            isDark ? 'text-white/40' : 'text-gray-400'
          )}
          data-testid="match-camera-hint"
        >
          Upload a reference image to match its camera settings
        </p>
      )}
    </div>
  );
}
