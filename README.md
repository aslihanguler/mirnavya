# Kedi Kasabası 🐾

Piksel sanatlı, sakin (cozy) bir kedi toplama oyunu. Her sabah evinden çıkıp kasabanın sokak
kedilerini besliyorsun. Kediler mama yedikçe sana güvenir; güvenleri dolunca gelip bacağına
sürtünür ve **Kedi Albümü**'ne katılırlar. Toplanacak 50 farklı kedi türü var.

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
| Veteriner | Kliniğin kapısında "Veteriner" | Enter |
| Kedi Albümü | Sağ üstteki pati düğmesi | E |
| Eve gir / uyu | Kapının önünde "Eve Gir" | Enter |

## Oyun mekaniği

- **Gün döngüsü:** Gün 07:00'de başlar, 20:00'de hava kararır (~6 dakika). Eve girince gün biter,
  özet ekranı gelir ve ertesi sabah kiler yeniden dolar. Lambalar akşam yanar.
- **Mama:** Kuru mama, yaş mama, haşlanmış tavuk ve ton balığı. Her kedinin sevdiği bir mama var
  (+%60 güven). Dost sayın arttıkça günlük tayın büyür.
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
- **Hafıza:** Kediler güveni günler arasında kısmen hatırlar (%60), böylece çekingen nadir kediler birkaç günde kazanılır.
- **Nadirlik:** Yaygın (14), Az Görülen (14), Nadir (12), Çok Nadir (6), Efsanevi (4).
  Daha nadir kediler belli sayıda dosta ulaşınca kasabada görünmeye başlar (2 / 6 / 14 / 24).
- **Bölgeler:** Bahçeler, Park, Sokaklar, Pazar Meydanı, Ara Sokaklar, Liman. Her türün sevdiği
  bölgeler ve bazılarının saati var (ör. Bombay ve Lykoi akşamları, Khao Manee sabahları).

İlerleme tarayıcının `localStorage`'ına (mobilde uygulamanın deposuna) otomatik kaydedilir.

## Proje yapısı

```
src/
  main.ts               Phaser yapılandırması, yazı tipi yükleme
  config.ts             Sabitler (gün süresi, hızlar, piksel ölçeği)
  art/                  Kodla piksel sanatı üretimi
    catSprite.ts          50 kediyi parçalardan + desenlerden çizen üretici
    playerSprite.ts       Oyuncu karakteri
    tiles.ts, props.ts    Zemin karoları ve dekorlar (ev, ağaç, tezgâh, tekne...)
    ui.ts                 Paneller, düğmeler, ikonlar
  data/
    cats.ts               50 kedi türü: desen, renk, şekil, bölge, sevdiği mama, karakter
    foods.ts              Mamalar ve günlük tayın
  entities/
    Cat.ts                Kedi yapay zekâsı (dolaşma, ürkme, mamaya gitme, yeme, sürtünme)
    Player.ts, FoodBowl.ts
  scenes/
    BootScene.ts          Tüm dokuları ve animasyonları üretir
    TitleScene.ts, GameScene.ts, UIScene.ts, AlbumScene.ts
  systems/
    save.ts               Kayıt sistemi
    spawner.ts            Günlük kedi dağıtımı (nadirlik ağırlıkları, saat aralıkları)
    audio.ts              WebAudio ile sentezlenen sesler ve müzik
    state.ts              Sahneler arası paylaşılan anlık durum
  world/town.ts         Kasaba haritası, dekor yerleşimi, doğma noktaları
```

Yeni kedi eklemek için `src/data/cats.ts` dosyasına bir kayıt eklemen yeterli. Desen
(`tabby`, `calico`, `point`, `van`...) ve şekil seçenekleri (`ears`, `hair`, `tail`, `legs`, `size`)
sprite'ı otomatik oluşturur.

## Android APK

Android projesi `android/` klasöründe hazır. Derlemek için **JDK 21** ve Android SDK
(platform 36) gerekir. Bu bilgisayarda JDK 21 `C:\Users\pc\.jdks\temurin-21` klasöründe.

PowerShell'de:

```powershell
$env:JAVA_HOME = "C:\Users\pc\.jdks\temurin-21"
npm run apk
```

APK şuraya çıkar: `android/app/build/outputs/apk/debug/app-debug.apk`

`npm run apk` web oyununu derler, `android/` içine kopyalar (`cap sync`) ve Gradle ile hata
ayıklama (debug) APK'sı üretir. Bu APK telefona elle yüklemek ve test etmek içindir; Google Play
için imzalı bir sürüm (`assembleRelease` + anahtar deposu) gerekir.

- Uygulama ikonu ve açılış ekranı oyunun kendi kedisinden üretilir: `npm run icons`
- Uygulama tam ekran açılır ve oyun sırasında ekran kararmaz (`MainActivity.java`).
- Android Studio ile açmak için: `npx cap open android`

iOS için macOS + Xcode gerekir: `npm install @capacitor/ios && npx cap add ios && npx cap open ios`

Masaüstü uygulaması için aynı `dist/` çıktısı Tauri veya Electron ile paketlenebilir.
