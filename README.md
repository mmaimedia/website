# mmai.media

The MMAI Media website: playable game-math experiments, a retro arcade, and the videos behind them.
Static site built with Astro and Tailwind, published to GitHub Pages when `main` changes, and rebuilt once a day so new
YouTube uploads show up on the Videos page.

## Where things are

| Path | What it is |
|---|---|
| `src/data/topics.ts` | One entry per hand-written full video: words, icon, colours, Shorts. |
| `src/experiments/<slug>/` | One playable demo per folder, named after its topic. Registers itself (see "Add a demo"). |
| `src/components/DemoFrame.astro`, `src/experiments/end.ts` | The one layout and the one win/loss end screen every demo uses. |
| `src/lib/topics.ts` | The two lanes and their order. |
| `src/algo/` | The math, copied from the video projects. `fluid.ts` is copied as is; keep it that way. |
| `src/components/arcade/` | The homepage lanes: `Room` and `Cabinet` (PLAY), `Den` and `Tv` (WATCH), `Lane` (what both share), pixel art. |
| `src/components/Ask.astro` | Subscribe and email signup. Brevo and reCAPTCHA load only when the form is opened. |
| `src/lib/youtube.ts` | Channel feed for the Videos page. |
| `tests/` | Run by `npm test`, and on every pull request and push. |

## Commands

Node 22.18 or newer. `npm ci`, `npm run dev`, `npm test`, `npm run build`.

- `npm run build:local` builds from the live site's own video list, for when YouTube's feed is down. Never deploy it.
- `npm run itch` packs the demos into `build/itch/mmai-arcade.zip` for itch.io, checks it headless and silent, and writes the page's cover, screenshots and text to `build/itch/page/`. It uploads nothing. Text and settings: `scripts/itch-page.md`.
- `npm run shot -- /play/<slug>/ <folder> ["js to run first"]` after a build: headless, silent screenshots at desktop and
  phone size. Fails on page errors or sideways scrolling. `THEME=light` shoots light mode; `FRAMES=300,900` also shoots at
  those times (ms) after the JS.

## The homepage

- **PLAY**: the arcade. Only videos with a demo, newest video first; the first is marked NEW.
- **WATCH**: every full video on an old TV, newest first. Each TV opens YouTube.

Each lane is a ring that turns by itself. It waits under the mouse, on keyboard focus and after a swipe or click;
Pause stops it, and reduced motion turns it off. Without script it is a row that scrolls.

Picking the front cabinet plays a short scene (`walkUp.ts`): the character walks up, turns his back, plays, and the camera
goes into the screen and out into the demo. A click or key skips it, Escape cancels it, reduced motion opens the demo at once.

Light mode: each component has its own `html:not(.dark)` colors; demo pages take theirs from `LIGHT` in
`src/experiments/palette.ts`. Game pictures stay dark in both modes.

Links that leave the site open in a new tab. `src/middleware.ts` adds that to every page, so write them as normal links.

## New videos

A new full video gets a TV and a page by itself at the next daily rebuild. A line `Arcade: SMOKE` in its description chooses
the sign (10 characters) its cabinet has once there is a demo. Its Shorts join when their description has `Full video: "Title"` or "The full
breakdown ... "Title"". The page address is fixed the first time and kept in `/videos.json`.

`/signs.json` lists every sign in order (playable ones first, then videos still without a demo), plus the signs a new video must not use (`doNotUse`: fewer than 5 machines away).
The video pipeline reads it.

## Add a demo

Everything is one new folder. No list to edit; a test checks the folder is complete.
Write every word a player sees plainly, for a child, in as few words as possible.

1. Make `src/experiments/<slug>/`, named exactly like the video's `slug` in `/videos.json`. No entry in `topics.ts` is needed.
2. Put these four files in it (`src/experiments/boss-order/` is a small example, types are in `src/experiments/types.ts`):
   - `demo.ts`: `export const demo: Demo = { date: 'YYYY-MM-DD' }`. Add `title`, `invite`, `icon` or `colors` to replace the
     video's wording or look on the cabinet and page. Cabinets are ordered by video release date, not this one.
   - `Stage.astro`: gets the `topic` prop and puts everything inside `<DemoFrame topic={topic} how="...">`, which draws the
     heading, colours, buttons and end screen. Only the title and the goal line (`invite`, keep it short) sit above the
     game; `how` (a short sentence or two) and `info` show beside it, below it on phones. A demo takes 20 to 30 seconds,
     and at 360x780 its first control must be on screen without scrolling. Fill its slots `screen`, `status`, `controls` and `info`; style only what is
     special about this demo, in the colours of `src/experiments/palette.ts`. Never write your own heading, page colours or end
     screen (a test checks).
   - `play.ts`: `export const mount: Mount`. When the game is over, call the function `ending(root, again, signal)` returns,
     with win, draw or lose, a headline, your number beside the video's, and the comment to copy. It replaces the controls
     and handles Try again, Subscribe, Watch and Copy. No natural win or loss? Stop it with `cap()` (`cap.ts`, about 25 seconds from
     the first input) and show the `shown` ending.
   - `attract.ts`: `export const scene: Scene`, a loop for the cabinet's 62 x 42 pixel screen (the PLAY chip covers the
     bottom middle).
3. Put the algorithm in `src/algo/` with its own test file, `tests/<slug>.test.ts`.
4. `npm test`, `npm run build`, then `npm run shot` on `/` and `/play/<slug>/`. Try it on a real phone before publishing.
5. Put `https://mmai.media/play/<slug>/` in the video's description. Never change a slug after that.
