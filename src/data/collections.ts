import { CATS, type CatDef } from './cats';

export type SetId = 'yaygin' | 'azgorulen' | 'nadir' | 'efsane' | 'turk' | 'cin' | 'rus' | 'tum';

/** Adı, ödülü ve etkisi: L.sets[id] */
export interface SetDef {
  id: SetId;
  cats: string[];
}

const keys = (f: (c: CatDef) => boolean): string[] => CATS.filter(f).map((c) => c.key);
const QUARTERS = ['turk', 'cin', 'rus'];
const inTown = (c: CatDef): boolean => !c.zones.some((z) => QUARTERS.includes(z));

/** Tamamlanınca kalıcı ödül veren koleksiyonlar */
export const SETS: SetDef[] = [
  { id: 'yaygin', cats: keys((c) => inTown(c) && c.rarity === 1) },
  { id: 'azgorulen', cats: keys((c) => inTown(c) && c.rarity === 2) },
  { id: 'nadir', cats: keys((c) => inTown(c) && c.rarity === 3) },
  { id: 'efsane', cats: keys((c) => inTown(c) && c.rarity >= 4) },
  { id: 'turk', cats: keys((c) => c.zones.includes('turk')) },
  { id: 'cin', cats: keys((c) => c.zones.includes('cin')) },
  { id: 'rus', cats: keys((c) => c.zones.includes('rus')) },
  { id: 'tum', cats: CATS.map((c) => c.key) },
];

export const SET_BY_ID = Object.fromEntries(SETS.map((s) => [s.id, s])) as Record<SetId, SetDef>;
