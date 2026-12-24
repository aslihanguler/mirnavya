import Phaser from 'phaser';
import { C, FONT } from '../config';
import { sfx } from '../systems/audio';

export function makeText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  size = 8,
  color = C.ink,
  style: Phaser.Types.GameObjects.Text.TextStyle = {},
): Phaser.GameObjects.Text {
  const zoom = (scene.registry.get('zoom') as number) ?? 2;
  return scene.add.text(x, y, text, {
    fontFamily: FONT,
    fontSize: `${size}px`,
    color,
    resolution: zoom,
    ...style,
  });
}

/** Tek satırlık yazıyı verilen genişliğe sığana kadar küçültür (çevirilerin boyu farklı) */
export function fitText(t: Phaser.GameObjects.Text, maxW: number, min = 5): Phaser.GameObjects.Text {
  let size = parseInt(String(t.style.fontSize), 10);
  while (t.width > maxW && size > min) t.setFontSize(--size);
  return t;
}

/** Yazıyı yeni piksel ölçeğinde çizer */
export function setTextZoom(t: Phaser.GameObjects.Text, zoom: number): void {
  t.setResolution(zoom);
  // Phaser dokunun ölçeğini yalnızca yazı oluşurken ayarlıyor; Canvas çizici eski değerle yazıyı yanlış boyda çiziyordu
  t.frame.source.resolution = zoom;
}

/** Sahnedeki tüm yazıları yeni piksel ölçeğine göre keskinleştir */
export function refreshTextResolution(scene: Phaser.Scene, zoom: number): void {
  const visit = (list: Phaser.GameObjects.GameObject[]) => {
    for (const o of list) {
      if (o instanceof Phaser.GameObjects.Text) setTextZoom(o, zoom);
      else if (o instanceof Phaser.GameObjects.Container) visit(o.list);
    }
  };
  visit(scene.children.list);
}

// 16x16 panel dokusunun dilim sınırları (sol 4, sağ 4, üst 3, alt 4 piksel)
const SX = [0, 4, 12, 16];
const SY = [0, 3, 12, 16];

/** Panel dokusunu istenen boyutta dokuz parçalı olarak çizip önbelleğe alır */
function panelTexture(scene: Phaser.Scene, src: string, w: number, h: number): string {
  const key = `__panel_${src}_${w}x${h}`;
  if (scene.textures.exists(key)) return key;
  const img = scene.textures.get(src).getSourceImage() as HTMLCanvasElement | HTMLImageElement;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const DX = [0, SX[1], w - (SX[3] - SX[2]), w];
  const DY = [0, SY[1], h - (SY[3] - SY[2]), h];
  for (let r = 0; r < 3; r++)
    for (let col = 0; col < 3; col++) {
      const sw = SX[col + 1] - SX[col], sh = SY[r + 1] - SY[r];
      const dw = DX[col + 1] - DX[col], dh = DY[r + 1] - DY[r];
      if (dw > 0 && dh > 0) ctx.drawImage(img, SX[col], SY[r], sw, sh, DX[col], DY[r], dw, dh);
    }
  scene.textures.addCanvas(key, c);
  return key;
}

/**
 * Dokuz parçalı panel. Phaser'ın NineSlice nesnesi Canvas çizicide hiç görünmüyor,
 * gerilmiş küçük parçalar da Canvas'ta taşıyor (WebGL'siz eski Android cihazlar).
 * Bu yüzden panel her boyut için tek bir doku olarak önceden çiziliyor.
 */
export class Panel extends Phaser.GameObjects.Container {
  private img: Phaser.GameObjects.Image;
  private pw: number;
  private ph: number;
  private ax = 0;
  private ay = 0;
  private key: string;

  constructor(scene: Phaser.Scene, x: number, y: number, key: string, w: number, h: number) {
    super(scene, x, y);
    this.key = key;
    this.pw = Math.round(w);
    this.ph = Math.round(h);
    this.img = scene.add.image(0, 0, '__DEFAULT').setOrigin(0, 0);
    this.add(this.img);
    this.layout();
    scene.add.existing(this);
  }

  setAnchor(ax: number, ay = ax): this {
    this.ax = ax;
    this.ay = ay;
    this.layout();
    return this;
  }

  resize(w: number, h: number): this {
    this.pw = Math.round(w);
    this.ph = Math.round(h);
    this.layout();
    return this;
  }

