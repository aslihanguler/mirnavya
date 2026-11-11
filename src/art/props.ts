import { darken, lighten, Rng } from './color';
import { PixelCanvas } from './pixel';

const OUT = '#3a2a32';

function shadow(pc: PixelCanvas, cx: number, cy: number, rx: number, ry: number): void {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1 && pc.alpha(x, y) === 0) pc.px(x, y, '#2a3a20', 70);
    }
}

function tree(variant: number): PixelCanvas {
  const pc = new PixelCanvas(32, 42);
  const rng = new Rng(100 + variant);
  const leaf = variant === 1 ? '#6aac52' : variant === 2 ? '#78a84a' : '#5ea04a';
  const leafDark = darken(leaf, 0.22);
  const leafLight = lighten(leaf, 0.22);
  pc.circle(16, 13, 11.5, leaf);
  pc.circle(8, 19, 7.5, leaf);
  pc.circle(24, 19, 7.5, leaf);
  pc.circle(16, 22, 8.5, leaf);
  pc.recolor((x, y) => (y > 25 || (y > 22 && (x + y) % 2 === 0) ? leafDark : null));
  // gövde yaprakların arkasında kalır
  for (let y = 26; y < 39; y++)
    for (let x = 12; x < 20; x++) {
      if (pc.alpha(x, y) === 255) continue;
      const inTrunk = (x >= 13 && x <= 18) || y >= 37;
      if (inTrunk) pc.px(x, y, x === 13 ? '#6e4628' : '#8a5a34');
    }
  pc.circle(11, 9, 4, leafLight);
  pc.circle(21, 13, 2.5, leafLight);
  for (let i = 0; i < 26; i++) {
    const x = rng.int(3, 28), y = rng.int(3, 28);
    if (pc.alpha(x, y) === 255 && pc.alpha(x, y - 1) === 255) pc.px(x, y, rng.chance(0.5) ? leafDark : leafLight);
  }
  if (variant === 2) for (let i = 0; i < 7; i++) {
    const x = rng.int(5, 26), y = rng.int(6, 24);
    if (pc.alpha(x, y) === 255) pc.px(x, y, '#e84a4a');
  }
  pc.outline('#2c4a2a');
  shadow(pc, 16, 39, 11, 3);
  return pc;
}

function bush(): PixelCanvas {
  const pc = new PixelCanvas(20, 15);
  pc.ellipse(10, 9, 9, 5.5, '#5a9c48');
  pc.circle(6, 7, 4.5, '#5a9c48');
  pc.circle(13, 6, 5, '#5a9c48');
  pc.recolor((x, y) => (y > 10 ? '#4a8a3c' : null));
  pc.circle(11, 4, 2, '#78bc60');
  pc.circle(5, 6, 1.5, '#78bc60');
  pc.px(8, 8, '#f6a6c4'); pc.px(14, 9, '#f6a6c4'); pc.px(4, 10, '#ffffff');
  pc.outline('#2c4a2a');
  return pc;
}

interface HouseStyle { roof: string; wall: string; door?: string; chimney?: boolean; awning?: string; cross?: boolean }

