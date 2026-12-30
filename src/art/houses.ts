import { fillTri, INK, INK_SOFT, inTri, leaves, paw, R, type Ramp, softOutline, tone } from './brush';
import { hash2 } from './color';
import { arcDoor, awning, beam, chimney, ears, eyeWindow, glass, ivyOn, layer, nose, plankWall, plasterWall, roofBody, roofColor, type Roof, sleepyEye, windowAt } from './houseKit';
import { PixelCanvas } from './pixel';

// Kasabanın evleri: her biri başka bir kedi. Alt orta nokta kapının önüdür.

const SLATE_BLUE: Ramp = ['#34426a', '#475c8a', '#5f7ba8', '#7f9dc2', '#a6c0d8'];
const COCOA: Ramp = ['#4e3038', '#6e4540', '#8e5f4c', '#ab7c5e', '#c99c78'];
const PLUM: Ramp = ['#4a3058', '#654478', '#855f98', '#a581b4', '#c6a6cc'];
const STRAW: Ramp = ['#6f5a34', '#94793e', '#b89a4e', '#d4ba68', '#ecd890'];
const SEA: Ramp = ['#1f4d5c', '#2c6d78', '#418f94', '#66b0aa', '#97cdbe'];
const LILAC: Ramp = ['#a58c9c', '#d0bcc6', '#eadfe2', '#f8f1ee'];
const ICE: Ramp = ['#8098ac', '#b0c6d0', '#d2e2e4', '#ecf4ee'];
const WHITE: Ramp = ['#a9b4b4', '#d6dfda', '#f0f4ec', '#ffffff'];
const CORAL: Ramp = ['#a83c48', '#d9544f', '#f07a68'];
const NAVY: Ramp = ['#2f4a72', '#4470a0', '#6b9ac4'];

/** Odunluk: evin sağına yaslanan sundurma */
function woodshed(pc: PixelCanvas, x: number, base: number): void {
  pc.rect(x, base - 24, 16, 24, '#4a3140');
  const ends = ['#d9a66c', '#c8935c', '#e3b87e'];
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 4; c++) {
      const lx = x + 2 + c * 4 - (r % 2) * 2, y = base - 3 - r * 4;
      if (r === 4 && c > 1) continue;
      pc.circle(lx + 1.5, y, 2, R.wood[1]);
      pc.rect(lx + 1, y - 1, 2, 2, ends[(r + c) % 3]);
      pc.px(lx + 1, y - 1, '#f3d3a0');
    }
  pc.vline(x + 15, base - 24, base - 1, R.wood[2]); pc.vline(x + 16, base - 24, base - 1, R.wood[1]);
  for (let i = 0; i < 22; i++) {
    const y = base - 31 + Math.floor(i * 0.35);
    for (let j = 0; j < 5; j++) pc.px(x - 2 + i, y + j, j === 4 || i % 5 === 4 ? R.wood[1] : R.wood[j === 0 ? 4 : 3]);
  }
}

