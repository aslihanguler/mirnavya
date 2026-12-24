import Phaser from 'phaser';
import { CAT_FRAMES, CAT_H, CAT_W, renderCatSheet } from '../art/catSprite';
import { castShadow, hasShadow, litWindows, SWAY_FRAMES, swayFrames, SWAYING } from '../art/derive';
import { PixelCanvas } from '../art/pixel';
import { BIKE_FRAMES, BIKE_H, BIKE_W, PLAYER_FRAMES, PLAYER_H, PLAYER_W, renderBikeSheet, renderPlayerSheet } from '../art/playerSprite';
import { renderProps } from '../art/props';
import { applyRibbons } from '../art/ribbons';
import { renderQuarterProps } from '../art/quarters';
import { renderTileset, TILE, TILE_COUNT } from '../art/tiles';
import { renderUi } from '../art/ui';
import { CATS } from '../data/cats';
import { setLang } from '../i18n';
import { save } from '../systems/save';

/** Karo setini su animasyonu için saklıyoruz */
export const tilesetRef: { pc: PixelCanvas | null; tex: Phaser.Textures.CanvasTexture | null } = { pc: null, tex: null };

function addSheet(scene: Phaser.Scene, key: string, pc: PixelCanvas, fw: number, fh: number, names: readonly string[]): void {
  const tex = scene.textures.addCanvas(key, pc.toCanvas());
  if (!tex) return;
  names.forEach((n, i) => tex.add(n, 0, i * fw, 0, fw, fh));
}

function glowTexture(scene: Phaser.Scene): void {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,220,140,0.85)');
  g.addColorStop(0.4, 'rgba(255,200,110,0.35)');
  g.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  scene.textures.addCanvas('glow', c);
}

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create(): void {
    const tiles = renderTileset();
    tilesetRef.pc = tiles;
    tilesetRef.tex = this.textures.addCanvas('tiles', tiles.toCanvas());
    for (let i = 0; i < TILE_COUNT; i++) tilesetRef.tex?.add('t' + i, 0, i * TILE, 0, TILE, TILE);

    addSheet(this, 'player', renderPlayerSheet(), PLAYER_W, PLAYER_H, PLAYER_FRAMES);
    addSheet(this, 'bike', renderBikeSheet(), BIKE_W, BIKE_H, BIKE_FRAMES);
    for (const def of CATS) {
      const sheet = renderCatSheet(def);
      addSheet(this, 'cat_' + def.key, sheet, CAT_W, CAT_H, CAT_FRAMES);
      // albümdeki "görülmedi" silueti (yalnızca oturan kare)
      const sil = new PixelCanvas(CAT_W, CAT_H);
      sil.blit(sheet, -CAT_FRAMES.indexOf('sit') * CAT_W, 0);
      sil.recolor(() => '#6a5a6a');
      addSheet(this, 'sil_' + def.key, sil, CAT_W, CAT_H, ['sit']);
    }
    for (const [k, pc] of Object.entries({ ...renderProps(), ...renderQuarterProps() })) {
      this.textures.addCanvas(k, pc.toCanvas());
      if (hasShadow(k)) this.textures.addCanvas('sh_' + k, castShadow(pc).toCanvas());
      if (k.startsWith('house_')) this.textures.addCanvas('lit_' + k, litWindows(pc).toCanvas());
      if (SWAYING.includes(k)) addSheet(this, 'sway_' + k, swayFrames(pc), pc.w + 2, pc.h, SWAY_FRAMES);
    }
    for (const [k, pc] of Object.entries(renderUi())) this.textures.addCanvas(k, pc.toCanvas());
    glowTexture(this);

    const f = (key: string, names: string[]) => names.map((frame) => ({ key, frame }));
    for (const k of SWAYING) this.anims.create({ key: 'sway_' + k, frames: f('sway_' + k, ['s0', 's1', 's0', 's2']), frameRate: 1.4, repeat: -1 });
    for (const dir of ['down', 'up', 'side']) {
      this.anims.create({ key: 'p_' + dir, frames: f('player', [`${dir}_1`, `${dir}_0`, `${dir}_2`, `${dir}_0`]), frameRate: 8, repeat: -1 });
    }
    for (const def of CATS) {
      const k = 'cat_' + def.key;
      this.anims.create({ key: def.key + '_walk', frames: f(k, ['walk1', 'walk2', 'walk3', 'walk4']), frameRate: 9, repeat: -1 });
      this.anims.create({ key: def.key + '_run', frames: f(k, ['walk1', 'walk2', 'walk3', 'walk4']), frameRate: 20, repeat: -1 });
      this.anims.create({ key: def.key + '_sit', frames: f(k, ['sit', 'sit', 'sit', 'sit', 'sit', 'sit', 'blink']), frameRate: 3, repeat: -1 });
      this.anims.create({ key: def.key + '_groom', frames: f(k, ['groom1', 'groom2', 'groom1', 'groom2', 'groom1', 'sit']), frameRate: 4, repeat: -1 });
      this.anims.create({ key: def.key + '_play', frames: f(k, ['sit', 'play', 'sit', 'play', 'play']), frameRate: 5, repeat: -1 });
      this.anims.create({ key: def.key + '_idle', frames: f(k, ['idle', 'idle', 'idle', 'idle2', 'idle', 'idle2']), frameRate: 2, repeat: -1 });
      this.anims.create({ key: def.key + '_eat', frames: f(k, ['eat', 'eat', 'eat', 'idle']), frameRate: 4, repeat: -1 });
    }

    save.load();
    setLang(save.data.settings.lang);
    applyRibbons(this);
    this.scene.start('Title');
  }
}
