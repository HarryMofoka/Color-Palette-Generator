# Color Palette Studio

An accessible, zero-dependency color palette generator with harmony modes, swatch locking, live WCAG 2.1 contrast ratios, HEX/RGB/HSL formats, saved palettes, shareable URL hashes, and CSS/JSON/Tailwind export.

**Live Preview:** https://easy-color-palette-generator.netlify.app/

---

## Features

- **5 Harmony Modes:** Random, Monochromatic, Analogous, Complementary, and Triadic (`Space` to regenerate).
- **Swatch Locking:** Lock individual colors to preserve them across regenerations.
- **WCAG Contrast Badges:** Displays live contrast ratios and `AA` / `AAA` readability grades on every swatch.
- **Format Switcher & Resilient Clipboard:** Copy in `HEX`, `RGB`, or `HSL` with automatic `execCommand` fallback and timer-safe checkmark feedback.
- **Saved Palettes, Shareable URLs & Export:** Save favorites to `localStorage`, share via URL `#palette=...`, and export as **CSS Variables**, **JSON**, or **Tailwind Config**.

---

## Running Locally & Testing

```bash
npm run serve
npm run lint
npm test
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for architecture details.

---

## License

Licensed under the [MIT License](LICENSE).
