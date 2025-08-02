/* ---------------------------------------------------------------------
   Renderer – chooses font size once, renders each sentence.
   End-marker now uses TWO hashes ("##") so its AOI matches word width.
   ------------------------------------------------------------------ */

import {
  HIGHLIGHT_YELLOW,
  HIGHLIGHT_GREEN,
  FIX_DOT_X
} from "../config/constants.js";
import { getGlyphPx } from "./fontSizer.js";

/* ---------- DOM handle --------------------------------------------- */
const sentenceDiv = document.getElementById("thaiSentence");
const END_MARK    = "##";              // ← TWO hashes

/* ---------- Public API --------------------------------------------- */
export function renderSentence(sentence, level) {
  sentenceDiv.style.position  = "fixed";
  sentenceDiv.style.top       = "50%";
  sentenceDiv.style.left      = `calc(${FIX_DOT_X * 100}% + 24px)`;
  sentenceDiv.style.transform = "translateY(-50%)";

  const px = getGlyphPx();
  sentenceDiv.style.fontSize = px + "px";
  window.__thaiGlyphPx       = px;

  sentenceDiv.innerHTML = "";

  sentence.trim().split(" ").forEach(word => {
    const span = document.createElement("span");
    span.className   = "word";
    span.textContent = word;
    if (level === "ป1") span.style.margin = "0 20px";
    sentenceDiv.appendChild(span);
  });

  /* TWO-hash end-marker */
  const end = document.createElement("span");
  end.className   = "word end-marker";
  end.textContent = END_MARK;
  sentenceDiv.appendChild(end);

  sentenceDiv.style.display = "block";
}

export function getWordSpans() {
  return sentenceDiv.querySelectorAll(".word");
}

export function clearHighlights() {
  getWordSpans().forEach(span =>
    span.classList.remove(HIGHLIGHT_YELLOW, HIGHLIGHT_GREEN)
  );
}
