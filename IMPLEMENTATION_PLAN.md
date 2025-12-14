# Implementation Plan

## Phase 1: Project Foundation ✅ COMPLETED

### 1.1 Project Setup
- Next.js 16 with App Router
- Tailwind CSS 4
- Framer Motion for animations
- Zustand for state management
- Custom UI component library (no shadcn - built for maximum flexibility)

### 1.2 Core File Structure
Created:
- `src/lib/bria/client.ts` - Bria API client
- `src/lib/fibo/client.ts` - FIBO API client
- `src/lib/types.ts` - TypeScript type definitions
- `src/lib/store.ts` - Zustand state management
- `src/lib/utils.ts` - Utility functions

### 1.3 Type Definitions
Complete FIBO structured prompt types including:
- `FIBOStructuredPrompt`
- `PhotographicCharacteristics`
- `LightingSettings`
- `AestheticSettings`
- `PromptObject`
- `CanvasState`
- `EditorState`

---

## Phase 2: Editor UI & Components ✅ COMPLETED

### 2.1 Custom UI Component Library
Built from scratch for maximum visual quality:
- `Button` - Gradient variants, sizes, loading states
- `IconButton` - Icon-only buttons with component/ReactNode support
- `Slider` - Custom slider with dark/light/glass variants
- `Select` - Styled select dropdown
- `ChipGroup` - Multi-option chip selector with light/dark variants
- `Tooltip` - Animated tooltips with positioning
- `Panel` - Collapsible panel containers

### 2.2 Editor Components
- `Canvas` - Individual canvas with drag-drop, zoom, loading states
- `DropZone` - Drag-and-drop upload area
- `ResponsiveCanvas` - Dynamic single/dual canvas layout system
- `QuickActions` - Grid/list layout action buttons
- `FIBOControls` - FIBO parameter controls
- `JSONPreview` - Structured prompt JSON viewer

### 2.3 Consolidated Studio Layout
Final design combines best elements from three prototype variants:

**Left Sidebar (Tabbed)**
- `Layers Tab` - Canvas layer selection (from Figma prototype)
- `AI Assistant Tab` - Intelligent prompt input with suggestions, camera settings, lighting (from AI Native prototype)
- `Generation Tab` - Style presets grid, guidance scale, steps, seed controls (from Leonardo prototype)

**Bottom Toolbar (Figma-inspired)**
- Camera Group: Aperture, Focus, Contrast
- Edit Group: Erase, Blend, Expand
- AI Operations Group: Remove BG, Enhance, Gen Fill

**Right Sidebar**
- Outputs Grid - Generated variations with hover actions (from Leonardo prototype)
- Export Section - Format selector and export button (from Figma prototype)

---

## Phase 3: API Integration & Operations ✅ COMPLETED

### 3.1 Bria API Routes ✅
Created Next.js API routes for Bria operations:
- `src/app/api/bria/blur/route.ts` - Background blur
- `src/app/api/bria/remove-bg/route.ts` - Background removal
- `src/app/api/bria/enhance/route.ts` - 2x upscale
- `src/app/api/bria/expand/route.ts` - Outpainting
- `src/app/api/bria/erase/route.ts` - Object removal with mask
- `src/app/api/bria/gen-fill/route.ts` - Generative fill

### 3.2 FIBO API Routes ✅
- `src/app/api/fibo/generate/route.ts` - Text-to-image generation
- `src/app/api/fibo/inspire/route.ts` - Extract style from image
- `src/app/api/fibo/refine/route.ts` - Modify specific attributes
- `src/app/api/fibo/structured-prompt/route.ts` - Get JSON prompt

### 3.3 Editor Refactored to Modular Structure ✅
Extracted components to `src/app/features/editor/`:
- `components/CollapsibleSection.tsx`
- `components/LayersTab.tsx`
- `components/AIAssistantTab.tsx`
- `components/GenerationTab.tsx`
- `components/BottomToolbar.tsx`
- `components/RightSidebar.tsx`
- `components/EditorHeader.tsx`
- `components/LeftSidebar.tsx`
- `components/StatusBar.tsx`
- `lib/api.ts` - Client-side API helpers
- `lib/toolOperations.ts` - Tool-to-API mapping