/** Bizim ev: turuncu tekir çatı, balık rüzgâr gülü, sarmaşık ve odunluk */
function home(): PixelCanvas {
  const pc = new PixelCanvas(104, 106), cx = 52, base = 102;
  chimney(pc, 14, 19, base, 5, { foot: 78 });
  woodshed(pc, 82, base);
  plasterWall(pc, 22, 82, 52, base, { chips: [[77, 91, 5], [25, 69, 4]], eave: 62 });
  for (const x of [22, 80]) beam(pc, x, 52, 3, 43);
  beam(pc, 22, 67, 60, 2);
  const roof: Roof = {
    ramp: R.tile, cx, half: 38, moss: 46,
    mark: (x, y) => (y < 38 && (Math.abs(x - cx) < 2 || Math.abs(Math.abs(x - cx) - 8) < 2)) || (Math.abs(x - cx) > 24 && (Math.abs(y - 45 + Math.abs(x - cx) * 0.12) < 2 || Math.abs(y - 54 + Math.abs(x - cx) * 0.12) < 2)),
  };
  layer(pc, INK, '#5c2f3a', (l) => {
    ears(l, cx, 2, 38, 25, 5, (x, y) => roofColor(x, y, roof));
    roofBody(l, roof, 24, 62, (y) => 20 + 18 * Math.pow(Math.max(0, (y - 24) / 38), 1.5));
    for (const s of [-1, 1]) eyeWindow(l, cx + s * 13.5, 45, 5.3, R.tile[0]);
    nose(l, cx, 53, R.tile[0]);
  });
  // balık rüzgâr gülü
  pc.vline(cx, 13, 25, '#4a4358');
  pc.hline(cx - 4, cx + 3, 11, '#5f7f9c'); pc.hline(cx - 5, cx + 4, 12, '#7fa3bd'); pc.hline(cx - 4, cx + 3, 13, '#5f7f9c');
  for (const [x, y] of [[5, 11], [6, 10], [5, 13], [6, 14], [6, 11], [6, 13]]) pc.px(cx + x, y, '#5f7f9c');
  pc.px(cx - 4, 11, INK);
  arcDoor(pc, cx, 100, { sign: 'heart', lamp: 1 });
  windowAt(pc, 28, 73, 13, 15, { shutter: R.teal, box: 2, cat: '#4c3a52' });
  windowAt(pc, 65, 73, 13, 15, { box: 5 });
  ivyOn(pc, [[83, 97, 5, 5], [80, 89, 4, 5], [83, 81, 4, 5], [80, 73, 5, 4], [84, 66, 6, 4], [76, 66, 4, 3], [88, 60, 4, 3]], 9);
  softOutline(pc);
  return pc;
}

/** Mavi Rus: çatısı baştan sona iki sivri kulak olan denizci evi */
function twinPeak(): PixelCanvas {
  const pc = new PixelCanvas(84, 92), cx = 42, base = 87;
  const top = (x: number) => { const d = Math.abs(x + 0.5 - cx); return d < 21 ? 33 - (d / 21) * 27 : 6 + ((d - 21) / 15) * 38; };
  chimney(pc, 42, 14, 40, 4, { brick: true });
  plankWall(pc, (x, y) => Math.abs(x + 0.5 - cx) < 32 && y > top(x) + 3 && y < base - 5, ICE);
  for (let x = 10; x < 74; x++) for (let y = base - 6; y < base; y++) pc.px(x, y, tone(R.stone, (y + (x >> 2)) % 3 === 0 ? 1 : 2 + (hash2(x >> 2, y >> 1, 6) > 0.6 ? 1 : 0)));
  const roof: Roof = { ramp: SLATE_BLUE, cx, half: 60, cover: 'slate' };
  layer(pc, INK, '#2c3558', (l) => {
    for (let x = 4; x < 80; x++) { const t = Math.round(top(x)); for (let j = 0; j < 8; j++) l.px(x, t + j, j === 0 ? SLATE_BLUE[4] : j === 7 ? SLATE_BLUE[0] : roofColor(x, t + j, roof)); }
  });
  // kulak içleri: havalandırma kapakları
  for (const s of [-1, 1]) {
    fillTri(pc, [cx + s * 21, 18], [cx + s * 27, 33], [cx + s * 14, 33], '#c9707a');
    fillTri(pc, [cx + s * 21, 21], [cx + s * 25, 32], [cx + s * 16, 32], '#f4b0a8');
    for (const y of [25, 28, 31]) for (let x = cx + s * 21 - 6; x < cx + s * 21 + 6; x++) if (inTri(x, y, [cx + s * 21, 20], [cx + s * 26, 33], [cx + s * 15, 33])) pc.px(x, y, '#d98a8c');
    eyeWindow(pc, cx + s * 16.5, 45, 5.2, ICE[0], NAVY_FRAME);
  }
  nose(pc, cx, 48, '#6f86a0');
  for (const s of [-1, 1]) for (const [y0, y1] of [[51, 49], [54, 55]]) pc.line(cx + s * 7, y0, cx + s * 12, y1, '#8098ac');
  beam(pc, 9, 57, 66, 3, ['#2f4a72', '#3b5c88', '#4470a0', '#6b9ac4', '#96bcd8']);
  arcDoor(pc, cx, base - 1, { ramp: ['#7e2f3a', '#a8434a', '#c9605a'], sign: 'fish', h: 25, w: 15, lamp: -1 });
  windowAt(pc, 16, 63, 11, 13, { box: 11 });
  windowAt(pc, 57, 63, 11, 13, { box: 13, cat: '#6b7f98' });
  softOutline(pc);
  return pc;
}
const NAVY_FRAME: Ramp = ['#2f4a72', '#3b5c88', '#6b9ac4', '#e8f0ea'];

