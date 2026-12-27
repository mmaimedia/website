/** The twin challenge: two smokes, the same but for one tiny nudge, start calm. Make them come apart in time. */
export const CALM = { stickiness: 1, swirl: 0 } as const;
export const FREE = { stickiness: 0, swirl: 0.25 } as const;
/** How different they must become, as a share of their smoke (see `gap`). */
export const APART = 0.2;
export const STEPS_PER_SECOND = 60;
export const SECONDS = 30;
/** The result after `steps` steps of the simulation, or undefined while it is still on. */
export const outcome = (gap: number, steps: number): 'win' | 'lose' | undefined =>
  gap >= APART ? 'win' : steps >= SECONDS * STEPS_PER_SECOND ? 'lose' : undefined;
