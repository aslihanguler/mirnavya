import Phaser from 'phaser';
import type { FoodId } from '../data/foods';
import type { Cat } from './Cat';

export class FoodBowl extends Phaser.GameObjects.Image {
  claimedBy: Cat | null = null;
  gone = false;

  /** servings: kaç öğün çıkar (Bereket Kabı ile 2) */
  constructor(scene: Phaser.Scene, x: number, y: number, readonly food: FoodId, private servings = 1) {
    super(scene, Math.round(x), Math.round(y), 'bowl_' + food);
    this.setOrigin(0.5, 1).setDepth(y - 2);
    scene.add.existing(this);
    this.setScale(0.2);
    scene.tweens.add({ targets: this, scale: 1, duration: 260, ease: 'Back.Out' });
  }

  consume(): void {
    this.claimedBy = null;
    if (--this.servings > 0) return;
    this.gone = true;
    this.setTexture('bowl_empty');
    this.scene.tweens.add({ targets: this, alpha: 0, delay: 2200, duration: 600, onComplete: () => this.destroy() });
  }

  /** Gün sonunda temizlik */
  vanish(): void {
    this.gone = true;
    this.destroy();
  }
}