/** Kahve tekir: ahşap karkaslı, tuğla bacalı kagir ev */
function timbered(): PixelCanvas {
  const pc = new PixelCanvas(86, 92), cx = 43, base = 87;
  chimney(pc, 76, 16, 50, 4, { brick: true });
  plasterWall(pc, 11, 75, 44, base, { eave: 52, chips: [[70, 79, 4]], seed: 57 });
  for (const x of [10, 28, 55, 73]) beam(pc, x, 46, 3, 36);
  beam(pc, 10, 56, 66, 2);
  for (const [x0, x1] of [[13, 27], [72, 58]]) for (let i = 0; i <= 14; i++) { const x = x0 + Math.sign(x1 - x0) * i; pc.px(x, 80 - i * 0.6, R.wood[1]); pc.px(x, 79 - i * 0.6, R.wood[2]); }
  const roof: Roof = { ramp: COCOA, cx, half: 40, mark: (x, y) => Math.abs(((x - cx) * 0.5 + 200 + Math.abs(y - 30) * 0.35) % 9) < 2.6 && (y < 32 || Math.abs(x - cx) > 23), moss: 44 };
  layer(pc, INK, '#4a2c34', (l) => {
    ears(l, cx, 4, 30, 27, 8, (x, y) => roofColor(x, y, roof));
    roofBody(l, roof, 21, 52, (y) => 25 + 14 * ((y - 21) / 31));
    // çatı pencereleri: kaşlı gözler
    for (const s of [-1, 1]) {
      const x = cx + s * 14;
      fillTri(l, [x, 26], [x + 11, 35], [x - 11, 35], COCOA[4]);
      fillTri(l, [x, 28], [x + 9, 35], [x - 9, 35], COCOA[1]);
      l.rect(x - 7, 34, 14, 12, R.plaster[2]); l.vline(x + 6, 34, 45, R.plaster[0]);
      eyeWindow(l, x, 40, 3.6, R.plaster[1]);
    }
    nose(l, cx, 45, COCOA[0]);
  });
  arcDoor(pc, cx, base - 1, { ramp: ['#5b3a2e', '#7d5236', '#9d6c42'], sign: 'round', h: 26, lamp: 1 });
  windowAt(pc, 15, 62, 11, 12, { box: 17, curtain: true });
  windowAt(pc, 60, 62, 11, 12, { box: 19, cat: '#8a5a3c' });
  softOutline(pc);
  return pc;
}