### 3.4 Connected Toolbar Actions ✅
| Tool | API Endpoint | Description |
|------|--------------|-------------|
| Aperture | FIBO refine | Adjust depth of field |
| Focus | FIBO refine | Change focus point |
| Contrast | FIBO refine | Adjust contrast/tone |
| Erase | Bria erase | Remove selected area |
| Blend | Bria gen-fill | Blend images together |
| Expand | Bria expand | Extend canvas boundaries |
| Remove BG | Bria remove-bg | Remove background |
| Enhance | Bria enhance | Upscale and improve |
| Gen Fill | Bria gen-fill | AI-powered fill |

### 3.5 Processing Flow ✅
1. User selects tool from bottom toolbar
2. Validation checks for mask/prompt requirements
3. Call appropriate API with current canvas image
4. Show loading state in status bar + error banner
5. On completion, add result to Outputs grid
6. User can apply to canvas, copy, or download

---

## Phase 4: AI Assistant & Generation Features ✅ COMPLETED

### 4.1 Style Presets Configuration ✅
Created `lib/stylePresets.ts` with 6 presets:
- Default, Photo, Artistic, Anime, Cinematic, 3D Render
- Each preset includes `promptOverrides` and `generationSettings`

### 4.2 Camera & Lighting Settings ✅
Created `lib/cameraSettings.ts`:
- Camera angle options (eye-level, low-angle, high-angle, etc.)
- Focal length slider (14mm - 200mm)
- Depth of field options (shallow, moderate, deep)
- Lighting conditions (natural, studio, golden-hour, dramatic, etc.)
- Functions to apply settings to FIBO structured prompts

### 4.3 AI Prompt Generation ✅
Updated `AIAssistantTab` with:
- Prompt input with suggestions
- Camera settings collapsible section
- Lighting settings collapsible section
- Settings merged into FIBO generation calls

### 4.4 Generation Tab Enhanced ✅
- Style preset grid with visual selection
- Aspect ratio selector (1:1, 16:9, 9:16, 4:3, 3:4)
- Guidance scale and steps sliders
- Seed input with randomize button

---

## Phase 5: Cross-Canvas Operations ✅ COMPLETED

### 5.1 Mask Painting System ✅
Created `MaskPainter.tsx`:
- Full-screen overlay with painting canvas
- Paint/Erase mode toggle
- Adjustable brush size (5-100px)
- Clear mask button
- Export mask as data URL for API calls

### 5.2 Canvas Transfer Operations ✅
Created `lib/canvasTransfer.ts`:
- `transferObject()` - Remove BG from source, GenFill into target
- `transferStyle()` - FIBO Inspire + Refine workflow
- `blendImages()` - GenFill with reference image
- `swapCanvases()` - Swap canvas A and B content

### 5.3 Dual Canvas Comparison ✅
Created `ComparisonSlider.tsx`:
- Before/after slider comparison
- Drag handle for position control
- Touch support
- Labels for both sides

---

## Phase 6: Export & Polish ✅ COMPLETED

### 6.1 Export Functionality ✅
Created `lib/exportUtils.ts`:
- Format selection (PNG, JPG, WebP)
- Scale selection (1x, 2x, 4x) with actual upscaling
- Quality setting for lossy formats
- Copy to clipboard support
- Download handler

### 6.2 Output Management ✅
- Grid of generated variations in right sidebar
- Hover actions: Preview, Download, Copy to Canvas
- Generate more variations button

### 6.3 Keyboard Shortcuts ✅
Created `hooks/useKeyboardShortcuts.ts`:
- Ctrl+Z - Undo
- Ctrl+Y / Ctrl+Shift+Z - Redo
- 1 - View Source (Canvas A)
- 2 - View Compare (Dual)
- 3 - View Result (Canvas B)
- A/B - Select canvas
- Ctrl+Shift+S - Swap canvases
- Ctrl+E - Export
- Delete - Clear canvas

