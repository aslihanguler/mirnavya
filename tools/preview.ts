import { CATS } from '../src/data/cats';
import { L } from '../src/i18n';
import { renderCatSheet, CAT_W, CAT_H, CAT_FRAMES } from '../src/art/catSprite';

const out = document.getElementById('out')!;
const q = new URLSearchParams(location.search);
const S = Number(q.get('s') ?? 4);
const ids = q.get('ids')?.split(',').map(Number);
const only = new URLSearchParams(location.search).get('frames');
for (const def of CATS.filter((c) => !ids || ids.includes(c.id))) {
  const sheet = renderCatSheet(def).toCanvas();
  const n = only ? CAT_FRAMES.length : 1;
  const c = document.createElement('canvas');
  c.width = CAT_W * n * S; c.height = CAT_H * S;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sheet, 0, 0, CAT_W * n, CAT_H, 0, 0, CAT_W * n * S, CAT_H * S);
  const d = document.createElement('div'); d.className = 'c';
  d.appendChild(c); d.appendChild(document.createTextNode(def.id + ' ' + L.cats[def.key].name));
  out.appendChild(d);
}