/** Siyam: çan çatılı yün dükkânı, kulağına koca bir yumak takılmış */
function yarnShop(): PixelCanvas {
  const pc = new PixelCanvas(88, 96), cx = 42, base = 91;
  plasterWall(pc, 10, 74, 50, base, { ramp: LILAC, eave: 59, seed: 61 });
  for (const x of [10, 72]) beam(pc, x, 60, 3, 25, PLUM);
  const roof: Roof = { ramp: PLUM, cx, half: 40, mark: (x, y) => y < 28 || Math.abs(x - cx) > 30 - (y - 40) * 0.1 };
  layer(pc, INK, '#3d2748', (l) => {
    ears(l, cx, 5, 34, 23, 5, (x, y) => roofColor(x, y, { ...roof, mark: () => true }));
    roofBody(l, roof, 25, 59, (y) => (y < 42 ? 18 + 9 * Math.pow((y - 25) / 17, 0.7) : 27 + 12 * Math.pow((y - 42) / 17, 1.6)));
    // Siyam'ın açık renk yüzü
    for (const s of [-1, 1]) eyeWindow(l, cx + s * 12, 43, 4.8, PLUM[0], ['#4a3058', '#5a3a68', '#a581b4', '#f0dfe6']);
    nose(l, cx, 50, PLUM[0]);
  });
  // yumak ve cepheden aşağı sarkan ip
  const yx = 66, yy = 19;
  pc.circle(yx, yy, 9.4, '#a8324e'); pc.circle(yx - 0.6, yy - 0.8, 8.4, '#e4536a');
  for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) {
    if (Math.hypot(x, y) > 7.6) continue;
    const a = x + y < 0 ? (x * 0.5 - y) : (x + y * 0.6);
    if (((a % 3) + 3) % 3 < 1) pc.px(yx + x, yy + y, '#c23c58');
    else if (x + y < -4 && ((a % 3) + 3) % 3 < 2) pc.px(yx + x, yy + y, '#ff9aa4');
  }
  for (let y = 25; y < 84; y++) pc.px(76 - Math.round(Math.max(0, 31 - y) * 0.7) + Math.round(Math.sin(y * 0.19) * 1.4), y, y % 5 === 0 ? '#ff9aa4' : '#e4536a');
  pc.circle(76.5, 86, 3.6, '#a8324e'); pc.circle(76, 85.6, 2.8, '#e4536a'); pc.px(75, 84, '#ff9aa4'); pc.px(77, 86, '#c23c58');
  arcDoor(pc, 31, base - 1, { ramp: ['#7e4a24', '#a8692e', '#d1923e'], sign: 'heart', h: 26, w: 15 });
  // yün rafları görünen vitrin
  windowAt(pc, 46, 65, 23, 17, { frame: '#f8f1ee', border: PLUM[0], curtain: false, bars: false });
  for (const [x, y, c, l] of [[49, 77, '#e4536a', '#ff9aa4'], [55, 77, '#eab648', '#ffe08a'], [61, 77, '#5f9fc0', '#b5dcea'], [52, 72, '#8cbf63', '#cfe59a'], [58, 72, '#b58be0', '#ded0f8']] as const) { pc.circle(x + 1.5, y + 1.5, 2.6, c); pc.px(x, y, l); pc.px(x + 1, y, l); pc.px(x + 2, y + 2, l); }
  beam(pc, 45, 83, 25, 3, PLUM);
  softOutline(pc);
  return pc;
}

