import Phaser from 'phaser';
import { mix, hexToInt, Rng } from '../art/color';
import { COLLIDE_TILES, drawWaterTile, T, TILE } from '../art/tiles';
import { calcZoom, DAY_END, DAY_FORCE_END, DAY_START, DUSK, GAME_MIN_PER_SEC, MAP_H, MAP_W, MAX_BOWLS } from '../config';
import { type CatDef } from '../data/cats';
import { FOOD_ORDER, FOODS, type FoodId } from '../data/foods';
import { AILMENT_IDS, AILMENTS, MEDKIT_MAX, REMEDIES, REMEDY_ORDER, SICK_CHANCE_YARD, VET_DAILY } from '../data/health';
import { Cat, type CatWorld } from '../entities/Cat';
import { FoodBowl } from '../entities/FoodBowl';
import { Player } from '../entities/Player';
import { sfx } from '../systems/audio';
import { save } from '../systems/save';
import { pickYardFriends, planDay } from '../systems/spawner';
import { joystick, runtime } from '../systems/state';
import { buildTown, type Town } from '../world/town';
import { tilesetRef } from './BootScene';

export interface DaySummary {
  day: number;
  fed: number;
  newFriends: CatDef[];
  newSeen: CatDef[];
  healed: number;
}

/** Saat → gün ışığı rengi (MULTIPLY) */
const LIGHT: [number, string][] = [
  [DAY_START, '#ffd8c4'],
  [9 * 60, '#fff6ee'],
  [12 * 60, '#ffffff'],
  [16 * 60, '#fff2e0'],
  [18 * 60, '#ffcc98'],
  [DUSK, '#e8a4a8'],
  [DAY_END, '#8a84c4'],
  [DAY_FORCE_END, '#5c5498'],
];

function lightAt(min: number): string {
  if (min <= LIGHT[0][0]) return LIGHT[0][1];
  for (let i = 1; i < LIGHT.length; i++) {
    const [t1, c1] = LIGHT[i];
    const [t0, c0] = LIGHT[i - 1];
    if (min <= t1) return mix(c0, c1, (min - t0) / (t1 - t0));
  }
  return LIGHT[LIGHT.length - 1][1];
}

type Keys = Record<'up' | 'down' | 'left' | 'right' | 'w' | 'a' | 's' | 'd' | 'shift' | 'space' | 'c' | 'q' | 'e' | 'f' | 'enter', Phaser.Input.Keyboard.Key>;

export class GameScene extends Phaser.Scene {
  town!: Town;
  player!: Player;
  cats: Cat[] = [];
  bowls: FoodBowl[] = [];
  private layer!: Phaser.Tilemaps.TilemapLayer;
  private keys!: Keys;
  private overlay!: Phaser.GameObjects.Rectangle;
  private glows: Phaser.GameObjects.Image[] = [];
  private waterT = 0;
  private waterPhase = 0;
  private dayEnded = false;
  private warned = { dusk: false, night: false };
  private summary: DaySummary = { day: 1, fed: 0, newFriends: [], newSeen: [], healed: 0 };
  private world!: CatWorld;
  /** Şu an tedavi edilebilecek, en yakındaki hasta kedi */
  private healCat: Cat | null = null;

  constructor() {
    super('Game');
  }

