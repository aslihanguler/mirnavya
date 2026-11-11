import { darken, lighten, Rng } from './color';
import { PixelCanvas } from './pixel';

// Türk, Çin ve Rus mahallelerinin dekorları

const OUT = '#3a2a32';

function shadow(pc: PixelCanvas, cx: number, cy: number, rx: number, ry: number): void {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1 && pc.alpha(x, y) === 0) pc.px(x, y, '#2a3a20', 70);
    }
}

// ——— Türk Mahallesi ———

/** Cumbalı Osmanlı evi: taş zemin kat, ahşap üst kat ve çıkma pencere */
function ottomanHouse(upper: string): PixelCanvas {
  const pc = new PixelCanvas(64, 78);
  const wood = '#7a4a2a';
  const upperD = darken(upper, 0.12);
  // çatı: geniş saçaklı kiremit
  for (let y = 6; y < 20; y++) {
    const inset = Math.max(0, 12 - y);
    pc.hline(inset, 63 - inset, y, '#c8503a');
  }
  for (let y = 9; y < 20; y += 3) pc.hline(1, 62, y, '#a03a2c');
  pc.hline(4, 59, 6, '#e07058');
  pc.hline(0, 63, 19, '#7a2a20');
  // üst kat (ahşap, pastel)
  pc.rect(3, 20, 58, 24, upper);
  for (let x = 6; x < 60; x += 6) pc.vline(x, 21, 43, upperD);
  pc.hline(3, 60, 20, wood);
  pc.hline(3, 60, 43, wood);
  // cumba: dışa taşan çıkma
  pc.rect(17, 21, 30, 25, lighten(upper, 0.08));
  pc.rect(17, 21, 30, 1, wood);
  pc.rect(17, 45, 30, 2, wood);
  pc.vline(17, 21, 46, wood);
  pc.vline(46, 21, 46, wood);
  for (const wx of [20, 29, 38]) {
    pc.rect(wx, 25, 7, 13, '#f8f0e0');
    pc.rect(wx + 1, 26, 5, 11, '#7ab8d8');
    pc.vline(wx + 3, 26, 36, '#f8f0e0');
    pc.hline(wx + 1, wx + 5, 31, '#f8f0e0');
  }
  // cumba altındaki ahşap payandalar
  for (const bx of [18, 45]) pc.line(bx, 47, bx + (bx < 30 ? 3 : -3), 50, wood);
  // zemin kat: taş
  pc.rect(6, 47, 52, 29, '#e8dcc8');
  for (let y = 51; y < 76; y += 5) {
    pc.hline(6, 57, y, '#cfc2ac');
    for (let x = 6 + ((y / 5) % 2 === 0 ? 4 : 0); x < 58; x += 9) pc.vline(x, y - 4, y - 1, '#cfc2ac');
  }
  // kemerli kapı
  pc.rect(27, 58, 10, 18, '#8a5a34');
  pc.rect(28, 56, 8, 2, '#8a5a34');
  pc.px(29, 55, '#8a5a34');
  pc.px(34, 55, '#8a5a34');
  pc.vline(32, 58, 75, '#6e4628');
  pc.px(30, 67, '#e8c040');
  pc.px(34, 67, '#e8c040');
  // demir parmaklıklı küçük pencereler
  for (const wx of [11, 45]) {
    pc.rect(wx, 55, 8, 9, '#4a5a6a');
    for (let x = wx + 1; x < wx + 8; x += 2) pc.vline(x, 55, 63, '#2e2230');
  }
  pc.rect(24, 76, 16, 2, '#b8aca0');
  pc.outline(OUT);
  return pc;
}