/** Uykucu ev: saman damında çiçek biten, gözleri kapalı orman kedisi */
function sleepy(): PixelCanvas {
  const pc = new PixelCanvas(88, 84), cx = 44, base = 79;
  chimney(pc, 18, 12, 50, 4);
  // yuvarlatılmış taş kulübe
  plasterWall(pc, 13, 75, 44, base, { ramp: ['#b28f78', '#d8b894', '#eed8b2', '#f9ecd0'], plinth: 9, eave: 50, chips: [[20, 70, 4]], seed: 66 });
  const roof: Roof = { ramp: STRAW, cx, half: 42, cover: 'straw' };
  layer(pc, INK, '#5a4630', (l) => {
    ears(l, cx, 5, 30, 28, 9, (x, y) => roofColor(x, y, roof));
    // vaşak püskülleri
    for (const s of [-1, 1]) { l.vline(cx + s * 27 - (s < 0 ? 1 : 0), 2, 6, STRAW[0]); l.px(cx + s * 28 - (s < 0 ? 1 : 0), 1, STRAW[0]); }
    for (let y = 16; y <= 56; y++) for (let x = 0; x < 88; x++) {
      const u = (x + 0.5 - cx) / 41, edge = 50 + (1 - u * u) * 3 + (hash2(x >> 1, 5, 67) > 0.5 ? 1 : 0) - (Math.abs(u) < 0.32 ? (1 - (u / 0.32) ** 2) * 6 : 0);
      if (Math.abs(u) <= 1 && y < edge && Math.abs(u) ** 2.4 + ((56 - y) / 40) ** 2.6 <= 1.03) l.px(x, y, y > edge - 2 ? STRAW[0] : roofColor(x, y, roof));
    }
    for (const s of [-1, 1]) sleepyEye(l, cx + s * 14, 30, 6, '#4a2f2a');
    nose(l, cx, 38, '#4a2f2a');
    // damda biten otlar ve çiçekler
    leaves(l, [[66, 24, 8, 4], [74, 33, 6, 5], [24, 21, 6, 3]], R.leafWarm, 68);
    for (const [x, y, c] of [[62, 19, '#fff3e0'], [67, 18, '#f2667a'], [72, 24, '#ffd25e'], [77, 31, '#fff3e0'], [22, 17, '#b58be0'], [27, 18, '#ffd25e']] as const) { l.rect(x, y, 2, 2, c); l.px(x, y + 2, R.ivy[1]); }
  });
  // yuvarlak kapı
  pc.circle(cx, 67, 12.5, R.stone[1]); pc.circle(cx, 66.5, 12, R.stone[3]);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; pc.px(cx + Math.cos(a) * 11.4, 66.5 + Math.sin(a) * 11.4, R.stone[1]); }
  for (let y = 56; y < base; y++) for (let x = 33; x < 55; x++) if (Math.hypot(x + 0.5 - cx, y + 0.5 - 66.5) < 10) pc.px(x, y, (x - 33) % 4 === 0 ? '#3b5a34' : (x - 33) % 4 === 1 ? '#7ea456' : '#5d8646');
  pc.circle(cx, 62, 3.4, '#3b5a34'); pc.circle(cx, 62, 2.5, '#8ccbe8'); pc.px(cx - 1, 61, '#d8f2fc');
  pc.px(cx + 6, 68, '#ffd25e'); pc.px(cx + 6, 69, '#c98a34');
  pc.rect(cx - 13, base - 1, 26, 3, R.stone[3]); pc.hline(cx - 13, cx + 12, base - 1, R.stone[4]); pc.hline(cx - 14, cx + 13, base + 1, R.stone[1]);
  windowAt(pc, 18, 58, 10, 11, { box: 23 });
  windowAt(pc, 61, 58, 10, 11, { box: 29 });
  leaves(pc, [[13, 75, 6, 5], [76, 74, 6, 6]], R.leaf, 69);
  softOutline(pc);
  return pc;
}