function house(style: HouseStyle): PixelCanvas {
  const pc = new PixelCanvas(64, 66);
  const roofD = darken(style.roof, 0.25);
  const roofL = lighten(style.roof, 0.2);
  const wallD = darken(style.wall, 0.12);
  // duvar
  pc.rect(4, 30, 56, 32, style.wall);
  pc.rect(4, 30, 56, 3, wallD);
  pc.rect(4, 58, 56, 4, '#a89c90');
  pc.hline(4, 59, 58, '#8e8276');
  // baca
  if (style.chimney) {
    pc.rect(44, 2, 8, 14, '#b86a50');
    pc.rect(43, 1, 10, 3, '#8a4a3a');
    for (let y = 6; y < 16; y += 3) pc.hline(44, 51, y, '#9a5444');
  }
  // çatı
  for (let y = 8; y < 32; y++) {
    const inset = y < 14 ? 14 - y : 0;
    pc.hline(1 + inset, 62 - inset, y, style.roof);
  }
  for (let y = 11; y < 31; y += 4) for (let x = 1; x < 63; x++) if (pc.alpha(x, y) === 255) pc.px(x, y, roofD);
  for (let y = 12; y < 31; y += 4) for (let x = (y / 4) % 2 === 0 ? 4 : 8; x < 62; x += 8) pc.vline(x, y, y + 2, roofD);
  pc.hline(8, 55, 8, roofL);
  pc.hline(1, 62, 31, roofD);
  // veteriner tabelası: çatıda yeşil artı
  if (style.cross) {
    pc.circle(32, 20, 7.5, OUT);
    pc.circle(32, 20, 6.5, '#ffffff');
    pc.rect(31, 15, 3, 11, '#3aa060');
    pc.rect(27, 19, 11, 3, '#3aa060');
  }
  // pencereler
  for (const wx of [9, 43]) {
    pc.rect(wx, 37, 12, 11, '#f8f0e0');
    pc.rect(wx + 1, 38, 10, 9, '#8ccbe8');
    pc.px(wx + 2, 39, '#d8f2fc'); pc.px(wx + 3, 39, '#d8f2fc'); pc.px(wx + 2, 40, '#d8f2fc');
    pc.vline(wx + 6, 38, 46, '#f8f0e0');
    pc.hline(wx + 1, wx + 10, 42, '#f8f0e0');
    pc.rect(wx - 1, 48, 14, 3, '#8a5a34');
    for (let i = 0; i < 6; i++) pc.px(wx + i * 2, 47, i % 2 ? '#f05a6a' : '#f8d050');
  }
  // kapı
  const door = style.door ?? '#9a6234';
  pc.rect(25, 40, 14, 22, door);
  pc.rect(27, 42, 4, 8, darken(door, 0.15));
  pc.rect(33, 42, 4, 8, darken(door, 0.15));
  pc.rect(27, 52, 10, 8, darken(door, 0.15));
  pc.px(36, 51, '#f0c040');
  pc.rect(23, 38, 18, 2, darken(style.roof, 0.1));
  pc.rect(22, 62, 20, 2, '#b8aca0');
  if (style.awning) {
    for (let x = 6; x < 58; x++) {
      const c = Math.floor((x - 6) / 4) % 2 === 0 ? style.awning : '#f8f0e0';
      pc.vline(x, 32, 35, c);
      if ((x - 6) % 4 === 1 || (x - 6) % 4 === 2) pc.px(x, 36, c);
    }
  }
  pc.outline(OUT);
  return pc;
}

function fenceH(): PixelCanvas {
  const pc = new PixelCanvas(16, 12);
  for (const x of [1, 5, 9, 13]) {
    pc.rect(x, 2, 3, 9, '#f4ecdc');
    pc.px(x + 1, 1, '#f4ecdc');
    pc.vline(x + 2, 3, 10, '#d4c8b4');
  }
  pc.hline(0, 15, 4, '#e4d8c4');
  pc.hline(0, 15, 8, '#e4d8c4');
  pc.outline('#6a5a50');
  return pc;
}

function fenceV(): PixelCanvas {
  const pc = new PixelCanvas(7, 18);
  pc.rect(2, 1, 3, 16, '#f4ecdc');
  pc.vline(4, 1, 16, '#d4c8b4');
  for (const y of [1, 9]) pc.rect(1, y, 5, 3, '#ffffff');
  pc.outline('#6a5a50');
  return pc;
}

function bench(): PixelCanvas {
  const pc = new PixelCanvas(26, 16);
  pc.rect(2, 1, 22, 3, '#b07a48');
  pc.rect(2, 5, 22, 3, '#b07a48');
  pc.hline(2, 23, 3, '#8a5a34');
  pc.rect(1, 9, 24, 3, '#c48a54');
  pc.hline(1, 24, 11, '#8a5a34');
  for (const x of [3, 21]) {
    pc.rect(x, 1, 2, 14, '#4a4a56');
  }
  pc.outline(OUT);
  return pc;
}

function lamp(): PixelCanvas {
  const pc = new PixelCanvas(10, 32);
  pc.rect(4, 7, 2, 22, '#3e4a5a');
  pc.rect(3, 28, 4, 3, '#3e4a5a');
  pc.rect(2, 2, 6, 6, '#ffe8a0');
  pc.rect(1, 1, 8, 2, '#3e4a5a');
  pc.hline(2, 7, 7, '#3e4a5a');
  pc.px(3, 3, '#fff8e0');
  pc.outline(OUT);
  return pc;
}

