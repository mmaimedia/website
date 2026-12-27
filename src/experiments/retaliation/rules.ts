import { alwaysGrab, GRAB, PAYOFFS, SHARE, titForTat, type Move, type Strategy } from '../../algo/retaliation.ts';

export const ROUNDS = 5;

export interface Mate {
  name: string;
  rule: string;
  strategy: Strategy;
}
/** The first two are the video's players. The grudge holder is ours: retaliation that never forgives. */
export const MATES: readonly Mate[] = [
  { name: 'The grabber', rule: 'grabs every round', strategy: alwaysGrab },
  { name: 'Tit-for-tat', rule: 'shares first, then copies your last move', strategy: titForTat },
  { name: 'The grudge holder', rule: 'shares until you grab once, then grabs for the rest of the match', strategy: (_mine, theirs) => (theirs.includes(GRAB) ? GRAB : SHARE) },
];
export const MATCHES = MATES.length;
export const TOTAL_ROUNDS = MATCHES * ROUNDS;

export interface Round {
  mate: Mate;
  you: Move;
  them: Move;
  yourPoints: number;
  theirPoints: number;
}

/** The three teammates in a random order. */
export function shuffle(random: () => number = Math.random): Mate[] {
  const order = [...MATES];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/** The rounds of the match the latest round belongs to. */
export const matchRounds = (history: readonly Round[]) => history.slice(Math.floor(Math.max(0, history.length - 1) / ROUNDS) * ROUNDS);

/** One round. The teammate decides from the earlier rounds of this match only, never from the move you are making. */
export function play(order: readonly Mate[], history: readonly Round[], you: Move): Round {
  const mate = order[Math.floor(history.length / ROUNDS)];
  const earlier = history.length % ROUNDS ? matchRounds(history) : [];
  const them = mate.strategy(earlier.map((r) => r.them), earlier.map((r) => r.you));
  const [yourPoints, theirPoints] = PAYOFFS[you][them];
  return { mate, you, them, yourPoints, theirPoints };
}

export const score = (history: readonly Round[]) => history.reduce((sum, r) => sum + r.yourPoints, 0);
export const theirScore = (history: readonly Round[]) => history.reduce((sum, r) => sum + r.theirPoints, 0);

/** A whole game with your moves chosen by `choose` from the rounds of the current match. */
export function game(choose: (match: readonly Round[], history: readonly Round[]) => Move, order: readonly Mate[] = MATES): Round[] {
  const history: Round[] = [];
  while (history.length < TOTAL_ROUNDS) history.push(play(order, history, choose(history.length % ROUNDS ? matchRounds(history) : [], history)));
  return history;
}

/** What tit-for-tat scores in your seat. */
export const TIT_FOR_TAT_SCORE = score(game((match) => titForTat(match.map((r) => r.you), match.map((r) => r.them))));

/** The most anyone can score knowing who is who: every five-move plan against every teammate. */
export const BEST_SCORE = MATES.reduce((sum, mate) => {
  let best = 0;
  for (let plan = 0; plan < 2 ** ROUNDS; plan++) {
    const history: Round[] = [];
    for (let i = 0; i < ROUNDS; i++) history.push(play([mate], history, ((plan >> i) & 1) as Move));
    best = Math.max(best, score(history));
  }
  return sum + best;
}, 0);

export const WORDS = ['share', 'grab'] as const;
export const OUTCOMES: Record<`${Move} ${Move}`, string> = {
  '0 0': 'You both shared.',
  '0 1': 'You shared and they grabbed it all.',
  '1 0': 'You grabbed while they shared.',
  '1 1': 'You both grabbed.',
};

export const summary = (history: readonly Round[]) =>
  `I scored ${score(history)} of a possible ${BEST_SCORE} splitting loot with three mystery teammates. Tit-for-tat in my seat scores ${TIT_FOR_TAT_SCORE}.`;
