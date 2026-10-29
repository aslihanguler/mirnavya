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
