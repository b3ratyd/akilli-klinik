// Ana sayfa
import { stage } from "./plan.mjs";

const extra = {
  tr: {
    kicker: "Akıllı klinik sistemi",
    chips: [["Işıklar", "Akıllı mod"], ["Klima", "22 °C"], ["Giriş kapısı", "Güvende"]],
    allOn: "Tüm ışıkları aç", allOff: "Tüm ışıkları kapat",
    stats: [["2", "kat tek ekranda"], ["8", "akıllı oda"], ["1", "dokunuşla kapanış"]],
    modulesTitle: "Tek panel, altı bölüm",
    modules: [["Klinik", "2 katlı 3D klinikte ışık, kapı ve klima", "klinik"], ["Doktorlar", "Kim müsait, kim muayenede", "doktorlar"], ["Hastalar", "Hızlı arama ve son ziyaret", "hastalar"], ["Muayeneler", "Günün akışını başlatın ve bitirin", "muayeneler"], ["Finans", "Maaş ve gelir özeti", "finans"], ["Akıllı Sistemler", "Sıra, hava, aşı dolabı, stok ve bakım", "sistemler"]],
    open: "Panelde aç",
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
    modulesTitle: "One panel, six sections",
    modules: [["Clinic", "Lights, door and climate in a 2-storey 3D model", "clinic"], ["Doctors", "Who is free, who is busy", "doctors"], ["Patients", "Quick search and last visit", "patients"], ["Examinations", "Start and finish the day's flow", "exams"], ["Finance", "Salary and income summary", "finance"], ["Smart Systems", "Queue, air, vaccine fridge, stock and service", "systems"]],
    open: "Open in panel",
    faqTitle: "Frequently asked",
    faq: [
      ["Do I need to rewire?", "No. The smart switches and sensors are designed to fit most existing wiring; we check this during the survey."],
      ["What if the internet goes down?", "Wall switches keep working. Remote control returns when the connection does."],
      ["Can I use it on my phone?", "Yes. The panel is designed for phone, tablet and desktop browsers."],
    ],
  },
};

export function home(lang, content, links) {
  const t = content.home;
  const x = extra[lang];
  return `<section class="section hero-bg"><div class="wrap grid grid--12 hero">
<div class="col-5"><p class="kicker">${x.kicker}</p><h1>${t.h1}</h1><p class="muted">${t.lead}</p>
<div class="actions"><a class="btn" href="${links.demo}">${t.demoBtn}</a><a class="btn btn--ghost" href="${links.contact}">${t.talkBtn}</a></div>
<ul class="numbers">${x.stats.map(([n, label]) => `<li><strong>${n}</strong><span>${label}</span></li>`).join("")}</ul></div>
<div class="col-7 showcase">${stage(lang, links.root)}
<ul class="chips">${x.chips.map(([name, state]) => `<li><span>${name}</span><strong>${state}</strong></li>`).join("")}</ul>
<button class="btn btn--ghost all-lights" type="button" data-all data-on="${x.allOn}" data-off="${x.allOff}">${x.allOff}</button></div>
</div></section>
<section class="section reveal" aria-labelledby="features"><div class="wrap"><h2 id="features">${t.featuresTitle}</h2>
<ul class="grid cards">${t.features.map(([h, p]) => `<li class="card lift"><h3>${h}</h3><p class="muted">${p}</p></li>`).join("")}</ul></div></section>
<section class="section reveal" aria-labelledby="modules"><div class="wrap"><h2 id="modules">${x.modulesTitle}</h2>
<ul class="grid cards modules">${x.modules.map(([h, p, id], i) => `<li class="card lift module"><b aria-hidden="true">0${i + 1}</b><h3>${h}</h3><p class="muted">${p}</p><a href="${links.demo}#${id}">${x.open}<span class="sr">: ${h}</span> →</a></li>`).join("")}</ul></div></section>
<section class="section reveal" aria-labelledby="steps"><div class="wrap"><h2 id="steps">${t.stepsTitle}</h2>
<ol class="grid steps">${t.steps.map(([h, p], i) => `<li class="step"><b aria-hidden="true">${i + 1}</b><h3>${h}</h3><p class="muted">${p}</p></li>`).join("")}</ol></div></section>
<section class="section reveal" aria-labelledby="faq"><div class="wrap faq"><h2 id="faq">${x.faqTitle}</h2>
${x.faq.map(([q, a]) => `<details class="card"><summary>${q}</summary><p class="muted">${a}</p></details>`).join("")}</div></section>
<section class="section reveal" aria-labelledby="band"><div class="wrap"><div class="card band"><h2 id="band">${t.bandTitle}</h2><p class="muted">${t.bandText}</p><a class="btn" href="${links.contact}">${t.talkBtn}</a></div></div></section>`;
}