function bin(): PixelCanvas {
  const pc = new PixelCanvas(13, 17);
  pc.rect(1, 4, 11, 12, '#5a8a5a');
  for (const x of [3, 6, 9]) pc.vline(x, 6, 14, '#4a7a4a');
  pc.rect(0, 2, 13, 3, '#4a7a4a');
  pc.rect(5, 1, 3, 1, '#4a7a4a');
  pc.outline(OUT);
  return pc;
}

function box(): PixelCanvas {
  const pc = new PixelCanvas(16, 14);
  pc.rect(1, 4, 14, 9, '#d0a060');
  pc.rect(1, 4, 14, 2, '#b8884a');
  pc.vline(8, 6, 12, '#e8d0a0');
  pc.rect(0, 1, 5, 3, '#e0b474');
  pc.rect(11, 1, 5, 3, '#e0b474');
  pc.outline(OUT);
  return pc;
}

function crate(): PixelCanvas {
  const pc = new PixelCanvas(16, 16);
  pc.rect(1, 1, 14, 14, '#b07a48');
  pc.rect(1, 1, 14, 2, '#c8925e');
  pc.rect(1, 13, 14, 2, '#8a5a34');
  pc.line(2, 13, 13, 3, '#8a5a34');
  pc.vline(1, 1, 14, '#8a5a34');
  pc.vline(14, 1, 14, '#8a5a34');
  pc.outline(OUT);
  return pc;
}

function barrel(): PixelCanvas {
  const pc = new PixelCanvas(13, 16);
  pc.ellipse(6.5, 8, 5.5, 7, '#a8703e');
  pc.hline(1, 11, 4, '#5a5a66');
  pc.hline(1, 11, 11, '#5a5a66');
  pc.vline(4, 2, 14, '#c48a54');
  pc.ellipse(6.5, 2.5, 4.5, 1.5, '#c48a54');
  pc.outline(OUT);
  return pc;
}

function fountain(): PixelCanvas {
  const pc = new PixelCanvas(52, 44);
  pc.ellipse(26, 30, 25, 13, '#c8c0b4');
  pc.ellipse(26, 29, 21, 10, '#a8a094');
  pc.ellipse(26, 29.5, 19, 8.5, '#68b0d6');
  for (const [x, y] of [[14, 28], [30, 33], [36, 26], [20, 33]]) pc.hline(x, x + 3, y, '#a4dcf2');
  pc.rect(22, 10, 8, 19, '#c8c0b4');
  pc.vline(22, 10, 28, '#a8a094');
  pc.ellipse(26, 10, 9, 3.5, '#b8b0a4');
  pc.ellipse(26, 9.5, 7, 2, '#68b0d6');
  for (const [x, y] of [[26, 2], [25, 3], [27, 3], [26, 4], [21, 6], [31, 6], [19, 9], [33, 9], [17, 13], [35, 13]]) pc.px(x, y, '#b8e6f6');
  pc.hline(5, 47, 37, '#b0a89c');
  pc.outline(OUT);
  shadow(pc, 26, 41, 24, 3);
  return pc;
}

