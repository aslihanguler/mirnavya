import Phaser from 'phaser';
import { calcZoom, C, DUSK, formatClock } from '../config';
import { RARITY_COLORS, RARITY_NAMES, type CatDef } from '../data/cats';
import { FOODS } from '../data/foods';
import { sfx } from '../systems/audio';
import { save } from '../systems/save';
import { joystick, runtime, safeInsets } from '../systems/state';
import { Button, makeText, panel, refreshTextResolution, stars } from '../ui/widgets';
import type { DaySummary, GameScene } from './GameScene';

const JOY_R = 20;

export class UIScene extends Phaser.Scene {
  private zoom = 2;
  private vw = 0;
  private vh = 0;
  private margin = { t: 4, r: 4, b: 4, l: 4 };
  private hud!: Phaser.GameObjects.Container;
  private clockPanel!: Phaser.GameObjects.NineSlice;
  private timeIcon!: Phaser.GameObjects.Image;
  private dayText!: Phaser.GameObjects.Text;
  private clockText!: Phaser.GameObjects.Text;
  private statusText!: Phaser.GameObjects.Text;
  private albumBtn!: Button;
  private soundBtn!: Button;
  private foodBtn!: Button;
  private foodBadge!: Phaser.GameObjects.NineSlice;
  private foodCount!: Phaser.GameObjects.Text;
  private cycleBtn!: Button;
  private crouchBtn!: Button;
  private doorBtn!: Button;
  private keyHint!: Phaser.GameObjects.Text;
  private joyBase!: Phaser.GameObjects.Image;
  private joyKnob!: Phaser.GameObjects.Image;
  private joyId = -1;
  private joyOrigin = { x: 0, y: 0 };
  private toastBox!: Phaser.GameObjects.Container;
  private toastBg!: Phaser.GameObjects.NineSlice;
  private toastText!: Phaser.GameObjects.Text;
  private toastQueue: { text: string; ms: number }[] = [];
  private toastUntil = 0;
  private toastShownAt = 0;
  private modal: Phaser.GameObjects.Container | null = null;
  private isTouch = false;

  constructor() {
    super('UI');
  }

