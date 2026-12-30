import { fillTri, groundShadow, INK, INK_SOFT, leaves, paw, R, type Ramp, softOutline, stoneColor, type StoneStyle, tone } from './brush';
import { hash2, valueNoise } from './color';
import { arcDoor, beam, chimney, doorstep, ears, eyeWindow, flowerBox, ivyOn, layer, nose, plankWall, roofBody, roofColor, type Roof, windowAt } from './houseKit';
import { PixelCanvas } from './pixel';

// Türk, Çin ve Rus mahallelerinin evleri ve dekorları

const PINK = '#f4b0a8';

// ——— Türk Mahallesi ———

/** Cumbalı konak: taş zemin kat, kafesli pencereleriyle dışa taşan ahşap üst kat */
function ottomanHouse(up: Ramp, shutter: Ramp, seed: number): PixelCanvas {
  const pc = new PixelCanvas(82, 104), cx = 41, base = 99;
  const stone: StoneStyle = { cw: 8, ch: 5, seed: 70 + seed, ramp: ['#a98468', '#c8a684', '#e0c8a4', '#f0dfc0', '#fbf0d8'], joint: '#b2937a', loose: 0.3 };
  // zemin kat
  for (let y = 62; y < base; y++) for (let x = 9; x < 73; x++) pc.px(x, y, y < 66 ? '#8f6b74' : stoneColor(x, y, x > 69 ? { ...stone, base: 1 } : stone));
  // üst kat: dikey tahtalar
  for (let y = 26; y < 62; y++) for (let x = 5; x < 77; x++) {
    const p = Math.floor(x / 5), l = x % 5;
    pc.px(x, y, y < 31 ? up[0] : tone(up, (l === 4 ? 0 : hash2(p, seed, 71) > 0.7 ? 1 : 2) + (l === 0 ? 1 : 0) - (x > 72 ? 1 : 0)));
  }
  for (const x of [5, 74]) beam(pc, x, 28, 3, 34);
  beam(pc, 4, 59, 74, 4);
  // cumba
  pc.rect(20, 34, 42, 31, up[2]); for (let x = 20; x < 62; x += 5) pc.vline(x, 34, 64, up[1]); pc.vline(20, 34, 64, up[3]); pc.vline(61, 34, 64, up[0]);
  beam(pc, 18, 33, 46, 3); beam(pc, 18, 62, 46, 4);
  for (const x of [22, 35, 48]) {
    windowAt(pc, x, 39, 11, 18, { curtain: x !== 35, frame: '#fff3dc', cat: x === 35 ? (seed === 1 ? '#5a4050' : seed === 2 ? '#d9803e' : '#8a8a9c') : undefined });
    // kafes: camın alt yarısında çapraz çıta
    for (let y = 50; y < 56; y++) for (let i = 1; i < 10; i++) if (x !== 35 && ((i + y) % 3 === 0 || (i - y + 60) % 3 === 0)) pc.px(x + i, y, R.wood[3]);
  }
  // eliböğründeler
  for (const [x, s] of [[21, 1], [40, 1], [58, -1]]) for (let i = 0; i < 6; i++) { pc.px(x + (s > 0 ? i * 0.5 : -i * 0.5), 66 + i, R.wood[2]); pc.px(x + 1 + (s > 0 ? i * 0.5 : -i * 0.5), 66 + i, R.wood[1]); }
  for (const x of [8, 66]) { pc.rect(x, 39, 8, 14, R.wood[1]); pc.rect(x + 1, 40, 6, 12, shutter[2]); pc.vline(x + 1, 40, 51, shutter[3] ?? shutter[2]); for (let y = 42; y < 52; y += 2) pc.hline(x + 2, x + 6, y, shutter[1]); pc.vline(x + 4, 40, 51, shutter[0]); }
  // geniş saçaklı alaturka kiremit
  const roof: Roof = { ramp: R.tile, cx, half: 42, cover: 'tube' };
  layer(pc, INK, '#5c2f3a', (l) => {
    ears(l, cx, 2, 21, 24, 8, (x, y) => roofColor(x, y, roof));
    roofBody(l, roof, 15, 27, (y) => 22 + 18 * ((y - 15) / 12), 1);
  });
  for (let x = 3; x < 79; x += 4) { pc.px(x, 29, R.wood[3]); pc.px(x + 1, 29, R.wood[2]); }
  // kemerli kapı, kedi tokmaklar, demir parmaklıklı pencereler
  arcDoor(pc, cx, base - 1, { ramp: shutter, sign: 'round', w: 18, h: 25 });
  pc.vline(cx, base - 24, base - 13, shutter[0]);
  for (const x of [14, 57]) {
    windowAt(pc, x, 74, 11, 13, { curtain: false, bars: false, border: R.stone[1] });
    for (let i = 2; i < 10; i += 3) pc.vline(x + i, 74, 86, '#3f3a52'); pc.hline(x, x + 10, 80, '#3f3a52');
    flowerBox(pc, x - 1, 88, 13, seed * 5 + x);
  }
  if (seed === 1) ivyOn(pc, [[75, 95, 4, 5], [77, 86, 4, 5], [75, 77, 4, 5], [78, 68, 4, 5], [76, 59, 4, 4], [72, 54, 5, 3]], 41, '#f58fb0');
  if (seed === 3) ivyOn(pc, [[6, 94, 4, 5], [5, 84, 4, 5], [7, 75, 4, 5], [5, 66, 4, 4]], 43, '#c79af0');
  softOutline(pc);
  return pc;
}

