/**
 * Hand-written topics. A full video without an entry here gets a Watch cabinet by itself (see src/lib/arcade.ts); add one
 * to polish it or make it playable, using the slug it already has in /videos.json. The arcade (the homepage) and topic pages are built from this list.
 *
 * To make a video playable: give it an `experiment`. The newest experiment date becomes the
 * first cabinet, marked NEW, and the others move along by themselves. Never change a `slug`: video descriptions link to it.
 */
export type ExperimentId = 'smoke' | 'boss-order';
export type IconId = 'flame' | 'ring' | 'map' | 'wheel' | 'dice' | 'target' | 'bolt' | 'swap' | 'pair' | 'chip' | 'stick' | 'star' | 'heart';

export interface Topic {
  slug: string;
  /** Cabinet sign: 10 characters at most. A line "Arcade: NAME" in the video's description replaces it. */
  sign: string;
  /** Page heading. */
  title: string;
  /** One line under the heading. */
  invite: string;
  video: { id: string; title: string };
  shorts: { id: string; title: string }[];
  /** Day the full video came out, YYYY-MM-DD. */
  videoDate: string;
  /** Present only when there is something to play. `date` is the day the experiment is released. */
  experiment?: { id: ExperimentId; date: string };
  icon: IconId;
  colors: { body: string; trim: string };
  itchUrl?: string;
}

