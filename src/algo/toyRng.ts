/**
 * The video's toy pseudo-random number generator and seeded twenty-sided die, copied from its project (rng,
 * src/algo/rules.ts). Multiply by 21, add 7, keep the last two digits: it visits all 100 values before it repeats.
 */
export const TOY = { mul: 21, add: 7, mod: 100, seed: 42 } as const;
export const toyNext = (x: number) => (TOY.mul * x + TOY.add) % TOY.mod;
export const toySequence = (n: number, seed: number = TOY.seed): number[] => {
  const out = [seed];
  for (let i = 1; i < n; i++) out.push(toyNext(out[i - 1]));
  return out;
};
export const toyPeriod = (seed: number = TOY.seed): number => {
  let x = toyNext(seed);
  let n = 1;
  while (x !== seed) {
    x = toyNext(x);
    n++;
  }
  return n;
};

/** Each new number from 0 to 99 becomes a roll, 1 + (number / 5, rounded down), so every face covers five numbers. */
export const DIE_SIDES = 20;
export const toyRoll = (n: number) => 1 + Math.floor(n / (TOY.mod / DIE_SIDES));
export const toyDie = (seed: number, rolls: number): number[] => toySequence(rolls + 1, seed).slice(1).map(toyRoll);