/** Mahalle çeşmesi: çini panolu mermer, pirinç kedi başı musluk, su içen serçe */
function cesme(): PixelCanvas {
  const pc = new PixelCanvas(52, 58);
  const m: Ramp = ['#a09aa4', '#c4bfc2', '#ded9d4', '#f0ece2', '#fffdf4'];
  for (let y = 10; y < 54; y++) for (let x = 5; x < 47; x++) pc.px(x, y, tone(m, (x > 43 ? 1 : 3) - (valueNoise(x * 0.12, y * 0.3, 75) > 0.72 ? 1 : 0) - (y % 11 === 0 ? 1 : 0)));
  // saçak ve kulaklar
  for (const s of [-1, 1]) { fillTri(pc, [26 + s * 20, 0], [26 + s * 22, 9], [26 + s * 9, 6], m[2]); fillTri(pc, [26 + s * 19, 3], [26 + s * 20, 8], [26 + s * 13, 6], PINK); }
  pc.rect(2, 6, 48, 4, m[3]); pc.hline(2, 49, 6, m[4]); pc.hline(2, 49, 9, m[1]); pc.rect(4, 10, 44, 2, m[1]);
  // kemer içi çini
  for (let y = 13; y < 40; y++) for (let x = 11; x < 41; x++) {
    const d = Math.hypot((x + 0.5 - 26) / 15, Math.min(0, y - 26) / 13);
    if (d > 1) continue;
    if (d > 0.86 || x < 13 || x > 38) { pc.px(x, y, (x + y) % 6 < 3 ? '#c9943e' : '#eab648'); continue; }
    const u = ((x - 26) % 8 + 12) % 8 - 4, v = ((y - 22) % 8 + 12) % 8 - 4, a = Math.abs(u) + Math.abs(v);
    pc.px(x, y, a < 1.5 ? '#e4634a' : a < 3 ? '#fbf6ea' : a < 4 ? '#3f9aa0' : a < 5 ? '#2f62a0' : '#fbf6ea');
  }
  // musluk
  pc.ellipse(26, 30, 4.6, 3.8, '#c98a34'); pc.ellipse(25.4, 29.4, 3.6, 2.8, '#ffd25e'); fillTri(pc, [21.6, 24], [21.6, 29], [25, 27], '#ffd25e'); fillTri(pc, [30.4, 24], [30.4, 29], [27, 27], '#c98a34'); pc.px(24, 29, INK); pc.px(28, 29, INK); pc.px(26, 31, INK);
  for (let y = 33; y < 43; y++) { pc.px(26, y, y % 3 ? '#e4fbff' : '#8ed3df'); pc.px(25, y, '#8ed3df'); }
  // yalak
  pc.rect(6, 41, 40, 9, m[3]); pc.hline(6, 45, 41, m[4]); pc.rect(9, 42, 34, 3, '#5aa7cc'); pc.hline(20, 32, 43, '#c9eef5'); pc.hline(9, 42, 42, '#3f7f9c'); pc.hline(6, 45, 49, m[1]); pc.rect(3, 50, 46, 5, m[2]); pc.hline(3, 48, 50, m[4]); pc.hline(3, 48, 54, m[0]);
  paw(pc, 14, 46, m[0]); paw(pc, 36, 46, m[0]);
  // serçe ve bakır tas
  pc.ellipse(41, 39.5, 2.8, 2, '#a5764e'); pc.px(43, 38, '#a5764e'); pc.px(44, 38, '#eab648'); pc.px(43, 37, '#6e4438'); pc.px(38, 40, '#6e4438'); pc.hline(40, 42, 41, '#f3e6cc');
  pc.rect(9, 38, 6, 3, '#c87558'); pc.hline(9, 14, 38, '#f0a884');
  for (const [x, y] of [[4, 52], [5, 53], [46, 52], [45, 53], [30, 53]]) pc.px(x, y, R.ivy[2]);
  softOutline(pc);
  groundShadow(pc, 26, 55, 24, 2.4);
  return pc;
}

/** Çay bahçesi: sini, ince belli bardaklar, minderli tabureler */
function cayMasasi(): PixelCanvas {
  const pc = new PixelCanvas(48, 32);
  for (const x of [2, 34]) {
    pc.rect(x, 17, 12, 4, '#c8453f'); pc.hline(x, x + 11, 17, '#f59a78'); for (let i = 1; i < 12; i += 3) pc.px(x + i, 19, '#ffd25e'); pc.hline(x, x + 11, 20, '#8a2f3c');
    pc.line(x + 2, 21, x + 9, 29, R.wood[2]); pc.line(x + 9, 21, x + 2, 29, R.wood[3]);
  }
  pc.line(18, 14, 29, 30, R.wood[2]); pc.line(29, 14, 18, 30, R.wood[3]);
  pc.ellipse(24, 12, 13, 4.6, '#8a5a2c'); pc.ellipse(24, 11, 13, 4.4, '#e0a03e'); pc.ellipse(24, 11, 11, 3.2, '#ffd884'); pc.ellipse(24, 11, 6, 1.6, '#eab648');
  for (const [x, y] of [[16, 11], [31, 11]]) { pc.ellipse(x + 1, y + 0.6, 3.4, 1.4, '#fbf6ea'); pc.rect(x, y - 5, 3, 5, '#c8453f'); pc.px(x + 1, y - 3, '#8a2f3c'); pc.hline(x, x + 2, y - 5, '#f4e4dc'); pc.px(x, y - 4, '#f59a78'); }
  // çaydanlık
  pc.ellipse(24, 7.4, 3.6, 2.8, '#4470a0'); pc.ellipse(23.4, 6.8, 2.6, 1.8, '#7fb0d0'); pc.px(28, 6, '#4470a0'); pc.px(29, 5, '#4470a0'); pc.hline(22, 25, 4, '#2f4a72'); pc.px(23, 3, '#ffd25e'); pc.vline(20, 6, 8, '#2f4a72');
  for (const [x, y] of [[24, 1], [25, 0], [17, 4], [32, 4]]) pc.px(x, y, '#f4eef0', 190);
  softOutline(pc);
  return pc;
}