  create(): void {
    this.isTouch = this.sys.game.device.input.touch;
    this.input.addPointer(2);
    this.cameras.main.setOrigin(0, 0);

    this.hud = this.add.container(0, 0);
    this.clockPanel = panel(this, 0, 0, 72, 22, 'panel_dark');
    this.timeIcon = this.add.image(0, 0, 'ic_sun');
    this.dayText = makeText(this, 0, 0, 'Gün 1', 8, C.cream);
    this.clockText = makeText(this, 0, 0, '07:00', 8, '#f8d890');
    this.statusText = makeText(this, 0, 0, '', 7, C.cream, { stroke: C.ink, strokeThickness: 3 });
    this.hud.add([this.clockPanel, this.timeIcon, this.dayText, this.clockText, this.statusText]);

    this.albumBtn = new Button(this, 0, 0, { w: 32, h: 26, icon: 'ic_paw', label: '0/50', textSize: 7, onClick: () => this.openAlbum() });
    this.soundBtn = new Button(this, 0, 0, { w: 18, h: 18, icon: 'ic_sound_on', onClick: () => this.toggleSound() });
    this.foodBtn = new Button(this, 0, 0, { w: 38, h: 38, tex: 'rbtn', icon: 'food_kuru', iconScale: 1.3, onClick: () => this.game.events.emit('ui-food') });
    this.foodBadge = panel(this, 0, 0, 18, 12, 'panel_dark');
    this.foodCount = makeText(this, 0, 0, '0', 7, C.cream).setOrigin(0.5);
    this.cycleBtn = new Button(this, 0, 0, { w: 16, h: 14, icon: 'ic_cycle', onClick: () => this.game.events.emit('ui-cycle') });
    this.crouchBtn = new Button(this, 0, 0, { w: 36, h: 18, label: 'Çömel', onClick: () => this.game.events.emit('ui-crouch') });
    this.doorBtn = new Button(this, 0, 0, { w: 46, h: 30, icon: 'ic_home', label: 'Eve Gir', onClick: () => this.doorRequest() });
    this.keyHint = makeText(this, 0, 0, 'WASD/Oklar: yürü · Shift: sessiz · Boşluk: mama · Q: mama türü · C: çömel · E: albüm · Enter: eve gir', 7, C.cream, {
      stroke: C.ink,
      strokeThickness: 3,
    }).setAlpha(0.85);
    this.hud.add([this.albumBtn, this.soundBtn, this.foodBtn, this.foodBadge, this.foodCount, this.cycleBtn, this.crouchBtn, this.doorBtn, this.keyHint]);

    this.joyBase = this.add.image(0, 0, 'joy_base').setVisible(false).setScale(0.9);
    this.joyKnob = this.add.image(0, 0, 'joy_knob').setVisible(false);
    this.hud.add([this.joyBase, this.joyKnob]);

    this.toastBg = panel(this, 0, 0, 100, 16, 'panel_dark');
    this.toastText = makeText(this, 0, 0, '', 8, C.cream, { align: 'center' }).setOrigin(0.5, 0);
    this.toastBox = this.add.container(0, 0, [this.toastBg, this.toastText]).setAlpha(0);

    this.setupJoystick();

    const ev = this.game.events;
    const handlers: [string, (...a: never[]) => void][] = [
      ['toast', (t: string, ms: number) => this.toast(t, ms)],
      ['new-friend', (def: CatDef, isNew: boolean, bond: number) => this.showNewFriend(def, isNew, bond)],
      ['day-summary', (s: DaySummary) => this.showSummary(s)],
      ['open-album', () => this.openAlbum()],
      ['door-request', () => this.doorRequest()],
      ['album-closed', () => this.closeAlbum()],
      ['day-start', () => this.onDayStart()],
    ];
    for (const [n, h] of handlers) ev.on(n, h as (...a: unknown[]) => void);
    this.events.once('shutdown', () => {
      for (const [n, h] of handlers) ev.off(n, h as (...a: unknown[]) => void);
    });
    this.scale.on('resize', this.layout, this);
    this.layout();
    this.onDayStart();
  }

  private onDayStart(): void {
    this.closeModal();
    this.hud.setVisible(true);
  }

  // ——— yerleşim ———

  private layout(): void {
    const w = this.scale.width, h = this.scale.height;
    this.zoom = calcZoom(w, h);
    this.registry.set('zoom', this.zoom);
    this.cameras.main.setZoom(this.zoom);
    this.vw = w / this.zoom;
    this.vh = h / this.zoom;
    const s = safeInsets();
    const mt = 4 + s.t / this.zoom, mr = 4 + s.r / this.zoom, mb = 4 + s.b / this.zoom, ml = 4 + s.l / this.zoom;
    this.margin = { t: mt, r: mr, b: mb, l: ml };

    this.clockPanel.setPosition(ml, mt);
    this.timeIcon.setPosition(ml + 11, mt + 11);
    this.dayText.setPosition(ml + 22, mt + 2);
    this.clockText.setPosition(ml + 22, mt + 11);
    this.statusText.setPosition(ml + 2, mt + 25);

    this.albumBtn.setPosition(this.vw - mr - 16, mt + 13);
    this.soundBtn.setPosition(this.vw - mr - 32 - 12, mt + 9);

    const fx = this.vw - mr - 21, fy = this.vh - mb - 21;
    this.foodBtn.setPosition(fx, fy);
    this.foodBadge.setPosition(fx + 6, fy + 8);
    this.foodCount.setPosition(fx + 15, fy + 14);
    this.cycleBtn.setPosition(fx - 19, fy - 17);
    this.crouchBtn.setPosition(fx - 44, fy + 9);
    this.doorBtn.setPosition(fx - 8, fy - 46);

    this.keyHint.setPosition(ml, this.vh - mb - 10);
    this.keyHint.setWordWrapWidth(Math.max(80, this.vw - ml - 110));
    this.keyHint.setY(this.vh - mb - this.keyHint.height);
    this.keyHint.setVisible(!this.isTouch && save.data.day <= 3);

    this.toastBox.setPosition(this.vw / 2, mt + 2);
    refreshTextResolution(this, this.zoom);
    this.relayoutModal();
  }

