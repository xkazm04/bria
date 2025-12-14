# Intelligent LLM-Powered Features Brainstorm

## Overview

This document proposes 5 intelligent features that combine the existing Bria/FIBO APIs with text LLM capabilities to create powerful one-click automation for users.

---

## Available API Capabilities

### Bria Image Editing APIs
| API | Capability |
|-----|------------|
| `/api/bria/blur` | Blur background (low/medium/high) |
| `/api/bria/remove-bg` | Remove background completely |
| `/api/bria/enhance` | 2x upscale/enhance quality |
| `/api/bria/expand` | Outpaint/extend image in any direction |
| `/api/bria/erase` | Erase objects using mask |
| `/api/bria/gen-fill` | Replace masked area with AI content |

### FIBO Generation APIs
| API | Capability |
|-----|------------|
| `/api/fibo/generate` | Text-to-image with structured prompt |
| `/api/fibo/inspire` | Extract style from reference image |
| `/api/fibo/refine` | Modify specific attributes with instruction |
| `/api/fibo/structured-prompt` | Convert text to detailed JSON prompt |
| `/api/fibo/controlnet` | Spatial conditioning (canny/depth/pose) |

---

## Feature 1: 🎬 Smart Scene Director

### Concept
User describes a scene in natural language. The system uses LLM to analyze the description, plan a multi-step generation workflow, and automatically creates a polished image with proper lighting, composition, and atmosphere.

### User Interaction
```
[Text Input]: "A cozy coffee shop at night, rain on the windows, warm interior lights, 
               someone reading by the window, cinematic feeling"

[Button]: "✨ Direct Scene"
```

### LLM Pipeline

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         SMART SCENE DIRECTOR                             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Step 1: LLM Analysis                                                   │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ Input: User's natural language description                      │   │
│  │ Output: Scene breakdown                                          │   │
│  │   - Main subject: person reading                                 │   │
│  │   - Environment: coffee shop interior                           │   │
│  │   - Time: night                                                   │   │
│  │   - Weather: rainy                                               │   │
│  │   - Mood: cozy, warm, intimate                                   │   │
│  │   - Style: cinematic                                             │   │
│  │   - Key elements: rain on windows, warm lights                   │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Step 2: Generate Structured Prompt                                     │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ API: /api/fibo/structured-prompt                                │   │
│  │ LLM crafts optimal prompt with:                                  │   │
│  │   - Detailed object descriptions                                 │   │
│  │   - Lighting: "warm interior lighting, cool blue exterior"      │   │
│  │   - Camera: "35mm, slight Dutch angle, shallow DOF"             │   │
│  │   - Mood: "intimate, nostalgic, peaceful"                       │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Step 3: Generate Base Image                                            │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ API: /api/fibo/generate                                         │   │
│  │ Creates initial scene with structured prompt                     │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Step 4: Apply Refinements (Parallel)                                   │
│  ┌───────────────┐ ┌───────────────┐ ┌───────────────┐               │
│  │ Refine        │ │ Refine        │ │ Refine        │               │
│  │ Lighting      │ │ Atmosphere    │ │ Details       │               │
│  │ "add rain     │ │ "enhance      │ │ "sharpen      │               │
│  │  reflections" │ │  warm glow"   │ │  focal point" │               │
│  └───────────────┘ └───────────────┘ └───────────────┘               │
│                                                                         │
│  Step 5: Enhance & Finalize                                             │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ API: /api/bria/enhance                                          │   │
│  │ Final quality enhancement                                        │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Implementation Sketch

```typescript
// API Route: /api/ai/scene-director
async function sceneDirector(description: string) {
  // Step 1: LLM analyzes description
  const analysis = await llm.analyze({
    prompt: `Analyze this scene description and extract:
      - Main subjects and their actions
      - Environment/setting details
      - Time of day and weather
      - Mood and atmosphere
      - Suggested camera angles and lighting
      - Key visual elements that must be present
      
      Description: "${description}"
      
      Return as JSON.`
  });

  // Step 2: Generate optimal prompt
  const structuredPromptResponse = await fetch('/api/fibo/structured-prompt', {
    body: JSON.stringify({ prompt: analysis.enhancedPrompt })
  });

  // Step 3: Generate base image
  const baseImage = await fetch('/api/fibo/generate', {
    body: JSON.stringify({
      prompt: analysis.enhancedPrompt,
      aspectRatio: analysis.suggestedAspectRatio,
    })
  });

  // Step 4: Apply LLM-planned refinements
  let currentImage = baseImage;
  for (const refinement of analysis.refinementSteps) {
    currentImage = await fetch('/api/fibo/refine', {
      body: JSON.stringify({
        imageUrl: currentImage.url,
        instruction: refinement.instruction,
        structuredPrompt: currentImage.structuredPrompt,
      })
    });
  }

  // Step 5: Final enhancement
  const finalImage = await fetch('/api/bria/enhance', {
    body: JSON.stringify({ image: currentImage.url })
  });

  return finalImage;
}
```

