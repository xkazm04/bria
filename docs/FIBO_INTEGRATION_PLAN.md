# FIBO Feature Integration Plan

## Overview

This document outlines the implementation plan to integrate advanced FIBO features into the Bria Studio editor, matching the existing UI/UX patterns.

---

## Table of Contents

1. [Feature 1: Lighting/Camera Control Toolbar](#feature-1-lightingcamera-control-toolbar)
2. [Feature 2: Inspire Mode (Context Menu)](#feature-2-inspire-mode-context-menu)
3. [Feature 3: Training Mode (Left Sidebar Tab)](#feature-3-training-mode-left-sidebar-tab)
4. [Feature 4: MultiModal ControlNet (Experimental)](#feature-4-multimodal-controlnet-experimental)
5. [Implementation Phases](#implementation-phases)
6. [File Structure](#file-structure)

---

## Feature 1: Lighting/Camera Control Toolbar

### UX Design

The bottom toolbar will have **two modes** that users can toggle between:

1. **Edit Mode** (current) - Aperture, Focus, Contrast, Erase, Blend, Expand, Remove BG, Enhance, Gen Fill
2. **FIBO Mode** (new) - Lighting presets, Camera angles, Mood presets, Quick refinements

### Components to Create/Modify

#### 1.1 New: `FiboToolbar.tsx`

```
Location: src/app/features/editor/components/FiboToolbar.tsx
```

A specialized toolbar for FIBO lighting/camera controls with preset buttons.

#### 1.2 Modify: `BottomToolbar.tsx`

Add a mode toggle button to switch between Edit Mode and FIBO Mode.

### UI Wireframe

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  [Edit Mode] [FIBO Mode]  ←── Toggle switches                                │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  FIBO Mode Active:                                                           │
│                                                                              │
│  💡 LIGHTING                                                                 │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐    │
│  │ Soft    │ │Dramatic │ │ Golden  │ │Overcast │ │  Neon   │ │  Rim    │    │
│  │ Studio  │ │ Studio  │ │  Hour   │ │         │ │  Glow   │ │ Light   │    │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘    │
│                                                                              │
│  📷 CAMERA ANGLE                                                             │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐    │
│  │Eye Level│ │Low Angle│ │High Angl│ │  Dutch  │ │Close-Up │ │Cinematic│    │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘    │
│                                                                              │
│  🎨 MOOD                                                                     │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐                            │
│  │Dramatic │ │ Serene  │ │Energetic│ │Mysteriou│                            │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘                            │
│                                                                              │
│                                               [ 🔄 Apply FIBO Settings ]      │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Implementation Details

```typescript
// New file: src/app/features/editor/components/FiboToolbar.tsx

'use client';

import { useState } from 'react';
import { Sun, Camera, Palette, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  LIGHTING_PRESETS, 
  CAMERA_ANGLE_PRESETS, 
  MOOD_PRESETS,
  type LightingPresetId,
  type CameraPresetId,
  type MoodPresetId,
} from '@/lib/fibo/presets';

export interface FiboToolbarSettings {
  lightingPreset: LightingPresetId | null;
  cameraPreset: CameraPresetId | null;
  moodPreset: MoodPresetId | null;
}

interface FiboToolbarProps {
  settings: FiboToolbarSettings;
  onSettingsChange: (settings: FiboToolbarSettings) => void;
  onApply: () => void;
  disabled: boolean;
  isProcessing: boolean;
}

export function FiboToolbar({
  settings,
  onSettingsChange,
  onApply,
  disabled,
  isProcessing,
}: FiboToolbarProps) {
  // ... implementation
}
```

### State Management Updates

Add to `src/lib/store.ts`:

```typescript
interface EditorStore {
  // ... existing state
  
  // FIBO Toolbar State
  toolbarMode: 'edit' | 'fibo';
  fiboSettings: FiboToolbarSettings;
  
  // Actions
  setToolbarMode: (mode: 'edit' | 'fibo') => void;
  setFiboSettings: (settings: Partial<FiboToolbarSettings>) => void;
}
```

---

## Feature 2: Inspire Mode (Context Menu)

### UX Design

When user right-clicks on an image in the canvas, a context menu appears with the option "✨ Inspire" among other options.

### Context Menu Structure

```
┌────────────────────────────┐
│ ✂️ Copy                    │
│ 📋 Paste                   │
│ ─────────────────────────  │
│ ✨ Inspire                 │  ← New: Opens Inspire Modal
│ 🔄 Refine with FIBO        │  ← New: Opens Refine Panel
│ ─────────────────────────  │
│ 🗑️ Clear Canvas           │
│ ↩️ Reset to Original       │
└────────────────────────────┘
```

### Components to Create/Modify

#### 2.1 New: `CanvasContextMenu.tsx`

```
Location: src/app/features/editor/components/CanvasContextMenu.tsx
```

#### 2.2 New: `InspireModal.tsx`

Modal dialog for Inspire mode configuration.

```
Location: src/app/features/editor/components/InspireModal.tsx
```

### UI Wireframe - Inspire Modal

```
┌─────────────────────────────────────────────────────────────────┐
│  ✨ Inspire from Image                                     [X]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────┐  ┌─────────────────────────────────────┐  │
│  │                 │  │                                     │  │
│  │    Reference    │  │  Extracted Structured Prompt        │  │
│  │     Image       │  │                                     │  │
│  │   (Thumbnail)   │  │  Short Description: ...             │  │
│  │                 │  │  Lighting: Studio, soft, front      │  │
│  │                 │  │  Camera: Eye-level, 50mm            │  │
│  └─────────────────┘  │  Mood: Professional, clean          │  │
│                       │                                     │  │
│                       └─────────────────────────────────────┘  │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Refinement Prompt (optional)                             │   │
│  │ "Make it warmer, add golden hour lighting..."            │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  Aspect Ratio: [1:1] [16:9] [9:16] [4:3] [3:4]                 │
│                                                                 │
│                              [Cancel]  [✨ Generate Inspired]   │
└─────────────────────────────────────────────────────────────────┘
```

### Implementation Details

```typescript
// New file: src/app/features/editor/components/CanvasContextMenu.tsx

'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Copy, 
  Clipboard, 
  Sparkles, 
  RefreshCw, 
  Trash2, 
  RotateCcw 
} from 'lucide-react';

interface ContextMenuProps {
  x: number;
  y: number;
  isOpen: boolean;
  onClose: () => void;
  onInspire: () => void;
  onRefine: () => void;
  onCopy: () => void;
  onPaste: () => void;
  onClear: () => void;
  onReset: () => void;
  hasImage: boolean;
  hasStructuredPrompt: boolean;
}

export function CanvasContextMenu({
  x,
  y,
  isOpen,
  onClose,
  onInspire,
  onRefine,
  onCopy,
  onPaste,
  onClear,
  onReset,
  hasImage,
  hasStructuredPrompt,
}: ContextMenuProps) {
  // Position context menu within viewport
  // Close on click outside
  // Keyboard navigation support
}
```

### Canvas Modification

Update `src/components/editor/Canvas.tsx` to add context menu support:

```typescript
// Add onContextMenu handler
<motion.div
  onContextMenu={(e) => {
    e.preventDefault();
    onContextMenu?.(e.clientX, e.clientY);
  }}
  // ... rest of component
>
```

---

## Feature 3: Training Mode (Left Sidebar Tab)

### UX Design

Add a new tab "Training" to the left sidebar alongside existing tabs (Layers, AI Assistant, Generation).

### Tab Structure

```
┌──────────────────────────────────────────────────────────────────┐
│  [Layers] [AI Assistant] [Generation] [🎯 Training]              │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  🎯 Tailored Generation                                          │
│                                                                  │
│  Train a custom model on your images for consistent              │
│  style, character, or product generation.                        │
│                                                                  │
│  ─────────────────────────────────────────────────────────────   │
│                                                                  │
│  📁 Projects                                                     │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ + New Project                                              │  │
│  ├────────────────────────────────────────────────────────────┤  │
│  │ 📦 Product Shots       ✅ Completed    [Use] [...]        │  │
│  │ 👤 Brand Character     🔄 Training 45% [...]              │  │
│  │ 🎨 Style Transfer      📝 Draft        [Edit] [...]       │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ─────────────────────────────────────────────────────────────   │
│                                                                  │
│  🚀 Quick Start                                                  │
│                                                                  │
│  Project Name: [________________________]                        │
│                                                                  │
│  IP Type:                                                        │
│  [Defined Character] [Object Variants] [Style] [Icons]          │
│                                                                  │
│  Training Images (5-50 recommended):                             │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │                                                            │  │
│  │     Drop images here or click to upload                    │  │
│  │                                                            │  │
│  │  📷 📷 📷 📷 📷   (thumbnails of uploaded images)         │  │
│  │                                                            │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  Training Version:                                               │
│  [◉ Light (faster, fewer images)] [○ Max (best quality)]        │
│                                                                  │
│                         [Start Training]                         │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

### Components to Create

#### 3.1 New: `TrainingTab.tsx`

```
Location: src/app/features/editor/components/TrainingTab.tsx
```

Main training tab component with project list and quick start form.

#### 3.2 New: `ProjectCard.tsx`

```
Location: src/app/features/editor/components/training/ProjectCard.tsx
```

Card component for displaying training projects.

#### 3.3 New: `TrainingUploader.tsx`

```
Location: src/app/features/editor/components/training/TrainingUploader.tsx
```

Drag-and-drop uploader for training images.

#### 3.4 New: `TrainingProgress.tsx`

```
Location: src/app/features/editor/components/training/TrainingProgress.tsx
```

Progress indicator for ongoing training.

### Implementation Details

```typescript
// New file: src/app/features/editor/components/TrainingTab.tsx

'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Package, 
  User, 
  Palette, 
  Grid, 
  Upload,
  Play,
  Pause,
} from 'lucide-react';
import { useTraining } from '@/hooks/useTraining';
import { CollapsibleSection } from './CollapsibleSection';
import { ProjectCard } from './training/ProjectCard';
import { TrainingUploader } from './training/TrainingUploader';

const IP_TYPES = [
  { id: 'defined_character', label: 'Character', icon: User },
  { id: 'object_variants', label: 'Object', icon: Package },
  { id: 'stylized_scene', label: 'Style', icon: Palette },
  { id: 'icons', label: 'Icons', icon: Grid },
] as const;

interface TrainingTabProps {
  onSelectModel: (modelId: string) => void;
  isProcessing: boolean;
}

export function TrainingTab({ onSelectModel, isProcessing }: TrainingTabProps) {
  const {
    projects,
    isLoading,
    startTraining,
    checkStatus,
    generateWithModel,
  } = useTraining();

  const [projectName, setProjectName] = useState('');
  const [ipType, setIpType] = useState<string>('defined_character');
  const [images, setImages] = useState<File[]>([]);
  const [trainingVersion, setTrainingVersion] = useState<'light' | 'max'>('light');

  // ... implementation
}
```

### API Routes to Create

```
src/app/api/fibo/training/
├── route.ts                 # GET projects, POST new training
├── [projectId]/
│   ├── route.ts            # GET project details, DELETE project
│   └── datasets/
│       └── route.ts        # GET datasets, POST new dataset
├── models/
│   ├── route.ts            # GET models
│   └── [modelId]/
│       ├── route.ts        # GET model status
│       ├── start/
│       │   └── route.ts    # POST start training
│       └── generate/
│           └── route.ts    # POST generate with model
```

### Modify Left Sidebar

Update `src/app/features/editor/components/LeftSidebar.tsx`:

```typescript
import { TrainingTab } from './TrainingTab';

export type SidebarTab = 'layers' | 'assistant' | 'generation' | 'training';

const TABS = [
  { id: 'layers' as const, label: 'Layers', icon: Layers },
  { id: 'assistant' as const, label: 'AI Assistant', icon: MessageSquare },
  { id: 'generation' as const, label: 'Generation', icon: Sliders },
  { id: 'training' as const, label: 'Training', icon: Target },
];
```

---

## Feature 4: MultiModal ControlNet (Experimental)

### UX Design Decision

Based on the existing UI patterns, the MultiModal ControlNet will be integrated as an **experimental feature panel** in the Right Sidebar, accessible when the user has an image loaded.

### Placement & Activation

1. **Activation**: Toggle in the Right Sidebar header (experimental features section)
2. **Use Case**: Advanced users who want to combine spatial conditioning (edge, depth, pose) with FIBO's semantic control
3. **Visual Indicator**: "🧪 Experimental" badge

### UI Wireframe - Right Sidebar Extension

```
┌─────────────────────────────────────────────────────────────────┐
│  Output History                                                  │
│  [thumbnails...]                                                 │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│  Export                                                          │
│  [Export options...]                                             │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│  🧪 Experimental Features                                        │
│  ──────────────────────────────────────────────────────────────  │
│                                                                  │
│  [▼] MultiModal ControlNet                                       │
│                                                                  │
│  Reference Image: [Current Canvas A]                             │
│                                                                  │
│  Control Types:                                                  │
│  [✓] Canny Edge    Strength: [====|====] 0.7                    │
│  [ ] Depth Map     Strength: [====|====] 0.5                    │
│  [ ] Pose          Strength: [====|====] 0.8                    │
│                                                                  │
│  Preview extracted conditions:                                   │
│  ┌────────┐ ┌────────┐ ┌────────┐                               │
│  │ Edges  │ │ Depth  │ │  Pose  │                               │
│  └────────┘ └────────┘ └────────┘                               │
│                                                                  │
│  Combine with FIBO:                                              │
│  [✓] Apply current FIBO settings                                │
│  [✓] Preserve spatial structure                                  │
│                                                                  │
│                     [Generate with ControlNet]                   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Alternative Use Cases for ControlNet

1. **Background Replacement with Structure Preservation**
   - Use depth map to maintain subject placement
   - Apply new background via FIBO

2. **Pose-Guided Character Generation**
   - Extract pose from reference image
   - Generate new character with same pose using FIBO

3. **Style Transfer with Edge Preservation**
   - Extract edges from source image
   - Apply artistic style via FIBO presets

### Components to Create

#### 4.1 New: `ControlNetPanel.tsx`

```
Location: src/app/features/editor/components/experimental/ControlNetPanel.tsx
```

#### 4.2 New: `ControlPreview.tsx`

```
Location: src/app/features/editor/components/experimental/ControlPreview.tsx
```

### Implementation Details

```typescript
// New file: src/app/features/editor/components/experimental/ControlNetPanel.tsx

'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Beaker, Eye, Mountain, PersonStanding } from 'lucide-react';
import { Slider } from '@/components/ui/Slider';
import { CollapsibleSection } from '../CollapsibleSection';

interface ControlType {
  id: 'canny' | 'depth' | 'pose';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  enabled: boolean;
  strength: number;
}

interface ControlNetPanelProps {
  sourceImageUrl: string | null;
  onGenerate: (options: ControlNetOptions) => void;
  isProcessing: boolean;
  fiboSettings: FiboToolbarSettings;
}

export function ControlNetPanel({
  sourceImageUrl,
  onGenerate,
  isProcessing,
  fiboSettings,
}: ControlNetPanelProps) {
  const [controls, setControls] = useState<ControlType[]>([
    { id: 'canny', label: 'Canny Edge', icon: Eye, enabled: true, strength: 0.7 },
    { id: 'depth', label: 'Depth Map', icon: Mountain, enabled: false, strength: 0.5 },
    { id: 'pose', label: 'Pose', icon: PersonStanding, enabled: false, strength: 0.8 },
  ]);
  
  const [combineFibo, setCombineFibo] = useState(true);
  const [preserveStructure, setPreserveStructure] = useState(true);

  // ... implementation
}
```

### API Routes to Create

```
src/app/api/fibo/controlnet/
├── route.ts              # POST generate with ControlNet
├── extract/
│   └── route.ts         # POST extract conditions (canny, depth, pose)
└── preview/
    └── route.ts         # POST preview extracted conditions
```

---

## Implementation Phases

### Phase 1: Foundation (Days 1-3)

1. **Create FIBO Presets Library**
   - `src/lib/fibo/presets.ts` - Lighting, Camera, Mood presets
   - Unit tests for preset application

2. **Update Store**
   - Add toolbar mode state
   - Add FIBO settings state
   - Add training state

3. **Create Base Components**
   - `FiboToolbar.tsx`
   - `CanvasContextMenu.tsx`

### Phase 2: Core Features (Days 4-8)

1. **Toolbar Mode Switching**
   - Modify `BottomToolbar.tsx`
   - Implement `FiboToolbar.tsx`
   - Wire up to generation flow

2. **Context Menu & Inspire Mode**
   - Implement `CanvasContextMenu.tsx`
   - Implement `InspireModal.tsx`
   - Add context menu to `Canvas.tsx`
   - Create `/api/fibo/inspire` integration

3. **Training Tab**
   - Implement `TrainingTab.tsx`
   - Create training API routes
   - Implement `TrainingService.ts`

### Phase 3: Advanced Features (Days 9-12)

1. **ControlNet Panel**
   - Implement `ControlNetPanel.tsx`
   - Create ControlNet API routes
   - Implement `ControlNetService.ts`

2. **Integration Testing**
   - End-to-end testing of all features
   - Performance optimization

### Phase 4: Polish (Days 13-15)

1. **UI/UX Refinement**
   - Animations and transitions
   - Loading states
   - Error handling

2. **Documentation**
   - Update README
   - API documentation
   - User guide

---

## File Structure

```
src/
├── app/
│   ├── api/
│   │   └── fibo/
│   │       ├── generate/
│   │       │   └── route.ts        # (existing)
│   │       ├── inspire/
│   │       │   └── route.ts        # (existing)
│   │       ├── refine/
│   │       │   └── route.ts        # (existing)
│   │       ├── training/           # NEW
│   │       │   ├── route.ts
│   │       │   ├── [projectId]/
│   │       │   │   └── route.ts
│   │       │   └── models/
│   │       │       └── [modelId]/
│   │       │           ├── route.ts
│   │       │           └── generate/
│   │       │               └── route.ts
│   │       └── controlnet/         # NEW
│   │           ├── route.ts
│   │           └── extract/
│   │               └── route.ts
│   │
│   ├── editor/
│   │   └── light/
│   │       └── page.tsx            # MODIFY
│   │
│   └── features/
│       └── editor/
│           ├── components/
│           │   ├── index.ts        # MODIFY - add exports
│           │   ├── BottomToolbar.tsx  # MODIFY
│           │   ├── FiboToolbar.tsx    # NEW
│           │   ├── LeftSidebar.tsx    # MODIFY
│           │   ├── CanvasContextMenu.tsx  # NEW
│           │   ├── InspireModal.tsx       # NEW
│           │   ├── TrainingTab.tsx        # NEW
│           │   ├── training/              # NEW
│           │   │   ├── ProjectCard.tsx
│           │   │   ├── TrainingUploader.tsx
│           │   │   └── TrainingProgress.tsx
│           │   └── experimental/          # NEW
│           │       ├── ControlNetPanel.tsx
│           │       └── ControlPreview.tsx
│           │
│           └── lib/
│               ├── index.ts        # MODIFY
│               └── fiboPresets.ts  # NEW - Extended presets
│
├── components/
│   └── editor/
│       └── Canvas.tsx              # MODIFY - add context menu
│
├── lib/
│   ├── store.ts                    # MODIFY
│   ├── types.ts                    # MODIFY
│   ├── fibo/
│   │   ├── client.ts               # (existing)
│   │   ├── presets.ts              # NEW - Full preset definitions
│   │   ├── TrainingService.ts      # NEW
│   │   └── ControlNetService.ts    # NEW
│   └── bria/
│       └── client.ts               # (existing)
│
└── hooks/
    ├── useFibo.ts                  # NEW
    ├── useTraining.ts              # NEW
    └── useControlNet.ts            # NEW
```

---

## Type Definitions to Add

```typescript
// Add to src/lib/types.ts

// ==================== FIBO Presets ====================

export type LightingPresetId = 
  | 'studio_soft'
  | 'studio_dramatic'
  | 'golden_hour'
  | 'overcast'
  | 'neon'
  | 'rim_light';

export type CameraPresetId = 
  | 'eye_level'
  | 'low_angle'
  | 'high_angle'
  | 'dutch_angle'
  | 'close_up'
  | 'wide_shot'
  | 'cinematic';

export type MoodPresetId = 
  | 'dramatic'
  | 'serene'
  | 'energetic'
  | 'mysterious';

export interface FiboToolbarSettings {
  lightingPreset: LightingPresetId | null;
  cameraPreset: CameraPresetId | null;
  moodPreset: MoodPresetId | null;
}

// ==================== Training ====================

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

export interface TrainingDataset {
  id: string;
  projectId: string;
  name: string;
  imageCount: number;
  status: 'draft' | 'completed';
}

// ==================== ControlNet ====================

export type ControlNetType = 'canny' | 'depth' | 'recoloring' | 'pose';

export interface ControlNetOptions {
  imageUrl: string;
  prompt: string;
  controlType: ControlNetType;
  controlStrength: number;
  seed?: number;
  aspectRatio?: AspectRatio;
}

export interface HybridControlOptions {
  referenceImageUrl: string;
  prompt: string;
  controlTypes: Array<{
    type: ControlNetType;
    strength: number;
  }>;
  fiboSettings?: FiboToolbarSettings;
  seed?: number;
}
```

---

## Environment Variables

Add to `.env.local`:

```env
# Existing
BRIA_API_TOKEN=your_bria_api_token
FAL_KEY=your_fal_api_key

# Optional for enhanced features
REPLICATE_API_TOKEN=your_replicate_token
GOOGLE_API_KEY=your_gemini_key
```

---

## Next Steps

1. Review this plan and confirm the design decisions
2. Set up the new file structure
3. Begin Phase 1 implementation
4. Regular check-ins after each phase

---

*Last Updated: December 7, 2025*







