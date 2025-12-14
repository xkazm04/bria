# Feature Status

This document summarizes major modules and whether each feature is **integrated** (real API) or **mocked**, and whether it has **integration test coverage**.

> Legend for **Integrated** column: `API`, `Mocked`, `Mixed`

| Module | Feature | Integrated (api vs mocked) | Integration test covered |
|---|---|---|---|
| Editor | Dual canvas layout (A/B/dual) | Integrated (UI) | No |
| Editor | Undo/redo + canvas state store | Integrated (UI) | No |
| Editor | Bottom toolbar tools + hover titles | Integrated (UI) | No |
| Editor | Mask painter (tools requiring masks) | Integrated (UI) | No |
| Editor | Compare / before-after views | Integrated (UI) | No |
| Artifacts | Artifact store (history, provenance) | Integrated (UI) | No |
| Artifacts | Favorites filter | Integrated (UI) | No |
| Artifacts | Right-click context menu actions | Integrated (UI) | No |
| Artifacts | Drag & drop artifacts into canvas | Integrated (UI) | No |
| Export | Export panel (png/jpg/webp + scale) | Integrated (UI) | No |
| Bria API | remove-bg | API | No |
| Bria API | enhance | API | No |
| Bria API | blur | API | No |
| Bria API | erase | API | No |
| Bria API | gen-fill | API | No |
| Bria API | expand | API | No |
| Bria API | segment | API | No |
| FIBO | structured prompt extraction | API | No |
| FIBO | generate | API | No |
| FIBO | refine | API | No |
| FIBO | inspire | API | No |
| FIBO | lighting/camera/mood preset toolbar | Mixed (UI + API) | No |
| FIBO | bidirectional structured prompt editor (UI ↔ JSON) | Integrated (UI) | No |
| Training | list/start/stop/status training jobs | API | No |
| Training | generate from trained model | API | No |
| ControlNet (Experimental) | MultiModal ControlNet proxy | API | No |
| AI Magic | Scene Director | Mixed (LLM + API) | No |
| AI Magic | Product Photographer | Mixed (LLM + API) | No |
| AI Magic | Cleanup Wizard | Mixed (LLM + API) | No |
| AI Magic | Mood Transformer | Mixed (LLM + API) | No |
| AI Magic | Variations Generator | Mixed (LLM + API) | No |
| Style DNA | Analyze endpoint | API | No |
| Pipeline | Pipeline builder UI | Integrated (UI) | No |
| Canvas (New) | Modular canvas (pan/zoom/select/connect) | Integrated (UI) | No |
| Infinite Canvas (Legacy) | Legacy infinite canvas module | Integrated (UI) | No |

## Notes / Gaps

- **Integration tests**: none detected in the repo structure (no `__tests__`, `*.spec.*`, Playwright, or Cypress configs were found). If you want, I can scaffold Playwright and add a small set of high-value integration tests for critical flows.


