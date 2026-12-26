# Akıllı Klinik

Klinik sahiplerine yönelik akıllı klinik sistemini tanıtan, Türkçe ve İngilizce, mobile first web sitesi.
Web Tasarımının Temelleri final projesi.

## Teknolojiler
HTML, CSS, JavaScript ve [Three.js](https://threejs.org) (MIT, `docs/assets/vendor/LICENSE`)

## Görseller
Bina ve oda görselleri bu projenin kendi 3D modelinden ışın izleme (three-gpu-pathtracer, MIT) ile üretildi. Portreler SVG olarak çizildi; kişiler uydurmadır.

## Kullanılan yapay zekâ araçları
Claude Code; arayüz denetimi için `no-ui-slop`, `accessibility-review`, `design-critique` ve `ux-copy` skill'leri (WCAG 2.1 AA: kontrast, klavye odağı, etiketler, dokunma alanı).

## Canlı adres
https://b3ratyd.github.io/akilli-klinik/

## Kurulum
Node.js gerekir; kurulacak paket yoktur.

1. `node src/build.mjs` komutu sayfaları `docs/` klasörüne üretir.
2. `docs/` klasörünü bir yerel sunucuyla açın (ör. `npx serve docs`).
