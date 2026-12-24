export type FoodId = 'kuru' | 'yas' | 'tavuk' | 'ton';

export interface FoodDef {
  id: FoodId;
  /** Bir porsiyonun kazandırdığı temel güven puanı */
  value: number;
  color: string;
  color2: string;
}

export const FOODS: Record<FoodId, FoodDef> = {
  kuru: { id: 'kuru', value: 18, color: '#b9783e', color2: '#8a5226' },
  yas: { id: 'yas', value: 28, color: '#d98a7a', color2: '#b0604f' },
  tavuk: { id: 'tavuk', value: 34, color: '#f0d6a8', color2: '#d4b07a' },
  ton: { id: 'ton', value: 45, color: '#e8a0a0', color2: '#c07070' },
};

export const FOOD_ORDER: FoodId[] = ['kuru', 'yas', 'tavuk', 'ton'];