  // ——— joystick ———

  private setupJoystick(): void {
    this.input.on('pointerdown', (p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      sfx.unlock();
      if (this.modal || over.length || this.joyId !== -1 || !this.hud.visible) return;
      this.joyId = p.id;
      this.joyOrigin = { x: p.x / this.zoom, y: p.y / this.zoom };
      this.joyBase.setPosition(this.joyOrigin.x, this.joyOrigin.y).setVisible(true);
      this.joyKnob.setPosition(this.joyOrigin.x, this.joyOrigin.y).setVisible(true);
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (p.id !== this.joyId) return;
      let dx = p.x / this.zoom - this.joyOrigin.x;
      let dy = p.y / this.zoom - this.joyOrigin.y;
      const d = Math.hypot(dx, dy);
      if (d > JOY_R) {
        dx = (dx / d) * JOY_R;
        dy = (dy / d) * JOY_R;
      }
      this.joyKnob.setPosition(this.joyOrigin.x + dx, this.joyOrigin.y + dy);
      joystick.mag = Math.min(1, d / JOY_R);
      joystick.x = d > 0 ? dx / Math.min(d, JOY_R) : 0;
      joystick.y = d > 0 ? dy / Math.min(d, JOY_R) : 0;
    });
    const release = (p: Phaser.Input.Pointer) => {
      if (p.id !== this.joyId) return;
      this.joyId = -1;
      joystick.x = joystick.y = joystick.mag = 0;
      this.joyBase.setVisible(false);
      this.joyKnob.setVisible(false);
    };
    this.input.on('pointerup', release);
    this.input.on('pointerupoutside', release);
  }

  // ——— bildirimler ———

  private toast(text: string, ms = 2600): void {
    this.toastQueue.push({ text, ms });
    if (this.toastQueue.length > 3) this.toastQueue.shift();
  }

  private showToast(text: string, ms: number): void {
    const maxW = Math.min(220, this.vw - 16);
    this.toastText.setWordWrapWidth(maxW - 12).setText(text);
    const tw = Math.min(maxW, Math.ceil(this.toastText.width) + 14);
    const th = Math.ceil(this.toastText.height) + 8;
    this.toastBg.setSize(tw, th).setPosition(-tw / 2, 0);
    this.toastText.setPosition(0, 4);
    // üst sıradaki saat paneli ile düğmelerin arasına sığmıyorsa altlarına in
    const m = this.margin;
    const left = m.l + 72 + 4, right = this.vw - m.r - 54 - 4;
    const fits = this.vw / 2 - tw / 2 >= left && this.vw / 2 + tw / 2 <= right;
    this.toastBox.setPosition(this.vw / 2, fits ? m.t + 2 : m.t + 36);
    this.toastBox.setAlpha(1);
    this.toastShownAt = this.time.now;
    this.toastUntil = this.time.now + ms;
  }

  // ——— düğmeler ———

  private toggleSound(): void {
    const on = !save.data.settings.sound;
    sfx.setSound(on);
    sfx.setMusic(on);
    this.soundBtn.setIcon(on ? 'ic_sound_on' : 'ic_sound_off');
  }

  private doorRequest(): void {
    if (!runtime.nearDoor || this.modal) return;
    if (runtime.minutes >= DUSK) {
      this.game.events.emit('ui-sleep');
      return;
    }
    this.confirm('Günü bitirip eve dönmek ister misin?', 'Uyu', () => this.game.events.emit('ui-sleep'));
  }

