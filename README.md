<p align="center">
  <img src="docs/assets/banner.svg" alt="Color-Palette-Generator Banner" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-18181b?style=for-the-badge" alt="HTML5" /> <img src="https://img.shields.io/badge/CSS3-18181b?style=for-the-badge" alt="CSS3" /> <img src="https://img.shields.io/badge/Vanilla_JS-18181b?style=for-the-badge" alt="Vanilla JS" /> <img src="https://img.shields.io/badge/WCAG_Contrast-18181b?style=for-the-badge" alt="WCAG Contrast" /> <img src="https://img.shields.io/badge/CI_Tested-18181b?style=for-the-badge" alt="CI Tested" />
  <img src="https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge" alt="MIT License" />
</p>

---

## Overview

Color Palette Generator is a fast, zero-dependency browser tool for generating harmonious color palettes, locking swatches, inspecting WCAG contrast ratios, and exporting CSS/Tailwind tokens.

For deeper system design notes, see [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

---

## Architecture

```mermaid
flowchart LR
    User["User / Browser"] --> UI["Application UI & Views"]
    UI --> State["Client State / Offline Fallback Store"]
    UI --> API["API Routes / Domain Services"]
    API --> Data["Persistent DB or Local Storage"]
    CI["GitHub Actions CI"] --> Tests["Lint · Typecheck · Automated Tests · Build"]
```

---

## Key Features

- Instant palette generation with per-swatch locking, hex copy-to-clipboard, and keyboard shortcuts.
- Saved palette persistence via `localStorage` so designers can revisit favorite combinations offline.
- Automated Node test suite and GitHub Actions CI verification.

---

## Getting Started

```bash
git clone https://github.com/HarryMofoka/Color-Palette-Generator.git
cd Color-Palette-Generator
npm install
npm run dev
```

## Available Scripts

| Script | Command |
| --- | --- |
| `npm run lint` | `node --check src/colors.js && node --check src/app.js && node --check tests/palette.test.mjs` |
| `npm run test` | `node --test tests/palette.test.mjs` |
| `npm run serve` | `npx --yes serve .` |

---

## Security & Privacy Review

- **Secret Hygiene**: Verified via repository-wide secret scanning — zero API keys, private keys, or live credentials committed.
- **Configuration Safety**: Sensitive runtime variables belong in local `.env` files (ignored by `.gitignore`; see `.env.example` where applicable).
- **CI Verification**: Automated tests and build checks run via `.github/workflows/ci.yml`.

---

## Possible Features to Add & Recommended Fixes

### Possible Features to Add
- **Color-Blindness Simulation**: Preview palettes under Protanopia, Deuteranopia, and Tritanopia filters.
- **Image-to-Palette Extractor**: Upload any photo or screenshot to extract dominant brand colors via Canvas quantization.
- **Multi-Format Export**: One-click export to Tailwind v4 `@theme`, Figma JSON tokens, and SCSS variables.

### Recommended Fixes & Hardening
- Add URL hash serialization (`#ff5733-1e293b-...`) so generated palettes are directly shareable by link.
- Add explicit WCAG AA/AAA contrast badges between adjacent foreground/background swatches.

---

## License

MIT License — see [LICENSE](LICENSE) for details.
