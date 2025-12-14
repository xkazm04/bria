# Bria FIBO Dual-Canvas Image Editor

## Hackathon Project Requirements

**Target Categories:**
- **D. Best New User Experience or Professional Tool** (Primary)
- **B. Best Controllability** (Secondary)
- **C. Best JSON-Native or Agentic Workflow** (Secondary)

---

## Vision

Create a professional dual-canvas image editing application that makes Bria's powerful FIBO API accessible through an intuitive, one-click interface. Users can open two images side-by-side and manipulate them individually or combine elements between them using Bria's full feature set.

**Key Differentiator:** Transform complex API parameters into understandable, visual controls with instant preview feedback.

---

## Core Concept: Dual-Canvas Architecture

```
+------------------+     +------------------+
|    CANVAS A      |     |    CANVAS B      |
|                  |     |                  |
|  [Source Image]  |     |  [Target Image]  |
|                  |     |                  |
|  Independent     |     |  Independent     |
|  Adjustments     |     |  Adjustments     |
+--------+---------+     +---------+--------+
         |                         |
         +----------+  +-----------+
                    |  |
              +-----v--v-----+
              |   COMBINE    |
              |   OPERATIONS |
              +------+-------+
                     |
              +------v-------+
              |    OUTPUT    |
              |    CANVAS    |
              +--------------+
```

---

## Feature Set

### 1. Individual Canvas Operations (One-Click)

#### Basic Adjustments (Existing Bria APIs)
| Feature | API Endpoint | One-Click Action |
|---------|--------------|------------------|
| **Blur Background** | `/background/blur` | Focus on subject |
| **Remove Background** | `/background/remove` | Transparent PNG |
| **Replace Background** | `/background/replace` | AI-generated scene |
| **Enhance 2x** | `/image/enhance` | Upscale with detail |
| **Expand Image** | `/image/expand` | Outpaint scene |
| **Erase Object** | `/erase` | Click to remove |

#### FIBO Generation (New)
| Feature | API Endpoint | One-Click Action |
|---------|--------------|------------------|
| **Reimagine** | FIBO `/generate` | Same structure, new style |
| **Style Transfer** | FIBO Inspire mode | Apply style from other canvas |
| **Refine Details** | FIBO Refine mode | Tweak single attribute |

### 2. Cross-Canvas Operations

| Feature | Description | API Composition |
|---------|-------------|-----------------|
| **Insert Object** | Select object from A, place in B | Mask + GenFill |
| **Style Blend** | Apply color palette from A to B | FIBO Inspire + Refine |
| **Scene Composite** | Combine foreground A + background B | Remove BG + GenFill |
| **Lighting Match** | Match lighting conditions | FIBO JSON extraction + application |

### 3. FIBO JSON-Native Controls

Visual sliders/controls that map directly to FIBO's structured prompt schema:

#### Photographic Characteristics Panel
```
Camera Angle:     [Dropdown: Eye-level | Low | High | Dutch | Bird's-eye | Worm's-eye]
Focal Length:     [Slider: 24mm --- 85mm --- 200mm]
Depth of Field:   [Slider: Deep --- Shallow]
Focus Point:      [Click on image to set]
```

#### Lighting Panel
```
Conditions:       [Chips: Natural | Studio | Golden Hour | Dramatic | Soft | Hard]
Direction:        [Visual compass picker]
Shadows:          [Slider: Soft --- Hard]
```

#### Aesthetics Panel
```
Composition:      [Visual grid: Rule of thirds | Center | Golden ratio]
Color Scheme:     [Palette picker + extracted from image]
Mood/Atmosphere:  [Chips: Warm | Cool | Moody | Vibrant | Ethereal | Dark]
```

---

## UI/UX Design Specifications

### Layout Structure

