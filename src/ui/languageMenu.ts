import Phaser from 'phaser';
import { C } from '../config';
import { L, lang, LANGS, setLang } from '../i18n';
import { save } from '../systems/save';
import { Button, makeText, panel } from './widgets';

/** Dil seçme penceresi (başlık ekranı ve oyun içi arayüz ortak kullanır); seçince ya da kapatınca done çağrılır */
export function languageMenu(scene: Phaser.Scene, c: Phaser.GameObjects.Container, vw: number, vh: number, done: () => void): void {
  const w = 124, rowH = 23, h = 26 + LANGS.length * rowH + 4;
  const x = Math.round((vw - w) / 2), y = Math.round((vh - h) / 2);
  c.add(panel(scene, x, y, w, h));
  c.add(scene.add.image(x + 14, y + 13, 'ic_globe'));
  c.add(makeText(scene, x + 24, y + 6, L.language, 11, C.ink, { fontStyle: 'bold' }));
  c.add(new Button(scene, x + w - 12, y + 12, { w: 18, h: 18, icon: 'ic_close', onClick: done }));
  LANGS.forEach((o, i) => {
    const by = y + 26 + i * rowH + 10;
    c.add(new Button(scene, x + w / 2, by, {
      w: w - 16, h: 20, label: o.name,
      onClick: () => {
        setLang(o.id);
        save.data.settings.lang = o.id;
        save.persist();
        done();
      },
    }));
    // seçili dil
    if (o.id === lang) c.add(scene.add.image(x + 19, by - 1, 'ic_paw'));
  });
}