  create(): void {
    const day = save.data.day;
    runtime.minutes = DAY_START;
    runtime.locked = false;
    runtime.crouching = false;
    if (save.data.pantry[runtime.foodSel] <= 0) runtime.foodSel = FOOD_ORDER.find((f) => save.data.pantry[f] > 0) ?? 'kuru';
    this.cats = [];
    this.bowls = [];
    this.glows = [];
    this.dayEnded = false;
    this.warned = { dusk: false, night: false };
    this.summary = { day, fed: 0, newFriends: [], newSeen: [], healed: 0 };
    this.healCat = null;
    runtime.heal = null;
    runtime.nearVet = false;

    this.town = buildTown();
    const map = this.make.tilemap({ data: this.town.tiles, tileWidth: TILE, tileHeight: TILE });
    const ts = map.addTilesetImage('tiles', 'tiles', TILE, TILE, 0, 0)!;
    this.layer = map.createLayer(0, ts, 0, 0)!;
    this.layer.setCollision(COLLIDE_TILES);
    this.layer.setDepth(-100);
    this.physics.world.setBounds(0, 0, MAP_W * TILE, MAP_H * TILE);

    for (const p of this.town.props) {
      const img = this.add.image(p.x, p.y, p.key).setOrigin(0.5, 1).setFlipX(!!p.flip);
      img.setDepth(p.key === 'pond' ? -50 : p.y);
      if (p.key === 'lamp') {
        this.glows.push(this.add.image(p.x, p.y - 26, 'glow').setBlendMode(Phaser.BlendModes.ADD).setDepth(20001).setAlpha(0).setScale(1.3));
      }
    }
    const blockers = this.physics.add.staticGroup();
    for (const b of this.town.blockers) {
      const z = this.add.zone(b.x + b.w / 2, b.y + b.h / 2, b.w, b.h);
      this.physics.add.existing(z, true);
      blockers.add(z);
    }

    this.player = new Player(this, this.town.start.x, this.town.start.y);
    this.physics.add.collider(this.player, this.layer);
    this.physics.add.collider(this.player, blockers);

    const zoom = calcZoom(this.scale.width, this.scale.height);
    this.registry.set('zoom', zoom);
    this.spawnCats(day, zoom);
    this.physics.add.collider(this.cats, this.layer);
    this.physics.add.collider(this.cats, blockers);

    this.world = {
      player: this.player,
      bowls: this.bowls,
      minutes: runtime.minutes,
      onSeen: (cat) => this.onSeen(cat),
      onAte: (cat, food) => this.onAte(cat, food),
      onBefriend: (cat) => this.onBefriend(cat),
      onSickCap: (cat) => this.onSickCap(cat),
      hearts: (x, y, n) => this.hearts(x, y, n),
    };

    const cam = this.cameras.main;
    cam.setBounds(0, 0, MAP_W * TILE, MAP_H * TILE);
    cam.setZoom(zoom);
    cam.startFollow(this.player, true, 0.18, 0.18);
    cam.setRoundPixels(true);
    cam.fadeIn(700, 42, 31, 46);

    this.overlay = this.add.rectangle(0, 0, 10, 10, 0xffffff).setScrollFactor(0).setDepth(20000).setBlendMode(Phaser.BlendModes.MULTIPLY);
    this.layoutOverlay();

    const kb = this.input.keyboard!;
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = kb.addKeys({
      up: K.UP, down: K.DOWN, left: K.LEFT, right: K.RIGHT, w: K.W, a: K.A, s: K.S, d: K.D,
      shift: K.SHIFT, space: K.SPACE, c: K.C, q: K.Q, e: K.E, f: K.F, enter: K.ENTER,
    }) as Keys;
    this.keys.space.on('down', () => this.placeFood());
    this.keys.c.on('down', () => this.toggleCrouch());
    this.keys.q.on('down', () => this.cycleFood());
    this.keys.e.on('down', () => this.game.events.emit('open-album'));
    this.keys.f.on('down', () => this.healNearest());
    this.keys.enter.on('down', () => {
      if (runtime.nearVet) this.visitVet();
      else if (runtime.nearDoor) this.game.events.emit('door-request');
    });

    const ev = this.game.events;
    const handlers: [string, (...a: unknown[]) => void][] = [
      ['ui-food', () => this.placeFood()],
      ['ui-crouch', () => this.toggleCrouch()],
      ['ui-cycle', () => this.cycleFood()],
      ['ui-sleep', () => this.endDay()],
      ['ui-heal', () => this.healNearest()],
      ['ui-vet', () => this.visitVet()],
    ];
    for (const [n, h] of handlers) ev.on(n, h);
    this.scale.on('resize', this.onResize, this);
    this.events.once('shutdown', () => {
      for (const [n, h] of handlers) ev.off(n, h);
      this.scale.off('resize', this.onResize, this);
    });

    if (!this.scene.isActive('UI')) this.scene.launch('UI');
    this.game.events.emit('day-start', day);
    this.time.delayedCall(900, () => this.morningHints());
  }

