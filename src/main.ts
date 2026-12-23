import './polyfills';
import Phaser from 'phaser';
import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/700.css';
import digits400 from '@fontsource/silkscreen/files/silkscreen-latin-400-normal.woff2?url';
import digits700 from '@fontsource/silkscreen/files/silkscreen-latin-700-normal.woff2?url';
import { AlbumScene } from './scenes/AlbumScene';
import { BootScene } from './scenes/BootScene';
import { GameScene } from './scenes/GameScene';
import { TitleScene } from './scenes/TitleScene';
import { UIScene } from './scenes/UIScene';
import { sfx } from './systems/audio';

async function start(): Promise<void> {
  // Yazı tipi yüklenmeden metin çizilirse yedek fonta düşer
  const sample = 'Kedi Kasabası ŞşĞğİıÇçÖöÜü';
  try {
    // okunaklı rakamlar: aynı ailede yalnızca 0-9 aralığı
    const digits = [digits400, digits700].map((url, i) => new FontFace('Kedi Rakam', `url(${url})`, { weight: i ? '700' : '400', unicodeRange: 'U+30-39' }));
    for (const f of digits) document.fonts.add(f);
    await Promise.all([
      ...digits.map((f) => f.load()),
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