---

## Feature 2: 📸 One-Click Product Photographer

### Concept
User uploads a product photo. LLM analyzes the product type, suggests optimal presentation, and automatically creates multiple professional product shots with different backgrounds, lighting, and angles.

### User Interaction
```
[Drop Product Image]

[Auto-detected]: "Wristwatch - Luxury/Premium category"

[Button]: "📸 Create Product Shots"

[Options]: ☑ E-commerce White  ☑ Lifestyle  ☑ Premium Dark  ☑ Studio
```

### LLM Pipeline

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     ONE-CLICK PRODUCT PHOTOGRAPHER                       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Step 1: LLM Product Analysis (Vision + Text)                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ Input: Product image                                             │   │
│  │ Output:                                                          │   │
│  │   - Product category: "luxury wristwatch"                        │   │
│  │   - Key features: "silver case, leather strap, blue dial"       │   │
│  │   - Target market: "premium/luxury"                              │   │
│  │   - Suggested backgrounds: [list]                                │   │
│  │   - Optimal lighting: "dramatic side light"                      │   │
│  │   - Best angles: "45° hero shot"                                 │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Step 2: Remove Background                                              │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ API: /api/bria/remove-bg                                        │   │
│  │ Clean product cutout                                             │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Step 3: Generate Multiple Backgrounds (Parallel)                       │
│  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐          │
│  │ E-commerce      │ │ Lifestyle       │ │ Premium Dark    │          │
│  │                 │ │                 │ │                 │          │
│  │ /gen-fill       │ │ /fibo/generate  │ │ /fibo/generate  │          │
│  │ "pure white     │ │ "desk scene     │ │ "dark marble    │          │
│  │  gradient"      │ │  with plant"    │ │  dramatic"      │          │
│  └─────────────────┘ └─────────────────┘ └─────────────────┘          │
│                                                                         │
│  Step 4: Composite & Lighting Match                                     │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ For each background:                                             │   │
│  │ 1. Composite product onto background                             │   │
│  │ 2. /api/fibo/refine - "match lighting and add reflections"      │   │
│  │ 3. /api/bria/enhance - final quality boost                       │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Output: 4 professional product shots ready for use                     │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Value Proposition
- **Before**: Hours of photoshoot setup, multiple takes, post-processing
- **After**: One click, 30 seconds, 4 professional shots

---

## Feature 3: 🧹 Intelligent Image Cleanup Wizard

### Concept
User uploads a cluttered or imperfect image. LLM vision analyzes and identifies all distracting elements, then orchestrates an automatic cleanup pipeline to remove unwanted objects and fill gaps coherently.

### User Interaction
```
[Drop Image with clutter/issues]

[LLM Analysis Shows]:
  ⚠️ Detected Issues:
  - Person in background (can remove)
  - Power lines in sky (can remove)
  - Trash bin on left (can remove)
  - Shadow inconsistency (can fix)

[Button]: "🧹 Clean Up All" 
[Or select specific items to remove]
```

### LLM Pipeline

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    INTELLIGENT IMAGE CLEANUP WIZARD                      │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Step 1: LLM Vision Analysis                                            │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ Input: User's image                                              │   │
│  │ Prompt: "Analyze this image and identify:                        │   │
│  │   1. Distracting elements that could be removed                  │   │
│  │   2. Unwanted objects in background/foreground                   │   │
│  │   3. Visual inconsistencies (shadows, lighting)                  │   │
│  │   4. Areas that could be improved                                │   │
│  │   Return bounding boxes and confidence scores."                  │   │
│  │                                                                  │   │
│  │ Output:                                                          │   │
│  │   - Removable objects with locations                             │   │
│  │   - Priority order for removal                                   │   │
│  │   - Fill suggestions for each area                               │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Step 2: Generate Masks (Automatic or via Bria mask API)                │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ For each detected object:                                        │   │
│  │ - Generate precise mask using coordinates                        │   │
│  │ - Slightly expand mask for clean edges                           │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Step 3: Sequential Cleanup (Order matters!)                            │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ LLM determines optimal order:                                    │   │
│  │                                                                  │   │
│  │ 1. /api/bria/erase - Remove power lines (simple)                │   │
│  │ 2. /api/bria/gen-fill - Remove person, fill with "brick wall"   │   │
│  │ 3. /api/bria/erase - Remove trash bin                           │   │
│  │ 4. /api/fibo/refine - "fix shadow consistency"                  │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Step 4: Quality Check & Enhancement                                    │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ LLM reviews result:                                              │   │
│  │ - Check for artifacts at edit boundaries                         │   │
│  │ - Verify consistency                                             │   │
│  │ - Apply /api/bria/enhance if needed                              │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Key Intelligence
- LLM understands **context** - won't suggest removing the main subject
- LLM plans **fill content** - knows what should replace removed objects
- LLM optimizes **order** - removes small items before large to minimize artifacts

