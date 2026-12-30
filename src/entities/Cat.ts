import Phaser from 'phaser';
import { CAT_H, CAT_W } from '../art/catSprite';
import { FONT } from '../config';
import { shynessOf, type CatDef } from '../data/cats';
import { FOODS, type FoodId } from '../data/foods';
import { HEAL_RANGE, HEAL_TRUST_BONUS, SICK_TRUST_CAP, type AilmentId } from '../data/health';
import { L } from '../i18n';
import { sfx } from '../systems/audio';
import { setTextZoom } from '../ui/widgets';
import type { FoodBowl } from './FoodBowl';
import type { Player } from './Player';

export type CatState =
  | 'hidden' | 'idle' | 'wander' | 'loaf' | 'alert' | 'flee' | 'toFood' | 'wait'
  | 'eat' | 'toPlayer' | 'rub' | 'friend' | 'leave';

/** Kedinin dünyayla konuşması için GameScene'in sağladığı arayüz */
export interface CatWorld {
  player: Player;
  bowls: FoodBowl[];
  minutes: number;
  onSeen(cat: Cat): void;
  onAte(cat: Cat, food: FoodId): void;
  onBefriend(cat: Cat): void;
  /** Hasta kedinin güveni tavana dayandı: önce iyileştirilmeli */
  onSickCap(cat: Cat): void;
  /** Bu hızın üstünde hareket eden oyuncu kediyi ürkütür (Yumuşak Patik ile yükselir) */
  noisySpeed: number;
  /** Kedi Otu: mama daha uzaktan fark edilir, güven daha hızlı artar */
  catnip: boolean;
  /** Altın Pati: güven artışı çarpanı */
  trustBonus: number;
  /** Nazar Boncuğu: ürken kedi güven kaybetmez */
  forgiving: boolean;
  hearts(x: number, y: number, count: number): void;
  /** Nokta bir evin, ağacın arkasında mı (kedi görünmez) */
  hidden(x: number, y: number): boolean;
}

const EAT_TIME = 2.6;
const RUB_TIME = 2.8;

export class Cat extends Phaser.Physics.Arcade.Sprite {
  readonly def: CatDef;
  readonly shy: number;
  trust: number;
  mode: CatState = 'hidden';
  modeT = 0;
  windowStart: number;
  windowEnd: number;
  /** Evin bahçesinde dolaşan, zaten dost olan kedi */
  readonly yardFriend: boolean;
  private home: Phaser.Math.Vector2;
  private target: { x: number; y: number } | null = null;
  private bowl: FoodBowl | null = null;
  private timer = 0;
  private resting = false;
  private restT = 0;
  /** Dururken yaptığı şey: oturma, yalanma, oyun, gerinme */
  private pose: 'sit' | 'groom' | 'play' | 'stretch' | null = null;
  private eatT = 0;
  private seen = false;
  private befriended = false;
  private followUntil = 0;
  private bar: Phaser.GameObjects.Graphics;
  private icon: Phaser.GameObjects.Text;
  private shadowImg: Phaser.GameObjects.Image;
  private barShown = -1;
  private walkSpeed: number;
  private runSpeed: number;
  /** Hastalık (yoksa null) ve belirtileri */
  ailment: AilmentId | null;
  private sickIcon: Phaser.GameObjects.Image;
  private symptomT = 3 + Math.random() * 4;
  private scratchT = 0;
  private sickCapWarned = false;
  /** Pışpış ile çağrıldıysa bu zamana kadar oyuncuya yaklaşır */
  private calledUntil = 0;
  /** Bahçedeki dost bugün henüz sevilmedi (başında kalp görünür) */
  wantsPet = false;

