import Phaser from 'phaser';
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

    // zemin: çim karoları + çiçekler
    const cols = Math.ceil(vw / TILE) + 1, rows = Math.ceil(vh / TILE) + 1;
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const r = (x * 7 + y * 13) % 11;
        const t = r === 0 ? T.FLOWERS : r < 3 ? T.GRASS2 : r < 5 ? T.GRASS3 : T.GRASS;
        this.add.image(x * TILE, y * TILE, 'tiles', 't' + t).setOrigin(0);
      }
    const roadY = Math.round(vh * 0.72);
    for (let x = 0; x < cols; x++) {
      for (const [dy, t] of [[-16, T.SIDEWALK], [0, T.ROAD_H], [16, T.SIDEWALK]] as const) {
        this.add.image(x * TILE, roadY + dy, 'tiles', 't' + t).setOrigin(0);
      }
    }
    for (const [k, fx, y] of [['tree0', 0.18, roadY - 16], ['tree2', 0.86, roadY - 18], ['lamp', 0.7, roadY - 16]] as const) {
      const img = this.add.image(Math.round(vw * fx), y, k).setOrigin(0.5, 1);
      this.children.moveBelow(this.add.image(img.x - img.width / 2, y, 'sh_' + k).setOrigin(0, 1), img);
    }
    // yol kenarında oyalanan kediler
    const idle = Phaser.Utils.Array.Shuffle(CATS.slice(20, 50)).slice(0, 3);
    idle.forEach((def, i) => {
      const x = Math.round(vw * [0.22, 0.56, 0.84][i]), y = Math.min(vh - 8, roadY + [56, 74, 50][i]);
      this.add.image(x, y, 'shadow').setOrigin(0.5, 0.6);
      this.add.sprite(x, y, 'cat_' + def.key).setOrigin(0.5, 1).setFlipX(i === 2).play(def.key + ['_sit', '_groom', '_play'][i]);
    });

    // yürüyen kediler
    const picks = Phaser.Utils.Array.Shuffle(CATS.slice(0, 20)).slice(0, 5);
    picks.forEach((def, i) => {
      const img = this.add.sprite(-30 - i * 46, roadY + 10, 'cat_' + def.key).setOrigin(0.5, 1);
      img.play(def.key + '_walk');
      this.walkers.push({ img, speed: 16 + Math.random() * 6 });
    });

    // dil düğmesi: sağ üstte, çentiğin altında
    const cx = vw / 2;
    const tw = Math.min(200, vw - 16);
    const inset = safeInsets();
    const langX = vw - 4 - inset.r / this.zoom - 33, langY = 4 + inset.t / this.zoom + 9;
    new Button(this, langX, langY, { w: 66, h: 18, icon: 'ic_globe', inline: true, label: LANGS.find((l) => l.id === lang)!.name, onClick: () => this.askLanguage() });

    // başlık: tabelanın üstünde bir kedi oturur (yabancı dillerde ad tek başına kediyi anlatmıyor)
    let titleY = Math.max(24, Math.round(vh * 0.12));
    if (cx + tw / 2 > langX - 33) titleY = Math.max(titleY, langY + 14);
    this.add.existing(panel(this, cx - tw / 2, titleY - 4, tw, 50));
    const title = makeText(this, cx, titleY - 1, L.title, 24, C.ink, { fontStyle: 'bold' }).setOrigin(0.5, 0);
    fitText(makeText(this, cx, titleY + 29, L.tagline, 8, C.inkSoft).setOrigin(0.5, 0), tw - 12);
    this.tweens.add({ targets: title, y: titleY - 2.5, yoyo: true, repeat: -1, duration: 1200, ease: 'Sine.InOut' });
    this.add.image(cx - tw / 2 + 12, titleY + 11, 'ic_paw');
    this.add.image(cx + tw / 2 - 12, titleY + 11, 'ic_paw');
    this.add.sprite(Math.round(cx - tw / 2 + 34), titleY - 3, 'cat_tekir').setOrigin(0.5, 1).play('tekir_sit');

    const has = save.hasSave() && save.data.day > 1;
    const by = Math.max(titleY + 46 + 14, Math.min(vh * 0.48, roadY - 50));
    new Button(this, cx, by, { w: 96, h: 22, label: has ? L.menu.resume(save.data.day) : L.menu.start, onClick: () => this.start() });
    if (has || save.friendCount > 0) {
      new Button(this, cx, by + 26, { w: 96, h: 18, label: L.menu.newGame, textSize: 7, onClick: () => this.askReset() });
    }
    makeText(this, vw - 4, vh - 4, 'v1.5', 7, C.cream, { stroke: C.ink, strokeThickness: 3 }).setOrigin(1, 1);
    refreshTextResolution(this, this.zoom);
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