/** Vitrinli dükkân cephesi. Tentenin altındaki yer `goods` ile doldurulur. */
function shopfront(o: { wall: Ramp; roof: Ramp; cover: Roof['cover']; stripe: Ramp; door: Ramp; goods: 'cafe' | 'fish' }): PixelCanvas {
  const pc = new PixelCanvas(88, 94), cx = 44, base = 89;
  plankWall(pc, (x, y) => x >= 9 && x < 79 && y >= 24 && y < base - 5, o.wall, 4);
  for (let x = 8; x < 80; x++) for (let y = base - 6; y < base; y++) pc.px(x, y, tone(R.stone, (y + (x >> 2)) % 3 === 0 ? 1 : 2 + (hash2(x >> 2, y >> 1, 6) > 0.6 ? 1 : 0)));
  for (const x of [8, 77]) beam(pc, x, 30, 3, 54, o.roof);
  const roof: Roof = { ramp: o.roof, cx, half: 42, cover: o.cover };
  layer(pc, INK, INK_SOFT, (l) => {
    ears(l, cx, 3, 28, 36, 17, (x, y) => roofColor(x, y, roof));
    roofBody(l, roof, 18, 29, (y) => 34 + 6 * ((y - 18) / 11), 1);
  });
  for (const s of [-1, 1]) eyeWindow(pc, cx + s * 23, 42, 4.8, o.wall[0], ['#4c2f33', '#6e4438', '#d9a66c', '#fbe8bf']);
  // tabela: iki gözün arasında, burun yerine
  const board = (y0: number) => { pc.rect(cx - 13, y0, 26, 15, R.wood[1]); pc.rect(cx - 12, y0 + 1, 24, 13, '#f3dcae'); pc.hline(cx - 12, cx + 11, y0 + 1, '#fff0cc'); pc.hline(cx - 12, cx + 11, y0 + 13, '#c9a070'); };
  board(35);
  if (o.goods === 'cafe') {
    // dumanı balık olan fincan
    pc.rect(cx - 5, 42, 9, 5, '#e4634a'); pc.hline(cx - 5, cx + 3, 42, '#f59a78'); pc.hline(cx - 4, cx + 2, 47, '#a83c48'); pc.vline(cx + 5, 43, 45, '#e4634a'); pc.px(cx + 4, 43, '#e4634a'); pc.px(cx + 4, 45, '#e4634a');
    for (const [x, y] of [[-3, 40], [-2, 39], [-3, 38], [1, 40], [2, 39], [1, 38]]) pc.px(cx + x, y, '#a5836f');
  } else {
    pc.ellipse(cx - 1, 42.5, 7, 3.6, '#4470a0'); pc.ellipse(cx - 2, 41.6, 5.6, 2.2, '#7fb0d0'); pc.px(cx - 5, 41, INK);
    for (const [x, y] of [[6, 41], [7, 40], [8, 39], [6, 43], [7, 44], [8, 45], [7, 42], [8, 40], [8, 44]]) pc.px(cx + x, y, '#4470a0');
  }
  // vitrin ve kapı
  pc.rect(12, 60, 40, 24, R.wood[1]); pc.rect(13, 61, 38, 22, '#fff3dc'); glass(pc, 14, 62, 36, 20); pc.vline(32, 62, 81, '#fff3dc');
  pc.rect(14, 77, 36, 5, R.wood[2]); pc.hline(14, 49, 77, R.wood[4]);
  if (o.goods === 'cafe') {
    for (const [x, c, l, t] of [[17, '#f3b3c0', '#fcdcdc', '#e4536a'], [26, '#8e5f4c', '#c99c78', '#fff3e0'], [36, '#ffe08a', '#fff6d0', '#e4634a'], [44, '#b58be0', '#ded0f8', '#fff3e0']] as const) { pc.rect(x, 73, 6, 4, c); pc.hline(x, x + 5, 73, l); pc.px(x + 2, 71, t); pc.px(x + 3, 72, t); pc.px(x + 2, 72, t); pc.hline(x - 1, x + 6, 77, '#fbf0dc'); }
  } else {
    for (const [x, y, c, l] of [[16, 73, '#6f93b4', '#c4dcea'], [25, 74, '#e4825a', '#ffc79a'], [36, 73, '#8a9cc0', '#d6e0f0'], [43, 74, '#6f93b4', '#c4dcea']] as const) { pc.ellipse(x + 3, y + 1.5, 3.6, 1.9, c); pc.hline(x + 1, x + 4, y, l); pc.px(x + 7, y, c); pc.px(x + 7, y + 3, c); pc.px(x + 1, y + 1, INK); }
    for (const x of [22, 40]) { pc.vline(x, 62, 65, '#8a7a88'); pc.rect(x - 1, 66, 3, 6, '#7f9db8'); pc.px(x, 72, '#7f9db8'); pc.px(x - 1, 73, '#7f9db8'); pc.px(x + 1, 73, '#7f9db8'); pc.px(x - 1, 67, '#d6e4ee'); }
  }
  arcDoor(pc, 65, base - 1, { ramp: o.door, sign: o.goods === 'fish' ? 'fish' : 'heart', w: 15, h: 24, stone: false });
  awning(pc, 9, 78, 51, 8, o.stripe, undefined, 7);
  return pc;
}
function cafe(): PixelCanvas {
  const pc = shopfront({ wall: ['#1f4d5c', '#2f7077', '#418f94', '#5aa8a4'], roof: SEA, cover: 'scale', stripe: CORAL, door: ['#7e4a24', '#a8692e', '#d1923e'], goods: 'cafe' });
  ivyOn(pc, [[10, 40, 5, 5], [9, 50, 4, 5], [12, 32, 5, 3]], 33);
  softOutline(pc);
  return pc;
}
function fishShop(): PixelCanvas {
  const pc = shopfront({ wall: ['#b89584', '#d9bd9c', '#efdcb9', '#faf0d6'], roof: R.tile, cover: 'tube', stripe: NAVY, door: ['#264a5c', '#336775', '#478a8f'], goods: 'fish' });
  softOutline(pc);
  return pc;
}

