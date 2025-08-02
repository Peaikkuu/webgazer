/* fontSizer.js – choose & expose the glyph size only once */
let glyphPx = null;

export function getGlyphPx() {
  if (glyphPx !== null) return glyphPx;      // already chosen

  /* ─ worst-case probe: 15 words, widest margin ─ */
  const probe = document.createElement("div");
  probe.style.position   = "absolute";
  probe.style.visibility = "hidden";
  probe.style.whiteSpace = "nowrap";
  document.body.appendChild(probe);

  for (let i = 0; i < 15; i++) {
    const span = document.createElement("span");
    span.textContent = "ก";
    span.style.margin = "0 20px";
    probe.appendChild(span);
  }

  let size = 100;
  const WIDTH_BUDGET = 0.98;                // or 0.90, 0.95 … your pick
  probe.style.fontSize = size + "px";

  while (probe.scrollWidth > window.innerWidth * WIDTH_BUDGET && size > 10) {
    size -= 2;
    probe.style.fontSize = size + "px";
  }

  document.body.removeChild(probe);
  glyphPx = size;
  return glyphPx;
}
