📌 Overview
Thai Eye-Tracking Reader is a pure-HTML / vanilla-JS single-page app for testing or teaching beginning Thai readers.

WebGazer.js tracks gaze with an ordinary webcam.

Grey fixation dot appears at 20 % screen width and turns black only after the eyes dwell inside a ±100 px × ±40 px band for ≈ 120 ms; the sentence then appears.

Readers’ gaze turns words yellow → green; a Thai TTS voice pronounces each green word.

Two-hash “##” end marker advances to the next sentence when looked at (same AOI rule as words).

All processed gaze samples (~20 Hz) stream to a BOM-encoded CSV
Name_Grade_YYYYMMDD.csv.

🎬 Live demo
(add GIF / screenshot here)

✨ Key features
Category	Details
Calibration	13-point grid  · 600 ms dwell · multi-frame average. Auto-recal if accuracy < 80 %.
Fixation	Grey dot at 20 % X. AOI = ±100 px × ±40 px; turns black after ≈ 120 ms dwell, then sentence appears.
Sentence layout	Line starts 24 px right of the dot. Font auto-shrinks once to fit ≤ 98 % viewport width and stays fixed for the session.
Highlight logic	X-axis hit-test only, ±20 px pad. Yellow on first hit → green after 2 consecutive hits (~100 ms).
End marker	"##" span. Same AOI & dwell as words; triggers "nextSentence" when green.
Feedback	Green word spoken with native Thai voice (falls back gracefully).
Logging	Every processed gaze sample: x / y / sentence# / word (incl. "FIX" rows during grey-dot dwell) / highlight / time s.
Export	UTF-8 CSV with BOM auto-downloads on completion → Excel shows Thai correctly.
UX	Red tracker dot & cursor hidden during reading; 🔄 button or auto-prompt triggers recal; centred “Data saved — ขอบคุณ!” overlay at finish.
Zero deps	No build tools; runs from any static HTTP server.

📁 Folder structure
arduino
Copy
Edit
eye-tracker/
 ├─ index.html
 ├─ css/
 │   └─ style.css
 ├─ data/
 │   ├─ sentences_p1.txt
 │   ├─ sentences_p2.txt
 │   └─ sentences_p3.txt
 ├─ js/
 │   ├─ config/
 │   │   ├─ constants.js      # timing / thresholds
 │   │   └─ sentences.js      # async TXT loader + cache
 │   ├─ modules/
 │   │   ├─ calibration.js
 │   │   ├─ fontSizer.js
 │   │   ├─ renderer.js       # draws sentence + end marker
 │   │   ├─ gazeTracker.js    # X-axis hit test, TTS, auto-advance
 │   │   ├─ logger.js
 │   │   └─ uiControls.js
 │   └─ main.js               # orchestration
 ├─ libs/
 │   └─ webgazer.min.js
 └─ README.md
⚡ Quick-start
bash
Copy
Edit
git clone https://github.com/yourname/eye-tracker.git
cd eye-tracker
python -m http.server 5500        # or use VS-Code Live Server
# open http://localhost:5500       (file:// will not work)
🛠️ Detailed setup
Step	Notes
Allow webcam	Browser prompts on first load.
Thai voice	Chrome/Edge include Google ไทย / Microsoft ไทย. Install a Thai TTS voice if English accent is heard.
Lighting	User ≈ 50–70 cm from screen, frontal light.
Stimuli	Edit data/sentences_pX.txt (UTF-8). One line = one sentence; words separated by spaces.

🔄 Workflow
Calibration – click-hold each red dot (0.6 s). Auto-retry if < 80 %.

Participant info – enter Name → choose Grade (ป.1–ป.3).

Trial loop (10 sentences)

Grey dot → gaze dwell → black dot → sentence.

Look at words → yellow → green + audio.

Gaze “##” → auto-advance.

Finish – CSV auto-downloads; overlay shows Data saved — ขอบคุณ!.

⚙️ Key constants (js/config/constants.js)
Const	Default	Purpose
CALIB_POINTS	13-pt array	Calibration layout.
DWELL_TIME_MS	600	Hold on each calibration dot.
ACC_THRESHOLD	80	Minimum % accuracy.
FIX_DOT_X	0.20	Fixation horizontal position.
SAMPLE_INTERVAL	50 ms	Processing cadence (~20 Hz).
REQUIRED_SAMPLES	2	Frames for green highlight.
MAX_SENTENCES	10	Trials per session.

📈 CSV columns
Column	Example	Meaning
x,y	734.12, 560.77	Gaze pixel coords
sentenceNumber	3	1-based (0 = grey-dot FIX rows)
word	น้อง / FIX / ##	Thai word, fixation, or end marker
highlight	เหลือง / เขียว / blank	Current colour
timeSec	12.34	Seconds since session start

🩺 Troubleshooting
Symptom	Fix
No webcam picture	Refresh, allow camera, close Zoom/Teams.
Accuracy loop never ends	Check lighting; ensure window.lastGaze updates.
Dot moves erratically	Re-calibrate; steady head; enable WebGazer Kalman.
Thai text garbled in CSV	Confirm BOM in logger.js.
TTS English accent	Install Thai voice in OS → reload.

🚧 Road-map
Multi-line paragraph mode (vertical gaze).

Calibration heat-map diagnostics.

Web-Bluetooth live stream to phone.

React/Vite rewrite with code-split.

Real-time LSL stream for PsychoPy.

📜 License
Project code MIT.
webgazer.js is GPL-3.0 — see header in libs/webgazer.min.js.