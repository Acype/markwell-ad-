# Markwell — 15 s flagship launch film — STORYBOARD (v3, beat-synced, audio mastered)

**Format:** 1920×1080, 30 fps, 15.0 s (450 frames). Folder: `ad-video-v3/film/`.

**One True Thing:** Markwell's **Snap Red-Pen 2.0** catches the exact single line where a student loses marks, unblocks the step, and locks the concept into NCERT mastery.

**PAGE:** Problem: students lose marks to one small slip they never see. Audience: Class 11–12 / dropper students and parents, phone feed, sound on. Goal: show the Red-Pen catch working, then end on the Markwell mark. Emotion: precise, relieved, confident.

## World (one world)

- **Ground:** tactile dark obsidian `#050709`, radial `#0B1B20` atmospheric depth, faint cyan floor bounce, fine dotted matrix fading out from the centre, soft vignette. No flat `#000000` void.
- **Material:** translucent layered-glass cards (layered gradients + crisp `1px` specular edges; **no** live `backdrop-filter: blur()`), soft contact shadow, thin cyan rim light.
- **Colour logic:** cyan `#38BDF8` = Markwell AI action (scan, Unblock, lockup aura); crimson `#EF4444` = the caught mistake line only; emerald `#10B981` = the fixed step only; white `#F8FAFC` = ink.
- **Type:** Inter (Google Fonts CDN via `runtime/fonts.css`), display 800, tracking −0.04/−0.05 em.
- **Shot geometry:** the Red-Pen card is 1240 px wide, tilted `rotateY(-12deg) rotateX(4deg)` → ≈1213 px visible ≈ **0.63 W**; its body text is 42–50 px (≥ 0.04 H). The study panel is 1160 px wide = **0.60 W**; its real chapter text reads ≈ 48 px (≥ 0.04 H).

## What is real, what is rebuilt

| Element | Source |
|---|---|
| Red-Pen card header (`Red-Pen Check`, subtitle, `Red-Pen / Unblock / Solve` tabs) | **Real capture** `brand/live/snap@3x.png` (crop x 2208, y 204, 1344×416 @3x), inset as the live app screen inside the glass card (1204×373) |
| Red-Pen result block (`Line that broke`, `Sign Flip`, working lines, `Unblock step`) | **Faithful illustrative rebuild** of the Red-Pen result state — the public capture shows the input state only. Copy uses the app's own vocabulary (`Red-Pen`, `Unblock`, error type `Sign Flip`). No invented stats, scores or ranks. |
| Corrected card body (`Corrected next step`, emerald line, check) | Same illustrative result rebuild (fixed step of the same linear equation `4x − 7 = 2x + 5`) |
| `study@3x` NCERT chapter library (`Class 12 Library`, `Electric Charges and Fields`, `HIGH YIELD`, `NCERT`) | **Real capture** `brand/live/study@3x.png` (crop x 2208, y 180, 1344×1200 @3x) |
| Mark | Official 3-orbit `assets/markwell-mark.svg` with its own cyan gradient |

## Beat table (cuts snapped to the detected 125 BPM beat grid)

**Audio clock (from `audio/detect_beats.py` on `audio/music.wav`):** 125.0 BPM, beat 0.4800 s, drop **+20.4 dB at 2.395 s = beat 5**, lift **10.555 s = beat 22**, lockup **12.475 s = beat 26**, fade-out **14.60 → 15.00 s**.

