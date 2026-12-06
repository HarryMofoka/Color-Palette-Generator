import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  HARMONY_MODES,
  contrastRatio,
  decodePaletteHash,
  encodePaletteHash,
  exportPalette,
  formatColor,
  generateHarmonyPalette,
  getBestTextContrast,
  isValidHex,
} from "../src/colors.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");

test("all harmony modes produce 5 valid 6-digit HEX colors and preserve locked slots", () => {
  const existing = ["#112233", "#445566", "#778899", "#AABBCC", "#DDEEFF"];
  const locked = [true, false, true, false, false];

  for (const mode of HARMONY_MODES) {
    const palette = generateHarmonyPalette(mode, existing, locked);
    assert.equal(palette.length, 5);
    palette.forEach((c) => assert.equal(isValidHex(c), true, `invalid hex ${c}`));
    assert.equal(palette[0], "#112233");
    assert.equal(palette[2], "#778899");
  }
});

test("formatColor supports HEX, RGB, and HSL and WCAG contrast is accurate", () => {
  assert.equal(formatColor("#ff0000", "hex"), "#FF0000");
  assert.equal(formatColor("#ff0000", "rgb"), "rgb(255, 0, 0)");
  assert.equal(formatColor("#ff0000", "hsl"), "hsl(0, 100%, 50%)");

  assert.equal(contrastRatio("#FFFFFF", "#000000"), 21);
  const bestOnDark = getBestTextContrast("#0F172A");
  assert.equal(bestOnDark.textColor, "#FFFFFF");
  assert.equal(bestOnDark.grade, "AAA");
});

test("URL hash encoding/decoding and CSS/JSON/Tailwind export work", () => {
  const sample = ["#4F46E5", "#10B981", "#F59E0B", "#EF4444", "#0F172A"];
  const hash = encodePaletteHash(sample);
  assert.deepEqual(decodePaletteHash(hash), sample);
  assert.equal(decodePaletteHash("#palette=bad"), null);

  assert.match(exportPalette(sample, "css"), /--palette-1: #4F46E5;/);
  assert.equal(JSON.parse(exportPalette(sample, "json")).palette.length, 5);
  assert.match(exportPalette(sample, "tailwind"), /100: '#4F46E5'/);
});

test("CSS & HTML hygiene: valid box-shadow and semantic main landmark", () => {
  const css = fs.readFileSync(path.join(repoRoot, "styles.css"), "utf8");
  const html = fs.readFileSync(path.join(repoRoot, "index.html"), "utf8");
  assert.equal(css.includes("black,0.1"), false);
  assert.ok(css.includes("rgba(0, 0, 0, 0.1)"));
  assert.ok(html.includes("<main"));
  assert.ok(html.includes('aria-live="polite"'));
});
