# Ascension

An offline webcam effects playground by Amir Dewan. Camera frames are processed on the computer. No microphone, API key, sign-in or external model download is required.

## Run

Extract the complete archive first. On Windows with Python 3 installed, double-click Play.bat. Alternatively run `python server.py` (macOS or Linux can use `python3 server.py`) from the project directory. Keep the terminal open. The launcher opens a loopback-only local server in your default browser. If necessary copy the displayed URL into Chrome or Edge with hardware acceleration enabled. Opening index.html directly prevents the modules from loading.

## Play

Start in training. Cycle the left and right element buttons, turn targets on, press M to combine, wait for full charge and press Space to attack. Click fires too. The mouse positions the energy source. Shots automatically target the first active mark or a point near the upper centre without targets. G toggles golden form. Full screen is available via the corner icon, Esc exits.

Start camera and allow video. Face a light. Leave space above your forehead for the flame crown. Black margins preserve camera proportions. Left and right refer to screen position in the mirrored view.

- Bring two palms close but keep a gap. The fused orb follows you even if one hand drops out of view.
- Close a fist and open it to fire. With both hands visible, open both. Alternatively after merging push both open palms towards the lens. The app estimates depth from palm width. Keep your fingers in frame.
- Open your mouth wide for just over half a second to activate golden form. No sound required. G turns it off. Transformation increases attack size and adds sparks, lightning, a silhouette glow and forehead flames. Glasses and low lighting may affect eye alignment.
- Record then Save clip downloads a silent WebM of the canvas, including camera video when active. Keep clips short because the browser buffers them in memory. The interface and synthesised sound are excluded.
- Contains rapidly changing bright effects. Stop camera releases the stream. Close the terminal when done.

| Pair | Attack |
|---|---|
| Tide + Ember | Violet rupture beam |
| Tide + Volt | Storm lance chain lightning |
| Tide + Void | Event horizon gravity well |
| Ember + Volt | Solar barrage |
| Ember + Void | Crimson rift twin slashes |
| Volt + Void | Starfall |
| Matching elements | Nova shockwave |

## Source

src/main.js coordinates input, camera, recording and rendering. tracker.js runs MediaPipe in a worker. moves.js holds gesture thresholds and combinations. combat.js draws attacks and scores hits. art.js implements polar noise, canvas compositing and face effects. audio.js synthesises sound. Run `node tests/moves.js` for optional simulated gesture checks.

Bundled dependencies in vendor are Google MediaPipe Tasks Vision 0.10.22-rc.20250304 (SIMD build) and Google MediaPipe hand and face landmarker float16 v1 and selfie_segmenter float16 models. See vendor/LICENSE.txt and https://ai.google.dev/edge/mediapipe/solutions/vision for upstream details.