/** Simitçi arabası */
function simitci(): PixelCanvas {
  const pc = new PixelCanvas(50, 52);
  for (const x of [6, 40]) beam(pc, x, 8, 2, 34);
  // vitrin
  pc.rect(6, 15, 36, 15, '#f3e6cc'); pc.rect(7, 16, 34, 13, '#b9d9dc'); pc.line(9, 27, 17, 17, '#dff1f0'); pc.line(29, 27, 37, 17, '#dff1f0');
  for (const [x, y] of [[12, 25], [19, 25], [26, 25], [33, 25], [15, 20], [23, 20], [31, 20]]) { pc.circle(x, y, 3.2, '#b86f2e'); pc.circle(x - 0.3, y - 0.4, 2.5, '#e2a04a'); pc.circle(x, y, 1.1, '#b9d9dc'); pc.px(x - 2, y - 1, '#fff0c0'); pc.px(x + 1, y - 2, '#fff0c0'); pc.px(x + 1, y + 2, '#fff0c0'); }
  pc.hline(7, 40, 22, '#f3e6cc');
  // gövde
  pc.rect(3, 30, 42, 11, '#c8453f'); pc.hline(3, 44, 30, '#f59a78'); pc.hline(3, 44, 40, '#8a2f3c'); pc.rect(14, 32, 18, 7, '#fbf0d8'); pc.circle(19, 35, 2.4, '#e2a04a'); pc.px(19, 35, '#fbf0d8'); paw(pc, 26, 35, '#8a4a42');
  pc.line(45, 32, 49, 27, R.wood[2]); pc.line(45, 33, 49, 28, R.wood[1]);
  // tekerlekler
  for (const x of [12, 36]) { pc.circle(x, 45, 5.6, R.wood[0]); pc.circle(x, 45, 4.4, '#e0a03e'); pc.circle(x, 45, 3.4, '#f3e6cc'); for (const [a, b] of [[0, 3], [3, 0], [2, 2], [-2, 2]]) { pc.line(x - a, 45 - b, x + a, 45 + b, '#c98a34'); } pc.circle(x, 45, 1.2, R.wood[1]); }
  // kulaklı tente
  for (const s of [-1, 1]) { fillTri(pc, [24 + s * 18, 0], [24 + s * 20, 7], [24 + s * 9, 5], '#c8453f'); fillTri(pc, [24 + s * 17, 2], [24 + s * 18.4, 6.4], [24 + s * 12.6, 5], PINK); }
  for (let x = 2; x < 46; x++) { const k = Math.floor((x - 2) / 5) % 2, l = (x - 2) % 5, d = l === 0 || l === 4 ? 0 : 2; for (let j = 0; j < 8 + d; j++) pc.px(x, 5 + j, k ? (j === 0 ? '#ffffff' : j > 6 ? '#d8c4a4' : '#fbf0d8') : j === 0 ? '#f59a78' : j > 6 ? '#8a2f3c' : '#c8453f'); }
  softOutline(pc);
  return pc;
}

/** İpte havalanan kilimler */
function kilimIp(): PixelCanvas {
  const pc = new PixelCanvas(72, 46);
  for (const x of [2, 67]) { beam(pc, x, 3, 3, 42); pc.rect(x - 1, 5, 5, 2, R.wood[1]); }
  const rope = (x: number) => 7 + Math.round(3 * (1 - ((x - 36) / 32) ** 2));
  for (let x = 5; x < 67; x++) pc.px(x, rope(x), '#efe6d8');
  const rugs: [number, string, string, string, string][] = [[8, '#b8343a', '#ffd25e', '#7e2230', '#f3e6cc'], [28, '#2f5a94', '#f3e6cc', '#223f6c', '#e4825a'], [48, '#2f7a6c', '#ffb08a', '#1f5650', '#f3e6cc']];
  for (const [x0, a, b, c, e] of rugs) for (let i = 0; i < 17; i++) for (let j = 1; j < 29; j++) {
    const x = x0 + i, y = rope(x0 + 8) + j, u = Math.abs(i - 8), v = Math.abs(((j - 1) % 9) - 4), d = u + v;
    pc.px(x, y, i === 0 || i === 16 || j === 1 || j === 28 ? c : i === 1 || i === 15 || j === 2 || j === 27 ? b : d < 2 ? e : d < 4 ? a : d < 5 ? b : d < 7 ? c : u > 5 && (j % 4 < 2) ? e : a);
  }
  for (const [x0] of rugs) { for (let i = 0; i < 17; i += 2) { pc.px(x0 + i, rope(x0 + 8) + 29, '#f3e6cc'); pc.px(x0 + i, rope(x0 + 8) + 30, '#d9c3a4'); } for (const i of [2, 14]) pc.vline(x0 + i, rope(x0 + 8) - 1, rope(x0 + 8) + 1, '#c98a4a'); }
  softOutline(pc);
  return pc;
}

// ——— Çin Mahallesi ———