/** Osmanlı çeşmesi: mermer, çini panolu kemer */
function cesme(): PixelCanvas {
  const pc = new PixelCanvas(36, 38);
  pc.rect(2, 4, 32, 32, '#ece6dc');
  pc.rect(0, 2, 36, 4, '#d8d0c4');
  pc.rect(4, 0, 28, 3, '#ece6dc');
  // kemer ve çini
  pc.rect(9, 10, 18, 16, '#4a7ab8');
  pc.ellipse(18, 10, 9, 5, '#4a7ab8');
  for (let y = 9; y < 26; y += 4) for (let x = 11; x < 26; x += 4) pc.px(x, y, '#e8f0f8');
  pc.rect(16, 14, 4, 2, '#c8a040');
  pc.px(18, 16, '#c8a040');
  pc.px(18, 18, '#7ac0f0');
  pc.px(18, 20, '#7ac0f0');
  // yalak
  pc.rect(6, 26, 24, 6, '#d8d0c4');
  pc.rect(8, 27, 20, 2, '#68b0d6');
  pc.rect(2, 32, 32, 4, '#cfc6b8');
  pc.outline(OUT);
  shadow(pc, 18, 37, 16, 1.5);
  return pc;
}

/** Çay bahçesi masası: iki tabure ve ince belli bardaklar */
function cayMasasi(): PixelCanvas {
  const pc = new PixelCanvas(28, 18);
  for (const sx of [1, 21]) {
    pc.rect(sx, 10, 6, 3, '#c87848');
    pc.vline(sx + 1, 13, 16, '#6a4a3a');
    pc.vline(sx + 4, 13, 16, '#6a4a3a');
  }
  pc.ellipse(14, 7, 8, 3, '#e8e0d0');
  pc.vline(14, 9, 16, '#6a4a3a');
  pc.rect(11, 16, 7, 1, '#6a4a3a');
  for (const gx of [10, 17]) {
    pc.px(gx, 7, '#ffffff');
    pc.px(gx + 1, 7, '#ffffff');
    pc.px(gx, 5, '#c84a2a');
    pc.px(gx + 1, 5, '#c84a2a');
    pc.px(gx, 6, '#e06838');
    pc.px(gx + 1, 6, '#e06838');
    pc.px(gx, 4, '#f0e8e0');
    pc.px(gx + 1, 4, '#f0e8e0');
  }
  pc.outline(OUT);
  return pc;
}

/** Simitçi arabası */
function simitci(): PixelCanvas {
  const pc = new PixelCanvas(30, 28);
  pc.rect(2, 12, 26, 9, '#d84a3a');
  pc.hline(2, 27, 12, '#e8705a');
  pc.rect(4, 2, 22, 11, '#d8eef4');
  pc.rect(4, 2, 22, 1, '#e8e4dc');
  for (const [x, y] of [[8, 6], [14, 5], [20, 6], [11, 9], [17, 9]]) {
    pc.circle(x, y, 2.5, '#c88a40');
    pc.px(x, y, '#d8eef4');
    pc.px(x - 1, y - 1, '#e8b060');
  }
  pc.circle(7, 23, 3.5, '#3e3a44');
  pc.circle(23, 23, 3.5, '#3e3a44');
  pc.circle(7, 23, 1.5, '#a8a4b0');
  pc.circle(23, 23, 1.5, '#a8a4b0');
  pc.line(27, 14, 29, 9, '#6a4a3a');
  pc.outline(OUT);
  return pc;
}

/** İpte asılı kilimler */
function kilimIp(): PixelCanvas {
  const pc = new PixelCanvas(52, 32);
  pc.rect(1, 2, 2, 29, '#8a5a34');
  pc.rect(49, 2, 2, 29, '#8a5a34');
  pc.hline(2, 49, 3, '#d8c8a8');
  const rugs: [number, string, string][] = [[6, '#b83a2a', '#e8c040'], [20, '#2a4a8a', '#e8e0d0'], [34, '#8a2a4a', '#5ab878']];
  for (const [x, c1, c2] of rugs) {
    pc.rect(x, 4, 12, 20, c1);
    pc.rect(x + 1, 5, 10, 18, c1);
    for (let y = 7; y < 22; y += 5) {
      pc.px(x + 6, y - 1, c2);
      pc.hline(x + 5, x + 7, y, c2);
      pc.px(x + 6, y + 1, c2);
    }
    pc.vline(x + 1, 5, 22, c2);
    pc.vline(x + 10, 5, 22, c2);
    for (let i = 0; i < 12; i += 2) pc.px(x + i, 24, '#e8e0d0');
  }
  pc.outline(OUT);
  return pc;
}

