# Architecture Overview — Color Palette Studio

- `index.html` — Semantic `<main>` layout, `<dialog>` export modal, `aria-live="polite"` status region, and inline SVG favicon.
- `styles.css` — Responsive 5-column palette grid with valid `rgba()` shadows and `:focus-visible` rings.
- `src/colors.js` — Pure color math (`hexToRgb`, `rgbToHsl`, `hslToHex`, `contrastRatio`, `generateHarmonyPalette`, `encodePaletteHash`, `exportPalette`).
- `src/app.js` — DOM controller with `WeakMap` copy-timer tracking, clipboard fallback, `Space` keyboard shortcut, and `localStorage` saved palettes.
- `tests/palette.test.mjs` — Node.js `node:test` suite verifying color harmony, locking, WCAG contrast, URL hash round-trip, export snippets, and CSS/HTML hygiene.