  // ——— kurulum ———

  private spawnCats(day: number, zoom: number): void {
    const rng = new Rng(day * 9973 + 17);
    const plan = planDay(day, this.town, rng);
    for (const s of plan) {
      if (!this.isFree(s.x, s.y)) {
        console.warn('Geçersiz doğma noktası', s.x, s.y, s.def.key);
        continue;
      }
      const remembered = save.data.trust[s.def.key] ?? 0;
      let trust = remembered * 0.6;
      if (save.isFriend(s.def.key)) trust = Math.max(trust, 50);
      this.cats.push(new Cat(this, s.def, s.x, s.y, { trust, start: s.start, end: s.end, zoom, ailment: s.ailment }));
    }
    // bugün sokakta da dolaşacak bir tür bahçede ikinci kez görünmesin
    const inTown = new Set(plan.map((s) => s.def.key));
    const friends = pickYardFriends(rng, 8).filter((d) => !inTown.has(d.key)).slice(0, Math.min(5, this.town.homeSpots.length));
    friends.forEach((def, i) => {
      const spot = this.town.homeSpots[i];
      // bahçedeki dostlar da arada bir hastalanır
      const ailment = day >= 3 && rng.chance(SICK_CHANCE_YARD) ? rng.pick(AILMENT_IDS) : undefined;
      this.cats.push(new Cat(this, def, spot.x, spot.y, { trust: 100, start: DAY_START, end: Infinity, yardFriend: true, zoom, ailment }));
    });
  }

  /** Nokta su veya engel içinde değil mi? */
  private isFree(x: number, y: number): boolean {
    const tile = this.town.tiles[Math.floor(y / TILE)]?.[Math.floor(x / TILE)];
    if (tile === undefined || tile === T.WATER || tile === T.WATER_EDGE) return false;
    return !this.town.blockers.some((b) => x > b.x - 5 && x < b.x + b.w + 5 && y > b.y - 2 && y < b.y + b.h + 3);
  }

  private onResize(size: Phaser.Structs.Size): void {
    const zoom = calcZoom(size.width, size.height);
    this.registry.set('zoom', zoom);
    this.cameras.main.setZoom(zoom);
    for (const c of this.cats) c.setZoom(zoom);
    this.layoutOverlay();
  }

  private layoutOverlay(): void {
    const cam = this.cameras.main;
    this.overlay.setPosition(cam.width / 2, cam.height / 2).setSize(cam.width + 8, cam.height + 8);
    this.overlay.setOrigin(0.5);
  }

  private morningHints(): void {
    const day = save.data.day;
    if (day === 1 && save.hint('intro')) {
      this.toast('Günaydın! Sokak kedileri seni bekliyor.', 3200);
      this.time.delayedCall(3400, () => this.toast('Bir kedinin yakınına mama koy, sonra biraz uzaklaş.', 4200));
      this.time.delayedCall(7800, () => this.toast('Yavaş yürü! Hızlı gidersen kediler ürker.', 4000));
    } else {
      const p = save.data.pantry;
      this.toast(`Gün ${day} — Kiler: ${p.kuru} kuru, ${p.yas} yaş, ${p.tavuk} tavuk, ${p.ton} ton`, 3800);
    }
    const sick = this.cats.filter((c) => c.ailment);
    if (sick.length && save.hint('sickIntro')) {
      this.time.delayedCall(4200, () => this.toast('Bazı kediler hasta! Başlarındaki işaretten anlayabilirsin.', 3800));
      this.time.delayedCall(8200, () => this.toast('Komşudaki Veteriner (çatısı yeşil artılı ev) sana ilaç verir.', 4200));
    }
    const sickFriend = sick.find((c) => c.yardFriend);
    if (sickFriend) this.time.delayedCall(day === 1 ? 12000 : 4400, () => this.toast(`Bahçendeki ${sickFriend.def.name} hasta görünüyor...`, 3200));
  }

