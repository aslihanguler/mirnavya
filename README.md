# Mırnavya 🐾

Piksel sanatlı, sakin (cozy) bir kedi toplama oyunu. Her sabah evinden çıkıp kasabanın sokak
kedilerini besliyorsun. Kediler mama yedikçe sana güvenir; güvenleri dolunca gelip bacağına
sürtünür ve **Kedi Albümü**'ne katılırlar. Toplanacak 80 farklı kedi türü var; 30'u Türk, Çin ve Rus mahallelerinde yaşıyor.

Oyun Türkçe, İngilizce ve Almanca oynanır. Yabancı dillerdeki adı **Mirnavia**.

Phaser 3 + TypeScript + Vite ile yazıldı. Tarayıcıda, masaüstünde ve (Capacitor ile) iOS/Android'de çalışır.
Tüm grafikler ve sesler kodla üretilir: projede hiç resim veya ses dosyası yok.

## Çalıştırma

```bash
npm install
npm run dev
```

Tarayıcıda `http://localhost:5173` adresini aç. Telefonda denemek için aynı Wi‑Fi'deyken
terminalde görünen `Network:` adresini telefonun tarayıcısında aç.

| Komut | Ne yapar |
| --- | --- |
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` | Tip kontrolü + `dist/` klasörüne üretim derlemesi |
| `npm run typecheck` | Sadece tip kontrolü |
| `npm run map -- harita.png` | Kasaba haritasını PNG olarak çizer; sonuna `x y en boy ölçek` eklenirse yalnızca o bölümü. `NOKTA=1` kedi noktalarını gösterir, `ZEMIN=1` dekorları gizler |
| `npm run check-town` | Her kedi noktası boşta, varılabilir ve görünür mü diye bakar; değilse yer önerir. Dekor ekleyince çalıştır |

Eski telefonların kullandığı Canvas çiziciyi masaüstünde denemek için: `http://localhost:5173/?canvas`

Sprite önizleme sayfası (geliştirme için): `http://localhost:5173/tools/preview.html?frames=1&s=5`
(`ids=1,15,47` ile belirli kedileri, `s=` ile ölçeği seç).

## Kontroller

| | Dokunmatik | Klavye |
| --- | --- | --- |
| Yürü | Ekranda herhangi bir yere basıp sürükle (sanal joystick) | WASD / Oklar |
| Sessiz yürü | Joystick'i az it | Shift basılı tut |
| Mama koy | Sağ alttaki mama düğmesi | Boşluk |
| Mama türü değiştir | Mama düğmesinin üstündeki ok | Q |
| Çömel / kalk | "Çömel" düğmesi | C |
| Hasta kediyi tedavi et | Yanındayken "Tedavi Et" | F |
| Bahçedeki dostu sev | Yanındayken "Sev" | V |
| Pışpış (3. seviye) | "Pışpış" düğmesi | P |
| Bisiklete bin / in (10. seviye) | "Bisiklet" düğmesi | B |
| Seviye ve eşyalar | Sol üstteki saat paneline dokun | |
| Veteriner | Kliniğin kapısında "Veteriner" | Enter |
| Kedi Albümü | Sağ üstteki pati düğmesi | E |
| Eve gir / uyu | Kapının önünde "Eve Gir" | Enter |
| Dil | Başlık ekranında sağ üstteki düğme, oyunda dünya simgesi | |

## Oyun mekaniği

- **Gün döngüsü:** Gün 07:00'de başlar, 20:00'de hava kararır (~6 dakika). Eve girince gün biter,
  özet ekranı gelir ve ertesi sabah kiler yeniden dolar. Lambalar akşam yanar.
- **Mama:** Kuru mama, yaş mama, haşlanmış tavuk ve ton balığı. Her kedinin sevdiği bir mama var
  (+%60 güven). Seviyen arttıkça her sabah gelen mama artar.
- **Güven:** Kedinin yakınına mama koy ve uzaklaş. Kedi, sen belli bir mesafedeyken mamaya gelir;
  bu mesafe kedinin çekingenliğine ve o anki güvenine bağlıdır. Yerken güven artar.
- **Ürkme:** Kedinin yanında hızlı yürürsen veya çok yaklaşırsan "!" ile irkilip kaçar ve biraz güven kaybeder.
  Sessiz yürüyerek yaklaşabilirsin.
- **Çömelme:** Kediler çömelmiş oyuncuya daha rahat yaklaşır, yakınında sakin duran kedinin güveni
  yavaşça artar. Meraklı kediler çömeldiğinde kendiliğinden yanına gelir.
