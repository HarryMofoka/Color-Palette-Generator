import {
  decodePaletteHash,
  encodePaletteHash,
  exportPalette,
  formatColor,
  generateHarmonyPalette,
  getBestTextContrast,
} from "./colors.js";

/**
 * Color Palette Studio Controller:
 * - Timer-safe clipboard copying with textarea fallback
 * - Semantic button swatches, ARIA live announcements, Space shortcut
 * - Swatch locking, 5 harmony modes, HEX/RGB/HSL switcher, WCAG contrast badges
 * - Saved palettes in localStorage, shareable URL hash, and CSS/JSON/Tailwind export
 */

const SAVED_KEY = "color_palette_studio_saved_v1";
const copyTimers = new WeakMap();

const paletteContainer = document.getElementById("palette-container");
const harmonySelect = document.getElementById("harmony-select");
const formatSelect = document.getElementById("format-select");
const generateBtn = document.getElementById("generate-btn");
const savePaletteBtn = document.getElementById("save-palette-btn");
const exportBtn = document.getElementById("export-btn");
const savedList = document.getElementById("saved-list");
const savedCount = document.getElementById("saved-count");
const exportDialog = document.getElementById("export-dialog");
const closeExportBtn = document.getElementById("close-export-btn");
const exportOutput = document.getElementById("export-output");
const copyExportBtn = document.getElementById("copy-export-btn");
const toastEl = document.getElementById("toast");
const announcer = document.getElementById("sr-announcer");

let activeColors = decodePaletteHash(window.location.hash) || generateHarmonyPalette("analogous");
let lockedSlots = [false, false, false, false, false];
let activeFormat = "hex";
let activeExportFormat = "css";
let toastTimer = null;

function announce(message) {
  if (!announcer) return;
  announcer.textContent = "";
  window.requestAnimationFrame(() => {
    announcer.textContent = message;
  });
}

function showToast(message) {
  announce(message);
  toastEl.textContent = message;
  toastEl.hidden = false;
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastEl.hidden = true;
  }, 2400);
}

/**
 * Copy text to clipboard with graceful fallback for file:// and denied permissions.
 */
async function copyToClipboard(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    textarea.remove();
  }
}

function flashCopySuccess(button, value) {
  const existing = copyTimers.get(button);
  if (existing) window.clearTimeout(existing);

  button.classList.add("copied");
  button.textContent = "✓";
  showToast(`Copied ${value}`);

  const timer = window.setTimeout(() => {
    button.classList.remove("copied");
    button.textContent = "⧉";
    copyTimers.delete(button);
  }, 1500);
  copyTimers.set(button, timer);
}

