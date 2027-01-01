import { drawGuy } from './guy.ts';

export interface Ending {
  /** `shown`: the page played it for them, so it is neither a win nor a loss. */
  outcome: 'win' | 'draw' | 'lose' | 'shown';
  headline: string;
  /** The player's result beside the video's: a short number, then a few words about it. */
  you: [value: string, words: string];
  video: [value: string, words: string];
  note?: string;
  /** The comment to copy. Leave it out when the result is not the player's own. */
  share?: string;
}

const TAGS = { win: 'YOU WIN', draw: 'DRAW', lose: 'GAME OVER', shown: 'DEMO RUN' };
const SHARE = 'Copy my score for YouTube';

/**
 * The end screen in DemoFrame.astro. Returns the function that shows it in place of the game.
 * "Try again" (or Enter) hides it, brings the game back and calls `again`.
 */
export function ending(root: HTMLElement, again: () => void, signal: AbortSignal) {
  const $ = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-end="${name}"]`)!;
  const [panel, game, byHand] = [$('panel'), $('game'), $('byhand')];
  const share = $<HTMLButtonElement>('share');
  const on = { signal };
  let text = '';

  function restart() {
    panel.hidden = true;
    game.hidden = false;
    again();
  }
  $('again').addEventListener('click', restart, on);
  // Only a fresh press counts, so a key still held from the game cannot skip the result.
  panel.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.repeat || e.target !== panel) return;
    e.preventDefault();
    restart();
  }, on);
  share.addEventListener('click', () => {
    const fallback = () => {
      byHand.hidden = false;
      const area = byHand.querySelector('textarea')!;
      area.value = text;
      area.select();
    };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => (share.textContent = 'Copied. Now paste it'), fallback);
    else fallback();
    window.open($<HTMLAnchorElement>('watch').href, '_blank', 'noopener');
  }, on);

  return (end: Ending) => {
    text = end.share ?? '';
    share.hidden = !text;
    share.textContent = SHARE;
    byHand.hidden = true;
    panel.dataset.outcome = end.outcome;
    $('tag').textContent = TAGS[end.outcome];
    $('headline').textContent = end.headline;
    $('you').textContent = end.you[0];
    $('you-words').textContent = end.you[1];
    $('video').textContent = end.video[0];
    $('video-words').textContent = end.video[1];
    $('note').textContent = end.note ?? '';
    $('note').hidden = !end.note;

    const ctx = $<HTMLCanvasElement>('guy').getContext('2d')!;
    ctx.clearRect(0, 0, 288, 288);
    ctx.save();
    ctx.scale(4, 4); // 72 x 72 of his pixels
    if (end.outcome === 'lose') {
      // flat on his back
      ctx.translate(70, 49);
      ctx.rotate(-Math.PI / 2);
      drawGuy(ctx, 0, 0, 4, 'stand');
    } else drawGuy(ctx, 31, 71, 4, end.outcome === 'win' ? 'parry' : 'stand');
    ctx.restore();

    game.hidden = true;
    panel.hidden = false;
    panel.focus({ preventScroll: true });
    panel.scrollIntoView({ block: 'nearest' });
  };
}
