import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CSS_VARS, P } from '../src/experiments/palette.ts';

const src = new URL('../src/', import.meta.url);
/** palette.ts defines the colours; guy.ts is the company guy's own pixel art. */
const EXEMPT = ['palette.ts', 'guy.ts'];
const LITERAL =
  /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgba?|hsla?)\(|(?:color|background|border[-\w]*|outline|fill|stroke|fillStyle|strokeStyle)\s*[:=][^;\n]*?(?<![-.\w])(?:white|black|red|green|blue|yellow|orange|purple|pink|gr[ae]y)(?![-\w])/gi;

const files = [
  ...readdirSync(new URL('experiments/', src), { recursive: true, encoding: 'utf8' }).map((f) => `experiments/${f}`),
  'components/DemoFrame.astro',
].filter((f) => /\.(ts|astro|css)$/.test(f) && !EXEMPT.some((e) => f === `experiments/${e}`));

test('demos use only the shared palette', () => {
  const strays = files.flatMap((f) => [...readFileSync(new URL(f, src), 'utf8').matchAll(LITERAL)].map((m) => `${f}: ${m[0]}`));
  assert.deepEqual(strays, []);
});

test('every colour variable a demo asks for exists', () => {
  const defined = new Set(CSS_VARS.match(/--p-[a-z0-9-]+/g));
  assert.equal(defined.size, Object.keys(P).length);
  for (const f of files)
    for (const [, name] of readFileSync(new URL(f, src), 'utf8').matchAll(/var\((--p-[a-z0-9-]+)\)/g)) assert.ok(defined.has(name), `${f}: ${name}`);
});