/** Ucu yukarı kıvrılan saçak: y satırı için yarı genişlik ve kıvrılma */
function curvedRoof(pc: PixelCanvas, cx: number, y0: number, y1: number, h0: number, h1: number, curl: number, ramp: Ramp): void {
  for (let x = Math.floor(cx - h1); x < cx + h1; x++) {
    const d = Math.abs(x + 0.5 - cx), lift = Math.pow(Math.max(0, d - h0 * 0.6) / (h1 - h0 * 0.6), 2.2) * curl;
    for (let y = y0 - curl; y <= y1; y++) {
      const t = (y + lift - y0) / (y1 - y0);
      if (t < 0 || t > 1 || d > h0 + (h1 - h0) * Math.pow(t, 0.7)) continue;
      const l = (((x - Math.floor(cx)) % 4) + 4) % 4;
      const eave = t > 1 - 1.5 / (y1 - y0);
      pc.px(x, y, eave ? (l === 1 || l === 2 ? '#eab648' : '#a86a24') : t < 0.12 ? ramp[4] : tone(ramp, (l === 1 ? 3 : l === 3 ? 1 : 2) - (x > cx + h1 * 0.6 ? 1 : 0) - (Math.floor(y + lift) % 5 === 4 ? 1 : 0)));
    }
  }
}

/** Kedi yüzlü kırmızı fener (üst orta) */
function lantern(pc: PixelCanvas, x: number, y: number, face = true): void {
  pc.vline(x, y - 2, y, '#4a3a50');
  pc.px(x - 3, y + 1, '#b8343a'); pc.px(x + 3, y + 1, '#b8343a');
  pc.ellipse(x + 0.5, y + 5, 4.4, 4, '#b8343a'); pc.ellipse(x, y + 4.6, 3.4, 3.2, '#e8503e'); pc.ellipse(x, y + 4.4, 1.8, 2, '#ff9a5e');
  pc.hline(x - 2, x + 2, y + 1, '#eab648'); pc.hline(x - 2, x + 2, y + 9, '#eab648'); pc.vline(x, y + 10, y + 12, '#eab648');
  if (face) { pc.px(x - 2, y + 4, INK); pc.px(x + 2, y + 4, INK); pc.px(x, y + 6, '#7e2230'); }
}

/** Ay kapılı, iki kat kıvrık çatılı ev */
function pagodaHouse(ramp: Ramp, seed: number): PixelCanvas {
  const pc = new PixelCanvas(92, 98), cx = 46, base = 93;
  const red: Ramp = ['#7e2230', '#a83238', '#c8453f', '#e06a52'];
  // alt kat
  for (let y = 54; y < base - 6; y++) for (let x = 12; x < 80; x++) pc.px(x, y, y < 59 ? red[0] : tone(red, 2 - (x > 75 ? 1 : 0) - ((y * 3 + x) % 17 === 0 ? 1 : 0)));
  for (let x = 10; x < 82; x++) for (let y = base - 7; y < base; y++) pc.px(x, y, tone(R.stone, y === base - 7 ? 4 : (y + (x >> 3)) % 4 === 0 ? 1 : 2));
  for (const x of [11, 26, 63, 78]) { pc.rect(x, 54, 3, base - 61, red[1]); pc.vline(x, 54, base - 8, red[3]); pc.vline(x + 2, 54, base - 8, red[0]); pc.hline(x, x + 2, 60, '#eab648'); }
  beam(pc, 11, 60, 70, 2, ['#5a3a1c', '#a86a24', '#c98a34', '#eab648', '#ffdc7a']);
  // ay kapısı
  pc.circle(cx, 74, 15.5, '#a86a24'); pc.circle(cx, 73.6, 14.8, '#eab648'); pc.circle(cx, 74, 13, R.wood[0]);
  for (let y = 60; y < base - 6; y++) for (let x = cx - 13; x < cx + 13; x++) if (Math.hypot(x + 0.5 - cx, y + 0.5 - 74) < 12.4) { const l = x - cx; pc.px(x, y, l === 0 || l === -1 ? '#4a1a22' : (l + 14) % 5 === 0 ? '#7a2630' : '#983038'); }
  for (const s of [-1, 1]) { for (const [dy, r] of [[-5, 1.6], [3, 1.6]]) pc.circle(cx + s * 6, 74 + dy, r, '#eab648'); pc.circle(cx + s * 2.4, 75, 1.6, '#ffdc7a'); }
  pc.rect(cx - 4, base - 16, 8, 10, '#4a1a22'); pc.rect(cx - 3, base - 15, 6, 9, R.wood[3]); paw(pc, cx - 1, base - 12, INK);
  // kâğıt pencereler
  for (const x of [15, 66]) { pc.rect(x, 66, 11, 15, '#a86a24'); pc.rect(x + 1, 67, 9, 13, '#f8e8c8'); for (const i of [3, 6]) pc.vline(x + 1 + i, 67, 79, '#a86a24'); for (const j of [3, 6, 9]) pc.hline(x + 1, x + 9, 67 + j, '#a86a24'); pc.rect(x + 3, 71, 5, 5, '#f8e8c8'); pc.hline(x + 3, x + 7, 70, '#a86a24'); pc.hline(x + 3, x + 7, 76, '#a86a24'); pc.vline(x + 2, 71, 75, '#a86a24'); pc.vline(x + 8, 71, 75, '#a86a24'); }
  // üst kat ve gözler
  for (let y = 26; y < 44; y++) for (let x = 24; x < 68; x++) pc.px(x, y, y < 30 ? red[0] : tone(red, 2 - (x > 64 ? 1 : 0)));
  for (const x of [23, 66]) { pc.rect(x, 26, 3, 18, red[1]); pc.vline(x, 26, 43, red[3]); }
  for (const s of [-1, 1]) eyeWindow(pc, cx + s * 11, 36, 4.4, red[0], ['#5a3a1c', '#8a5a2c', '#c98a34', '#ffdc7a']);
  pc.rect(cx - 4, 33, 8, 8, '#eab648'); pc.rect(cx - 3, 34, 6, 6, '#4a1a22'); paw(pc, cx - 1, 36, '#ffdc7a');
  // çatılar
  layer(pc, INK, ramp[0], (l) => {
    curvedRoof(l, cx, 42, 55, 27, 44, 7, ramp);
  });
  layer(pc, INK, ramp[0], (l) => {
    ears(l, cx, 2, 17, 20, 6, (_x, y) => (y % 4 === 3 ? ramp[1] : ramp[2]));
    curvedRoof(l, cx, 12, 27, 17, 34, 7, ramp);
    l.rect(cx - 16, 11, 32, 3, '#eab648'); l.hline(cx - 16, cx + 15, 11, '#ffdc7a'); l.hline(cx - 16, cx + 15, 13, '#a86a24');
  });
  // tepede altın top
  pc.circle(cx, 8, 2.8, '#c98a34'); pc.circle(cx - 0.4, 7.6, 1.9, '#ffdc7a');
  lantern(pc, 8, 55); lantern(pc, 84, 55);
  if (seed === 2) for (const [x, c] of [[20, '#eab648'], [71, '#eab648']] as const) { pc.rect(x - 2, 84, 5, 2, c); }
  softOutline(pc);
  return pc;
}

