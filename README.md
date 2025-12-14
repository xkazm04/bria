# Bria Studio (bria)

A Next.js (App Router) image editor that combines **Bria image editing APIs**, **FIBO (structured prompt) generation/refine**, **AI Magic LLM-orchestrated one-click workflows**, and an **artifact history** system.

## Quick start

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Environment variables

Create `.env.local`:

```env
# Bria APIs
BRIA_API_TOKEN=...

# FIBO on fal.ai
FAL_KEY=...

# AI Magic (Anthropic Claude)
ANTHROPIC_API_KEY=...

# Optional: used by server-side internal fetches / deployments
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Main entrypoint

- **Editor page**: `src/app/editor/light/page.tsx`

## Key features

### Editor + Canvas

- **Dual canvas layout** with layout switcher (A/B/dual)
- **Undo/redo** and per-canvas state in a central store
- **Mask painter** for tools that require masking
- **Compare** view / before-after tools

### Artifacts (Outputs)

- **Artifact history** with provenance metadata
- **Favorites filter**
- **Right-click context menu** for artifact actions
- **Drag & drop artifacts into the canvas** (canvas drop zones accept `application/x-artifact` and URLs)

### Bria editing tools (API)

Next.js API routes under `src/app/api/bria/*` proxy to Bria operations such as:

- Remove background, enhance, blur
- Erase, gen-fill, expand
- Segmentation

### FIBO (structured prompt generation)

- **FIBO structured prompt extraction** from images
- **Generate / refine / inspire** flows
- **Lighting / camera / mood preset UX** in the bottom toolbar
- **Bidirectional editor**: UI form <-> JSON editor for structured prompts

### Training (Tailored Generation)

- Manage training projects and generate from trained models (API routes under `src/app/api/fibo/training/*`)

### ControlNet (experimental)

- Experimental MultiModal ControlNet proxy route: `src/app/api/fibo/controlnet/route.ts`

### AI Magic (LLM-orchestrated workflows)

One-click (or minimal input) workflows that plan + execute multi-step pipelines combining LLM + image APIs:

- Scene Director
- Product Photographer
- Cleanup Wizard
- Mood Transformer
- Variations Generator

Docs: `docs/AI_MAGIC_FEATURES.md`

### Pipelines

- A pipeline builder UI exists under editor components (`src/app/features/editor/components/pipeline/*`) and is integrated on the editor page.

## API surface

All app API routes live under `src/app/api`:

- `api/bria/*` — Bria edit operations
- `api/fibo/*` — FIBO generate/refine/inspire/structured prompt/controlnet/training
- `api/ai/*` — AI Magic orchestration endpoints
- `api/canvas/composite` — compositing utilities
- `api/style-dna/analyze` — style DNA analysis

## Project scripts

- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run start` — run production server
- `npm run lint` — eslint

## Folder map

- `src/app/editor/light/page.tsx` — main editor page
- `src/app/features/editor/*` — editor UI, hooks, and feature modules
- `src/app/features/canvas/*` — modular infinite canvas implementation
- `src/app/features/editor/sub_Artifacts/*` — artifact sidebar (modular)
- `src/lib/*` — shared libraries (Bria, FIBO, AI orchestrator, stores)

## Notes

- This repo currently focuses on feature integration; automated integration tests are not yet wired (see `docs/FEATURE_STATUS.md`).
