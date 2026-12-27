# Demo backlog (branch arcade-demos; not published until the owner says)

One item per fresh agent, in order. Each ends with `npm test` and `npm run build` passing, then a commit.
How to add one: README, "Add a demo" (one new folder, nothing else to register).

- [x] 0. Two lanes on the homepage: PLAY (arcade cabinets, playable only) and WATCH (every full video as a thumbnail in an old tube TV). Make adding a demo cheap.
- [x] 1. could-the-nes-run-sonic-the-hedgehog: runners on hills fill each machine's frame (clock speed, sine and cosine), with the NES table shortcut
- [x] 2. mind-games: fireball or jump against an opponent that learns you (code: street-fighter-2 algo)
- [x] 3. retaliation: share or grab the loot against tit-for-tat and others (code: vg09-tit-for-tat)
- [x] 4. enemy-patterns: guess the next enemy move, then see the rule (code: rng)
- [x] 5. z-targeting: move among enemies with and without lock-on (code: z-targeting)
- [x] A. Do before 6 (owner): one format, look and feel for every cabinet, with one shared win/loss end screen like fframes `demos/kit/` (share.js, kit.js, style.css). Move all existing demos onto it, Smoke and Boss Order included, and make new ones use it.
- [x] 6. item-odds: race from any position and roll for items (code: mario-kart-64; check odds against the video)
- [x] 7. world-map: explore our own map with the same hidden rules
- [x] 8. player-two: small co-op scene with an AI teammate, recorded answers, labelled as recorded (code: ai-player-two)
- [-] 9. local-ai: pick an input, watch a small model choose, recorded answers, labelled (code: so01-system-one-models) (dropped by owner: too few saved answers)

Video code: /mnt/Main/gitea/hermes-external/mmai-explainer-video/videos/<project>/src/algo/
Video text (title, description, sources): https://mmai.media/videos.json
Rules: our own characters, art, levels and sound (no franchise art or character names in new demos); static only, no server;
works with touch and keyboard at phone width; no video production files in the repo; no mention of AI tools used to build the site.

## Short-play pass (owner, 2026-12-26)

Every demo is understood and finished in 20-30 seconds. Rules stay true to the video; anything invented is labelled as ours.

- [x] P1. Game first on phones: at 360x780 the first control is on screen without scrolling; explanations move to the end screen (shared frame).
- [x] P2. Actions matter: item-odds (start place), smoke (stirring; maxed sliders must not win in 2 s), z-targeting (sloppy first lap must not win). Check: z-targeting arrows before the floor is clicked; smoke challenge stuck at 0% when dragging.
- [x] P3. Cut to 20-30 s: enemy-patterns, player-two, boss-order, world-map, retaliation.
- [x] P4. Plain words: every player-facing word on all ten demos is simple and short (owner).
