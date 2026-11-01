import { CATS } from '../data/cats';
import { dailyRation, type FoodId } from '../data/foods';
import type { RemedyId } from '../data/health';

const KEY = 'kedi-kasabasi-save-v1';

export interface FriendInfo {
  /** Dost olunan gün */
  since: number;
  /** Aynı türle tekrar dost olunca artan bağ seviyesi */
  bond: number;
}

export interface SaveData {
  version: 1;
  day: number;
  friends: Record<string, FriendInfo>;
  /** Türün ilk görüldüğü gün */
  seen: Record<string, number>;
  /** Tür başına hatırlanan güven (0-100) */
  trust: Record<string, number>;
  fed: Record<string, number>;
  pantry: Record<FoodId, number>;
  totalFed: number;
  /** İlaç çantası */
  medkit: Record<RemedyId, number>;
  /** Veterinerden en son ilaç alınan gün */
  vetDay: number;
  /** Tür başına iyileştirme sayısı */
  healed: Record<string, number>;
  totalHealed: number;
  hints: Record<string, boolean>;
  settings: { sound: boolean; music: boolean };
}

function fresh(): SaveData {
  return {
    version: 1,
    day: 1,
    friends: {},
    seen: {},
    trust: {},
    fed: {},
    pantry: dailyRation(0),
    totalFed: 0,
    medkit: { surup: 0, damla: 0, bandaj: 0 },
    vetDay: 0,
    healed: {},
    totalHealed: 0,
    hints: {},
    settings: { sound: true, music: true },
  };
}

class SaveManager {
  data: SaveData = fresh();

  load(): boolean {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      const base = fresh();
      this.data = {
        ...base,
        ...parsed,
        settings: { ...base.settings, ...(parsed.settings ?? {}) },
        medkit: { ...base.medkit, ...(parsed.medkit ?? {}) },
      };
      return true;
    } catch {
      return false;
    }
  }

  persist(): void {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.data));
    } catch {
      /* gizli sekme vb. — kayıt olmadan da oyun oynanabilir */
    }
  }

  hasSave(): boolean {
    try {
      return !!localStorage.getItem(KEY);
    } catch {
      return false;
    }
  }

  reset(): void {
    const settings = this.data.settings;
    this.data = fresh();
    this.data.settings = settings;
    this.persist();
  }

  get friendCount(): number {
    return Object.keys(this.data.friends).length;
  }

  isFriend(key: string): boolean {
    return !!this.data.friends[key];
  }

  markSeen(key: string): boolean {
    if (this.data.seen[key]) return false;
    this.data.seen[key] = this.data.day;
    return true;
  }

  addFriend(key: string): boolean {
    const f = this.data.friends[key];
    if (f) {
      f.bond++;
      return false;
    }
    this.data.friends[key] = { since: this.data.day, bond: 1 };
    this.data.seen[key] ??= this.data.day;
    return true;
  }

  /** Yeni güne geç: kileri doldur */
  nextDay(): void {
    this.data.day++;
    const ration = dailyRation(this.friendCount);
    for (const k of Object.keys(ration) as FoodId[]) this.data.pantry[k] = Math.max(this.data.pantry[k] ?? 0, ration[k]);
  }

  hint(id: string): boolean {
    if (this.data.hints[id]) return false;
    this.data.hints[id] = true;
    return true;
  }

  get completion(): { friends: number; seen: number; total: number } {
    return { friends: this.friendCount, seen: Object.keys(this.data.seen).length, total: CATS.length };
  }
}

export const save = new SaveManager();