  setTexture(key: string): this {
    if (key === this.key) return this;
    this.key = key;
    this.layout();
    return this;
  }

  private layout(): void {
    const w = Math.max(9, this.pw), h = Math.max(8, this.ph);
    this.img.setTexture(panelTexture(this.scene, this.key, w, h));
    this.img.setPosition(Math.round(-this.ax * w), Math.round(-this.ay * h));
  }
}

export function panel(scene: Phaser.Scene, x: number, y: number, w: number, h: number, tex = 'panel'): Panel {
  return new Panel(scene, x, y, tex, w, h);
}

export interface ButtonOpts {
  w: number;
  h: number;
  label?: string;
  icon?: string;
  iconScale?: number;
  textSize?: number;
  tex?: 'btn' | 'rbtn' | 'rbtn_pink' | 'card';
  /** Simge yazının üstünde değil solunda dursun */
  inline?: boolean;
  onClick: () => void;
}

/** Dokunmatik dostu piksel düğme */
export class Button extends Phaser.GameObjects.Container {
  bg: Panel | Phaser.GameObjects.Image;
  icon?: Phaser.GameObjects.Image;
  label?: Phaser.GameObjects.Text;
  private content: Phaser.GameObjects.GameObject[] = [];
  private pressed = false;
  private readonly tex: string;
  enabled = true;

  constructor(scene: Phaser.Scene, x: number, y: number, readonly opts: ButtonOpts) {
    super(scene, x, y);
    this.tex = opts.tex ?? 'btn';
    if (this.tex === 'btn' || this.tex === 'card') {
      this.bg = new Panel(scene, 0, 0, this.tex, opts.w, opts.h).setAnchor(0.5);
    } else {
      this.bg = scene.add.image(0, 0, this.tex).setDisplaySize(opts.w, opts.h);
    }
    this.add(this.bg);
    if (opts.icon) {
      const pos = opts.inline ? [10 - opts.w / 2, -1] : [0, opts.label ? -3 : -1];
      this.icon = scene.add.image(pos[0], pos[1], opts.icon).setScale(opts.iconScale ?? 1);
      this.add(this.icon);
      this.content.push(this.icon);
    }
    if (opts.label) {
      const pos = opts.inline ? [6, -1] : [0, opts.icon ? opts.h / 2 - 9 : -1];
      this.label = makeText(scene, pos[0], pos[1], opts.label, opts.textSize ?? 8).setOrigin(0.5);
      this.add(this.label);
      this.content.push(this.label);
      this.fitLabel();
    }
    this.setSize(opts.w, opts.h);
    this.setInteractive({ useHandCursor: true });
    this.on('pointerdown', () => this.setPressed(true));
    this.on('pointerout', () => this.setPressed(false));
    this.on('pointerup', () => {
      if (!this.pressed) return;
      this.setPressed(false);
      if (!this.enabled) return;
      sfx.click();
      opts.onClick();
    });
    scene.add.existing(this);
  }

  private setPressed(p: boolean): void {
    if (p === this.pressed) return;
    this.pressed = p;
    const dy = p ? 1 : -1;
    for (const c of this.content) (c as unknown as { y: number }).y += dy;
    if (this.bg instanceof Panel) {
      if (this.tex === 'btn') this.bg.setTexture(p ? 'btn_down' : 'btn');
    } else {
      this.bg.setTexture(p ? this.tex + '_down' : this.tex);
      this.bg.setDisplaySize(this.opts.w, this.opts.h);
    }
  }

  setLabel(s: string): this {
    if (this.label && this.label.text !== s) {
      this.label.setText(s);
      this.fitLabel();
    }
    return this;
  }

  private fitLabel(): void {
    const t = this.label!, size = this.opts.textSize ?? 8;
    if (t.style.fontSize !== `${size}px`) t.setFontSize(size);
    fitText(t, this.opts.w - (this.opts.inline ? 20 : 4), 6);
  }

  setIcon(key: string): this {
    this.icon?.setTexture(key);
    return this;
  }

  setEnabled(on: boolean): this {
    this.enabled = on;
    this.setAlpha(on ? 1 : 0.5);
    return this;
  }
}

export function stars(scene: Phaser.Scene, x: number, y: number, n: number, max = 5): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  for (let i = 0; i < max; i++) c.add(scene.add.image(i * 9, 0, i < n ? 'ic_star' : 'ic_star_empty').setOrigin(0, 0));
  return c;
}