/** Mahalle kapısı: iki direğinin arasından geçilir */
function paifang(): PixelCanvas {
  const pc = new PixelCanvas(124, 96), g: Ramp = ['#1c4a48', '#27695c', '#3a8a70', '#5cae88', '#93d0a4'];
  for (const x of [15, 99]) {
    pc.rect(x, 30, 10, 60, '#c8453f'); pc.vline(x, 30, 89, '#f07a5e'); pc.vline(x + 1, 30, 89, '#e06a52'); pc.rect(x + 7, 30, 3, 60, '#8a2432');
    pc.rect(x, 44, 10, 2, '#eab648'); pc.rect(x, 76, 10, 2, '#eab648');
    // kaidede bekçi kedi
    pc.rect(x - 4, 84, 18, 9, R.stone[2]); pc.hline(x - 4, x + 13, 84, R.stone[4]); pc.hline(x - 4, x + 13, 92, R.stone[0]); paw(pc, x + 4, 87, R.stone[0]);
  }
  // kirişler ve pano
  pc.rect(12, 42, 100, 6, '#c8453f'); pc.hline(12, 111, 42, '#f07a5e'); pc.hline(12, 111, 47, '#8a2432');
  pc.rect(6, 27, 112, 7, '#27695c'); for (let x = 6; x < 118; x++) { pc.px(x, 27, '#eab648'); pc.px(x, 33, '#a86a24'); if (x % 8 < 4) pc.rect(x, 29, 1, 3, x % 16 < 8 ? '#4a7ac0' : '#e8e0c8'); }
  for (let x = 28; x < 98; x += 9) { pc.rect(x, 35, 5, 6, '#a86a24'); pc.rect(x + 1, 36, 3, 4, '#4a1a22'); }
  pc.rect(41, 30, 42, 20, '#a86a24'); pc.rect(42, 31, 40, 18, '#ffdc7a'); pc.rect(44, 33, 36, 14, '#a83238'); pc.hline(44, 79, 33, '#7e2230');
  // panodaki kedi yüzü
  pc.ellipse(62, 41, 8, 5, '#ffdc7a'); fillTri(pc, [55, 34], [54.4, 40], [60, 37], '#ffdc7a'); fillTri(pc, [69, 34], [69.6, 40], [64, 37], '#ffdc7a'); pc.vline(58, 39, 41, '#7e2230'); pc.vline(65, 39, 41, '#7e2230'); pc.hline(61, 62, 42, '#c8453f'); pc.px(60, 44, '#7e2230'); pc.px(63, 44, '#7e2230'); for (const s of [0, 1]) { pc.hline(s ? 72 : 49, s ? 75 : 52, 40, '#ffdc7a'); pc.hline(s ? 72 : 49, s ? 75 : 52, 43, '#ffdc7a'); }
  layer(pc, INK, g[0], (l) => {
    ears(l, 62, 1, 17, 30, 14, (_x, y) => (y % 4 === 3 ? g[1] : g[2]));
    curvedRoof(l, 62, 11, 27, 34, 61, 8, g);
    l.rect(30, 10, 64, 3, '#eab648'); l.hline(30, 93, 10, '#ffdc7a'); l.hline(30, 93, 12, '#a86a24');
  });
  lantern(pc, 34, 50); lantern(pc, 90, 50);
  softOutline(pc);
  return pc;
}

/** İki kedi fenerli direk */
function fenerDirek(): PixelCanvas {
  const pc = new PixelCanvas(34, 54);
  beam(pc, 15, 6, 3, 46, ['#4a1a22', '#7e2230', '#a83238', '#e06a52']);
  beam(pc, 4, 8, 26, 3, ['#4a1a22', '#7e2230', '#a83238', '#e06a52']); pc.rect(3, 6, 2, 3, '#eab648'); pc.rect(29, 6, 2, 3, '#eab648');
  pc.circle(16.5, 4.5, 2.6, '#c98a34'); pc.circle(16, 4, 1.8, '#ffdc7a');
  lantern(pc, 7, 13); lantern(pc, 26, 13);
  pc.rect(11, 49, 11, 4, R.stone[2]); pc.hline(11, 21, 49, R.stone[4]);
  softOutline(pc);
  return pc;
}

