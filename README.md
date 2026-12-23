# mmai.media

The MMAI Media website: playable game-math experiments, a retro arcade, and the videos behind them.
Static site built with Astro and Tailwind, published to GitHub Pages when `main` changes, and rebuilt once a day so new
YouTube uploads show up on the Videos page.

## Where things are

| Path | What it is |
|---|---|
| `src/data/topics.ts` | One entry per full video. Drives the arcade (the homepage) and topic pages. |
| `src/lib/topics.ts` | Decides the cabinet order. |
| `src/algo/` | The math, copied from the video projects. `fluid.ts` is copied as is; keep it that way. |
| `src/experiments/` | Browser code for each experiment, and the arcade attract screens. |
| `src/components/arcade/` | The arcade room, cabinets and pixel art. |
| `src/components/Ask.astro` | Subscribe and email signup. Brevo and reCAPTCHA load only when the form is opened. |
| `src/lib/youtube.ts` | Channel feed for the Videos page. |
| `tests/` | Run by `npm test`, and on every pull request and push. |

## Commands

Node 22.18 or newer. `npm ci`, `npm run dev`, `npm test`, `npm run build`.

## New videos

A new full video gets a "Watch" cabinet and page by itself at the next daily rebuild. A line `Arcade: SMOKE` in its
description chooses the sign (10 characters). Its Shorts join when their description has `Full video: "Title"` or "The full
breakdown ... "Title"". The page address is fixed the first time and kept in `/videos.json`.

`/signs.json` lists every cabinet in order, plus the signs a new video must not use (`doNotUse`: fewer than 5 machines away).
The video pipeline reads it.

To make one playable:

1. Add an entry to `src/data/topics.ts`, with the slug the video already has in `/videos.json`.
2. Copy its algorithm into `src/algo/` with a test.
3. Write a module in `src/experiments/` that follows `types.ts`, and a stage component with its controls.
4. Register both in `Experiment.astro`, add an attract screen in `attract.ts`, and add its id to `ExperimentId`.
5. Set `experiment: { id, date }`. The newest date becomes the first cabinet, marked NEW, and the others move along.
6. Try it on a real phone, then publish.
7. Put `https://mmai.media/play/<slug>/` in the video's description. Never change a slug after that.