- **Dost olma:** Güven %100 olunca kedi yanına gelir, bacağına sürtünür ve albüme eklenir.
  Dost kediler sonraki günlerde evinin bahçesinde dolaşır. Aynı türle tekrar dost olunca bağ seviyesi artar.
- **Hasta kediler:** 2. günden itibaren bazı sokak kedileri hasta olur (3. günden itibaren bahçedeki
  dostların da arada bir). Başlarındaki işaret hastalığı gösterir: **nezle** (hapşırır), **pire** (kaşınır),
  **yaralı pati** (topallar, yavaş yürür). Hasta kedinin güveni %70'te takılır; dost olabilmesi için önce
  iyileşmesi gerekir. Evin yanındaki **Veteriner** (çatısı yeşil artılı ev) her gün her ilaçtan 2 tane verir:
  şurup nezleye, pire damlası pireye, bandaj yaralı patiye iyi gelir. Kedi sakinken yanına gidip
  "Tedavi Et"e bas; iyileşen kedinin güveni +25 artar.
- **Seviye ve XP:** Kedi beslemek (+5, sevdiği mamaysa +8), yeni kedi görmek (+5), tedavi (+15),
  yeni dost (+40), aynı türle yeniden dost olmak (+15) ve bahçedeki dostu sevmek (+3) XP kazandırır. Her seviyede günlük tayın büyür ve
  hemen +3 kuru, +1 yaş mama hediye gelir. Saat paneline dokununca seviye ve eşya listesi açılır.
- **Yardımcı eşyalar:**

  | Seviye | Eşya | Etkisi |
  | --- | --- | --- |
  | 2 | Büyük Çanta | Aynı anda 6 mama kabı |
  | 3 | Pışpış | Yakındaki sakin kediler merakla yaklaşır (12 sn bekleme) |
  | 5 | Yumuşak Patik | Normal yürüyüş kedileri ürkütmez |
  | 7 | Kedi Otu | Mama uzaktan fark edilir, güven %15 hızlı artar |
  | 10 | Bisiklet | İki kat hızlı gezinti; gürültülü olduğu için kedilerin yanında inmek gerekir |
  | 12 | İlk Yardım Çantası | Veteriner 3 ilaç verir, çantaya 8 tane sığar |
  | 15 | Kedi Pusulası | Her sabah nadir kedilerin hangi bölgede olduğunu söyler |
  | 20 | Kedi Evi | Bahçede 8 dost kedi dolaşır |
  | 22 | Kedi Düdüğü | Pışpış daha uzaktan duyulur, bekleme 6 saniyeye iner |
  | 24 | Bereket Kabı | Her mama kabı iki öğün çıkarır |
  | 26 | Gezici Veteriner | Günlük ilaçlar her sabah kendiliğinden gelir |
  | 28 | Sessiz Teker | Bisiklet kedileri ürkütmez |
  | 30 | Kedi Fısıldayanı | Bütün kediler en az 25 güvenle başlar |

- **Bağ:** Bahçede başında kalp olan dostlarını günde bir kez sevebilirsin; her 3 sevmede (ya da aynı türle
  yeniden dost olunca) bağ bir kademe artar. Sevmeye başladığın kedi, bağı artana kadar bahçede kalır.
  2: sevdiği mamadan hediye getirir · 3: kırmızı kurdele, 2 mama · 4: hastalanmaz, ilaç da getirir ·
  5: altın kurdele, 3 mama ve ilaç.
- **Koleksiyon ödülleri** (albümde "Ödüller"): bir grubun bütün kedileriyle dost olunca kalıcı bir ödül gelir.

  | Koleksiyon | Ödül | Etkisi |
  | --- | --- | --- |
  | Kasabanın 14 yaygın kedisi | Sokak Sofrası | Her sabah +2 tavuk, +1 ton balığı |
  | Kasabanın 14 az görülen kedisi | Büyük Kiler | Artan mama birikir (en çok üç günlük) |
  | Kasabanın 12 nadir kedisi | Gözlem Defteri | XP %25 artar |
  | Kasabanın 10 çok nadir ve efsanevi kedisi | Kedi Hafızası | Kediler güveni ertesi gün unutmaz |
  | Türk Mahallesi (10) | Nazar Boncuğu | Ürküp kaçan kedi güven kaybetmez |
  | Çin Mahallesi (10) | Uğur Feneri | Nadir kediler daha sık görünür |
  | Rus Mahallesi (10) | Sıcak Semaver | Günler %20 uzun sürer |
  | Bütün albüm (80) | Altın Pati | Güven %50 hızlı artar |

