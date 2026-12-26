// Ana sayfa
import { stage } from "./plan.mjs";
import { button, card, band } from "./ui.mjs";
import { FLOORS, ROOMS } from "../docs/assets/data.js";

const extra = {
  tr: {
    kicker: "Akıllı klinik sistemi",
    chips: [["Işıklar", "Akıllı mod"], ["Klima", "22 °C"], ["Giriş kapısı", "Güvende"]],
    allOn: "Tüm ışıkları aç", allOff: "Tüm ışıkları kapat",
    stats: [["2", "kat tek ekranda"], ["8", "akıllı oda"], ["1", "dokunuşla kapanış"]],
    heroAlt: "Işıkları yanan iki katlı Akıllı Klinik binasının dıştan görünümü",
    roomsTitle: "Her oda elinizin altında", roomsLead: "Işık, sıcaklık ve hava kalitesi oda oda ölçülür. Değer sınırı aşınca panel sizi uyarır.",
    lit: "Işık açık", dark: "Işık kapalı", stuffy: "Havalandırın", manage: "Odaları yönet",
    exploreTitle: "Kliniği içeriden gezin", exploreLead: "Kat seçin, odaya dokunun, ışıkları kapatın. Aynı model canlı demoda tüm ayarlarıyla sizi bekliyor.", openDemo: "Canlı demoyu aç",
    faqTitle: "Sık sorulanlar",
    faq: [
      ["Tesisatı yenilemem gerekir mi?", "Hayır. Akıllı anahtar ve sensörler çoğu mevcut tesisata eklenebilecek şekilde tasarlanmıştır; keşifte birlikte bakarız."],
      ["İnternet kesilirse ne olur?", "Duvardaki anahtarlar çalışmaya devam eder. Uzaktan kontrol bağlantı gelince geri döner."],
      ["Telefondan kullanabilir miyim?", "Evet. Panel telefon, tablet ve bilgisayar tarayıcısında çalışacak şekilde tasarlandı."],
    ],
  },
  en: {
    kicker: "Smart clinic system",
    chips: [["Lights", "Smart mode"], ["Climate", "22 °C"], ["Entrance", "Secured"]],
    allOn: "Turn all lights on", allOff: "Turn all lights off",
    stats: [["2", "floors on one screen"], ["8", "smart rooms"], ["1", "tap to close up"]],
    heroAlt: "Exterior of the two-storey Akıllı Klinik building with its lights on",
    roomsTitle: "Every room at your fingertips", roomsLead: "Light, temperature and air quality are measured room by room. The panel warns you when a value crosses the limit.",
    lit: "Light on", dark: "Light off", stuffy: "Ventilate", manage: "Manage rooms",
    exploreTitle: "Step inside the clinic", exploreLead: "Pick a floor, tap a room, switch off the lights. The same model waits in the live demo with every setting.", openDemo: "Open live demo",
    faqTitle: "Frequently asked",
    faq: [
      ["Do I need to rewire?", "No. The smart switches and sensors are designed to fit most existing wiring; we check this during the survey."],
      ["What if the internet goes down?", "Wall switches keep working. Remote control returns when the connection does."],
      ["Can I use it on my phone?", "Yes. The panel is designed for phone, tablet and desktop browsers."],
    ],
  },
};

// Oda gorselleri: [kat, oda]; ilki buyuk gosterilir
const gallery = [[0, 0], [0, 1], [0, 2], [1, 2], [1, 3]];

function roomCard(lang, x, root, [f, r]) {
  const i = lang === "tr" ? 0 : 1;
  const [on, , temp, , co2] = ROOMS[f][r];
  const state = co2 > 1000 ? x.stuffy : on ? x.lit : x.dark;
  return `<li class="room"><img src="${root}assets/rooms/${f}-${r}.webp" alt="" width="960" height="640" loading="lazy">
<div><h3>${FLOORS[f].rooms[r][i]}</h3><p>${temp.toLocaleString(lang)} °C · ${co2} ppm · ${state}</p></div></li>`;
}

export function home(lang, content, links) {
  const t = content.home;
  const x = extra[lang];
  const hero = `${links.root}assets/hero`;
  return `<section class="hero"><picture><source media="(min-width: 1024px)" srcset="${hero}.webp" width="1760" height="800"><img src="${hero}-m.webp" alt="${x.heroAlt}" width="960" height="720" fetchpriority="high"></picture>
<div class="wrap"><div class="hero-text"><p class="kicker">${x.kicker}</p><h1>${t.h1}</h1><p>${t.lead}</p>
<div class="actions">${button(links.demo, t.demoBtn)}${button(links.contact, t.talkBtn, true)}</div>
<ul class="numbers">${x.stats.map(([n, label]) => `<li><strong>${n}</strong><span>${label}</span></li>`).join("")}</ul></div></div></section>
<section class="section reveal" aria-labelledby="rooms"><div class="wrap"><div class="intro"><h2 id="rooms">${x.roomsTitle}</h2><p class="muted">${x.roomsLead}</p></div>
<ul class="rooms">${gallery.map((room) => roomCard(lang, x, links.root, room)).join("\n")}</ul>
${button(links.demo + (lang === "tr" ? "#klinik" : "#clinic"), x.manage, true)}</div></section>
<section class="section explore reveal" aria-labelledby="explore"><div class="wrap grid grid--12">
<div class="col-4"><h2 id="explore">${x.exploreTitle}</h2><p class="muted">${x.exploreLead}</p>
<ul class="chips">${x.chips.map(([name, state]) => `<li><span>${name}</span><strong>${state}</strong></li>`).join("")}</ul>
<div class="actions"><button class="btn" type="button" data-all data-on="${x.allOn}" data-off="${x.allOff}">${x.allOff}</button>${button(links.demo, x.openDemo, true)}</div></div>
<div class="col-8">${stage(lang, links.root, { lazy: true })}</div></div></section>
<section class="section reveal" aria-labelledby="features"><div class="wrap"><h2 id="features">${t.featuresTitle}</h2>
<ul class="grid cards">${t.features.map(card).join("")}</ul></div></section>
<section class="section reveal" aria-labelledby="steps"><div class="wrap"><h2 id="steps">${t.stepsTitle}</h2>
<ol class="grid steps">${t.steps.map(([h, p], i) => `<li class="step"><b aria-hidden="true">${i + 1}</b><h3>${h}</h3><p class="muted">${p}</p></li>`).join("")}</ol></div></section>
<section class="section reveal" aria-labelledby="faq"><div class="wrap faq"><h2 id="faq">${x.faqTitle}</h2>
${x.faq.map(([q, a]) => `<details class="card"><summary>${q}</summary><p class="muted">${a}</p></details>`).join("")}</div></section>
${band(t.bandTitle, t.bandText, button(links.contact, t.talkBtn))}`;
}
