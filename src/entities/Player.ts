import Phaser from 'phaser';
import { SPEED } from '../config';

export type Facing = 'down' | 'up' | 'left' | 'right';

export class Player extends Phaser.Physics.Arcade.Sprite {
  facing: Facing = 'down';
  /** Bu karedeki hız (px/sn) — kediler bunu duyar */
  speed = 0;
  crouching = false;
  locked = false;
  /** Bisiklette mi (10. seviyede açılır) */
  riding = false;
  private shadowImg: Phaser.GameObjects.Image;
  private bikeImg: Phaser.GameObjects.Image;
  private pedalT = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'player', 'down_0');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(8, 4).setOffset(3, 16);
    this.setCollideWorldBounds(true);
    this.shadowImg = scene.add.image(x, y, 'shadow').setOrigin(0.5, 0.6);
    this.bikeImg = scene.add.image(x, y, 'bike', 'side_0').setOrigin(0.5, 1).setVisible(false);
  }

  /** dx,dy: -1..1 arası yön; mag: 0..1 itme şiddeti */
  drive(dx: number, dy: number, mag: number, sneak: boolean): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (this.locked) {
      body.setVelocity(0, 0);
      this.speed = 0;
      this.playIdle();
      return;
    }
    if (mag > 0.05 && this.crouching) this.setCrouch(false);
    if (mag <= 0.05) {
      body.setVelocity(0, 0);
      this.speed = 0;
      if (this.crouching) this.setFrame('crouch');
      else this.playIdle();
      return;
    }
    const len = Math.hypot(dx, dy) || 1;
    const sp = this.riding ? (sneak ? SPEED.bikeSlow : SPEED.bike) : sneak ? SPEED.sneak : SPEED.walk;
    body.setVelocity((dx / len) * sp, (dy / len) * sp);
    this.speed = sp;
    if (Math.abs(dx) > Math.abs(dy)) this.facing = dx < 0 ? 'left' : 'right';
    else this.facing = dy < 0 ? 'up' : 'down';
    const key = this.facing === 'left' || this.facing === 'right' ? 'p_side' : 'p_' + this.facing;
    this.setFlipX(this.facing === 'left');
    this.anims.play(key, true);
    this.anims.timeScale = this.riding ? 1.4 : sneak ? 0.55 : 1;
  }

  private playIdle(): void {
    this.anims.stop();
    const f = this.facing === 'left' || this.facing === 'right' ? 'side_0' : this.facing + '_0';
    this.setFrame(f);
  }

  setCrouch(on: boolean): void {
    if (on && this.riding) this.setRiding(false);
    this.crouching = on;
    if (on) {
      this.anims.stop();
      this.setFrame('crouch');
      this.setFlipX(false);
      (this.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
    } else this.playIdle();
  }

  setRiding(on: boolean): void {
    if (on && this.crouching) this.setCrouch(false);
    this.riding = on;
    this.bikeImg.setVisible(on);
  }

  /** Oyuncunun önündeki nokta (mama buraya konur) */
  frontPoint(dist = 12): { x: number; y: number } {
    const d = this.riding ? dist + 6 : dist;
    const v = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[this.crouching ? 'down' : this.facing];
    return { x: this.x + v[0] * d, y: this.y + v[1] * (d - 4) + 2 };
  }

  preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    this.setDepth(this.y);
    this.shadowImg.setPosition(Math.round(this.x), Math.round(this.y)).setDepth(this.y - 1);
    if (this.riding) {
      // jant telleri hareket ederken döner; yandan bisiklet bacakların önünde, arkadan bakınca gövdenin arkasında
      if (this.speed > 0) this.pedalT += delta;
      const side = this.facing === 'left' || this.facing === 'right';
      const f = Math.floor(this.pedalT / 120) % 2;
      this.bikeImg
        .setFrame((side ? 'side_' : 'front_') + f)
        .setFlipX(this.facing === 'left')
        .setPosition(Math.round(this.x), Math.round(this.y) + (side ? 2 : 3))
        .setDepth(this.facing === 'up' ? this.y - 0.5 : this.y + 0.5);
    }
  }

  destroy(fromScene?: boolean): void {
    this.bikeImg?.destroy();
    this.shadowImg?.destroy();
    super.destroy(fromScene);
  }
}
