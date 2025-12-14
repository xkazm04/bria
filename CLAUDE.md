# Bria FIBO Dual-Canvas Image Editor

## Project Overview

A professional dual-canvas image editing application for the Bria FIBO Hackathon. The app allows users to open two images side-by-side and use Bria's full API suite to manipulate them individually or combine elements between them.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS 4 + shadcn/ui
- **State**: React Context + Zustand
- **APIs**: Bria Image Editing API + FIBO API (via fal.ai or direct)

## Key Files

```
src/
├── app/page.tsx                    # Main editor
├── components/editor/DualCanvas.tsx # Core dual-canvas component
├── lib/bria/client.ts              # Bria API client
├── lib/fibo/client.ts              # FIBO API client
└── hooks/useEditor.ts              # Editor state management
```

## Bria API Endpoints Used

### Image Editing (v2)
- `POST /background/blur` - Blur background
- `POST /background/remove` - Remove background
- `POST /background/replace` - Replace background
- `POST /image/enhance` - 2x upscale
- `POST /image/expand` - Outpaint/expand
- `POST /erase` - Object removal
- `POST /gen-fill` - Generative fill with mask

### FIBO (via fal.ai)
- `POST /generate` - Generate from prompt
- `POST /generate/structured_prompt` - Get structured JSON from text
- Inspire mode - Extract structured prompt from image
- Refine mode - Modify specific parameters

## FIBO Structured Prompt Schema

```typescript
interface FIBOStructuredPrompt {
  short_description: string;
  objects: PromptObject[];
  background_setting: string;
  photographic_characteristics: {
    camera_angle: string;
    lens_focal_length: string;
    depth_of_field: string;
    focus: string;
  };
  lighting: {
    conditions: string;
    direction: string;
    shadows: string;
  };
  aesthetics: {
    composition: string;
    color_scheme: string;
    mood_atmosphere: string;
  };
  style_medium: string;
  context: string;
  artistic_style: string;
}
```

## Environment Variables

```env
BRIA_API_KEY=your_bria_api_key
FAL_KEY=your_fal_api_key_for_fibo
```

## Development Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run lint     # Run ESLint
```

## Architecture Principles

1. **One-Click Philosophy**: Complex API operations should be accessible via single buttons
2. **Visual Controls**: Map FIBO JSON parameters to intuitive sliders/pickers
3. **Non-Destructive**: Always maintain undo history
4. **Compare First**: Show before/after before applying changes

## API Composition Patterns

### Object Insertion (Canvas A -> Canvas B)
1. Remove background from source (Canvas A)
2. Create mask at target position (Canvas B)
3. Use GenFill to blend object into scene
4. Optionally match lighting via FIBO Refine

### Style Transfer
1. Use FIBO Inspire on source image (Canvas A)
2. Extract structured_prompt with style parameters
3. Apply to target image (Canvas B) via FIBO Refine

## Hackathon Categories Targeted

- **D. Best New User Experience** - Primary focus
- **B. Best Controllability** - FIBO parameter controls
- **C. Best JSON-Native Workflow** - JSON preview panel

## Reference Implementation

See `../hyper/src/lib/services/bria.ts` for existing Bria API patterns.
See `../hyper/src/app/features/editor/story/sub_ContentSection/ImageAdjustmentPanel.tsx` for UI patterns.
