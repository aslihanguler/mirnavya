import { CATS } from '../data/cats';
import { BOND_MAX, PETS_PER_BOND } from '../data/bonds';
import { SET_BY_ID, SETS, type SetDef, type SetId } from '../data/collections';
import type { FoodId } from '../data/foods';
import type { RemedyId } from '../data/health';
import { dailyRation, hasUnlock, levelInfo, type UnlockId } from '../data/levels';
import { deviceLang, type Lang } from '../i18n';

/** Oyunun ilk adından kalma: değişirse telefonlardaki kayıtlar kaybolur */
const KEY = 'kedi-kasabasi-save-v1';

export interface FriendInfo {
  /** Dost olunan gün */
  since: number;
  /** Aynı türle tekrar dost olunca artan bağ seviyesi */
  bond: number;
  /** Sonraki kademeye doğru sevme sayısı ve en son sevildiği gün */
  pets?: number;
  petDay?: number;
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
  /** Toplam tecrübe puanı (seviye bundan hesaplanır) */
  xp: number;
  /** Tamamlanan koleksiyonlar: ödül penceresinin gösterildiği gün */
  sets: Partial<Record<SetId, number>>;
  hints: Record<string, boolean>;
  settings: { sound: boolean; music: boolean; lang: Lang };
}

function fresh(): SaveData {
  return {
    version: 1,
    day: 1,
    friends: {},
    seen: {},
    trust: {},
    fed: {},
    pantry: dailyRation(1),
    totalFed: 0,
    medkit: { surup: 0, damla: 0, bandaj: 0 },
    vetDay: 0,
    healed: {},
    totalHealed: 0,
    xp: 0,
    sets: {},
    hints: {},
    settings: { sound: true, music: true, lang: deviceLang() },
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
        // dil seçeneğinden önceki kayıtlar Türkçe oynanıyordu
        settings: { ...base.settings, lang: 'tr', ...(parsed.settings ?? {}) },
        medkit: { ...base.medkit, ...(parsed.medkit ?? {}) },
      };
      // eski sürümlerde bağ sınırsızdı
      for (const f of Object.values(this.data.friends)) f.bond = Math.min(BOND_MAX, f.bond);
      // seviye sisteminden önceki kayıtlar: eski ilerlemeden XP hesapla
      if (parsed.xp === undefined) {
        const d = this.data;
        d.xp = Object.keys(d.friends).length * 40 + d.totalFed * 5 + d.totalHealed * 15 + Object.keys(d.seen).length * 5;
      }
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
      f.bond = Math.min(BOND_MAX, f.bond + 1);
      return false;
    }
    this.data.friends[key] = { since: this.data.day, bond: 1 };
    this.data.seen[key] ??= this.data.day;
    return true;
  }

  /** Bahçedeki dostu sev (günde bir); bağ kademesi arttıysa true */
  pet(key: string): boolean {
    const f = this.data.friends[key];
    f.petDay = this.data.day;
    if (f.bond >= BOND_MAX) return false;
    f.pets = (f.pets ?? 0) + 1;
    if (f.pets < PETS_PER_BOND) return false;
    f.pets = 0;
    f.bond++;
    return true;
  }

  setProgress(id: SetId): { have: number; total: number } {
    const cats = SET_BY_ID[id].cats;
    return { have: cats.filter((k) => this.isFriend(k)).length, total: cats.length };
  }

  /** Koleksiyon tamam mı? (ödülü kalıcı olarak etkin) */
  hasSet(id: SetId): boolean {
    return SET_BY_ID[id].cats.every((k) => this.isFriend(k));
  }

  /** Tamamlanmış ama henüz kutlanmamış koleksiyonlar */
  claimSets(): SetDef[] {
    const done = SETS.filter((s) => !this.data.sets[s.id] && this.hasSet(s.id));
    for (const s of done) this.data.sets[s.id] = this.data.day;
    return done;
  }

  /** Koleksiyon ödülü dahil günlük tayın */
  ration(level = this.level): Record<FoodId, number> {
    const r = dailyRation(level);
    if (this.hasSet('yaygin')) {
      r.tavuk += 2;
      r.ton += 1;
    }
    return r;
  }

  get level(): number {
    return levelInfo(this.data.xp).level;
  }

  has(id: UnlockId): boolean {
    return hasUnlock(this.level, id);
  }

  /** XP ekler; seviye atladıysa yeni seviyeyi döndürür */
  addXp(n: number): number | null {
    const before = this.level;
    this.data.xp += n;
    const after = this.level;
    return after > before ? after : null;
  }

  /** Yeni güne geç: kileri seviyeye göre doldur */
  nextDay(): void {
    this.data.day++;
    const ration = this.ration();
    const stack = this.hasSet('azgorulen');
    for (const k of Object.keys(ration) as FoodId[]) {
      const left = this.data.pantry[k] ?? 0;
      // Büyük Kiler: artan mama birikir, ama en çok üç günlük
      this.data.pantry[k] = Math.max(left, stack ? Math.min(left + ration[k], ration[k] * 3) : ration[k]);
    }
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
