import Phaser from 'phaser';
import { hash2 } from '../art/color';
import { hasShadow, SWAYING } from '../art/derive';
import { DUSK } from '../config';
import type { PropPlacement, Town } from './town';

const CHIMNEYS: Record<string, { dx: number; top: number }> = {
  house_home: { dx: 16, top: 66 },
  house_brown: { dx: 16, top: 66 },
  house_izba_blue: { dx: 16, top: 60 },
  house_izba_green: { dx: 16, top: 60 },
};
/** Kelebeklerin dolaştığı çiçekli yerler ve ateş böceklerinin çıktığı yerler (piksel) */
const MEADOWS = [[80, 160], [190, 165], [250, 205], [410, 210], [664, 90], [850, 150], [744, 60], [1480, 190]];
const FIREFLY_SPOTS = [[700, 175], [800, 90], [640, 110], [860, 60], [180, 70], [80, 180], [1330, 170], [1450, 60], [990, 460], [880, 480]];

interface Flyer { img: Phaser.GameObjects.Image; x: number; y: number; seed: number }
interface Lit { img: Phaser.GameObjects.Image; from: number }

/**
 * Kasabanın canlılığı: sallanan ağaçlar, gölgeler, baca dumanı, kelebekler,
 * düşen yapraklar, akşam yanan pencereler ve ateş böcekleri.
 * Ekran dışındaki dekorlar gizlenir (Phaser bunu kendisi yapmıyor; eski telefonlar için önemli).
 */
export class Ambience {
  private statics: { img: Phaser.GameObjects.Image; l: number; r: number; t: number; b: number }[] = [];
  private shadows: Phaser.GameObjects.Image[] = [];
  private lits: Lit[] = [];
  private glows: Phaser.GameObjects.Image[] = [];
  private butterflies: Flyer[] = [];
  private fireflies: Flyer[] = [];
  private chimneys: { x: number; y: number; wait: number }[] = [];
  private leafWait = 2;
  private cullWait = 0;
  private t = 0;

  constructor(private readonly scene: Phaser.Scene, town: Town) {
    for (const p of town.props) this.addProp(p);
    MEADOWS.forEach(([x, y], i) => {
      const img = scene.add.image(x, y, 'kelebek' + (i % 3) + '_0').setDepth(9000);
      this.butterflies.push({ img, x, y, seed: i });
    });
    FIREFLY_SPOTS.forEach(([x, y], i) => {
      const img = scene.add.image(x, y, 'glow').setBlendMode(Phaser.BlendModes.ADD).setDepth(20002).setScale(0.16).setAlpha(0);
      this.fireflies.push({ img, x, y, seed: i });
    });
  }

  private addProp(p: PropPlacement): void {
    const { scene } = this;
    const x = p.x, y = p.y;
    let img: Phaser.GameObjects.Image;
    if (SWAYING.includes(p.key)) {
      const s = scene.add.sprite(x, y, 'sway_' + p.key, 's0');
      s.play({ key: 'sway_' + p.key, startFrame: Math.floor(hash2(x, y, 3) * 4) });
      img = s;
    } else img = scene.add.image(x, y, p.key);
    img.setOrigin(0.5, 1).setFlipX(!!p.flip).setDepth(p.key === 'pond' ? -50 : y);
    this.track(img);

    if (hasShadow(p.key)) {
      const left = x - scene.textures.get(p.key).getSourceImage().width / 2;
      const sh = scene.add.image(left, y, 'sh_' + p.key).setOrigin(0, 1).setDepth(-40);
      this.shadows.push(sh);
      this.track(sh);
    }
    if (p.key.startsWith('house_')) {
      const lit = scene.add.image(x, y, 'lit_' + p.key).setOrigin(0.5, 1).setDepth(20001).setAlpha(0);
      // evler ışıklarını farklı zamanlarda yakar
      this.lits.push({ img: lit, from: DUSK - 50 + hash2(x, y, 4) * 60 });
      this.track(lit);
    }
    if (p.key === 'lamp' || p.key === 'fener_direk') {
      const g = scene.add.image(x, y - (p.key === 'lamp' ? 26 : 28), 'glow');
      g.setBlendMode(Phaser.BlendModes.ADD).setDepth(20001).setAlpha(0).setScale(1.3);
      this.glows.push(g);
      this.track(g);
    }
    const c = CHIMNEYS[p.key];
    if (c) this.chimneys.push({ x: x + c.dx, y: y - c.top, wait: hash2(x, y, 5) * 2 });
  }

