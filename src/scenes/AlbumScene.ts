import Phaser from 'phaser';
import { calcZoom, C } from '../config';
import {
  CATS, PERSONALITY_NAMES, RARITY_COLORS, RARITY_NAMES, RARITY_UNLOCK, TIME_NAMES, ZONE_NAMES, type CatDef, type Rarity,
} from '../data/cats';
import { FOODS } from '../data/foods';
import { save } from '../systems/save';
import { safeInsets } from '../systems/state';
import { Button, makeText, panel, refreshTextResolution, stars } from '../ui/widgets';

const CARD_W = 34;
const CARD_H = 40;
const GAP = 3;
/** Izgara içeriği, ana kameranın görmediği uzak bir bölgede durur */
const GRID_ORIGIN = 5000;

export class AlbumScene extends Phaser.Scene {
  private zoom = 2;
  private vw = 0;
  private vh = 0;
  private ui!: Phaser.GameObjects.Container;
  private grid!: Phaser.GameObjects.Container;
  private gridCam!: Phaser.Cameras.Scene2D.Camera;
  private area = { x: 0, y: 0, w: 0, h: 0 };
  private cols = 5;
  private maxScroll = 0;
  private drag: { id: number; y: number; scroll: number; moved: boolean } | null = null;
  private detail: Phaser.GameObjects.Container | null = null;
  private detailIndex = -1;

  constructor() {
    super('Album');
  }

  create(): void {
    this.cameras.main.setOrigin(0, 0);
    this.build();
    this.scale.on('resize', this.build, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.build, this));

