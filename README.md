# Pıtı'nın Işık Ormanı

3–6 yaş için sesli, kaybetmesiz bir oyun. Çocuk, ateşböceği Pıtı ile orman arkadaşlarına yardım eder. 10 bölüm, 50 seviye ve 5 etkinlik var: **Duygu Ağacı**, **Nefes Balonu**, **Işık Şarkısı**, **Paylaşım Sofrası** ve **Boyama**. Ana sayfadaki **Boyama Defteri**'nden 10 resim her zaman boyanabilir; boyanan resimler “Resimlerim” bölümünde saklanır.

## Klasör yapısı

| Yol | Ne işe yarar |
|---|---|
| `index.html` | Sayfa iskeleti ve büyükler paneli |
| `css/style.css` | Görünüm |
| `js/content.js` | **Bütün içerik ve Pıtı'nın söylediği bütün cümleler** (hikâyeler, seviyeler, zorluk ayarları) |
| `js/art.js` | Bütün çizimler: 12 karakter (her biri 12 yüz ifadesiyle), duygu yüzleri, nesneler, 10 boyama resmi |
| `js/game.js` | Oyun mantığı |
| `fonts/` | Gömülü yazı tipleri (Baloo 2, Nunito — SIL Open Font License) |
| `manifest.webmanifest`, `sw.js`, `icons/` | Ana ekrana ekleme ve internetsiz çalışma |
| `tools/serve.mjs` | Bilgisayarda deneme sunucusu |
| `tools/art-preview.html` | Bütün çizimleri tek sayfada gösterir |

Oyun dışarıya hiçbir istek göndermez: yazı tipleri ve çizimler klasörün içindedir.

## Seslendirme: cihazın kendi sesi

Uygulamada **hiçbir ses kaydı yok**. Pıtı'nın cümlelerini telefonun ya da tabletin kendi Türkçe konuşma motoru okur. Bu sayede uygulama başkasına ait bir ses kaydı dağıtmaz.

- Cihazda kadın sesi varsa otomatik seçilir (ör. iPhone'da “Yelda”). Ses yumuşak olsun diye biraz yavaş ve hafif ince okutulur.
- **Büyükler → Pıtı'nın sesi** bölümünden cihazdaki başka bir Türkçe ses seçilebilir; seçim saklanır.
- Cihazda Türkçe ses yoksa yazılar ekranda görünür; büyükler panelinde nasıl yükleneceği yazar:
  - **iPhone / iPad:** Ayarlar → Erişilebilirlik → Seslendirilen İçerik → Sesler → Türkçe
  - **Android:** Ayarlar → Metin okuma çıkışı → Türkçe ses verisini yükle
- Ses ve tonun kalitesi cihaza göre değişir. Aynı telefonda her zaman aynı ses kullanılır.

**Uygulamaya dönüştürürken (Capacitor):** iPhone'da tarayıcının konuşma özelliği uygulama içinde de çalışır. Android'in uygulama içi tarayıcısı bu özelliği desteklemez; orada cihazın sesine ulaşmak için `@capacitor-community/text-to-speech` eklentisi eklenmeli. Eklenti yine cihazın kendi sesini kullanır, lisans durumu değişmez. Bu değişiklik yalnızca `js/game.js` içindeki `speakTTS` fonksiyonunu etkiler.

## Bilgisayarda denemek

```bash
node tools/serve.mjs
```

Sonra tarayıcıda `http://localhost:8765` adresini açın.

## Yeni içerik eklemek

- **Duygu hikâyesi:** `content.js` → `SCEN` listesine ekleyin, `EMO_CH` ile bir bölüme bağlayın.
- **Zorluk:** `EMO_CH` (seçenek sayısı, yüz ipucu), `BREATH` (nefes sayısı, süre), `MEMORY` (mantar sayısı, şarkı uzunluğu), `SHARE` (nesne ve arkadaş sayısı).
- **Bölüm:** `CHAPTERS` listesine eklemek 5 yeni seviye açar; her etkinliğin listesine de o bölüm için bir satır ekleyin.

Her değişiklikten sonra `sw.js` içindeki sürümü bir artırın.

## GitHub Pages'a yükleme

1. github.com'da **+ → New repository**, isim `isik-ormani`, **Public** (ücretsiz hesapta Pages yalnızca public repoda çalışır).
2. **uploading an existing file** → bu klasörün **içindekileri** (klasörün kendisini değil) sürükleyip bırakın. **Commit changes**.
3. **Settings → Pages** → Source: **Deploy from a branch**, Branch: **main**, klasör: **/ (root)** → **Save**.
4. 1–2 dakika sonra: `https://KULLANICI-ADINIZ.github.io/isik-ormani/`

## Telefonda ana ekrana ekleme

- **iPhone / iPad:** Safari → Paylaş → **Ana Ekrana Ekle**.
- **Android:** Chrome → ⋮ → **Ana ekrana ekle** (ya da **Uygulamayı yükle**).

İlk açılıştan sonra oyun internetsiz çalışır.

## Güncelleme yaptığınızda

`sw.js` içindeki `isik-ormani-v3` değerini bir artırın (`v4`, `v5`…). Telefon yeni sürümü bir sonraki açılışta alır.

## Ses gelmiyorsa

1. Oyunun sağ üstündeki hoparlör düğmesi açık mı?
2. iPhone'da yan taraftaki sessiz anahtarı kapalı ve ses düzeyi açık mı?
3. Büyükler → Pıtı'nın sesi bölümünde bir Türkçe ses görünüyor mu? Görünmüyorsa yukarıdaki adımlarla yükleyin.
