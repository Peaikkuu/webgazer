// js/main.js – gaze-contingent fixation with "FIX" rows in CSV

/* ------------------------------------------------------------------ *
 * Imports                                                            *
 * ------------------------------------------------------------------ */
import { loadSentences } from "./config/sentences.js";
import {
  MAX_SENTENCES,
  FIX_DOT_X,
  SAMPLE_INTERVAL
} from "./config/constants.js";

import {
  startCalibration,
  recalibrate,
  calibEvents
} from "./modules/calibration.js";

import { renderSentence } from "./modules/renderer.js";

import {
  startTracking,
  setLogging,
  resetSpanCounters
} from "./modules/gazeTracker.js";

import {
  beginSession,
  logSample,
  downloadCSV
} from "./modules/logger.js";

import {
  initUI,
  uiEvents,
  updateProgress
} from "./modules/uiControls.js";

/* ------------------------------------------------------------------ *
 * DOM handles                                                        *
 * ------------------------------------------------------------------ */
const instructions = document.getElementById("instructions");
const sentenceDiv  = document.getElementById("thaiSentence");
const finalScreen  = document.getElementById("finalScreen");
const recalBtn     = document.getElementById("recalBtn");
const userForm     = document.getElementById("userForm");
const trackerDot   = document.getElementById("tracker");
const fixDot       = document.getElementById("fixDot");

/* ------------------------------------------------------------------ *
 * Global state                                                       *
 * ------------------------------------------------------------------ */
let participantName   = "";
let level             = "";
let sentencePool      = [];
let currentSentenceNo = 0;      // 1-based
let inRecalibration   = false;
let experimentStart   = null;   // ms timestamp for timeSec calc

/* Provide current sentence number to gazeTracker */
const getSentenceNumber = () => currentSentenceNo;

/* ------------------------------------------------------------------ *
 * Boot sequence                                                      *
 * ------------------------------------------------------------------ */
startTracking({ getSentenceNumber, logSample });
initUI();
window.addEventListener("load", startCalibration);

/* ------------------------------------------------------------------ *
 * Calibration finished                                               *
 * ------------------------------------------------------------------ */
calibEvents.addEventListener("calibrated", () => {
  if (inRecalibration) {
    sentenceDiv.style.display  = "block";
    recalBtn.style.display     = "block";
    document.body.classList.add("hide-cursor");
    trackerDot.classList.add("hidden");
    fixDot.style.display       = "none";
    inRecalibration            = false;
    experimentStart            = performance.now();
    setLogging(true, experimentStart);
  } else {
    instructions.textContent = "กรุณากรอกชื่อแล้วเลือกระดับเพื่อเริ่ม";
    userForm.style.display   = "block";
    document.getElementById("userName").focus();
  }
});

/* ------------------------------------------------------------------ *
 * UI event wiring                                                    *
 * ------------------------------------------------------------------ */
uiEvents.addEventListener("nameEntered", e => {
  participantName = e.detail.name;
});

uiEvents.addEventListener("levelChosen", async e => {
  level = e.detail.level;

  try {
    sentencePool = await loadSentences(level);
  } catch (err) {
    alert("โหลดไฟล์ประโยคไม่สำเร็จ: " + err.message);
    return;
  }

  currentSentenceNo = 1;
  beginSession(participantName, level);
  experimentStart = performance.now();
  setLogging(true, experimentStart);

  document.body.classList.add("hide-cursor");
  trackerDot.classList.add("hidden");

  presentNextSentence();
});

uiEvents.addEventListener("nextSentence", () => {
  speechSynthesis.cancel();
  fixDot.style.display = "none";
  resetSpanCounters();

  currentSentenceNo++;
  if (currentSentenceNo > MAX_SENTENCES) {
    endSession();
  } else {
    presentNextSentence();
  }
});

uiEvents.addEventListener("recalibrate", () => {
  setLogging(false);
  document.body.classList.remove("hide-cursor");
  trackerDot.classList.remove("hidden");
  fixDot.style.display = "none";

  sentenceDiv.style.display = "none";
  recalBtn.style.display    = "none";
  inRecalibration           = true;
  recalibrate();
});

/* ------------------------------------------------------------------ *
 * Helper: presentNextSentence                                        *
 * ------------------------------------------------------------------ */
/* ---- Helper: presentNextSentence --------------------------------- */
async function presentNextSentence() {
  updateProgress(currentSentenceNo);

  if (sentencePool.length === 0) {
    sentencePool = await loadSentences(level);
  }

  const idx      = Math.floor(Math.random() * sentencePool.length);
  const sentence = sentencePool.splice(idx, 1)[0];

  /* grey fixation dot */
  fixDot.style.left       = `${FIX_DOT_X * 100}%`;
  fixDot.style.background = "grey";
  fixDot.style.display    = "block";
  sentenceDiv.style.display = "none";

  /* dwell until gaze within ±100 px X band & ±40 px Y band for 120 ms */
  const DWELL_MS   = 120;
  const BAND_HALF  = 100;
  let   dwellTime  = 0;

  await new Promise(resolve => {
    const loop = () => {
      const g = window.lastGaze;
      if (g) {
        const r  = fixDot.getBoundingClientRect();
        const cx = r.left + r.width  / 2;
        const cy = r.top  + r.height / 2;

        const inside =
              Math.abs(g.x - cx) <= BAND_HALF &&
              Math.abs(g.y - cy) <= 40;

        if (inside) {
          dwellTime += SAMPLE_INTERVAL;
          if (dwellTime >= DWELL_MS) return resolve();
        } else {
          dwellTime = 0;
        }
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });

  fixDot.style.background = "black";
  renderSentence(sentence, level);
  sentenceDiv.style.display = "block";
}


function endSession() {
  setLogging(false);

  document.body.classList.remove("hide-cursor");
  trackerDot.classList.add("hidden");
  fixDot.style.display       = "none";
  instructions.style.display = "none";
  sentenceDiv.style.display  = "none";
  recalBtn.style.display     = "none";
  finalScreen.style.display  = "block";

  downloadCSV();
}
