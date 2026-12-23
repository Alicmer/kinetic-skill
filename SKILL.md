---
name: kinetic-skill
description: Turn one short line, or a few short lines, of Chinese or English into a looping kinetic-typography animation. Renders an H.264 MP4, a looping GIF, and a poster PNG locally at vertical, horizontal, or square sizes. Use when the user wants moving type for a README, a social clip, a title sting, or a looping text animation.
license: MIT
compatibility: Requires Node.js 18+, a local Chrome or Chromium, and ffmpeg. Rendering stays offline and does not call a paid API.
metadata:
  author: Alicmer
  version: "1.0.0"
---

# Kinetic Skill

Build one looping kinetic-typography clip from a short line of text. The output is an MP4, a looping GIF, and a poster PNG of the finished frame.

This is moving type, not a slide deck, a cover, or a carousel.

The skill root is the directory that contains this `SKILL.md`.

## When to use

Use this skill when the user asks for:

- kinetic typography, moving type, or a looping text animation
- a README GIF, a title sting, or a short social clip made from one sentence
- Chinese or English type that rises, slams, types, wipes, or stamps

Do not use this skill for slide decks, Xiaohongshu carousels, single covers, or recap pages.

## Steps

1. Read the user's line. Keep the original language. Prefer one short line, or a few short lines.
2. Choose a style and a size from the lists below.
3. Render from the skill root:

```bash
npm install
node bin/kinetic-skill.js render --text "把一句话做成会动的字" --style rise --size vertical --out out/
```

`npm install` is only needed once. Rendering itself stays local and does not call a network API. ffmpeg must be installed on the machine.

4. Open the poster, the GIF, and the MP4. Render again if the type is sparse, cramped, overflowing, low-contrast, or if the loop jumps.
5. Return `kinetic.mp4`, `kinetic.gif`, `poster.png`, and the style and size you used.

## Styles

- `rise`: characters rise into place one by one
- `slam`: words or short phrases slam in
- `typewriter`: a caret types the line
- `column`: vertical columns reveal from top to bottom
- `wipe`: a split-screen color wipe uncovers the line
- `stamp`: a seal hits and the line locks in
- `cascade`: letters drop and settle
- `echo`: the line scales up through echo copies

`--style all` renders every style.

## Sizes

- `vertical`: 1080×1920
- `horizontal`: 1920×1080
- `square`: 1080×1080

## Rules

- Do not invent a paid image or video API.
- Do not use logos, trademarks, or copyrighted artwork.
- Keep sample or generated copy original.
- If Chrome is missing, ask the user to install Chrome or Chromium, or to set `CHROME_PATH`.
- If ffmpeg is missing, ask the user to install ffmpeg. This skill does not bundle ffmpeg.
- Chinese and English are both supported. Prefer the bundled fonts; rare characters fall back to installed CJK fonts.
- Keep the input short. The renderer rejects more than 6 lines or 120 characters.

## Demo

```bash
npm run demo
```

This renders Chinese and English examples under `out/demo/`.