/** Veteriner: bembeyaz duvar, bir kulağı yara bantlı */
function vet(): PixelCanvas {
  const pc = new PixelCanvas(86, 92), cx = 43, base = 87;
  plasterWall(pc, 11, 75, 46, base, { ramp: WHITE, eave: 53, seed: 71 });
  for (const x of [10, 73]) beam(pc, x, 48, 3, 34, SEA);
  const roof: Roof = { ramp: SEA, cx, half: 40 };
  layer(pc, INK, '#1f3f4c', (l) => {
    ears(l, cx, 3, 34, 27, 6, (x, y) => roofColor(x, y, roof));
    roofBody(l, roof, 22, 53, (y) => 23 + 16 * Math.pow((y - 22) / 31, 1.2));
    // sağ kulakta çapraz yara bandı
    for (let i = -6; i <= 6; i++) for (let j = -2; j <= 2; j++) { const x = cx + 21 + i, y = 16 + Math.round(i * 0.5) + j; if (l.alpha(x, y)) l.px(x, y, Math.abs(j) === 2 ? '#d9a887' : Math.abs(i) < 3 ? '#fbe6d0' : '#f3c9a8'); }
    l.px(cx + 20, 16, '#d9a887'); l.px(cx + 22, 17, '#d9a887');
    for (const s of [-1, 1]) eyeWindow(l, cx + s * 14, 41, 5, SEA[0]);
    nose(l, cx, 47, SEA[0]);
  });
  // alında pati ortalı artı
  pc.circle(cx, 32, 7.6, INK); pc.circle(cx, 32, 6.6, '#ffffff');
  pc.rect(cx - 2, 27, 4, 10, '#3fa36a'); pc.rect(cx - 5, 30, 10, 4, '#3fa36a'); paw(pc, cx - 1, 31, '#ffffff');
  arcDoor(pc, cx, base - 1, { ramp: ['#2f7a52', '#48a06a', '#6cc088'], sign: 'cross', h: 26, lamp: 1 });
  windowAt(pc, 16, 63, 12, 13, { box: 31, shutter: ['#2f7a52', '#48a06a', '#6cc088', '#a0dcae'] });
  windowAt(pc, 58, 63, 12, 13, { box: 37, shutter: ['#2f7a52', '#48a06a', '#6cc088', '#a0dcae'], cat: '#f0a860' });
  softOutline(pc);
  return pc;
}

/** Baca dumanının çıktığı yer: alt orta noktaya göre */
export const CHIMNEY_TOPS: Record<string, { dx: number; top: number }> = {
  house_home: { dx: -38, top: 88 },
  house_blue: { dx: 0, top: 79 },
  house_brown: { dx: 33, top: 77 },
  house_green: { dx: -26, top: 73 },
};

export function renderHouses(): Record<string, PixelCanvas> {
  return {
    house_home: home(),
    house_blue: twinPeak(),
    house_brown: timbered(),
    house_purple: yarnShop(),
    house_green: sleepy(),
    house_teal: cafe(),
    house_shop: fishShop(),
    house_vet: vet(),
  };
}
