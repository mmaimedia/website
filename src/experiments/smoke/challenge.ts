/** The twin challenge: two smokes, the same but for one tiny nudge, start calm. Make them come apart in time. */
export const CALM = { stickiness: 1, swirl: 0 } as const;
export const FREE = { stickiness: 0, swirl: 0.25 } as const;
/** How different they must become, as a share of their smoke (see `gap`). */
export const APART = 0.2;
export const STEPS_PER_SECOND = 60;
export const SECONDS = 25;
/** Our rule: in the challenge the tank changes slowly, taking this long to go all the way from calm to wild. */
export const RAMP_SECONDS = 8;
export const MAX_SWIRL = 0.6;
export type Setting = { stickiness: number; swirl: number };
/** One step of the tank moving toward what the sliders ask for. */
export function ease(now: Setting, want: Setting): Setting {
  const near = (a: number, b: number, range: number) => {
    const by = range / (RAMP_SECONDS * STEPS_PER_SECOND);
    return a + Math.max(-by, Math.min(by, b - a));
  };
  return { stickiness: near(now.stickiness, want.stickiness, 1), swirl: near(now.swirl, want.swirl, MAX_SWIRL) };
}
/** The result after `steps` steps of the simulation, or undefined while it is still on. */
export const outcome = (gap: number, steps: number): 'win' | 'lose' | undefined =>
  gap >= APART ? 'win' : steps >= SECONDS * STEPS_PER_SECOND ? 'lose' : undefined;
