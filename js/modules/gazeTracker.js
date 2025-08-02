/* ---------------------------------------------------------------------
   Gaze-tracking module – X-axis hit test (same for all spans now)
   ------------------------------------------------------------------ */

import {
  SAMPLE_INTERVAL,
  REQUIRED_SAMPLES,
  HIGHLIGHT_YELLOW,
  HIGHLIGHT_GREEN,
  SPEECH_LANG
} from "../config/constants.js";
import { getWordSpans, clearHighlights } from "./renderer.js";
import { uiEvents } from "./uiControls.js";

const trackerDot = document.getElementById("tracker");

/* Thai TTS setup (unchanged) ---------------------------------------- */
function pickThaiVoice() {
  const v = speechSynthesis.getVoices()
            .find(v => v.lang.toLowerCase().startsWith("th"));
  return v;
}
let thaiVoice = pickThaiVoice();
if (!thaiVoice) {
  speechSynthesis.onvoiceschanged = () => (thaiVoice = pickThaiVoice());
}

/* ---- State -------------------------------------------------------- */
const spanCounters = new Map();
let lastProcess    = 0;
let loggingEnabled = false;
let getSentenceNum = () => 0;
let logger         = () => {};
let sessionStart   = null;

/* ---- Public API --------------------------------------------------- */
export function startTracking(opts = {}) {
  if (opts.getSentenceNumber) getSentenceNum = opts.getSentenceNumber;
  if (opts.logSample)         logger         = opts.logSample;

  webgazer.showPredictionPoints(false);
  webgazer.setGazeListener(onGaze).begin();
}

export function setLogging(state, startMillis = null) {
  loggingEnabled = state;
  if (state && startMillis !== null) sessionStart = startMillis;
}

export function resetSpanCounters() {
  spanCounters.clear();
  clearHighlights();
  speechSynthesis.cancel();
}

/* ---- Core listener ------------------------------------------------ */
function onGaze(data) {
  if (!data) return;
  window.lastGaze = data;

  trackerDot.style.left = `${data.x - 10}px`;
  trackerDot.style.top  = `${data.y - 10}px`;

  if (!loggingEnabled) return;

  const now = performance.now();
  if (now - lastProcess < SAMPLE_INTERVAL) return;
  lastProcess = now;

  let lookedSpan = null;
  getWordSpans().forEach(span => {
    const r   = span.getBoundingClientRect();
    const tol = 20;   // ±20 px extra pad for every span
    const inside =
          data.x >= r.left - tol && data.x <= r.right + tol;

    let cnt = spanCounters.get(span) || 0;

    if (inside) {
      lookedSpan = span;
      cnt++;
      spanCounters.set(span, cnt);

      if (!span.classList.contains(HIGHLIGHT_YELLOW)) {
        span.classList.add(HIGHLIGHT_YELLOW);

        if (span.classList.contains("end-marker")) {
          uiEvents.dispatchEvent(new Event("nextSentence"));
          return;  // stop for this frame
        }
      }

      if (cnt >= REQUIRED_SAMPLES &&
          !span.classList.contains(HIGHLIGHT_GREEN)) {
        span.classList.replace(HIGHLIGHT_YELLOW, HIGHLIGHT_GREEN);

        if (span.classList.contains("end-marker")) {
          uiEvents.dispatchEvent(new Event("nextSentence"));
        }

        const utt = new SpeechSynthesisUtterance(span.textContent);
        utt.lang  = SPEECH_LANG;
        if (thaiVoice) utt.voice = thaiVoice;
        speechSynthesis.speak(utt);
      }
    } else {
      spanCounters.set(span, 0);
      span.classList.remove(HIGHLIGHT_YELLOW, HIGHLIGHT_GREEN);
    }
  });

  logger({
    x: data.x.toFixed(2),
    y: data.y.toFixed(2),
    sentenceNumber: getSentenceNum(),
    word: lookedSpan ? lookedSpan.textContent : "",
    highlight: lookedSpan
      ? lookedSpan.classList.contains(HIGHLIGHT_GREEN)
        ? "เขียว"
        : lookedSpan.classList.contains(HIGHLIGHT_YELLOW)
        ? "เหลือง"
        : ""
      : "",
    timeSec: ((now - sessionStart) / 1000).toFixed(2)
  });
}

/* ---- Accessor ----------------------------------------------------- */
export function getCurrentGaze() {
  return window.lastGaze
    ? { x: window.lastGaze.x, y: window.lastGaze.y }
    : null;
}
