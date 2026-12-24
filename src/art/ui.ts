import { FOODS, type FoodId } from '../data/foods';
import { PixelCanvas, stampAscii } from './pixel';

const OUT = '#3a2a3a';

function panel(fill: string, border: string, hi: string, lo: string, alpha = 255): PixelCanvas {
  const pc = new PixelCanvas(16, 16);
  pc.rect(1, 1, 14, 14, fill, alpha);
  pc.hline(1, 14, 0, border); pc.hline(1, 14, 15, border);
  pc.vline(0, 1, 14, border); pc.vline(15, 1, 14, border);
  pc.hline(2, 13, 1, hi);
  pc.hline(2, 13, 14, lo);
  pc.hline(2, 13, 13, lo);
  return pc;
}

function roundButton(fill: string, edge: string, pressed: boolean): PixelCanvas {
  const pc = new PixelCanvas(32, 32);
  const off = pressed ? 2 : 0;
  if (!pressed) pc.circle(16, 17.5, 14.5, edge);
  pc.circle(16, 15.5 + off, 14.5, fill);
  pc.circle(12, 10 + off, 3, '#ffffff');
  pc.outline(OUT);
  return pc;
}

const ICONS: Record<string, { rows: string[]; pal: Record<string, string> }> = {
  heart: {
    rows: ['.OO.OO.', 'OppOrrO', 'OprrrrO', 'OrrrrrO', '.OrrrO.', '..OrO..', '...O...'],
    pal: { O: OUT, r: '#e8506a', p: '#ffb0c0' },
  },
  heart_empty: {
    rows: ['.OO.OO.', 'OggOggO', 'OgggggO', 'OgggggO', '.OgggO.', '..OgO..', '...O...'],
    pal: { O: OUT, g: '#c8b8b0' },
  },
  star: {
    rows: ['...O...', '..OyO..', 'OOOyOOO', 'OyyyyyO', '.OyyyO.', '.OyOyO.', 'OO...OO'],
    pal: { O: OUT, y: '#f8d040' },
  },
  star_empty: {
    rows: ['...O...', '..OgO..', 'OOOgOOO', 'OgggggO', '.OgggO.', '.OgOgO.', 'OO...OO'],
    pal: { O: OUT, g: '#d0c4b8' },
  },
  paw: {
    rows: [
      '..OO..OO..', '.OppOOppO.', '.OppOOppO.', 'OOOOOOOOOO', 'OppO..OppO', 'OppOOOOppO', 'OOOppppOOO',
      '..OppppO..', '.OppppppO.', '.OppppppO.', '..OOOOOO..',
    ],
    pal: { O: OUT, p: '#f6a6b4' },
  },
  sun: {
    rows: ['....y....', '.y..y..y.', '..OOOOO..', '..OyyyO..', 'yyOyyyOyy', '..OyyyO..', '..OOOOO..', '.y..y..y.', '....y....'],
    pal: { O: '#e09030', y: '#f8d040' },
  },
  moon: {
    rows: ['..OOOO...', '.OyyyO...', 'OyyyO....', 'OyyO.....', 'OyyO.....', 'OyyyO....', 'OyyyyOOO.', '.OyyyyyO.', '..OOOOO..'],
    pal: { O: '#6a6aa0', y: '#f0e8b0' },
  },
  sound_on: {
    rows: ['....O....', '...OO..O.', 'OOOwO...O', 'OwwwO.O.O', 'OwwwO.O.O', 'OOOwO...O', '...OO..O.', '....O....'],
    pal: { O: OUT, w: '#fff8ec' },
  },
  sound_off: {
    rows: ['....O....', '...OO....', 'OOOwO.O.O', 'OwwwO..O.', 'OwwwO..O.', 'OOOwO.O.O', '...OO....', '....O....'],
    pal: { O: OUT, w: '#fff8ec' },
  },
  globe: {
    rows: ['...OOOOO...', '..OgggbbO..', '.OgggggbbO.', 'ObggggbbbbO', 'ObbggbbggbO', 'ObbbbbggggO', 'ObbbbbggggO', 'OwbbbbbggbO', '.OwbbbbbgO.', '..OwwbbbO..', '...OOOOO...'],
    pal: { O: OUT, b: '#6ab4e8', g: '#6ab84a', w: '#b8dcf6' },
  },
  home: {
    rows: ['.....OO.....', '....OrrO....', '...OrrrrO...', '..OrrrrrrO..', '.OrrrrrrrrO.', 'OOOOOOOOOOOO',
      '.OwwwwwwwwO.', '.OwbbwwddwO.', '.OwbbwwddwO.', '.OwwwwwddwO.', '.OOOOOOOOOO.'],
    pal: { O: OUT, r: '#d8604e', w: '#f6e6c8', b: '#8ccbe8', d: '#9a6234' },
  },
  close: {
    rows: ['OO.....OO', 'OwO...OwO', '.OwO.OwO.', '..OwOwO..', '...OwO...', '..OwOwO..', '.OwO.OwO.', 'OwO...OwO', 'OO.....OO'],
    pal: { O: OUT, w: '#fff8ec' },
  },
  cycle: {
    rows: ['......O...', 'OOOOOOwO..', 'OwwwwwwwO.', 'OOOOOOwO..', '......O...', '...O......', '..OwOOOOOO', '.OwwwwwwwO', '..OwOOOOOO', '...O......'],
    pal: { O: OUT, w: '#fff8ec' },
  },
  // ilaçlar
  rem_surup: {
    rows: ['..OOO..', '..OwO..', '.OOOOO.', 'OpppppO', 'OpwpppO', 'OpwpppO', 'OpppppO', '.OOOOO.'],
    pal: { O: OUT, w: '#fff8ec', p: '#e86a8a' },
  },
  rem_damla: {
    rows: ['...O...', '..OkO..', '..OkO..', '.OOOOO.', 'OgggggO', 'OgwgggO', 'OgggggO', '.OOOOO.'],
    pal: { O: OUT, k: '#5a4a5a', g: '#5ab878', w: '#d8f4e0' },
  },
  rem_bandaj: {
    rows: ['.OOOOOOO.', 'OwwwwwwwO', 'OwwwrwwwO', 'OwwrrrwwO', 'OwwwrwwwO', 'OwwwwwwwO', '.OOOOOOO.'],
    pal: { O: OUT, w: '#f8f0e0', r: '#e8506a' },
  },
  // kedilerin başında görünen belirtiler
  sick_nezle: {
    rows: ['...O...', '..OcO..', '.OcccO.', 'OccwccO', 'OcccccO', '.OcccO.', '..OOO..'],
    pal: { O: OUT, c: '#7ac0f0', w: '#ffffff' },
  },
  sick_pire: {
    rows: ['O.....O', '.O...O.', '..OOO..', '.ObbbO.', 'ObbwbbO', '.ObbbO.', 'O.O.O.O'],
    pal: { O: OUT, b: '#8a5a3a', w: '#c8946a' },
  },
  sick_pati: {
    rows: ['.OOOOO.', 'OwwrwwO', 'OwwrwwO', 'OrrrrrO', 'OwwrwwO', 'OwwrwwO', '.OOOOO.'],
    pal: { O: OUT, w: '#fff8ec', r: '#e8506a' },
  },
  cross: {
    rows: ['..OOOOOOO..', '.OwwwwwwwO.', 'OwwwgggwwwO', 'OwwwgggwwwO', 'OwgggggggwO', 'OwgggggggwO', 'OwgggggggwO',
      'OwwwgggwwwO', 'OwwwgggwwwO', '.OwwwwwwwO.', '..OOOOOOO..'],
    pal: { O: OUT, w: '#fff8ec', g: '#3aa060' },
  },
  // seviyeyle açılan eşyalar
  u_duduk: {
    rows: ['.......OOO.', '..OOOOOyyyO', '.OyyyyyyyyO', 'OyyyOyyOOO.', 'OyyOOOyO...', 'OyyyOyyO...', '.OyyyyO....', '..OOOO.....'],
    pal: { O: OUT, y: '#f0c040' },
  },
  u_canta: {
    rows: ['...OOOOO...', '..O.....O..', '.OOOOOOOOO.', 'OkkkkkkkkkO', 'OkkkkykkkkO', 'OkkkkkkkkkO', 'OkkkkkkkkkO', '.OOOOOOOOO.'],
    pal: { O: OUT, k: '#c8904a', y: '#f0d050' },
  },
  u_pispis: {
    rows: ['..O...O....', '...O...O...', 'O...O...O..', 'O...O...O..', 'O...O...O..', '...O...O...', '..O...O....'],
    pal: { O: '#6a5a6a' },
  },
  u_patik: {
    rows: ['.....OOO...', '....OpppO..', '....OpppO..', '.OOOOpppO..', 'OppppppppO.', 'OppwppppppO', '.OOOOOOOOO.'],
    pal: { O: OUT, p: '#f6a6b4', w: '#ffffff' },
  },
  u_kediotu: {
    rows: ['......OO...', '....OOggO..', '...OgggggO.', '..OgggwggO.', '.OgggwgggO.', '.OggwgggO..', '.OgwgggO...', '..OwOOO....', '.OO........'],
    pal: { O: OUT, g: '#6ab84a', w: '#a8e080' },
  },
  u_pusula: {
    rows: ['..OOOOOOO..', '.OwwwrwwwO.', 'OwwwwrwwwwO', 'OwwwrrrwwwO', 'OwwwwOwwwwO', 'OwwwbbbwwwO', 'OwwwwbwwwwO', '.OwwwbwwwO.', '..OOOOOOO..'],
    pal: { O: OUT, w: '#fff8ec', r: '#e8506a', b: '#4a6aa0' },
  },
  bubble: {
    rows: ['.OOOOOOO.', 'OwwwwwwwO', 'OwwwwwwwO', 'OwwwwwwwO', 'OwwwwwwwO', '.OOOwOOO.', '...OwO...', '....O....'],
    pal: { O: OUT, w: '#fff8ec' },
  },
};

