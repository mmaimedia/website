import test from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS } from '../src/data/topics.ts';
import { buildTopics, parentOf, signFor, withSlugs } from '../src/lib/arcade.ts';

const vid = (id: string, title: string, published: string, more = {}) => ({ id, title, published, description: '', isShort: false, ...more });

test('a new full video gets a Watch cabinet; a Short does not', () => {
  const videos = withSlugs(TOPICS, [vid('newvideo001', 'Why Tetris Pieces Feel Unfair #gaming', '2027-01-05T14:00:00Z'), vid('newshort001', 'Tetris tip', '2027-01-06T14:00:00Z', { isShort: true })]);
  const all = buildTopics(TOPICS, videos);
  assert.equal(all.length, TOPICS.length + 1);
  const t = all.at(-1)!;
  assert.deepEqual([t.slug, t.sign, t.title, t.experiment], ['why-tetris-pieces-feel-unfair', 'TETRIS', 'Why Tetris Pieces Feel Unfair', undefined]);
});

test('renaming a video keeps its address, and a hand-written entry must reuse it', () => {
  const renamed = vid('newvideo001', 'A Whole New Title', '2027-01-05T14:00:00Z', { slug: 'why-tetris-pieces-feel-unfair' });
  assert.equal(withSlugs(TOPICS, [renamed])[0].slug, 'why-tetris-pieces-feel-unfair');
  assert.throws(() => withSlugs([{ ...TOPICS[0], slug: 'tetris', video: { id: 'newvideo001', title: '' } }], [renamed]), /already published/);
});

test('matching titles and wordless titles still get unique, usable addresses and signs', () => {
  const v = withSlugs(TOPICS, [vid('aaaaaaaaaa1', 'Smoke', '2027-01-03T00:00:00Z'), vid('aaaaaaaaaa2', '🎮🔥', '2027-01-02T00:00:00Z'), vid('aaaaaaaaaa3', 'Smoke', '2027-01-01T00:00:00Z')]);
  assert.equal(new Set([...v.map((x) => x.slug), ...TOPICS.map((t) => t.slug)]).size, 3 + TOPICS.length);
  for (const x of v) assert.match(x.slug!, /^[a-z0-9-]+$/);
  for (const t of ['🎮🔥', 'Supercalifragilistic', 'The', '<b>"x"</b>']) assert.match(signFor(t), /^[A-Z0-9 -]{1,10}$/);
  assert.equal(signFor('Anything', 'Hello\nArcade: Boss Rush'), 'BOSS RUSH');
});

test('a Short finds its full video, even by an old title, and stays out when unsure', () => {
  const kart = vid('kart0000001', 'The Secret to Winning at Mario Kart', '2026-11-26T14:00:00Z');
  const other = vid('zelda000001', 'The One Legend of Zelda Ocarina of Time Feature', '2026-11-14T14:00:00Z');
  const short = (description: string) => vid('short000001', 'Short', '2026-11-28T14:00:00Z', { isShort: true, description });
  assert.equal(parentOf(short('The full breakdown: "How to Actually Win Mario Kart 64, With Math", the related video.'), [kart, other]), kart);
  assert.equal(parentOf(short('Full video: “The One Legend of Zelda Ocarina of Time Feature”, on our channel.'), [kart, other]), other);
  assert.equal(parentOf(short('The full breakdown: "Something else entirely"'), [kart, other]), undefined);
  assert.equal(parentOf(short('No mention'), [kart, other]), undefined);
});

test('the description names the sign, on hand-written cabinets too', () => {
  const smoke = vid(TOPICS[0].video.id, 'Game Water', '2026-12-17T14:00:00Z', { description: 'About water.\r\nArcade: Hot Air\r\nMore.' });
  assert.equal(buildTopics(TOPICS, withSlugs(TOPICS, [smoke]))[0].sign, 'HOT AIR');
  assert.equal(buildTopics(TOPICS, withSlugs(TOPICS, [{ ...smoke, description: 'We play in the arcade: all day.' }]))[0].sign, 'SMOKE');
  assert.equal(signFor('The Enemies Are Not Random', 'Is the final boss of Ninja Gaiden really random? Yes.'), 'GAIDEN');
});