---

## Feature 4: 🎨 Mood Transformer

### Concept
User describes a desired mood/atmosphere change in natural language. LLM translates this into a coordinated multi-API pipeline that transforms the image's entire feel.

### User Interaction
```
[Current Image loaded]

[Text Input]: "Make it feel like a mysterious noir film from the 1940s"

[Button]: "🎨 Transform Mood"

[Preview]: Before/After comparison slider
```

### LLM Pipeline

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          MOOD TRANSFORMER                                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Step 1: LLM Mood Interpretation                                        │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ Input: "mysterious noir film from the 1940s"                     │   │
│  │                                                                  │   │
│  │ LLM translates to technical specifications:                      │   │
│  │   - Lighting: "high contrast, dramatic shadows, rim lighting"   │   │
│  │   - Color: "desaturated, slight sepia or cool blue tint"        │   │
│  │   - Atmosphere: "fog/haze, depth, mystery"                       │   │
│  │   - Camera: "low angle, slight Dutch tilt for tension"          │   │
│  │   - Aspect ratio: "2.35:1 cinematic (expand if needed)"         │   │
│  │   - Post-processing: "film grain, vignette"                     │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Step 2: Extract Current Image Structure                                │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ API: /api/fibo/inspire                                          │   │
│  │ Get structured prompt of current image                           │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Step 3: Merge & Transform                                              │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ LLM merges original structure with new mood:                     │   │
│  │                                                                  │   │
│  │ Original prompt → Modified prompt                                │   │
│  │ { lighting: "natural" } → { lighting: "dramatic noir" }         │   │
│  │ { mood: "casual" } → { mood: "mysterious, tense" }              │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Step 4: Apply Transformations                                          │
│  ┌───────────────┐ ┌───────────────┐ ┌───────────────┐               │
│  │ /fibo/refine  │ │ /bria/expand  │ │ /fibo/refine  │               │
│  │ "noir         │ │ (if aspect    │ │ "add film     │               │
│  │  lighting"    │ │  change)      │ │  grain,       │               │
│  │               │ │               │ │  vignette"    │               │
│  └───────────────┘ └───────────────┘ └───────────────┘               │
│                                                                         │
│  Step 5: Color Grading                                                  │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ API: /api/fibo/refine                                           │   │
│  │ Instruction: "Apply 1940s noir color grade, desaturated with    │   │
│  │              subtle blue shadows and warm highlights"            │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Mood Presets LLM Can Generate
- "Golden hour romance" → Warm lighting, soft focus, amber tones
- "Cyberpunk dystopia" → Neon colors, rain reflections, fog
- "Vintage Polaroid" → Faded colors, light leaks, soft edges
- "Epic fantasy" → Dramatic clouds, god rays, saturated colors
- "Documentary realism" → Natural light, sharp detail, neutral colors

---

## Feature 5: 🔄 Smart Variations Generator

### Concept
One-click generates 4-6 distinct professional variations of an image. LLM analyzes the original and creates coherent but distinctly different versions exploring time, weather, season, style, or artistic interpretations.

### User Interaction
```
[Image loaded]

[Button]: "🔄 Generate Variations"

[Quick Presets]:
  [Time of Day]  [Weather]  [Seasons]  [Art Styles]  [Smart Mix]

[Output]: Grid of 6 variations with labels
```

