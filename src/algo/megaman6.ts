/**
 * Mega Man 6 weakness chart, taken from the damage data behind the video "We Simulated 40,320 Mega Man Boss Orders".
 * weakTo is the boss whose weapon does the most damage; no boss has a tie.
 */
export interface Boss {
  name: string;
  /** Weapon you win from this boss. */
  gives: string;
  /** Boss whose weapon this one is weak to. */
  weakTo: string;
}

export const BOSSES: Boss[] = [
  { name: 'Blizzard Man', gives: 'Blizzard Attack', weakTo: 'Flame Man' },
  { name: 'Centaur Man', gives: 'Centaur Flash', weakTo: 'Knight Man' },
  { name: 'Flame Man', gives: 'Flame Blast', weakTo: 'Wind Man' },
  { name: 'Knight Man', gives: 'Knight Crusher', weakTo: 'Yamato Man' },
  { name: 'Plant Man', gives: 'Plant Barrier', weakTo: 'Blizzard Man' },
  { name: 'Tomahawk Man', gives: 'Silver Tomahawk', weakTo: 'Plant Man' },
  { name: 'Wind Man', gives: 'Wind Storm', weakTo: 'Centaur Man' },
  { name: 'Yamato Man', gives: 'Yamato Spear', weakTo: 'Tomahawk Man' },
];
