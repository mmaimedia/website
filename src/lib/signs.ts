import type { Topic } from '../data/topics.ts';

/** The same sign may appear twice only when the cabinets are at least this many machines apart. */
export const MIN_APART = 5;

/**
 * The arcade's signs in order, for the video pipeline to read before it names a new cabinet. `topics` are in cabinet order.
 * A new video goes right after the playable ones and moves the rest one place along. Videos without a demo have no cabinet yet,
 * but they keep their place in this list, so a sign is already clear of its neighbours when a demo is added.
 */
export function signList(topics: Topic[]) {
  const spoken = (sign: string) => sign.replace(/-/g, ' ');
  const next = topics.filter((t) => t.experiment).length + 1;
  const tooClose = new Set(
    topics.filter((_, i) => Math.abs((i + 1 < next ? i + 1 : i + 2) - next) < MIN_APART).map((t) => spoken(t.sign)),
  );
  return {
    minApart: MIN_APART,
    newCabinetPosition: next,
    doNotUse: [...tooClose],
    canReuse: [...new Set(topics.map((t) => spoken(t.sign)))].filter((s) => !tooClose.has(s)),
    cabinets: topics.map((t, i) => ({
      position: i + 1,
      sign: spoken(t.sign),
      playable: Boolean(t.experiment),
      title: t.video.title,
      url: `https://mmai.media/play/${t.slug}/`,
      video: `https://www.youtube.com/watch?v=${t.video.id}`,
    })),
  };
}
