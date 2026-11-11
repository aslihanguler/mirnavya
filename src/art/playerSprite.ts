import { PixelCanvas, stampAscii } from './pixel';

export const PLAYER_W = 14;
export const PLAYER_H = 20;

const PAL: Record<string, string> = {
  O: '#2e2230',
  H: '#6b4430',
  h: '#83563c',
  S: '#f6cfa8',
  E: '#2e2230',
  R: '#f29a8a',
  C: '#e2725b',
  c: '#b9553f',
  P: '#4a6aa0',
  p: '#3a5482',
  F: '#5a3a2a',
  B: '#c8904a',
};

const HEAD_FRONT = [
  '....OOOOOO....',
  '...OHHHHHHO...',
  '..OHHhHHHHHO..',
  '..OHhHHHHHHO..',
  '..OHHHHHHHHO..',
  '..OHSSSSSSHO..',
  '..OHSESSESHO..',
  '..OHRSSSSRHO..',
  '...OSSSSSSO...',
  '....OOSSOO....',
];
const HEAD_BACK = [
  '....OOOOOO....',
  '...OHHHHHHO...',
  '..OHHhHHHHHO..',
  '..OHhHHHHHHO..',
  '..OHHHHHHHHO..',
  '..OHHHHHHHHO..',
  '..OHHHHhHHHO..',
  '..OHHHhHHHHO..',
  '...OHHHHHHO...',
  '....OOSSOO....',
];
const HEAD_SIDE = [
  '.....OOOOO....',
  '....OHHHHHO...',
  '...OHhHHHHHO..',
  '...OhHHHHHHO..',
  '...OHHHHHHHO..',
  '...OHHHHSSSO..',
  '...OHHHSSESO..',
  '...OHHHSSRSO..',
  '....OHSSSSO...',
  '.....OOSSO....',
];
const TORSO_FRONT = [
  '...OCCCCCCO...',
  '..OCCCCCCCCO..',
  '..OCcCCCCcCO..',
  '..OCcCCCCcCO..',
  '..OSOCCCCOSO..',
];
const TORSO_BACK = TORSO_FRONT;
const TORSO_SIDE = [
  '.....OCCCO....',
  '....OCCCCCO...',
  '....OCCcCCO...',
  '....OCCcCCO...',
  '....OCCSCCO...',
];
const LEGS_FRONT = [
  ['...OPPPPPPO...', '...OPPOOPPO...', '...OPPOOPPO...', '...OFFOOFFO...', '....OO..OO....'],
  ['...OPPPPPPO...', '...OPPOOPPO...', '...OFFOOPPO...', '....OOOOFFO...', '........OO....'],
  ['...OPPPPPPO...', '...OPPOOPPO...', '...OPPOOFFO...', '...OFFOOOO....', '....OO........'],
];
const LEGS_SIDE = [
  ['.....OPPPO....', '.....OPPPO....', '.....OPPPO....', '.....OFFFFO...', '.....OOOOOO...'],
  ['.....OPPPO....', '....OPPOPPO...', '...OPPO.OPPO..', '...OFFO.OFFFO.', '...OOO...OOOO.'],
  ['.....OPPPO....', '....OpPPPPO...', '....OpPOPPO...', '...OFFFOFFFO..', '...OOOO.OOOO..'],
];
const CROUCH_LEGS = ['..OSPPPPPPSO..', '..OFFOOOOFFO..'];

export const PLAYER_FRAMES = [
  'down_0', 'down_1', 'down_2',
  'up_0', 'up_1', 'up_2',
  'side_0', 'side_1', 'side_2',
  'crouch',
] as const;

export const BIKE_W = 24;
export const BIKE_H = 14;
export const BIKE_FRAMES = ['side_0', 'side_1', 'front_0', 'front_1'] as const;

