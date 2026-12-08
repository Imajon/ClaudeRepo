---
name: bricode-short
description: Make a 15-30 s vertical (9:16) silent, French-subtitled cartoon short for the Bricode campaign ("1 clé, 1 jeu, 1 code"), from the HTML/SVG animation rendered frame by frame to mp4 with Playwright and ffmpeg. Use whenever the user asks for a Bricode video, short, reel, teaser, or animation about a game rule or mechanic (jump, double jump, saw, enemy), the campagne-mecaniques brief, or a recut of bricode-double-saut-2niveaux.html, even if they do not name this skill.
---

# Bricode short (HTML/SVG -> silent mp4)

Why this and not a 3D pipeline: the campaign brief keeps coded 2D cartoon animations (no AI presenter, no voice, no 3D). Read `references/brief.md` first; it holds the decisions (target = the buyer, silent, subtitled, "1 clé, 1 jeu, 1 code"). If the user's request contradicts it, say so before building.

## Workflow
1. **Script first, validated by the user.** One table: time / image / FR subtitle, ≤ 6 words per subtitle, change visible in the first 2 s, end on the share code. Save as `SCRIPT.md` next to the video. Don't build before approval.
2. **Build the cut.** The base animation is `assets/base-2niveaux.html` (29 s, two levels × two jump rules, `window.setT(t)` and `?capture`). Copy `scripts/build_cut.py`, edit `srcT()` (output time -> source time), `SUBS`, the hook and the end card, then:
   `python3 scripts/build_cut.py assets/base-2niveaux.html out/cut.html`
   `assets/example-jump15.html` is the finished 15 s jump cut (reference for what the output looks like).
   A new mechanic (saw, flying enemy) needs a new base animation with the same contract: SVG 540x960, `setT(t)`, `?capture`, hand-written trajectories.
3. **Check stills before rendering** (a few `setT` screenshots at 540x960, look at them): subtitles readable, nothing cut off, hook visible by 2 s.
4. **Render** in the background (about 450 frames for 15 s, several minutes; a foreground call can be interrupted and leave a truncated mp4):
   `node scripts/render.js out/cut.html 15 out/video.mp4`
   `playwright` is preinstalled; don't reinstall it.
5. **Verify before delivering or committing**: `scripts/check.sh out/video.mp4 15` (size 1080x1920, 30 fps, silent, duration within 0.1 s). Never commit a video that failed the check.
6. **Deliver**: send the mp4 to the user. Say what is still a stand-in: the end card replaces the 3 s of real console footage the brief asks for, and the share code is an example.

## Rules from the brief
- No voice, no sound: render with `-an` (render.js already does).
- Subtitles in French; the video speaks to a parent or animator, never "your kid will learn to code".
- Trajectories are hand-written for the demo: don't claim "this is exactly what happens on the console" until validated with `brique/moteur-fiche.be`.
- Keep the Bricode signature and one of the two end lines (A/B test): "Un réglage. Un jeu. Un code." or "Il ne joue plus au jeu. Il le fait."