function loadSavedPalettes() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(SAVED_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSavedPalettes(list) {
  try {
    window.localStorage.setItem(SAVED_KEY, JSON.stringify(list));
  } catch {
    // Ignore quota errors
  }
}

function renderPalette() {
  try {
    window.history.replaceState(null, "", encodePaletteHash(activeColors));
  } catch {
    // Ignore history restrictions under file://
  }

  paletteContainer.replaceChildren();
  activeColors.forEach((hex, idx) => {
    const formatted = formatColor(hex, activeFormat);
    const { textColor, ratio, grade } = getBestTextContrast(hex);
    const isLocked = lockedSlots[idx];

    const box = document.createElement("article");
    box.className = "color-box";
    box.dataset.index = String(idx);

    const swatchBtn = document.createElement("button");
    swatchBtn.type = "button";
    swatchBtn.className = "color-swatch";
    swatchBtn.style.backgroundColor = hex;
    swatchBtn.style.color = textColor;
    swatchBtn.setAttribute("aria-label", `Copy color ${formatted}, contrast ${ratio}:1 ${grade}`);

    const badge = document.createElement("span");
    badge.className = "contrast-badge";
    badge.textContent = `${ratio}:1 · ${grade}`;
    swatchBtn.appendChild(badge);

    const info = document.createElement("div");
    info.className = "color-info";

    const valSpan = document.createElement("span");
    valSpan.className = "color-value";
    valSpan.textContent = formatted;

    const actions = document.createElement("div");
    actions.className = "swatch-actions";

    const lockBtn = document.createElement("button");
    lockBtn.type = "button";
    lockBtn.className = `icon-btn${isLocked ? " locked" : ""}`;
    lockBtn.textContent = isLocked ? "🔒" : "🔓";
    lockBtn.title = isLocked ? "Unlock color" : "Lock color";
    lockBtn.setAttribute("aria-pressed", String(isLocked));
    lockBtn.setAttribute("aria-label", `${isLocked ? "Unlock" : "Lock"} swatch ${idx + 1} (${formatted})`);
    lockBtn.addEventListener("click", () => {
      lockedSlots[idx] = !lockedSlots[idx];
      renderPalette();
    });

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "icon-btn copy-btn";
    copyBtn.textContent = "⧉";
    copyBtn.title = "Copy color";
    copyBtn.setAttribute("aria-label", `Copy ${formatted}`);

    const triggerCopy = async () => {
      const ok = await copyToClipboard(formatted);
      if (ok) flashCopySuccess(copyBtn, formatted);
      else showToast("Clipboard unavailable — please copy manually");
    };

    swatchBtn.addEventListener("click", triggerCopy);
    copyBtn.addEventListener("click", triggerCopy);

    actions.append(lockBtn, copyBtn);
    info.append(valSpan, actions);
    box.append(swatchBtn, info);
    paletteContainer.appendChild(box);
  });
}

function renderSaved() {
  const saved = loadSavedPalettes();
  savedCount.textContent = `${saved.length} saved`;
  savedList.replaceChildren();

  if (saved.length === 0) {
    const empty = document.createElement("p");
    empty.className = "subtitle";
    empty.textContent = "Click ★ Save to bookmark your favorite palettes.";
    savedList.appendChild(empty);
    return;
  }

  saved.forEach((entry, idx) => {
    const card = document.createElement("div");
    card.className = "saved-card";

    const strip = document.createElement("button");
    strip.type = "button";
    strip.className = "saved-strip";
    strip.setAttribute("aria-label", `Load saved palette ${idx + 1}`);
    entry.colors.forEach((c) => {
      const cell = document.createElement("span");
      cell.style.backgroundColor = c;
      strip.appendChild(cell);
    });
    strip.addEventListener("click", () => {
      activeColors = [...entry.colors];
      lockedSlots = [false, false, false, false, false];
      renderPalette();
      showToast("Loaded saved palette");
    });

    const footer = document.createElement("div");
    footer.className = "saved-card-footer";
    const modeLabel = document.createElement("span");
    modeLabel.textContent = entry.mode || "custom";

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "icon-btn";
    delBtn.textContent = "✕";
    delBtn.setAttribute("aria-label", `Delete saved palette ${idx + 1}`);
    delBtn.addEventListener("click", () => {
      const next = saved.filter((_, i) => i !== idx);
      writeSavedPalettes(next);
      renderSaved();
    });

    footer.append(modeLabel, delBtn);
    card.append(strip, footer);
    savedList.appendChild(card);
  });
}

function regenerate() {
  activeColors = generateHarmonyPalette(harmonySelect.value, activeColors, lockedSlots);
  renderPalette();
  announce(`Generated new ${harmonySelect.value} palette`);
}

function updateExportPreview() {
  exportOutput.textContent = exportPalette(activeColors, activeExportFormat);
  document.querySelectorAll(".export-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.exportFormat === activeExportFormat);
  });
}

generateBtn.addEventListener("click", regenerate);
harmonySelect.addEventListener("change", regenerate);
formatSelect.addEventListener("change", () => {
  activeFormat = formatSelect.value;
  renderPalette();
});

savePaletteBtn.addEventListener("click", () => {
  const saved = loadSavedPalettes();
  saved.unshift({ colors: [...activeColors], mode: harmonySelect.value, savedAt: new Date().toISOString() });
  writeSavedPalettes(saved.slice(0, 24));
  renderSaved();
  showToast("Palette saved");
});

exportBtn.addEventListener("click", () => {
  updateExportPreview();
  if (typeof exportDialog.showModal === "function") exportDialog.showModal();
});

closeExportBtn.addEventListener("click", () => exportDialog.close());

document.querySelectorAll(".export-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeExportFormat = btn.dataset.exportFormat;
    updateExportPreview();
  });
});

copyExportBtn.addEventListener("click", async () => {
  const ok = await copyToClipboard(exportOutput.textContent);
  showToast(ok ? `Copied ${activeExportFormat.toUpperCase()} export` : "Unable to copy export");
});

document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && !e.target.closest("input, textarea, select, button")) {
    e.preventDefault();
    regenerate();
  }
});

renderPalette();
renderSaved();
