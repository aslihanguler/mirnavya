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

/** Sahnedeki tüm yazıları yeni piksel ölçeğine göre keskinleştir */
export function refreshTextResolution(scene: Phaser.Scene, zoom: number): void {
  const visit = (list: Phaser.GameObjects.GameObject[]) => {
    for (const o of list) {
      if (o instanceof Phaser.GameObjects.Text) o.setResolution(zoom);
      else if (o instanceof Phaser.GameObjects.Container) visit(o.list);
    }
  };
  visit(scene.children.list);
}

export function panel(scene: Phaser.Scene, x: number, y: number, w: number, h: number, tex = 'panel'): Phaser.GameObjects.NineSlice {
  return scene.add.nineslice(x, y, tex, undefined, w, h, 4, 4, 3, 4).setOrigin(0, 0);
}

export interface ButtonOpts {
  w: number;
  h: number;
  label?: string;
  icon?: string;
  iconScale?: number;
  textSize?: number;
  tex?: 'btn' | 'rbtn' | 'rbtn_pink' | 'card';
  onClick: () => void;
}

/** Dokunmatik dostu piksel düğme */
export class Button extends Phaser.GameObjects.Container {
  bg: Phaser.GameObjects.NineSlice | Phaser.GameObjects.Image;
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
      this.bg = scene.add.nineslice(0, 0, this.tex, undefined, opts.w, opts.h, 4, 4, 3, 4);
    } else {
      this.bg = scene.add.image(0, 0, this.tex).setDisplaySize(opts.w, opts.h);
    }
    this.add(this.bg);
    if (opts.icon) {
      this.icon = scene.add.image(0, opts.label ? -3 : -1, opts.icon).setScale(opts.iconScale ?? 1);
      this.add(this.icon);
      this.content.push(this.icon);
    }
    if (opts.label) {
      this.label = makeText(scene, 0, opts.icon ? opts.h / 2 - 9 : -1, opts.label, opts.textSize ?? 8).setOrigin(0.5);
      this.add(this.label);
      this.content.push(this.label);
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
    if (this.bg instanceof Phaser.GameObjects.NineSlice) {
      if (this.tex === 'btn') this.bg.setTexture(p ? 'btn_down' : 'btn');
    } else {
      this.bg.setTexture(p ? this.tex + '_down' : this.tex);
      this.bg.setDisplaySize(this.opts.w, this.opts.h);
    }
  }

  setLabel(s: string): this {
    this.label?.setText(s);
    return this;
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