  private toast(text: string, ms = 2600): void {
    this.game.events.emit('toast', text, ms);
  }

  // ——— oyuncu eylemleri ———

  placeFood(): void {
    if (this.dayEnded || this.player.locked) return;
    const pantry = save.data.pantry;
    let food: FoodId = runtime.foodSel;
    if (pantry[food] <= 0) {
      const other = FOOD_ORDER.find((f) => pantry[f] > 0);
      if (!other) {
        this.toast('Mama kalmadı. Yarın kiler yeniden dolacak.');
        return;
      }
      food = other;
      runtime.foodSel = other;
    }
    this.bowls = this.bowls.filter((b) => b.active && !b.gone);
    this.world.bowls = this.bowls;
    if (this.bowls.length >= MAX_BOWLS) {
      this.toast(`Aynı anda en fazla ${MAX_BOWLS} mama kabı koyabilirsin.`);
      return;
    }
    let pt = this.player.frontPoint(12);
    if (!this.isFree(pt.x, pt.y)) pt = { x: this.player.x, y: this.player.y + 3 };
    const bowl = new FoodBowl(this, pt.x, pt.y, food);
    this.bowls.push(bowl);
    pantry[food]--;
    save.persist();
    sfx.pop();
    if (pantry[food] === 0) {
      const next = FOOD_ORDER.find((f) => pantry[f] > 0);
      if (next) runtime.foodSel = next;
    }
    if (save.hint('firstBowl')) this.time.delayedCall(600, () => this.toast('Şimdi birkaç adım geri çekil ve bekle...', 3200));
  }

  toggleCrouch(): void {
    if (this.dayEnded || this.player.locked) return;
    this.player.setCrouch(!this.player.crouching);
    if (this.player.crouching && save.hint('crouch')) this.toast('Çömelince kediler sana daha rahat yaklaşır.', 3200);
  }

  cycleFood(): void {
    const pantry = save.data.pantry;
    const i = FOOD_ORDER.indexOf(runtime.foodSel);
    for (let k = 1; k <= FOOD_ORDER.length; k++) {
      const f = FOOD_ORDER[(i + k) % FOOD_ORDER.length];
      if (pantry[f] > 0 || k === FOOD_ORDER.length) {
        runtime.foodSel = f;
        break;
      }
    }
    sfx.click();
    this.toast(`${FOODS[runtime.foodSel].name} (${pantry[runtime.foodSel]})`, 1200);
  }

  // ——— kedi geri bildirimleri ———

  private onSeen(cat: Cat): void {
    if (cat.yardFriend) return;
    if (save.markSeen(cat.def.key)) {
      this.summary.newSeen.push(cat.def);
      save.persist();
      sfx.sparkle();
      this.toast(`Yeni bir kedi gördün: ${cat.def.name}!`, 2400);
    }
  }

  private onAte(cat: Cat, food: FoodId): void {
    const key = cat.def.key;
    save.data.fed[key] = (save.data.fed[key] ?? 0) + 1;
    save.data.totalFed++;
    save.data.trust[key] = Math.max(save.data.trust[key] ?? 0, Math.floor(cat.trust));
    this.summary.fed++;
    save.persist();
    if (cat.def.fav === food) this.toast(`${cat.def.name} ${FOODS[food].dative} bayılır!`, 2000);
    if (save.hint('firstMeal')) this.time.delayedCall(800, () => this.toast('Güveni arttı! Kalp dolunca kedi sana gelecek.', 3600));
  }