/** Bisiklet: yandan (sağa bakan) ve önden görünüş, ikişer kare (dönen jant telleri) */
export function renderBikeSheet(): PixelCanvas {
  const OUT = '#2e2230', TIRE = '#4a4450', RIM = '#c8c4d0', BODY = '#3aa0c8', BODY_D = '#2a7898', SEAT = '#5a3a2a';
  const BASKET = '#c8904a', BASKET_D = '#9a6834';
  const sheet = new PixelCanvas(BIKE_W * BIKE_FRAMES.length, BIKE_H);
  const wheel = (pc: PixelCanvas, cx: number, cy: number, spin: number) => {
    pc.circle(cx, cy, 4.6, OUT);
    pc.circle(cx, cy, 3.8, TIRE);
    pc.circle(cx, cy, 2.8, RIM);
    pc.circle(cx, cy, 1.9, '#eceaf0');
    const s = spin ? [[-1, -1], [1, 1]] : [[1, -1], [-1, 1]];
    for (const [dx, dy] of s) pc.px(Math.floor(cx) + dx, Math.floor(cy) + dy, TIRE);
    pc.px(Math.floor(cx), Math.floor(cy), OUT);
  };
  for (let f = 0; f < 2; f++) {
    // yandan
    const pc = new PixelCanvas(BIKE_W, BIKE_H);
    wheel(pc, 5.5, 9, f);
    wheel(pc, 18.5, 9, f);
    pc.line(5, 9, 11, 10, BODY);
    pc.line(11, 10, 17, 4, BODY);
    pc.line(8, 4, 11, 10, BODY);
    pc.line(8, 4, 16, 4, BODY);
    pc.line(17, 3, 18, 9, BODY_D);
    pc.rect(6, 2, 4, 2, SEAT);
    pc.rect(16, 1, 3, 1, OUT);
    pc.px(19, 2, OUT);
    // pedal
    pc.px(11 + (f ? 1 : -1), f ? 12 : 9, OUT);
    sheet.blit(pc, f * BIKE_W, 0);
    // önden: dar teker, gidon ve sepet
    const fr = new PixelCanvas(BIKE_W, BIKE_H);
    const cx = 12;
    fr.rect(cx - 1, 7, 3, 7, OUT);
    fr.vline(cx, 8, 12, f ? TIRE : RIM);
    fr.vline(cx, f ? 8 : 10, f ? 9 : 11, '#eceaf0');
    fr.hline(cx - 6, cx + 6, 3, OUT);
    fr.px(cx - 7, 4, OUT);
    fr.px(cx + 7, 4, OUT);
    fr.vline(cx, 3, 7, BODY);
    fr.rect(cx - 3, 4, 7, 4, BASKET);
    fr.hline(cx - 3, cx + 3, 4, BASKET_D);
    fr.px(cx - 1, 6, BASKET_D);
    fr.px(cx + 1, 6, BASKET_D);
    sheet.blit(fr, (2 + f) * BIKE_W, 0);
  }
  return sheet;
}

function frame(head: string[], torso: string[], legs: string[]): PixelCanvas {
  const pc = new PixelCanvas(PLAYER_W, PLAYER_H);
  stampAscii(pc, [...head, ...torso, ...legs], 0, 0, PAL);
  return pc;
}

export function renderPlayerSheet(): PixelCanvas {
  const frames: PixelCanvas[] = [];
  for (let i = 0; i < 3; i++) frames.push(frame(HEAD_FRONT, TORSO_FRONT, LEGS_FRONT[i]));
  for (let i = 0; i < 3; i++) frames.push(frame(HEAD_BACK, TORSO_BACK, LEGS_FRONT[i]));
  for (let i = 0; i < 3; i++) frames.push(frame(HEAD_SIDE, TORSO_SIDE, LEGS_SIDE[i]));
  // çömelme: üst gövde 3 piksel aşağı, dizler yana
  const crouch = new PixelCanvas(PLAYER_W, PLAYER_H);
  stampAscii(crouch, [...HEAD_FRONT, ...TORSO_FRONT.slice(0, 4)], 0, 4, PAL);
  stampAscii(crouch, CROUCH_LEGS, 0, 18, PAL);
  frames.push(crouch);

  const sheet = new PixelCanvas(PLAYER_W * frames.length, PLAYER_H);
  frames.forEach((f, i) => sheet.blit(f, i * PLAYER_W, 0));
  return sheet;
}
