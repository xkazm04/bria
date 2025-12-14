'use client';

import { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Image as ImageIcon, CheckCircle, Loader2, AlertCircle, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useStyleDNAStore } from '@/lib/styleDna';
import type { ReferenceImageAnalysis } from '@/lib/styleDna';

interface StyleDNAReferenceImagesProps {
  styleDnaId: string;
  images: ReferenceImageAnalysis[];
}

export function StyleDNAReferenceImages({ styleDnaId, images }: StyleDNAReferenceImagesProps) {
  const addReferenceImages = useStyleDNAStore((state) => state.addReferenceImages);
  const removeReferenceImage = useStyleDNAStore((state) => state.removeReferenceImage);

  const [isDragging, setIsDragging] = useState(false);
  const [previewImage, setPreviewImage] = useState<ReferenceImageAnalysis | null>(null);

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files) return;

      const imageUrls: string[] = [];

      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;

        // Convert to data URL
        const reader = new FileReader();
        const dataUrl = await new Promise<string>((resolve) => {
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(file);
        });

        imageUrls.push(dataUrl);
      }

      if (imageUrls.length > 0) {
        addReferenceImages(styleDnaId, imageUrls);
      }
    },
    [styleDnaId, addReferenceImages]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-gray-500" />
          Reference Images ({images.length}/10)
        </h4>
        <span className="text-xs text-gray-500">Min: 3 recommended</span>
      </div>

      {/* Upload Area */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={cn(
          'border-2 border-dashed rounded-lg p-4 transition-all',
          isDragging
            ? 'border-purple-500 bg-purple-50'
            : 'border-gray-200 hover:border-gray-300'
        )}
      >
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
          id={`ref-upload-${styleDnaId}`}
        />
        <label
          htmlFor={`ref-upload-${styleDnaId}`}
          className="flex flex-col items-center gap-2 cursor-pointer"
        >
          <Upload className={cn('w-6 h-6', isDragging ? 'text-purple-500' : 'text-gray-400')} />
          <span className="text-xs text-center text-gray-500">
            Drop images or click to upload
            <br />
            <span className="text-gray-400">5-10 images recommended</span>
          </span>
        </label>
      </div>

      {/* Image Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-4 gap-2">
          <AnimatePresence>
            {images.map((image) => (
              <motion.div
                key={image.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="relative aspect-square rounded-lg overflow-hidden group border border-gray-200"
              >
                {/* Image */}
                <img
                  src={image.imageUrl}
                  alt="Reference"
                  className="w-full h-full object-cover"
                />

                {/* Confidence Badge */}
                {image.confidence > 0 && (
                  <div className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-black/60 rounded text-[10px] text-white font-medium">
                    {Math.round(image.confidence * 100)}%
                  </div>
                )}

                {/* Status Badge */}
                <div className="absolute top-1 right-1">
                  {image.confidence > 0 ? (
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center shadow">
                      <CheckCircle className="w-3 h-3 text-white" />
                    </div>
                  ) : image.confidence === 0 && image.structuredPrompt?.short_description ? (
                    <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center shadow animate-pulse">
                      <Loader2 className="w-3 h-3 text-white animate-spin" />
                    </div>
                  ) : (
                    <div className="w-5 h-5 bg-gray-500 rounded-full flex items-center justify-center shadow">
                      <AlertCircle className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>

                {/* Hover Actions */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  {image.confidence > 0 && (
                    <button
                      onClick={() => setPreviewImage(image)}
                      className="p-1.5 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
                      title="View analysis"
                      data-testid={`ref-image-preview-${image.id}`}
                    >
                      <Eye className="w-4 h-4 text-white" />
                    </button>
                  )}
                  <button
                    onClick={() => removeReferenceImage(styleDnaId, image.id)}
                    className="p-1.5 bg-red-500/80 hover:bg-red-500 rounded-full transition-colors"
                    title="Remove"
                    data-testid={`ref-image-remove-${image.id}`}
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Image Preview Modal */}
      <AnimatePresence>
        {previewImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
            onClick={() => setPreviewImage(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800">Image Analysis</h3>
                <button
                  onClick={() => setPreviewImage(null)}
                  className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                  data-testid="close-preview-btn"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Content */}
              <div className="p-4 space-y-4">
                {/* Image */}
                <div className="aspect-video rounded-lg overflow-hidden bg-gray-100">
                  <img
                    src={previewImage.imageUrl}
                    alt="Preview"
                    className="w-full h-full object-contain"
                  />
                </div>

                {/* Analysis Details */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Color Grading */}
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Color Grading</h4>
                    <div className="space-y-1.5 text-xs text-gray-600">
                      <p>
                        <span className="text-gray-400">Contrast:</span>{' '}
                        {previewImage.colorGrading.contrast}
                      </p>
                      <p>
                        <span className="text-gray-400">Saturation:</span>{' '}
                        {previewImage.colorGrading.saturation}
                      </p>
                    </div>
                  </div>

                  {/* Lighting */}
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Lighting</h4>
                    <div className="space-y-1.5 text-xs text-gray-600">
                      <p>
                        <span className="text-gray-400">Source:</span>{' '}
                        {previewImage.lighting.primaryLightSource || 'N/A'}
                      </p>
                      <p>
                        <span className="text-gray-400">Style:</span>{' '}
                        {previewImage.lighting.lightingStyle || 'N/A'}
                      </p>
                    </div>
                  </div>

                  {/* Composition */}
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Composition</h4>
                    <div className="space-y-1.5 text-xs text-gray-600">
                      <p>
                        <span className="text-gray-400">Style:</span>{' '}
                        {previewImage.composition.dominantComposition || 'N/A'}
                      </p>
                      <p>
                        <span className="text-gray-400">Space:</span>{' '}
                        {previewImage.composition.negativeSpace || 'N/A'}
                      </p>
                    </div>
                  </div>

                  {/* Aesthetics */}
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Aesthetics</h4>
                    <div className="space-y-1.5 text-xs text-gray-600">
                      <p>
                        <span className="text-gray-400">Temperature:</span>{' '}
                        {previewImage.aesthetics.colorTemperature || 'N/A'}
                      </p>
                      <p>
                        <span className="text-gray-400">Mood:</span>{' '}
                        {previewImage.aesthetics.overallMood || 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Keywords */}
                {previewImage.extractedKeywords.length > 0 && (
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Extracted Keywords</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {previewImage.extractedKeywords.map((kw, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 text-xs font-medium text-purple-700 bg-purple-100 rounded-full"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Confidence */}
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <span className="text-sm font-medium text-green-700">Analysis Confidence</span>
                  <span className="text-lg font-bold text-green-600">
                    {Math.round(previewImage.confidence * 100)}%
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