// ——— Çin Mahallesi ———

/** Kıvrık saçaklı çatı, kırmızı duvar, fenerli ev */
function pagodaHouse(roof: string): PixelCanvas {
  const pc = new PixelCanvas(68, 68);
  const roofD = darken(roof, 0.25), roofL = lighten(roof, 0.2);
  // duvar
  pc.rect(8, 30, 52, 34, '#c83a2a');
  for (let x = 8; x < 60; x += 13) pc.vline(x, 30, 63, '#8a2418');
  pc.rect(6, 62, 56, 4, '#a89c90');
  // kafes pencereler (altın çerçeve)
  for (const wx of [12, 44]) {
    pc.rect(wx, 37, 12, 12, '#e8b040');
    pc.rect(wx + 1, 38, 10, 10, '#f8e8c8');
    for (let i = 0; i < 10; i += 3) {
      pc.vline(wx + 1 + i, 38, 47, '#a86a20');
      pc.hline(wx + 1, wx + 10, 38 + i, '#a86a20');
    }
  }
  // kapı
  pc.rect(27, 42, 14, 22, '#5a1a14');
  pc.vline(34, 42, 63, '#3a100c');
  for (const [x, y] of [[30, 47], [37, 47], [30, 53], [37, 53], [30, 59], [37, 59]]) pc.px(x, y, '#e8b040');
  // kıvrık çatı: alt saçak uçları yukarı kalkık
  for (let y = 10; y < 30; y++) {
    const inset = y < 16 ? 16 - y : 0;
    pc.hline(4 + inset, 63 - inset, y, roof);
  }
  pc.rect(0, 26, 68, 4, roof);
  for (const ex of [0, 1, 66, 67]) pc.vline(ex, 22, 26, roof);
  pc.px(0, 21, roof);
  pc.px(67, 21, roof);
  for (let y = 13; y < 29; y += 3) for (let x = 2; x < 66; x++) if (pc.alpha(x, y) === 255) pc.px(x, y, roofD);
  pc.hline(12, 55, 10, roofL);
  pc.rect(10, 7, 48, 3, roofD);
  pc.rect(6, 5, 4, 3, roofD);
  pc.rect(58, 5, 4, 3, roofD);
  pc.hline(0, 67, 29, '#5a1a14');
  // saçaktan sarkan fenerler
  for (const lx of [8, 59]) {
    pc.vline(lx, 30, 32, '#3a2a32');
    pc.ellipse(lx + 0.5, 35.5, 3, 3.5, '#e83a2a');
    pc.hline(lx - 2, lx + 3, 32, '#e8b040');
    pc.hline(lx - 2, lx + 3, 39, '#e8b040');
    pc.px(lx, 40, '#e8b040');
    pc.px(lx - 1, 34, '#ff8a6a');
  }
  pc.outline(OUT);
  return pc;
}

/** Mahalle kapısı (paifang): iki direk, yeşil çatı, altın pano */
function paifang(): PixelCanvas {
  const pc = new PixelCanvas(104, 72);
  for (const px of [6, 90]) {
    pc.rect(px, 18, 8, 52, '#c83a2a');
    pc.vline(px, 18, 69, '#8a2418');
    pc.rect(px - 2, 66, 12, 5, '#a89c90');
  }
  pc.rect(4, 20, 96, 6, '#c83a2a');
  pc.hline(4, 99, 25, '#8a2418');
  pc.rect(10, 30, 84, 4, '#c83a2a');
  // altın pano ve pati amblemi
  pc.rect(36, 19, 32, 13, '#e8b040');
  pc.rect(38, 21, 28, 9, '#c83a2a');
  pc.ellipse(52, 26.5, 3, 2.5, '#f8d070');
  for (const [x, y] of [[48, 23], [51, 22], [54, 22], [57, 23]]) pc.px(x, y, '#f8d070');
  // çatı
  for (let y = 4; y < 18; y++) {
    const inset = y < 9 ? 9 - y : 0;
    pc.hline(inset, 103 - inset, y, '#2e8a6a');
  }
  for (let y = 7; y < 18; y += 3) pc.hline(1, 102, y, '#1e6a4e');
  pc.rect(0, 14, 3, 4, '#2e8a6a');
  pc.rect(101, 14, 3, 4, '#2e8a6a');
  pc.px(0, 12, '#2e8a6a');
  pc.px(103, 12, '#2e8a6a');
  pc.hline(10, 93, 4, '#4ab08a');
  pc.hline(0, 103, 18, '#1e4a3a');
  pc.outline(OUT);
  return pc;
}

