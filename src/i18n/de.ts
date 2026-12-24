import type { Rarity, Zone } from '../data/cats';
import type { FoodId } from '../data/foods';
import type { AilmentId, RemedyId } from '../data/health';
import type { Texts } from './tr';

// Almanca metinler. Adlar cümle içinde de büyük harfle başlar; hâl ekleri için ayrı tablolar var.

const zones: Record<Zone, string> = {
  yard: 'Gärten',
  park: 'Park',
  street: 'Straßen',
  market: 'Marktplatz',
  alley: 'Gassen',
  harbor: 'Hafen',
  turk: 'Türkisches Viertel',
  cin: 'Chinesisches Viertel',
  rus: 'Russisches Viertel',
};
const inZone: Record<Zone, string> = {
  yard: 'in den Gärten',
  park: 'im Park',
  street: 'in den Straßen',
  market: 'auf dem Marktplatz',
  alley: 'in den Gassen',
  harbor: 'am Hafen',
  turk: 'im Türkischen Viertel',
  cin: 'im Chinesischen Viertel',
  rus: 'im Russischen Viertel',
};
const list = (xs: string[]): string => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} und ${xs[xs.length - 1]}` : xs[0]);

const rarity: Record<Rarity, string> = { 1: 'Gewöhnlich', 2: 'Ungewöhnlich', 3: 'Selten', 4: 'Sehr selten', 5: 'Legendär' };
/** "... Katzen" */
const rarityAdj: Record<Rarity, string> = { 1: 'gewöhnliche', 2: 'ungewöhnliche', 3: 'seltene', 4: 'sehr seltene', 5: 'legendäre' };
const upperFirst = (s: string): string => s[0].toUpperCase() + s.slice(1);

const food: Record<FoodId, string> = { kuru: 'Trockenfutter', yas: 'Nassfutter', tavuk: 'Gekochtes Huhn', ton: 'Thunfisch' };
/** Cümle içinde */
const foodIn: Record<FoodId, string> = { ...food, tavuk: 'gekochtes Huhn' };

const remedies: Record<RemedyId, string> = { surup: 'Katzensirup', damla: 'Flohtropfen', bandaj: 'Verband' };
/** "Du brauchst ..." */
const needs: Record<RemedyId, string> = { ...remedies, bandaj: 'einen Verband' };

const ailments: Texts['ailments'] = {
  nezle: { name: 'Schnupfen', symptom: 'Niest, die Nase läuft.', healed: 'Der Schnupfen ist weg.' },
  pire: { name: 'Flöhe', symptom: 'Kratzt sich ständig.', healed: 'Die Flöhe sind weg.' },
  pati: { name: 'Verletzte Pfote', symptom: 'Humpelt vor Schmerz.', healed: 'Die Pfote ist verbunden.' },
};
const sickWith: Record<AilmentId, string> = { nezle: 'Schnupfen', pire: 'Flöhe', pati: 'eine verletzte Pfote' };

export const de: Texts = {
  title: 'Mirnavia',
  tagline: 'Das gemütliche Straßenkatzen-Spiel',
  language: 'Sprache',
  cancel: 'Abbrechen',
  great: 'Super!',

  menu: {
    resume: (day) => `Weiter (Tag ${day})`,
    start: 'Spiel starten',
    newGame: 'Neues Spiel',
    resetAsk: 'Der ganze Fortschritt wird gelöscht.\nBist du sicher?',
    reset: 'Löschen',
  },

  hud: {
    day: (n) => `Tag ${n}`,
    level: (n) => `Lv ${n}`,
    seconds: (n) => `${n} s`,
    door: 'Ins Haus',
    heal: 'Behandeln',
    pet: 'Kraulen',
    vet: 'Tierarzt',
    call: 'Miez!',
    crouch: 'Ducken',
    stand: 'Hoch',
    bike: 'Fahrrad',
    dismount: 'Absteigen',
    crouching: 'Geduckt — Katzen sind entspannter',
    sneaking: 'Leise Schritte ...',
    keys: 'WASD: gehen · Umschalt: schleichen · Leertaste: Futter · Q: Futtersorte · C: ducken · F: behandeln · V: kraulen · P: Miez! · B: Fahrrad · E: Album · Enter: Tür',
  },

  shout: { call: 'Miez, miez!', sneeze: 'Hatschi!' },

  toast: {
    intro1: 'Guten Morgen! Die Straßenkatzen warten schon auf dich.',
    intro2: 'Stell einer Katze Futter hin und geh dann ein Stück zurück.',
    intro3: 'Geh langsam! Wenn du rennst, erschrecken die Katzen.',
    morning: (day, foods) => `Tag ${day} — Vorrat: ${foods}`,
    compass: (where, best) => `Katzenkompass: Heute gibt es ${rarityAdj[best]} Katzen ${list(where.map((z) => inZone[z]))}!`,
    compassNone: 'Katzenkompass: Heute sind keine seltenen Katzen da.',
    sick1: 'Manche Katzen sind krank! Achte auf das Zeichen über ihrem Kopf.',
    sick2: 'Der Tierarzt nebenan (das Haus mit dem grünen Kreuz) gibt dir Medizin.',
    petIntro: 'Kraule die Freunde im Garten, die ein Herz über dem Kopf haben: Eure Bindung wächst!',
    sickFriend: (cat) => `${cat} in deinem Garten sieht krank aus ...`,
    noFood: 'Kein Futter mehr. Morgen ist der Vorrat wieder voll.',
    maxBowls: (n) => `Du kannst höchstens ${n} Näpfe gleichzeitig aufstellen.`,
    firstBowl: 'Geh jetzt ein paar Schritte zurück und warte ...',
    crouch: 'Wenn du dich duckst, kommen Katzen eher zu dir.',
    seen: (cat) => `Neue Katze entdeckt: ${cat}!`,
    loves: (cat, f) => `${cat} liebt ${foodIn[f]}!`,
    firstMeal: 'Das Vertrauen wächst! Ist das Herz voll, kommt die Katze zu dir.',
    sickCap: (cat, a) => `${cat} hat ${sickWith[a]}. Volles Vertrauen gibt es erst nach der Heilung.`,
    needRemedy: (cat, a, r) => `${cat}: ${ailments[a].symptom} Du brauchst ${needs[r]} vom Tierarzt.`,
    healed: (cat, a) => `${cat} ist wieder gesund! ${ailments[a].healed}`,
    gift: (cat, n, f, r) => `${cat} bringt dir ${n}× ${foodIn[f]}${r ? ` und 1× ${remedies[r]}` : ''} mit!`,
    purr: (cat, have, need) => `${cat} schnurrt ... Bindung: ${have}/${need}`,
    bikeLocked: 'Das Fahrrad gibt es ab Level 10.',
    bike: 'Das Fahrrad ist schnell, aber laut: Steig bei Katzen lieber ab!',
    callLocked: 'Rufen kannst du ab Level 3.',
    callNone: 'Keine Katze in Hörweite.',
    welcome: (z) => `Willkommen ${inZone[z]}!`,
    dusk: 'Es wird Abend. Die Katzen ziehen sich langsam zurück.',
    night: 'Es ist dunkel! Zeit, nach Hause zu gehen und zu schlafen.',
    exhausted: 'Du warst todmüde ... Du bist nach Hause gegangen und eingeschlafen.',
  },

  endDay: { ask: 'Nach Hause gehen und den Tag beenden?', yes: 'Schlafen' },

  friend: {
    isNew: 'Neuer Freund!',
    raised: 'Eure Bindung wächst!',
    old: 'Ein alter Freund!',
    joined: 'Hat sich an dein Bein geschmiegt und ist jetzt in deinem Album!',
    bond: (n, perk) => `Bindung ${n}/5: ${perk}`,
  },

  vet: {
    title: 'Tierarzt',
    given: (n) => `Das hier hilft kranken Katzen. Komm jeden Tag vorbei, dann bekommst du je ${n} Stück!`,
    taken: 'Für heute hast du deine Medizin schon. Komm morgen wieder!',
    limit: (n) => `Du kannst von jedem höchstens ${n} tragen.`,
    thanks: 'Vielen Dank',
  },

  levelUp: {
    title: (n) => `Level ${n}!`,
    more: 'Jeden Morgen kommt mehr Futter:',
    gift: 'Geschenk: +3 Trocken-, +1 Nassfutter',
    unlocked: 'Neuer Gegenstand!',
  },

  setDone: {
    title: 'Sammlung komplett!',
    cats: (set, n) => `${set} · ${n} Katzen`,
    reward: 'Dauerhafte Belohnung',
  },

  items: {
    title: (level) => `Level ${level}`,
    max: 'Höchstes Level!',
    ration: 'Futter pro Tag:',
  },

  summary: {
    title: (day) => `Tag ${day} ist vorbei`,
    fed: (fed, healed) => `Gefüttert: ${fed} · Geheilt: ${healed}`,
    seen: (n) => `Neu entdeckte Katzen: ${n}`,
    album: (friends, total, seen) => `Album: ${friends}/${total} Freunde · ${seen} gesehen`,
    xp: (xp, level, up) => `+${xp} XP · Level ${level}${up ? ' (aufgestiegen!)' : ''}`,
    newFriends: 'Neue Freunde von heute:',
    none: 'Heute kam kein neuer Freund dazu. Versuch es morgen wieder!',
    sleep: 'Bis morgen schlafen',
  },

  album: {
    title: 'Katzenalbum',
    count: (friends, total, seen) => `${friends}/${total} Freunde · ${seen} gesehen`,
    rewards: 'Belohnungen',
    rewardsTitle: 'Sammelbelohnungen',
    next: (r, friends) => `${upperFirst(rarityAdj[r])} Katzen kommen ab ${friends} Freunden`,
    allOpen: 'Jetzt können alle Katzen erscheinen!',
  },

  detail: {
    fav: (f) => `Lieblingsfutter: ${food[f]}`,
    personality: (s) => `Charakter: ${s}`,
    where: (where) => `Wo: ${where.map((z) => zones[z]).join(', ')}`,
    when: (s) => `Wann: ${s}`,
    bond: (n, max) => `Bindung: ${n}/${max}`,
    pets: (have, need) => ` (gekrault ${have}/${need})`,
    fed: (n) => `Gefüttert: ${n}×`,
    trust: (n) => `Vertrauen: ${n}/100`,
    favTip: 'Mit dem Lieblingsfutter wächst das Vertrauen schneller.',
    locked: (friends) => `Erscheint ab ${friends} Freunden.`,
    unseen: 'Noch nicht gesehen.',
    hint: (z) => `Tipp: Such mal ${inZone[z]}.`,
    healed: (n) => `Geheilt: ${n}×`,
  },

  zones,
  rarity,
  food,
  foodShort: { kuru: 'trocken', yas: 'nass', tavuk: 'Huhn', ton: 'Thunfisch' },
  remedies,
  ailments,
  personality: { cesur: 'Mutig', utangac: 'Schüchtern', tembel: 'Faul', oyuncu: 'Verspielt', merakli: 'Neugierig', obur: 'Verfressen' },
  time: { any: 'Den ganzen Tag', morning: 'Morgens', day: 'Mittags', evening: 'Abends' },

  bondPerks: {
    1: 'Spaziert durch deinen Garten.',
    2: 'Schenkt dir Futter, wenn du sie kraulst.',
    3: 'Trägt eine rote Schleife, bringt größere Geschenke.',
    4: 'Wird nicht mehr krank, bringt auch Medizin.',
    5: 'Trägt eine goldene Schleife, bringt die größten Geschenke.',
  },

  unlocks: {
    canta: { name: 'Große Tasche', desc: 'Du kannst 6 Näpfe gleichzeitig aufstellen.', short: '6 Näpfe gleichzeitig' },
    pispis: { name: 'Miez, miez!', desc: 'Ruf sie: Katzen in der Nähe werden neugierig und kommen näher.', short: 'Ruft Katzen herbei' },
    patik: { name: 'Weiche Pantoffeln', desc: 'Normales Gehen erschreckt keine Katzen mehr.', short: 'Gehen erschreckt nicht mehr' },
    kediotu: { name: 'Katzenminze', desc: 'Katzen bemerken Futter von Weitem und vertrauen dir schneller.', short: 'Futter fällt von Weitem auf' },
    bisiklet: { name: 'Fahrrad', desc: 'Doppelt so schnell durch die Stadt. Bei Katzen bitte absteigen!', short: 'Doppelt so schnell' },
    ilac: { name: 'Erste-Hilfe-Tasche', desc: 'Der Tierarzt gibt dir je 3 Stück, 8 passen in die Tasche.', short: 'Mehr Medizin' },
    pusula: { name: 'Katzenkompass', desc: 'Sagt dir jeden Morgen, wo seltene Katzen sind.', short: 'Findet seltene Katzen' },
    kedievi: { name: 'Katzenhäuschen', desc: 'Bis zu 8 Freunde spazieren durch deinen Garten.', short: '8 Freunde im Garten' },
    duduk: { name: 'Katzenpfeife', desc: 'Dein Ruf reicht weiter und ist doppelt so schnell bereit.', short: 'Stärkerer Ruf' },
    ciftkap: { name: 'Füllhorn-Napf', desc: 'Jeder Napf reicht für zwei Mahlzeiten.', short: 'Zwei Mahlzeiten pro Napf' },
    gezgin: { name: 'Mobiler Tierarzt', desc: 'Deine Medizin kommt jeden Morgen zu dir nach Hause.', short: 'Medizin frei Haus' },
    motor: { name: 'Flüsterreifen', desc: 'Das Fahrrad erschreckt keine Katzen mehr.', short: 'Fahrrad erschreckt nicht mehr' },
    fisilti: { name: 'Katzenflüsterer', desc: 'Jede Katze begrüßt dich mit mindestens 25 Vertrauen.', short: 'Katzen vertrauen dir sofort' },
  },

  sets: {
    yaygin: { name: 'Freund der Straße', who: 'Gewöhnliche Stadtkatzen', reward: 'Straßenschmaus', effect: 'Jeden Morgen +2 Huhn und +1 Thunfisch.' },
    azgorulen: { name: 'Neugierige Entdecker', who: 'Ungewöhnliche Stadtkatzen', reward: 'Große Speisekammer', effect: 'Übriges Futter bleibt für den nächsten Tag.' },
    nadir: { name: 'Raritätenjäger', who: 'Seltene Stadtkatzen', reward: 'Beobachtungsheft', effect: 'Du bekommst 25 % mehr XP.' },
    efsane: { name: 'Freund der Legenden', who: 'Sehr seltene & legendäre', reward: 'Katzengedächtnis', effect: 'Vertrauen bleibt über Nacht erhalten.' },
    turk: { name: 'Rose des Viertels', who: 'Türkisches Viertel', reward: 'Nazar-Amulett', effect: 'Erschreckte Katzen verlieren kein Vertrauen.' },
    cin: { name: 'Laternenumzug', who: 'Chinesisches Viertel', reward: 'Glückslaterne', effect: 'Seltene Katzen erscheinen öfter.' },
    rus: { name: 'Freund der Blockhäuser', who: 'Russisches Viertel', reward: 'Warmer Samowar', effect: 'Die Tage dauern 20 % länger.' },
    tum: { name: 'Mirnavia', who: 'Alle Katzen im Album', reward: 'Goldene Pfote', effect: 'Vertrauen wächst 50 % schneller.' },
  },

  cats: {
    tekir: { name: 'Tigerkatze', desc: 'Die klassische gestreifte Straßenkatze. An jeder Ecke eine, neugierig und mutig.' },
    sarman: { name: 'Rotschopf', desc: 'Orange gestreift und verfressen. Hört einen Futternapf noch drei Straßen weiter.' },
    komur: { name: 'Kohle', desc: 'Schwarz wie die Nacht. Vergiss den Aberglauben, das Herz ist aus Gold.' },
    pamuk: { name: 'Flöckchen', desc: 'Schneeweiß und blitzsauber. Schläft am liebsten auf sonnigen Fensterbänken.' },
    duman: { name: 'Nebel', desc: 'Ein grauer Schatten auf leisen Pfoten. Eben noch da, schon wieder weg.' },
    smokin: { name: 'Smoking', desc: 'Ein Gentleman im weißen Hemd, stets bereit für den großen Abend.' },
    ucrenkli: { name: 'Glückskatze', desc: 'Orange, schwarz und weiß ... Soll jedem Haus Glück bringen, das sie betritt.' },
    kaplumbaga: { name: 'Schildpatt', desc: 'Schwarz und orange bunt gemischt. Etwas mürrisch, aber sehr treu.' },
    gumustekir: { name: 'Silbertiger', desc: 'Silbernes Fell, das in der Sonne glitzert. Jagt am liebsten Schmetterlinge.' },
    krem: { name: 'Creme', desc: 'Eine kuschelweiche Schlafmütze in der Farbe von Milchkaffee.' },
    saribeyaz: { name: 'Söckchen', desc: 'Als trüge sie weiße Socken. Stammgast auf den Fischerbooten.' },
    gribeyaz: { name: 'Grauchen', desc: 'Der grau-weiße Liebling der Marktleute. Döst gern unter den Ständen.' },
    alaca: { name: 'Klecks', desc: 'Gefleckt wie eine Kuh! Jeder Fleck sieht aus wie eine kleine Landkarte.' },
    pastel: { name: 'Pastell', desc: 'Eine Glückskatze in sanften Tönen: Creme, Blaugrau und Weiß.' },
    siyam: { name: 'Siamkatze', desc: 'Berühmt für blaue Augen und viel Geplauder. Unterhält sich gern mit dir.' },
    british: { name: 'Britisch Kurzhaar', desc: 'Eine würdevolle Britin mit Pausbacken. Verpasst niemals die Teestunde.' },
    scottish: { name: 'Scottish Fold', desc: 'Mit ihren gefalteten Ohren sieht sie aus wie eine kleine Eule.' },
    iran: { name: 'Perserkatze', desc: 'Langes, seidiges Fell, platte Nase und königliches Benehmen.' },
    rusmavisi: { name: 'Russisch Blau', desc: 'Scheuer Adel mit silberblauem Fell und smaragdgrünen Augen.' },
    habes: { name: 'Abessinier', desc: 'Wie einer altägyptischen Statue entsprungen. Die Energie geht nie aus.' },
    amerikan: { name: 'Amerikanisch Kurzhaar', desc: 'Eine freundliche Jägerin mit silbernen Wirbeln im Fell.' },
    exotic: { name: 'Exotic Shorthair', desc: 'Die kurzhaarige Cousine der Perserkatze, weich wie ein Plüschtier.' },
    burma: { name: 'Burma', desc: 'Braunes Fell wie Satin und goldene Augen. Liebt Menschen über alles.' },
    bombay: { name: 'Bombay', desc: 'Ein Panther im Kleinformat. Die Kupferaugen leuchten im Abenddunkel.' },
    chartreux: { name: 'Kartäuser', desc: 'Die stille, immer lächelnde Katze der französischen Klöster.' },
    snowshoe: { name: 'Snowshoe', desc: 'Schneeweiße Pfoten, als trüge sie Schneeschuhe.' },
    tonkinese: { name: 'Tonkanese', desc: 'Eine süße Mischung aus Siam und Burma mit meerblauen Augen.' },
    oriental: { name: 'Orientalisch Kurzhaar', desc: 'Riesige Ohren, ein schlanker Körper und endlose Neugier.' },
    mainecoon: { name: 'Maine Coon', desc: 'Eine sanfte Riesin. Mit Pinselohren und Löwenmähne die Königin des Parks.' },
    norvec: { name: 'Norwegische Waldkatze', desc: 'An Schneestürme gewöhnt und eine Meisterin im Klettern.' },
    ragdoll: { name: 'Ragdoll', desc: 'Wird auf dem Arm sofort schlaff wie eine Stoffpuppe.' },
    bengal: { name: 'Bengal', desc: 'Eine kleine Wilde mit Leopardenmuster. Spielt für ihr Leben gern mit Wasser.' },
    birman: { name: 'Heilige Birma', desc: 'Die heilige Katze Birmas. Ihre weißen Handschuhe sind legendär.' },
    devonrex: { name: 'Devon Rex', desc: 'Riesige Elfenohren und lauter Löckchen.' },
    manx: { name: 'Manx', desc: 'Die Inselkatze ohne Schwanz. Hoppelt wie ein Hase.' },
    bobtail: { name: 'Japanese Bobtail', desc: 'Eine Mi-ke-Katze mit Pomponschwanz, die Glück bringt.' },
    mau: { name: 'Ägyptische Mau', desc: 'Die schnellste Hauskatze! Natürliche Tupfen auf silbernem Fell.' },
    himalaya: { name: 'Himalaya', desc: 'Das Fell der Perserkatze, die Farben der Siamkatze.' },
    sibirya: { name: 'Sibirische Katze', desc: 'Trotzt mit dreifachem Fell den härtesten Wintern.' },
    somali: { name: 'Somali', desc: 'Ein Abessinier mit Fuchsschwanz. Das rote Fell lodert wie eine Flamme.' },
    sfenks: { name: 'Sphynx', desc: 'Haarlos, aber kuschelig warm! Lässt keinen Sonnenplatz aus.' },
    savannah: { name: 'Savannah', desc: 'Enkelin des afrikanischen Servals; ein kleiner Gepard auf langen Beinen.' },
    munchkin: { name: 'Munchkin', desc: 'Trippelt auf winzigen Beinchen umher. Unverschämt niedlich.' },
    selkirk: { name: 'Selkirk Rex', desc: 'Lockig wie ein Lamm, rund wie ein Teddybär.' },
    toyger: { name: 'Toyger', desc: 'Ein Spielzeugtiger! Die kräftigen Streifen grüßen aus dem Dschungel.' },
    laperm: { name: 'LaPerm', desc: 'Welliges Fell wie frisch vom Friseur. Eine richtige Schmusekatze.' },
    van: { name: 'Türkisch Van', desc: 'Ein Auge blau, eins bernsteinfarben: die schwimmende Legende vom Vansee.' },
    ankara: { name: 'Türkisch Angora', desc: 'Elegant, seidig und edel. Die weiße Perle Anatoliens.' },
    lykoi: { name: 'Lykoi', desc: 'Die Werwolfkatze! Taucht abends mit Maske und meliertem Fell auf.' },
    khaomanee: { name: 'Khao Manee', desc: 'Das "Weiße Juwel". Ein Glücksbringer aus Palästen mit Augen wie Diamanten.' },
    anadolu: { name: 'Anatolische Katze', desc: 'Seit Jahrtausenden Anatoliens Straßenkatze. Robust, klug und überall zu Hause.' },
    ege: { name: 'Ägäische Katze', desc: 'Die fröhliche Katze der Fischerdörfer. Begrüßt jedes Boot, das anlegt.' },
    simit: { name: 'Simit', desc: 'Farbe wie ein Sesamkringel. Beim Simit-Verkäufer Stammkundin Nummer eins.' },
    lokum: { name: 'Lokum', desc: 'Rosa-cremiges Fell wie ein Stück Rosen-Lokum. Kann keinem weichen Kissen widerstehen.' },
    kahve: { name: 'Kahve', desc: 'Dunkel wie türkischer Mokka, mit Wirbeln so rätselhaft wie Kaffeesatz.' },
    nazar: { name: 'Nazar', desc: 'Blaue Augen, die wie ein Nazar-Amulett leuchten. Soll Unglück vertreiben.' },
    cay: { name: 'Chai', desc: 'Farbe wie starker Tee im Tulpenglas. Stammgast im Teegarten.' },
    vankedisi: { name: 'Van-Katze', desc: 'Eine schneeweiße Katze aus Van. Ein Auge ist seeblau, das andere bernsteinfarben.' },
    kilim: { name: 'Kelim', desc: 'Gemustert wie ein handgewebter Kelim. Der Liebling des Teppichhändlers.' },
    saray: { name: 'Palastkatze', desc: 'Eine Legende mit goldenen Ohren aus den Palastgärten. Zeigt sich nur Geduldigen.' },
    bao: { name: 'Bao', desc: 'Weich und rund wie ein Dampfbrötchen. Stibitzt gern Teigtaschen vom Stand.' },
    fener: { name: 'Laterne', desc: 'Spielt im Schein der roten Laternen am liebsten mit dem eigenen Schatten.' },
    bambu: { name: 'Bambus', desc: 'Meisterhaft im Versteckspiel. Die silbrigen Tupfen verschwinden im Bambusschatten.' },
    panda: { name: 'Panda', desc: 'Heißt so wegen der dunklen Flecken um die Augen. Mag Futter lieber als Bambus.' },
    oolong: { name: 'Oolong', desc: 'Die Katze des Teeladens. Riecht losen Tee schon vom Ende der Straße.' },
    tangyuan: { name: 'Tangyuan', desc: 'Rund und weiß wie ein süßes Reisbällchen. Kugelt auf kurzen Beinchen umher.' },
    ejder: { name: 'Dragon Li', desc: 'Chinas uralte Li-Hua-Katze. Goldbraun gestreift und stattlich wie ein kleiner Drache.' },
    yesim: { name: 'Jade', desc: 'Stille Wächterin der Gärten mit Silberfell und Augen, die wie Jade leuchten.' },
    linqing: { name: 'Linqing-Löwenkatze', desc: 'Weiß, mit Löwenmähne und zwei Augenfarben, aus Linqing am Kanal.' },
    sans: { name: 'Winkekatze', desc: 'Goldenes Fell mit roten Flecken. Wer sie sieht, dem winkt ein reicher Tag.' },
    matruska: { name: 'Matroschka', desc: 'Die bunten Flecken erinnern an bemalte Matroschka-Puppen.' },
    boris: { name: 'Boris', desc: 'Riesig, mit dickem Fell und viel Würde. Weicht dem Samowar am Fenster nicht von der Seite.' },
    semaver: { name: 'Samowar', desc: 'Immer da, wenn Tee aufgebrüht wird. Vielleicht fällt ja etwas herunter.' },
    rusbeyazi: { name: 'Russisch Weiß', desc: 'Verwandt mit Russisch Blau: weiß wie Schnee, mit smaragdgrünen Augen.' },
    toybob: { name: 'Toybob', desc: 'Passt in eine Hand und hat einen Pomponschwanz. Klein wie Spielzeug, aber mit großem Herz.' },
    pirojki: { name: 'Piroschki', desc: 'Farbe wie Gebäck frisch aus dem Ofen. Hält vor der Bäckerei Wache.' },
    kuril: { name: 'Kurilen-Bobtail', desc: 'Die Fischerkatze der Kurilen. Eine meisterhafte Jägerin mit Pomponschwanz.' },
    neva: { name: 'Neva Masquerade', desc: 'Maskierte Langhaarkatze vom Ufer der Newa. Die blauen Augen funkeln wie Eis.' },
    donskoy: { name: 'Don Sphynx', desc: 'Haarlose Katze vom Don. Voller Falten und Meisterin der warmen Umarmung.' },
    beyazgece: { name: 'Weiße Nacht', desc: 'Erscheint in den weißen Nächten des Nordens. Das Silberfell schimmert im Abendlicht.' },
  },
};
