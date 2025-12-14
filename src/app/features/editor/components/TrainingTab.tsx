'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Package,
  User,
  Palette,
  Grid,
  Upload,
  Play,
  Loader2,
  CheckCircle,
  Clock,
  AlertCircle,
  ChevronRight,
  X,
  Info,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { CollapsibleSection } from './CollapsibleSection';
import { AnimatedProgressRing } from '@/components/ui/AnimatedProgressRing';

// ==================== Types ====================

export type IPType =
  | 'multi_object_set'
  | 'defined_character'
  | 'character_variants'
  | 'stylized_scene'
  | 'object_variants'
  | 'icons'
  | 'other';

export type TrainingStatus =
  | 'Created'
  | 'InProgress'
  | 'Completed'
  | 'Failed'
  | 'Stopping'
  | 'Stopped';

export interface TrainingProject {
  id: string;
  name: string;
  description?: string;
  ipType: IPType;
  status: TrainingStatus;
  progress?: number;
  createdAt: string;
  modelId?: string;
  generationPrefix?: string;
}

// ==================== Constants ====================

const IP_TYPES = [
  { id: 'defined_character' as const, label: 'Character', icon: User, description: 'Train on a specific person or character' },
  { id: 'object_variants' as const, label: 'Object', icon: Package, description: 'Product photos or specific objects' },
  { id: 'stylized_scene' as const, label: 'Style', icon: Palette, description: 'Artistic style or visual aesthetic' },
  { id: 'icons' as const, label: 'Icons', icon: Grid, description: 'Icon sets or small graphics' },
] as const;

const STATUS_CONFIG: Record<TrainingStatus, { icon: React.ElementType; color: string; label: string }> = {
  Created: { icon: Clock, color: 'text-gray-500', label: 'Draft' },
  InProgress: { icon: Loader2, color: 'text-blue-500', label: 'Training' },
  Completed: { icon: CheckCircle, color: 'text-green-500', label: 'Ready' },
  Failed: { icon: AlertCircle, color: 'text-red-500', label: 'Failed' },
  Stopping: { icon: Loader2, color: 'text-orange-500', label: 'Stopping' },
  Stopped: { icon: AlertCircle, color: 'text-orange-500', label: 'Stopped' },
};

// ==================== Components ====================

interface TrainingTabProps {
  onSelectModel: (modelId: string, prefix: string) => void;
  isProcessing: boolean;
}