function foodIcon(id: FoodId): PixelCanvas {
  const pc = new PixelCanvas(16, 16);
  const f = FOODS[id];
  if (id === 'kuru') {
    pc.ellipse(8, 7, 6, 3, f.color);
    for (const [x, y] of [[4, 6], [7, 5], [10, 6], [6, 8], [9, 8], [12, 7]]) pc.px(x, y, f.color2);
    pc.rect(2, 8, 12, 4, '#5a8ac8');
    pc.rect(3, 12, 10, 1, '#3e6aa0');
    pc.hline(2, 13, 8, '#7aaae0');
  } else if (id === 'yas') {
    pc.rect(3, 4, 10, 9, '#c8c8d0');
    pc.rect(3, 6, 10, 5, '#e8604a');
    pc.circle(8, 8.5, 2, '#f8f0e0');
    pc.ellipse(8, 4, 5, 1.5, f.color);
    pc.hline(3, 12, 12, '#9a9aa4');
  } else if (id === 'tavuk') {
    pc.ellipse(9, 6, 5, 4, '#d8a060');
    pc.ellipse(9, 5.5, 4, 3, f.color);
    pc.rect(3, 9, 3, 3, '#f8f0e0');
    pc.line(4, 10, 6, 8, '#f8f0e0');
    pc.circle(3, 12, 1.5, '#f8f0e0');
    pc.circle(5, 13, 1.5, '#f8f0e0');
  } else {
    pc.ellipse(7, 8, 6, 3.5, '#8aa8c0');
    pc.ellipse(7, 9, 5, 2, '#b8d0e0');
    pc.px(13, 6, '#6a88a0'); pc.px(14, 5, '#6a88a0'); pc.px(13, 10, '#6a88a0'); pc.px(14, 11, '#6a88a0');
    pc.rect(13, 7, 2, 3, '#6a88a0');
    pc.px(3, 7, '#2e2230');
    pc.hline(6, 9, 6, '#d0e4f0');
  }
  pc.outline(OUT);
  return pc;
}

