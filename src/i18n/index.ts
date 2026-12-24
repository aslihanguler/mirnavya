import { FOOD_ORDER, type FoodId } from '../data/foods';
import { de } from './de';
import { en } from './en';
import { tr, type Texts } from './tr';

export type Lang = 'tr' | 'en' | 'de';

const TEXTS: Record<Lang, Texts> = { tr, en, de };

/** Seçim listesinde her dil kendi adıyla yazılır */
export const LANGS: { id: Lang; name: string }[] = [
  { id: 'tr', name: 'Türkçe' },
  { id: 'en', name: 'English' },
  { id: 'de', name: 'Deutsch' },
];

/** Seçili dil ve metinleri. Metni bir değişkende saklama, her seferinde L üzerinden oku: dil oyun sırasında değişebilir */
export let lang: Lang = 'tr';
export let L: Texts = tr;

export function setLang(id: Lang): void {
  lang = TEXTS[id] ? id : 'en';
  L = TEXTS[lang];
  document.documentElement.lang = lang;
  document.title = L.title;
}

/** Cihazın dillerinden desteklenen ilki; hiçbiri yoksa İngilizce */
export function deviceLang(): Lang {
  for (const tag of [...(navigator.languages ?? []), navigator.language ?? '']) {
    const hit = LANGS.find((l) => tag.toLowerCase().startsWith(l.id));
    if (hit) return hit.id;
  }
  return 'en';
}

/** "10 kuru · 4 yaş · 2 tavuk · 1 ton" */
export function foodLine(amounts: Record<FoodId, number>, sep = ' · ', ids = FOOD_ORDER): string {
  return ids.map((f) => `${amounts[f]} ${L.foodShort[f]}`).join(sep);
}