/** Fener direği */
function fenerDirek(): PixelCanvas {
  const pc = new PixelCanvas(16, 40);
  pc.rect(7, 4, 2, 35, '#5a3a24');
  pc.rect(4, 4, 10, 2, '#5a3a24');
  for (const [lx, ly] of [[4, 7], [12, 7]]) {
    pc.vline(lx, ly, ly + 1, '#3a2a32');
    pc.ellipse(lx + 0.5, ly + 5.5, 3, 3.5, '#e83a2a');
    pc.hline(lx - 2, lx + 3, ly + 2, '#e8b040');
    pc.hline(lx - 2, lx + 3, ly + 9, '#e8b040');
    pc.px(lx, ly + 10, '#e8b040');
    pc.px(lx - 1, ly + 4, '#ff8a6a');
  }
  pc.rect(5, 37, 6, 2, '#5a3a24');
  pc.outline(OUT);
  return pc;
}

function bambu(): PixelCanvas {
  const pc = new PixelCanvas(24, 38);
  const rng = new Rng(77);
  for (const [x, top] of [[5, 4], [10, 1], [15, 6], [19, 3]]) {
    pc.rect(x, top, 2, 36 - top, '#6ab84a');
    pc.vline(x, top, 35, '#4a9a3a');
    for (let y = top + 5; y < 35; y += 6) pc.hline(x, x + 1, y, '#3a7a2a');
  }
  for (let i = 0; i < 16; i++) {
    const x = rng.int(1, 21), y = rng.int(0, 24);
    pc.px(x, y, '#5aa83a');
    pc.px(x + 1, y + 1, '#5aa83a');
    pc.px(x + 2, y + 1, '#7ac85a');
  }
  pc.outline('#2c4a2a');
  shadow(pc, 12, 36, 9, 2);
  return pc;
}

// ——— Rus Mahallesi ———

/** Kütük ev (izba): yatay kütükler, oymalı pencere çerçeveleri */
function izba(roof: string, frame: string): PixelCanvas {
  const pc = new PixelCanvas(62, 64);
  // kütük duvar
  for (let y = 30; y < 62; y++) pc.hline(4, 57, y, (Math.floor((y - 30) / 3) % 2 === 0) ? '#9a6438' : '#86542e');
  for (let y = 31; y < 62; y += 3) {
    pc.px(2, y, '#a87444'); pc.px(3, y, '#a87444');
    pc.px(58, y, '#a87444'); pc.px(59, y, '#a87444');
    pc.px(2, y + 1, '#7a4a28'); pc.px(59, y + 1, '#7a4a28');
  }
  // üçgen alınlıklı dik çatı
  for (let y = 4; y < 31; y++) {
    const half = Math.round((y - 4) * 1.15);
    pc.hline(31 - half, 30 + half, y, roof);
  }
  for (let y = 8; y < 31; y += 4) for (let x = 0; x < 62; x++) if (pc.alpha(x, y) === 255 && y < 31) pc.px(x, y, darken(roof, 0.2));
  // alınlık penceresi
  pc.circle(31, 20, 3.5, frame);
  pc.circle(31, 20, 2.5, '#7ab8d8');
  // oymalı çerçeveli pencereler (nalichniki)
  for (const wx of [10, 40]) {
    pc.rect(wx - 2, 36, 15, 16, frame);
    pc.rect(wx, 38, 11, 11, '#7ab8d8');
    pc.vline(wx + 5, 38, 48, '#f4f4f4');
    pc.hline(wx, wx + 10, 43, '#f4f4f4');
    pc.px(wx + 1, 39, '#d8f2fc');
    // oymalı tepelik
    pc.rect(wx - 3, 33, 17, 3, '#f4f4f4');
    pc.px(wx + 5, 31, '#f4f4f4');
    pc.rect(wx + 4, 32, 3, 1, '#f4f4f4');
    for (let i = 0; i < 17; i += 2) pc.px(wx - 3 + i, 36, '#f4f4f4');
    // kepenkler
    pc.rect(wx - 5, 37, 3, 13, frame);
    pc.rect(wx + 13, 37, 3, 13, frame);
  }
  // kapı
  pc.rect(26, 44, 10, 18, '#6e4628');
  pc.rect(24, 42, 14, 2, '#f4f4f4');
  pc.px(34, 53, '#e8c040');
  // baca
  pc.rect(44, 6, 6, 10, '#b86a50');
  pc.rect(43, 5, 8, 2, '#8a4a3a');
  pc.outline(OUT);
  return pc;
}