  constructor(scene: Phaser.Scene, def: CatDef, x: number, y: number, opts: { trust: number; start: number; end: number; yardFriend?: boolean; zoom: number; ailment?: AilmentId }) {
    super(scene, x, y, 'cat_' + def.key, 'idle');
    this.def = def;
    this.shy = shynessOf(def);
    this.trust = opts.trust;
    this.windowStart = opts.start;
    this.windowEnd = opts.end;
    this.yardFriend = !!opts.yardFriend;
    this.home = new Phaser.Math.Vector2(x, y);
    const lazy = def.personality === 'tembel';
    this.walkSpeed = (lazy ? 14 : 20) * (def.shape?.legs === 'short' ? 0.75 : 1);
    this.runSpeed = def.shape?.legs === 'long' ? 95 : 76;
    this.ailment = opts.ailment ?? null;
    if (this.ailment === 'pati') {
      // yaralı pati: topallayarak yavaş yürür
      this.walkSpeed *= 0.55;
      this.runSpeed *= 0.6;
    }

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(10, 4).setOffset((CAT_W - 10) / 2 + 2, CAT_H - 4);
    this.setCollideWorldBounds(true);

    this.shadowImg = scene.add.image(x, y, 'shadow').setOrigin(0.5, 0.6);
    this.bar = scene.add.graphics();
    this.icon = scene.add
      .text(x, y, '', { fontFamily: FONT, fontSize: '10px', color: '#ffffff', stroke: '#3a2a3a', strokeThickness: 3, resolution: opts.zoom })
      .setOrigin(0.5, 1);
    this.sickIcon = scene.add.image(x, y, 'ic_sick_' + (this.ailment ?? 'nezle')).setVisible(false);

    this.setFlipX(Math.random() < 0.5);
    this.setVisible(false);
    this.shadowImg.setVisible(false);
    body.enable = false;
    if (this.yardFriend) this.trust = 100;
  }

  setZoom(z: number): void {
    setTextZoom(this.icon, z);
  }

  // ——— yardımcılar ———

  private comfortDist(crouching: boolean): number {
    return (18 + 80 * this.shy) * (1 - Math.min(this.trust, 100) / 100) * (crouching ? 0.55 : 1) + 4;
  }

  private get alertRadius(): number {
    return 42 + 50 * this.shy;
  }

  /** Hasta sokak kedisi iyileşmeden tam güvenmez, yani dost olamaz */
  private get trustCap(): number {
    return this.ailment && !this.yardFriend ? SICK_TRUST_CAP : 100;
  }

  /** Oyuncu bu kediyi şu an tedavi edebilir mi? (yakın ve kedi sakin) */
  canHeal(p: Player): boolean {
    if (!this.ailment || !this.visible || this.alpha < 0.5) return false;
    if (['hidden', 'leave', 'flee', 'alert', 'toPlayer', 'rub'].includes(this.mode)) return false;
    return Math.hypot(p.x - this.x, p.y - this.y) < HEAL_RANGE;
  }

  /** Bahçedeki dost şu an sevilebilir mi? */
  canPet(p: Player): boolean {
    return this.wantsPet && !this.ailment && this.mode === 'friend' && Math.hypot(p.x - this.x, p.y - this.y) < HEAL_RANGE;
  }

  pet(): void {
    this.wantsPet = false;
    this.halt();
    this.target = null;
    this.resting = false;
    this.timer = 2.5;
    this.modeT = 0;
    this.still('happy');
  }

  /** Pışpış: sakin kedi birkaç saniye merakla oyuncuya yaklaşır */
  call(ms: number): boolean {
    if (!this.visible || this.yardFriend || !['idle', 'wander', 'loaf'].includes(this.mode)) return false;
    this.calledUntil = Date.now() + ms;
    this.trust = Math.min(this.trustCap, this.trust + 2);
    this.resting = false;
    this.target = null;
    return true;
  }

  heal(): void {
    if (this.ailment === 'pati') {
      this.walkSpeed /= 0.55;
      this.runSpeed /= 0.6;
    }
    this.ailment = null;
    this.scratchT = 0;
    this.barShown = -2;
    this.sickIcon.setVisible(false);
    this.trust = Math.min(100, this.trust + HEAL_TRUST_BONUS);
    if (this.mode !== 'eat') {
      this.halt();
      this.still('happy');
      this.timer = 2;
    }
  }

