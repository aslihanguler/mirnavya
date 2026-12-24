import type { CatKey } from '../i18n/tr';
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

/** Adı ve açıklaması dil dosyalarında: L.cats[key] */
export interface CatDef {
  id: number;
  key: CatKey;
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

export const RARITY_COLORS: Record<Rarity, string> = {
  1: '#8a9a7a',
  2: '#5a9ac8',
  3: '#a86ad0',
  4: '#e0903a',
  5: '#e8c040',
};

/** Bu nadirlik seviyesindeki kedilerin görünmeye başlaması için gereken dost sayısı */
export const RARITY_UNLOCK: Record<Rarity, number> = { 1: 0, 2: 2, 3: 6, 4: 14, 5: 24 };

const BLACK = '#2f2b35';
const BLACK_OUT = '#0f0b12';

export const CATS: CatDef[] = [
  // ——— Yaygın ———
  { id: 1, key: 'tekir', rarity: 1, pattern: 'tabby', personality: 'cesur', fav: 'kuru',
    colors: { base: '#8f6e4c', dark: '#4a3424', light: '#dcc6a4', eyes: '#9ccc50' },
    zones: ['street', 'park', 'alley', 'market', 'harbor', 'yard'] },
  { id: 2, key: 'sarman', rarity: 1, pattern: 'tabby', personality: 'obur', fav: 'yas',
    colors: { base: '#e8923c', dark: '#b45a1e', light: '#f8d8a8', eyes: '#e8b040' },
    zones: ['market', 'harbor', 'street'] },
  { id: 3, key: 'komur', rarity: 1, pattern: 'solid', personality: 'utangac', fav: 'kuru',
    colors: { base: BLACK, light: '#3e3946', outline: BLACK_OUT, eyes: '#f0d040', nose: '#4a3a40' },
    zones: ['alley', 'street'] },
  { id: 4, key: 'pamuk', rarity: 1, pattern: 'solid', personality: 'tembel', fav: 'yas',
    colors: { base: '#fdf6ea', light: '#ffffff', outline: '#a08878', eyes: '#70b4ec' },
    shape: { build: 'chubby' }, zones: ['yard', 'street'] },
  { id: 5, key: 'duman', rarity: 1, pattern: 'solid', personality: 'utangac', fav: 'kuru',
    colors: { base: '#8e9099', light: '#a8aab2', eyes: '#e8b848' },
    zones: ['alley', 'park'] },
  { id: 6, key: 'smokin', rarity: 1, pattern: 'tuxedo', personality: 'merakli', fav: 'tavuk',
    colors: { base: BLACK, outline: BLACK_OUT, eyes: '#8cd050', nose: '#e89aa4' },
    zones: ['street', 'market'] },
  { id: 7, key: 'ucrenkli', rarity: 1, pattern: 'calico', personality: 'cesur', fav: 'yas',
    colors: { base: '#e8923c', dark: BLACK, eyes: '#e8b040' },
    zones: ['market', 'yard'] },
  { id: 8, key: 'kaplumbaga', rarity: 1, pattern: 'tortie', personality: 'utangac', fav: 'ton',
    colors: { base: '#d0782e', dark: BLACK, eyes: '#d89030' },
    zones: ['alley', 'harbor'] },
  { id: 9, key: 'gumustekir', rarity: 1, pattern: 'tabby', personality: 'oyuncu', fav: 'kuru',
    colors: { base: '#b9bdc6', dark: '#44464f', light: '#e8eaef', eyes: '#80c860' },
    zones: ['park', 'street'] },
  { id: 10, key: 'krem', rarity: 1, pattern: 'tabby', personality: 'tembel', fav: 'yas',
    colors: { base: '#f0d8aa', dark: '#d4a46c', light: '#faecd2', eyes: '#e8a848' },
    zones: ['yard', 'park'] },
  { id: 11, key: 'saribeyaz', rarity: 1, pattern: 'bicolor', overlay: 'tabby', personality: 'oyuncu', fav: 'tavuk',
    colors: { base: '#e8923c', dark: '#b45a1e', eyes: '#e8b040' },
    zones: ['harbor', 'market'] },
  { id: 12, key: 'gribeyaz', rarity: 1, pattern: 'bicolor', personality: 'merakli', fav: 'kuru',
    colors: { base: '#7c7f88', eyes: '#e8c050' },
    zones: ['market', 'street'] },
  { id: 13, key: 'alaca', rarity: 1, pattern: 'cow', personality: 'oyuncu', fav: 'kuru',
    colors: { base: '#f6f3ec', dark: BLACK, outline: '#5a5258', eyes: '#8cd050' },
    zones: ['park', 'harbor'] },
  { id: 14, key: 'pastel', rarity: 1, pattern: 'calico', personality: 'tembel', fav: 'yas',
    colors: { base: '#f0c890', dark: '#8890a0', eyes: '#e8b848' },
    zones: ['yard', 'alley'] },

  // ——— Az Görülen ———
  { id: 15, key: 'siyam', rarity: 2, pattern: 'point', personality: 'merakli', fav: 'yas',
    colors: { base: '#f2e8d4', point: '#4a3428', eyes: '#4a98e8' },
    shape: { build: 'slim' }, zones: ['market', 'street'] },
  { id: 16, key: 'british', rarity: 2, pattern: 'solid', personality: 'tembel', fav: 'kuru',
    colors: { base: '#7f8898', light: '#939cab', eyes: '#e89a30' },
    shape: { build: 'chubby', size: 'big' }, zones: ['yard', 'street'] },
  { id: 17, key: 'scottish', rarity: 2, pattern: 'tabby', personality: 'tembel', fav: 'yas',
    colors: { base: '#b9bdc6', dark: '#5a5d66', light: '#e4e6ea', eyes: '#e8a848' },
    shape: { ears: 'fold' }, zones: ['yard', 'market'] },
  { id: 18, key: 'iran', rarity: 2, pattern: 'solid', personality: 'tembel', fav: 'ton',
    colors: { base: '#f0dfc0', light: '#fffaf0', outline: '#9a8a7a', eyes: '#e88a30' },
    shape: { hair: 'long', tail: 'fluffy', flatFace: true }, zones: ['yard'] },
  { id: 19, key: 'rusmavisi', rarity: 2, pattern: 'solid', personality: 'utangac', fav: 'tavuk',
    colors: { base: '#8090a6', light: '#9aa8bc', eyes: '#58c868' },
    zones: ['park', 'alley'] },
  { id: 20, key: 'habes', rarity: 2, pattern: 'ticked', personality: 'oyuncu', fav: 'tavuk',
    colors: { base: '#c27c44', dark: '#7a4420', light: '#e8c49a', eyes: '#d8b040' },
    shape: { build: 'slim', ears: 'big' }, zones: ['park', 'street'] },
  { id: 21, key: 'amerikan', rarity: 2, pattern: 'classic', personality: 'cesur', fav: 'kuru',
    colors: { base: '#c4c8d0', dark: '#3e4048', light: '#e8eaee', eyes: '#78c060' },
    zones: ['street', 'harbor'] },
  { id: 22, key: 'exotic', rarity: 2, pattern: 'solid', personality: 'tembel', fav: 'yas',
    colors: { base: '#f0b060', light: '#f8d8a0', eyes: '#e88a30' },
    shape: { build: 'chubby', flatFace: true }, zones: ['yard', 'market'] },
  { id: 23, key: 'burma', rarity: 2, pattern: 'solid', personality: 'merakli', fav: 'tavuk',
    colors: { base: '#5e3e2c', light: '#7a5440', outline: '#241610', eyes: '#e8c040' },
    zones: ['street', 'market'] },
  { id: 24, key: 'bombay', rarity: 2, pattern: 'solid', personality: 'utangac', fav: 'ton', time: 'evening',
    colors: { base: '#24212a', light: '#312d38', outline: '#0a080c', eyes: '#e88a20', nose: '#3a2a30' },
    zones: ['alley', 'street'] },
  { id: 25, key: 'chartreux', rarity: 2, pattern: 'solid', personality: 'cesur', fav: 'kuru',
    colors: { base: '#8a94a6', light: '#a0aabb', eyes: '#e88a20' },
    shape: { size: 'big' }, zones: ['harbor', 'alley'] },
  { id: 26, key: 'snowshoe', rarity: 2, pattern: 'snowshoe', personality: 'oyuncu', fav: 'tavuk',
    colors: { base: '#f0e2c8', point: '#5a4230', eyes: '#4a98e8' },
    zones: ['yard', 'park'] },
  { id: 27, key: 'tonkinese', rarity: 2, pattern: 'point', personality: 'merakli', fav: 'yas',
    colors: { base: '#c8a07a', point: '#5a4030', eyes: '#50c8b8' },
    zones: ['market'] },
  { id: 28, key: 'oriental', rarity: 2, pattern: 'solid', personality: 'merakli', fav: 'tavuk',
    colors: { base: '#5a3a2c', light: '#6e4a38', outline: '#22140e', eyes: '#70c850' },
    shape: { build: 'slim', ears: 'big' }, zones: ['market', 'street'] },

  // ——— Nadir ———
  { id: 29, key: 'mainecoon', rarity: 3, pattern: 'tabby', personality: 'cesur', fav: 'ton',
    colors: { mane: '#c8a070', base: '#8a6440', dark: '#3e2a1a', light: '#d8bc98', eyes: '#c8b040' },
    shape: { mane: true, size: 'big', hair: 'long', ears: 'tuft', tail: 'fluffy' }, zones: ['park', 'harbor'] },
  { id: 30, key: 'norvec', rarity: 3, pattern: 'bicolor', overlay: 'tabby', personality: 'utangac', fav: 'tavuk',
    colors: { base: '#a8adb8', dark: '#4a4d56', eyes: '#78c060' },
    shape: { size: 'big', hair: 'long', ears: 'tuft', tail: 'fluffy' }, zones: ['park'] },
  { id: 31, key: 'ragdoll', rarity: 3, pattern: 'mitted', personality: 'tembel', fav: 'yas',
    colors: { base: '#f2eadc', point: '#6a5444', eyes: '#4a98e8' },
    shape: { size: 'big', hair: 'long', tail: 'fluffy' }, zones: ['yard'] },
  { id: 32, key: 'bengal', rarity: 3, pattern: 'bengal', personality: 'oyuncu', fav: 'tavuk',
    colors: { base: '#e0a858', dark: '#4a2c18', light: '#f4dcb0', eyes: '#88c840' },
    zones: ['park', 'harbor'] },
  { id: 33, key: 'birman', rarity: 3, pattern: 'mitted', personality: 'merakli', fav: 'yas',
    colors: { base: '#f4ead8', point: '#5a4434', eyes: '#3a88e0' },
    shape: { hair: 'long', tail: 'fluffy' }, zones: ['yard', 'market'] },
  { id: 34, key: 'devonrex', rarity: 3, pattern: 'solid', personality: 'oyuncu', fav: 'ton',
    colors: { base: '#c8b8a8', light: '#ddd0c2', eyes: '#d8b040' },
    shape: { ears: 'big', hair: 'curly' }, zones: ['alley', 'market'] },
  { id: 35, key: 'manx', rarity: 3, pattern: 'tabby', personality: 'cesur', fav: 'ton',
    colors: { base: '#e0a050', dark: '#a8601e', light: '#f4d4a4', eyes: '#e8b040' },
    shape: { tail: 'none' }, zones: ['harbor'] },
  { id: 36, key: 'bobtail', rarity: 3, pattern: 'calico', personality: 'oyuncu', fav: 'ton',
    colors: { base: '#e8923c', dark: BLACK, eyes: '#e8b040' },
    shape: { tail: 'bob' }, zones: ['market'] },
  { id: 37, key: 'mau', rarity: 3, pattern: 'spotted', personality: 'utangac', fav: 'tavuk',
    colors: { base: '#c8ccd2', dark: '#3e4048', light: '#eceef0', eyes: '#a8d848' },
    zones: ['park', 'street'] },
  { id: 38, key: 'himalaya', rarity: 3, pattern: 'point', personality: 'tembel', fav: 'yas',
    colors: { base: '#f4ead8', point: '#5a4434', eyes: '#3a88e0' },
    shape: { hair: 'long', tail: 'fluffy', flatFace: true }, zones: ['yard'] },
  { id: 39, key: 'sibirya', rarity: 3, pattern: 'tabby', personality: 'cesur', fav: 'kuru',
    colors: { base: '#b0905c', dark: '#5a4024', light: '#e0ccaa', eyes: '#a8c040' },
    shape: { size: 'big', hair: 'long', tail: 'fluffy' }, zones: ['park', 'alley'] },
  { id: 40, key: 'somali', rarity: 3, pattern: 'ticked', personality: 'oyuncu', fav: 'tavuk',
    colors: { base: '#c8703a', dark: '#7a3a18', light: '#eab890', eyes: '#d8b040' },
    shape: { hair: 'long', tail: 'fluffy', ears: 'big' }, zones: ['park'] },

  // ——— Çok Nadir ———
  { id: 41, key: 'sfenks', rarity: 4, pattern: 'hairless', personality: 'merakli', fav: 'ton', time: 'day',
    colors: { base: '#e8c0ac', dark: '#c89888', light: '#f4d8c8', eyes: '#78c868', nose: '#d88a90' },
    shape: { build: 'slim', ears: 'big', hair: 'none' }, zones: ['market', 'yard'] },
  { id: 42, key: 'savannah', rarity: 4, pattern: 'spotted', personality: 'utangac', fav: 'tavuk',
    colors: { base: '#e0b464', dark: '#3a2414', light: '#f4e0b8', eyes: '#c8b040' },
    shape: { ears: 'big', legs: 'long', size: 'big' }, zones: ['park'] },
  { id: 43, key: 'munchkin', rarity: 4, pattern: 'bicolor', personality: 'oyuncu', fav: 'yas',
    colors: { base: '#9a9ca4', eyes: '#e8b848' },
    shape: { legs: 'short' }, zones: ['yard', 'market'] },
  { id: 44, key: 'selkirk', rarity: 4, pattern: 'solid', personality: 'tembel', fav: 'kuru',
    colors: { base: '#eadcc4', light: '#f6eedc', eyes: '#e89a30' },
    shape: { build: 'chubby', hair: 'curly', size: 'big' }, zones: ['yard'] },
  { id: 45, key: 'toyger', rarity: 4, pattern: 'toyger', personality: 'cesur', fav: 'tavuk',
    colors: { base: '#e8963c', dark: '#3a2210', light: '#f6dcb0', eyes: '#d8b040' },
    zones: ['park'] },
  { id: 46, key: 'laperm', rarity: 4, pattern: 'tabby', personality: 'merakli', fav: 'ton',
    colors: { base: '#c89060', dark: '#8a5a34', light: '#ecd0b0', eyes: '#78c060' },
    shape: { hair: 'curly', tail: 'fluffy' }, zones: ['alley', 'street'] },

  // ——— Efsanevi ———
  { id: 47, key: 'van', rarity: 5, pattern: 'van', personality: 'cesur', fav: 'ton',
    colors: { base: '#f8f5ee', dark: '#c8642a', outline: '#8a7c76', eyes: '#4a98e8', eyes2: '#e8b040' },
    shape: { hair: 'long', tail: 'fluffy' }, zones: ['harbor'] },
  { id: 48, key: 'ankara', rarity: 5, pattern: 'solid', personality: 'utangac', fav: 'tavuk',
    colors: { base: '#f4f6fc', light: '#ffffff', outline: '#8890a4', eyes: '#e8b040', eyes2: '#4a98e8' },
    shape: { build: 'slim', hair: 'long', tail: 'fluffy' }, zones: ['park', 'yard'] },
  { id: 49, key: 'lykoi', rarity: 5, pattern: 'roan', personality: 'utangac', fav: 'ton', time: 'evening',
    colors: { base: '#7a7880', dark: '#22202a', outline: BLACK_OUT, eyes: '#e8c040' },
    shape: { ears: 'big' }, zones: ['alley'] },
  { id: 50, key: 'khaomanee', rarity: 5, pattern: 'solid', personality: 'utangac', fav: 'yas', time: 'morning',
    colors: { base: '#fffdf4', light: '#ffffff', outline: '#b89a5a', eyes: '#3a88e8', eyes2: '#e8c040' },
    shape: { build: 'slim', ears: 'big' }, zones: ['market'] },

  // ——— Türk Mahallesi ———
  { id: 51, key: 'anadolu', rarity: 1, pattern: 'bicolor', overlay: 'tabby', personality: 'cesur', fav: 'kuru',
    colors: { base: '#9a7450', dark: '#4e3826', eyes: '#a8c848' }, zones: ['turk'] },
  { id: 52, key: 'ege', rarity: 1, pattern: 'bicolor', personality: 'oyuncu', fav: 'ton',
    colors: { base: '#7c8290', eyes: '#e8c050' }, zones: ['turk'] },
  { id: 53, key: 'simit', rarity: 1, pattern: 'ticked', personality: 'obur', fav: 'kuru',
    colors: { base: '#d8a058', dark: '#9a6428', light: '#f4dcae', eyes: '#d8b040' }, zones: ['turk'] },
  { id: 54, key: 'lokum', rarity: 2, pattern: 'solid', personality: 'tembel', fav: 'yas',
    colors: { base: '#f8cfc4', light: '#ffe8e0', outline: '#a08a7a', eyes: '#e88a6a' },
    shape: { hair: 'long', tail: 'fluffy' }, zones: ['turk'] },
  { id: 55, key: 'kahve', rarity: 2, pattern: 'classic', personality: 'merakli', fav: 'tavuk',
    colors: { base: '#7a5236', dark: '#3a2214', light: '#c89c78', eyes: '#e8b040' }, zones: ['turk'] },
  { id: 56, key: 'nazar', rarity: 2, pattern: 'solid', personality: 'utangac', fav: 'ton', time: 'evening',
    colors: { base: BLACK, light: '#3e3946', outline: BLACK_OUT, eyes: '#4ab0f0', nose: '#4a3a40' }, zones: ['turk'] },
  { id: 57, key: 'cay', rarity: 3, pattern: 'tabby', personality: 'obur', fav: 'tavuk',
    colors: { base: '#c8502a', dark: '#7a2a12', light: '#f0b890', eyes: '#e8b040' }, zones: ['turk'] },
  { id: 58, key: 'vankedisi', rarity: 3, pattern: 'solid', personality: 'utangac', fav: 'ton',
    colors: { base: '#eef4fc', light: '#ffffff', outline: '#7a90b0', eyes: '#3a88e8', eyes2: '#e8b040' },
    shape: { size: 'big', hair: 'long', tail: 'fluffy' }, zones: ['turk'] },
  { id: 59, key: 'kilim', rarity: 4, pattern: 'tortie', personality: 'tembel', fav: 'yas',
    colors: { base: '#c8602a', dark: '#3a2a3a', eyes: '#e8a040' },
    shape: { hair: 'long', tail: 'fluffy' }, zones: ['turk'] },
  { id: 60, key: 'saray', rarity: 5, pattern: 'point', personality: 'cesur', fav: 'ton',
    colors: { base: '#fbf4e4', point: '#c89a3a', eyes: '#4a98e8' },
    shape: { hair: 'long', tail: 'fluffy', ears: 'tuft' }, zones: ['turk'] },

  // ——— Çin Mahallesi ———
  { id: 61, key: 'bao', rarity: 1, pattern: 'bicolor', personality: 'obur', fav: 'yas',
    colors: { base: '#e8923c', dark: '#b45a1e', eyes: '#e8b040' }, shape: { build: 'chubby', size: 'big' }, zones: ['cin'] },
  { id: 62, key: 'fener', rarity: 1, pattern: 'tabby', personality: 'oyuncu', fav: 'tavuk',
    colors: { base: '#e8a03c', dark: '#a85818', light: '#f8dcaa', eyes: '#78c060' }, zones: ['cin'] },
  { id: 63, key: 'bambu', rarity: 1, pattern: 'spotted', personality: 'utangac', fav: 'kuru',
    colors: { base: '#b8bcb0', dark: '#4a5040', light: '#e4e8dc', eyes: '#88c840' }, zones: ['cin'] },
  { id: 64, key: 'panda', rarity: 2, pattern: 'panda', personality: 'tembel', fav: 'yas',
    colors: { base: '#f6f3ec', dark: BLACK, outline: '#5a5258', eyes: '#e8c050' }, zones: ['cin'] },
  { id: 65, key: 'oolong', rarity: 2, pattern: 'ticked', personality: 'merakli', fav: 'ton',
    colors: { base: '#9a6a3a', dark: '#5a3a1a', light: '#d8b488', eyes: '#c8b040' }, zones: ['cin'] },
  { id: 66, key: 'tangyuan', rarity: 2, pattern: 'solid', personality: 'oyuncu', fav: 'yas',
    colors: { base: '#fff4f0', light: '#ffffff', outline: '#a88888', eyes: '#70b4ec' },
    shape: { build: 'chubby', sesame: true, legs: 'short' }, zones: ['cin'] },
  { id: 67, key: 'ejder', rarity: 3, pattern: 'tabby', personality: 'cesur', fav: 'tavuk',
    colors: { base: '#a88050', dark: '#3e2a14', light: '#dcc8a0', eyes: '#a8c838' }, shape: { size: 'big' }, zones: ['cin'] },
  { id: 68, key: 'yesim', rarity: 3, pattern: 'solid', personality: 'utangac', fav: 'ton',
    colors: { base: '#a0a8b0', light: '#bcc4cc', eyes: '#38d088' }, zones: ['cin'] },
  { id: 69, key: 'linqing', rarity: 4, pattern: 'solid', personality: 'tembel', fav: 'yas',
    colors: { mane: '#f2dfb8', base: '#faf6ee', light: '#ffffff', outline: '#9a8e88', eyes: '#e8b040', eyes2: '#4a98e8' },
    shape: { mane: true, hair: 'long', tail: 'fluffy', ears: 'tuft', size: 'big' }, zones: ['cin'] },
  { id: 70, key: 'sans', rarity: 5, pattern: 'calico', personality: 'merakli', fav: 'ton',
    colors: { base: '#f0c040', dark: '#c8302a', eyes: '#e8b040' }, zones: ['cin'] },

  // ——— Rus Mahallesi ———
  { id: 71, key: 'matruska', rarity: 1, pattern: 'calico', personality: 'merakli', fav: 'kuru',
    colors: { base: '#e8923c', dark: BLACK, eyes: '#88c848' }, zones: ['rus'] },
  { id: 72, key: 'boris', rarity: 1, pattern: 'tabby', personality: 'tembel', fav: 'kuru',
    colors: { base: '#8a8e96', dark: '#3e4048', light: '#c4c8cc', eyes: '#e8c050' }, shape: { build: 'chubby', size: 'big' }, zones: ['rus'] },
  { id: 73, key: 'semaver', rarity: 1, pattern: 'bicolor', personality: 'obur', fav: 'yas',
    colors: { base: '#e8923c', eyes: '#e8b040' }, zones: ['rus'] },
  { id: 74, key: 'rusbeyazi', rarity: 2, pattern: 'solid', personality: 'utangac', fav: 'tavuk',
    colors: { base: '#e4ecf4', light: '#ffffff', outline: '#6a7c94', eyes: '#58c868' }, zones: ['rus'] },
  { id: 75, key: 'toybob', rarity: 2, pattern: 'point', personality: 'oyuncu', fav: 'yas',
    colors: { base: '#f0e4cc', point: '#4a3428', eyes: '#4a98e8' }, shape: { tail: 'bob' }, zones: ['rus'] },
  { id: 76, key: 'pirojki', rarity: 2, pattern: 'tabby', personality: 'obur', fav: 'tavuk',
    colors: { base: '#e8c48a', dark: '#b8844a', light: '#f8e4c0', eyes: '#e8a848' }, zones: ['rus'] },
  { id: 77, key: 'kuril', rarity: 3, pattern: 'tabby', personality: 'cesur', fav: 'ton',
    colors: { base: '#a08060', dark: '#4a3424', light: '#dcc8a8', eyes: '#c8c040' }, shape: { tail: 'bob' }, zones: ['rus'] },
  { id: 78, key: 'neva', rarity: 3, pattern: 'point', personality: 'merakli', fav: 'yas',
    colors: { base: '#f4ecdc', point: '#6a5a50', eyes: '#3a88e0' },
    shape: { hair: 'long', tail: 'fluffy' }, zones: ['rus'] },
  { id: 79, key: 'donskoy', rarity: 4, pattern: 'hairless', personality: 'merakli', fav: 'ton', time: 'day',
    colors: { base: '#d8b0a8', dark: '#a88078', light: '#ecc8c0', eyes: '#a8c848', nose: '#c8848c' },
    shape: { build: 'slim', ears: 'big', hair: 'none' }, zones: ['rus'] },
  { id: 80, key: 'beyazgece', rarity: 5, pattern: 'shaded', personality: 'utangac', fav: 'ton', time: 'evening',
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
