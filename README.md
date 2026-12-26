# Akıllı Klinik

Klinik sahiplerine yönelik akıllı klinik sistemini tanıtan, Türkçe ve İngilizce, mobile first web sitesi.
Web Tasarımının Temelleri final projesi.

## Teknolojiler
HTML, CSS, JavaScript ve [Three.js](https://threejs.org) (MIT, `docs/assets/vendor/LICENSE`)

## Görseller
Bina ve oda görselleri bu projenin kendi 3D modelinden (`docs/assets/clinic3d.js`) üretildi. Doktor ve hasta fotoğrafları gerçek kişilere ait değildir: thispersondoesnotexist.com üzerinden alınan yapay zekâ (StyleGAN) üretimi yüzlerdir. Adlar ve sağlık bilgileri uydurmadır.

3D sahnedeki hazır dosyalar (`docs/assets/3d`, hepsi [CC0](https://creativecommons.org/publicdomain/zero/1.0/)):
- [Poly Haven](https://polyhaven.com): Kloofendal 48d Partly Cloudy Pure Sky (gökyüzü), Modern Arm Chair 01 (koltuk), Clean Asphalt, Square Concrete Pavers, Roof Planks, Laminate Floor 02, Oak Veneer 01, Painted Plaster Wall, Fabric Pattern 07, Gravel Floor, Bark Brown 02 (dokular)
- [ambientCG](https://ambientcg.com): Grass004 (çim), LeafSet024 (yaprak)
- [MakeHuman](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html) CC0 varlık paketi: kişi modelleri, kıyafet ve saçlar (duruş ve renkler bu projede verildi)

## Kullanılan yapay zekâ araçları
Claude Code; arayüz denetimi için `no-ui-slop`, `accessibility-review`, `design-critique`, `ux-copy` ve [impeccable](https://github.com/pbakaus/impeccable) (Apache 2.0) skill'leri (WCAG 2.1 AA: kontrast, klavye odağı, etiketler, dokunma alanı).

## Canlı adres
https://b3ratyd.github.io/akilli-klinik/

## Kurulum
Node.js gerekir; kurulacak paket yoktur.

1. `node src/build.mjs` komutu sayfaları `docs/` klasörüne üretir.
2. `docs/` klasörünü bir yerel sunucuyla açın (ör. `npx serve docs`).
