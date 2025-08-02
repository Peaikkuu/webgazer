/* ---------------------------------------------------------------------
   Thai Eye-Tracking Reader
   Dynamic CSV loader for Thai sentence sets
   ------------------------------------------------------------------ */

const FILE_MAP = {
  "ป1": "./data/sentences_p1.txt",
  "ป2": "./data/sentences_p2.txt",
  "ป3": "./data/sentences_p3.txt"
};

const cache = {};               // { level: string[] }

/**
 * Load and return a **fresh copy** of the sentence list for the level.
 * @param  {"ป1"|"ป2"|"ป3"} level
 * @returns {Promise<string[]>}
 */
export async function loadSentences(level) {
  if (cache[level]) {
    return [...cache[level]];   // return copy
  }

  const url = FILE_MAP[level];
  if (!url) throw new Error(`Unknown level: ${level}`);

  const resp = await fetch(url);
  if (!resp.ok) {
    throw new Error(`Failed to load ${url} (${resp.status})`);
  }

  /* Split lines, trim, ignore blanks */
  const text  = await resp.text();
  const lines = text
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean);

  cache[level] = lines;
  return [...lines];
}
