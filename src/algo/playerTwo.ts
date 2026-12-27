/**
 * Six decisions a small model (Kev-4B) really made, as saved in the code of the video "I got tired of gaming alone so
 * I built player two" (recorded 28 October 2026), and the plain rules that take over below its confidence cut-off.
 * Nothing here calls a model. `p` and `confidence` are the recorded numbers: one scene was placed by hand and saved in
 * full, five were read off the agent's dashboard (two decimals). The option words are ours; the distances are recorded.
 * The places on the 256 x 224 screen are the recorded ones for the hand-placed scene, and match the distances for the rest.
 */
export const CUTOFF = 0.56;
export const RECORDED = '28 October 2026';
/** The question as the teammate's code sent it. */
export const QUESTION =
  "You are Player 2 in a co-op zombie game, helping Player 1. Pick P2's next action. Victims die if an enemy reaches them, so a threatened victim is urgent. Saving victims beats picking up items. Fight enemies that are close to P2, P1 or a victim.";
/** The recorded session: neighbours saved by both players, and neighbours in the level. */
export const SESSION = { saved: 10, of: 10 };

/** rescue a neighbour, engage a monster, cover Player 1, grab an item */
export type Kind = 'rescue' | 'engage' | 'cover' | 'grab';
export type Place = [x: number, y: number];
export interface Option {
  kind: Kind;
  words: string;
  p: number;
  at: Place;
}
export interface Moment {
  p1: Place;
  p2: Place;
  options: Option[];
  confidence: number;
  /** What the rules chose in the recording, where it was saved (index into options). */
  rulesPicked?: number;
  /** The recorded answer came back too late in the session, so the rules acted then. */
  late?: true;
}

export const MOMENTS: Moment[] = [
  {
    p1: [100, 140], p2: [60, 110], confidence: 0.33, rulesPicked: 1,
    options: [
      { kind: 'grab', words: 'Grab the bonus candy, 57 px from Player 2', p: 0.66, at: [60, 167] },
      { kind: 'rescue', words: 'Fetch the neighbour, no monster near, 171 px away', p: 0.34, at: [231, 110] },
    ],
  },
  {
    p1: [110, 150], p2: [150, 110], confidence: 0.55,
    options: [
      { kind: 'rescue', words: 'Fetch the neighbour, no monster near, 83 px away', p: 0.78, at: [233, 110] },
      { kind: 'grab', words: 'Grab the bonus candy, 124 px from Player 2', p: 0.22, at: [26, 110] },
    ],
  },
  {
    // the hand-placed scene, saved in full
    p1: [60, 150], p2: [150, 120], confidence: 0.3126, rulesPicked: 0,
    options: [
      { kind: 'rescue', words: 'Rescue the neighbour: a monster is 28 px from them', p: 0.4844, at: [210, 80] },
      { kind: 'engage', words: 'Stop the monster 45 px from Player 2, near the neighbour', p: 0.2702, at: [190, 100] },
      { kind: 'cover', words: 'Stop the monster about to hit you, 32 px from you', p: 0.237, at: [85, 170] },
      { kind: 'grab', words: 'Grab the pie, 76 px from Player 2', p: 0.0084, at: [120, 190] },
    ],
  },
  {
    p1: [48, 110], p2: [130, 110], confidence: 0.67, rulesPicked: 1, late: true,
    options: [
      { kind: 'cover', words: 'Stop the monster about to hit you, 35 px from you', p: 0.83, at: [83, 110] },
      { kind: 'rescue', words: 'Fetch the neighbour, no monster near, 82 px away', p: 0.17, at: [212, 110] },
    ],
  },
  {
    p1: [120, 160], p2: [150, 100], confidence: 0.81,
    options: [
      { kind: 'engage', words: 'Stop the monster 85 px from Player 2', p: 0.9, at: [235, 100] },
      { kind: 'grab', words: 'Grab the refill, 139 px away: Player 2 is low', p: 0.1, at: [11, 100] },
    ],
  },
  {
    p1: [80, 160], p2: [50, 110], confidence: 0.7, rulesPicked: 1, late: true,
    options: [
      { kind: 'engage', words: 'Stop the monster 152 px away that threatens the neighbour', p: 0.85, at: [202, 110] },
      { kind: 'rescue', words: 'Rescue the neighbour: the monster is right on them', p: 0.15, at: [202, 110] },
    ],
  },
];

/** Kev's confidence: 0 when the options are even, 1 when one has everything. */
export const confidenceOf = (ps: number[]) => (Math.max(...ps) - 1 / ps.length) / (1 - 1 / ps.length);

/** The plain rules: a neighbour first, then monsters (the one by the neighbour before the one by you), then items. */
const ORDER: Kind[] = ['rescue', 'engage', 'cover', 'grab'];
export const rulesPick = (m: Moment) => ORDER.map((k) => m.options.findIndex((o) => o.kind === k)).find((i) => i >= 0)!;
export const kevPick = (m: Moment) => m.options.reduce((best, o, i) => (o.p > m.options[best].p ? i : best), 0);
/** Kev's answer counts at or above the cut-off; below it the rules decide. */
export function teammate(m: Moment, cutoff: number): { pick: number; by: 'kev' | 'rules' } {
  return m.confidence >= cutoff ? { pick: kevPick(m), by: 'kev' } : { pick: rulesPick(m), by: 'rules' };
}
