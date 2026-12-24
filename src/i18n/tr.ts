import type { Rarity, Zone } from '../data/cats';
import type { FoodId } from '../data/foods';
import type { AilmentId, RemedyId } from '../data/health';

// Türkçe metinler. Diğer diller bu nesnenin biçimini izler (Texts): eksik kalan metin derlemede hata verir.
// Ek alan sözcükler (mamaya, Mahallesi'ne...) cümleyle birlikte burada kurulur, oyun kodunda değil.

const zones = {
  yard: 'Bahçeler',
  park: 'Park',
  street: 'Sokaklar',
  market: 'Pazar Meydanı',
  alley: 'Ara Sokaklar',
  harbor: 'Liman',
  turk: 'Türk Mahallesi',
  cin: 'Çin Mahallesi',
  rus: 'Rus Mahallesi',
};

const rarity = { 1: 'Yaygın', 2: 'Az Görülen', 3: 'Nadir', 4: 'Çok Nadir', 5: 'Efsanevi' };

const food = { kuru: 'Kuru Mama', yas: 'Yaş Mama', tavuk: 'Haşlanmış Tavuk', ton: 'Ton Balığı' };
/** Yönelme hâli: "... bayılır" */
const foodTo = { kuru: 'kuru mamaya', yas: 'yaş mamaya', tavuk: 'haşlanmış tavuğa', ton: 'ton balığına' };

const remedies = { surup: 'Kedi Şurubu', damla: 'Pire Damlası', bandaj: 'Bandaj' };

const ailments = {
  nezle: { name: 'Nezle', symptom: 'Hapşırıyor, burnu akıyor.', healed: 'Nezlesi geçti.' },
  pire: { name: 'Pire', symptom: 'Durmadan kaşınıyor.', healed: 'Pirelerinden kurtuldu.' },
  pati: { name: 'Yaralı Pati', symptom: 'Topallıyor, patisi acıyor.', healed: 'Patisi sarıldı.' },
};