  /** Sabit resmi ekran dışındayken gizlenecekler listesine ekler */
  track(img: Phaser.GameObjects.Image): void {
    const b = img.getBounds();
    this.statics.push({ img, l: b.left - 4, r: b.right + 4, t: b.top - 4, b: b.bottom + 4 });
  }

  /** Ekran döndüğünde: pencere açıkken oyun duraklar ve gizleme güncellenmez, arkada boşluk kalmasın */
  showAll(): void {
    for (const s of this.statics) s.img.setVisible(true);
    this.cullWait = 0;
  }

  update(dt: number, min: number): void {
    this.t += dt;
    const view = this.scene.cameras.main.worldView;
    const seen = (x: number, y: number, m = 20) => x > view.x - m && x < view.right + m && y > view.y - m && y < view.bottom + m;

    this.cullWait -= dt;
    if (this.cullWait <= 0) {
      this.cullWait = 0.12;
      // kamera bir sonraki kontrole kadar en fazla bu kadar kayar
      const m = 24;
      for (const s of this.statics) s.img.setVisible(s.r > view.x - m && s.l < view.right + m && s.b > view.y - m && s.t < view.bottom + m);
    }

    const night = Phaser.Math.Clamp((min - (DUSK - 30)) / 90, 0, 1);
    for (const g of this.glows) if (g.visible) g.setAlpha(night * (0.85 + Math.sin(this.t * 3.3 + g.x) * 0.05));
    for (const l of this.lits) if (l.img.visible) l.img.setAlpha(Phaser.Math.Clamp((min - l.from) / 8, 0, 1) * 0.92);
    for (const s of this.shadows) if (s.visible) s.setAlpha(1 - night * 0.75);

    for (const c of this.chimneys) {
      c.wait -= dt;
      if (c.wait > 0) continue;
      c.wait = 0.9 + Math.random() * 0.5;
      if (seen(c.x, c.y)) this.puff(c.x, c.y);
    }
    this.leafWait -= dt;
    if (this.leafWait <= 0) {
      this.leafWait = 1.6 + Math.random() * 2.4;
      this.leaf(view);
    }

    const day = Phaser.Math.Clamp((DUSK - 60 - min) / 30, 0, 1);
    for (const f of this.butterflies) {
      const a = this.t * 0.35 + f.seed * 2.1;
      f.img.setPosition(f.x + Math.sin(a) * 34 + Math.sin(a * 2.7) * 9, f.y + Math.cos(a * 1.3) * 18 + Math.sin(this.t * 5 + f.seed) * 2);
      f.img.setTexture('kelebek' + (f.seed % 3) + '_' + (Math.floor(this.t * 9 + f.seed) % 2)).setAlpha(day).setVisible(day > 0);
    }
    for (const f of this.fireflies) {
      const a = this.t * 0.25 + f.seed * 1.7;
      f.img.setVisible(night > 0.2);
      f.img.setPosition(f.x + Math.sin(a) * 26, f.y + Math.sin(a * 1.6) * 14);
      f.img.setAlpha(night * Math.max(0, Math.sin(this.t * 1.4 + f.seed * 2.3)));
    }
  }

  private puff(x: number, y: number): void {
    const img = this.scene.add.image(x + Phaser.Math.Between(-1, 1), y, 'duman').setDepth(9500).setScale(0.6).setAlpha(0.6);
    this.scene.tweens.add({ targets: img, x: x + 10, y: y - 22, scale: 1.5, alpha: 0, duration: 3000, onComplete: () => img.destroy() });
  }

  private leaf(view: Phaser.Geom.Rectangle): void {
    const x = view.x + Math.random() * view.width, y = view.y + Math.random() * view.height * 0.6;
    const img = this.scene.add.image(x, y, 'yaprak' + Phaser.Math.Between(0, 2)).setDepth(9400).setAlpha(0);
    this.scene.tweens.add({ targets: img, y: y + 46, x: x + 26, duration: 4200, onComplete: () => img.destroy() });
    this.scene.tweens.add({ targets: img, alpha: 0.9, duration: 500, yoyo: true, hold: 3100 });
  }
}