export const TOPICS: Topic[] = [
  {
    slug: 'smoke',
    sign: 'SMOKE',
    title: 'Stir the smoke that games have to fake',
    invite: 'This is a real fluid simulation running in your browser. Drag through it.',
    video: { id: 'q6qisBSHQuA', title: 'The $1 Million Math Problem Behind Game Water' },
    shorts: [
      { id: 'DZ3v-1VmiwQ', title: 'Why Smoke Turns to Chaotic, and Games Fake It' },
      { id: 'tJBRADTNIGk', title: 'Old game fire has a problem' },
    ],
    videoDate: '2026-12-17',
    experiment: { id: 'smoke', date: '2026-12-22' },
    icon: 'flame',
    colors: { body: '#d45500', trim: '#fdf6e3' },
  },
  {
    slug: 'boss-order',
    sign: 'BOSS ORDER',
    title: 'Can you find a perfect Mega Man 6 run?',
    invite: 'Pick the order you fight the bosses. Only 8 of the 40,320 possible orders are perfect.',
    video: { id: 'KwDR7nYfE7Y', title: 'We Simulated 40,320 Mega Man Boss Orders' },
    shorts: [
      { id: 'b9mI0F3MhBo', title: 'Mega Man 6 Is Perfect Rock-Paper-Scissors' },
      { id: 'RyRki2W8F-I', title: 'Only 8 of 40,320 Mega Man 6 Boss Orders Are Perfect' },
      { id: 'FAaRY66rfJQ', title: 'Metal Man Is Weak to His Own Weapon. Why?' },
    ],
    videoDate: '2026-12-03',
    experiment: { id: 'boss-order', date: '2026-12-21' },
    icon: 'ring',
    colors: { body: '#0d9488', trim: '#ff9a4d' },
  },
  {
    slug: 'world-map',
    sign: 'WORLD MAP',
    title: 'The secret in Super Mario Bros. 3’s world map',
    invite: 'What the map is really doing while you choose where to go.',
    video: { id: 'vol5fRpcWQ8', title: "Super Mario Bros. 3's World Map Is Hiding a Secret" },
    shorts: [
      { id: 'bUDeL0fh_DY', title: "Super Mario Bros. 3's Secret Ship Hides in Your Score" },
      { id: '2Rdk2pVRnyg', title: "Super Mario Bros. 3's Drawbridges Run on One Bit" },
      { id: '_4nV37aL560', title: "The trick to Super Mario Bros. 3's card game" },
    ],
    videoDate: '2026-12-10',
    icon: 'map',
    colors: { body: '#784421', trim: '#5eead4' },
  },
  {
    slug: 'item-odds',
    sign: 'ITEM ODDS',
    title: 'How to win at Mario Kart, according to math',
    invite: 'Why a perfect run fails, and what to do from fourth place.',
    video: { id: 'vsu7vyc8xYo', title: 'The Secret to Winning at Mario Kart' },
    shorts: [
      { id: 'RJcxN-P6e8g', title: 'Your Perfect Mario Kart Run Will Fail' },
      { id: 'sdzL0Q3hz3E', title: 'How Would AI Drive Mario Kart 64?' },
      { id: 'fnvURUasCAo', title: 'Mario Kart tricks from 4th to 1st' },
    ],
    videoDate: '2026-11-26',
    icon: 'wheel',
    colors: { body: '#e07a00', trim: '#fdf6e3' },
  },
  {
    slug: 'enemy-patterns',
    sign: 'PATTERNS',
    title: 'The enemies were never random',
    invite: 'Old games and AI both only look like they are rolling dice.',
    video: { id: 'bY8snPTj4Lo', title: "The Enemies Aren't Random. Neither Is AI" },
    shorts: [
      { id: 'reUDObbsD2c', title: "AI naming bosses didn't go as expected" },
      { id: 'jwm1y5p6tOE', title: 'There is no luck in video games' },
      { id: 'Pa_9BeTDHSs', title: 'Are enemies random?' },
    ],
    videoDate: '2026-11-19',
    icon: 'dice',
    colors: { body: '#115459', trim: '#ff9a4d' },
  },
  {
    slug: 'z-targeting',
    sign: 'Z-TARGET',
    title: 'The Ocarina of Time feature that changed gaming',
    invite: 'How holding one button solved fighting in 3D.',
    video: { id: 'iCTbLQvPDJ4', title: 'The One Legend of Zelda Ocarina of Time Feature That Changed Gaming Forever' },
    shorts: [
      { id: 'vUNkYe9b54w', title: 'How Ocarina of Time tricked you' },
      { id: '8tfpFlgxWjc', title: 'How Link chooses an enemy' },
      { id: 'gEs5m-fQKRQ', title: 'Why Link Circles When You Hold Z' },
    ],
    videoDate: '2026-11-14',
    icon: 'target',
    colors: { body: '#fdf6e3', trim: '#d45500' },
  },
  {
    slug: 'mind-games',
    sign: 'MIND GAMES',
    title: 'Is Street Fighter II just rock, paper, scissors?',
    invite: 'The game theory behind every fireball and jump.',
    video: { id: 'r6O9QcR8w2E', title: 'Is SF2 just rock, paper, scissors?' },
    shorts: [
      { id: 'dhWw0vBJrBI', title: 'Fireball or Dragon punch in SF2?' },
      { id: 'xBaHacSw_9A', title: 'Why button mashing is bad in fighting games' },
      { id: 'DsDNQ8p023U', title: 'How to beat your SF2 Opponent' },
    ],
    videoDate: '2026-11-07',
    icon: 'bolt',
    colors: { body: '#d45500', trim: '#5eead4' },
  },
  {
    slug: 'retaliation',
    sign: 'PAYBACK',
    title: 'Why getting even may not be the best strategy',
    invite: 'Your teammate grabs all the loot. Share next time, or grab too?',
    video: { id: 'HYNgTcekNG4', title: 'Why retaliation may not be the best strategy' },
    shorts: [],
    videoDate: '2026-11-03',
    icon: 'swap',
    colors: { body: '#0d9488', trim: '#fdf6e3' },
  },
  {
    slug: 'player-two',
    sign: 'PLAYER TWO',
    title: 'I got tired of gaming alone, so I built player two',
    invite: 'An AI teammate that plays along.',
    video: { id: 'v86qPponltg', title: 'I got tired of gaming alone so I built player two' },
    shorts: [
      { id: 'RBiDqCf2lXI', title: 'I got tired of gaming alone so I built player two' },
      { id: 'B9JCJSy4htU', title: "An AI that's helpful?" },
    ],
    videoDate: '2026-10-31',
    icon: 'pair',
    colors: { body: '#784421', trim: '#ff9a4d' },
  },
  {
    slug: 'local-ai',
    sign: 'LOCAL AI',
    title: 'Fast AI that runs on your own machine',
    invite: 'Small models that pick an answer instead of writing one.',
    video: { id: '3_wVZCconvA', title: 'Local Fast AI' },
    shorts: [
      { id: 'EZInRKIg1io', title: 'What are System One models?' },
      { id: 'sOHCtqzoTqA', title: "An AI model that can't hallucinate" },
    ],
    videoDate: '2026-10-30',
    icon: 'chip',
    colors: { body: '#115459', trim: '#5eead4' },
  },
];
