import test from 'node:test';
import assert from 'node:assert/strict';
import { beat, fly, IDS, isDown, lose, PATHS, pathsFrom, route, SPOTS, solve, stages, START, VIDEO, walk, type SpotId, type State } from '../src/algo/worldMap.ts';
import { around, BEGIN, direction, LIMIT, neighbour, outcome, summary } from '../src/experiments/world-map/rules.ts';

/** Follow a list: a spot to walk to, or 'beat', 'lose', 'fly'. */
function follow(steps: string, s: State = START): State {
  for (const step of steps.split(' ')) {
    const next = step === 'beat' ? beat(s) : step === 'lose' ? lose(s) : step === 'fly' ? fly(s) : walk(s, step as SpotId);
    assert.ok(next && typeof next !== 'string', `${step} at ${s.at}: ${next}`);
    s = next;
  }
  return s;
}
const SHORT = 's1 beat s2 beat fork s3 beat s4 beat s7 beat s8 beat';

test("our map gives the video's numbers: 8 stages and 9 turns, or 7 and 7 with one skip", () => {
  for (const [label, items, want] of [['without items', false, VIDEO.plain], ['with one skip', true, VIDEO.skip]] as const) {
    const best = solve(START, items)!;
    const got = { stages: stages(best), turns: best.turns };
    const ok = got.stages === want.stages && got.turns === want.turns;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${label}: ${got.stages} stages, ${got.turns} turns (video: ${want.stages} and ${want.turns})`);
    assert.ok(ok);
  }
});

test('the bit flips on a beaten stage, a battle and a lost life, never on a walk or a skip', () => {
  const hut = PATHS.find((p) => p.bridge === 0)!;
  const far = PATHS.find((p) => p.bridge === 1)!;
  assert.ok(isDown(hut, START) && !isDown(far, START));
  let s = follow('s1 camp s1');
  assert.equal(s.turns, 0);
  for (const turn of ['lose', 'beat']) {
    const before = isDown(hut, s);
    s = follow(turn, s);
    assert.equal(isDown(hut, s), !before);
    assert.equal(isDown(far, s), before);
  }
  const flown = follow('s1 beat s2 beat fork hut fork s3 fly');
  assert.deepEqual([flown.turns, stages(flown), flown.kite], [2, 2, false]);
  assert.equal(follow(`${SHORT} robot beat`).turns, 7);
});

test('the shortest road meets a raised bridge; the robot, a lost life, the long road or the kite each fix it', () => {
  assert.equal(walk(follow(SHORT), 's9'), 'bridge');
  const rest = 's9 beat s10 beat castle';
  for (const [road, turns] of [
    [`${SHORT} robot beat s8 ${rest}`, 9],
    [`${SHORT.replace('s4 beat', 's4 lose beat')} ${rest}`, 9],
    [`${SHORT.replace('s4 beat', 's5 beat s6 beat')} ${rest}`, 9],
    [`${SHORT.replace('fork s3 beat', 'fork hut fork s3 fly')} ${rest}`, 7],
  ] as const) {
    const s = follow(road);
    assert.equal(s.turns, turns);
    assert.equal(outcome(s), 'win');
  }
});

test('you lose when the turns are gone, but not while the castle is still open', () => {
  const s = follow('s1 lose lose lose lose lose lose lose lose');
  assert.equal(outcome(s), undefined);
  assert.equal(outcome(lose(s)!), 'lose');
  assert.equal(outcome(follow(`${SHORT} robot beat s8 s9 beat s10 beat`)), undefined);
  // everything on this side used up, on an even turn: the bridge can never drop
  const stuck = follow('s1 beat s2 beat fork hut fork s3 fly s4 beat s7 beat s6 beat s5 beat s6 s7 s8 beat robot beat');
  assert.deepEqual([stuck.turns, outcome(stuck)], [8, 'lose']);
  assert.equal(walk(START, 's3'), 'none');
  assert.equal(walk(follow('s1'), 's2'), 'stage');
});

test('random play ends every time and rarely wins', () => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let wins = 0;
  for (let n = 0; n < 1000; n++) {
    let s = START;
    let steps = 0;
    while (!outcome(s)) {
      const moves = [...pathsFrom(s.at).map((p) => walk(s, p.to)), beat(s), lose(s), fly(s)].filter((m): m is State => !!m && typeof m !== 'string');
      assert.ok(moves.length && ++steps < 20000, `stuck at ${s.at}`);
      s = moves[Math.floor(random() * moves.length)];
    }
    if (outcome(s) === 'win') wins++;
  }
  console.log(`random play wins ${wins} of 1000`);
  assert.ok(wins < 200);
});

test('paths are straight, one per direction, and tapping finds the free walk', () => {
  for (const { a, b } of PATHS) {
    assert.ok(SPOTS[a].at[0] === SPOTS[b].at[0] || SPOTS[a].at[1] === SPOTS[b].at[1]);
    assert.equal(neighbour(a, direction(a, b)), b);
    assert.equal(neighbour(b, direction(b, a)), a);
  }
  for (const id of IDS) assert.ok(pathsFrom(id).length);
  assert.deepEqual(route(follow('s1 beat s2 beat'), 'hut')?.map((s) => s.at), ['fork', 'hut']);
  assert.equal(route(START, 's2'), undefined);
});

test("from our short start both of the video's bests are still open, and beating straight ahead meets a raised bridge", () => {
  assert.deepEqual(follow('s1 beat s2 beat fork s3 beat s4 beat s7'), BEGIN);
  for (const [items, want] of [[false, VIDEO.plain], [true, VIDEO.skip]] as const) {
    const best = solve(BEGIN, items)!;
    console.log(`${best.turns === want.turns && stages(best) === want.stages ? 'PASS' : 'FAIL'} short start: ${stages(best)} stages, ${best.turns} turns`);
    assert.deepEqual([stages(best), best.turns], [want.stages, want.turns]);
  }
  assert.equal(walk(follow('beat s8 beat', BEGIN), 's9'), 'bridge');
  assert.equal(outcome(follow('s4 s3 fork hut fork s3 s4 s7 fly s8 beat s9 beat s10 beat castle', BEGIN)), 'win');
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let mashed = BEGIN;
  while (beat(mashed)) mashed = beat(mashed)!;
  assert.equal(outcome(mashed), undefined, 'mashing the beat button goes nowhere');
  let wins = 0;
  for (let n = 0; n < 1000; n++) {
    let s = BEGIN;
    while (!outcome(s)) {
      const moves = [...pathsFrom(s.at).map((p) => walk(s, p.to)), beat(s), lose(s), fly(s)].filter((m): m is State => !!m && typeof m !== 'string');
      s = moves[Math.floor(random() * moves.length)];
    }
    if (outcome(s) === 'win') wins++;
  }
  console.log(`random play from the short start wins ${wins} of 1000`);
  assert.ok(wins < 300);
});

test('the words match the state', () => {
  assert.match(around(follow(SHORT)), /right to stage 9 \(bridge up\)/);
  const s = follow(`${SHORT} robot beat s8 s9 beat s10 beat castle`);
  assert.equal(s.turns, LIMIT);
  assert.ok(summary(s).startsWith('I reached the castle in 9 turns and 8 stages.'));
});
