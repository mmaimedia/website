import test from 'node:test';
import assert from 'node:assert/strict';
import { CAP_MS, cap } from '../src/experiments/cap.ts';

test('the cap counts 25 seconds of play from the first input, and not time paused', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  let ended = 0;
  const clock = cap(() => ended++);
  t.mock.timers.tick(CAP_MS * 2);
  assert.equal(ended, 0, 'nothing before an input');
  clock.start();
  t.mock.timers.tick(10_000);
  clock.start();
  clock.pause();
  t.mock.timers.tick(60_000);
  clock.resume();
  t.mock.timers.tick(CAP_MS - 10_001);
  assert.equal(ended, 0);
  t.mock.timers.tick(1);
  assert.equal(ended, 1);
  clock.reset();
  clock.start();
  t.mock.timers.tick(CAP_MS);
  assert.equal(ended, 2);
});