  /** Hastalığın kendini belli etmesi: hapşırma, kaşınma */
  private symptoms(dt: number): void {
    if (!this.ailment || !this.visible || ['flee', 'leave', 'rub', 'toPlayer'].includes(this.mode)) return;
    const still = this.mode === 'eat' || this.mode === 'wait' || ((this.mode === 'idle' || this.mode === 'loaf' || this.mode === 'friend') && !this.target);
    if (this.scratchT > 0) {
      this.scratchT -= dt;
      if (still) this.setFlipX(Math.floor(this.scratchT * 10) % 2 === 0);
    }
    this.symptomT -= dt;
    if (this.symptomT > 0) return;
    this.symptomT = 6 + Math.random() * 6;
    if (this.ailment === 'nezle') {
      sfx.sneeze();
      const zoom = (this.scene.registry.get('zoom') as number) ?? 2;
      const t = this.scene.add
        .text(this.x, this.y - 18, L.shout.sneeze, { fontFamily: FONT, fontSize: '8px', color: '#bfe4ff', stroke: '#3a2a3a', strokeThickness: 3, resolution: zoom })
        .setOrigin(0.5, 1)
        .setDepth(10002);
      this.scene.tweens.add({ targets: t, y: t.y - 10, alpha: { from: 1, to: 0 }, duration: 1100, onComplete: () => t.destroy() });
    } else if (this.ailment === 'pire') {
      if (still) this.scratchT = 0.8;
      for (let i = 0; i < 4; i++) {
        const f = this.scene.add.image(this.x + Phaser.Math.Between(-6, 6), this.y - Phaser.Math.Between(4, 10), 'flea').setDepth(this.y + 1);
        this.scene.tweens.add({
          targets: f,
          x: f.x + Phaser.Math.Between(-8, 8),
          y: f.y - Phaser.Math.Between(4, 10),
          yoyo: true,
          duration: 220,
          delay: i * 90,
          repeat: 1,
          onComplete: () => f.destroy(),
        });
      }
    }
  }

  private go(s: CatState): void {
    if (this.mode === 'toFood' || this.mode === 'wait' || this.mode === 'eat') {
      if (s !== 'toFood' && s !== 'wait' && s !== 'eat' && this.bowl) {
        if (!this.bowl.gone) this.bowl.claimedBy = null;
        this.bowl = null;
      }
    }
    if (this.mode === 'rub') (this.body as Phaser.Physics.Arcade.Body).checkCollision.none = false;
    this.mode = s;
    this.modeT = 0;
    this.timer = 0;
    this.target = null;
    this.resting = false;
    this.setAlpha(1);
  }