```
+----------------------------------------------------------------+
|  [Logo]  [New] [Open] [Save] [Export]          [Undo] [Redo]   |
+----------------------------------------------------------------+
|         |                                              |       |
|  TOOLS  |              DUAL CANVAS AREA                | JSON  |
|  PANEL  |                                              | VIEW  |
|         |  +-------------------+ +-------------------+ |       |
|  One-   |  |                   | |                   | | Live  |
|  Click  |  |    CANVAS A       | |    CANVAS B       | | JSON  |
|  Actions|  |                   | |                   | | Preview|
|         |  |                   | |                   | |       |
|  -----  |  +-------------------+ +-------------------+ | -----  |
|  FIBO   |                                              | Export |
|  Controls|  +------------------------------------------+ | JSON  |
|         |  |          OUTPUT PREVIEW                   | |       |
|  Camera |  +------------------------------------------+ |       |
|  Light  |                                              |       |
|  Style  |                                              |       |
+----------------------------------------------------------------+
|  [Status Bar]  Processing...  |  Credits: XX  |  Canvas: A    |
+----------------------------------------------------------------+
```

### Interaction Patterns

1. **Drag & Drop**: Drop images onto either canvas
2. **Click to Select**: Click canvas to make it active
3. **Brush Tools**: Paint masks for selective operations
4. **One-Click Presets**: Common operations as single buttons
5. **Visual Sliders**: Real-time preview of parameter changes
6. **Compare Toggle**: Before/after comparison slider

### Responsive Behavior

- **Desktop**: Side-by-side canvases
- **Tablet**: Stacked canvases with tab switching
- **Mobile**: Single canvas with swipe navigation

---

## Technical Architecture

### API Composition Strategy

```typescript
// Example: Insert object from Canvas A into Canvas B
async function insertObject(
  sourceImage: string,      // Canvas A
  targetImage: string,      // Canvas B
  objectMask: string,       // User-drawn or auto-detected
  position: { x: number, y: number },
  blendMode: 'natural' | 'lighting-match'
): Promise<string> {

  // Step 1: Extract object from source (if needed)
  const extractedObject = await briaAPI.removeBackground(sourceImage);

  // Step 2: Create insertion mask for target
  const insertionMask = createInsertionMask(targetImage, position, objectMask);

  // Step 3: Use GenFill to blend object into scene
  const result = await briaAPI.genFill({
    image: targetImage,
    mask: insertionMask,
    prompt: `seamlessly integrate the ${objectDescription} into the scene`,
    reference_image: extractedObject.url
  });

  // Step 4: Optional - Match lighting using FIBO
  if (blendMode === 'lighting-match') {
    const targetLighting = await fiboAPI.inspire(targetImage);
    return await fiboAPI.refine(result.url, {
      lighting: targetLighting.structured_prompt.lighting
    });
  }

  return result.url;
}
```

### State Management

```typescript
interface EditorState {
  canvasA: {
    image: string | null;
    history: ImageState[];
    structuredPrompt: FIBOStructuredPrompt | null;
  };
  canvasB: {
    image: string | null;
    history: ImageState[];
    structuredPrompt: FIBOStructuredPrompt | null;
  };
  activeCanvas: 'A' | 'B';
  outputPreview: string | null;
  currentOperation: Operation | null;
  fiboParameters: FIBOParameters;
}

interface FIBOParameters {
  camera_angle: string;
  lens_focal_length: string;
  depth_of_field: string;
  lighting_conditions: string;
  lighting_direction: string;
  shadows: string;
  composition: string;
  color_scheme: string;
  mood_atmosphere: string;
}
```

---

## One-Click Preset Compositions

### Quick Actions Menu

```typescript
const QUICK_ACTIONS = [
  {
    id: 'product-shot',
    name: 'Product Shot',
    icon: 'box',
    description: 'Clean product image with studio lighting',
    operations: [
      { action: 'remove-background' },
      { action: 'fibo-generate', params: {
        lighting_conditions: 'professional studio lighting',
        background_setting: 'seamless white background',
        shadows: 'soft shadow underneath'
      }}
    ]
  },
  {
    id: 'portrait-enhance',
    name: 'Portrait Enhance',
    icon: 'user',
    description: 'Professional portrait with blurred background',
    operations: [
      { action: 'blur-background', params: { level: 'high' } },
      { action: 'enhance-2x' }
    ]
  },
  {
    id: 'scene-expand',
    name: 'Expand Scene',
    icon: 'maximize',
    description: 'Expand image to show more of the scene',
    operations: [
      { action: 'expand', params: {
        expand_up: 0.3,
        expand_down: 0.1,
        expand_left: 0.3,
        expand_right: 0.3
      }}
    ]
  },
  {
    id: 'style-transfer',
    name: 'Style Transfer',
    icon: 'palette',
    description: 'Apply style from Canvas A to Canvas B',
    requiresBothCanvases: true,
    operations: [
      { action: 'fibo-inspire', source: 'A' },
      { action: 'fibo-refine', target: 'B', params: 'extracted_style' }
    ]
  },
  {
    id: 'composite-blend',
    name: 'Smart Composite',
    icon: 'layers',
    description: 'Blend subject from A into background of B',
    requiresBothCanvases: true,
    operations: [
      { action: 'remove-background', source: 'A' },
      { action: 'gen-fill', target: 'B', params: { blend: true } }
    ]
  }
];
```

