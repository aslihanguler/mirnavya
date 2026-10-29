export type FoodId = 'kuru' | 'yas' | 'tavuk' | 'ton';

export interface FoodDef {
  id: FoodId;
  name: string;
  /** Yönelme hâli: "... bayılır" cümlesi için */
  dative: string;
  /** Bir porsiyonun kazandırdığı temel güven puanı */
  value: number;
  color: string;
  color2: string;
}

export const FOODS: Record<FoodId, FoodDef> = {
  kuru: { id: 'kuru', name: 'Kuru Mama', dative: 'kuru mamaya', value: 18, color: '#b9783e', color2: '#8a5226' },
  yas: { id: 'yas', name: 'Yaş Mama', dative: 'yaş mamaya', value: 28, color: '#d98a7a', color2: '#b0604f' },
  tavuk: { id: 'tavuk', name: 'Haşlanmış Tavuk', dative: 'haşlanmış tavuğa', value: 34, color: '#f0d6a8', color2: '#d4b07a' },
  ton: { id: 'ton', name: 'Ton Balığı', dative: 'ton balığına', value: 45, color: '#e8a0a0', color2: '#c07070' },
};

export const FOOD_ORDER: FoodId[] = ['kuru', 'yas', 'tavuk', 'ton'];

/** Her sabah kilere gelen mama — dost sayısı arttıkça büyür */
export function dailyRation(friendCount: number): Record<FoodId, number> {
  return {
    kuru: 10 + 2 * Math.floor(friendCount / 5),
    yas: 4 + Math.floor(friendCount / 5),
    tavuk: 2 + Math.floor(friendCount / 8),
    ton: 1 + Math.floor(friendCount / 8),
  };
}
