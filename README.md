# Akıllı Klinik

Klinik sahiplerine yönelik akıllı klinik sistemini tanıtan, Türkçe ve İngilizce, mobile first web sitesi.
Web Tasarımının Temelleri final projesi.

## Teknolojiler
HTML, CSS, JavaScript ve [Three.js](https://threejs.org) (MIT, `docs/assets/vendor/LICENSE`). Yazı tipi: [Mona Sans](https://github.com/github/mona-sans) (SIL OFL 1.1, `docs/assets/fonts/OFL.txt`), siteyle birlikte sunulur; dış CDN kullanılmaz.

## Sayfalar (TR ve EN)
- **Ana Sayfa:** kaydırdıkça katlarına ayrılan bina, dosya kartlarıyla hastanın yolculuğu, asistan ve canlı 3D model, kaydırdıkça saat ve gökyüzü değişen “Klinikte bir gün”, hijyen ve güven, ekip ve sevkiyat
- **Akıllı Sistemler:** seçilen olaya (hasta girişi, kalabalık, ısınan aşı dolabı, kapanış) binanın tepkisi, sensörlerin sıklığını ve sınırını gösteren canlı ölçüm şeridi
- **Yönetim Paneli:** genel bakış (canlı bina haritası, bina puanı ve otomatik pilot), oda yönetimi, doktorlar, personel ve temizlik görevleri, hastalar, muayeneler, sevkiyat ve stok, finans, otomasyon
- **İletişim:** form doldukça binada odaların aydınlandığı görüşme talebi formu
- Özel **404**

## Görseller
Bütün bina ve oda görselleri, giriş animasyonunun kareleri (`docs/assets/seq`) ve günün saatleri (`docs/assets/gun`) bu projenin kendi 3D modelinden (`docs/assets/clinic3d.js`) gelir; model [Blender 4.5](https://www.blender.org) Cycles ile ışık hesaplanarak görselleştirildi. Doktor ve hasta fotoğrafları gerçek kişilere ait değildir: thispersondoesnotexist.com üzerinden alınan yapay zekâ (StyleGAN) üretimi yüzlerdir. Adlar ve sağlık bilgileri uydurmadır.

Dış cephe görsellerindeki ağaç, çalı, çim ve gökyüzü [Poly Haven](https://polyhaven.com) taramalarıdır (CC0): Jacaranda Tree, Island Tree 02, Searsia Lucida, Grass Medium 01; cephe dokuları Marble 01, Walnut Veneer, Granite Tile 03; gökyüzü Qwantani Dusk 2, Morning, Noon, Late Afternoon ve Night (Pure Sky).

3D sahnedeki hazır dosyalar (`docs/assets/3d`, hepsi [CC0](https://creativecommons.org/publicdomain/zero/1.0/)):
- [Poly Haven](https://polyhaven.com): Modern Arm Chair 01 (koltuk), Clean Asphalt, Square Concrete Pavers, Roof Planks, Laminate Floor 02, Oak Veneer 01, Painted Plaster Wall, Fabric Pattern 07, Gravel Floor, Bark Brown 02 (dokular)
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