---

## FIBO Integration Points

### 1. Generate Mode Integration

When user uploads an image, automatically:
1. Extract structured prompt using FIBO Inspire
2. Display extracted parameters in control panel
3. Allow editing of any parameter with live preview

### 2. Refine Mode for Iterative Editing

```typescript
// User adjusts camera_angle slider from "eye-level" to "low-angle"
async function handleParameterChange(
  param: keyof FIBOParameters,
  value: string
) {
  const currentPrompt = editorState.activeCanvas.structuredPrompt;

  // Use FIBO Refine to update only the changed parameter
  const result = await fiboAPI.refine({
    image: editorState.activeCanvas.image,
    structured_prompt: currentPrompt,
    instruction: `change ${param} to ${value}`
  });

  updateCanvas(result.image, result.structured_prompt);
}
```

### 3. JSON Preview Panel

Show live JSON for educational/power-user purposes:

```json
{
  "short_description": "A cozy cafe interior",
  "photographic_characteristics": {
    "camera_angle": "eye-level",
    "lens_focal_length": "35mm",
    "depth_of_field": "shallow",
    "focus": "foreground subject"
  },
  "lighting": {
    "conditions": "warm natural light from window",
    "direction": "side lighting from left",
    "shadows": "soft, diffused"
  },
  "aesthetics": {
    "composition": "rule of thirds, subject on left intersection",
    "color_scheme": "warm earth tones with accent greens",
    "mood_atmosphere": "cozy, inviting, relaxed"
  }
}
```

---

## HDR / 16-bit Color Support

### Implementation Strategy

1. **Input Handling**
   - Accept 16-bit PNG/TIFF uploads
   - Preserve color depth through processing pipeline
   - Display with tone mapping for preview

2. **FIBO Parameters for HDR**
   ```typescript
   const HDR_PRESETS = {
     'natural-hdr': {
       lighting_conditions: 'high dynamic range natural lighting',
       color_scheme: 'wide gamut, rich shadows and highlights',
       mood_atmosphere: 'balanced exposure throughout'
     },
     'dramatic-hdr': {
       lighting_conditions: 'extreme dynamic range with bright highlights and deep shadows',
       color_scheme: 'punchy colors, strong contrast',
       mood_atmosphere: 'dramatic, intense'
     }
   };
   ```

3. **Export Options**
   - Standard 8-bit (JPEG/PNG)
   - HDR 16-bit (PNG/TIFF)
   - OpenEXR for professional workflows

---

## File Structure

