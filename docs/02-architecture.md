# Architecture

| Need | Choice |
|---|---|
| App | Next.js (App Router), TypeScript strict, Tailwind CSS |
| PPTX | JSZip and targeted string edits (DOMParser is not available in Web Workers) |
| PDF | pdf-lib |
| Local data | IndexedDB |
| Login and database (from Phase 5) | Supabase |
| Tests | Vitest, Playwright |
| Hosting | Vercel |

Pin exact versions in the lockfile when Phase 0 starts.

## Folders
```
src/app/            routes, one page per tool
src/features/<name>/  UI and logic for one feature
src/lib/pptx/       read, edit, write PPTX (no UI code)
src/lib/storage/    the only code that touches IndexedDB
src/components/     shared UI
```

## PPTX processing
- Runs in a Web Worker so the page stays responsive.
- Edit only the XML that must change; keep every other part byte for byte where possible.
- A slide's child order is `cSld`, `clrMapOvr`, `transition`, `timing`, `extLst`.
- Transitions go in `p:transition`; animations in `p:timing`.
- Handle an existing transition wrapped in `mc:AlternateContent`, so a slide never ends up with two.
- Get slide order from `ppt/presentation.xml` and its relationships, not from file names.

## Rules
Tool pages are pre-rendered for search. No backend of our own before Phase 5.
