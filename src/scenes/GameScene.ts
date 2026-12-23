import Phaser from 'phaser';
import { mix, hexToInt, Rng } from '../art/color';
import { applyRibbons } from '../art/ribbons';
import { COLLIDE_TILES, drawWaterTile, T, TILE } from '../art/tiles';
import { calcZoom, DAY_END, DAY_FORCE_END, DAY_START, DUSK, FONT, GAME_MIN_PER_SEC, MAP_H, MAP_W, MAX_BOWLS, NOISY_SPEED, NOISY_SPEED_PATIK } from '../config';
import { RARITY_NAMES, ZONE_NAMES, type CatDef, type Zone } from '../data/cats';
import { BOND_HEALTHY, friendTrust, giftFor, PETS_PER_BOND } from '../data/bonds';
import { FOOD_ORDER, FOODS, type FoodId } from '../data/foods';
import { AILMENT_IDS, AILMENTS, medkitLimits, REMEDIES, REMEDY_ORDER, SICK_CHANCE_YARD, SICK_TRUST_CAP } from '../data/health';
import { unlocksAt, XP } from '../data/levels';
import { Cat, type CatWorld } from '../entities/Cat';
import { FoodBowl } from '../entities/FoodBowl';
import { Player } from '../entities/Player';
import { sfx } from '../systems/audio';
import { save } from '../systems/save';
import { pickYardFriends, planDay } from '../systems/spawner';
import { joystick, runtime } from '../systems/state';
import { Ambience } from '../world/ambience';
import { bakeGround } from '../world/groundOverlay';
import { buildTown, type Town } from '../world/town';
import { tilesetRef } from './BootScene';

export interface DaySummary {
  day: number;
  fed: number;
  newFriends: CatDef[];
  newSeen: CatDef[];
  healed: number;
  xp: number;
  levelFrom: number;
}