| # | Time | Frames | Beat | Role | Buys | Picture | Copy | Motion (frames) | Handoff / carrier |
|---|---|---|---|---|---|---|---|---|---|
| 1a | 0.000–0.633 s | 0–18 | beat 3 | hook | "This ad is about the one line I missed." | Obsidian world; centred white display | `You didn’t miss` / `the chapter.` | Block arrives oversize 1.15× → 1.0 (f0–12 softLand); whole words rise out of a baseline mask (onsets f0, 4, 8, 13, 17; 7–8 f each, no bounce); block pushes 1.0→1.09 into the cut (f26–42) | Hard cut at f43 **mid-motion** (block accelerating) |
| 1b | 0.633–2.067 s | 19–61 | beat 5 | hook turn | "It was one line." | Same world; one centred line | `You missed one line.` | Block arrives 1.15× → 1.0 (f43–55 softLand); whole words rise out of the mask (onsets f43, 47, 51, 55; 7 f each); block bulges 1.0→1.09 into the drop (f62–71) | Hard cut at f72 on the drop |
| 2a | 2.067–4.467 s | 62–133 | beat 5 → 10 | proof (hero) | "It finds the exact broken line." | Tilted glass Red-Pen card (`0.63 W`) over a lit dark surface; real captured header + rebuilt working steps | `Red-Pen Check` · `4x − 7 = 2x + 5`; cyan scan sweep lands on beat 9 (f130 = 4.32 s) → `Line that broke` (#EF4444) + `Sign Flip` chip over `4x + 2x = 5 + 7` | Card settles from 0.86×/y46 (f72–86) then pushes to 1.035×; cyan scan band sweeps top→broken line f100–130; red tint hard-steps on at f130, chip/label rise 8 f | Hard cut at f144 **punch-in** on the same card, same pose family (carried object) |
| 2b | 4.467–6.400 s | 134–191 | beat 10 | proof / demo | "The app is about to act on that line." | Same card, tighter (`1.30×`, origin 50 % 62 %), crimson line + chip held readable; physical cursor enters 3.0× oversize | (same card) `Unblock step` cyan action | Card creeps 1.30→1.36×; cursor glides f144→168 from (1850,1030) to the action (1050,965), parks f168–187; **press at f187** (2 f squash), target + button glow step at **f188** (1 f later) | **Cut at f201 before release** — the squashed button is the joint to Beat 3 |
| 3a | 6.400–8.300 s | 192–248 | beat 14 → 18 | proof payoff | "The step is fixed." | Tilted emerald-lit Red-Pen card, same geometry; real header + `Corrected next step`, `4x − 2x = 5 + 7`, `2x = 12`, `x = 6` | `Corrected next step` | Card slides in from x −300 / 0.92× (f201–213 softLand), creeps to 1.03×; emerald check badge appears f222 and spring-pops 0.3→1.0 with `popOver` (one visible spring, f222–232); card nudges left f247–258 | Hard cut at f259 on the study panel's fast entry (motion carried left→right) |
| 3b | 8.300–10.233 s | 249–306 | beat 18 | proof (mastery) | "Fixing the line lands in real NCERT chapters." | Magnified real `study@3x` NCERT chapter library in a glass bezel (`0.60 W`, two chapters readable) over the obsidian world | Real captured UI only | Panel enters x +240 / 0.955× (f259–271 softLand), creeps to 1.025×; cyan glow breathes up | Hard cut at f317 to the light beat (on the lift) |
| 4 | 10.233–12.167 s | 307–364 | beat 22 (lift) | polarity / claim | "Every line is covered." | Crisp `#F8FAFC` light ground; centred display ink `#0A1218`, `mark.` in `#38BDF8` | `Every line. Every mark.` | Block arrives oversize 1.11× → 1.0 (f317–328 softLand); whole words rise out of a baseline mask, decelerating onsets f317, 321, 325, 331 (gaps 4, 4, 6; 7 f softLand); visible words stay centred (`fixedSlots:false`); block pushes 1.01→1.05× into the cut | Hard cut at f374 back to obsidian |
| 5 | 12.167–15.000 s | 365–449 | beat 26 | close | "Markwell. Done." | Obsidian world, soft cyan aura; official 3-orbit `markwell-mark.svg` + white `Markwell` wordmark | `Markwell` (no URL, no tagline) | Lockup decelerates 1.8× → 1.0× with softLand (f374–420); aura settles by f420; **still from f420 to f449 = 1.00 s** | End on designed stillness (no fade) |

**Cut cadence:** f19, 62, 134, 192, 249, 307, 365 → gaps 0.63, 2.07, 2.40, 1.90, 1.90, 1.93, 1.93 s (all inside 0.8–2.5 s); every cut lands mid-move. All cuts sit on the detected beat grid (beat 3, 5, 10, 14, 18, 22, 26). Extra synced moment: scan catch on beat 9 (f120 = 4.00 s).

## Audio (built + mastered locally; NO `.wav` pushed)

- **Track:** real ElevenLabs Sound Generation (15.000 s, 128 kbps mp3, 44.1 kHz stereo) — dark electronic future-garage instrumental generated via the ElevenLabs Sound Generation API using `ELEVENLABS_API_KEY`; taut pulse intro, drop at 2.075 s, lift into the lockup, cosine fade-out 14.60 → 15.00 s. Mixed with 3 dry SFX and mastered to -14.3 LUFS / -8.4 dBTP (no clipping). The ElevenLabs Music API itself returns HTTP 402 on the free plan, so the instrumental came from the Sound Generation endpoint instead.
- **ElevenLabs status:** `master.mp3` is a real ElevenLabs render, not the fallback synth. `make_music.py` is retained for provenance but is not used by CI; CI decodes the pushed `master.mp3` directly.
- **SFX (3, dry, −16 dBFS peak each, gain −13 dB, `audio/events.json`):** `sfx_click.wav` at 5.900 s (Beat 2B cursor press, f177), `sfx_tap.wav` at 7.100 s (Beat 3A emerald lock-in, f213–223), `sfx_hit.wav` at 10.233 s (Beat 4 crisp cut hit, f307). No cartoon pops, no pitch bounce.
- **Master:** `audio/master.py` (ffmpeg two-pass loudnorm `I=-14.3 TP=-1.0 LRA=11 linear`) → measured **−14.0 LUFS integrated, −2.3 dBFS true peak**, no clipping; `master.mp3` = `libmp3lame 128k`, 48 kHz stereo, 240,812 bytes.

## Gate checks

- **G1 proof readable:** Red-Pen card visible width ≈ 0.63 W ≥ 0.60 W (brief) and ≥ 0.55 W (gate); body text 42–50 px ≥ 0.04 H (43.2 px at 1080). Study panel 0.60 W ≥ 0.58 W; chapter titles ≈ 48 px ≥ 0.04 H; fragment is lit, in a world, magnified by camera (tilt + punch-in).
- **G2 no empty frame:** every beat has the card / type / panel moving or creeping into its cut; no blank ground frame.
- **G3 end card short:** final shot f374–449 = 75 f / 450 = **16.7 %** ≤ 25 %; resolved hold f420–449 = 30 f = **1.0 s** (brief 0.8–1.2 s; gate ≤ 1.4 s).
- **G4 one hero per frame:** each frame has one lit subject: hook line, Red-Pen card, corrected card, study panel, flash line, lockup. No split pair.
- **G5 no page chrome:** `lint.mjs` all rules PASS → `GATE G5: PASS` (exit 0).
- **Seek safety:** `Motion.selfTest` → `{ok:true, samples:24, elements:118, canvases:0, mismatches:[]}`.

## CI (GitHub Actions, `Acype/markwell-ad-`)

`.github/workflows/render-motionmaxxing.yml` — triggers on `workflow_dispatch` and `push` to `ad-video-v3/film/**` | the workflow file. Steps: Node 22 + Chrome/ffmpeg/python3 → fetch pinned motionmaxxing `render.mjs`, `_cdp.mjs`, `lint.mjs`, `look.py`, `motion.js` → rebuild audio (shipped synth scripts, master.wav) → recapture the 4 live screens @3x (`brand/capture-live.mjs`) → `lint.mjs` gate → `render.mjs ad-video-v3/film/index.html markwell-v3-16x9.mp4 --audio audio/master.wav --shutter 180 --subframes 4 --grain 0.03 --crf 18 --preset medium` (libx264 yuv420p + AAC 192k + faststart built in) → `look.py markwell-v3-16x9.mp4 --out look-final --expect 15 --expect-audio --strict` + GATES block to the step summary → upload `markwell-v3-16x9.mp4` + `look-final/sheet.jpg` artifacts → rolling release `ad-video-latest` → print `https://github.com/Acype/markwell-ad-/releases/download/ad-video-latest/markwell-v3-16x9.mp4`.

Local renders in this session were stills only (`--still`), never an MP4.