/** El sallayan uğur kedisi */
function maneki(): PixelCanvas {
  const pc = new PixelCanvas(30, 40);
  pc.rect(4, 32, 22, 7, '#c8453f'); pc.hline(4, 25, 32, '#f07a5e'); pc.hline(4, 25, 38, '#7e2230'); pc.hline(7, 22, 35, '#eab648');
  pc.ellipse(15, 26, 8.4, 7.6, '#d9ccc4'); pc.ellipse(14.4, 25.4, 7.4, 6.8, '#fbf6ee');
  pc.ellipse(15, 14, 8, 6.8, '#d9ccc4'); pc.ellipse(14.6, 13.4, 7.2, 6, '#fffdf6');
  fillTri(pc, [7, 2], [7, 13], [14, 8], '#fffdf6'); fillTri(pc, [23, 2], [23, 13], [16, 8], '#e2d6cc'); fillTri(pc, [8.4, 5], [8.4, 11], [12, 8.4], '#e4634a'); fillTri(pc, [21.6, 5], [21.6, 11], [18, 8.4], '#c8453f');
  for (const x of [10, 18]) { pc.px(x, 14, INK); pc.px(x + 1, 13, INK); pc.px(x + 2, 14, INK); }
  pc.px(15, 15, '#e4634a'); pc.px(14, 16, INK); pc.px(16, 16, INK); pc.px(9, 16, '#ffc4b8'); pc.px(21, 16, '#ffc4b8');
  // kalkık pati
  pc.rect(23, 9, 4, 14, '#fbf6ee'); pc.vline(26, 9, 22, '#d9ccc4'); pc.ellipse(25, 8, 3, 2.8, '#fffdf6'); pc.px(24, 9, '#ffb0a0'); pc.px(26, 9, '#ffb0a0');
  // tasma, çan, altın
  pc.hline(9, 21, 20, '#c8453f'); pc.hline(10, 20, 21, '#8a2432'); pc.circle(15, 22, 2, '#ffdc7a'); pc.px(15, 23, '#a86a24');
  pc.ellipse(13, 28, 4, 3.6, '#c98a34'); pc.ellipse(12.6, 27.6, 3, 2.7, '#ffdc7a'); pc.vline(12, 26, 29, '#a86a24');
  softOutline(pc);
  return pc;
}

function bambu(): PixelCanvas {
  const pc = new PixelCanvas(42, 60);
  const b: Ramp = ['#2f6a44', '#4a8f4a', '#74b458', '#a8d678'];
  for (const [x, top, w] of [[7, 12, 3], [14, 5, 3], [21, 9, 4], [28, 3, 3], [34, 14, 3]]) {
    for (let y = top; y < 57; y++) for (let i = 0; i < w; i++) pc.px(x + i + Math.round(Math.sin(y * 0.05 + x) * 1.2), y, (y - top) % 9 === 8 ? b[0] : (y - top) % 9 === 0 ? b[3] : i === 0 ? b[3] : i === w - 1 ? b[1] : b[2]);
  }
  for (let i = 0; i < 34; i++) {
    const x = 5 + Math.floor(hash2(i, 1, 77) * 30), y = 3 + Math.floor(hash2(i, 2, 77) * 34), s = hash2(i, 3, 77) > 0.5 ? 1 : -1, c = i % 3 === 0 ? b[3] : i % 3 === 1 ? b[2] : b[1];
    for (let k = 0; k < 6; k++) { pc.px(x + k * s, y + (k >> 1), c); if (k > 0 && k < 4) pc.px(x + k * s, y + (k >> 1) + 1, b[k === 3 ? 0 : 1]); }
  }
  leaves(pc, [[9, 54, 7, 4], [31, 54, 7, 4], [20, 56, 6, 3]], R.leaf, 78);
  softOutline(pc, '#1f4038', '#2f5a48');
  groundShadow(pc, 21, 57, 19, 2.6);
  return pc;
}

// ——— Rus Mahallesi ———

