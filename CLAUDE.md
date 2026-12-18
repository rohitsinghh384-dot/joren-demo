# Joren demo

Local demo of a QR menu + ordering site that builds a restaurant's customer database. Source of truth: `docs/SPEC.md`.
See `filemap.md` for where everything lives.

## Stack
Vite + React 18 + TypeScript + react-router-dom v6 + plain CSS (tokens). `qrcode` for QR images. No backend:
state is in localStorage (`joren-demo-v1`) and syncs across tabs.

## Commands
- `npm install`
- `npm run dev` (port 5173, picks the next free port if busy)
- `npm run build` (runs `tsc -b`, must have zero errors, then `vite build`)
- `npm run preview`

## Conventions
- Styling: use only CSS variables from `src/styles/tokens.css`. No hard-coded colours, spacing or radii. One CSS file per component/page.
- All state changes go through store actions in `src/store/store.ts` (see its header comment for the full API). Never write to localStorage directly from views.
- Read state with `useStore()` / `useSession()` from `src/store/useStore.ts`; derive numbers with the selectors (`customerStats`, `kpis`, ...), do not recompute in views.
- Customer-facing text must come from `t(lang, key)` in `src/i18n/strings.ts` (add keys in all 4 languages). Menu text comes from the `I18n` fields on `MenuItem`.
- Staff and owner UIs are English only (staff see item names Japanese first).
- Shared UI lives in `src/components/` (Logo, Button, Chip, Badge, Sheet, Modal, Toast). Reuse before creating new ones.
- Never claim "halal". Dietary info is "confirmed by the restaurant".
- Views own their folder: `src/pages/customer`, `src/pages/staff`, `src/pages/owner`. Do not edit the store or shared components for view-specific needs without flagging it.
