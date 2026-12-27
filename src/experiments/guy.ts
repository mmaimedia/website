// The company's guy, the player character in our demos: a few of his poses as blocks of colour.
const COLOURS: Record<string, string> = { A: '#1c1b23', B: '#9a97a2', C: '#c6895a', e: '#1c1b23', D: '#7a3a2d', E: '#1f5a3a', F: '#ef8f1c', G: '#ef8f1c', H: '#4a2e19', I: '#f4f1ea' };
const HEAD = ['....AABA...', '...AABAAA..', '..AABAABBBB', '.AABABBAAA.', '.ACCCCCCCA.', '..CeCCCeC..', '..CCCCCCC..', '...CDDDC...', '....CCC....'];
const BODY = ['.EEEEEEEEE.', 'EEFFFFFFFEE', 'EEEEEEEEEEE', 'EEGGGGGGGEE', 'CEEEEEEEEEC'];
const REACH = ['.EEEEEEEEE.....', 'EEFFFFFFFEEEECC', 'EEEEEEEEEEEEECC', 'EEGGGGGGGE.....', 'CEEEEEEEEE.....'];
const RAISE = ['.EEEEEEEEE.CC..', 'EEFFFFFFFEEEE..', 'EEEEEEEEEEE....', 'EEGGGGGGGE.....', 'CEEEEEEEEE.....'];
const LEGS = ['.HHHHHHHHH.', '.HHHH.HHHH.', '.IIII.IIII.'];
const POSES = {
  stand: HEAD.concat(BODY, LEGS),
  walk: HEAD.concat(BODY, ['.HHHHHHHHH.', 'HHHH...HHHH', 'III.....III']),
  jump: HEAD.concat(BODY, ['HHHHHHHHHHH', 'IIII...IIII']),
  punch: HEAD.concat(REACH, LEGS),
  parry: HEAD.concat(RAISE, LEGS),
};
export type Pose = keyof typeof POSES;

/** x: the middle of him, y: his feet, s: the size of one block. */
export function drawGuy(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, pose: Pose) {
  const grid = POSES[pose];
  grid.forEach((line, row) => {
    for (let i = 0; i < line.length; i++) {
      const colour = COLOURS[line[i]];
      if (!colour) continue;
      ctx.fillStyle = colour;
      ctx.fillRect(Math.round(x + (i - 5.5) * s), Math.round(y + (row - grid.length) * s), s, s);
    }
  });
}
