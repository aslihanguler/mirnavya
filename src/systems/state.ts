import type { FoodId } from '../data/foods';
import type { RemedyId } from '../data/health';

/** Sanal joystick'in o anki değeri (UI sahnesi yazar, oyun sahnesi okur) */
export const joystick = { x: 0, y: 0, mag: 0 };

/** Sahneler arası paylaşılan anlık oyun durumu (kaydedilmez) */
export const runtime = {
  minutes: 0,
  nearDoor: false,
  crouching: false,
  sneaking: false,
  foodSel: 'kuru' as FoodId,
  /** Gün ışığı rengi (MULTIPLY katmanı için) */
  tint: 0xffffff,
  locked: false,
  nearVet: false,
  riding: false,
  /** Pışpış'ın tekrar kullanılabilmesine kalan saniye */
  callCooldown: 0,
  /** Yakında, bugün henüz sevilmemiş bir bahçe dostu var mı */
  pet: false,
  /** Yakındaki tedavi edilebilir hasta kedi (yoksa null) */
  heal: null as null | { name: string; remedy: RemedyId; has: boolean },
};

/** Çentikli telefonlar için güvenli alan (CSS pikseli) */
export function safeInsets(): { t: number; r: number; b: number; l: number } {
  const el = document.getElementById('safe-probe');
  if (!el) return { t: 0, r: 0, b: 0, l: 0 };
  const cs = getComputedStyle(el);
  return {
    t: parseFloat(cs.paddingTop) || 0,
    r: parseFloat(cs.paddingRight) || 0,
    b: parseFloat(cs.paddingBottom) || 0,
    l: parseFloat(cs.paddingLeft) || 0,
  };
}
