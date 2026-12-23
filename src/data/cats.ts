import type { FoodId } from './foods';

export type Rarity = 1 | 2 | 3 | 4 | 5;
export type Zone = 'yard' | 'park' | 'street' | 'market' | 'alley' | 'harbor' | 'turk' | 'cin' | 'rus';
export type TimePref = 'any' | 'morning' | 'day' | 'evening';
export type Personality = 'cesur' | 'utangac' | 'tembel' | 'oyuncu' | 'merakli' | 'obur';
export type Pattern =
  | 'solid' | 'tabby' | 'classic' | 'spotted' | 'bengal' | 'ticked' | 'bicolor' | 'tuxedo' | 'van'
  | 'calico' | 'tortie' | 'point' | 'mitted' | 'snowshoe' | 'hairless' | 'cow' | 'roan' | 'toyger' | 'panda' | 'shaded';

export interface CatShape {
  ears?: 'normal' | 'big' | 'fold' | 'tuft';
  hair?: 'short' | 'long' | 'curly' | 'none';
  tail?: 'normal' | 'fluffy' | 'bob' | 'none';
  legs?: 'normal' | 'short' | 'long';
  size?: 'normal' | 'big';
  /** Vücut tipi: ince uzun ya da tombul yanaklı */
  build?: 'slim' | 'chubby';
  /** Aslan yelesi */
  mane?: boolean;
  /** Beyaz tüyde susam benekleri */
  sesame?: boolean;
  flatFace?: boolean;
}

export interface CatColors {
  base: string;
  dark?: string;
  light?: string;
  point?: string;
  eyes: string;
  /** Farklı renkli gözler (sağ göz) */
  eyes2?: string;
  nose?: string;
  outline?: string;
  mane?: string;
}

export interface CatDef {
  id: number;
  key: string;
  name: string;
  desc: string;
  rarity: Rarity;
  pattern: Pattern;
  overlay?: 'tabby';
  colors: CatColors;
  shape?: CatShape;
  zones: Zone[];
  time?: TimePref;
  fav: FoodId;
  personality: Personality;
}

export const RARITY_NAMES: Record<Rarity, string> = {
  1: 'Yaygın',
  2: 'Az Görülen',
  3: 'Nadir',
  4: 'Çok Nadir',
  5: 'Efsanevi',
};

export const RARITY_COLORS: Record<Rarity, string> = {
  1: '#8a9a7a',
  2: '#5a9ac8',
  3: '#a86ad0',
  4: '#e0903a',
  5: '#e8c040',
};

/** Bu nadirlik seviyesindeki kedilerin görünmeye başlaması için gereken dost sayısı */
export const RARITY_UNLOCK: Record<Rarity, number> = { 1: 0, 2: 2, 3: 6, 4: 14, 5: 24 };

export const ZONE_NAMES: Record<Zone, string> = {
  yard: 'Bahçeler',
  park: 'Park',
  street: 'Sokaklar',
  market: 'Pazar Meydanı',
  alley: 'Ara Sokaklar',
  harbor: 'Liman',
  turk: 'Türk Mahallesi',
  cin: 'Çin Mahallesi',
  rus: 'Rus Mahallesi',
};

export const PERSONALITY_NAMES: Record<Personality, string> = {
  cesur: 'Cesur',
  utangac: 'Utangaç',
  tembel: 'Tembel',
  oyuncu: 'Oyuncu',
  merakli: 'Meraklı',
  obur: 'Obur',
};

export const TIME_NAMES: Record<TimePref, string> = {
  any: 'Gün boyu',
  morning: 'Sabahları',
  day: 'Öğlen',
  evening: 'Akşamları',
};

const BLACK = '#2f2b35';
const BLACK_OUT = '#0f0b12';

