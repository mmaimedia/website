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
const SHARE = 'Copy my result & comment on YouTube';

/**
 * The end screen in DemoFrame.astro. Returns the function that shows it in place of the controls.
 * "Try again" (or Enter) hides it, brings the controls back and calls `again`.
 */
export function ending(root: HTMLElement, again: () => void, signal: AbortSignal) {
  const $ = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-end="${name}"]`)!;
  const [panel, controls, byHand] = [$('panel'), $('controls'), $('byhand')];
  const share = $<HTMLButtonElement>('share');
  const on = { signal };
  let text = '';

  function restart() {
    panel.hidden = true;
    controls.hidden = false;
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
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => (share.textContent = 'Copied: now paste it'), fallback);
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
    ctx.clearRect(0, 0, 96, 96);
    ctx.save();
    if (end.outcome === 'lose') {
      // flat on his back
      ctx.translate(94, 70);
      ctx.rotate(-Math.PI / 2);
      drawGuy(ctx, 0, 0, 5, 'stand');
    } else drawGuy(ctx, 44, 94, 5, end.outcome === 'win' ? 'parry' : 'stand');
    ctx.restore();

    controls.hidden = true;
    panel.hidden = false;
    panel.focus({ preventScroll: true });
    panel.scrollIntoView({ block: 'nearest' });
  };
}
