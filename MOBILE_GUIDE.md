# 📱 MeloPuf — Bilgisayarı Yormadan Android, iPhone & Play Store Yayın Rehberi

MeloPuf artık **Capacitor 7 + Offline PWA + GitHub Actions Bulut Derleme** altyapısıyla hazır!
Bilgisayarına **Android Studio, SDK veya Node.js kurmana hiç gerek kalmadan** tüm derlemeler GitHub’ın ücretsiz bulut sunucularında yapılır.

---

## 🚀 1. Adım: Projeyi GitHub’a Yükle (Tek Seferlik, ~3 Dakika)

1. [github.com](https://github.com) hesabına giriş yap (yoksa ücretsiz oluştur).
2. Sağ üstten **`+` → New repository** tıkla:
   * **Repository name:** `melopuf`
   * **Public** seç (ücretsiz GitHub Pages ve sınırsız ücretsiz bulut derleme için) → **Create repository**.
3. Açılan sayfada **"uploading an existing file"** linkine tıkla ve bilgisayarındaki şu klasörün **içindeki her şeyi** sürükleyip bırak:
   `C:\Users\niluf\.gemini\antigravity\scratch\melopuf`
   *(Not: `.github` gizli klasörünü de dahil et; eğer tarayıcı gizli klasörü almazsa GitHub’da `.github/workflows/build-mobile.yml` ve `.github/workflows/deploy-web.yml` dosyalarını ekle ya da ücretsiz GitHub Desktop ile tek tıkla gönder.)*
4. **Commit changes** butonuna bas.

---

## 🤖 2. Adım: Android APK & Play Store AAB’yi Buluttan İndir!

Dosyaları yüklediğin anda GitHub otomatik olarak **Actions** sekmesinde derlemeyi başlatır (~3-4 dakika sürer):

1. Repoda üstteki **Actions** sekmesine gir → **Build Mobile App (Android APK + Play Store AAB)** işine tıkla.
2. En alttaki **Artifacts** bölümünde 2 hazır dosya göreceksin:
   * **`MeloPuf-Android-APK`**: Android telefonuna indirip doğrudan kurabileceğin test uygulaması!
   * **`MeloPuf-PlayStore-AAB`**: Google Play Store formatı (`.aab`).

---

## 🍎 3. Adım: iPhone (ve Android) İçin Anında Çevrimdışı Uygulama

1. GitHub reponda **Settings → Pages** bölümüne gir.
2. **Source** kısmından **`GitHub Actions`** seç.
3. **Actions → Deploy Live Mobile PWA** tamamlandığında sana canlı HTTPS linkin verilecek:
   `https://<kullanici-adin>.github.io/melopuf/`
4. **iPhone’da:** Linki **Safari** ile aç → alttaki **Paylaş (↑)** → **Ana Ekrana Ekle** → Ana ekranda MeloPuf ikonuyla, tam ekran ve **internet olmadan da çalışan** uygulama hazır!
5. *(İsteğe bağlı — Apple App Store’da yayınlamak istersen Actions sekmesinden **Build Mobile App → Run workflow → `build_ios_project` kutusunu işaretle** dediğinde hazır iOS Xcode projesi de otomatik üretilir.)*

---

## 🏆 4. Adım: Google Play Store’a Yayınlarken (İmzalı AAB)

Google Play Console, yükleyeceğin `.aab` dosyasının dijital olarak imzalanmış olmasını ister.

1. **Uygulama Kimliğini Özelleştir (İstersen):** `capacitor.config.json` içindeki `"appId": "com.melopuf.game"` alanını kendine özel bir paket adıyla (örn. `com.seninadin.melopuf`) değiştirebilirsin.
2. **İmzalama Anahtarı (Keystore) Oluştur:**
   Tek seferlik bir `.jks` anahtarı oluşturup Base64’e çevirdikten sonra GitHub reponda **Settings → Secrets and variables → Actions** altına şu 4 gizli değişkeni ekle:
   * `ANDROID_KEYSTORE` (Base64 metni)
   * `ANDROID_KEYSTORE_PASSWORD`
   * `ANDROID_KEY_ALIAS`
   * `ANDROID_KEY_PASSWORD`
3. Artık her güncellemede GitHub Actions otomatik olarak **`MeloPuf-PlayStore-signed.aab`** dosyasını imzalı şekilde üretir!
4. **Play Console’da hazır olan diğer zorunlu dosyaların:**
   * **512x512 Mağaza İkonu:** `icons/icon-512.png`
   * **Gizlilik Politikası URL’si:** `https://<kullanici-adin>.github.io/melopuf/privacy.html`