    const kb = this.input.keyboard!;
    kb.on('keydown-ESC', () => (this.detail ? this.closeDetail() : this.close()));
    kb.on('keydown-E', () => this.close());
    kb.on('keydown-LEFT', () => this.detail && this.openDetail((this.detailIndex + CATS.length - 1) % CATS.length));
    kb.on('keydown-RIGHT', () => this.detail && this.openDetail((this.detailIndex + 1) % CATS.length));

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.detail) return;
      const vx = p.x / this.zoom, vy = p.y / this.zoom;
      const a = this.area;
      if (vx < a.x || vy < a.y || vx > a.x + a.w || vy > a.y + a.h) return;
      this.drag = { id: p.id, y: vy, scroll: this.gridCam.scrollY, moved: false };
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.drag || p.id !== this.drag.id || !p.isDown) return;
      const dy = p.y / this.zoom - this.drag.y;
      if (Math.abs(dy) > 3) this.drag.moved = true;
      this.gridCam.scrollY = Phaser.Math.Clamp(this.drag.scroll - dy, 0, this.maxScroll);
    });
    this.input.on('pointerup', (p: Phaser.Input.Pointer) => {
      if (!this.drag || p.id !== this.drag.id) return;
      const tap = !this.drag.moved;
      this.drag = null;
      if (tap) this.tapGrid(p.x / this.zoom, p.y / this.zoom);
    });
    this.input.on('wheel', (_p: unknown, _o: unknown, _dx: number, dy: number) => {
      if (this.detail) return;
      this.gridCam.scrollY = Phaser.Math.Clamp(this.gridCam.scrollY + dy * 0.2, 0, this.maxScroll);
    });
  }

  private build(): void {
    const keepScroll = this.gridCam?.scrollY ?? 0;
    this.children.removeAll(true);
    if (this.gridCam) this.cameras.remove(this.gridCam);
    this.detail = null;

    const w = this.scale.width, h = this.scale.height;
    this.zoom = calcZoom(w, h);
    this.registry.set('zoom', this.zoom);
    this.cameras.main.setZoom(this.zoom);
    this.vw = w / this.zoom;
    this.vh = h / this.zoom;
    const s = safeInsets();
    const ml = 4 + s.l / this.zoom, mr = 4 + s.r / this.zoom, mt = 4 + s.t / this.zoom, mb = 4 + s.b / this.zoom;

    this.ui = this.add.container(0, 0);
    this.ui.add(this.add.rectangle(0, 0, this.vw, this.vh, 0x1a1020, 0.7).setOrigin(0).setInteractive());
    const pw = this.vw - ml - mr, ph = this.vh - mt - mb;
    this.ui.add(panel(this, ml, mt, pw, ph));
    this.ui.add(makeText(this, ml + 8, mt + 5, 'Kedi Albümü', 11, C.ink, { fontStyle: 'bold' }));
    const comp = save.completion;
    this.ui.add(makeText(this, ml + 8, mt + 18, `${comp.friends}/${comp.total} dost · ${comp.seen} görüldü`, 7, C.inkSoft));
    this.ui.add(new Button(this, ml + pw - 12, mt + 12, { w: 18, h: 18, icon: 'ic_close', onClick: () => this.close() }));

    const next = ([2, 3, 4, 5] as Rarity[]).find((r) => comp.friends < RARITY_UNLOCK[r]);
    const hintText = next
      ? `${RARITY_NAMES[next]} kediler ${RARITY_UNLOCK[next]} dostta görünmeye başlar`
      : 'Tüm nadirlikler açıldı!';
    const hint = makeText(this, ml + 8, mt + ph - 12, hintText, 7, C.inkSoft);
    this.ui.add(hint);

    this.area = { x: ml + 6, y: mt + 28, w: pw - 12, h: ph - 28 - 15 };
    this.cols = Math.max(3, Math.floor((this.area.w + GAP) / (CARD_W + GAP)));
    const usedW = this.cols * (CARD_W + GAP) - GAP;
    const padX = Math.floor((this.area.w - usedW) / 2);

    this.grid = this.add.container(GRID_ORIGIN, 0);
    CATS.forEach((def, i) => {
      const cx = padX + (i % this.cols) * (CARD_W + GAP);
      const cy = 2 + Math.floor(i / this.cols) * (CARD_H + GAP);
      this.grid.add(this.makeCard(def, cx, cy));
    });
    const rows = Math.ceil(CATS.length / this.cols);
    this.maxScroll = Math.max(0, rows * (CARD_H + GAP) + 4 - this.area.h);

    this.gridCam = this.cameras.add(this.area.x * this.zoom, this.area.y * this.zoom, this.area.w * this.zoom, this.area.h * this.zoom);
    this.gridCam.setOrigin(0, 0).setZoom(this.zoom).setScroll(GRID_ORIGIN, Math.min(keepScroll, this.maxScroll));
    this.gridCam.ignore(this.ui);
    this.cameras.main.ignore(this.grid);
    refreshTextResolution(this, this.zoom);
  }

  private makeCard(def: CatDef, x: number, y: number): Phaser.GameObjects.Container {
    const friend = save.isFriend(def.key);
    const seen = !!save.data.seen[def.key];
    const c = this.add.container(x, y);
    c.add(panel(this, 0, 0, CARD_W, CARD_H, friend ? 'card' : 'card_dim'));
    c.add(this.add.rectangle(2, CARD_H - 6, CARD_W - 4, 3, Phaser.Display.Color.HexStringToColor(RARITY_COLORS[def.rarity]).color).setOrigin(0));
    const sprite = this.add.image(CARD_W / 2, 30, (seen ? 'cat_' : 'sil_') + def.key, friend ? 'idle' : 'loaf').setOrigin(0.5, 1);
    if (seen && !friend) sprite.setAlpha(0.55);
    c.add(sprite);
    c.add(makeText(this, 3, 2, String(def.id).padStart(2, '0'), 7, friend ? C.ink : C.inkSoft));
    if (friend) c.add(this.add.image(CARD_W - 6, 6, 'ic_heart'));
    return c;
  }

  private tapGrid(vx: number, vy: number): void {
    const usedW = this.cols * (CARD_W + GAP) - GAP;
    const padX = Math.floor((this.area.w - usedW) / 2);
    const lx = vx - this.area.x - padX;
    const ly = vy - this.area.y + this.gridCam.scrollY - 2;
    if (lx < 0 || ly < 0) return;
    const col = Math.floor(lx / (CARD_W + GAP));
    const row = Math.floor(ly / (CARD_H + GAP));
    if (col >= this.cols || lx % (CARD_W + GAP) > CARD_W || ly % (CARD_H + GAP) > CARD_H) return;
    const i = row * this.cols + col;
    if (i >= 0 && i < CATS.length) this.openDetail(i);
  }

  private openDetail(i: number): void {
    this.closeDetail();
    this.detailIndex = i;
    const def = CATS[i];
    const friend = save.data.friends[def.key];
    const seen = !!save.data.seen[def.key];
    this.gridCam.setVisible(false);

    const d = this.add.container(0, 0);
    this.detail = d;
    this.ui.add(d);
    const w = Math.min(230, this.vw - 12), h = Math.min(170, this.vh - 12);
    const x = Math.round((this.vw - w) / 2), y = Math.round((this.vh - h) / 2);
    d.add(this.add.rectangle(0, 0, this.vw, this.vh, 0x1a1020, 0.35).setOrigin(0).setInteractive());
    d.add(panel(this, x, y, w, h));

    const wide = w >= 200;
    const spriteX = wide ? x + 48 : x + w / 2;
    const spriteY = wide ? y + 78 : y + 70;
    d.add(this.add.image(spriteX, spriteY - 30, 'glow').setScale(1.1).setAlpha(friend ? 0.5 : 0));
    // siluet ayrı doku: renk boyama (tint) Canvas çizicide desteklenmiyor
    const sprite = this.add.image(spriteX, spriteY, (seen ? 'cat_' : 'sil_') + def.key, friend ? 'idle' : 'loaf').setOrigin(0.5, 1).setScale(3);
    d.add(sprite);
    if (friend) this.tweens.add({ targets: sprite, scaleY: { from: 2.9, to: 3 }, yoyo: true, repeat: -1, duration: 900 });

    const tx = wide ? x + 96 : x + 10;
    let ty = wide ? y + 8 : spriteY + 4;
    const name = seen ? def.name : '???';
    d.add(makeText(this, tx, ty, `#${String(def.id).padStart(2, '0')} ${name}`, 10, C.ink, { fontStyle: 'bold', wordWrap: { width: x + w - tx - 22 } }));
    ty += wide ? 14 : 13;
    d.add(stars(this, tx, ty, def.rarity));
    d.add(makeText(this, tx + 44, ty - 1, RARITY_NAMES[def.rarity], 7, RARITY_COLORS[def.rarity]));
    ty += 11;

    const info: string[] = [];
    if (friend) {
      info.push(`Sevdiği mama: ${FOODS[def.fav].name}`);
      info.push(`Karakter: ${PERSONALITY_NAMES[def.personality]}`);
      info.push(`Nerede: ${def.zones.map((z) => ZONE_NAMES[z]).join(', ')}`);
      info.push(`Ne zaman: ${TIME_NAMES[def.time ?? 'any']}`);
      info.push(`Dost oldunuz: ${friend.since}. gün · Bağ: ${friend.bond}`);
      info.push(`Beslendi: ${save.data.fed[def.key] ?? 0} kez`);
    } else if (seen) {
      info.push(`Nerede: ${def.zones.map((z) => ZONE_NAMES[z]).join(', ')}`);
      info.push(`Güven: ${Math.floor(save.data.trust[def.key] ?? 0)}/100`);
      info.push(`Beslendi: ${save.data.fed[def.key] ?? 0} kez`);
      info.push('Sevdiği mamayı bulursan daha çabuk güvenir.');
    } else {
      const locked = save.friendCount < RARITY_UNLOCK[def.rarity];
      info.push(locked ? `${RARITY_UNLOCK[def.rarity]} dosta ulaşınca görünmeye başlar.` : 'Henüz görülmedi.');
      info.push(`İpucu: ${ZONE_NAMES[def.zones[0]]} civarına bak.`);
    }
    const healed = save.data.healed[def.key] ?? 0;
    if (seen && healed) info.push(`İyileştirildi: ${healed} kez`);
    const infoW = x + w - tx - 8;
    const infoText = makeText(this, tx, ty, info.join('\n'), 7, C.ink, { wordWrap: { width: infoW }, lineSpacing: 1 });
    d.add(infoText);
    if (friend) {
      const descY = wide ? Math.max(ty + infoText.height + 4, spriteY + 6) : ty + infoText.height + 4;
      const descX = wide ? x + 10 : tx;
      d.add(makeText(this, descX, descY, def.desc, 7, C.inkSoft, { wordWrap: { width: x + w - descX - 8 }, fontStyle: 'italic' }));
    }

    d.add(new Button(this, x + w - 12, y + 12, { w: 18, h: 18, icon: 'ic_close', onClick: () => this.closeDetail() }));
    d.add(new Button(this, x + 14, y + h - 13, { w: 20, h: 16, label: '<', onClick: () => this.openDetail((i + CATS.length - 1) % CATS.length) }));
    d.add(new Button(this, x + w - 14, y + h - 13, { w: 20, h: 16, label: '>', onClick: () => this.openDetail((i + 1) % CATS.length) }));
    refreshTextResolution(this, this.zoom);
  }

  private closeDetail(): void {
    this.detail?.destroy();
    this.detail = null;
    this.gridCam?.setVisible(true);
  }

  private close(): void {
    this.scene.stop();
    this.game.events.emit('album-closed');
  }
}