  private onSickCap(cat: Cat): void {
    if (!cat.ailment) return;
    const a = AILMENTS[cat.ailment];
    this.toast(`${cat.def.name} hasta (${a.name.toLowerCase()}). İyileşmeden sana tam güvenmeyecek.`, 3600);
  }

  /** Yakındaki hasta kediyi doğru ilaçla tedavi et */
  healNearest(): void {
    const cat = this.healCat;
    if (!cat || !cat.ailment || this.dayEnded || this.player.locked) return;
    const a = AILMENTS[cat.ailment];
    const remedy = REMEDIES[a.remedy];
    if (save.data.medkit[a.remedy] <= 0) {
      this.toast(`${cat.def.name}: ${a.symptom} ${remedy.name} lazım — Veteriner'den alabilirsin.`, 3800);
      return;
    }
    save.data.medkit[a.remedy]--;
    cat.heal();
    save.data.healed[cat.def.key] = (save.data.healed[cat.def.key] ?? 0) + 1;
    save.data.totalHealed++;
    if (!cat.yardFriend) save.data.trust[cat.def.key] = Math.max(save.data.trust[cat.def.key] ?? 0, Math.floor(cat.trust));
    save.persist();
    this.summary.healed++;
    sfx.heal();
    this.hearts(cat.x, cat.y - 16, 4);
    for (let i = 0; i < 6; i++) {
      const sp = this.add.image(cat.x + Phaser.Math.Between(-10, 10), cat.y - Phaser.Math.Between(2, 18), 'sparkle').setDepth(10002).setAlpha(0);
      this.tweens.add({ targets: sp, alpha: { from: 1, to: 0 }, y: sp.y - 6, delay: i * 80, duration: 600, onComplete: () => sp.destroy() });
    }
    this.toast(`${cat.def.name} iyileşti! ${a.healed}`, 2800);
  }

  /** Veteriner her gün bir kez ilaç çantasını doldurur */
  visitVet(): void {
    if (this.dayEnded || this.player.locked) return;
    const day = save.data.day;
    const given = save.data.vetDay !== day;
    if (given) {
      for (const r of REMEDY_ORDER) save.data.medkit[r] = Math.min(MEDKIT_MAX, save.data.medkit[r] + VET_DAILY);
      save.data.vetDay = day;
      save.persist();
      sfx.chime();
    } else sfx.click();
    this.game.events.emit('vet-visit', given);
  }

  private onBefriend(cat: Cat): void {
    const isNew = save.addFriend(cat.def.key);
    save.data.trust[cat.def.key] = 100;
    save.persist();
    if (isNew) this.summary.newFriends.push(cat.def);
    sfx.chime();
    this.hearts(cat.x, cat.y - 16, 5);
    this.game.events.emit('new-friend', cat.def, isNew, save.data.friends[cat.def.key].bond);
  }

  hearts(x: number, y: number, n: number): void {
    for (let i = 0; i < n; i++) {
      const h = this.add.image(x + Phaser.Math.Between(-6, 6), y, 'ic_heart').setDepth(10001).setAlpha(0);
      this.tweens.add({
        targets: h,
        y: y - 14 - Phaser.Math.Between(0, 8),
        alpha: { from: 1, to: 0 },
        delay: i * 110,
        duration: 900,
        ease: 'Sine.Out',
        onComplete: () => h.destroy(),
      });
    }
  }

  // ——— gün sonu ———

