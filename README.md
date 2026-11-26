# Pıtı'nın Işık Ormanı

3–6 yaş için sesli, kaybetmesiz bir oyun. Çocuk, ateşböceği Pıtı ile orman arkadaşlarına yardım eder; duygu tanıma, sakinleşme (nefes), bellek ve eşit paylaşma becerilerini çalışır.

## Klasördeki dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `index.html` | Oyunun kendisi |
| `manifest.webmanifest` | Ana ekrana eklenince uygulama gibi tam ekran açılmasını, adını ve simgesini tanımlar |
| `sw.js` | İnternet yokken de açılması için oyunu telefonda saklar |
| `icons/` | Ana ekran ve sekme simgeleri (`icon.svg` düzenlenebilir kaynak) |

## GitHub Pages'a yükleme

1. github.com'da sağ üstteki **+ → New repository**.
2. İsim: `isik-ormani`. **Public** seçin (ücretsiz hesapta Pages yalnızca public repoda çalışır). **Create repository**.
3. Açılan sayfada **uploading an existing file** bağlantısına tıklayın.
4. Bu klasörün **içindekileri** (klasörün kendisini değil) sürükleyip bırakın: `index.html`, `manifest.webmanifest`, `sw.js`, `README.md` ve `icons` klasörü.
5. **Commit changes**.
6. **Settings → Pages**. *Build and deployment* altında Source: **Deploy from a branch**, Branch: **main**, klasör: **/ (root)** → **Save**.
7. 1–2 dakika sonra adres: `https://KULLANICI-ADINIZ.github.io/isik-ormani/`

## Telefonda ana ekrana ekleme

- **iPhone / iPad:** Adresi **Safari**'de açın → Paylaş düğmesi → **Ana Ekrana Ekle**.
- **Android:** Adresi **Chrome**'da açın → ⋮ menüsü → **Ana ekrana ekle** (ya da **Uygulamayı yükle**).

İlk açılıştan sonra oyun internetsiz de çalışır.

## İpuçları

- **Ses gelmiyorsa:** iPhone'da yan taraftaki sessiz anahtarını kapatın. Seslendirme cihazın Türkçe sesini kullanır; yoksa Ayarlar → Erişilebilirlik → Seslendirilen İçerik → Sesler → Türkçe (iPhone) ya da Ayarlar → Metin okuma çıkışı (Android) bölümünden Türkçe ses yükleyin.
- **Oyunu güncellediğinizde:** Yeni `index.html` dosyasını yükleyin ve `sw.js` içindeki `isik-ormani-v1` değerini bir artırın (`v2`, `v3`…). Telefon yeni sürümü bir sonraki açılışta alır; gerekirse uygulamayı kapatıp tekrar açın.