function stall(awning: string, goods: 'fish' | 'fruit' | 'flower' | 'bread' | 'dumpling' | 'matruska' | 'samovar'): PixelCanvas {
  const pc = new PixelCanvas(42, 38);
  pc.rect(3, 10, 2, 26, '#8a5a34');
  pc.rect(37, 10, 2, 26, '#8a5a34');
  pc.rect(1, 22, 40, 13, '#b98552');
  pc.rect(1, 22, 40, 2, '#d09a64');
  for (let x = 4; x < 40; x += 6) pc.vline(x, 25, 34, '#9a6a3e');
  const rng = new Rng(goods.length * 13);
  for (let i = 0; i < 9; i++) {
    const x = 4 + i * 4, y = 19;
    if (goods === 'fish') {
      pc.rect(x, y, 4, 2, '#8aa8c0'); pc.px(x + 4, y, '#6a88a0'); pc.px(x + 4, y + 1, '#6a88a0'); pc.px(x, y, '#2e2230');
    } else if (goods === 'fruit') {
      const c = rng.pick(['#e84a4a', '#f0a030', '#8cc040', '#f8d040']);
      pc.circle(x + 1.5, y + 1.5, 1.7, c);
    } else if (goods === 'flower') {
      const c = rng.pick(['#f05a8a', '#f8d050', '#b47ae0', '#ffffff']);
      pc.vline(x + 1, y, y + 2, '#4f8a3e'); pc.px(x + 1, y - 1, c); pc.px(x, y, c); pc.px(x + 2, y, c);
    } else if (goods === 'dumpling') {
      // bambu buhar sepetleri, üstte mantılar
      if (i % 2 === 0) {
        pc.rect(x, y - 1, 7, 4, '#c8a060');
        pc.hline(x, x + 6, y, '#a8803a');
        pc.px(x + 2, y - 2, '#f8f0e0'); pc.px(x + 4, y - 2, '#f8f0e0');
      }
    } else if (goods === 'matruska') {
      const c = ['#d83a3a', '#3a6ab8', '#e8a030'][i % 3];
      pc.ellipse(x + 1.5, y + 1, 1.6, 2.2, c);
      pc.px(x + 1, y - 1, '#f6d8c0'); pc.px(x + 2, y - 1, '#f6d8c0');
    } else if (goods === 'samovar') {
      if (i % 3 === 0) {
        pc.rect(x + 1, y - 3, 4, 5, '#d8a040');
        pc.rect(x + 2, y - 4, 2, 1, '#a87020');
        pc.px(x + 5, y - 1, '#a87020');
        pc.px(x + 2, y - 2, '#f8e0a0');
      }
    } else {
      pc.ellipse(x + 2, y + 1.5, 2, 1.5, '#d8a050'); pc.px(x + 1, y + 1, '#f0c878');
    }
  }
  for (let x = 0; x < 42; x++) {
    const c = Math.floor(x / 5) % 2 === 0 ? awning : '#f8f0e0';
    pc.vline(x, 2, 10, c);
    if (x % 5 !== 0 && x % 5 !== 4) pc.px(x, 11, c);
  }
  pc.hline(0, 41, 2, darken(awning, 0.2));
  pc.outline(OUT);
  return pc;
}

function boat(): PixelCanvas {
  const pc = new PixelCanvas(50, 22);
  for (let y = 6; y < 18; y++) {
    const inset = Math.max(0, y - 12);
    pc.hline(2 + inset * 2, 47 - inset, y, y < 9 ? '#f4ecdc' : '#c8604a');
  }
  pc.rect(6, 7, 38, 4, '#b98552');
  for (const x of [14, 26, 38]) pc.vline(x, 7, 10, '#8a5a34');
  pc.hline(2, 47, 9, '#2e5a8a');
  pc.outline(OUT);
  for (let x = 6; x < 46; x += 3) pc.px(x, 19, '#d8f2fa');
  return pc;
}

function pond(): PixelCanvas {
  const pc = new PixelCanvas(112, 72);
  pc.ellipse(56, 36, 55, 34, '#7ab55a');
  pc.ellipse(56, 37, 51, 30, '#c8b890');
  pc.ellipse(56, 38, 48, 27, '#68b0d6');
  pc.ellipse(56, 40, 40, 20, '#5fa6cd');
  for (const [x, y] of [[30, 30], [60, 24], [76, 44], [44, 50], [70, 34]]) {
    pc.hline(x, x + 4, y, '#9fd8f0');
    pc.px(x + 2, y - 1, '#c4ecf8');
  }
  // nilüferler
  for (const [x, y, f] of [[26, 42, 1], [84, 30, 0], [64, 52, 1], [40, 22, 0]]) {
    pc.ellipse(x, y, 4, 2.5, '#5a9c48');
    pc.px(x + 2, y - 1, '#68b0d6');
    if (f) { pc.px(x - 1, y - 1, '#f6a6c4'); pc.px(x, y - 2, '#f6a6c4'); pc.px(x, y - 1, '#fff0a0'); }
  }
  for (const [x, y] of [[8, 30], [12, 22], [100, 40], [96, 50], [20, 58]]) {
    pc.vline(x, y, y + 5, '#4f8a3e'); pc.vline(x + 2, y + 1, y + 5, '#4f8a3e'); pc.rect(x, y - 2, 1, 2, '#8a5a34');
  }
  return pc;
}

