# OmenSMP Season 2 - "The Runic Rift"

20-second, 16:9 (1920x1080 @ 60 fps, 1200 frames) Minecraft cinematic trailer.
Composition ID: `OmenSMPS2`.

Built with **Remotion 4** + **Three.js (`@remotion/three`)** for crisp 3D voxel
particles, shards and orbiting monoliths, plus a **procedural Python audio engine**
(`scripts/make_audio.py`) that writes a frame-locked 20.00 s score.

## Assets (real screenshots only)

`public/assets/` holds the four real Minecraft screenshots. `scripts/asset-manifest.mjs`
scans the folder and writes `src/assets.generated.ts`, so `.jpg` / `.png` / `.webp`
extensions are auto-detected and loaded via `staticFile()`:

| Key | File | Use |
| --- | --- | --- |
| `act1-rift` | `assets/act1-rift.webp` | Scenes 1 & 3 - glowing-eyed character + rune slabs |
| `act2-sunrise` | `assets/act2-sunrise.webp` | Scenes 2c & 4 - purple character with axe, golden valley |
| `arena-pvp` | `assets/arena-pvp.webp` | Scenes 2b & 5 - ALWAYS cropped at `scale >= 1.62`, origin `50% 52%`, inside `overflow: hidden` (zero mobile HUD) |
| `spawn-hub` | `assets/spawn-hub.webp` | Scenes 2a & 5 - aerial spawn plaza |

## Timeline (60 fps)

| Frames | Scene |
| --- | --- |
| 0-180 | Scene 1 - The End: rift crack at f10, reveal, `SEASON 1 IS OVER.` at f42 |
| 180-360 | Scene 2 - The Reset: glitch hits at f180 / f240 / f300 (`FRESH WORLD.`, `ZERO HEAD STARTS.`, `PURE VANILLA+.`) |
| 360-522 | Scene 3 - The Tension: orbiting monoliths, `BIGGER STAKES.` (f375), `NEW SECRETS.` (f450) |
| 522-540 | **Pure black + digital silence** (0.30 s) |
| 540-840 | Scene 4 - The Drop: flashbang f540, golden burst, `OMENSMP / SEASON 2` at f552 (right-center safe zone) |
| 840-1020 | Scene 5 - The Tease: three obsidian-beveled cards with 16x16 pixel icons at f845 / f885 / f925 |
| 1020-1200 | Scene 6 - End Card: chime + crystalline sweep, date, cross-play line, WhatsApp CTA |

## Audio

`scripts/make_audio.py` (pure standard-library Python) writes
`public/audio/omensmp-s2.wav` - 20.00 s, 48 kHz stereo, mastered to about -14 LUFS,
-1 dBFS peak. It includes sub thuds at exactly 3.0 / 4.0 / 5.0 s, an exact
0.30 s digital mute at 8.7-9.0 s, the drop at 9.0 s, and the Amethyst chime at 17.0 s.

## Commands

```bash
npm install
node scripts/asset-manifest.mjs        # auto-detect asset extensions
python3 scripts/make_audio.py          # -> public/audio/omensmp-s2.wav
npx tsc --noEmit                       # typecheck

# 12-frame self-audit contact sheet
npx remotion render src/index.ts OmenSMPS2 out/frames \
  --frames=30,110,195,255,315,430,530,560,700,900,970,1120 \
  --image-format=png --concurrency=2
python3 scripts/make_contact_sheet.py  # -> out/contact-sheet.png

# final MP4 (also rendered by GitHub Actions)
npx remotion render src/index.ts OmenSMPS2 out/omensmp-s2-16x9.mp4 \
  --codec=h264 --crf=16 --pixel-format=yuv420p \
  --audio-codec=aac --audio-bitrate=320k --gl=angle --concurrency=4
```

## GitHub Actions

`.github/workflows/render-omensmp.yml` runs on `workflow_dispatch` and push to
`omen-s2/**`. It installs Node 20, Python 3 and FFmpeg, builds the audio, renders
`out/omensmp-s2-16x9.mp4`, rebuilds `out/contact-sheet.png`, and uploads both as
the `omensmp-s2-16x9` artifact.
