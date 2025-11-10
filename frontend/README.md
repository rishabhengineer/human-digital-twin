# Human Digital Twin — Lightweight Prototype (React + Vite)

A fast-loading, responsive prototype that visualizes a human body silhouette with five key zones (brain, heart, lungs, gut, joints), driven by mock health metrics. Built with UX-first priorities: clarity, calm visuals, and smooth micro-animations.

## Quick Start

```bash
cd frontend
pnpm i # or npm i / yarn
pnpm dev # or npm run dev / yarn dev
```

Local dev server should be ready in under 2 seconds on a typical machine.

## UX Decisions

- Minimal, calm design with subtle gradients and accessible contrast.
- Single dashboard view:
  - Left: SVG human twin; zones are interactive.
  - Right: Metric cards and contextual zone tooltip.
- Mobile-first responsiveness (single-column on small screens).
- Light/Dark mode toggle for comfort and accessibility.
- Motion respects reduced complexity (SVG animation only, no heavy WebGL).

## Rendering & Animation

- 2D SVG silhouette for performance and crisp scaling.
- Zones:
  - Heart: pulse scale varies with `heart_rate`.
  - Lungs: breathing ellipse animation tied inversely to `stress`.
  - Brain: blue intensity increases with `stress`.
  - Gut: warmer color as `sleep_quality` worsens.
  - Joints: magenta intensity increases with `inflammation`.
- Lightweight color interpolation and SMIL `<animate>`/`<animateTransform>` animations.

## Data & Wiring

- Mock dataset in `src/data/mockMetrics.json`:
  ```json
  {
    "heart_rate": 80,
    "stress": 0.4,
    "sleep_quality": 0.7,
    "inflammation": 0.3,
    "energy": 0.8
  }
  ```
- Small interval-based jitter simulates live updates.
- All visuals are directly influenced by the metric values.

## Performance & Optimization

- No heavy deps; pure React + SVG.
- Single SVG, minimal DOM nodes, small CSS.
- Assets are near-zero footprint and under 10 MB total budget.
- Typography and layout use system fonts.

## Accessibility

- Semantic roles and labels on visualization and cards.
- Light/Dark modes with balanced contrast.
- Large tap targets for mobile.

## Structure

- `src/components/HumanTwin.jsx`: SVG twin with zones and animations.
- `src/components/MetricCard.jsx`: Simple metric display.
- `src/App.jsx`: Dashboard layout, theme toggle, data wiring.
- `src/data/mockMetrics.json`: Mock metrics used by the UI.

## Deployment

```bash
pnpm build # or npm run build / yarn build
```

Outputs a static bundle in `dist/` suitable for any static host (Netlify, Vercel, GitHub Pages).