function bowl(id: FoodId): PixelCanvas {
  const pc = new PixelCanvas(14, 9);
  const f = FOODS[id];
  pc.ellipse(7, 3.5, 5, 2, f.color);
  pc.px(5, 3, f.color2); pc.px(8, 2, f.color2); pc.px(9, 4, f.color2);
  pc.rect(1, 4, 12, 3, '#e8e4ea');
  pc.hline(2, 11, 7, '#b8b4c0');
  pc.hline(1, 12, 5, '#5a8ac8');
  pc.outline(OUT);
  return pc;
}

function joyBase(): PixelCanvas {
  const pc = new PixelCanvas(48, 48);
  pc.circle(24, 24, 23.5, '#2a1f2e');
  pc.circle(24, 24, 21.5, '#fff8ec');
  pc.circle(24, 24, 19.5, '#2a1f2e');
  for (let y = 0; y < 48; y++)
    for (let x = 0; x < 48; x++) if (pc.alpha(x, y) === 255) {
      const i = (y * 48 + x) * 4;
      if (pc.data[i] === 0x2a) pc.data[i + 3] = 90;
      else pc.data[i + 3] = 170;
    }
  return pc;
}

function joyKnob(): PixelCanvas {
  const pc = new PixelCanvas(22, 22);
  pc.circle(11, 12, 10, '#d9b88c');
  pc.circle(11, 10.5, 10, '#fbe7c6');
  pc.circle(8, 7, 2, '#ffffff');
  pc.outline(OUT);
  return pc;
}

