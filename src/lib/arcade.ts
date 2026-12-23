/**
 * Turns the channel's uploads into arcade topics. Hand-written topics (src/data/topics.ts) always win; any other full
 * video gets a "Watch" cabinet and page of its own, and Shorts join the full video their description names.
 *
 * A page address is decided once, published in /videos.json, and read back on later builds, so renaming a video on
 * YouTube never breaks a link.
 */
import type { IconId, Topic } from '../data/topics.ts';
import type { YouTubeVideo } from './youtube.ts';

type Video = Pick<YouTubeVideo, 'id' | 'title' | 'description' | 'published' | 'isShort' | 'slug'>;

const SIGN_MAX = 10;
const FILLER = new Set(
  'a about actually an and are at be behind best by can did do does ever feature for from game games gaming got had has have hiding how i in into is it its just made may mmai more most my never not of on one or our really secret so than that the their there these they this to too up us video videos was we were what when where which who why will with without you your'.split(' '),
);
/** Series names that make better signs than the first words of a title. */
const GAMES: [RegExp, string][] = [
  [/mario kart/i, 'MARIO KART'], [/super mario|mario bros/i, 'MARIO'], [/mega man/i, 'MEGA MAN'], [/zelda|ocarina/i, 'ZELDA'],
  [/street fighter|\bsf\d/i, 'FIGHTER'], [/metroid/i, 'METROID'], [/castlevania/i, 'VANIA'], [/tetris/i, 'TETRIS'], [/pac-?man/i, 'PAC-MAN'],
  [/donkey kong/i, 'KONG'], [/sonic/i, 'SONIC'], [/pok[eé]mon/i, 'POKEMON'], [/final fantasy/i, 'FANTASY'], [/ninja gaiden/i, 'GAIDEN'],
  [/kirby/i, 'KIRBY'], [/doom/i, 'DOOM'], [/contra\b/i, 'CONTRA'], [/punch-?out/i, 'PUNCH-OUT'],
];
const LOOKS: Topic['colors'][] = [
  { body: '#d45500', trim: '#fdf6e3' },
  { body: '#0d9488', trim: '#fdf6e3' },
  { body: '#784421', trim: '#5eead4' },
  { body: '#115459', trim: '#ff9a4d' },
  { body: '#e07a00', trim: '#fdf6e3' },
  { body: '#fdf6e3', trim: '#b04600' },
];
const GENERAL_ICONS: IconId[] = ['stick', 'star', 'heart', 'bolt'];

const hash = (text: string) => [...text].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
const plain = (text: string) =>
  text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, '"');

