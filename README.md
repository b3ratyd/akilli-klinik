# Akıllı Klinik

Klinik sahiplerine yönelik akıllı klinik sistemini tanıtan, Türkçe ve İngilizce, mobile first web sitesi.
Web Tasarımının Temelleri final projesi.

## Teknolojiler
HTML, CSS, JavaScript ve [Three.js](https://threejs.org) (MIT, `docs/assets/vendor/LICENSE`). Yazı tipi: [Mona Sans](https://github.com/github/mona-sans) (SIL OFL 1.1, `docs/assets/fonts/OFL.txt`), siteyle birlikte sunulur; dış CDN kullanılmaz.

## Sayfalar (TR ve EN)
- **Ana Sayfa:** kaydırdıkça katlarına ayrılan bina, asistan ve canlı 3D model, odalar, klinikte bir gün, ekip ve sevkiyat
- **Akıllı Sistemler:** kaydırmaya bağlı 3D tur, denenebilir CO₂ kuralı, sensör tablosu
- **Yönetim Paneli:** genel bakış, oda yönetimi, doktorlar, personel ve temizlik görevleri, hastalar, muayeneler, sevkiyat ve stok, finans, akıllı sistemler
- **İletişim** ve özel **404**

## Görseller
Ana sayfadaki ve paneldeki 3D bina bu projenin kendi modelinden (`docs/assets/clinic3d.js`) gelir. Doktor ve hasta fotoğrafları gerçek kişilere ait değildir: thispersondoesnotexist.com üzerinden alınan yapay zekâ (StyleGAN) üretimi yüzlerdir. Adlar ve sağlık bilgileri uydurmadır.

3D sahnedeki hazır dosyalar (`docs/assets/3d`, hepsi [CC0](https://creativecommons.org/publicdomain/zero/1.0/)):
- [Poly Haven](https://polyhaven.com): Modern Arm Chair 01 (koltuk), Clean Asphalt, Square Concrete Pavers, Roof Planks, Laminate Floor 02, Oak Veneer 01, Painted Plaster Wall, Fabric Pattern 07, Gravel Floor, Bark Brown 02 (dokular)
- [ambientCG](https://ambientcg.com): Grass004 (çim), LeafSet024 (yaprak)
- [MakeHuman](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html) CC0 varlık paketi: kişi modelleri, kıyafet ve saçlar (duruş ve renkler bu projede verildi)

Sitedeki oda fotoğrafları (açılış, oda kartları, Akıllı Sistemler, alt bantlar) [Unsplash](https://unsplash.com/license) lisanslıdır:

- [Danışma odası](https://unsplash.com/photos/bdeLBIPYUrE) · Irshad Pathan
- [Işık](https://unsplash.com/photos/-i6kaig732w) · Marios Gkortsilas
- [Sıcaklık](https://unsplash.com/photos/S0I8W46pd7k) · FrontRowSociety_net Andreas Conrad
- [Hava](https://unsplash.com/photos/LacQuwrta3I) · Raphael (Ajani Kamali Akio)
- [Muayene](https://unsplash.com/photos/717W1DqDka0) · fr0ggy5
- [Kapanış](https://unsplash.com/photos/hWWrF-XyQWk) · Timofey Radkevich
- [Danışma ve kayıt](https://unsplash.com/photos/xvQOYgPhDCI) · Birk Enwald
- [Muayene yatağı](https://unsplash.com/photos/ao2sh0uLUis) · fr0ggy5
- [Ölçüm cihazları](https://unsplash.com/photos/Wk1iiNtYAvE) · fr0ggy5
- [Personel odası](https://unsplash.com/photos/8HRlwOui5Ig) · Raphael (Ajani Kamali Akio)

Danışma, bekleme alanı, EKG ve personel odası görselleri yapay zekâ görsel üreticisiyle hazırlandı; gerçek bir yeri veya kişiyi göstermez. Kalan odalar yukarıdaki Unsplash fotoğraflarıdır.

## Kullanılan yapay zekâ araçları
Claude Code; arayüz denetimi için `no-ui-slop`, `accessibility-review`, `design-critique`, `ux-copy` ve [impeccable](https://github.com/pbakaus/impeccable) (Apache 2.0) skill'leri (WCAG 2.1 AA: kontrast, klavye odağı, etiketler, dokunma alanı).

## Canlı adres
https://b3ratyd.github.io/akilli-klinik/

## Kurulum
Node.js gerekir; kurulacak paket yoktur.

1. `node src/build.mjs` komutu sayfaları `docs/` klasörüne üretir.
2. `docs/` klasörünü bir yerel sunucuyla açın (ör. `npx serve docs`).
