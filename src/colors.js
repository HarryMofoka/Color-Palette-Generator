/**
 * Pure color math, harmony generation, WCAG contrast, formatting,
 * URL hash encoding, and export utilities for Color Palette Generator.
 */

export const HARMONY_MODES = ["random", "monochromatic", "analogous", "complementary", "triadic"];
export const COLOR_FORMATS = ["hex", "rgb", "hsl"];

export function isValidHex(hex) {
  return typeof hex === "string" && /^#[0-9A-Fa-f]{6}$/.test(hex);
}

export function normalizeHex(hex) {
  return isValidHex(hex) ? hex.toUpperCase() : "#000000";
}

export function hexToRgb(hex) {
  const clean = normalizeHex(hex).slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

export function rgbToHex(r, g, b) {
  const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

export function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToHex(h, s, l) {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const light = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * light - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = light - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;

  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

export function formatColor(hex, format = "hex") {
  const norm = normalizeHex(hex);
  if (format === "rgb") {
    const { r, g, b } = hexToRgb(norm);
    return `rgb(${r}, ${g}, ${b})`;
  }
  if (format === "hsl") {
    const { r, g, b } = hexToRgb(norm);
    const { h, s, l } = rgbToHsl(r, g, b);
    return `hsl(${h}, ${s}%, ${l}%)`;
  }
  return norm;
}

/**
 * WCAG 2.1 relative luminance and contrast ratio calculation.
 */
export function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const linear = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

export function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export function getBestTextContrast(bgHex) {
  const whiteRatio = contrastRatio(bgHex, "#FFFFFF");
  const darkRatio = contrastRatio(bgHex, "#0F172A");
  const textColor = whiteRatio >= darkRatio ? "#FFFFFF" : "#0F172A";
  const ratio = Math.max(whiteRatio, darkRatio);
  const grade = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : "AA Large";
  return { textColor, ratio, grade };
}

export function generateRandomHex() {
  const n = Math.floor(Math.random() * 0x1000000);
  return `#${n.toString(16).padStart(6, "0").toUpperCase()}`;
}

/**
 * Generate a 5-color palette using a harmony rule while preserving locked slots.
 */
export function generateHarmonyPalette(mode = "random", existing = [], locked = []) {
  const baseH = Math.floor(Math.random() * 360);
  const baseS = 55 + Math.floor(Math.random() * 30);
  const baseL = 42 + Math.floor(Math.random() * 18);

  let generated = [];
  switch (mode) {
    case "monochromatic":
      generated = [20, 35, 50, 65, 80].map((l) => hslToHex(baseH, baseS, l));
      break;
    case "analogous":
      generated = [-30, -15, 0, 15, 30].map((offset, idx) =>
        hslToHex(baseH + offset, baseS, Math.max(25, Math.min(78, baseL + (idx - 2) * 6)))
      );
      break;
    case "complementary":
      generated = [
        hslToHex(baseH, baseS, Math.max(22, baseL - 16)),
        hslToHex(baseH, baseS, baseL),
        hslToHex(baseH, Math.max(25, baseS - 20), Math.min(82, baseL + 22)),
        hslToHex(baseH + 180, baseS, baseL),
        hslToHex(baseH + 180, baseS, Math.max(24, baseL - 14)),
      ];
      break;
    case "triadic":
      generated = [
        hslToHex(baseH, baseS, baseL),
        hslToHex(baseH, baseS, Math.min(80, baseL + 18)),
        hslToHex(baseH + 120, baseS, baseL),
        hslToHex(baseH + 240, baseS, baseL),
        hslToHex(baseH + 240, Math.max(30, baseS - 15), Math.max(24, baseL - 14)),
      ];
      break;
    default:
      generated = Array.from({ length: 5 }, () => generateRandomHex());
      break;
  }

  return generated.map((color, idx) =>
    locked[idx] && isValidHex(existing[idx]) ? normalizeHex(existing[idx]) : color
  );
}

export function encodePaletteHash(colors) {
  return `#palette=${colors.map((c) => normalizeHex(c).slice(1)).join("-")}`;
}

export function decodePaletteHash(hash) {
  if (typeof hash !== "string") return null;
  const match = hash.match(/palette=([0-9A-Fa-f-]+)/);
  if (!match) return null;
  const parts = match[1].split("-").map((p) => `#${p.toUpperCase()}`);
  if (parts.length !== 5 || !parts.every(isValidHex)) return null;
  return parts;
}

export function exportPalette(colors, format = "css") {
  const norm = colors.map(normalizeHex);
  if (format === "json") {
    return JSON.stringify({ palette: norm }, null, 2);
  }
  if (format === "tailwind") {
    const entries = norm.map((c, i) => `        ${(i + 1) * 100}: '${c}',`).join("\n");
    return `// tailwind.config.js\nexport default {\n  theme: {\n    extend: {\n      colors: {\n        brand: {\n${entries}\n        },\n      },\n    },\n  },\n};\n`;
  }
  const vars = norm.map((c, i) => `  --palette-${i + 1}: ${c};`).join("\n");
  return `:root {\n${vars}\n}\n`;
}