- **Mahalleler:** Ana caddenin doğusunda üç mahalle var, her birinde 10'ar kedi yaşar:
  - **Türk Mahallesi:** cumbalı evler, çeşme, çay bahçesi, simitçi. Anadolu Kedisi, Ege Kedisi, Simit,
    Lokum, Kahve, Nazar, Çay, Vankedisi, Kilim ve efsanevi Saray Kedisi.
  - **Çin Mahallesi:** mahalle kapısı, kıvrık çatılı evler, fenerler, bambular. Bao, Fener, Bambu, Panda,
    Oolong, Tangyuan, Ejder Li, Yeşim, Linqing Aslanı ve efsanevi Şans Kedisi.
  - **Rus Mahallesi:** kütük evler, huş ağaçları, kuyu, matruşka ve semaver tezgâhları. Matruşka, Boris,
    Semaver, Rus Beyazı, Toybob, Pirojki, Kuril Bobtail, Neva Maskeli, Don Sfenksi ve efsanevi Beyaz Gece.
- **Hafıza:** Kediler güveni günler arasında kısmen hatırlar (%60), böylece çekingen nadir kediler birkaç günde kazanılır.
- **Nadirlik:** Yaygın (23), Az Görülen (23), Nadir (18), Çok Nadir (9), Efsanevi (7).
  Daha nadir kediler belli sayıda dosta ulaşınca kasabada görünmeye başlar (2 / 6 / 14 / 24).
- **Bölgeler:** Bahçeler, Park, Sokaklar, Pazar Meydanı, Ara Sokaklar, Liman ve üç mahalle. Her türün sevdiği
  bölgeler ve bazılarının saati var (ör. Bombay ve Lykoi akşamları, Khao Manee sabahları).

İlerleme tarayıcının `localStorage`'ına (mobilde uygulamanın deposuna) otomatik kaydedilir.

## Diller

İlk açılışta oyun cihazın dilini kullanır (Türkçe, İngilizce ya da Almanca; başka bir dilse İngilizce).
Dil sonradan istenildiği an değiştirilebilir, ilerleme etkilenmez. Telefondaki uygulama adı ise telefonun
diline uyar: Türkçede Mırnavya, diğerlerinde Mirnavia (`android/app/src/main/res/values*/strings.xml`).

Görünen bütün yazılar `src/i18n/` klasöründe, her dil bir dosyada. Oyun kodu yazıya `L.` ile ulaşır
(ör. `L.hud.door`). Ek ve hâl gerektiren cümleler işlevdir, böylece her dil kendi dil bilgisini uygular.
`en.ts` ve `de.ts` Türkçe dosyanın şekline uymak zorundadır: eksik bir metin varsa derleme hata verir.

Yeni dil eklemek için: `en.ts` dosyasını kopyalayıp çevir, sonra `src/i18n/index.ts` içindeki listeye ekle.
Yazı tipi Latin alfabesini kapsar; Kiril ya da Çince gibi alfabeler için ayrıca yazı tipi gerekir.

## Proje yapısı