function shadowTex(): PixelCanvas {
  const pc = new PixelCanvas(14, 5);
  pc.ellipse(7, 2.5, 7, 2.5, '#1a1020', 70);
  return pc;
}

function sparkle(): PixelCanvas {
  const pc = new PixelCanvas(5, 5);
  stampAscii(pc, ['..w..', '..w..', 'wwyww', '..w..', '..w..'], 0, 0, { w: '#ffffff', y: '#fff4a0' });
  return pc;
}

export function renderUi(): Record<string, PixelCanvas> {
  const out: Record<string, PixelCanvas> = {
    panel: panel('#f7ecd8', OUT, '#fffaf0', '#e2d0b4'),
    panel_dark: panel('#2e2236', '#140c18', '#4a3a54', '#241a2c', 215),
    btn: panel('#fbe7c6', OUT, '#fffaf0', '#d9b88c'),
    btn_down: panel('#e8d0a8', OUT, '#d9b88c', '#e8d0a8'),
    card: panel('#fff8ec', OUT, '#ffffff', '#ead8bc'),
    card_dim: panel('#d8ccc0', OUT, '#e4dad0', '#c4b6a8'),
    rbtn: roundButton('#fbe7c6', '#d9b88c', false),
    rbtn_down: roundButton('#e8d0a8', '#d9b88c', true),
    rbtn_pink: roundButton('#f8c4cc', '#d8949e', false),
    rbtn_pink_down: roundButton('#eab0ba', '#d8949e', true),
    joy_base: joyBase(),
    joy_knob: joyKnob(),
    shadow: shadowTex(),
    sparkle: sparkle(),
  };
  for (const [k, v] of Object.entries(ICONS)) {
    const w = Math.max(...v.rows.map((r) => r.length));
    const pc = new PixelCanvas(w, v.rows.length);
    stampAscii(pc, v.rows, 0, 0, v.pal);
    out['ic_' + k] = pc;
  }
  for (const id of Object.keys(FOODS) as FoodId[]) {
    out['food_' + id] = foodIcon(id);
    out['bowl_' + id] = bowl(id);
  }
  // kelebekler (açık/kapalı kanat), düşen yapraklar, baca dumanı
  const WINGS: [string, string][] = [['#f8f8ff', '#b8c8f0'], ['#f8c840', '#e08a28'], ['#f49ac0', '#c85a90']];
  WINGS.forEach(([w, d], i) => {
    [['ww.ww', 'wwbww', '.dbd.', '.d.d.'], ['..w..', '.wbw.', '..bd.', '..d..']].forEach((rows, f) => {
      const pc = new PixelCanvas(5, 4);
      stampAscii(pc, rows, 0, 0, { w, d, b: '#3a2a3a' });
      out[`kelebek${i}_${f}`] = pc;
    });
  });
  ['#7ab850', '#d8a83a', '#c8703a'].forEach((c, i) => {
    const pc = new PixelCanvas(3, 2);
    stampAscii(pc, ['.a', 'aa.'], 0, 0, { a: c });
    out['yaprak' + i] = pc;
  });
  const smoke = new PixelCanvas(7, 7);
  smoke.circle(3.5, 3.5, 3.2, '#e4e0e8');
  smoke.circle(2.8, 2.8, 1.6, '#f8f6fa');
  out.duman = smoke;
  // boş kap
  const empty = new PixelCanvas(14, 9);
  empty.ellipse(7, 3.5, 5, 2, '#c8c4d0');
  empty.rect(1, 4, 12, 3, '#e8e4ea');
  empty.hline(2, 11, 7, '#b8b4c0');
  empty.hline(1, 12, 5, '#5a8ac8');
  empty.outline(OUT);
  out.bowl_empty = empty;
  out.white = (() => { const p = new PixelCanvas(4, 4); p.rect(0, 0, 4, 4, '#ffffff'); return p; })();
  out.flea = (() => { const p = new PixelCanvas(2, 2); p.rect(0, 0, 2, 2, '#2e2230'); return p; })();
  return out;
}
