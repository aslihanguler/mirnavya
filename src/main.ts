import './polyfills';
import Phaser from 'phaser';
import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/700.css';
import silk400 from '@fontsource/silkscreen/files/silkscreen-latin-400-normal.woff2?url';
import silk700 from '@fontsource/silkscreen/files/silkscreen-latin-700-normal.woff2?url';
import { AlbumScene } from './scenes/AlbumScene';
import { BootScene } from './scenes/BootScene';
import { GameScene } from './scenes/GameScene';
import { TitleScene } from './scenes/TitleScene';
import { UIScene } from './scenes/UIScene';
import { sfx } from './systems/audio';

async function start(): Promise<void> {
  // Yazı tipi yüklenmeden metin çizilirse yedek fonta düşer
  const sample = 'Mırnavya ŞşĞğİıÇçÖöÜüÄäß';
  try {
    // Pixelify Sans küçükken okunmayan karakterler Silkscreen'den: rakamlar ve B, C, Ç ("Cat" sözcüğü "Oat" gibi duruyordu)
    const DIGITS = 'U+30-39', LETTERS = 'U+42-43, U+C7';
    const clear = [[silk400, '400', DIGITS], [silk700, '700', DIGITS], [silk400, '400', LETTERS], [silk400, '700', LETTERS]]
      .map(([url, weight, unicodeRange]) => new FontFace('Kedi Rakam', `url(${url})`, { weight, unicodeRange }));
    for (const f of clear) document.fonts.add(f);
    await Promise.all([
      ...clear.map((f) => f.load()),
      document.fonts.load('16px "Pixelify Sans"', sample),
      document.fonts.load('bold 16px "Pixelify Sans"', sample),
    ]);
  } catch {
    /* yazı tipi yüklenemese de oyun açılsın */
  }

  // Android WebView soğuk açılışta bir an 0x0 boyut bildirebiliyor; WebGL sıfır boyutlu tuvalle açılamaz
  for (let i = 0; i < 60 && (window.innerWidth === 0 || window.innerHeight === 0); i++) {
    await new Promise((r) => setTimeout(r, 50));
  }

  const unlock = () => sfx.unlock();
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);
  window.addEventListener('contextmenu', (e) => e.preventDefault());

  const game = new Phaser.Game({
    // ?canvas: WebGL'siz eski cihazların kullandığı Canvas çiziciyi masaüstünde denemek için
    type: location.search.includes('canvas') ? Phaser.CANVAS : Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#2a1f2e',
    pixelArt: true,
    roundPixels: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    physics: { default: 'arcade', arcade: { debug: false } },
    input: { activePointers: 3 },
    scene: [BootScene, TitleScene, GameScene, UIScene, AlbumScene],
  });
  // geliştirme sırasında konsoldan erişim
  if (import.meta.env.DEV) (window as unknown as { game: Phaser.Game }).game = game;
}

void start();