export function TrainingTab({ onSelectModel, isProcessing }: TrainingTabProps) {
  const [projects, setProjects] = useState<TrainingProject[]>([
    // Mock data for UI demonstration
    {
      id: '1',
      name: 'Brand Character',
      ipType: 'defined_character',
      status: 'Completed',
      createdAt: '2024-12-01',
      modelId: 'model_abc123',
      generationPrefix: 'branded character',
    },
    {
      id: '2',
      name: 'Product Photos',
      ipType: 'object_variants',
      status: 'InProgress',
      progress: 67,
      createdAt: '2024-12-05',
    },
  ]);

  const [showNewProject, setShowNewProject] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [selectedIpType, setSelectedIpType] = useState<IPType>('defined_character');
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [trainingVersion, setTrainingVersion] = useState<'light' | 'max'>('light');
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateProject = useCallback(async () => {
    if (!projectName.trim() || uploadedImages.length < 5) return;

    setIsCreating(true);
    try {
      // TODO: Implement actual API call
      const newProject: TrainingProject = {
        id: Date.now().toString(),
        name: projectName,
        ipType: selectedIpType,
        status: 'Created',
        createdAt: new Date().toISOString(),
      };

      setProjects((prev) => [newProject, ...prev]);
      setShowNewProject(false);
      setProjectName('');
      setUploadedImages([]);
    } catch (error) {
      console.error('Failed to create project:', error);
    } finally {
      setIsCreating(false);
    }
  }, [projectName, selectedIpType, uploadedImages]);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setUploadedImages((prev) => [...prev, ...Array.from(files)]);
    }
  }, []);

  const handleRemoveImage = useCallback((index: number) => {
    setUploadedImages((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleUseModel = useCallback((project: TrainingProject) => {
    if (project.modelId && project.generationPrefix) {
      onSelectModel(project.modelId, project.generationPrefix);
    }
  }, [onSelectModel]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2 text-blue-600">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-100">
          <Palette className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-semibold">Tailored Generation</h3>
          <p className="text-xs text-gray-500">Train custom models on your images</p>
        </div>
      </div>

      {/* Info Banner */}
      <div className="flex gap-2 p-3 bg-blue-50 rounded-lg">
        <Info className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
        <p className="text-xs text-blue-700">
          Train a custom model with 5-50 images for consistent style, character, or product generation.
        </p>
      </div>

      {/* Projects List */}
      <CollapsibleSection title="Your Projects" icon={Package} defaultOpen>
        <div className="space-y-2">
          {/* New Project Button */}
          <button
            onClick={() => setShowNewProject(true)}
            className="w-full flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New Project</span>
          </button>

          {/* Project Cards */}
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onUse={() => handleUseModel(project)}
              disabled={isProcessing}
            />
          ))}

          {projects.length === 0 && !showNewProject && (
            <div className="py-8 text-center text-sm text-gray-500">
              No training projects yet. Create your first one!
            </div>
          )}
        </div>
      </CollapsibleSection>

      {/* New Project Form */}
      <AnimatePresence>
        {showNewProject && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 bg-gray-50 rounded-xl space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-gray-900">New Training Project</h4>
                <button
                  onClick={() => setShowNewProject(false)}
                  className="p-1 text-gray-400 hover:text-gray-600 rounded"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Project Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-600">Project Name</label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g., Brand Character"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              {/* IP Type Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-600">Training Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {IP_TYPES.map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setSelectedIpType(type.id)}
                      className={cn(
                        'flex items-center gap-2 p-2 rounded-lg border transition-all text-left',
                        selectedIpType === type.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      )}
                    >
                      <type.icon className={cn(
                        'w-4 h-4',
                        selectedIpType === type.id ? 'text-blue-500' : 'text-gray-400'
                      )} />
                      <span className={cn(
                        'text-xs font-medium',
                        selectedIpType === type.id ? 'text-blue-700' : 'text-gray-600'
                      )}>
                        {type.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Image Upload */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-600">
                  Training Images ({uploadedImages.length}/50)
                </label>
                <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="training-upload"
                  />
                  <label
                    htmlFor="training-upload"
                    className="flex flex-col items-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-6 h-6 text-gray-400" />
                    <span className="text-xs text-gray-500">
                      Drop images or click to upload (5-50 images)
                    </span>
                  </label>
                </div>

                {/* Image Previews */}
                {uploadedImages.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {uploadedImages.slice(0, 8).map((file, index) => (
                      <div
                        key={index}
                        className="relative w-10 h-10 rounded overflow-hidden group"
                      >
                        <img
                          src={URL.createObjectURL(file)}
                          alt={`Upload ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          onClick={() => handleRemoveImage(index)}
                          className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                        >
                          <X className="w-3 h-3 text-white" />
                        </button>
                      </div>
                    ))}
                    {uploadedImages.length > 8 && (
                      <div className="w-10 h-10 rounded bg-gray-100 flex items-center justify-center text-xs text-gray-500">
                        +{uploadedImages.length - 8}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Training Version */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-600">Training Version</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setTrainingVersion('light')}
                    className={cn(
                      'flex-1 py-2 text-xs font-medium rounded-lg border transition-all',
                      trainingVersion === 'light'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                    )}
                  >
                    Light (Faster)
                  </button>
                  <button
                    onClick={() => setTrainingVersion('max')}
                    className={cn(
                      'flex-1 py-2 text-xs font-medium rounded-lg border transition-all',
                      trainingVersion === 'max'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                    )}
                  >
                    Max (Best Quality)
                  </button>
                </div>
              </div>

              {/* Create Button */}
              <button
                onClick={handleCreateProject}
                disabled={isCreating || !projectName.trim() || uploadedImages.length < 5}
                className={cn(
                  'w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition-all',
                  !projectName.trim() || uploadedImages.length < 5
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg hover:shadow-xl'
                )}
              >
                {isCreating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Start Training</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ==================== Project Card ====================

interface ProjectCardProps {
  project: TrainingProject;
  onUse: () => void;
  disabled: boolean;
}

function ProjectCard({ project, onUse, disabled }: ProjectCardProps) {
  const statusConfig = STATUS_CONFIG[project.status];
  const StatusIcon = statusConfig.icon;
  const ipTypeConfig = IP_TYPES.find((t) => t.id === project.ipType);
  const TypeIcon = ipTypeConfig?.icon || Package;

  return (
    <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:border-gray-300 transition-colors">
      {/* Type Icon */}
      <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-gray-100">
        <TypeIcon className="w-4 h-4 text-gray-500" />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium text-gray-900 truncate">{project.name}</h4>
        <div className="flex items-center gap-2 mt-0.5">
          {project.status === 'InProgress' ? (
            <AnimatedProgressRing
              progress={project.progress}
              variant="blue"
              size="xs"
              data-testid={`training-status-ring-${project.id}`}
            />
          ) : (
            <StatusIcon className={cn('w-3 h-3', statusConfig.color)} />
          )}
          <span className={cn('text-xs', statusConfig.color)}>
            {statusConfig.label}
            {project.progress !== undefined && project.status === 'InProgress' && ` ${project.progress}%`}
          </span>
        </div>
      </div>

      {/* Action */}
      {project.status === 'Completed' && (
        <button
          onClick={onUse}
          disabled={disabled}
          className="px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors disabled:opacity-50"
        >
          Use
        </button>
      )}

      <ChevronRight className="w-4 h-4 text-gray-400" />
    </div>
  );
}

export default TrainingTab;







