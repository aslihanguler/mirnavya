import type { Rng } from '../art/color';
import { DAY_END, DAY_START } from '../config';
import { CAT_BY_KEY, CATS, RARITY_UNLOCK, type CatDef, type Rarity, type Zone } from '../data/cats';
import { AILMENT_IDS, SICK_CHANCE_WILD, type AilmentId } from '../data/health';
import type { SpawnPoint, Town } from '../world/town';
import { save } from './save';

export interface CatSpawn {
  def: CatDef;
  x: number;
  y: number;
  zone: Zone;
  /** Kedinin ortada olduğu saat aralığı (dakika) */
  start: number;
  end: number;
  ailment?: AilmentId;
}

const RARITY_WEIGHT: Record<Rarity, number> = { 1: 40, 2: 22, 3: 10, 4: 4, 5: 1.6 };

function timeWindow(def: CatDef, rng: Rng): [number, number] {
  switch (def.time) {
    case 'morning':
      return [DAY_START, 12 * 60 + rng.int(0, 60)];
    case 'day':
      return [10 * 60 + rng.int(0, 60), 17 * 60];
    case 'evening':
      return [16 * 60 + rng.int(0, 60), DAY_END + 30];
    default: {
      if (rng.chance(0.55)) return [DAY_START, DAY_START + rng.int(6, 10) * 60];
      const s = DAY_START + rng.int(2, 7) * 60;
      return [s, Math.min(DAY_END + 30, s + rng.int(4, 8) * 60)];
    }
  }
}

function weightedPick<T>(items: T[], weight: (t: T) => number, rng: Rng): T {
  const total = items.reduce((s, t) => s + weight(t), 0);
  let r = rng.next() * total;
  for (const t of items) {
    r -= weight(t);
    if (r <= 0) return t;
  }
  return items[items.length - 1];
}

export function planDay(day: number, town: Town, rng: Rng): CatSpawn[] {
  const friends = save.friendCount;
  // harita büyüdü (üç mahalle): daha çok kedi
  const count = Math.min(town.spawns.length, 15 + Math.min(6, Math.floor(friends / 3)) + Math.min(4, Math.floor(day / 3)));
  const out: CatSpawn[] = [];
  const chosen = new Set<string>();

  // İlk gün: evin hemen önünde iki cana yakın kedi (öğretici)
  if (day === 1) {
    const first = [
      { key: 'tekir', x: 4, y: 15 },
      { key: 'sarman', x: 14, y: 19 },
    ];
    for (const f of first) {
      const def = CAT_BY_KEY[f.key];
      out.push({ def, x: f.x * 16 + 8, y: f.y * 16 + 8, zone: 'street', start: DAY_START, end: DAY_END + 30 });
      chosen.add(def.key);
    }
  }

  // Uğur Feneri: nadir kedilerin seçilme ağırlığı iki katına çıkar
  const luck = save.hasSet('cin') ? 2 : 1;
  const unlocked = CATS.filter((c) => friends >= RARITY_UNLOCK[c.rarity]);
  const tryPoint = (p: SpawnPoint): void => {
    if (out.some((s) => Math.hypot(s.x - p.x, s.y - p.y) < 48)) return;
    const pool = unlocked.filter((c) => !chosen.has(c.key) && c.zones.includes(p.zone));
    if (!pool.length) return;
    const def = weightedPick(
      pool,
      (c) => RARITY_WEIGHT[c.rarity] * (c.rarity >= 3 ? luck : 1) * (save.isFriend(c.key) ? 0.35 : 1) * (save.data.seen[c.key] ? 1 : 1.4),
      rng,
    );
    chosen.add(def.key);
    const [start, end] = timeWindow(def, rng);
    // ilk gün öğretici olsun diye hasta kedi yok
    const ailment = day >= 2 && rng.chance(SICK_CHANCE_WILD) ? rng.pick(AILMENT_IDS) : undefined;
    out.push({ def, x: p.x, y: p.y, zone: p.zone, start, end, ailment });
  };
  const points = rng.shuffle([...town.spawns]);
  // her mahallede her gün en az iki kedi olsun
  for (const z of ['turk', 'cin', 'rus'] as Zone[]) points.filter((p) => p.zone === z).slice(0, 2).forEach(tryPoint);
  for (const p of points) {
    if (out.length >= count) break;
    tryPoint(p);
  }

  // Sabah boş kalmasın: en az 5 kedi gün başında ortada olsun
  const early = out.filter((s) => s.start <= DAY_START).length;
  for (const s of out.filter((s) => s.start > DAY_START && !s.def.time).slice(0, Math.max(0, 5 - early))) s.start = DAY_START;
  return out;
}

/** Bahçede dolaşacak dost kediler: sevilmeye başlanan kedi, bağı artana kadar bahçede kalır */
export function pickYardFriends(rng: Rng): CatDef[] {
  const inProgress = (k: string) => (save.data.friends[k].pets ? 1 : 0);
  const keys = rng.shuffle(Object.keys(save.data.friends)).sort((a, b) => inProgress(b) - inProgress(a));
  return keys.map((k) => CAT_BY_KEY[k]).filter(Boolean);
}
