// eye-tracker/experiments/rect_accuracy.js
import { downloadCsv }   from "../js/modules/logger.js";
import { RECT_EXPT }     from "../js/config/constants.js";
import { getGlyphPx }    from "../js/modules/fontSizer.js";   // shared probe

/**
 * Launch the rectangle-accuracy task.
 * @param {object}   C               – RECT_EXPT constants
 * @param {function} getCurrentGaze  – accessor from gazeTracker.js
 */
export function runRectExperiment(C, getCurrentGaze) {
  /* ─ Hide calibration UI & gaze dot ─ */
  ["instructions", "accuracy", "tracker"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = "none";
  });

  /* ─ Sync square size with Thai glyph height ─ */
  const side = getGlyphPx();                          // shared probe
  document.documentElement.style.setProperty("--rect-side", `${side}px`);

  const board   = document.getElementById("board");
  const results = [];

  let page = 1;
  let rect = 0;

  makePage();
  nextTarget();

  /* ---------- helpers ---------- */
  function makePage() {
    board.innerHTML = "";
    for (let i = 1; i <= C.RECTS_PER_PAGE; i++) {
      const d = document.createElement("div");
      d.className   = "rect";
      d.dataset.idx = i;
      board.appendChild(d);
    }
  }

  function nextTarget() {
    if (++rect > C.RECTS_PER_PAGE) {
      rect = 1;
      page++;
      if (page > C.PAGES) return finish();
      makePage();
    }
    const target = board.children[rect - 1];
    target.classList.add("target");

    const start = performance.now();
    const sampler = setInterval(() => {
      const gaze = getCurrentGaze();              // {x, y} or null
      const hit  = gaze && inBox(gaze, target, C.HIT_TOLERANCE);

      results.push([
        Date.now(), page, rect,
        gaze?.x?.toFixed(2) ?? "",
        gaze?.y?.toFixed(2) ?? "",
        hit
      ]);

      if (hit) {
        target.classList.replace("target", "hit");
        clearInterval(sampler);
        setTimeout(nextTarget, 500);
      } else if (performance.now() - start > C.HOLD_MS) {
        target.classList.remove("target");        // timeout
        clearInterval(sampler);
        nextTarget();
      }
    }, 60);  // ~16 fps sampling
  }

  function finish() {
    downloadCsv(
      ["timestamp","page","rect_id","gaze_x","gaze_y","hit"],
      results,
      "rect_accuracy.csv"
    );
    board.innerHTML = "<h2>Data saved – ขอบคุณ!</h2>";
  }
}

/* ---------- hit-test helper ---------------------------------------
   Matches the reader’s yellow-highlight rule: horizontal overlap only.
   tol = extra px margin on each side (C.HIT_TOLERANCE). */
function inBox({ x }, el, tol = 0) {
  const r = el.getBoundingClientRect();
  return x >= r.left - tol && x <= r.right + tol;
}