/** Huş ağacı: beyaz gövde, kara lekeler */
function birch(): PixelCanvas {
  const pc = new PixelCanvas(28, 48);
  const rng = new Rng(31);
  pc.circle(14, 12, 9.5, '#8ac858');
  pc.circle(8, 18, 6.5, '#8ac858');
  pc.circle(20, 17, 6.5, '#8ac858');
  pc.circle(14, 21, 7, '#8ac858');
  pc.recolor((x, y) => (y > 21 || (y > 18 && (x + y) % 2 === 0) ? '#6aa848' : null));
  pc.circle(11, 8, 3, '#a8e070');
  for (let i = 0; i < 14; i++) {
    const x = rng.int(4, 24), y = rng.int(3, 25);
    if (pc.alpha(x, y) === 255) pc.px(x, y, rng.chance(0.3) ? '#e8d050' : '#a8e070');
  }
  for (let y = 22; y < 46; y++) for (let x = 12; x < 16; x++) if (pc.alpha(x, y) === 0) pc.px(x, y, x === 15 ? '#d8d4cc' : '#f4f2ec');
  for (const [x, y] of [[12, 27], [14, 31], [13, 36], [15, 40], [12, 43]]) {
    pc.px(x, y, '#2e2a30');
    pc.px(x + 1, y, '#2e2a30');
  }
  pc.outline('#2c4a2a');
  shadow(pc, 14, 46, 8, 2);
  return pc;
}

/** Ahşap kuyu */
function kuyu(): PixelCanvas {
  const pc = new PixelCanvas(26, 32);
  pc.rect(3, 18, 20, 12, '#9a968e');
  for (let y = 20; y < 30; y += 3) pc.hline(3, 22, y, '#7a766e');
  pc.ellipse(13, 18, 10, 2.5, '#6a6660');
  pc.ellipse(13, 18, 8, 1.5, '#3a5a7a');
  pc.rect(3, 4, 2, 15, '#7a4a28');
  pc.rect(21, 4, 2, 15, '#7a4a28');
  for (let y = 0; y < 6; y++) pc.hline(6 - y, 19 + y, y + 1, '#8a5a34');
  pc.hline(1, 24, 6, '#6e4628');
  pc.hline(5, 21, 10, '#c8a878');
  pc.vline(13, 10, 15, '#c8a878');
  pc.rect(11, 15, 5, 3, '#8a5a34');
  pc.outline(OUT);
  return pc;
}

export function renderQuarterProps(): Record<string, PixelCanvas> {
  return {
    house_ott_pink: ottomanHouse('#e8b0a8'),
    house_ott_yellow: ottomanHouse('#f0d890'),
    house_ott_blue: ottomanHouse('#a8c8e0'),
    cesme: cesme(),
    cay_masasi: cayMasasi(),
    simitci: simitci(),
    kilim_ip: kilimIp(),
    house_pagoda_green: pagodaHouse('#2e8a6a'),
    house_pagoda_blue: pagodaHouse('#2a5a9a'),
    paifang: paifang(),
    fener_direk: fenerDirek(),
    bambu: bambu(),
    house_izba_blue: izba('#5a6a7a', '#3a6ab8'),
    house_izba_green: izba('#4a7a5a', '#c84a3a'),
    birch: birch(),
    kuyu: kuyu(),
  };
}