### LLM Pipeline

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     SMART VARIATIONS GENERATOR                           │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Step 1: LLM Analyzes Original Image                                    │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ Using /api/fibo/inspire to extract:                              │   │
│  │   - Scene type: "outdoor landscape, mountain lake"              │   │
│  │   - Current conditions: "midday, clear sky, summer"             │   │
│  │   - Key elements: "mountains, lake, trees, reflection"          │   │
│  │   - Composition: "rule of thirds, horizontal"                   │   │
│  │   - What should stay constant vs. what can vary                 │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Step 2: LLM Plans Variation Strategy                                   │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ Based on scene type, LLM decides best variation approach:       │   │
│  │                                                                  │   │
│  │ For landscape → Time/Weather variations work best               │   │
│  │ For portrait → Lighting/Mood variations work best               │   │
│  │ For product → Background/Style variations work best             │   │
│  │                                                                  │   │
│  │ Generated plan for this image:                                   │   │
│  │   1. Sunrise - warm, golden light, mist on lake                 │   │
│  │   2. Sunset - orange sky, silhouettes, long shadows             │   │
│  │   3. Stormy - dramatic clouds, moody, desaturated               │   │
│  │   4. Winter - snow on mountains, frozen lake, cold tones        │   │
│  │   5. Autumn - fall colors, warm tones, some fog                 │   │
│  │   6. Night - stars, moonlight reflection, blue hour             │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Step 3: Parallel Generation (6 variations at once)                     │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐   │
│  │Sunrise │ │Sunset  │ │Storm   │ │Winter  │ │Autumn  │ │Night   │   │
│  │        │ │        │ │        │ │        │ │        │ │        │   │
│  │/refine │ │/refine │ │/refine │ │/refine │ │/refine │ │/refine │   │
│  └────────┘ └────────┘ └────────┘ └────────┘ └────────┘ └────────┘   │
│                                                                         │
│  Each uses the same base structured prompt with modified:               │
│  - Lighting conditions                                                  │
│  - Color scheme                                                         │
│  - Atmospheric effects                                                  │
│  - Time-specific elements                                               │
│                                                                         │
│  Step 4: Quality Consistency Check                                      │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ LLM reviews all variations:                                      │   │
│  │ - Ensure key elements preserved                                  │   │
│  │ - Check composition consistency                                  │   │
│  │ - Verify each is distinct enough                                 │   │
│  │ - Regenerate any that don't meet quality bar                     │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Smart Variation Types

| Category | Variations |
|----------|------------|
| **Time of Day** | Dawn, Morning, Noon, Golden Hour, Sunset, Blue Hour, Night |
| **Weather** | Clear, Cloudy, Overcast, Rainy, Stormy, Foggy, Snowy |
| **Seasons** | Spring bloom, Summer vibrant, Autumn colors, Winter snow |
| **Art Styles** | Photorealistic, Impressionist, Cinematic, Anime, Oil painting |
| **Decades** | 1950s, 1970s, 1980s neon, Modern minimal |

---

## Implementation Priority

| Feature | Complexity | User Value | Recommended Priority |
|---------|------------|------------|---------------------|
| **Mood Transformer** | Medium | High | 🥇 1st - Most impressive demo |
| **Smart Variations** | Medium | High | 🥈 2nd - Great for content creators |
| **Product Photographer** | High | Very High | 🥉 3rd - High commercial value |
| **Scene Director** | Medium | Medium | 4th - Creative tool |
| **Cleanup Wizard** | High | High | 5th - Requires vision model |

---

## Technical Requirements

### LLM Integration
```typescript
// Suggested LLM provider abstraction
interface LLMProvider {
  // Text analysis
  analyze(prompt: string): Promise<AnalysisResult>;
  
  // Vision analysis (for features 2, 3)
  analyzeImage(imageUrl: string, prompt: string): Promise<VisionResult>;
  
  // Structured output
  generateJSON<T>(prompt: string, schema: JSONSchema): Promise<T>;
}

// Can use: OpenAI GPT-4, Anthropic Claude, Google Gemini
```

### API Route Structure
```
/api/ai/
├── scene-director/
│   └── route.ts
├── product-photographer/
│   └── route.ts
├── cleanup-wizard/
│   └── route.ts
├── mood-transformer/
│   └── route.ts
└── variations-generator/
    └── route.ts
```

### Shared Utilities Needed
```typescript
// lib/ai/orchestrator.ts
class PipelineOrchestrator {
  // Execute multiple API calls with dependency management
  async executePipeline(steps: PipelineStep[]): Promise<PipelineResult>;
  
  // Parallel execution with result aggregation
  async executeParallel(operations: Operation[]): Promise<Operation[]>;
  
  // Retry logic with fallbacks
  async executeWithRetry(operation: Operation, maxRetries: number): Promise<Result>;
}
```

---

## UI/UX Considerations

### Progress Indication
Each feature should show a progress indicator with step descriptions:
```
[=========>        ] 45%
"Analyzing scene composition..."
"Generating base image..."
"Applying lighting refinements..."
"Final enhancement..."
```

### Preview System
- Show intermediate results for long pipelines
- Allow user to cancel and keep current result
- Provide before/after comparison

### Error Recovery
- If a step fails, LLM can suggest alternatives
- Partial results should be saved
- User can retry individual steps

---

*Created: December 7, 2025*