  private halt(): void {
    (this.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
  }

  /** Hedefe doğru yürür; vardıysa true döner */
  private moveTo(tx: number, ty: number, speed: number, reach = 2): boolean {
    const dx = tx - this.x, dy = ty - this.y;
    const d = Math.hypot(dx, dy);
    if (d <= reach) {
      this.halt();
      return true;
    }
    (this.body as Phaser.Physics.Arcade.Body).setVelocity((dx / d) * speed, (dy / d) * speed);
    if (Math.abs(dx) > 0.5) this.setFlipX(dx < 0);
    return false;
  }

  private face(x: number): void {
    this.setFlipX(x < this.x);
  }

  private anim(name: 'walk' | 'run' | 'idle' | 'eat' | 'sit' | 'groom' | 'play'): void {
    const key = `${this.def.key}_${name}`;
    if (this.anims.currentAnim?.key !== key || !this.anims.isPlaying) this.anims.play(key, true);
  }

  private still(frame: 'loaf' | 'sleep' | 'happy' | 'idle' | 'sit' | 'stretch'): void {
    this.anims.stop();
    this.setFrame(frame);
  }

  private findBowl(w: CatWorld, comfort: number): FoodBowl | null {
    let best: FoodBowl | null = null;
    let bestD = (w.catnip ? 230 : 150) + (this.def.personality === 'obur' ? 60 : 0);
    for (const b of w.bowls) {
      if (b.gone || (b.claimedBy && b.claimedBy !== this)) continue;
      const d = Math.hypot(b.x - this.x, b.y - this.y);
      if (d > bestD) continue;
      if (Math.hypot(w.player.x - b.x, w.player.y - b.y) < comfort * 0.75) continue;
      best = b;
      bestD = d;
    }
    return best;
  }

  private appear(): void {
    this.setVisible(true);
    this.shadowImg.setVisible(true);
    (this.body as Phaser.Physics.Arcade.Body).enable = true;
    this.setPosition(this.home.x, this.home.y);
    this.go(this.yardFriend ? 'friend' : 'idle');
    this.setAlpha(0);
    this.scene.tweens.add({ targets: this, alpha: 1, duration: 700 });
  }

  private canLeave(): boolean {
    return ['idle', 'wander', 'loaf', 'alert', 'flee', 'wait', 'friend'].includes(this.mode) && Date.now() > this.followUntil;
  }

  // ——— ana döngü ———

  tick(dt: number, w: CatWorld): void {
    if (this.mode === 'hidden') {
      if (w.minutes >= this.windowStart && w.minutes < this.windowEnd) this.appear();
      else return;
    }
    if (!this.yardFriend && w.minutes >= this.windowEnd && this.mode !== 'leave' && this.canLeave()) this.go('leave');

    const p = w.player;
    const dx = p.x - this.x, dy = p.y - this.y;
    const d = Math.hypot(dx, dy);
    const comfort = this.comfortDist(p.crouching);
    const noisy = p.speed > w.noisySpeed && d < this.alertRadius && this.trust < 85;
    this.modeT += dt;

    if (!this.seen && d < 110) {
      this.seen = true;
      w.onSeen(this);
    }

    // Çömelmiş oyuncunun yakınında sakin duran kedi yavaşça güvenir
    if (p.crouching && d < comfort * 1.9 && this.trust < this.trustCap && ['idle', 'wander', 'loaf', 'wait', 'eat'].includes(this.mode)) {
      this.trust = Math.min(this.trustCap, this.trust + dt * 1.3 * (1 - this.shy * 0.5));
    }
    this.symptoms(dt);

    let iconText = '';
    switch (this.mode) {
      case 'idle':
      case 'wander':
      case 'loaf': {
        if (!this.yardFriend && (noisy || d < comfort * 0.55)) {
          this.go('alert');
          break;
        }
        const bowl = this.findBowl(w, comfort);
        if (bowl) {
          this.bowl = bowl;
          bowl.claimedBy = this;
          this.go('toFood');
          break;
        }
        if (this.trust >= 100 && !this.befriended) {
          this.go('toPlayer');
          break;
        }
        const called = Date.now() < this.calledUntil;
        const curious = this.def.personality === 'merakli' && p.crouching && d < 120;
        if ((called || curious) && d > comfort * 1.2) {
          this.anim('walk');
          this.moveTo(p.x, p.y, this.walkSpeed * 0.7, comfort * 1.2);
          iconText = '?';
          break;
        }
        this.idleBehaviour(dt, w);
        if (this.resting && this.restT > 3 && d > 60) iconText = 'z';
        break;
      }
      case 'alert': {
        this.halt();
        this.still('idle');
        this.face(p.x);
        iconText = '!';
        if (this.modeT < dt * 1.5) sfx.hiss();
        if (d < comfort * 0.3) this.go('flee');
        else if (this.modeT > 0.55) this.go(noisy || d < comfort * 0.5 ? 'flee' : 'idle');
        break;
      }
      case 'flee': {
        iconText = '!';
        if (this.modeT < dt * 1.5 && !w.forgiving) this.trust = Math.max(0, this.trust - 4);
        const len = d || 1;
        (this.body as Phaser.Physics.Arcade.Body).setVelocity((-dx / len) * this.runSpeed, (-dy / len) * this.runSpeed);
        this.setFlipX(dx > 0);
        this.anim('run');
        if (this.modeT > 1.3) {
          this.home.set(this.x, this.y);
          this.go('idle');
        }
        break;
      }
      case 'toFood': {
        const b = this.bowl;
        if (!b || b.gone) {
          this.go('idle');
          break;
        }
        if (noisy || d < comfort * 0.5) {
          this.go('alert');
          break;
        }
        if (Math.hypot(p.x - b.x, p.y - b.y) < comfort * 0.75) {
          this.go('wait');
          break;
        }
        const side = this.x < b.x ? -1 : 1;
        this.anim('walk');
        if (this.moveTo(b.x + side * 9, b.y + 1, this.walkSpeed * 1.3)) {
          this.face(b.x);
          this.go('eat');
          this.eatT = 0;
        }
        break;
      }
      case 'wait': {
        this.halt();
        this.still('sit');
        this.face(p.x);
        iconText = '...';
        const b = this.bowl;
        if (!b || b.gone) this.go('idle');
        else if (noisy || d < comfort * 0.45) this.go('flee');
        else if (Math.hypot(p.x - b.x, p.y - b.y) > comfort * 0.85) this.go('toFood');
        else if (this.modeT > 7) this.go('idle');
        break;
      }
      case 'eat': {
        this.halt();
        const b = this.bowl;
        if (!b || b.gone) {
          this.go('idle');
          break;
        }
        if (d < comfort * 0.25 || (p.speed > w.noisySpeed && d < 30 && this.trust < 70)) {
          this.go('flee');
          break;
        }
        this.anim('eat');
        const before = this.eatT;
        this.eatT += dt;
        if (Math.floor(before / 0.8) !== Math.floor(this.eatT / 0.8)) sfx.nom();
        if (this.eatT >= EAT_TIME) {
          const food = FOODS[b.food];
          const fav = this.def.fav === b.food ? 1.6 : 1;
          const obur = this.def.personality === 'obur' ? 1.2 : 1;
          const gain = food.value * fav * obur * (w.catnip ? 1.15 : 1) * w.trustBonus * (1 - 0.45 * this.shy);
          const cap = this.trustCap;
          if (this.ailment && this.trust + gain > cap && !this.sickCapWarned) {
            this.sickCapWarned = true;
            w.onSickCap(this);
          }
          this.trust = Math.min(cap, this.trust + gain);
          b.consume();
          this.bowl = null;
          w.onAte(this, b.food);
          w.hearts(this.x, this.y - 16, fav > 1 ? 3 : 1);
          this.go('idle');
          this.timer = 2 + Math.random() * 2;
          this.still('happy');
        }
        break;
      }
      case 'toPlayer': {
        iconText = '♥';
        const side = this.x < p.x ? -1 : 1;
        this.anim('walk');
        if (this.moveTo(p.x + side * 7, p.y + 1, this.walkSpeed * 1.4, 3)) {
          this.go('rub');
          (this.body as Phaser.Physics.Arcade.Body).checkCollision.none = true;
          p.locked = true;
          sfx.purr();
          sfx.meow(this.def.shape?.size === 'big' ? 0.85 : 1.1);
        }
        if (this.modeT > 12) this.go('idle');
        break;
      }
      case 'rub': {
        // oyuncunun bacaklarına sürtünür: ileri geri gidip gelir
        this.halt();
        const t = this.modeT * 3.2;
        const nx = p.x + Math.sin(t) * 7;
        this.setFlipX(Math.cos(t) < 0);
        this.setPosition(nx, p.y + 1);
        (this.body as Phaser.Physics.Arcade.Body).reset(nx, p.y + 1);
        this.still('happy');
        if (Math.floor((this.modeT - dt) / 0.45) !== Math.floor(this.modeT / 0.45)) w.hearts(this.x, this.y - 14, 1);
        if (this.modeT > RUB_TIME) {
          p.locked = false;
          this.befriended = true;
          this.trust = 100;
          this.followUntil = Date.now() + 18000;
          this.go('friend');
          w.onBefriend(this);
        }
        break;
      }
      case 'friend': {
        // dost olduktan sonra bir süre oyuncunun peşinden gelir, sonra oralarda dolaşır
        if (this.followUntil > 0 && (Date.now() >= this.followUntil || d > 140)) {
          this.followUntil = 0;
          this.home.set(this.x, this.y);
        }
        if (this.followUntil > 0 && d > 26) {
          this.anim('walk');
          this.moveTo(p.x, p.y, Math.min(this.walkSpeed * 2.4, 60), 22);
        } else if (this.followUntil > 0) {
          this.halt();
          this.face(p.x);
          this.anim('idle');
        } else this.idleBehaviour(dt, w);
        if (this.yardFriend && d < 24 && this.modeT > 2.5) {
          this.modeT = 0;
          w.hearts(this.x, this.y - 14, 1);
        }
        if (this.wantsPet && !this.ailment && d < 90) iconText = '♥';
        break;
      }
      case 'leave': {
        this.halt();
        this.setAlpha(Math.max(0, 1 - this.modeT / 1.2));
        if (this.modeT > 1.2) {
          this.mode = 'hidden';
          this.windowStart = Infinity;
          this.setVisible(false);
          this.shadowImg.setVisible(false);
          (this.body as Phaser.Physics.Arcade.Body).enable = false;
        }
        break;
      }
    }

    this.updateUi(iconText, d);
  }

  /** Dolaşma / uzanma / oturma arasında rastgele geçiş (state'i değiştirmeden zamanlayıcıyla) */
  private idleBehaviour(dt: number, w: CatWorld): void {
    this.timer -= dt;
    if (this.target) {
      this.anim('walk');
      if (this.moveTo(this.target.x, this.target.y, this.walkSpeed) || this.timer <= 0) {
        this.target = null;
        this.timer = 1 + Math.random() * 2;
      }
      return;
    }
    if (this.timer > 0) {
      this.halt();
      if (this.resting) {
        this.restT += dt;
        this.still(this.restT > 3 ? 'sleep' : 'loaf');
      } else if (this.frame.name === 'happy' && this.modeT <= 1.5) return;
      else if (this.pose === 'stretch') this.still('stretch');
      else this.anim(this.pose ?? 'idle');
      return;
    }
    // uyuyan kedi kalkınca gerinir
    const waking = this.resting && this.restT > 3;
    this.resting = false;
    this.pose = null;
    if (waking) {
      this.pose = 'stretch';
      this.timer = 1.3;
      return;
    }
    const lazy = this.def.personality === 'tembel';
    const playful = this.def.personality === 'oyuncu';
    const r = Math.random();
    const friend = this.mode === 'friend';
    if (r < (lazy ? 0.4 : 0.16)) {
      this.resting = true;
      this.restT = 0;
      this.timer = 5 + Math.random() * 6;
      if (!friend) this.mode = 'loaf';
    } else if (r < 0.62) {
      const a = Math.random() * Math.PI * 2;
      const rad = 10 + Math.random() * (playful ? 44 : 30);
      const to = { x: this.home.x + Math.cos(a) * rad, y: this.home.y + Math.sin(a) * rad * 0.6 };
      // evlerin arkasına gezinmesin: yerine doğru döner
      this.target = w.hidden(to.x, to.y) ? { x: this.home.x, y: this.home.y } : to;
      this.timer = 4;
      if (!friend) this.mode = 'wander';
    } else {
      const q = Math.random();
      this.pose = q < (playful ? 0.5 : 0.12) ? 'play' : q < 0.7 ? 'groom' : 'sit';
      this.timer = 2.5 + Math.random() * 3;
      if (!friend) this.mode = 'idle';
    }
  }

  private updateUi(iconText: string, d: number): void {
    const x = Math.round(this.x);
    const y = Math.round(this.y);
    this.setDepth(this.y);
    this.shadowImg.setPosition(x, y).setDepth(this.y - 1).setAlpha(this.alpha);
    const visible = this.visible && this.alpha > 0.5;
    this.icon.setText(visible ? iconText : '');
    this.icon.setPosition(x, y - 21).setDepth(10000);

    const showBar = visible && !this.yardFriend && this.trust < 100 && (d < 75 || this.mode === 'eat' || this.mode === 'wait');
    const val = showBar ? Math.floor(this.trust) : -1;
    if (val !== this.barShown) {
      this.barShown = val;
      this.bar.clear();
      if (showBar) {
        this.bar.fillStyle(0x3a2a3a, 1).fillRect(-8, 0, 16, 4);
        this.bar.fillStyle(0xfff8ec, 1).fillRect(-7, 1, 14, 2);
        const fill = Math.round((14 * this.trust) / 100);
        if (fill > 0) this.bar.fillStyle(0xe8506a, 1).fillRect(-7, 1, fill, 2);
        // hastayken güvenin takıldığı sınır
        if (this.ailment) this.bar.fillStyle(0x3a2a3a, 1).fillRect(-7 + Math.round((14 * SICK_TRUST_CAP) / 100), 0, 1, 4);
      }
    }
    const barY = y - 19 - (iconText ? 9 : 0);
    this.bar.setPosition(x, barY).setDepth(9999);
    // hastalık ikonu güven çubuğunun solunda
    this.sickIcon.setVisible(visible && !!this.ailment).setPosition(x - 13, barY + 2).setDepth(9999);
  }

  destroy(fromScene?: boolean): void {
    this.bar?.destroy();
    this.icon?.destroy();
    this.shadowImg?.destroy();
    this.sickIcon?.destroy();
    super.destroy(fromScene);
  }
}