/** Saat → gün ışığı rengi (MULTIPLY) */
const LIGHT: [number, string][] = [
  [DAY_START, '#ffeeda'],
  [8 * 60 + 30, '#fffaf4'],
  [10 * 60, '#ffffff'],
  [16 * 60, '#fff8ea'],
  [18 * 60, '#ffd6a4'],
  [DUSK, '#eaaaae'],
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

/** Pişirilmiş zemin parçalarının konumları; harita her gün aynı olduğu için bir kez üretilir */
let ground: { key: string; x: number; y: number }[] | null = null;

type Keys = Record<'up' | 'down' | 'left' | 'right' | 'w' | 'a' | 's' | 'd' | 'shift' | 'space' | 'c' | 'q' | 'e' | 'f' | 'b' | 'p' | 'v' | 'enter', Phaser.Input.Keyboard.Key>;

export class GameScene extends Phaser.Scene {
  town!: Town;
  player!: Player;
  cats: Cat[] = [];
  bowls: FoodBowl[] = [];
  private layer!: Phaser.Tilemaps.TilemapLayer;
  private keys!: Keys;
  private overlay!: Phaser.GameObjects.Rectangle;
  private ambience!: Ambience;
  private waterT = 0;
  private waterPhase = 0;
  private dayEnded = false;
  private warned = { dusk: false, night: false };
  private summary: DaySummary = { day: 1, fed: 0, newFriends: [], newSeen: [], healed: 0, xp: 0, levelFrom: 1 };
  private world!: CatWorld;
  /** Şu an tedavi edilebilecek, en yakındaki hasta kedi */
  private healCat: Cat | null = null;
  /** Şu an sevilebilecek, en yakındaki bahçe dostu */
  private petCat: Cat | null = null;
  /** Oyuncunun içinde bulunduğu mahalle (giriş bildirimi için) */
  private quarter: Zone | null = null;
  private callReadyAt = 0;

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
    this.dayEnded = false;
    this.warned = { dusk: false, night: false };
    this.summary = { day, fed: 0, newFriends: [], newSeen: [], healed: 0, xp: 0, levelFrom: save.level };
    this.quarter = null;
    this.callReadyAt = 0;
    runtime.riding = false;
    runtime.callCooldown = 0;
    this.healCat = null;
    this.petCat = null;
    runtime.pet = false;
    applyRibbons(this);
    runtime.heal = null;
    runtime.nearVet = false;

    this.town = buildTown();
    // karo katmanında yalnızca hareketli su kalır, gerisi zemin parçalarında
    const water = this.town.tiles.map((row) => row.map((t) => (COLLIDE_TILES.includes(t as never) ? t : -1)));
    const map = this.make.tilemap({ data: water, tileWidth: TILE, tileHeight: TILE });
    const ts = map.addTilesetImage('tiles', 'tiles', TILE, TILE, 0, 0)!;
    this.layer = map.createLayer(0, ts, 0, 0)!;
    this.layer.setCollision(COLLIDE_TILES);
    this.layer.setDepth(-100);
    ground ??= bakeGround(this.town.tiles, tilesetRef.tex!.getCanvas()).map((c, i) => {
      this.textures.addCanvas('zemin' + i, c.canvas);
      return { key: 'zemin' + i, x: c.x, y: c.y };
    });
    this.physics.world.setBounds(0, 0, MAP_W * TILE, MAP_H * TILE);

    this.ambience = new Ambience(this, this.town);
    for (const c of ground) this.ambience.track(this.add.image(c.x, c.y, c.key).setOrigin(0).setDepth(-99));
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
      noisySpeed: NOISY_SPEED,
      catnip: false,
      trustBonus: 1,
      forgiving: false,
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
      shift: K.SHIFT, space: K.SPACE, c: K.C, q: K.Q, e: K.E, f: K.F, b: K.B, p: K.P, v: K.V, enter: K.ENTER,
    }) as Keys;
    this.keys.space.on('down', () => this.placeFood());
    this.keys.c.on('down', () => this.toggleCrouch());
    this.keys.q.on('down', () => this.cycleFood());
    this.keys.e.on('down', () => this.game.events.emit('open-album'));
    this.keys.f.on('down', () => this.healNearest());
    this.keys.b.on('down', () => this.toggleBike());
    this.keys.p.on('down', () => this.callCats());
    this.keys.v.on('down', () => this.petNearest());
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
      ['ui-bike', () => this.toggleBike()],
      ['ui-pispis', () => this.callCats()],
      ['ui-pet', () => this.petNearest()],
    ];
    for (const [n, h] of handlers) ev.on(n, h);
    this.scale.on('resize', this.onResize, this);
    this.events.once('shutdown', () => {
      for (const [n, h] of handlers) ev.off(n, h);
      this.scale.off('resize', this.onResize, this);
    });

    if (!this.scene.isActive('UI')) this.scene.launch('UI');
    this.game.events.emit('day-start', day);
    this.deliverMedicine();
    this.time.delayedCall(900, () => this.morningHints());
    // koleksiyon ödüllerinden önceki kayıtlarda tamamlanmış setler
    this.time.delayedCall(1500, () => this.celebrateSets());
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
      let trust = remembered * (save.hasSet('efsane') ? 1 : 0.6);
      if (save.has('fisilti')) trust = Math.max(trust, 25);
      const bond = save.data.friends[s.def.key]?.bond ?? 0;
      // tam hatırlanan güven dostu mamasız geri getirmesin
      if (bond) trust = friendTrust(bond);
      if (bond >= BOND_HEALTHY) s.ailment = undefined;
      if (s.ailment) trust = Math.min(trust, SICK_TRUST_CAP);
      this.cats.push(new Cat(this, s.def, s.x, s.y, { trust, start: s.start, end: s.end, zoom, ailment: s.ailment }));
    }
    // bugün sokakta da dolaşacak bir tür bahçede ikinci kez görünmesin
    const inTown = new Set(plan.map((s) => s.def.key));
    const friends = pickYardFriends(rng).filter((d) => !inTown.has(d.key)).slice(0, Math.min(save.has('kedievi') ? 8 : 5, this.town.homeSpots.length));
    friends.forEach((def, i) => {
      const spot = this.town.homeSpots[i];
      // bahçedeki dostlar da arada bir hastalanır
      const info = save.data.friends[def.key];
      const sick = day >= 3 && rng.chance(SICK_CHANCE_YARD) && info.bond < BOND_HEALTHY;
      const ailment = sick ? rng.pick(AILMENT_IDS) : undefined;
      const cat = new Cat(this, def, spot.x, spot.y, { trust: 100, start: DAY_START, end: Infinity, yardFriend: true, zoom, ailment });
      cat.wantsPet = info.petDay !== day;
      this.cats.push(cat);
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
    if (save.has('pusula')) {
      const rare = this.cats.filter((c) => !c.yardFriend && c.def.rarity >= 3 && !save.isFriend(c.def.key));
      const zones = [...new Set(rare.map((c) => this.zoneOf(c.x, c.y)))].map((z) => ZONE_NAMES[z]);
      const best = rare.reduce((m, c) => Math.max(m, c.def.rarity), 0);
      const msg = rare.length
        ? `Kedi Pusulası: ${zones.join(', ')} civarında ${RARITY_NAMES[best as 3 | 4 | 5].toLowerCase()} kedi var!`
        : 'Kedi Pusulası: Bugün nadir kedi görünmüyor.';
      this.time.delayedCall(4000, () => this.toast(msg, 4200));
    }
    const sick = this.cats.filter((c) => c.ailment);
    if (sick.length && save.hint('sickIntro')) {
      this.time.delayedCall(4200, () => this.toast('Bazı kediler hasta! Başlarındaki işaretten anlayabilirsin.', 3800));
      this.time.delayedCall(8200, () => this.toast('Komşudaki Veteriner (çatısı yeşil artılı ev) sana ilaç verir.', 4200));
    }
    if (this.cats.some((c) => c.wantsPet) && save.hint('petIntro')) {
      this.time.delayedCall(4200, () => this.toast('Bahçende başında kalp olan dostlarını sev: bağınız güçlenir!', 4200));
    }
    const sickFriend = sick.find((c) => c.yardFriend);
    if (sickFriend) this.time.delayedCall(day === 1 ? 12000 : 4400, () => this.toast(`Bahçendeki ${sickFriend.def.name} hasta görünüyor...`, 3200));
  }

  private zoneOf(x: number, y: number): Zone {
    const z = this.town.zones.find((z) => x >= z.rect.x && x < z.rect.x + z.rect.w && y >= z.rect.y && y < z.rect.y + z.rect.h);
    return z ? z.zone : 'street';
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
    const maxBowls = save.has('canta') ? 6 : MAX_BOWLS;
    if (this.bowls.length >= maxBowls) {
      this.toast(`Aynı anda en fazla ${maxBowls} mama kabı koyabilirsin.`);
      return;
    }
    let pt = this.player.frontPoint(12);
    if (!this.isFree(pt.x, pt.y)) pt = { x: this.player.x, y: this.player.y + 3 };
    const bowl = new FoodBowl(this, pt.x, pt.y, food, save.has('ciftkap') ? 2 : 1);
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
      this.gainXp(XP.seen, cat.x, cat.y - 22);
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
    this.gainXp(XP.feed + (cat.def.fav === food ? XP.feedFav : 0), cat.x, cat.y - 22);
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
    this.gainXp(XP.heal, cat.x, cat.y - 22);
  }

  /** Veteriner her gün bir kez ilaç çantasını doldurur */
  visitVet(): void {
    if (this.dayEnded || this.player.locked) return;
    const day = save.data.day;
    const given = save.data.vetDay !== day;
    if (given) {
      this.fillMedkit();
      sfx.chime();
    } else sfx.click();
    this.game.events.emit('vet-visit', given);
  }

  private fillMedkit(): void {
    const lim = medkitLimits(save.has('ilac'));
    for (const r of REMEDY_ORDER) save.data.medkit[r] = Math.min(lim.max, save.data.medkit[r] + lim.daily);
    save.data.vetDay = save.data.day;
    save.persist();
  }

  /** Gezici Veteriner (26. seviye): ilaçlar sabah kapıya gelir */
  private deliverMedicine(): void {
    if (save.has('gezgin') && save.data.vetDay !== save.data.day) this.fillMedkit();
  }

  /** Bahçedeki dostu sev: bağ ilerler, bağı güçlü olanlar hediye getirir */
  petNearest(): void {
    const cat = this.petCat;
    if (!cat || this.dayEnded || this.player.locked) return;
    const { key, name, fav } = cat.def;
    const raised = save.pet(key);
    const info = save.data.friends[key];
    cat.pet();
    sfx.purr();
    this.hearts(cat.x, cat.y - 14, 4);
    const gift = giftFor(info.bond);
    if (gift.food) {
      save.data.pantry[fav] += gift.food;
      const got = [`${gift.food} ${FOODS[fav].name.toLowerCase()}`];
      if (gift.remedy) {
        const kit = save.data.medkit;
        const r = [...REMEDY_ORDER].sort((a, b) => kit[a] - kit[b])[0];
        if (kit[r] < medkitLimits(save.has('ilac')).max) {
          kit[r]++;
          got.push(`1 ${REMEDIES[r].name.toLowerCase()}`);
        }
      }
      this.toast(`${name} sana ${got.join(' ve ')} getirdi!`, 2800);
    } else if (!raised) this.toast(`${name} mırıldanıyor... Bağ: ${info.pets}/${PETS_PER_BOND}`, 2200);
    if (raised) {
      applyRibbons(this);
      this.game.events.emit('new-friend', cat.def, false, info.bond, true);
    }
    this.gainXp(XP.pet, cat.x, cat.y - 22);
  }

  /** Yeni tamamlanan koleksiyonların ödülünü göster */
  private celebrateSets(): void {
    const done = save.claimSets();
    if (!done.length) return;
    save.persist();
    for (const s of done) this.game.events.emit('set-complete', s);
  }

  private onBefriend(cat: Cat): void {
    const before = save.data.friends[cat.def.key]?.bond ?? 0;
    const isNew = save.addFriend(cat.def.key);
    const bond = save.data.friends[cat.def.key].bond;
    applyRibbons(this);
    save.data.trust[cat.def.key] = 100;
    save.persist();
    if (isNew) this.summary.newFriends.push(cat.def);
    sfx.chime();
    this.hearts(cat.x, cat.y - 16, 5);
    this.game.events.emit('new-friend', cat.def, isNew, bond, bond > before);
    this.gainXp(isNew ? XP.friend : XP.bond, cat.x, cat.y - 22);
    if (isNew) this.celebrateSets();
  }

  /** XP ver, uçan yazı göster; seviye atlandıysa hediye ve bildirim */
  private gainXp(base: number, x: number, y: number): void {
    const n = save.hasSet('nadir') ? Math.round(base * 1.25) : base;
    const up = save.addXp(n);
    this.summary.xp += n;
    const zoom = (this.registry.get('zoom') as number) ?? 2;
    const t = this.add
      .text(Math.round(x), Math.round(y), `+${n} XP`, { fontFamily: FONT, fontSize: '8px', color: '#ffe680', stroke: '#3a2a3a', strokeThickness: 3, resolution: zoom })
      .setOrigin(0.5, 1)
      .setDepth(10003);
    this.tweens.add({ targets: t, y: t.y - 12, alpha: { from: 1, to: 0 }, duration: 1200, ease: 'Sine.Out', onComplete: () => t.destroy() });
    if (up) {
      // seviye hediyesi: hemen biraz mama; asıl artış yarın sabahki tayında
      save.data.pantry.kuru += 3;
      save.data.pantry.yas += 1;
      sfx.chime();
      this.game.events.emit('level-up', up, unlocksAt(up));
    }
    save.persist();
  }

  /** Bisiklete bin / in (10. seviye) */
  toggleBike(): void {
    if (this.dayEnded || this.player.locked) return;
    if (!save.has('bisiklet')) {
      this.toast('Bisiklet 10. seviyede açılır.', 2000);
      return;
    }
    this.player.setRiding(!this.player.riding);
    sfx.click();
    if (this.player.riding && save.hint('bike')) this.toast('Bisikletle hızlısın ama gürültülüsün: kedilerin yanında in!', 3600);
  }

  /** Pışpış: yakındaki sakin kediler merakla yaklaşır (3. seviye) */
  callCats(): void {
    if (this.dayEnded || this.player.locked) return;
    if (!save.has('pispis')) {
      this.toast('Pışpış 3. seviyede açılır.', 2000);
      return;
    }
    if (this.time.now < this.callReadyAt) return;
    const whistle = save.has('duduk');
    this.callReadyAt = this.time.now + (whistle ? 6000 : 12000);
    sfx.pispis();
    let n = 0;
    for (const c of this.cats) {
      if (Math.hypot(c.x - this.player.x, c.y - this.player.y) < (whistle ? 220 : 130) && c.call(whistle ? 9000 : 5000)) n++;
    }
    const zoom = (this.registry.get('zoom') as number) ?? 2;
    const t = this.add
      .text(Math.round(this.player.x), Math.round(this.player.y) - 22, 'Pışpış!', { fontFamily: FONT, fontSize: '8px', color: '#ffffff', stroke: '#3a2a3a', strokeThickness: 3, resolution: zoom })
      .setOrigin(0.5, 1)
      .setDepth(10003);
    this.tweens.add({ targets: t, y: t.y - 8, alpha: { from: 1, to: 0 }, duration: 1000, onComplete: () => t.destroy() });
    if (!n) this.toast('Yakında seni duyan kedi yok.', 1600);
  }

  /** Mahalleye girince adını göster */
  private checkQuarter(): void {
    const px = this.player.x, py = this.player.y;
    const hit = this.town.zones.find((z) => (z.zone === 'turk' || z.zone === 'cin' || z.zone === 'rus') &&
      px >= z.rect.x && px < z.rect.x + z.rect.w && py >= z.rect.y && py < z.rect.y + z.rect.h);
    const q = hit ? hit.zone : null;
    if (q !== this.quarter) {
      this.quarter = q;
      if (q) this.toast(`${ZONE_NAMES[q]}'ne hoş geldin!`, 2200);
    }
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
    // Sıcak Semaver: günler %20 uzun
    if (!this.dayEnded) runtime.minutes += (dt * GAME_MIN_PER_SEC) / (save.hasSet('rus') ? 1.2 : 1);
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
    this.world.noisySpeed = save.has('motor') ? Infinity : save.has('patik') ? NOISY_SPEED_PATIK : NOISY_SPEED;
    this.world.trustBonus = save.hasSet('tum') ? 1.5 : 1;
    this.world.forgiving = save.hasSet('turk');
    this.world.catnip = save.has('kediotu');
    runtime.riding = this.player.riding;
    runtime.callCooldown = Math.max(0, (this.callReadyAt - this.time.now) / 1000);
    if (!this.dayEnded) this.checkQuarter();
    this.bowls = this.bowls.filter((b) => b.active);
    this.world.bowls = this.bowls;
    for (const c of this.cats) c.tick(dt, this.world);

    const door = this.town.door;
    runtime.nearDoor = !this.dayEnded && Math.hypot(this.player.x - door.x, this.player.y - door.y) < 20;
    const vet = this.town.vetDoor;
    runtime.nearVet = !this.dayEnded && Math.hypot(this.player.x - vet.x, this.player.y - vet.y) < 20;

    // en yakın tedavi edilebilir hasta kedi ve sevilebilir bahçe dostu
    const nearest = (ok: (c: Cat) => boolean): Cat | null => {
      if (this.dayEnded || this.player.locked) return null;
      const dist = (c: Cat) => Math.hypot(c.x - this.player.x, c.y - this.player.y);
      return this.cats.filter(ok).sort((a, b) => dist(a) - dist(b))[0] ?? null;
    };
    const best = nearest((c) => c.canHeal(this.player));
    this.healCat = best;
    this.petCat = nearest((c) => c.canPet(this.player));
    runtime.pet = !!this.petCat;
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
    this.ambience.update(dt, min);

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
