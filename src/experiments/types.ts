export interface Running {
  pause(): void;
  resume(): void;
  destroy(): void;
}
/** Start an experiment inside `root`, which already holds its markup. Call `onPlayed` once the visitor has really played. */
export type Mount = (root: HTMLElement, onPlayed: () => void) => Running;