/** The title without its trailing hashtags. */
export const cleanTitle = (title: string) => title.replace(/(\s*#[^\s#]+)+\s*$/, '').trim() || title.trim();

const signWords = (text: string) =>
  plain(text).toUpperCase().replace(/'S\b/g, '').replace(/'/g, '').split(/[^A-Z0-9]+/).filter(Boolean);

/** As many whole words as fit on a sign. */
function fitSign(words: string[]): string {
  let out = '';
  for (const w of words) {
    const next = out ? `${out} ${w}` : w;
    if (next.length <= SIGN_MAX) out = next;
    else if (out) break;
  }
  return out || (words[0] ?? '').slice(0, SIGN_MAX);
}

/** The sign chosen in a video's description with a line like "Arcade: SMOKE", or '' if there is none. */
export const chosenSign = (description: string) => fitSign(signWords(description.match(/^[ \t]*Arcade:[ \t]*(\S.*)$/im)?.[1] ?? ''));

/** First sentence of the first line. */
function opening(description: string): string {
  const line = description.split('\n').find((l) => l.trim() && !/^\s*arcade:/i.test(l))?.trim() ?? '';
  return line.match(/^.*?(?<!\b(?:Bros|vs|Dr|Mr|Ms|St|No))[.?!](?=\s|$)/)?.[0] ?? line;
}

/** Words for the cabinet sign: chosen in the description, else a game named in the title or opening sentence, else the title. */
export function signFor(title: string, description = ''): string {
  const chosen = chosenSign(description);
  if (chosen) return chosen;
  for (const text of [title, opening(description)]) {
    const game = GAMES.find(([name]) => name.test(text));
    if (game) return game[1];
  }
  const all = signWords(cleanTitle(title));
  const telling = all.filter((w) => !FILLER.has(w.toLowerCase()) && !/^\d$/.test(w));
  return fitSign(telling) || fitSign(all) || 'WATCH THIS';
}

/** First sentence of the description, unless it is a legal note. */
export function inviteFor(description: string): string {
  const sentence = opening(description);
  const usable = sentence && sentence.length <= 180 && !/https?:|#\w|recording|affiliated|sponsored|endorsed|©|^arcade:/i.test(sentence);
  return usable ? sentence : 'Watch how it works, then pick your next cabinet.';
}

function slugFrom(video: Video, taken: Set<string>): string {
  const words = plain(cleanTitle(video.title)).toLowerCase().replace(/'/g, '').split(/[^a-z0-9]+/).filter(Boolean);
  const short = words.slice(0, 7);
  while (short.length > 2 && words.length > 7 && FILLER.has(short[short.length - 1])) short.pop();
  const base = short.join('-').slice(0, 60).replace(/-+$/, '') || `video-${video.id.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

/** The same videos, with every full video's page address filled in. */
export function withSlugs<V extends Video>(curated: Topic[], videos: V[]): V[] {
  const byVideo = new Map(curated.map((t) => [t.video.id, t.slug]));
  const slugs = new Map<string, string>();
  const taken = new Set(curated.map((t) => t.slug));
  const full = videos.filter((v) => !v.isShort);
  for (const v of full) {
    const own = byVideo.get(v.id);
    if (own && v.slug && own !== v.slug)
      throw new Error(`"${v.title}" is already published at /play/${v.slug}/. Use slug '${v.slug}' for it in src/data/topics.ts so links keep working.`);
    if (own) slugs.set(v.id, own);
    else if (v.slug && !taken.has(v.slug)) {
      slugs.set(v.id, v.slug);
      taken.add(v.slug);
    } else if (v.slug) throw new Error(`Two videos want /play/${v.slug}/. Give the entry in src/data/topics.ts another slug.`);
  }
  // Oldest first, so an earlier video keeps the plain address if two titles match.
  for (const v of [...full].reverse())
    if (!slugs.has(v.id)) {
      const slug = slugFrom(v, taken);
      slugs.set(v.id, slug);
      taken.add(slug);
    }
  return videos.map((v) => (slugs.has(v.id) ? { ...v, slug: slugs.get(v.id) } : v));
}

const DAY = 86_400_000;
const norm = (s: string) => plain(s).toLowerCase().replace(/\s+/g, ' ');
const keyWords = (s: string) => new Set(norm(s).replace(/'s?\b/g, '').split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !FILLER.has(w)));

/**
 * The full video a Short belongs to. Its description names one ("The full breakdown ...: "Title"" or "Full video:
 * "Title""), but often by a title the video no longer has. So an exact title wins; otherwise the video released in the
 * month before the Short that shares the most key words, two at least. With no clear answer the Short stays unattached.
 */
export function parentOf<V extends Video>(short: Video, full: V[]): V | undefined {
  const line = norm(short.description.split('\n').find((l) => /full (breakdown|video)/i.test(l)) ?? '');
  const quoted = [...line.matchAll(/"([^"]{4,})"/g)].map((m) => m[1]);
  if (!quoted.length) return undefined;
  const exact = full.find((v) => quoted.includes(norm(cleanTitle(v.title))));
  if (exact) return exact;
  const out = Date.parse(short.published);
  const scored = full
    .filter((v) => out - Date.parse(v.published) > -DAY && out - Date.parse(v.published) < 31 * DAY)
    .map((v) => ({ v, score: Math.max(...quoted.map((q) => [...keyWords(q)].filter((w) => keyWords(cleanTitle(v.title)).has(w)).length)) }))
    .sort((a, b) => b.score - a.score);
  return scored[0]?.score >= 2 && scored[0].score > (scored[1]?.score ?? 0) ? scored[0].v : undefined;
}

/** Every topic: the hand-written ones plus a Watch cabinet for each remaining full video. `videos` need their slugs. */
export function buildTopics(curated: Topic[], videos: Video[]): Topic[] {
  const known = new Set(curated.map((t) => t.video.id));
  const placed = new Set(curated.flatMap((t) => t.shorts.map((s) => s.id)));
  const full = videos.filter((v) => !v.isShort);
  const chosen = new Map(full.map((v) => [v.id, chosenSign(v.description)]));
  const joining = new Map<string, Topic['shorts']>();
  for (const s of videos) {
    if (!s.isShort || placed.has(s.id)) continue;
    const parent = parentOf(s, full);
    if (parent) joining.set(parent.id, [...(joining.get(parent.id) ?? []), { id: s.id, title: cleanTitle(s.title) }]);
  }
  const extra = full
    .filter((v) => !known.has(v.id))
    .map((v): Topic => {
      const h = hash(v.id);
      return {
        slug: v.slug!,
        sign: signFor(v.title, v.description),
        title: cleanTitle(v.title),
        invite: inviteFor(v.description),
        video: { id: v.id, title: cleanTitle(v.title) },
        shorts: [],
        videoDate: v.published.slice(0, 10),
        icon: GENERAL_ICONS[h % GENERAL_ICONS.length],
        colors: LOOKS[(h >>> 4) % LOOKS.length],
      };
    });
  const named = curated.map((t) => ({ ...t, sign: chosen.get(t.video.id) || t.sign }));
  return [...named, ...extra].map((t) => (joining.has(t.video.id) ? { ...t, shorts: [...t.shorts, ...joining.get(t.video.id)!] } : t));
}
