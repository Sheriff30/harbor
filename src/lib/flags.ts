/* The international code of signals: a flag for every letter, on a square of 60. */

const [RED, BLUE, YELLOW, WHITE, BLACK] = ['#d3212d', '#1746b0', '#ffd200', '#ffffff', '#111111'];
type Piece = [color: string, path: string];
const ALL = 'M0 0h60v60H0z';
const TAIL = 'M0 0h60L45 30l15 30H0z';
const SALTIRE = 'M0 0h9l21 21L51 0h9v9L39 30l21 21v9h-9L30 39 9 60H0v-9l21-21L0 9z';
const CROSS = 'M23 0h14v23h23v14H37v23H23V37H0V23h23z';
const HALF = 'M30 0h30v60H30z';
const QUARTERS = 'M30 0h30v30H30zM0 30h30v30H0z';
const FLAGS: Record<string, Piece[]> = {
  A: [
    [WHITE, 'M0 0h30v60H0z'],
    [BLUE, 'M30 0h30L45 30l15 30H30z'],
  ],
  B: [[RED, TAIL]],
  C: [
    [BLUE, ALL],
    [WHITE, 'M0 12h60v36H0z'],
    [RED, 'M0 24h60v12H0z'],
  ],
  D: [
    [YELLOW, ALL],
    [BLUE, 'M0 15h60v30H0z'],
  ],
  E: [
    [BLUE, ALL],
    [RED, 'M0 30h60v30H0z'],
  ],
  F: [
    [WHITE, ALL],
    [RED, 'M30 0l30 30-30 30L0 30z'],
  ],
  G: [
    [YELLOW, ALL],
    [BLUE, 'M10 0h10v60H10zM30 0h10v60H30zM50 0h10v60H50z'],
  ],
  H: [
    [WHITE, ALL],
    [RED, HALF],
  ],
  I: [
    [YELLOW, ALL],
    [BLACK, 'M30 15a15 15 0 1 1 0 30 15 15 0 0 1 0-30z'],
  ],
  J: [
    [BLUE, ALL],
    [WHITE, 'M0 20h60v20H0z'],
  ],
  K: [
    [YELLOW, ALL],
    [BLUE, HALF],
  ],
  L: [
    [YELLOW, ALL],
    [BLACK, QUARTERS],
  ],
  M: [
    [BLUE, ALL],
    [WHITE, SALTIRE],
  ],
  N: [
    [WHITE, ALL],
    [BLUE, 'M0 0h15v60H0zM30 0h15v60H30zM15 15h15v15H15zM45 15h15v15H45zM15 45h15v15H15zM45 45h15v15H45z'],
    [WHITE, 'M0 15h15v15H0zM0 45h15v15H0zM30 15h15v15H30zM30 45h15v15H30z'],
  ],
  O: [
    [YELLOW, ALL],
    [RED, 'M0 0h60v60z'],
  ],
  P: [
    [BLUE, ALL],
    [WHITE, 'M20 20h20v20H20z'],
  ],
  Q: [[YELLOW, ALL]],
  R: [
    [RED, ALL],
    [YELLOW, CROSS],
  ],
  S: [
    [WHITE, ALL],
    [BLUE, 'M20 20h20v20H20z'],
  ],
  T: [
    [WHITE, ALL],
    [RED, 'M0 0h20v60H0z'],
    [BLUE, 'M40 0h20v60H40z'],
  ],
  U: [
    [RED, ALL],
    [WHITE, QUARTERS],
  ],
  V: [
    [WHITE, ALL],
    [RED, SALTIRE],
  ],
  W: [
    [BLUE, ALL],
    [WHITE, 'M12 12h36v36H12z'],
    [RED, 'M22 22h16v16H22z'],
  ],
  X: [
    [WHITE, ALL],
    [BLUE, CROSS],
  ],
  Y: [
    [YELLOW, ALL],
    [RED, 'M0 0h12L0 12zM24 0h12L0 36V24zM48 0h12L0 60V48zM60 12v12L24 60H12zM60 36v12L48 60H36z'],
  ],
  Z: [
    [YELLOW, 'M0 0h60L30 30z'],
    [BLACK, 'M0 0l30 30L0 60z'],
    [BLUE, 'M60 0v60L30 30z'],
    [RED, 'M0 60l30-30 30 30z'],
  ],
};

/** The nearest Latin letters to an Arabic one, since the sea has only the one alphabet. */
const LATIN: Record<string, string> = Object.fromEntries(
  'ا:A أ:A إ:I آ:A ب:B ت:T ث:TH ج:G ح:H خ:KH د:D ذ:Z ر:R ز:Z س:S ش:SH ص:S ض:D ط:T ظ:Z ع:A غ:GH ف:F ق:Q ك:K ل:L م:M ن:N ه:H و:W ي:Y ى:A ة:A ئ:E ؤ:O ء:'
    .split(' ')
    .map((each) => {
      const [letter = '', latin = ''] = each.split(':');
      return [letter, latin];
    }),
);
export const latinOf = (text: string) =>
  [
    ...text
      .normalize('NFD')
      .replaceAll(/[\u0300-\u036f]/g, '')
      .normalize('NFC'),
  ]
    .map((letter) => LATIN[letter] ?? letter.toUpperCase())
    .join('');

export type Hoisted = { letter: string; pieces: Piece[] };
/** A word as it would be hoisted. An empty `pieces` is a gap between words. */
export const hoistOf = (text: string, most = 16): Hoisted[] =>
  [...latinOf(text.trim()).replaceAll(/[^A-Z]+/g, ' ')]
    .slice(0, most)
    .map((letter) => ({ letter, pieces: FLAGS[letter] ?? [] }));
