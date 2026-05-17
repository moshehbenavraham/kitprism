# Stackwise

Stackwise is an inventory command center for tracking stock, suppliers, purchase orders, requests, analytics, and reorder insights.

## Stack

- React 19
- TypeScript
- Vite 7
- TanStack Router and TanStack Start
- Tailwind CSS 4
- Cloudflare Workers deployment config

## Requirements

- Node.js 24+
- npm 11+

## Local Development

```bash
npm install
npm run dev
```

The development server starts on port 8080 by default.

## Production Build

```bash
npm run build
npm run preview
```

The production build emits Cloudflare Workers-compatible output through the standard Cloudflare Vite plugin.

## Project Notes

- Demo data and in-memory inventory operations live in `src/lib/demo-store.ts` and `src/lib/demo`.
- Inventory calculations for reorder suggestions, anomaly detection, and natural-language filtering are local TypeScript heuristics.
- Product requirements in `docs/` document optional OpenAI-backed enhancements using `OPENAI_API_KEY`; the current app does not depend on a platform-specific cloud API key.
- Social preview metadata uses the local `public/social-card.svg` asset.
- End-to-end tests use standard Playwright configuration in `playwright.config.ts`.

## Theming

Stackwise supports light, dark, and system (auto) themes. The preference cycles
through `light → dark → system` via the toggle in the landing nav and the app
header, and persists to `localStorage` under `stackwise-theme`.

- `src/hooks/useTheme.ts` — hand-rolled hook (no `next-themes` dependency, SSR-safe).
- `src/routes/__root.tsx` — inline anti-FOUC bootstrap script that applies the
  resolved theme before paint. Keep it in sync with the hook's resolver.
- `src/styles.css` — full `.dark` palette defined in oklch alongside the light tokens.