/** Kütük ev: oymalı çerçeveler, alınlıkta kedi yüzü, çatının ucunda kesişen kulaklar */
function izba(roofRamp: Ramp, paint: Ramp, seed: number): PixelCanvas {
  const pc = new PixelCanvas(82, 98), cx = 41, base = 93;
  const log: Ramp = ['#5a3630', '#7c4c38', '#a06a46', '#c08a5a', '#dcae78'];
  chimney(pc, 60, 12, 46, 4, { brick: true });
  for (let y = 48; y < base - 4; y++) {
    const ly = (y - 48) % 5, row = Math.floor((y - 48) / 5);
    for (let x = 9; x < 73; x++) pc.px(x, y, tone(log, ly === 4 ? 0 : (ly === 0 ? 3 : ly === 1 ? 3 : ly === 2 ? 2 : 1) - (hash2(Math.floor((x + row * 7) / 13), row, 82) > 0.75 ? 1 : 0)));
    // köşelerde kütük başları
    for (const x of [5, 72]) if (ly < 4) { pc.hline(x, x + 4, y, log[ly === 0 ? 4 : ly === 3 ? 2 : 3]); if (ly === 1 || ly === 2) pc.rect(x + 1, y, 3, 1, ly === 1 ? log[2] : log[1]); }
  }
  for (let x = 6; x < 76; x++) for (let y = base - 5; y < base; y++) pc.px(x, y, stoneColor(x, y, { cw: 7, ch: 4, seed: 40, ramp: R.stone, joint: '#5b5264' }));
  // alınlık
  const slope = (y: number) => (y - 9) * 0.93;
  plankWall(pc, (x, y) => y > 14 && y < 49 && Math.abs(x + 0.5 - cx) < slope(y) - 3, [log[1], log[2], log[3], log[4]], 4);
  for (const s of [-1, 1]) eyeWindow(pc, cx + s * 9.5, 37, 4.2, log[1], [paint[0], paint[1], paint[2], '#fffaf0']);
  nose(pc, cx, 42, log[0]);
  // boyalı çatı kenarı: oymalı pervaz
  const roof: Roof = { ramp: roofRamp, cx, half: 60, cover: 'slate' };
  layer(pc, INK, roofRamp[0], (l) => {
    for (let y = 6; y < 53; y++) for (let x = 0; x < 82; x++) { const d = Math.abs(x + 0.5 - cx), w = slope(y) + 3; if (d <= w && d > w - 8) l.px(x, y, d > w - 1.2 ? roofRamp[4] : roofColor(x, y, roof)); }
    // tepede kesişen iki kulak
    for (const s of [-1, 1]) { fillTri(l, [cx + s * 11, 1], [cx + s * 9, 14], [cx + s * 1, 10], roofRamp[3]); fillTri(l, [cx + s * 9.6, 4.6], [cx + s * 8.4, 11.6], [cx + s * 4, 9.4], PINK); }
  });
  for (let y = 16; y < 50; y++) for (const s of [-1, 1]) { const x = cx + s * (slope(y) - 6) - (s < 0 ? 1 : 0); pc.px(x, y, '#fffaf0'); if (y % 3 === 0) { pc.px(x - s, y, '#fffaf0'); pc.px(x - s * 2, y, '#e4d6c4'); } }
  beam(pc, 8, 48, 66, 3, [paint[0], paint[0], paint[1], paint[2], '#fffaf0']);
  for (let x = 9; x < 73; x += 4) { pc.px(x, 51, '#fffaf0'); pc.px(x + 1, 51, '#fffaf0'); pc.px(x + 1, 52, '#fffaf0'); }
  // nalichniki: dantel gibi oyulmuş çerçeveler
  for (const x of [15, 55]) {
    pc.rect(x - 2, 60, 15, 20, paint[1]); pc.vline(x - 2, 60, 79, paint[2]); pc.vline(x + 12, 60, 79, paint[0]);
    windowAt(pc, x, 62, 11, 14, { frame: '#fffaf0', border: paint[0], cat: x === 55 && seed === 1 ? '#8a8a9c' : undefined });
    fillTri(pc, [x + 5.5, 54], [x + 15, 60], [x - 4, 60], '#fffaf0'); pc.circle(x + 5.5, 58, 1.4, paint[1]); for (let i = -2; i < 14; i += 2) pc.px(x + i, 61, '#fffaf0');
    flowerBox(pc, x - 2, 78, 15, seed * 7 + x);
    for (const sx of [x - 6, x + 14]) { pc.rect(sx, 62, 3, 14, paint[2]); pc.vline(sx + 2, 62, 75, paint[0]); pc.rect(sx, 66, 2, 2, '#fffaf0'); pc.px(sx, 71, '#ffd25e'); }
  }
  // kapı ve sundurma
  arcDoor(pc, cx, base - 1, { ramp: [paint[0], paint[1], paint[2]], sign: 'heart', w: 15, h: 25, stone: false });
  fillTri(pc, [cx, 56], [cx + 14, 65], [cx - 14, 65], roofRamp[2]); fillTri(pc, [cx, 59], [cx + 9, 65], [cx - 9, 65], '#fffaf0'); paw(pc, cx - 1, 62, paint[1]); pc.hline(cx - 14, cx + 13, 65, roofRamp[0]);
  doorstep(pc, cx, base - 1, 12);
  softOutline(pc);
  return pc;
}

/** Huş: beyaz gövde, altına çalan yapraklar */
function birch(): PixelCanvas {
  const pc = new PixelCanvas(44, 70);
  for (const [x0, lean, top] of [[20, 0.05, 26], [27, -0.12, 34]] as const) for (let y = top; y < 67; y++) {
    const cx = x0 + (67 - y) * lean, w = 2 + (y > 62 ? (y - 62) * 0.4 : 0);
    for (let x = Math.floor(cx - w); x < cx + w; x++) { const t = (x + 0.5 - cx) / w; pc.px(x, y, hash2(x >> 1, y >> 1, 88 + x0) > 0.86 ? '#3a3440' : t > 0.4 ? '#cfc8c8' : t > -0.3 ? '#f0ebe4' : '#fffdf6'); }
  }
  const ramp: Ramp = ['#4a7a44', '#6d9c4a', '#98bb52', '#c4d564', '#ecea8c'];
  leaves(pc, [[12, 34, 8, 7], [31, 33, 9, 7], [22, 38, 9, 5]], [ramp[0], ramp[0], ramp[1]], 230);
  leaves(pc, [[33, 25, 8, 8], [11, 26, 8, 8], [22, 28, 10, 7], [29, 15, 9, 8], [15, 15, 9, 8], [22, 9, 9, 7], [22, 19, 9, 7]], ramp, 240);
  for (const [x, y] of [[8, 38], [14, 42], [29, 41], [36, 36], [24, 44]]) { pc.vline(x, y, y + 3, ramp[2]); pc.px(x + 1, y + 2, ramp[3]); }
  softOutline(pc, '#2f4a3a', '#4f6a44');
  groundShadow(pc, 22, 67, 12, 2.6);
  return pc;
}