```
bria/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Main editor page
│   │   ├── layout.tsx                  # App layout
│   │   └── api/
│   │       ├── bria/
│   │       │   ├── process/route.ts    # Basic operations
│   │       │   ├── gen-fill/route.ts   # Generative fill
│   │       │   ├── erase/route.ts      # Object eraser
│   │       │   └── status/route.ts     # API status check
│   │       └── fibo/
│   │           ├── generate/route.ts   # FIBO generation
│   │           ├── refine/route.ts     # FIBO refinement
│   │           ├── inspire/route.ts    # Extract from image
│   │           └── structured-prompt/route.ts
│   ├── components/
│   │   ├── editor/
│   │   │   ├── DualCanvas.tsx          # Main dual canvas component
│   │   │   ├── Canvas.tsx              # Individual canvas
│   │   │   ├── ToolsPanel.tsx          # Left toolbar
│   │   │   ├── JSONPanel.tsx           # Right JSON preview
│   │   │   └── OutputPreview.tsx       # Bottom result preview
│   │   ├── controls/
│   │   │   ├── CameraControls.tsx      # Camera angle, focal length
│   │   │   ├── LightingControls.tsx    # Lighting parameters
│   │   │   ├── StyleControls.tsx       # Color, mood, composition
│   │   │   └── QuickActions.tsx        # One-click presets
│   │   ├── canvas/
│   │   │   ├── MaskPainter.tsx         # Brush tool for masks
│   │   │   ├── ImageCompare.tsx        # Before/after slider
│   │   │   └── DropZone.tsx            # Drag & drop handler
│   │   └── ui/
│   │       ├── Slider.tsx
│   │       ├── ChipSelect.tsx
│   │       ├── ColorPicker.tsx
│   │       └── DirectionPicker.tsx     # Visual compass
│   ├── lib/
│   │   ├── bria/
│   │   │   ├── client.ts               # Bria API client
│   │   │   ├── types.ts                # TypeScript types
│   │   │   └── presets.ts              # Quick action definitions
│   │   ├── fibo/
│   │   │   ├── client.ts               # FIBO API client
│   │   │   ├── schema.ts               # Structured prompt schema
│   │   │   └── defaults.ts             # Default parameter values
│   │   └── utils/
│   │       ├── image.ts                # Image processing utilities
│   │       ├── mask.ts                 # Mask generation helpers
│   │       └── canvas.ts               # Canvas manipulation
│   ├── hooks/
│   │   ├── useEditor.ts                # Editor state management
│   │   ├── useCanvas.ts                # Canvas operations
│   │   ├── useFIBO.ts                  # FIBO API integration
│   │   └── useHistory.ts               # Undo/redo management
│   └── contexts/
│       └── EditorContext.tsx           # Global editor state
├── public/
│   └── presets/                        # Preset thumbnails
├── REQUIREMENTS.md                     # This file
├── CLAUDE.md                           # Claude Code instructions
├── package.json
└── README.md
```

---

## Implementation Phases

### Phase 1: Core Infrastructure (Day 1-2)
- [ ] Project setup (Next.js 15, Tailwind, shadcn/ui)
- [ ] Bria API client implementation
- [ ] FIBO API client implementation
- [ ] Basic dual-canvas layout
- [ ] Image upload and display

### Phase 2: Basic Operations (Day 2-3)
- [ ] Implement single-canvas operations (blur, enhance, expand)
- [ ] Add one-click action buttons
- [ ] Before/after comparison modal
- [ ] History/undo functionality

### Phase 3: FIBO Integration (Day 3-4)
- [ ] Implement FIBO generate endpoint
- [ ] Build visual parameter controls
- [ ] Add JSON preview panel
- [ ] Implement Inspire mode (extract from image)
- [ ] Implement Refine mode (parameter tweaking)

### Phase 4: Cross-Canvas Features (Day 4-5)
- [ ] Mask painting tool
- [ ] Object insertion between canvases
- [ ] Style transfer workflow
- [ ] Smart composite blending

### Phase 5: Polish & Hackathon Features (Day 5-6)
- [ ] HDR/16-bit support indicators
- [ ] Quick action presets
- [ ] Responsive design
- [ ] Export options
- [ ] Demo workflows for presentation

---

## Success Metrics

1. **UX Quality**
   - Time to first generation < 10 seconds
   - Parameter changes preview in < 2 seconds
   - Intuitive enough for non-technical users

2. **Feature Completeness**
   - All basic Bria operations accessible
   - Full FIBO parameter control exposed
   - Cross-canvas operations working smoothly

3. **Hackathon Criteria**
   - Demonstrates JSON-native control visually
   - Shows professional-grade parameter access
   - Innovative dual-canvas workflow
   - Clean, production-ready interface

---

## References

- [Bria FIBO GitHub](https://github.com/Bria-AI/FIBO)
- [FIBO on Hugging Face](https://huggingface.co/briaai/FIBO)
- [Bria API Documentation](https://docs.bria.ai/)
- [FIBO API on fal.ai](https://fal.ai/models/bria/fibo/generate)
- [Bria GenFill Documentation](https://docs.bria.ai/image-editing/v2-endpoints/gen-fill)
- [Existing hyper implementation](../hyper/src/lib/services/bria.ts)
