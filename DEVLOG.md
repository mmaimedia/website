# Devlog

One numbered entry for each update that reaches `main`.

## 01-press-start

Covers everything after `40ad37c`.

The site was a coming-soon page with a signup form. It now opens on a side-on pixel arcade with one cabinet for every full
video, and the signup right below. The first cabinet is live smoke, run by the same solver that drew it in the game water
video. Visitors can stir it, thicken it, or run a twin that starts 0.001 different
and watch chaos pull the two apart. Mega Man boss orders is the second experiment, using the video's own damage data.

Every full video also has a permanent page. Two cabinets are playable and the rest lead to the video for now. A newer
experiment becomes the first cabinet, marked NEW, and the others move along, because everything is built from one list.

After someone plays, the site points them to the full video on YouTube, then to subscribe, then to the newsletter. Videos
open on YouTube, since people can only like and comment there. The signup form's outside scripts load only when the form is
opened, and fonts now come from this site, so most pages contact nobody else.

The "under construction" pages and the sample podcast, game and blog post are gone. The site rebuilds once a day.

## 02-front-of-the-line

Covers everything after `2f0b960`.

On phones the company's character now stands first in the arcade row, so visitors see him next to the newest cabinet as soon
as the page opens. Before, he was off screen until they swiped. His eyes are now black.

## 03-cabinets-that-build-themselves

Covers everything after `e442e6d`.

A new full video now gets its own Watch cabinet and page at the next daily rebuild, with no code change. Its Shorts join it,
even when the full video has been retitled since they were written. Page addresses are fixed the first time they are
published, so renaming a video never breaks a link. A line like `Arcade: SMOKE` in the description chooses the sign.

## 04-sign-writer

Covers everything after pull request 7.

A line like `Arcade: SMOKE` in a video's YouTube description now names its cabinet, on the first ten cabinets as well as new
ones. Without that line, the site looks for a game named in the title, then in the description's opening sentence.

## 05-sign-list

Covers everything after pull request 8.

The site now publishes its cabinet signs, in order, at `/signs.json`. The video pipeline reads it before naming a new video's
cabinet, so the same sign never appears on two machines fewer than 5 apart. The site does the counting.

## 06-play-the-math

Covers everything after `d8ae01c`.

The arcade row is now playable: ten short demos, one per video, each about the math behind it and each done in 20 to 30
seconds. They share one look and one end screen, and their words are short and plain enough for a child. PLAY is ordered
newest video first, like WATCH.

![The PLAY row of the arcade](devlog/06-play-the-math.png)

## 07-round-and-round

Covers everything after `bfa2e79`, up to `150fa5a`.

No more scrolling sideways on the homepage. The cabinets and the TVs each stand in a ring that turns by itself, with the
front one big and the rest smaller behind it. It waits under the mouse, and has Pause and arrow buttons. The company's
character is bigger, and the wall can no longer show through their eyes.

![The turning ring of cabinets](devlog/07-round-and-round.png)

## 08-side-doors

Covers everything after `150fa5a`, up to `06da734`.

The ring arrows now sit at the sides, and Pause is in the upper right corner of each row. The PLAY name opens the
itch.io page and the WATCH name opens the YouTube channel.

![PLAY and WATCH with their links](devlog/08-side-doors.png)

## 09-step-up-and-play

Covers everything after `06da734`, up to `93fdfa3`.

Picking a cabinet now starts a short scene. The company's character walks out in front of it, turns his back to us, takes the
controls and plays, then the view goes into the screen and the demo opens. A click or key skips it.

Light mode now changes the whole site. Before, the arcade, the demo pages, the header and the footer stayed dark.
Game screens stay dark in both modes.

Links to YouTube, itch.io and other sites open in a new tab, so the arcade stays open.

![The character playing a cabinet, in light mode](devlog/09-step-up-and-play.png)

## 10-new-look

Covers everything after `22bf3c4`, up to `83335fe`.

The company's character has a new design everywhere on the site: in the arcade, in the walk up to a cabinet, in the demos
and on the picture shown when the site is shared. He has swept black hair with light streaks, a green shirt with orange
stripes and cream shoes. The logo and site icon are unchanged.

![The new character beside the cabinets](devlog/10-new-look.png)

## 11-true-to-the-drawing

Covers everything after `83335fe`, up to `20b1d61`.

The company's character now matches his latest drawing. He is a little slimmer, his skin is lighter, his trousers are a warm
brown, and the grey line around him is gone. His walk, his turn to the cabinet, his hands on the controls and his small
versions in the demos were redrawn to fit. On the near-black demo screens his smaller versions keep a light edge on the hair
so it still shows. The picture shown when the site is shared is now the arcade as it looks today.

![The redrawn character beside the cabinets](devlog/11-true-to-the-drawing.png)

## 12-grey-in-front

Covers everything after `20b1d61`.

The company's character has a new drawing, and the site now uses it everywhere: a wavy, slightly messy quiff with grey at
the front, and eyes with a small brown catch of light. His standing, walking and other poses in the arcade and the demos
were redrawn to match, as was the picture shown when the site is shared.

![The new quiff beside the cabinets](devlog/12-grey-in-front.png)

## 13-one-box-for-itch

Covers everything after the last entry, up to `9cdc019`.

The demos can now be packed into a single upload for itch.io, called MMAI Arcade, with `npm run itch`. The site itself looks
and works the same.