  endDay(): void {
    if (this.dayEnded) return;
    this.dayEnded = true;
    this.player.locked = true;
    for (const c of this.cats) {
      if (c.yardFriend) continue;
      save.data.trust[c.def.key] = Math.max(save.data.trust[c.def.key] ?? 0, Math.floor(c.trust));
    }
    save.persist();
    this.cameras.main.fadeOut(900, 42, 31, 46);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.game.events.emit('day-summary', this.summary);
    });
  }

  /** UI "Uyu" düğmesine basınca çağırır */
  startNextDay(): void {
    save.nextDay();
    save.persist();
    this.scene.restart();
  }

  // ——— döngü ———

  update(_t: number, deltaMs: number): void {
    const dt = Math.min(deltaMs, 50) / 1000;
    if (!this.dayEnded) runtime.minutes += dt * GAME_MIN_PER_SEC;
    const min = runtime.minutes;

    // girdi: klavye öncelikli, yoksa joystick
    const k = this.keys;
    let dx = (k.left.isDown || k.a.isDown ? -1 : 0) + (k.right.isDown || k.d.isDown ? 1 : 0);
    let dy = (k.up.isDown || k.w.isDown ? -1 : 0) + (k.down.isDown || k.s.isDown ? 1 : 0);
    let mag = dx || dy ? 1 : 0;
    let sneak = k.shift.isDown;
    if (!mag && joystick.mag > 0.12) {
      dx = joystick.x;
      dy = joystick.y;
      mag = joystick.mag;
      sneak = joystick.mag < 0.62;
    }
    if (runtime.locked || this.dayEnded) mag = 0;
    this.player.drive(dx, dy, mag, sneak);
    runtime.crouching = this.player.crouching;
    runtime.sneaking = mag > 0 && sneak;

    this.world.minutes = min;
    this.bowls = this.bowls.filter((b) => b.active);
    this.world.bowls = this.bowls;
    for (const c of this.cats) c.tick(dt, this.world);

    const door = this.town.door;
    runtime.nearDoor = !this.dayEnded && Math.hypot(this.player.x - door.x, this.player.y - door.y) < 20;
    const vet = this.town.vetDoor;
    runtime.nearVet = !this.dayEnded && Math.hypot(this.player.x - vet.x, this.player.y - vet.y) < 20;

    // en yakın tedavi edilebilir hasta kedi
    let best: Cat | null = null;
    let bestD = Infinity;
    if (!this.dayEnded && !this.player.locked) {
      for (const c of this.cats) {
        if (!c.canHeal(this.player)) continue;
        const cd = Math.hypot(c.x - this.player.x, c.y - this.player.y);
        if (cd < bestD) { best = c; bestD = cd; }
      }
    }
    this.healCat = best;
    if (best?.ailment) {
      const remedy = AILMENTS[best.ailment].remedy;
      runtime.heal = { name: best.def.name, remedy, has: save.data.medkit[remedy] > 0 };
    } else runtime.heal = null;

    // su animasyonu
    this.waterT += dt;
    if (this.waterT > 0.45 && tilesetRef.pc && tilesetRef.tex) {
      this.waterT = 0;
      this.waterPhase = (this.waterPhase + 1) % 16;
      drawWaterTile(tilesetRef.pc, T.WATER * TILE, this.waterPhase, false);
      drawWaterTile(tilesetRef.pc, T.WATER_EDGE * TILE, this.waterPhase, true);
      const ctx = tilesetRef.tex.getContext();
      tilesetRef.pc.paintTo(ctx, 0, 0);
      tilesetRef.tex.refresh();
    }

    // ışık
    this.overlay.fillColor = hexToInt(lightAt(min));
    const night = Phaser.Math.Clamp((min - (DUSK - 30)) / 90, 0, 1);
    for (const g of this.glows) g.setAlpha(night * (0.85 + Math.sin(_t / 300 + g.x) * 0.05));

    if (!this.dayEnded) {
      if (min >= DUSK && !this.warned.dusk) {
        this.warned.dusk = true;
        this.toast('Akşam oluyor. Kediler yavaş yavaş yuvalarına çekiliyor.', 3200);
      }
      if (min >= DAY_END && !this.warned.night) {
        this.warned.night = true;
        this.toast('Hava karardı! Eve dönüp uyuma vakti.', 3600);
      }
      if (min >= DAY_FORCE_END) {
        this.toast('Çok yoruldun... Eve dönüp uyudun.', 2400);
        this.endDay();
      }
    }
  }
}