/** Çatılı kuyu */
function kuyu(): PixelCanvas {
  const pc = new PixelCanvas(42, 54);
  const st: StoneStyle = { cw: 6, ch: 4, seed: 92, ramp: R.stone, joint: '#5b5264' };
  for (const x of [7, 32]) beam(pc, x, 12, 3, 28);
  // çıkrık ve kova
  beam(pc, 8, 21, 26, 3); for (let x = 17; x < 25; x++) pc.vline(x, 20, 24, x % 2 ? '#d9c3a4' : '#b89584'); pc.vline(21, 25, 30, '#d9c3a4');
  pc.rect(17, 30, 8, 7, '#7f9db8'); pc.hline(17, 24, 30, '#c4dcea'); pc.vline(24, 31, 36, '#5f7f9c'); pc.line(17, 30, 21, 26, '#5f6a80'); pc.line(24, 30, 21, 26, '#5f6a80');
  pc.line(35, 22, 38, 25, '#5f6a80'); pc.rect(37, 25, 3, 2, R.wood[3]);
  pc.ellipse(21, 38, 16, 4.6, R.stone[4]); pc.ellipse(21, 38, 13, 3, '#2a3a58'); pc.ellipse(23, 39, 8, 1.4, '#4b7aa0');
  for (let y = 38; y < 53; y++) for (let x = 5; x < 37; x++) { const u = (x + 0.5 - 21) / 16; if (y > 38 + Math.sqrt(Math.max(0, 1 - u * u)) * 4.4) { if (y < 48.4 + Math.sqrt(Math.max(0, 1 - u * u)) * 4.4) pc.px(x, y, stoneColor(x, y, st)); } }
  layer(pc, INK, '#5c2f3a', (l) => {
    const roof: Roof = { ramp: R.tile, cx: 21, half: 20 };
    ears(l, 21, 0, 12, 13, 3, (x, y) => roofColor(x, y, roof));
    roofBody(l, roof, 7, 16, (y) => 11 + 9 * ((y - 7) / 9), 1);
  });
  for (const [x, y] of [[6, 46], [7, 47], [10, 50], [30, 50], [34, 45], [35, 46]]) { pc.px(x, y, R.ivy[2]); pc.px(x, y + 1, R.ivy[1]); }
  softOutline(pc);
  return pc;
}

/** İstiflenmiş kışlık odun, üstünde unutulmuş atkı */
function odun(): PixelCanvas {
  const pc = new PixelCanvas(44, 30);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7 - (r > 2 ? 2 : 0); c++) {
    const x = 5 + c * 6 + (r % 2) * 3 + (r > 2 ? 3 : 0), y = 25 - r * 5;
    if (x > 40) continue;
    pc.circle(x, y, 3.3, R.wood[1]); pc.circle(x - 0.2, y - 0.2, 2.5, ['#d9a66c', '#e8bd84', '#c8935c'][(r + c) % 3]); pc.px(x, y, '#a8703e'); pc.px(x - 1, y - 1, '#f8dcb0');
  }
  for (let i = 0; i < 26; i++) { const x = 12 + i, y = 7 - Math.round(Math.sin(i * 0.25) * 1.2); if (i < 14) pc.rect(x, y, 1, 4, i % 4 < 2 ? '#c8453f' : '#fbf0d8'); }
  for (let j = 0; j < 10; j++) pc.rect(25, 9 + j, 5, 1, j % 4 < 2 ? '#c8453f' : '#fbf0d8'); for (const x of [25, 27, 29]) pc.px(x, 19, '#fbf0d8');
  softOutline(pc, INK, INK_SOFT);
  return pc;
}

export const QUARTER_CHIMNEYS: Record<string, { dx: number; top: number }> = {
  house_izba_blue: { dx: 19, top: 87 },
  house_izba_green: { dx: 19, top: 87 },
};

export function renderQuarterProps(): Record<string, PixelCanvas> {
  return {
    house_ott_pink: ottomanHouse(['#b06a6c', '#d08e86', '#e8b0a2', '#f8d0bc'], R.teal, 1),
    house_ott_yellow: ottomanHouse(['#b8863e', '#d9ab58', '#f0cc7e', '#ffe6a8'], ['#2f5a3c', '#437a4a', '#63a05c', '#8cc478'], 2),
    house_ott_blue: ottomanHouse(['#5f84a4', '#83a8c0', '#aacbd8', '#d0e6e8'], ['#6e2233', '#9c3a44', '#c25a54', '#e08870'], 3),
    cesme: cesme(),
    cay_masasi: cayMasasi(),
    simitci: simitci(),
    kilim_ip: kilimIp(),
    house_pagoda_green: pagodaHouse(['#1c4a48', '#27695c', '#3a8a70', '#5cae88', '#93d0a4'], 1),
    house_pagoda_blue: pagodaHouse(['#283a6e', '#3a5490', '#5074b0', '#7a9cce', '#aecbe4'], 2),
    paifang: paifang(),
    fener_direk: fenerDirek(),
    maneki: maneki(),
    bambu: bambu(),
    house_izba_blue: izba(['#3a4668', '#50608a', '#6a7ea6', '#8ea2c2', '#b8c8dc'], ['#2f4a82', '#4a6cb4', '#7a9cd8'], 1),
    house_izba_green: izba(['#2f5a4a', '#417a5c', '#5a9a70', '#82b98a', '#b4d8ac'], ['#8a2f3c', '#c04a48', '#e47a62'], 2),
    birch: birch(),
    kuyu: kuyu(),
    odun: odun(),
  };
}