export const CATS: CatDef[] = [
  // ——— Yaygın ———
  { id: 1, key: 'tekir', name: 'Tekir', rarity: 1, pattern: 'tabby', personality: 'cesur', fav: 'kuru',
    desc: 'Sokakların klasik çizgilisi. Her köşede bir tekir vardır; meraklı ve cesurdur.',
    colors: { base: '#8f6e4c', dark: '#4a3424', light: '#dcc6a4', eyes: '#9ccc50' },
    zones: ['street', 'park', 'alley', 'market', 'harbor', 'yard'] },
  { id: 2, key: 'sarman', name: 'Sarman', rarity: 1, pattern: 'tabby', personality: 'obur', fav: 'yas',
    desc: 'Turuncu çizgili obur. Mama kabının sesini üç sokak öteden duyar.',
    colors: { base: '#e8923c', dark: '#b45a1e', light: '#f8d8a8', eyes: '#e8b040' },
    zones: ['market', 'harbor', 'street'] },
  { id: 3, key: 'komur', name: 'Kömür', rarity: 1, pattern: 'solid', personality: 'utangac', fav: 'kuru',
    desc: 'Gece kadar kara. Batıl inançlara aldırma, kalbi altın gibidir.',
    colors: { base: BLACK, light: '#3e3946', outline: BLACK_OUT, eyes: '#f0d040', nose: '#4a3a40' },
    zones: ['alley', 'street'] },
  { id: 4, key: 'pamuk', name: 'Pamuk', rarity: 1, pattern: 'solid', personality: 'tembel', fav: 'yas',
    desc: 'Bembeyaz ve tertemiz. Güneşli pervazlarda uyumayı çok sever.',
    colors: { base: '#fdf6ea', light: '#ffffff', outline: '#a08878', eyes: '#70b4ec' },
    shape: { build: 'chubby' }, zones: ['yard', 'street'] },
  { id: 5, key: 'duman', name: 'Duman', rarity: 1, pattern: 'solid', personality: 'utangac', fav: 'kuru',
    desc: 'Sessiz adımlarla dolaşan gri bir gölge. Bir an oradadır, bir an yok.',
    colors: { base: '#8e9099', light: '#a8aab2', eyes: '#e8b848' },
    zones: ['alley', 'park'] },
  { id: 6, key: 'smokin', name: 'Smokin', rarity: 1, pattern: 'tuxedo', personality: 'merakli', fav: 'tavuk',
    desc: 'Her daim davete hazır, beyaz gömlekli bir beyefendi.',
    colors: { base: BLACK, outline: BLACK_OUT, eyes: '#8cd050', nose: '#e89aa4' },
    zones: ['street', 'market'] },
  { id: 7, key: 'ucrenkli', name: 'Üç Renkli', rarity: 1, pattern: 'calico', personality: 'cesur', fav: 'yas',
    desc: 'Turuncu, siyah ve beyaz... Girdiği eve şans getirdiğine inanılır.',
    colors: { base: '#e8923c', dark: BLACK, eyes: '#e8b040' },
    zones: ['market', 'yard'] },
  { id: 8, key: 'kaplumbaga', name: 'Kaplumbağa', rarity: 1, pattern: 'tortie', personality: 'utangac', fav: 'ton',
    desc: 'Siyah-turuncu karışık tüyleri var. Biraz huysuz ama çok sadık.',
    colors: { base: '#d0782e', dark: BLACK, eyes: '#d89030' },
    zones: ['alley', 'harbor'] },
  { id: 9, key: 'gumustekir', name: 'Gümüş Tekir', rarity: 1, pattern: 'tabby', personality: 'oyuncu', fav: 'kuru',
    desc: 'Gümüş tüyleri güneşte parıldar. Kelebek kovalamaya bayılır.',
    colors: { base: '#b9bdc6', dark: '#44464f', light: '#e8eaef', eyes: '#80c860' },
    zones: ['park', 'street'] },
  { id: 10, key: 'krem', name: 'Krem', rarity: 1, pattern: 'tabby', personality: 'tembel', fav: 'yas',
    desc: 'Sütlü kahve renginde, yumuşacık bir uyku tulumu.',
    colors: { base: '#f0d8aa', dark: '#d4a46c', light: '#faecd2', eyes: '#e8a848' },
    zones: ['yard', 'park'] },
  { id: 11, key: 'saribeyaz', name: 'Sarı Beyaz', rarity: 1, pattern: 'bicolor', overlay: 'tabby', personality: 'oyuncu', fav: 'tavuk',
    desc: 'Bacaklarına beyaz çorap giymiş gibi. Balıkçı teknelerinin müdavimi.',
    colors: { base: '#e8923c', dark: '#b45a1e', eyes: '#e8b040' },
    zones: ['harbor', 'market'] },
  { id: 12, key: 'gribeyaz', name: 'Gri Beyaz', rarity: 1, pattern: 'bicolor', personality: 'merakli', fav: 'kuru',
    desc: 'Pazar esnafının sevgilisi. Tezgâhların altında şekerleme yapar.',
    colors: { base: '#7c7f88', eyes: '#e8c050' },
    zones: ['market', 'street'] },
  { id: 13, key: 'alaca', name: 'Alaca', rarity: 1, pattern: 'cow', personality: 'oyuncu', fav: 'kuru',
    desc: 'İnek desenli! Her lekesi küçük bir harita gibi.',
    colors: { base: '#f6f3ec', dark: BLACK, outline: '#5a5258', eyes: '#8cd050' },
    zones: ['park', 'harbor'] },
  { id: 14, key: 'pastel', name: 'Pastel', rarity: 1, pattern: 'calico', personality: 'tembel', fav: 'yas',
    desc: 'Üç renklinin yumuşak tonlusu: krem, mavi-gri ve beyaz.',
    colors: { base: '#f0c890', dark: '#8890a0', eyes: '#e8b848' },
    zones: ['yard', 'alley'] },

  // ——— Az Görülen ———
  { id: 15, key: 'siyam', name: 'Siyam', rarity: 2, pattern: 'point', personality: 'merakli', fav: 'yas',
    desc: 'Mavi gözleri ve konuşkan doğasıyla ünlü. Seninle sohbet etmeye bayılır.',
    colors: { base: '#f2e8d4', point: '#4a3428', eyes: '#4a98e8' },
    shape: { build: 'slim' }, zones: ['market', 'street'] },
  { id: 16, key: 'british', name: 'British Shorthair', rarity: 2, pattern: 'solid', personality: 'tembel', fav: 'kuru',
    desc: 'Tombul yanaklı, ağırbaşlı bir İngiliz. Çay saatini asla kaçırmaz.',
    colors: { base: '#7f8898', light: '#939cab', eyes: '#e89a30' },
    shape: { build: 'chubby', size: 'big' }, zones: ['yard', 'street'] },
  { id: 17, key: 'scottish', name: 'Scottish Fold', rarity: 2, pattern: 'tabby', personality: 'tembel', fav: 'yas',
    desc: 'Katlanmış kulaklarıyla küçük bir baykuşa benzer.',
    colors: { base: '#b9bdc6', dark: '#5a5d66', light: '#e4e6ea', eyes: '#e8a848' },
    shape: { ears: 'fold' }, zones: ['yard', 'market'] },
  { id: 18, key: 'iran', name: 'İran Kedisi', rarity: 2, pattern: 'solid', personality: 'tembel', fav: 'ton',
    desc: 'Uzun ipeksi tüyler, basık burun ve kraliyet tavırları.',
    colors: { base: '#f0dfc0', light: '#fffaf0', outline: '#9a8a7a', eyes: '#e88a30' },
    shape: { hair: 'long', tail: 'fluffy', flatFace: true }, zones: ['yard'] },
  { id: 19, key: 'rusmavisi', name: 'Rus Mavisi', rarity: 2, pattern: 'solid', personality: 'utangac', fav: 'tavuk',
    desc: 'Gümüşi mavi tüyleri ve zümrüt gözleriyle çekingen bir asil.',
    colors: { base: '#8090a6', light: '#9aa8bc', eyes: '#58c868' },
    zones: ['park', 'alley'] },
  { id: 20, key: 'habes', name: 'Habeş', rarity: 2, pattern: 'ticked', personality: 'oyuncu', fav: 'tavuk',
    desc: 'Antik Mısır heykellerinden fırlamış gibi. Enerjisi hiç bitmez.',
    colors: { base: '#c27c44', dark: '#7a4420', light: '#e8c49a', eyes: '#d8b040' },
    shape: { build: 'slim', ears: 'big' }, zones: ['park', 'street'] },
  { id: 21, key: 'amerikan', name: 'Amerikan Kısa Tüylü', rarity: 2, pattern: 'classic', personality: 'cesur', fav: 'kuru',
    desc: 'Gümüş girdap desenli, dost canlısı bir avcı.',
    colors: { base: '#c4c8d0', dark: '#3e4048', light: '#e8eaee', eyes: '#78c060' },
    zones: ['street', 'harbor'] },
  { id: 22, key: 'exotic', name: 'Exotic Shorthair', rarity: 2, pattern: 'solid', personality: 'tembel', fav: 'yas',
    desc: 'İran kedisinin kısa tüylü, peluş oyuncak gibi kuzeni.',
    colors: { base: '#f0b060', light: '#f8d8a0', eyes: '#e88a30' },
    shape: { build: 'chubby', flatFace: true }, zones: ['yard', 'market'] },
  { id: 23, key: 'burma', name: 'Burma', rarity: 2, pattern: 'solid', personality: 'merakli', fav: 'tavuk',
    desc: 'Saten gibi kahverengi tüyler, altın gözler. İnsanlara bayılır.',
    colors: { base: '#5e3e2c', light: '#7a5440', outline: '#241610', eyes: '#e8c040' },
    zones: ['street', 'market'] },
  { id: 24, key: 'bombay', name: 'Bombay', rarity: 2, pattern: 'solid', personality: 'utangac', fav: 'ton', time: 'evening',
    desc: 'Minyatür bir panter. Bakır gözleri akşam karanlığında parlar.',
    colors: { base: '#24212a', light: '#312d38', outline: '#0a080c', eyes: '#e88a20', nose: '#3a2a30' },
    zones: ['alley', 'street'] },
  { id: 25, key: 'chartreux', name: 'Chartreux', rarity: 2, pattern: 'solid', personality: 'cesur', fav: 'kuru',
    desc: 'Fransız manastırlarının sessiz ve hep gülümseyen kedisi.',
    colors: { base: '#8a94a6', light: '#a0aabb', eyes: '#e88a20' },
    shape: { size: 'big' }, zones: ['harbor', 'alley'] },
  { id: 26, key: 'snowshoe', name: 'Snowshoe', rarity: 2, pattern: 'snowshoe', personality: 'oyuncu', fav: 'tavuk',
    desc: 'Kar ayakkabısı giymiş gibi bembeyaz patiler.',
    colors: { base: '#f0e2c8', point: '#5a4230', eyes: '#4a98e8' },
    zones: ['yard', 'park'] },
  { id: 27, key: 'tonkinese', name: 'Tonkinese', rarity: 2, pattern: 'point', personality: 'merakli', fav: 'yas',
    desc: 'Siyam ile Burma\'nın tatlı karışımı; deniz mavisi gözler.',
    colors: { base: '#c8a07a', point: '#5a4030', eyes: '#50c8b8' },
    zones: ['market'] },
  { id: 28, key: 'oriental', name: 'Oriental', rarity: 2, pattern: 'solid', personality: 'merakli', fav: 'tavuk',
    desc: 'Kocaman kulaklar, ince bir beden ve bitmeyen bir merak.',
    colors: { base: '#5a3a2c', light: '#6e4a38', outline: '#22140e', eyes: '#70c850' },
    shape: { build: 'slim', ears: 'big' }, zones: ['market', 'street'] },

  // ——— Nadir ———
  { id: 29, key: 'mainecoon', name: 'Maine Coon', rarity: 3, pattern: 'tabby', personality: 'cesur', fav: 'ton',
    desc: 'Nazik dev. Püsküllü kulakları ve aslan yelesiyle parkın kralı.',
    colors: { mane: '#c8a070', base: '#8a6440', dark: '#3e2a1a', light: '#d8bc98', eyes: '#c8b040' },
    shape: { mane: true, size: 'big', hair: 'long', ears: 'tuft', tail: 'fluffy' }, zones: ['park', 'harbor'] },
  { id: 30, key: 'norvec', name: 'Norveç Orman Kedisi', rarity: 3, pattern: 'bicolor', overlay: 'tabby', personality: 'utangac', fav: 'tavuk',
    desc: 'Kar fırtınalarına alışkın, ağaç tırmanma ustası.',
    colors: { base: '#a8adb8', dark: '#4a4d56', eyes: '#78c060' },
    shape: { size: 'big', hair: 'long', ears: 'tuft', tail: 'fluffy' }, zones: ['park'] },
  { id: 31, key: 'ragdoll', name: 'Ragdoll', rarity: 3, pattern: 'mitted', personality: 'tembel', fav: 'yas',
    desc: 'Kucağa alınınca bez bebek gibi gevşeyiverir.',
    colors: { base: '#f2eadc', point: '#6a5444', eyes: '#4a98e8' },
    shape: { size: 'big', hair: 'long', tail: 'fluffy' }, zones: ['yard'] },
  { id: 32, key: 'bengal', name: 'Bengal', rarity: 3, pattern: 'bengal', personality: 'oyuncu', fav: 'tavuk',
    desc: 'Leopar desenli, suyla oynamaya bayılan küçük bir vahşi.',
    colors: { base: '#e0a858', dark: '#4a2c18', light: '#f4dcb0', eyes: '#88c840' },
    zones: ['park', 'harbor'] },
  { id: 33, key: 'birman', name: 'Birman', rarity: 3, pattern: 'mitted', personality: 'merakli', fav: 'yas',
    desc: 'Kutsal Birmanya kedisi. Beyaz eldivenleri efsanedir.',
    colors: { base: '#f4ead8', point: '#5a4434', eyes: '#3a88e0' },
    shape: { hair: 'long', tail: 'fluffy' }, zones: ['yard', 'market'] },
  { id: 34, key: 'devonrex', name: 'Devon Rex', rarity: 3, pattern: 'solid', personality: 'oyuncu', fav: 'ton',
    desc: 'Peri gibi kocaman kulaklar ve kıvır kıvır tüyler.',
    colors: { base: '#c8b8a8', light: '#ddd0c2', eyes: '#d8b040' },
    shape: { ears: 'big', hair: 'curly' }, zones: ['alley', 'market'] },
  { id: 35, key: 'manx', name: 'Manx', rarity: 3, pattern: 'tabby', personality: 'cesur', fav: 'ton',
    desc: 'Kuyruksuz ada kedisi. Tavşan gibi seke seke yürür.',
    colors: { base: '#e0a050', dark: '#a8601e', light: '#f4d4a4', eyes: '#e8b040' },
    shape: { tail: 'none' }, zones: ['harbor'] },
  { id: 36, key: 'bobtail', name: 'Japon Bobtail', rarity: 3, pattern: 'calico', personality: 'oyuncu', fav: 'ton',
    desc: 'Ponpon kuyruklu, şans getiren bir mi-ke kedisi.',
    colors: { base: '#e8923c', dark: BLACK, eyes: '#e8b040' },
    shape: { tail: 'bob' }, zones: ['market'] },
  { id: 37, key: 'mau', name: 'Mısır Mau', rarity: 3, pattern: 'spotted', personality: 'utangac', fav: 'tavuk',
    desc: 'En hızlı evcil kedi! Gümüş zemin üstünde doğal benekler.',
    colors: { base: '#c8ccd2', dark: '#3e4048', light: '#eceef0', eyes: '#a8d848' },
    zones: ['park', 'street'] },
  { id: 38, key: 'himalaya', name: 'Himalaya', rarity: 3, pattern: 'point', personality: 'tembel', fav: 'yas',
    desc: 'İran kedisinin tüyleri, Siyam\'ın renkleri.',
    colors: { base: '#f4ead8', point: '#5a4434', eyes: '#3a88e0' },
    shape: { hair: 'long', tail: 'fluffy', flatFace: true }, zones: ['yard'] },
  { id: 39, key: 'sibirya', name: 'Sibirya', rarity: 3, pattern: 'tabby', personality: 'cesur', fav: 'kuru',
    desc: 'Üç katlı tüyleriyle en sert kışlara meydan okur.',
    colors: { base: '#b0905c', dark: '#5a4024', light: '#e0ccaa', eyes: '#a8c040' },
    shape: { size: 'big', hair: 'long', tail: 'fluffy' }, zones: ['park', 'alley'] },
  { id: 40, key: 'somali', name: 'Somali', rarity: 3, pattern: 'ticked', personality: 'oyuncu', fav: 'tavuk',
    desc: 'Tilki kuyruklu bir Habeş. Kızıl tüyleri alev gibi.',
    colors: { base: '#c8703a', dark: '#7a3a18', light: '#eab890', eyes: '#d8b040' },
    shape: { hair: 'long', tail: 'fluffy', ears: 'big' }, zones: ['park'] },

  // ——— Çok Nadir ———
  { id: 41, key: 'sfenks', name: 'Sfenks', rarity: 4, pattern: 'hairless', personality: 'merakli', fav: 'ton', time: 'day',
    desc: 'Tüysüz ama sıcacık! Güneşli köşeleri asla kaçırmaz.',
    colors: { base: '#e8c0ac', dark: '#c89888', light: '#f4d8c8', eyes: '#78c868', nose: '#d88a90' },
    shape: { build: 'slim', ears: 'big', hair: 'none' }, zones: ['market', 'yard'] },
  { id: 42, key: 'savannah', name: 'Savannah', rarity: 4, pattern: 'spotted', personality: 'utangac', fav: 'tavuk',
    desc: 'Afrika servalinin torunu; uzun bacaklı minik bir çita.',
    colors: { base: '#e0b464', dark: '#3a2414', light: '#f4e0b8', eyes: '#c8b040' },
    shape: { ears: 'big', legs: 'long', size: 'big' }, zones: ['park'] },
  { id: 43, key: 'munchkin', name: 'Munchkin', rarity: 4, pattern: 'bicolor', personality: 'oyuncu', fav: 'yas',
    desc: 'Kısacık bacaklarıyla tıpış tıpış yürür. Sevimlilik sınırı aşar.',
    colors: { base: '#9a9ca4', eyes: '#e8b848' },
    shape: { legs: 'short' }, zones: ['yard', 'market'] },
  { id: 44, key: 'selkirk', name: 'Selkirk Rex', rarity: 4, pattern: 'solid', personality: 'tembel', fav: 'kuru',
    desc: 'Kuzu gibi kıvırcık, oyuncak ayı gibi tombul.',
    colors: { base: '#eadcc4', light: '#f6eedc', eyes: '#e89a30' },
    shape: { build: 'chubby', hair: 'curly', size: 'big' }, zones: ['yard'] },
  { id: 45, key: 'toyger', name: 'Toyger', rarity: 4, pattern: 'toyger', personality: 'cesur', fav: 'tavuk',
    desc: 'Oyuncak kaplan! Kalın çizgileri ormandan selam getirir.',
    colors: { base: '#e8963c', dark: '#3a2210', light: '#f6dcb0', eyes: '#d8b040' },
    zones: ['park'] },
  { id: 46, key: 'laperm', name: 'LaPerm', rarity: 4, pattern: 'tabby', personality: 'merakli', fav: 'ton',
    desc: 'Perma yaptırmış gibi dalgalı tüyler. Tam bir sevgi pıtırcığı.',
    colors: { base: '#c89060', dark: '#8a5a34', light: '#ecd0b0', eyes: '#78c060' },
    shape: { hair: 'curly', tail: 'fluffy' }, zones: ['alley', 'street'] },

  // ——— Efsanevi ———
  { id: 47, key: 'van', name: 'Van Kedisi', rarity: 5, pattern: 'van', personality: 'cesur', fav: 'ton',
    desc: 'Biri mavi biri kehribar gözleriyle Van Gölü\'nün yüzücü efsanesi.',
    colors: { base: '#f8f5ee', dark: '#c8642a', outline: '#8a7c76', eyes: '#4a98e8', eyes2: '#e8b040' },
    shape: { hair: 'long', tail: 'fluffy' }, zones: ['harbor'] },
  { id: 48, key: 'ankara', name: 'Ankara Kedisi', rarity: 5, pattern: 'solid', personality: 'utangac', fav: 'tavuk',
    desc: 'Zarif, ipeksi ve asil. Anadolu\'nun beyaz incisi.',
    colors: { base: '#f4f6fc', light: '#ffffff', outline: '#8890a4', eyes: '#e8b040', eyes2: '#4a98e8' },
    shape: { build: 'slim', hair: 'long', tail: 'fluffy' }, zones: ['park', 'yard'] },
  { id: 49, key: 'lykoi', name: 'Lykoi', rarity: 5, pattern: 'roan', personality: 'utangac', fav: 'ton', time: 'evening',
    desc: 'Kurt adam kedisi! Alacalı tüyleri ve maskesiyle akşamları belirir.',
    colors: { base: '#7a7880', dark: '#22202a', outline: BLACK_OUT, eyes: '#e8c040' },
    shape: { ears: 'big' }, zones: ['alley'] },
  { id: 50, key: 'khaomanee', name: 'Khao Manee', rarity: 5, pattern: 'solid', personality: 'utangac', fav: 'yas', time: 'morning',
    desc: '"Beyaz Mücevher." Elmas gözleriyle saraylardan gelme bir şans tılsımı.',
    colors: { base: '#fffdf4', light: '#ffffff', outline: '#b89a5a', eyes: '#3a88e8', eyes2: '#e8c040' },
    shape: { build: 'slim', ears: 'big' }, zones: ['market'] },

  // ——— Türk Mahallesi ———
  { id: 51, key: 'anadolu', name: 'Anadolu Kedisi', rarity: 1, pattern: 'bicolor', overlay: 'tabby', personality: 'cesur', fav: 'kuru',
    desc: 'Anadolu\'nun binlerce yıllık sokak kedisi. Sağlam, akıllı ve her yere uyum sağlar.',
    colors: { base: '#9a7450', dark: '#4e3826', eyes: '#a8c848' }, zones: ['turk'] },
  { id: 52, key: 'ege', name: 'Ege Kedisi', rarity: 1, pattern: 'bicolor', personality: 'oyuncu', fav: 'ton',
    desc: 'Balıkçı köylerinin neşeli kedisi. Kıyıya yanaşan her tekneyi karşılar.',
    colors: { base: '#7c8290', eyes: '#e8c050' }, zones: ['turk'] },
  { id: 53, key: 'simit', name: 'Simit', rarity: 1, pattern: 'ticked', personality: 'obur', fav: 'kuru',
    desc: 'Susamlı simit renginde. Simitçi tezgâhının bir numaralı müşterisi.',
    colors: { base: '#d8a058', dark: '#9a6428', light: '#f4dcae', eyes: '#d8b040' }, zones: ['turk'] },
  { id: 54, key: 'lokum', name: 'Lokum', rarity: 2, pattern: 'solid', personality: 'tembel', fav: 'yas',
    desc: 'Pembe-krem tüyleriyle bir parça gül lokumu. Yumuşak bir minder görünce dayanamaz.',
    colors: { base: '#f8cfc4', light: '#ffe8e0', outline: '#a08a7a', eyes: '#e88a6a' },
    shape: { hair: 'long', tail: 'fluffy' }, zones: ['turk'] },
  { id: 55, key: 'kahve', name: 'Kahve', rarity: 2, pattern: 'classic', personality: 'merakli', fav: 'tavuk',
    desc: 'Türk kahvesi kadar koyu, fincan falı kadar gizemli girdapları var.',
    colors: { base: '#7a5236', dark: '#3a2214', light: '#c89c78', eyes: '#e8b040' }, zones: ['turk'] },
  { id: 56, key: 'nazar', name: 'Nazar', rarity: 2, pattern: 'solid', personality: 'utangac', fav: 'ton', time: 'evening',
    desc: 'Mavi gözleri nazar boncuğu gibi parlar. Kötü şansı kovduğuna inanılır.',
    colors: { base: BLACK, light: '#3e3946', outline: BLACK_OUT, eyes: '#4ab0f0', nose: '#4a3a40' }, zones: ['turk'] },
  { id: 57, key: 'cay', name: 'Çay', rarity: 3, pattern: 'tabby', personality: 'obur', fav: 'tavuk',
    desc: 'İnce belli bardaktaki demli çay renginde. Çay bahçesinin müdavimi.',
    colors: { base: '#c8502a', dark: '#7a2a12', light: '#f0b890', eyes: '#e8b040' }, zones: ['turk'] },
  { id: 58, key: 'vankedisi', name: 'Vankedisi', rarity: 3, pattern: 'solid', personality: 'utangac', fav: 'ton',
    desc: 'Bembeyaz Van kedisi. Gözlerinden biri göl mavisi, diğeri kehribar.',
    colors: { base: '#eef4fc', light: '#ffffff', outline: '#7a90b0', eyes: '#3a88e8', eyes2: '#e8b040' },
    shape: { size: 'big', hair: 'long', tail: 'fluffy' }, zones: ['turk'] },
  { id: 59, key: 'kilim', name: 'Kilim', rarity: 4, pattern: 'tortie', personality: 'tembel', fav: 'yas',
    desc: 'Tüyleri el dokuması bir kilim gibi desen desen. Halıcının gözdesi.',
    colors: { base: '#c8602a', dark: '#3a2a3a', eyes: '#e8a040' },
    shape: { hair: 'long', tail: 'fluffy' }, zones: ['turk'] },
  { id: 60, key: 'saray', name: 'Saray Kedisi', rarity: 5, pattern: 'point', personality: 'cesur', fav: 'ton',
    desc: 'Saray bahçelerinden gelme altın kulaklı bir efsane. Yalnızca sabırlı olanlara görünür.',
    colors: { base: '#fbf4e4', point: '#c89a3a', eyes: '#4a98e8' },
    shape: { hair: 'long', tail: 'fluffy', ears: 'tuft' }, zones: ['turk'] },

  // ——— Çin Mahallesi ———
  { id: 61, key: 'bao', name: 'Bao', rarity: 1, pattern: 'bicolor', personality: 'obur', fav: 'yas',
    desc: 'Buharda pişmiş çörek gibi yumuk yumuk. Tezgâhtan mantı aşırmakla ünlü.',
    colors: { base: '#e8923c', dark: '#b45a1e', eyes: '#e8b040' }, shape: { build: 'chubby', size: 'big' }, zones: ['cin'] },
  { id: 62, key: 'fener', name: 'Fener', rarity: 1, pattern: 'tabby', personality: 'oyuncu', fav: 'tavuk',
    desc: 'Kırmızı fenerlerin ışığında gölgesiyle oyun oynamaya bayılır.',
    colors: { base: '#e8a03c', dark: '#a85818', light: '#f8dcaa', eyes: '#78c060' }, zones: ['cin'] },
  { id: 63, key: 'bambu', name: 'Bambu', rarity: 1, pattern: 'spotted', personality: 'utangac', fav: 'kuru',
    desc: 'Bambu sazlıklarında saklambaç ustası. Gümüşi benekleri gölgeye karışır.',
    colors: { base: '#b8bcb0', dark: '#4a5040', light: '#e4e8dc', eyes: '#88c840' }, zones: ['cin'] },
  { id: 64, key: 'panda', name: 'Panda', rarity: 2, pattern: 'panda', personality: 'tembel', fav: 'yas',
    desc: 'Göz çevresindeki kara lekeler yüzünden herkes ona Panda der. Bambu yemez, mamayı sever.',
    colors: { base: '#f6f3ec', dark: BLACK, outline: '#5a5258', eyes: '#e8c050' }, zones: ['cin'] },
  { id: 65, key: 'oolong', name: 'Oolong', rarity: 2, pattern: 'ticked', personality: 'merakli', fav: 'ton',
    desc: 'Çay dükkânının kedisi. Yaprak çayının kokusunu sokağın başından alır.',
    colors: { base: '#9a6a3a', dark: '#5a3a1a', light: '#d8b488', eyes: '#c8b040' }, zones: ['cin'] },
  { id: 66, key: 'tangyuan', name: 'Tangyuan', rarity: 2, pattern: 'solid', personality: 'oyuncu', fav: 'yas',
    desc: 'Pirinç topu tatlısı gibi yuvarlak ve bembeyaz. Kısa bacaklarıyla yuvarlanır gibi yürür.',
    colors: { base: '#fff4f0', light: '#ffffff', outline: '#a88888', eyes: '#70b4ec' },
    shape: { build: 'chubby', sesame: true, legs: 'short' }, zones: ['cin'] },
  { id: 67, key: 'ejder', name: 'Ejder Li', rarity: 3, pattern: 'tabby', personality: 'cesur', fav: 'tavuk',
    desc: 'Çin\'in kadim Li Hua kedisi. Altın-kahve çizgileriyle küçük bir ejder kadar heybetli.',
    colors: { base: '#a88050', dark: '#3e2a14', light: '#dcc8a0', eyes: '#a8c838' }, shape: { size: 'big' }, zones: ['cin'] },
  { id: 68, key: 'yesim', name: 'Yeşim', rarity: 3, pattern: 'solid', personality: 'utangac', fav: 'ton',
    desc: 'Gümüş tüyleri ve yeşim taşı gibi parlayan gözleriyle bahçelerin sessiz bekçisi.',
    colors: { base: '#a0a8b0', light: '#bcc4cc', eyes: '#38d088' }, zones: ['cin'] },
  { id: 69, key: 'linqing', name: 'Linqing Aslanı', rarity: 4, pattern: 'solid', personality: 'tembel', fav: 'yas',
    desc: 'Kanal kenarındaki Linqing şehrinin aslan yeleli, farklı gözlü beyaz kedisi.',
    colors: { mane: '#f2dfb8', base: '#faf6ee', light: '#ffffff', outline: '#9a8e88', eyes: '#e8b040', eyes2: '#4a98e8' },
    shape: { mane: true, hair: 'long', tail: 'fluffy', ears: 'tuft', size: 'big' }, zones: ['cin'] },
  { id: 70, key: 'sans', name: 'Şans Kedisi', rarity: 5, pattern: 'calico', personality: 'merakli', fav: 'ton',
    desc: 'Altın tüylü, kırmızı lekeli uğur kedisi. Gördüğün gün bolluk getirir derler.',
    colors: { base: '#f0c040', dark: '#c8302a', eyes: '#e8b040' }, zones: ['cin'] },

  // ——— Rus Mahallesi ———
  { id: 71, key: 'matruska', name: 'Matruşka', rarity: 1, pattern: 'calico', personality: 'merakli', fav: 'kuru',
    desc: 'Rengârenk lekeleri matruşka bebeklerinin boyalarını andırır.',
    colors: { base: '#e8923c', dark: BLACK, eyes: '#88c848' }, zones: ['rus'] },
  { id: 72, key: 'boris', name: 'Boris', rarity: 1, pattern: 'tabby', personality: 'tembel', fav: 'kuru',
    desc: 'Kocaman, kalın tüylü ve ağırbaşlı. Pencere önündeki semaverin yanından ayrılmaz.',
    colors: { base: '#8a8e96', dark: '#3e4048', light: '#c4c8cc', eyes: '#e8c050' }, shape: { build: 'chubby', size: 'big' }, zones: ['rus'] },
  { id: 73, key: 'semaver', name: 'Semaver', rarity: 1, pattern: 'bicolor', personality: 'obur', fav: 'yas',
    desc: 'Semaver çayı demlenirken hep oradadır; birinin bir şey düşürmesini bekler.',
    colors: { base: '#e8923c', eyes: '#e8b040' }, zones: ['rus'] },
  { id: 74, key: 'rusbeyazi', name: 'Rus Beyazı', rarity: 2, pattern: 'solid', personality: 'utangac', fav: 'tavuk',
    desc: 'Kar kadar beyaz tüyleri ve zümrüt gözleriyle Rus Mavisi\'nin akrabası.',
    colors: { base: '#e4ecf4', light: '#ffffff', outline: '#6a7c94', eyes: '#58c868' }, zones: ['rus'] },
  { id: 75, key: 'toybob', name: 'Toybob', rarity: 2, pattern: 'point', personality: 'oyuncu', fav: 'yas',
    desc: 'Avuç içi kadar minik, ponpon kuyruklu. Oyuncak sanılır ama koca yüreklidir.',
    colors: { base: '#f0e4cc', point: '#4a3428', eyes: '#4a98e8' }, shape: { tail: 'bob' }, zones: ['rus'] },
  { id: 76, key: 'pirojki', name: 'Pirojki', rarity: 2, pattern: 'tabby', personality: 'obur', fav: 'tavuk',
    desc: 'Fırından yeni çıkmış börek renginde. Fırıncının kapısında nöbet tutar.',
    colors: { base: '#e8c48a', dark: '#b8844a', light: '#f8e4c0', eyes: '#e8a848' }, zones: ['rus'] },
  { id: 77, key: 'kuril', name: 'Kuril Bobtail', rarity: 3, pattern: 'tabby', personality: 'cesur', fav: 'ton',
    desc: 'Kuril adalarının balıkçı kedisi. Ponpon kuyruğuyla usta bir avcı.',
    colors: { base: '#a08060', dark: '#4a3424', light: '#dcc8a8', eyes: '#c8c040' }, shape: { tail: 'bob' }, zones: ['rus'] },
  { id: 78, key: 'neva', name: 'Neva Maskeli', rarity: 3, pattern: 'point', personality: 'merakli', fav: 'yas',
    desc: 'Neva kıyısından gelen maskeli, uzun tüylü bir kedi. Mavi gözleri buz gibi parlar.',
    colors: { base: '#f4ecdc', point: '#6a5a50', eyes: '#3a88e0' },
    shape: { hair: 'long', tail: 'fluffy' }, zones: ['rus'] },
  { id: 79, key: 'donskoy', name: 'Don Sfenksi', rarity: 4, pattern: 'hairless', personality: 'merakli', fav: 'ton', time: 'day',
    desc: 'Don nehri boylarından gelen tüysüz kedi. Kırış kırış derisiyle sıcacık bir sarılma ustası.',
    colors: { base: '#d8b0a8', dark: '#a88078', light: '#ecc8c0', eyes: '#a8c848', nose: '#c8848c' },
    shape: { build: 'slim', ears: 'big', hair: 'none' }, zones: ['rus'] },
  { id: 80, key: 'beyazgece', name: 'Beyaz Gece', rarity: 5, pattern: 'shaded', personality: 'utangac', fav: 'ton', time: 'evening',
    desc: 'Kuzeyin beyaz gecelerinde belirir. Gümüş uçlu tüyleri akşam ışığında parlar.',
    colors: { base: '#eef0f2', dark: '#7a808a', outline: '#7a7a86', eyes: '#38c878' },
    shape: { hair: 'long', tail: 'fluffy' }, zones: ['rus'] },
];

export const CAT_BY_KEY: Record<string, CatDef> = Object.fromEntries(CATS.map((c) => [c.key, c]));

/** 0..1 arası çekingenlik: yüksekse kedi daha uzak durur, güveni daha yavaş artar */
export function shynessOf(def: CatDef): number {
  const base = [0.12, 0.3, 0.48, 0.62, 0.76][def.rarity - 1];
  const mod: Record<Personality, number> = { cesur: -0.1, utangac: 0.12, tembel: -0.04, oyuncu: 0, merakli: -0.06, obur: -0.05 };
  return Math.max(0.05, Math.min(0.92, base + mod[def.personality]));
}
