import type { Topic } from '../data/topics.ts';

/**
 * A playable demo is one folder, src/experiments/<slug>/, named after its topic's slug. It registers itself:
 *   demo.ts      exports `demo`   release date, and any wording or look that should replace the topic's
 *   Stage.astro  default export   the markup and controls; gets the `topic` prop
 *   play.ts      exports `mount`  the code that brings the stage to life
 *   attract.ts   exports `scene`  the loop on the cabinet's screen
 */
export interface Demo extends Partial<Pick<Topic, 'title' | 'invite' | 'icon' | 'colors'>> {
  /** Day the demo is released, YYYY-MM-DD. The newest becomes the first cabinet, marked NEW. */
  date: string;
}

export interface Running {
  pause(): void;
  resume(): void;
  destroy(): void;
}
/** Start an experiment inside `root`, which already holds its markup. Call `onPlayed` once the visitor has really played. */
export type Mount = (root: HTMLElement, onPlayed: () => void) => Running;

/** Sets up a cabinet screen (62 x 42 pixels) and returns the function that draws it, called about 30 times a second. */
export type Scene = (ctx: CanvasRenderingContext2D, w: number, h: number) => (tick: number) => void;
