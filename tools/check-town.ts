/*
 * Yerleşim denetimi: her kedi noktası boşta mı, yürüyerek varılabiliyor mu ve
 * önündeki dekorların arkasında kaybolmuyor mu? Sorun varsa en yakın iyi yeri önerir.
 * Çalıştırmak için: npm run check-town
 */
import { renderProps } from '../src/art/props';
import { renderQuarterProps } from '../src/art/quarters';
import { isWater, TILE } from '../src/art/tiles';
import { MAP_H, MAP_W } from '../src/config';
import { buildTown } from '../src/world/town';

const town = buildTown();
const art = { ...renderProps(), ...renderQuarterProps() };
const W = MAP_W * TILE, H = MAP_H * TILE;
/** Görüntünün örtülen payı bunu geçerse kedi fark edilmez */
const MAX_HIDDEN = 0.3;

for (const p of town.props) if (!art[p.key]) throw new Error('Eksik doku: ' + p.key);

const water = (x: number, y: number) => isWater(town.tiles[Math.floor(y / TILE)]?.[Math.floor(x / TILE)] ?? 11);
/** Ayak kutusu (en × boy) engele değmiyor mu? */
const free = (x: number, y: number, hw: number, h: number) =>
  x - hw >= 0 && y - h >= 0 && x + hw < W && y < H && !water(x - hw, y) && !water(x + hw - 1, y) && !water(x, y - h) &&
  !town.blockers.some((b) => x + hw > b.x && x - hw < b.x + b.w && y > b.y && y - h < b.y + b.h);

/** Önündeki dekorların, kedinin kapladığı alandan sakladığı pay */
function hidden(x: number, y: number): number {
  let n = 0, all = 0;
  for (let j = 1; j <= 13; j++)
    for (let i = -8; i < 8; i++) {
      all++;
      if (town.props.some((p) => {
        const a = art[p.key];
        if (p.key === 'pond' || (p.depth ?? p.y) <= y) return false;
        return a.alpha(Math.floor(x + i - (p.x - a.w / 2)), Math.floor(y - j - (p.y - a.h))) === 255;
      })) n++;
    }
  return n / all;
}

// başlangıçtan yürüyerek varılan yerler (4 piksellik ızgara)
const G = 4, gw = W / G, gh = H / G;
const seen = new Uint8Array(gw * gh);
const open = (gx: number, gy: number) => gx >= 0 && gy >= 0 && gx < gw && gy < gh && free(gx * G, gy * G, 4, 4);
const queue = [[Math.round(town.start.x / G), Math.round(town.start.y / G)]];
seen[queue[0][1] * gw + queue[0][0]] = 1;
while (queue.length) {
  const [x, y] = queue.pop()!;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = x + dx, ny = y + dy;
    if (!open(nx, ny) || seen[ny * gw + nx]) continue;
    seen[ny * gw + nx] = 1;
    queue.push([nx, ny]);
  }
}
const reach = (x: number, y: number) => {
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (seen[(Math.round(y / G) + j) * gw + Math.round(x / G) + i]) return true;
  return false;
};

function problem(x: number, y: number): string | null {
  // oyunun kendi doğma denetimiyle aynı pay (GameScene.isFree)
  if (water(x, y) || town.blockers.some((b) => x > b.x - 5 && x < b.x + b.w + 5 && y > b.y - 2 && y < b.y + b.h + 3)) return 'engelin içinde';
  if (!reach(x, y)) return 'yürüyerek varılamıyor';
  const h = hidden(x, y);
  return h > MAX_HIDDEN ? `%${Math.round(h * 100)} gizli` : null;
}

let bad = 0;
const points = [
  ...town.spawns.map((s) => ({ ...s, name: s.zone })),
  ...town.homeSpots.map((s) => ({ ...s, name: 'bahçe dostu' })),
  { ...town.start, name: 'başlangıç' },
];
for (const p of points) {
  const why = problem(p.x, p.y);
  if (!why) continue;
  bad++;
  let tip = 'yok';
  search: for (let r = 4; r <= 64; r += 4)
    for (let a = 0; a < 24; a++) {
      const x = Math.round(p.x + Math.cos((a / 24) * Math.PI * 2) * r), y = Math.round(p.y + Math.sin((a / 24) * Math.PI * 2) * r);
      const z = town.zones.find((q) => x >= q.rect.x && x < q.rect.x + q.rect.w && y >= q.rect.y && y < q.rect.y + q.rect.h)?.zone;
      const zone = town.zones.find((q) => p.x >= q.rect.x && p.x < q.rect.x + q.rect.w && p.y >= q.rect.y && p.y < q.rect.y + q.rect.h)?.zone;
      if (z === zone && !problem(x, y) && hidden(x, y) < 0.05) { tip = `${x}, ${y}`; break search; }
    }
  console.log(`${p.name} (${p.x}, ${p.y}): ${why} → öneri ${tip}`);
}
const doors = [town.door, town.vetDoor].filter((d) => !reach(d.x, d.y + 6));
if (doors.length) console.log('Varılamayan kapı:', doors);
console.log(bad || doors.length ? `${bad} nokta düzeltilmeli` : `${points.length} noktanın hepsi uygun`);
if (bad || doors.length) process.exitCode = 1;