export const tr = {
  title: 'Mırnavya',
  tagline: 'Sokak kedilerini besle, dost edin',
  language: 'Dil',
  cancel: 'Vazgeç',
  great: 'Harika!',

  menu: {
    resume: (day: number) => `Devam Et (Gün ${day})`,
    start: 'Oyuna Başla',
    newGame: 'Yeni Oyun',
    resetAsk: 'Tüm ilerleme silinecek.\nEmin misin?',
    reset: 'Sil',
  },

  hud: {
    day: (n: number) => `Gün ${n}`,
    level: (n: number) => `Sv ${n}`,
    seconds: (n: number) => `${n} sn`,
    door: 'Eve Gir',
    heal: 'Tedavi Et',
    pet: 'Sev',
    vet: 'Veteriner',
    call: 'Pışpış',
    crouch: 'Çömel',
    stand: 'Kalk',
    bike: 'Bisiklet',
    dismount: 'İn',
    crouching: 'Çömeldin — kediler daha rahat',
    sneaking: 'Sessiz adımlar...',
    keys: 'WASD: yürü · Shift: sessiz · Boşluk: mama · Q: mama türü · C: çömel · F: tedavi · V: sev · P: pışpış · B: bisiklet · E: albüm · Enter: kapı',
  },

  /** Sahnede uçuşan sesler */
  shout: { call: 'Pışpış!', sneeze: 'Hapşu!' },

  toast: {
    intro1: 'Günaydın! Sokak kedileri seni bekliyor.',
    intro2: 'Bir kedinin yakınına mama koy, sonra biraz uzaklaş.',
    intro3: 'Yavaş yürü! Hızlı gidersen kediler ürker.',
    morning: (day: number, foods: string) => `Gün ${day} — Kiler: ${foods}`,
    compass: (where: Zone[], best: Rarity) => `Kedi Pusulası: ${where.map((z) => zones[z]).join(', ')} civarında ${rarity[best].toLowerCase()} kedi var!`,
    compassNone: 'Kedi Pusulası: Bugün nadir kedi görünmüyor.',
    sick1: 'Bazı kediler hasta! Başlarındaki işaretten anlayabilirsin.',
    sick2: 'Komşudaki Veteriner (çatısı yeşil artılı ev) sana ilaç verir.',
    petIntro: 'Bahçende başında kalp olan dostlarını sev: bağınız güçlenir!',
    sickFriend: (cat: string) => `Bahçendeki ${cat} hasta görünüyor...`,
    noFood: 'Mama kalmadı. Yarın kiler yeniden dolacak.',
    maxBowls: (n: number) => `Aynı anda en fazla ${n} mama kabı koyabilirsin.`,
    firstBowl: 'Şimdi birkaç adım geri çekil ve bekle...',
    crouch: 'Çömelince kediler sana daha rahat yaklaşır.',
    seen: (cat: string) => `Yeni bir kedi gördün: ${cat}!`,
    loves: (cat: string, f: FoodId) => `${cat} ${foodTo[f]} bayılır!`,
    firstMeal: 'Güveni arttı! Kalp dolunca kedi sana gelecek.',
    sickCap: (cat: string, a: AilmentId) => `${cat} hasta (${ailments[a].name.toLowerCase()}). İyileşmeden sana tam güvenmeyecek.`,
    needRemedy: (cat: string, a: AilmentId, r: RemedyId) => `${cat}: ${ailments[a].symptom} ${remedies[r]} lazım — Veteriner'den alabilirsin.`,
    healed: (cat: string, a: AilmentId) => `${cat} iyileşti! ${ailments[a].healed}`,
    gift: (cat: string, n: number, f: FoodId, r: RemedyId | null) =>
      `${cat} sana ${n} ${food[f].toLowerCase()}${r ? ` ve 1 ${remedies[r].toLowerCase()}` : ''} getirdi!`,
    purr: (cat: string, have: number, need: number) => `${cat} mırıldanıyor... Bağ: ${have}/${need}`,
    bikeLocked: 'Bisiklet 10. seviyede açılır.',
    bike: 'Bisikletle hızlısın ama gürültülüsün: kedilerin yanında in!',
    callLocked: 'Pışpış 3. seviyede açılır.',
    callNone: 'Yakında seni duyan kedi yok.',
    welcome: (z: Zone) => `${zones[z]}'ne hoş geldin!`,
    dusk: 'Akşam oluyor. Kediler yavaş yavaş yuvalarına çekiliyor.',
    night: 'Hava karardı! Eve dönüp uyuma vakti.',
    exhausted: 'Çok yoruldun... Eve dönüp uyudun.',
  },

  endDay: { ask: 'Günü bitirip eve dönmek ister misin?', yes: 'Uyu' },

  friend: {
    isNew: 'Yeni Dost!',
    raised: 'Bağınız güçlendi!',
    old: 'Eski dostun!',
    joined: 'Bacağına sürtündü ve albümüne katıldı!',
    bond: (n: number, perk: string) => `Bağ ${n}/5: ${perk}`,
  },

  vet: {
    title: 'Veteriner',
    given: (n: number) => `Hasta bir kedi görürsen bunlar işine yarar. Her gün uğra, ${n}'${n === 2 ? 'şer' : 'er'} tane veririm!`,
    taken: 'Bugünkü ilaçlarını aldın. Yarın yine uğra!',
    limit: (n: number) => `Çantada her ilaçtan en fazla ${n} tane taşıyabilirsin.`,
    thanks: 'Teşekkürler',
  },

  levelUp: {
    title: (n: number) => `Seviye ${n}!`,
    more: 'Her sabah daha çok mama gelecek:',
    gift: 'Seviye hediyesi: +3 kuru, +1 yaş mama',
    unlocked: 'Yeni eşya açıldı!',
  },

  setDone: {
    title: 'Koleksiyon tamam!',
    cats: (set: string, n: number) => `${set} · ${n} kedi`,
    reward: 'Kalıcı ödül',
  },

  items: {
    title: (level: number) => `Seviye ${level}`,
    max: 'En yüksek seviye!',
    ration: 'Günlük mama:',
  },

  summary: {
    title: (day: number) => `${day}. gün bitti`,
    fed: (fed: number, healed: number) => `Beslenen kedi: ${fed} · İyileştirilen: ${healed}`,
    seen: (n: number) => `Yeni görülen tür: ${n}`,
    album: (friends: number, total: number, seen: number) => `Albüm: ${friends}/${total} dost · ${seen} görüldü`,
    xp: (xp: number, level: number, up: boolean) => `+${xp} XP · Seviye ${level}${up ? ' (yükseldi!)' : ''}`,
    newFriends: 'Bugünün yeni dostları:',
    none: 'Bugün yeni dost edinemedin. Yarın tekrar dene!',
    sleep: 'Uyu ve yarına geç',
  },

  album: {
    title: 'Kedi Albümü',
    count: (friends: number, total: number, seen: number) => `${friends}/${total} dost · ${seen} görüldü`,
    rewards: 'Ödüller',
    rewardsTitle: 'Koleksiyon Ödülleri',
    next: (r: Rarity, friends: number) => `${rarity[r]} kediler ${friends} dostta görünmeye başlar`,
    allOpen: 'Tüm nadirlikler açıldı!',
  },

  detail: {
    fav: (f: FoodId) => `Sevdiği mama: ${food[f]}`,
    personality: (s: string) => `Karakter: ${s}`,
    where: (where: Zone[]) => `Nerede: ${where.map((z) => zones[z]).join(', ')}`,
    when: (s: string) => `Ne zaman: ${s}`,
    bond: (n: number, max: number) => `Bağ: ${n}/${max}`,
    pets: (have: number, need: number) => ` (sevme ${have}/${need})`,
    fed: (n: number) => `Beslendi: ${n} kez`,
    trust: (n: number) => `Güven: ${n}/100`,
    favTip: 'Sevdiği mamayı bulursan daha çabuk güvenir.',
    locked: (friends: number) => `${friends} dosta ulaşınca görünmeye başlar.`,
    unseen: 'Henüz görülmedi.',
    hint: (z: Zone) => `İpucu: ${zones[z]} civarına bak.`,
    healed: (n: number) => `İyileştirildi: ${n} kez`,
  },

  zones,
  rarity,
  food,
  /** Sayıdan sonra gelen kısa ad: "10 kuru · 4 yaş" */
  foodShort: { kuru: 'kuru', yas: 'yaş', tavuk: 'tavuk', ton: 'ton' },
  remedies,
  ailments,
  personality: { cesur: 'Cesur', utangac: 'Utangaç', tembel: 'Tembel', oyuncu: 'Oyuncu', merakli: 'Meraklı', obur: 'Obur' },
  time: { any: 'Gün boyu', morning: 'Sabahları', day: 'Öğlen', evening: 'Akşamları' },

  /** Bağ kademesinin açtığı şey */
  bondPerks: {
    1: 'Bahçende dolaşır.',
    2: 'Sevince sana mama hediye eder.',
    3: 'Kırmızı kurdele takar, hediyesi büyür.',
    4: 'Artık hastalanmaz, ilaç da getirir.',
    5: 'Altın kurdele takar, en büyük hediyeyi verir.',
  },

  /** short: eşya listesinde tek satırlık özet */
  unlocks: {
    canta: { name: 'Büyük Çanta', desc: 'Aynı anda 6 mama kabı koyabilirsin.', short: 'Aynı anda 6 mama kabı' },
    pispis: { name: 'Pışpış', desc: 'Seslen: yakındaki kediler merakla sana yaklaşır.', short: 'Kedileri yanına çağır' },
    patik: { name: 'Yumuşak Patik', desc: 'Normal yürürken bile kedileri ürkütmezsin.', short: 'Yürürken kedileri ürkütmez' },
    kediotu: { name: 'Kedi Otu', desc: 'Kedi mamayı uzaktan fark eder, güveni daha hızlı artar.', short: 'Mama uzaktan fark edilir' },
    bisiklet: { name: 'Bisiklet', desc: 'Kasabada iki kat hızlı gez. Kedilerin yanında inmeyi unutma!', short: 'İki kat hızlı gezinti' },
    ilac: { name: 'İlk Yardım Çantası', desc: 'Veteriner 3 ilaç verir, çantaya 8 tane sığar.', short: 'Daha çok ilaç' },
    pusula: { name: 'Kedi Pusulası', desc: 'Her sabah nadir kedilerin hangi mahallede olduğunu söyler.', short: 'Nadir kedilerin yerini söyler' },
    kedievi: { name: 'Kedi Evi', desc: 'Bahçende 8 dost kedi birden dolaşabilir.', short: 'Bahçede 8 dost kedi' },
    duduk: { name: 'Kedi Düdüğü', desc: 'Pışpış daha uzaktan duyulur ve iki kat sık kullanılır.', short: 'Pışpış daha güçlü' },
    ciftkap: { name: 'Bereket Kabı', desc: 'Koyduğun her mama kabı iki öğün çıkarır.', short: 'Her kap iki öğün' },
    gezgin: { name: 'Gezici Veteriner', desc: 'İlaçların her sabah kapına gelir.', short: 'İlaçlar kapına gelir' },
    motor: { name: 'Sessiz Teker', desc: 'Bisiklet artık kedileri ürkütmez.', short: 'Bisiklet ürkütmez' },
    fisilti: { name: 'Kedi Fısıldayanı', desc: 'Bütün kediler seni en az 25 güvenle karşılar.', short: 'Kediler güvenle başlar' },
  },

  /** who: hangi kediler · effect: ödülün kalıcı etkisi */
  sets: {
    yaygin: { name: 'Sokağın Dostu', who: 'Kasabanın yaygın kedileri', reward: 'Sokak Sofrası', effect: 'Her sabah +2 tavuk ve +1 ton balığı gelir.' },
    azgorulen: { name: 'Meraklı Kaşif', who: 'Kasabanın az görülen kedileri', reward: 'Büyük Kiler', effect: 'Artan mama ertesi güne birikir.' },
    nadir: { name: 'Nadir Avcısı', who: 'Kasabanın nadir kedileri', reward: 'Gözlem Defteri', effect: 'Kazandığın XP %25 artar.' },
    efsane: { name: 'Efsanelerin Dostu', who: 'Çok nadir ve efsanevi kediler', reward: 'Kedi Hafızası', effect: 'Kediler güveni ertesi gün unutmaz.' },
    turk: { name: 'Mahallenin Gülü', who: 'Türk Mahallesi', reward: 'Nazar Boncuğu', effect: 'Ürküp kaçan kedi güven kaybetmez.' },
    cin: { name: 'Fener Alayı', who: 'Çin Mahallesi', reward: 'Uğur Feneri', effect: 'Nadir kediler daha sık görünür.' },
    rus: { name: 'Kütük Evlerin Dostu', who: 'Rus Mahallesi', reward: 'Sıcak Semaver', effect: 'Günler %20 daha uzun sürer.' },
    tum: { name: 'Mırnavya', who: 'Albümdeki bütün kediler', reward: 'Altın Pati', effect: 'Kedilerin güveni %50 daha hızlı artar.' },
  },

  cats: {
    tekir: { name: 'Tekir', desc: 'Sokakların klasik çizgilisi. Her köşede bir tekir vardır; meraklı ve cesurdur.' },
    sarman: { name: 'Sarman', desc: 'Turuncu çizgili obur. Mama kabının sesini üç sokak öteden duyar.' },
    komur: { name: 'Kömür', desc: 'Gece kadar kara. Batıl inançlara aldırma, kalbi altın gibidir.' },
    pamuk: { name: 'Pamuk', desc: 'Bembeyaz ve tertemiz. Güneşli pervazlarda uyumayı çok sever.' },
    duman: { name: 'Duman', desc: 'Sessiz adımlarla dolaşan gri bir gölge. Bir an oradadır, bir an yok.' },
    smokin: { name: 'Smokin', desc: 'Her daim davete hazır, beyaz gömlekli bir beyefendi.' },
    ucrenkli: { name: 'Üç Renkli', desc: 'Turuncu, siyah ve beyaz... Girdiği eve şans getirdiğine inanılır.' },
    kaplumbaga: { name: 'Kaplumbağa', desc: 'Siyah-turuncu karışık tüyleri var. Biraz huysuz ama çok sadık.' },
    gumustekir: { name: 'Gümüş Tekir', desc: 'Gümüş tüyleri güneşte parıldar. Kelebek kovalamaya bayılır.' },
    krem: { name: 'Krem', desc: 'Sütlü kahve renginde, yumuşacık bir uyku tulumu.' },
    saribeyaz: { name: 'Sarı Beyaz', desc: 'Bacaklarına beyaz çorap giymiş gibi. Balıkçı teknelerinin müdavimi.' },
    gribeyaz: { name: 'Gri Beyaz', desc: 'Pazar esnafının sevgilisi. Tezgâhların altında şekerleme yapar.' },
    alaca: { name: 'Alaca', desc: 'İnek desenli! Her lekesi küçük bir harita gibi.' },
    pastel: { name: 'Pastel', desc: 'Üç renklinin yumuşak tonlusu: krem, mavi-gri ve beyaz.' },
    siyam: { name: 'Siyam', desc: 'Mavi gözleri ve konuşkan doğasıyla ünlü. Seninle sohbet etmeye bayılır.' },
    british: { name: 'British Shorthair', desc: 'Tombul yanaklı, ağırbaşlı bir İngiliz. Çay saatini asla kaçırmaz.' },
    scottish: { name: 'Scottish Fold', desc: 'Katlanmış kulaklarıyla küçük bir baykuşa benzer.' },
    iran: { name: 'İran Kedisi', desc: 'Uzun ipeksi tüyler, basık burun ve kraliyet tavırları.' },
    rusmavisi: { name: 'Rus Mavisi', desc: 'Gümüşi mavi tüyleri ve zümrüt gözleriyle çekingen bir asil.' },
    habes: { name: 'Habeş', desc: 'Antik Mısır heykellerinden fırlamış gibi. Enerjisi hiç bitmez.' },
    amerikan: { name: 'Amerikan Kısa Tüylü', desc: 'Gümüş girdap desenli, dost canlısı bir avcı.' },
    exotic: { name: 'Exotic Shorthair', desc: 'İran kedisinin kısa tüylü, peluş oyuncak gibi kuzeni.' },
    burma: { name: 'Burma', desc: 'Saten gibi kahverengi tüyler, altın gözler. İnsanlara bayılır.' },
    bombay: { name: 'Bombay', desc: 'Minyatür bir panter. Bakır gözleri akşam karanlığında parlar.' },
    chartreux: { name: 'Chartreux', desc: 'Fransız manastırlarının sessiz ve hep gülümseyen kedisi.' },
    snowshoe: { name: 'Snowshoe', desc: 'Kar ayakkabısı giymiş gibi bembeyaz patiler.' },
    tonkinese: { name: 'Tonkinese', desc: 'Siyam ile Burma\'nın tatlı karışımı; deniz mavisi gözler.' },
    oriental: { name: 'Oriental', desc: 'Kocaman kulaklar, ince bir beden ve bitmeyen bir merak.' },
    mainecoon: { name: 'Maine Coon', desc: 'Nazik dev. Püsküllü kulakları ve aslan yelesiyle parkın kralı.' },
    norvec: { name: 'Norveç Orman Kedisi', desc: 'Kar fırtınalarına alışkın, ağaç tırmanma ustası.' },
    ragdoll: { name: 'Ragdoll', desc: 'Kucağa alınınca bez bebek gibi gevşeyiverir.' },
    bengal: { name: 'Bengal', desc: 'Leopar desenli, suyla oynamaya bayılan küçük bir vahşi.' },
    birman: { name: 'Birman', desc: 'Kutsal Birmanya kedisi. Beyaz eldivenleri efsanedir.' },
    devonrex: { name: 'Devon Rex', desc: 'Peri gibi kocaman kulaklar ve kıvır kıvır tüyler.' },
    manx: { name: 'Manx', desc: 'Kuyruksuz ada kedisi. Tavşan gibi seke seke yürür.' },
    bobtail: { name: 'Japon Bobtail', desc: 'Ponpon kuyruklu, şans getiren bir mi-ke kedisi.' },
    mau: { name: 'Mısır Mau', desc: 'En hızlı evcil kedi! Gümüş zemin üstünde doğal benekler.' },
    himalaya: { name: 'Himalaya', desc: 'İran kedisinin tüyleri, Siyam\'ın renkleri.' },
    sibirya: { name: 'Sibirya', desc: 'Üç katlı tüyleriyle en sert kışlara meydan okur.' },
    somali: { name: 'Somali', desc: 'Tilki kuyruklu bir Habeş. Kızıl tüyleri alev gibi.' },
    sfenks: { name: 'Sfenks', desc: 'Tüysüz ama sıcacık! Güneşli köşeleri asla kaçırmaz.' },
    savannah: { name: 'Savannah', desc: 'Afrika servalinin torunu; uzun bacaklı minik bir çita.' },
    munchkin: { name: 'Munchkin', desc: 'Kısacık bacaklarıyla tıpış tıpış yürür. Sevimlilik sınırı aşar.' },
    selkirk: { name: 'Selkirk Rex', desc: 'Kuzu gibi kıvırcık, oyuncak ayı gibi tombul.' },
    toyger: { name: 'Toyger', desc: 'Oyuncak kaplan! Kalın çizgileri ormandan selam getirir.' },
    laperm: { name: 'LaPerm', desc: 'Perma yaptırmış gibi dalgalı tüyler. Tam bir sevgi pıtırcığı.' },
    van: { name: 'Van Kedisi', desc: 'Biri mavi biri kehribar gözleriyle Van Gölü\'nün yüzücü efsanesi.' },
    ankara: { name: 'Ankara Kedisi', desc: 'Zarif, ipeksi ve asil. Anadolu\'nun beyaz incisi.' },
    lykoi: { name: 'Lykoi', desc: 'Kurt adam kedisi! Alacalı tüyleri ve maskesiyle akşamları belirir.' },
    khaomanee: { name: 'Khao Manee', desc: '"Beyaz Mücevher." Elmas gözleriyle saraylardan gelme bir şans tılsımı.' },
    anadolu: { name: 'Anadolu Kedisi', desc: 'Anadolu\'nun binlerce yıllık sokak kedisi. Sağlam, akıllı ve her yere uyum sağlar.' },
    ege: { name: 'Ege Kedisi', desc: 'Balıkçı köylerinin neşeli kedisi. Kıyıya yanaşan her tekneyi karşılar.' },
    simit: { name: 'Simit', desc: 'Susamlı simit renginde. Simitçi tezgâhının bir numaralı müşterisi.' },
    lokum: { name: 'Lokum', desc: 'Pembe-krem tüyleriyle bir parça gül lokumu. Yumuşak bir minder görünce dayanamaz.' },
    kahve: { name: 'Kahve', desc: 'Türk kahvesi kadar koyu, fincan falı kadar gizemli girdapları var.' },
    nazar: { name: 'Nazar', desc: 'Mavi gözleri nazar boncuğu gibi parlar. Kötü şansı kovduğuna inanılır.' },
    cay: { name: 'Çay', desc: 'İnce belli bardaktaki demli çay renginde. Çay bahçesinin müdavimi.' },
    vankedisi: { name: 'Vankedisi', desc: 'Bembeyaz Van kedisi. Gözlerinden biri göl mavisi, diğeri kehribar.' },
    kilim: { name: 'Kilim', desc: 'Tüyleri el dokuması bir kilim gibi desen desen. Halıcının gözdesi.' },
    saray: { name: 'Saray Kedisi', desc: 'Saray bahçelerinden gelme altın kulaklı bir efsane. Yalnızca sabırlı olanlara görünür.' },
    bao: { name: 'Bao', desc: 'Buharda pişmiş çörek gibi yumuk yumuk. Tezgâhtan mantı aşırmakla ünlü.' },
    fener: { name: 'Fener', desc: 'Kırmızı fenerlerin ışığında gölgesiyle oyun oynamaya bayılır.' },
    bambu: { name: 'Bambu', desc: 'Bambu sazlıklarında saklambaç ustası. Gümüşi benekleri gölgeye karışır.' },
    panda: { name: 'Panda', desc: 'Göz çevresindeki kara lekeler yüzünden herkes ona Panda der. Bambu yemez, mamayı sever.' },
    oolong: { name: 'Oolong', desc: 'Çay dükkânının kedisi. Yaprak çayının kokusunu sokağın başından alır.' },
    tangyuan: { name: 'Tangyuan', desc: 'Pirinç topu tatlısı gibi yuvarlak ve bembeyaz. Kısa bacaklarıyla yuvarlanır gibi yürür.' },
    ejder: { name: 'Ejder Li', desc: 'Çin\'in kadim Li Hua kedisi. Altın-kahve çizgileriyle küçük bir ejder kadar heybetli.' },
    yesim: { name: 'Yeşim', desc: 'Gümüş tüyleri ve yeşim taşı gibi parlayan gözleriyle bahçelerin sessiz bekçisi.' },
    linqing: { name: 'Linqing Aslanı', desc: 'Kanal kenarındaki Linqing şehrinin aslan yeleli, farklı gözlü beyaz kedisi.' },
    sans: { name: 'Şans Kedisi', desc: 'Altın tüylü, kırmızı lekeli uğur kedisi. Gördüğün gün bolluk getirir derler.' },
    matruska: { name: 'Matruşka', desc: 'Rengârenk lekeleri matruşka bebeklerinin boyalarını andırır.' },
    boris: { name: 'Boris', desc: 'Kocaman, kalın tüylü ve ağırbaşlı. Pencere önündeki semaverin yanından ayrılmaz.' },
    semaver: { name: 'Semaver', desc: 'Semaver çayı demlenirken hep oradadır; birinin bir şey düşürmesini bekler.' },
    rusbeyazi: { name: 'Rus Beyazı', desc: 'Kar kadar beyaz tüyleri ve zümrüt gözleriyle Rus Mavisi\'nin akrabası.' },
    toybob: { name: 'Toybob', desc: 'Avuç içi kadar minik, ponpon kuyruklu. Oyuncak sanılır ama koca yüreklidir.' },
    pirojki: { name: 'Pirojki', desc: 'Fırından yeni çıkmış börek renginde. Fırıncının kapısında nöbet tutar.' },
    kuril: { name: 'Kuril Bobtail', desc: 'Kuril adalarının balıkçı kedisi. Ponpon kuyruğuyla usta bir avcı.' },
    neva: { name: 'Neva Maskeli', desc: 'Neva kıyısından gelen maskeli, uzun tüylü bir kedi. Mavi gözleri buz gibi parlar.' },
    donskoy: { name: 'Don Sfenksi', desc: 'Don nehri boylarından gelen tüysüz kedi. Kırış kırış derisiyle sıcacık bir sarılma ustası.' },
    beyazgece: { name: 'Beyaz Gece', desc: 'Kuzeyin beyaz gecelerinde belirir. Gümüş uçlu tüyleri akşam ışığında parlar.' },
  },
};

export type Texts = typeof tr;
export type CatKey = keyof typeof tr.cats;
