import Phaser from 'phaser';
import { paintGround } from '../art/ground';
import { type Decor, drawDecor } from '../art/groundDecor';
import { T, TILE } from '../art/tiles';
import { calcZoom, C } from '../config';
import { CATS } from '../data/cats';
import { L, lang, LANGS } from '../i18n';
import { sfx } from '../systems/audio';
import { save } from '../systems/save';
import { safeInsets } from '../systems/state';
import { languageMenu } from '../ui/languageMenu';
import { Button, fitText, makeText, panel, refreshTextResolution } from '../ui/widgets';

interface Walker { img: Phaser.GameObjects.Sprite; speed: number }

export class TitleScene extends Phaser.Scene {
  private zoom = 2;
  private walkers: Walker[] = [];
  /** Açık pencere (yeni oyun onayı ya da dil seçimi) */
  private modal: Phaser.GameObjects.Container | null = null;

  constructor() {
    super('Title');
  }

  create(): void {
    this.cameras.main.setOrigin(0, 0);
    this.build();
    this.scale.on('resize', this.build, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.build, this));
    this.input.keyboard?.on('keydown-ENTER', () => this.start());
    this.input.keyboard?.on('keydown-SPACE', () => this.start());
  }

  private build(): void {
    this.children.removeAll(true);
    this.walkers = [];
    this.modal = null;
    const w = this.scale.width, h = this.scale.height;
    this.zoom = calcZoom(w, h);
    this.registry.set('zoom', this.zoom);
    this.cameras.main.setZoom(this.zoom);
    const vw = w / this.zoom, vh = h / this.zoom;

    const cx = vw / 2;
    const tw = Math.min(200, vw - 16);
    const inset = safeInsets();
    const langX = vw - 4 - inset.r / this.zoom - 33, langY = 4 + inset.t / this.zoom + 9;
    let titleY = Math.max(24, Math.round(vh * 0.12));
    if (cx + tw / 2 > langX - 33) titleY = Math.max(titleY, langY + 14);

    // başlığın altına sığıyorsa evimiz, sığmıyorsa yalnızca ağaçlı sokak
    let roadY = Math.round((vh * 0.66) / TILE) * TILE;
    const cosy = roadY - 18 - 106 >= titleY + 44 && roadY + 104 <= vh;
    if (!cosy) roadY = Math.round((vh * 0.72) / TILE) * TILE;
    this.paintStreet(vw, vh, roadY, cosy);
    const base = roadY - 18;
    const place = (key: string, x: number, y: number) => {
      const img = this.add.image(Math.round(x), y, key).setOrigin(0.5, 1);
      if (this.textures.exists('sh_' + key)) this.children.moveBelow(this.add.image(img.x - img.width / 2, y, 'sh_' + key).setOrigin(0, 1), img);
      return img;
    };
    if (cosy) {
      place('tree0', cx - Math.max(84, vw * 0.44), base - 14);
      place('tree2', cx + Math.max(84, vw * 0.44), base - 6);
      place('house_home', cx, base);
      this.add.image(cx + 14, base - 46, 'cat_sarman', 'sleep').setOrigin(0.5, 1);
      place('flowerpot', cx - 19, base + 6);
      place('flowerpot', cx + 19, base + 6);
      place('mailbox', cx - 62, base + 12);
      place('lamp', cx + 66, roadY - 1);
    } else {
      place('tree0', vw * 0.12, roadY - 16);
      place('tree2', vw * 0.9, roadY - 18);
      place('lamp', vw * 0.72, roadY - 1);
    }
    // evin önünde oyalanan kediler
    const idle = Phaser.Utils.Array.Shuffle(CATS.slice(20, 50)).slice(0, 3);
    idle.forEach((def, i) => {
      const x = Math.round(cosy ? cx + [-40, 42, 78][i] : vw * [0.22, 0.56, 0.84][i]);
      const y = cosy ? base + [13, 10, 0][i] : Math.min(vh - 8, roadY + [62, 74, 58][i]);
      this.add.image(x, y, 'shadow').setOrigin(0.5, 0.6);
      this.add.sprite(x, y, 'cat_' + def.key).setOrigin(0.5, 1).setFlipX(i > 0).play(def.key + ['_sit', '_groom', '_play'][i]);
    });

    // yürüyen kediler
    const picks = Phaser.Utils.Array.Shuffle(CATS.slice(0, 20)).slice(0, 5);
    picks.forEach((def, i) => {
      const img = this.add.sprite(-30 - i * 46, roadY + 21, 'cat_' + def.key).setOrigin(0.5, 1);
      img.play(def.key + '_walk');
      this.walkers.push({ img, speed: 16 + Math.random() * 6 });
    });

    // dil düğmesi: sağ üstte, çentiğin altında
    new Button(this, langX, langY, { w: 66, h: 18, icon: 'ic_globe', inline: true, label: LANGS.find((l) => l.id === lang)!.name, onClick: () => this.askLanguage() });

    // başlık: tabelanın üstünde bir kedi oturur (yabancı dillerde ad tek başına kediyi anlatmıyor)
    this.add.existing(panel(this, cx - tw / 2, titleY - 4, tw, 50));
    const title = makeText(this, cx, titleY - 1, L.title, 24, C.ink, { fontStyle: 'bold' }).setOrigin(0.5, 0);
    fitText(makeText(this, cx, titleY + 29, L.tagline, 8, C.inkSoft).setOrigin(0.5, 0), tw - 12);
    this.tweens.add({ targets: title, y: titleY - 2.5, yoyo: true, repeat: -1, duration: 1200, ease: 'Sine.InOut' });
    this.add.image(cx - tw / 2 + 12, titleY + 11, 'ic_paw');
    this.add.image(cx + tw / 2 - 12, titleY + 11, 'ic_paw');
    this.add.sprite(Math.round(cx - tw / 2 + 34), titleY - 3, 'cat_tekir').setOrigin(0.5, 1).play('tekir_sit');

    const has = save.hasSave() && save.data.day > 1;
    const by = cosy ? Math.min(roadY + 68, vh - 44) : Math.max(titleY + 46 + 14, Math.min(vh * 0.48, roadY - 50));
    new Button(this, cx, by, { w: 96, h: 22, label: has ? L.menu.resume(save.data.day) : L.menu.start, onClick: () => this.start() });
    if (has || save.friendCount > 0) {
      new Button(this, cx, by + 26, { w: 96, h: 18, label: L.menu.newGame, textSize: 7, onClick: () => this.askReset() });
    }
    makeText(this, vw - 4, vh - 4, 'v1.6', 7, C.cream, { stroke: C.ink, strokeThickness: 3 }).setOrigin(1, 1);
    refreshTextResolution(this, this.zoom);
  }

  /** Başlığın arkasındaki sokak: oyunun kendi zemin fırçasıyla */
  private paintStreet(vw: number, vh: number, roadY: number, path: boolean): void {
    const cols = Math.ceil(vw / TILE) + 1, rows = Math.ceil(vh / TILE) + 1, r = roadY / TILE;
    const tiles = Array.from({ length: rows }, (_, y) => Array<number>(cols).fill(y === r - 1 || y === r + 2 ? T.SIDEWALK : y === r || y === r + 1 ? T.ROAD : T.GRASS));
    const cx = Math.round(vw / 2);
    const pc = paintGround(tiles, path ? { paths: [{ x: cx, y: roadY - 18, w: 10, sway: 0, end: roadY - 13 }] } : {});
    const decor: Decor[] = [
      { kind: 'puddle', x: Math.round(vw * 0.26), y: roadY + 22, rx: 13, ry: 5 },
      { kind: 'manhole', x: Math.round(vw * 0.7), y: roadY + 15 },
      { kind: 'litter', x: 0, y: roadY - 12, w: vw, h: 56, n: 16 },
      { kind: 'paws', x: Math.round(vw * 0.1), y: roadY + 38, n: 6, dx: 8, dy: 0 },
    ];
    for (let y = 20, i = 0; y < vh; y += 34) for (let x = 18 + (y % 3) * 14; x < vw; x += 62, i++) if (y < roadY - 26 || y > roadY + 62) decor.push({ kind: 'clump', x, y, c: (i % 3) as 0 | 1 | 2 });
    drawDecor(pc, decor);
    if (this.textures.exists('baslik_zemin')) this.textures.remove('baslik_zemin');
    this.textures.addCanvas('baslik_zemin', pc.toCanvas());
    this.add.image(0, 0, 'baslik_zemin').setOrigin(0);
  }

  /** Ekranı karartıp ortasına pencere açar */
  private openModal(build: (c: Phaser.GameObjects.Container, vw: number, vh: number) => void): void {
    if (this.modal) return;
    const vw = this.scale.width / this.zoom, vh = this.scale.height / this.zoom;
    const c = this.add.container(0, 0);
    this.modal = c;
    c.add(this.add.rectangle(0, 0, vw, vh, 0x1a1020, 0.6).setOrigin(0).setInteractive());
    build(c, vw, vh);
    refreshTextResolution(this, this.zoom);
  }

  private askLanguage(): void {
    this.openModal((c, vw, vh) => languageMenu(this, c, vw, vh, () => this.build()));
  }

  private askReset(): void {
    this.openModal((c, vw, vh) => {
      const w = Math.min(170, vw - 16);
      const text = makeText(this, vw / 2, 0, L.menu.resetAsk, 8, C.ink, { align: 'center', wordWrap: { width: w - 16 } }).setOrigin(0.5, 0);
      const h = Math.max(62, Math.ceil(text.height) + 42);
      const x = (vw - w) / 2, y = (vh - h) / 2;
      c.add([panel(this, x, y, w, h), text.setY(y + 9)]);
      c.add(new Button(this, vw / 2 - 32, y + h - 14, { w: 56, h: 18, label: L.menu.reset, onClick: () => { save.reset(); this.build(); } }));
      c.add(new Button(this, vw / 2 + 32, y + h - 14, { w: 56, h: 18, label: L.cancel, onClick: () => { c.destroy(); this.modal = null; } }));
    });
  }

  private start(): void {
    if (this.modal) return;
    sfx.unlock();
    sfx.meow();
    this.cameras.main.fadeOut(500, 42, 31, 46);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Game'));
  }

  update(_t: number, delta: number): void {
    const vw = this.scale.width / this.zoom;
    for (const w of this.walkers) {
      w.img.x += (w.speed * delta) / 1000;
      if (w.img.x > vw + 30) w.img.x = -30;
    }
  }
}
