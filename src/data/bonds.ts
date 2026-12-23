/** Bir dostla bağın en yüksek kademesi */
export const BOND_MAX = 5;
/** Bağın bir kademe artması için gereken sevme sayısı (kedi başına günde bir) */
export const PETS_PER_BOND = 3;

/** Bağ kademesinin açtığı şey (kart ve pencerelerde gösterilir) */
export const BOND_PERKS: Record<number, string> = {
  1: 'Bahçende dolaşır.',
  2: 'Sevince sana mama hediye eder.',
  3: 'Kırmızı kurdele takar, hediyesi büyür.',
  4: 'Artık hastalanmaz, ilaç da getirir.',
  5: 'Altın kurdele takar, en büyük hediyeyi verir.',
};

/** Bu kademeden sonra kedi hastalanmaz */
export const BOND_HEALTHY = 4;

export function giftFor(bond: number): { food: number; remedy: boolean } {
  return { food: [0, 0, 1, 2, 2, 3][Math.min(bond, BOND_MAX)], remedy: bond >= 4 };
}

/** Kurdele rengi (yoksa null) */
export function ribbonFor(bond: number): string | null {
  return bond >= 5 ? '#f4c430' : bond >= 3 ? '#e8304a' : null;
}

/** Dost bir kedi sokakta kaç güvenle karşılar */
export function friendTrust(bond: number): number {
  return Math.min(95, 50 + 10 * bond);
}