### 6.4 Status Bar ✅
- Processing indicator with color
- Active canvas display
- Canvas states (Empty/Loaded)

---

## Current Architecture

```
src/
├── app/
│   ├── page.tsx                 # Landing → auto-redirect to editor
│   ├── editor/
│   │   └── light/
│   │       └── page.tsx         # Main editor (~400 lines, fully featured)
│   ├── features/
│   │   └── editor/
│   │       ├── components/      # Extracted UI components
│   │       │   ├── index.ts
│   │       │   ├── CollapsibleSection.tsx
│   │       │   ├── LayersTab.tsx
│   │       │   ├── AIAssistantTab.tsx    # With camera/lighting settings
│   │       │   ├── GenerationTab.tsx     # With style presets
│   │       │   ├── BottomToolbar.tsx
│   │       │   ├── RightSidebar.tsx
│   │       │   ├── EditorHeader.tsx
│   │       │   ├── LeftSidebar.tsx
│   │       │   ├── StatusBar.tsx
│   │       │   ├── MaskPainter.tsx       # NEW: Mask painting overlay
│   │       │   └── ComparisonSlider.tsx  # NEW: Before/after comparison
│   │       ├── lib/             # Editor helpers
│   │       │   ├── index.ts
│   │       │   ├── api.ts              # Client-side API calls
│   │       │   ├── toolOperations.ts   # Tool-to-API mapping
│   │       │   ├── stylePresets.ts     # NEW: Style preset configs
│   │       │   ├── cameraSettings.ts   # NEW: Camera/lighting options
│   │       │   ├── canvasTransfer.ts   # NEW: Cross-canvas operations
│   │       │   └── exportUtils.ts      # NEW: Export functionality
│   │       └── hooks/           # NEW: Editor hooks
│   │           ├── index.ts
│   │           └── useKeyboardShortcuts.ts
│   └── api/
│       ├── bria/               # Bria API routes
│       │   ├── blur/route.ts
│       │   ├── remove-bg/route.ts
│       │   ├── enhance/route.ts
│       │   ├── expand/route.ts
│       │   ├── erase/route.ts
│       │   └── gen-fill/route.ts
│       └── fibo/               # FIBO API routes
│           ├── generate/route.ts
│           ├── inspire/route.ts
│           ├── refine/route.ts
│           └── structured-prompt/route.ts
├── components/
│   ├── ui/                     # Custom UI components
│   │   ├── Button.tsx
│   │   ├── IconButton.tsx
│   │   ├── Slider.tsx
│   │   ├── Select.tsx
│   │   ├── ChipGroup.tsx
│   │   ├── Tooltip.tsx
│   │   └── Panel.tsx
│   └── editor/                 # Shared editor components
│       ├── Canvas.tsx
│       ├── DropZone.tsx
│       ├── ResponsiveCanvas.tsx
│       ├── QuickActions.tsx
│       ├── FIBOControls.tsx
│       └── JSONPreview.tsx
├── lib/
│   ├── bria/
│   │   └── client.ts           # Bria API client (server-side)
│   ├── fibo/
│   │   └── client.ts           # FIBO API client (server-side)
│   ├── store.ts                # Zustand store
│   ├── types.ts                # TypeScript types
│   └── utils.ts                # Utilities
└── styles/
    └── globals.css             # Global styles
```

---

## Estimated Timeline

| Phase | Duration | Status |
|-------|----------|--------|
| Phase 1 | 4-6 hours | ✅ Completed |
| Phase 2 | 6-8 hours | ✅ Completed |
| Phase 3 | 4-6 hours | ✅ Completed |
| Phase 4 | 4-6 hours | ✅ Completed |
| Phase 5 | 4-6 hours | ✅ Completed |
| Phase 6 | 3-4 hours | ✅ Completed |
| **Total** | **25-36 hours** | **100% Complete** |

---

## Quick Start Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Create env file
echo "BRIA_API_KEY=your_key_here" > .env.local
echo "FAL_KEY=your_fal_key_here" >> .env.local
```