  private openAlbum(): void {
    if (this.modal || this.scene.isActive('Album')) return;
    this.scene.pause('Game');
    this.hud.setVisible(false);
    this.toastBox.setAlpha(0);
    this.scene.launch('Album');
  }

  private closeAlbum(): void {
    this.hud.setVisible(true);
    if (!this.modal) this.scene.resume('Game');
  }

  // ——— modallar ———

  private openModal(build: (c: Phaser.GameObjects.Container) => void): void {
    this.closeModal();
    const c = this.add.container(0, 0);
    c.setData('build', build);
    this.modal = c;
    this.relayoutModal();
    this.joyId = -1;
    joystick.x = joystick.y = joystick.mag = 0;
    this.joyBase.setVisible(false);
    this.joyKnob.setVisible(false);
  }

  private relayoutModal(): void {
    const c = this.modal;
    if (!c) return;
    c.removeAll(true);
    const dim = this.add.rectangle(0, 0, this.vw, this.vh, 0x1a1020, 0.6).setOrigin(0).setInteractive();
    c.add(dim);
    (c.getData('build') as (c: Phaser.GameObjects.Container) => void)(c);
    refreshTextResolution(this, this.zoom);
  }

  private closeModal(): void {
    this.modal?.destroy();
    this.modal = null;
  }

  private confirm(text: string, yes: string, onYes: () => void): void {
    this.scene.pause('Game');
    this.openModal((c) => {
      const w = Math.min(170, this.vw - 16), h = 64;
      const x = (this.vw - w) / 2, y = (this.vh - h) / 2;
      c.add(panel(this, x, y, w, h));
      c.add(makeText(this, this.vw / 2, y + 10, text, 8, C.ink, { align: 'center', wordWrap: { width: w - 16 } }).setOrigin(0.5, 0));
      c.add(new Button(this, this.vw / 2 - 32, y + h - 15, { w: 56, h: 18, label: yes, onClick: () => { this.closeModal(); onYes(); } }));
      c.add(new Button(this, this.vw / 2 + 32, y + h - 15, { w: 56, h: 18, label: 'Vazgeç', onClick: () => { this.closeModal(); this.scene.resume('Game'); } }));
    });
  }

  private showNewFriend(def: CatDef, isNew: boolean, bond: number): void {
    this.scene.pause('Game');
    this.openModal((c) => {
      const w = Math.min(176, this.vw - 12), h = Math.min(146, this.vh - 12);
      const x = (this.vw - w) / 2, y = (this.vh - h) / 2;
      const cx = this.vw / 2;
      c.add(panel(this, x, y, w, h));
      c.add(makeText(this, cx, y + 6, isNew ? 'Yeni Dost!' : 'Bağınız güçlendi!', 12, C.pink, { fontStyle: 'bold' }).setOrigin(0.5, 0));
      const glow = this.add.image(cx, y + 54, 'glow').setScale(1.2).setAlpha(0.6);
      const sprite = this.add.image(cx, y + 74, 'cat_' + def.key, 'happy').setOrigin(0.5, 1).setScale(3);
      c.add([glow, sprite]);
      this.tweens.add({ targets: sprite, scaleY: { from: 2.8, to: 3 }, yoyo: true, repeat: -1, duration: 600, ease: 'Sine.InOut' });
      for (let i = 0; i < 5; i++) {
        const sp = this.add.image(cx + Phaser.Math.Between(-36, 36), y + Phaser.Math.Between(28, 70), 'sparkle').setAlpha(0);
        c.add(sp);
        this.tweens.add({ targets: sp, alpha: { from: 0, to: 1 }, yoyo: true, repeat: -1, delay: i * 240, duration: 500 });
      }
      c.add(makeText(this, cx, y + 78, `#${String(def.id).padStart(2, '0')} ${def.name}`, 10, C.ink, { fontStyle: 'bold' }).setOrigin(0.5, 0));
      const st = stars(this, cx - 20, y + 92, def.rarity);
      c.add(st);
      c.add(makeText(this, cx, y + 101, RARITY_NAMES[def.rarity], 7, RARITY_COLORS[def.rarity]).setOrigin(0.5, 0));
      const sub = isNew ? `Bacağına sürtündü ve albümüne katıldı!` : `Bağ seviyesi: ${bond}`;
      c.add(makeText(this, cx, y + 111, sub, 7, C.inkSoft, { align: 'center', wordWrap: { width: w - 14 } }).setOrigin(0.5, 0));
      c.add(new Button(this, cx, y + h - 13, { w: 60, h: 18, label: 'Harika!', onClick: () => { this.closeModal(); this.scene.resume('Game'); } }));
    });
  }

