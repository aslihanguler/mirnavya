import Phaser from 'phaser';
import { ribbonFor } from '../data/bonds';
import { CATS } from '../data/cats';
import { save } from '../systems/save';
import { renderCatSheet } from './catSprite';

const applied = new Map<string, string | null>();

/** Bağı güçlü dostların dokusuna kurdele çizer; değişmeyenlere dokunmaz */
export function applyRibbons(scene: Phaser.Scene): void {
  for (const def of CATS) {
    const want = ribbonFor(save.data.friends[def.key]?.bond ?? 0);
    if ((applied.get(def.key) ?? null) === want) continue;
    const tex = scene.textures.get('cat_' + def.key) as Phaser.Textures.CanvasTexture;
    renderCatSheet(def, want).paintTo(tex.getContext(), 0, 0);
    tex.refresh();
    applied.set(def.key, want);
  }
}
