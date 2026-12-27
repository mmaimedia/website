# What a demo is

A short taste of one idea from the video: one level or one mechanic, 20 to 30 seconds. Not a full game.

Pattern, taken from the live Smoke and Boss Order demos and the video repo's browser demos:
- A title and one short line that says the goal. No tutorial. Nothing else goes above the game.
- At 360x780 the game and its first control are on screen without scrolling. Explanations go beside the game (below it
  on phones) or on the end screen.
- One small canvas, one mechanic. Touch buttons and keyboard.
- Quick to restart.
- The end screen sets your result beside a number or method from the video, then points to the video.
- Rules apart from drawing, with a test that shows it can be finished (and, where it matters, that guessing is not enough).
- Our own art. The player character is the company's guy.
- mmai.media colours only, from `src/experiments/palette.ts` (a test fails on any other colour literal).

Rules for every demo:

- Plain words a child can read, as few as possible. Keep the video's numbers, and say in a few words what is ours.
- What the player does must matter: mashing, maxing everything or sloppy play must not win at once.
- No real win or lose? Cap the play at about 25 seconds from the first input, then show the end screen (`shown`).
- It reproduces the video's number with the same model and assumptions, and a test prints it (PASS/FAIL). If it cannot,
  the page says so. Never quietly change the model.
- The page says in plain words what you control, what is fixed, and the video's number: `how` (a short sentence or two)
  and notes in the `info` slot, never above the game.
- Same look for all: `DemoFrame.astro` is the layout and `end.ts` the end screen (README, "Add a demo").
- End screen (shared): Try again, Subscribe, Watch the breakdown, Copy my result & comment on YouTube.
  Each page has one link to its video, one subscribe block and one next-cabinet link, not counting the end screen buttons.
- The video link is the card in `DemoFrame.astro` (small thumbnail, title, "Watch the video"): top of the right-hand
  column on desktop, seen without scrolling. On phones (760px wide or less, or a touch screen 500px tall or less) the
  same element is a one-line banner fixed to the top of the screen; the page starts below it and `scroll-padding-top`
  keeps controls, end screen buttons and focused elements out from under it. The block below lists only the video's
  Shorts, and is left out when there are none.
- Works with keyboard, mouse and touch at 360px width; no external assets; visible focus; a text version of the canvas
  result; respects prefers-reduced-motion.

Reference only: `demos/` on branch `main` of the video repo, checked out at
/tmp/claude-1000/s/191055882312/scratchpad/fx/demos. `demos/kit/` is the shared kit (`brand.js` the guy, `kit.js`
canvas, input, sound and panels, `share.js` the end screen, `brand.css`); copy or adapt what a demo needs. The other
folders belong to videos that are NOT released: never put their games, names or files specific to them in this repo.

**Hard rule (owner):** no demo for a video that is not yet public on YouTube (check https://mmai.media/videos.json). Those
are released one at a time later.