```
src/
  main.ts               Phaser yapılandırması, yazı tipi yükleme
  config.ts             Sabitler (gün süresi, hızlar, piksel ölçeği)
  art/                  Kodla piksel sanatı üretimi
    catSprite.ts          80 kediyi parçalardan + desenlerden çizen üretici
    brush.ts              Ortak fırçalar ve renk rampaları: yaprak, taş, kontur, pati
    ground.ts             Bütün kasabanın zemini: çim, patika, parke, kumsal, iskele
    groundDecor.ts        Zemine çizilen ayrıntılar: çiçek tarhı, su birikintisi, tebeşir resimleri
    houseKit.ts           Kedi evlerinin parçaları: kulaklı çatı, göz pencere, kapı, sundurma
    houses.ts             Kasabanın sekiz evi
    quarters.ts           Türk, Çin ve Rus mahallelerinin evleri ve dekorları
    props.ts              Diğer dekorlar (ağaç, tezgâh, çeşme, tırmalama kulesi, tekne...)
    derive.ts             Çizimlerden türeyenler: gölge, yanan pencere, sallanan ağaç
    ribbons.ts            Bağı güçlü dostların kurdelesi
    playerSprite.ts       Oyuncu karakteri
    tiles.ts              Karo türleri ve hareketli su
    ui.ts                 Paneller, düğmeler, ikonlar
  data/
    cats.ts               80 kedi türü: desen, renk, şekil, bölge, sevdiği mama, karakter
    foods.ts              Mamalar
    health.ts             Hastalıklar ve ilaçlar
    levels.ts             XP eğrisi, seviyeye göre günlük tayın, açılan eşyalar
    bonds.ts              Bağ kademeleri ve hediyeler
    collections.ts        Koleksiyon setleri ve kalıcı ödülleri
  i18n/
    tr.ts, en.ts, de.ts   Bütün yazılar: arayüz, bildirimler, kedi adları ve açıklamaları
    index.ts              Dil seçimi ve cihazın dilini bulma
  entities/
    Cat.ts                Kedi yapay zekâsı (dolaşma, ürkme, mamaya gitme, yeme, sürtünme)
    Player.ts             Oyuncu ve bisiklet
    FoodBowl.ts
  scenes/
    BootScene.ts          Tüm dokuları ve animasyonları üretir
    TitleScene.ts, GameScene.ts, UIScene.ts, AlbumScene.ts
  ui/
    widgets.ts            Panel, düğme, yazı
    languageMenu.ts       Dil seçme penceresi
  systems/
    save.ts               Kayıt sistemi
    spawner.ts            Günlük kedi dağıtımı (nadirlik ağırlıkları, saat aralıkları)
    audio.ts              WebAudio ile sentezlenen sesler ve müzik
    state.ts              Sahneler arası paylaşılan anlık durum
  world/town.ts         Kasaba haritası, dekor yerleşimi, doğma noktaları
  world/groundBake.ts   Zemini açılışta bir kez boyayıp büyük parçalara böler
  world/ambience.ts     Duman, kelebek, yaprak, gece ışıkları; ekran dışını gizler, oyuncunun önündeki evi saydamlaştırır
```

Yeni kedi eklemek için `src/data/cats.ts` dosyasına bir kayıt, üç dil dosyasındaki `cats` bölümüne de
adını ve açıklamasını eklemen yeterli. Desen
(`tabby`, `calico`, `point`, `van`...) ve şekil seçenekleri (`ears`, `hair`, `tail`, `legs`, `size`)
sprite'ı otomatik oluşturur.

## Android: APK ve Google Play

Android projesi `android/` klasöründe hazır. Derlemek için **JDK 21** ve Android SDK
(platform 36) gerekir. Bu bilgisayarda JDK 21 `C:\Users\pc\.jdks\temurin-21` klasöründe.

Paket adı `com.moonbiegames.mirnavya`; Google Play'de uygulama oluşturulduktan sonra değiştirilemez.

PowerShell'de önce JDK'yı göster:

```powershell
$env:JAVA_HOME = "C:\Users\pc\.jdks\temurin-21"
```

| Komut | Ne üretir |
|---|---|
| `npm run apk` | `android/app/build/outputs/apk/debug/app-debug.apk`: telefona elle kurup denemek için |
| `npm run aab` | `android/app/build/outputs/bundle/release/app-release.aab`: Google Play için, henüz imzasız |
| `npm run sign` | `Mirnavya-<sürüm>.aab`: Play Console'a yüklenecek imzalı dosya |

`apk` ve `aab` önce web oyununu derleyip `android/` içine kopyalar (`cap sync`).

`npm run sign` parolayı sana sorar. İlk çalıştırmada yükleme anahtarını da oluşturur; anahtar projenin
dışında, `Belgeler/Mirnavya-anahtar` klasöründe durur. Dosyayı yedekle, parolayı sakla: her güncelleme
aynı anahtarla imzalanır.

Play'e her yüklemede `android/app/build.gradle` içindeki `versionCode` öncekinden büyük olmalı.
Play sürümü ile elle kurulan APK'nın imzaları farklıdır: aynı telefonda birinden ötekine geçmek için
kurulu olanı kaldırmak gerekir, kayıt da onunla silinir.

- Uygulama ikonu ve açılış ekranı oyunun kendi kedisinden üretilir: `npm run icons`
- Uygulama tam ekran açılır ve oyun sırasında ekran kararmaz (`MainActivity.java`).
- Android Studio ile açmak için: `npx cap open android`

iOS için macOS + Xcode gerekir: `npm install @capacitor/ios && npx cap add ios && npx cap open ios`

Masaüstü uygulaması için aynı `dist/` çıktısı Tauri veya Electron ile paketlenebilir.