  private showSummary(s: DaySummary): void {
    this.hud.setVisible(false);
    this.openModal((c) => {
      const w = Math.min(190, this.vw - 12), h = Math.min(s.newFriends.length ? 150 : 104, this.vh - 12);
      const x = (this.vw - w) / 2, y = (this.vh - h) / 2;
      const cx = this.vw / 2;
      c.add(panel(this, x, y, w, h));
      c.add(this.add.image(x + 14, y + 13, 'ic_moon'));
      c.add(makeText(this, cx, y + 6, `${s.day}. gün bitti`, 12, C.ink, { fontStyle: 'bold' }).setOrigin(0.5, 0));
      const comp = save.completion;
      const lines = [
        `Beslenen kedi: ${s.fed}`,
        `Yeni görülen tür: ${s.newSeen.length}`,
        `Albüm: ${comp.friends}/${comp.total} dost · ${comp.seen} görüldü`,
      ];
      c.add(makeText(this, x + 12, y + 26, lines.join('\n'), 8, C.ink, { lineSpacing: 2 }));
      c.add(makeText(this, x + 12, y + 64, s.newFriends.length ? 'Bugünün yeni dostları:' : 'Bugün yeni dost edinemedin. Yarın tekrar dene!', 8, C.inkSoft, { wordWrap: { width: w - 24 } }));
      s.newFriends.slice(0, 5).forEach((def, i) => {
        const px = x + 26 + i * 34;
        c.add(this.add.image(px, y + 100, 'cat_' + def.key, 'happy').setOrigin(0.5, 1).setScale(1.2));
      });
      c.add(new Button(this, cx, y + h - 13, {
        w: 96, h: 18, label: 'Uyu ve yarına geç',
        onClick: () => {
          this.closeModal();
          (this.scene.get('Game') as GameScene).startNextDay();
        },
      }));
    });
  }

  // ——— döngü ———

  update(): void {
    const min = runtime.minutes;
    this.clockText.setText(formatClock(min));
    this.dayText.setText(`Gün ${save.data.day}`);
    this.timeIcon.setTexture(min >= DUSK ? 'ic_moon' : 'ic_sun');
    const comp = save.completion;
    this.albumBtn.setLabel(`${comp.friends}/${comp.total}`);
    const food = FOODS[runtime.foodSel];
    this.foodBtn.setIcon('food_' + food.id);
    const count = save.data.pantry[food.id];
    this.foodCount.setText(String(count));
    this.foodBtn.setAlpha(count > 0 ? 1 : 0.5);
    this.crouchBtn.setLabel(runtime.crouching ? 'Kalk' : 'Çömel');
    this.doorBtn.setVisible(runtime.nearDoor);
    this.statusText.setText(runtime.crouching ? 'Çömeldin — kediler daha rahat' : runtime.sneaking ? 'Sessiz adımlar...' : '');

    // bildirim kuyruğu
    const now = this.time.now;
    if (this.toastQueue.length && (now > this.toastUntil || now - this.toastShownAt > 1400)) {
      const t = this.toastQueue.shift()!;
      this.showToast(t.text, t.ms);
    } else if (now > this.toastUntil && this.toastBox.alpha > 0) {
      this.toastBox.setAlpha(Math.max(0, this.toastBox.alpha - 0.08));
    }
  }
}