function rock(): PixelCanvas {
  const pc = new PixelCanvas(14, 10);
  pc.ellipse(7, 6, 6, 4, '#9a968e');
  pc.ellipse(6, 4.5, 3, 2, '#b4b0a8');
  pc.outline(OUT);
  return pc;
}

function flowerpot(): PixelCanvas {
  const pc = new PixelCanvas(10, 13);
  pc.rect(2, 7, 6, 5, '#c8704a');
  pc.rect(1, 6, 8, 2, '#d8805a');
  pc.circle(5, 4, 3, '#5a9c48');
  pc.px(4, 2, '#f05a6a'); pc.px(6, 4, '#f8d050'); pc.px(3, 5, '#f05a6a');
  pc.outline(OUT);
  return pc;
}

function mailbox(): PixelCanvas {
  const pc = new PixelCanvas(10, 16);
  pc.rect(4, 7, 2, 8, '#6a4a3a');
  pc.rect(1, 1, 8, 6, '#d8504a');
  pc.rect(1, 1, 8, 1, '#e8706a');
  pc.rect(8, 2, 1, 3, '#f8d050');
  pc.outline(OUT);
  return pc;
}

function sign(text: 'fish' | 'cat' | 'vet'): PixelCanvas {
  const pc = new PixelCanvas(16, 16);
  pc.rect(7, 8, 2, 7, '#8a5a34');
  pc.rect(1, 1, 14, 8, '#e8d0a0');
  pc.hline(1, 14, 8, '#c8a878');
  if (text === 'vet') {
    pc.rect(7, 2, 2, 6, '#3aa060');
    pc.rect(5, 4, 6, 2, '#3aa060');
  } else if (text === 'fish') {
    pc.rect(4, 4, 6, 2, '#5a7a9a'); pc.px(10, 3, '#5a7a9a'); pc.px(10, 6, '#5a7a9a'); pc.px(11, 4, '#5a7a9a'); pc.px(11, 5, '#5a7a9a');
  } else {
    pc.rect(5, 4, 6, 3, '#6a4a3a'); pc.px(5, 3, '#6a4a3a'); pc.px(10, 3, '#6a4a3a');
  }
  pc.outline(OUT);
  return pc;
}

export const HOUSE_STYLES: Record<string, HouseStyle> = {
  home: { roof: '#d8604e', wall: '#f6e6c8', chimney: true, door: '#5a8ac8' },
  blue: { roof: '#5a86c8', wall: '#f4f0ea' },
  green: { roof: '#64a86a', wall: '#f6d4b8' },
  brown: { roof: '#a8744a', wall: '#f6e6c8', chimney: true },
  purple: { roof: '#9a6ab8', wall: '#e8f0e4' },
  teal: { roof: '#4aa0a0', wall: '#f8ecd8', awning: '#e8604a' },
  shop: { roof: '#c87848', wall: '#f8f0dc', awning: '#4a9ac8' },
  vet: { roof: '#4aa8a0', wall: '#f8f8f4', door: '#5ab878', cross: true },
};

export function renderProps(): Record<string, PixelCanvas> {
  const out: Record<string, PixelCanvas> = {
    tree0: tree(0),
    tree1: tree(1),
    tree2: tree(2),
    bush: bush(),
    fence_h: fenceH(),
    fence_v: fenceV(),
    bench: bench(),
    lamp: lamp(),
    bin: bin(),
    box: box(),
    crate: crate(),
    barrel: barrel(),
    fountain: fountain(),
    stall_fish: stall('#4a86c8', 'fish'),
    stall_fruit: stall('#e8604a', 'fruit'),
    stall_flower: stall('#c86aa8', 'flower'),
    stall_bread: stall('#e0a030', 'bread'),
    stall_dumpling: stall('#c83a2a', 'dumpling'),
    stall_matruska: stall('#3a6ab8', 'matruska'),
    stall_samovar: stall('#d8a040', 'samovar'),
    boat: boat(),
    pond: pond(),
    rock: rock(),
    flowerpot: flowerpot(),
    mailbox: mailbox(),
    sign_fish: sign('fish'),
    sign_cat: sign('cat'),
    sign_vet: sign('vet'),
  };
  for (const [k, s] of Object.entries(HOUSE_STYLES)) out['house_' + k] = house(s);
  return out;
}
