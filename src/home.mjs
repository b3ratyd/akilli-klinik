// Ana sayfa
import { plan } from "./plan.mjs";
import { button, band, icon } from "./ui.mjs";
import { assistant } from "./assistant.mjs";
import { journey } from "./clinic.mjs";
import { hygiene } from "./guard.mjs";
import { STAFF, STOCK, SHIPMENTS } from "../docs/assets/data.js";

const extra = {
  tr: {
    heroAlt: "Akşam vakti ışıkları yanan iki katlı Klinpilot binası",
    beats: [["Duvarların arkasını görün.", "Hangi oda dolu, hangisinin ışığı açık, hepsi önünüzde."], ["Sekiz oda, tek bakış.", "Bir odaya dokunun; sıcaklığı, ışığı ve havası o odanın kartında açılır."]],
    liveTitle: "Yazın, klinik yapsın.", liveLead: "Asistana “ışıkları kapat” deyin ve yandaki binaya bakın. Kat seçin, odaya dokunun, içine girin.",
    allOn: "Tüm ışıkları aç", allOff: "Tüm ışıkları kapat",
    dayTitle: "Klinikte bir gün", dayLead: "Siz hastalarınızla ilgilenirken arka planda olanlar.", gauges: ["Dolu oda", "CO₂", "Aydınlatma"],
    day: [
      ["08:30", "Kapı açılır, bina uyanır", "Sabah açılışı ışıkları yakar, odaları 22 °C'ye getirir."],
      ["09:00", "İlk hasta içeride", "Muayene başlayınca oda dolu görünür, ikinci randevu o odaya alınamaz."],
      ["11:20", "Bekleme alanı kalabalık", "Hava 1.000 ppm sınırını geçer, otomatik pilot havalandırmayı açar."],
      ["12:40", "Oda temizliğe geçer", "Biten muayenenin odası listeye düşer, görevdeki temizlikçiye atanır."],
      ["15:10", "Aşı sevkiyatı kapıda", "Teslim alırsınız; stok da bu ayın gideri de kendiliğinden güncellenir."],
      ["19:00", "Tek dokunuşla kapanış", "Işıklar söner, ısıtma kısılır, giriş kilitlenir."],
    ],
    opsTitle: "Işıkla bitmiyor. Ekip ve stok da burada.",
    team: "Bugünkü ekip", teamText: "Resepsiyondan temizliğe herkesin vardiyası, görevi ve maaşı tek listede.", teamBtn: "Personeli aç",
    ship: "Yoldaki sevkiyat", shipText: "Sipariş, yol ve teslim adımlarını izleyin. Biten ürünü sistem haber verir.", shipBtn: "Stoğu aç", steps: ["Sipariş", "Yolda", "Teslim"], low: "Alt sınırın altında",
    faqTitle: "Sık sorulanlar",
    faq: [
      ["Tesisatı yenilemem gerekir mi?", "Hayır. Akıllı anahtar ve sensörler çoğu mevcut tesisata eklenebilecek şekilde tasarlanmıştır; keşifte birlikte bakarız."],
      ["İnternet kesilirse ne olur?", "Duvardaki anahtarlar çalışmaya devam eder. Uzaktan kontrol bağlantı gelince geri döner."],
      ["Telefondan kullanabilir miyim?", "Evet. Panel telefon, tablet ve bilgisayar tarayıcısında çalışacak şekilde tasarlandı."],
      ["Personelim de girebilir mi?", "Evet. Maaş ve finans yalnızca size açıktır; görevli kendi işini görür."],
    ],
  },
  en: {
    heroAlt: "The two-storey Klinpilot building at dusk with its lights on",
    beats: [["See behind the walls.", "Which room is busy and where the lights are on, all in front of you."], ["Eight rooms in one glance.", "Tap a room and its temperature, light and air open on that room's card."]],
    liveTitle: "Type it and the clinic does it.", liveLead: "Tell the assistant “turn off the lights” and watch the building. Pick a floor, tap a room, step inside.",
    allOn: "Turn all lights on", allOff: "Turn all lights off",
    dayTitle: "A day at the clinic", dayLead: "What happens in the background while you look after your patients.", gauges: ["Rooms in use", "CO₂", "Lighting"],
    day: [
      ["08:30", "Doors open, the building wakes", "The morning scene lights the rooms and brings them to 22 °C."],
      ["09:00", "First patient is in", "Once an exam starts the room shows as busy and cannot be booked twice."],
      ["11:20", "The waiting area fills up", "Air passes the 1,000 ppm limit and autopilot starts the ventilation."],
      ["12:40", "The room goes to cleaning", "A finished exam room joins the list and goes to the cleaner on duty."],
      ["15:10", "Vaccines at the door", "You receive the delivery; stock and this month's costs update themselves."],
      ["19:00", "Closing with one tap", "Lights go out, heating drops and the entrance locks."],
    ],
    opsTitle: "It does not stop at lights. Team and stock live here too.",
    team: "Today's team", teamText: "Shifts, tasks and salaries from reception to cleaning, in one list.", teamBtn: "Open staff",
    ship: "Delivery on the way", shipText: "Follow each order from placed to delivered. The system tells you what is running out.", shipBtn: "Open supplies", steps: ["Ordered", "On the way", "Delivered"], low: "Below minimum",
    faqTitle: "Frequently asked",
    faq: [
      ["Do I need to rewire?", "No. The smart switches and sensors are designed to fit most existing wiring; we check this during the survey."],
      ["What if the internet goes down?", "Wall switches keep working. Remote control returns when the connection does."],
      ["Can I use it on my phone?", "Yes. The panel is designed for phone, tablet and desktop browsers."],
      ["Can my staff sign in too?", "Yes. Salaries and finance stay with you; staff see their own tasks."],
    ],
  },
};

// Gunun anlari: [dakika, dolu oda, CO2, aydinlatma]
const DAY = [[510, 0, 430, 60], [540, 2, 520, 75], [680, 7, 1080, 45], [760, 4, 720, 35], [910, 5, 690, 50], [1140, 0, 460, 0]];
export const initials = (name) => name.split(" ").map((p) => p[0]).join("");

export function home(lang, content, links) {
  const t = content.home, x = extra[lang], i = lang === "tr" ? 0 : 1;
  const hero = `${links.root}assets/hero`;
  const ship = SHIPMENTS[0], item = STOCK[ship[1]], low = STOCK.filter((s) => s[2] < s[3]);
  return `<section class="hero" data-seq="${links.root}assets/seq/"><div class="hero-pin">
<picture><source media="(min-width: 768px)" srcset="${hero}.webp" width="1920" height="1080"><img src="${hero}-m.webp" alt="${x.heroAlt}" width="720" height="1080" fetchpriority="high"></picture>
<canvas aria-hidden="true"></canvas>
<div class="wrap"><div class="beat on"><h1>${t.h1}</h1><p>${t.lead}</p><div class="actions">${button(links.demo, t.demoBtn)}${button(links.contact, t.talkBtn, true)}</div></div>
${x.beats.map(([h, p]) => `<div class="beat"><p class="beat-title">${h}</p><p>${p}</p></div>`).join("")}</div></div></section>

${journey(lang, links)}

<section class="section live clean" aria-labelledby="live"><div class="wrap"><div class="head"><h2 id="live">${x.liveTitle}</h2><p class="muted">${x.liveLead}</p></div>
<div class="grid grid--12"><div class="col-8">${plan(lang, links.root, { solid: true })}</div>
<div class="col-4 live-side">${assistant(lang)}<p class="now" data-live-status></p><button class="btn btn--ghost" type="button" data-all data-on="${x.allOn}" data-off="${x.allOff}">${x.allOff}</button></div></div></div></section>

<section class="day" aria-labelledby="day" data-moments='${JSON.stringify(DAY)}'><div class="day-pin">
<div class="skies" aria-hidden="true">${DAY.map((_, n) => `<picture class="sky"><source media="(min-width: 768px)" srcset="${links.root}assets/gun/d${n}.webp" width="1600" height="900"><img src="${links.root}assets/gun/m${n}.webp" alt="" width="720" height="1080" loading="lazy"></picture>`).join("")}</div>
<div class="wrap"><div class="day-head"><h2 id="day">${x.dayTitle}</h2><p>${x.dayLead}</p></div>
<p class="clock" aria-hidden="true">08:30</p>
<ol class="moments">${x.day.map(([time, h, p], n) => `<li class="moment${n ? "" : " on"}"><time>${time}</time><h3>${h}</h3><p>${p}</p></li>`).join("")}</ol>
<ul class="gauges" aria-hidden="true">${[[8, "/8"], [1400, " ppm"], [100, "%"]].map(([max, unit], n) => `<li data-gauge="${max}" data-unit="${unit}"><span>${x.gauges[n]}</span><strong></strong><i></i></li>`).join("")}</ul>
<div class="day-line" aria-hidden="true"><i></i></div></div></div></section>

${hygiene(lang, links.root)}

<section class="section clean" aria-labelledby="ops"><div class="wrap"><div class="head"><h2 id="ops">${x.opsTitle}</h2></div>
<div class="grid grid--12"><div class="col-7 tile tile--photo"><img src="${links.root}assets/rooms/1-2.webp" srcset="${links.root}assets/rooms/1-2-s.webp 800w, ${links.root}assets/rooms/1-2.webp 1440w" sizes="(min-width: 1024px) 760px, 260px" alt="${lang === "tr" ? "Personel Odası" : "Staff Room"}" width="1440" height="960" loading="lazy"><div class="glass"><h3>${x.team}</h3><p class="muted">${x.teamText}</p>
<ul class="crew">${STAFF.slice(0, 5).map(([name, role, , shift]) => `<li><span class="face small initials" aria-hidden="true">${initials(name)}</span><strong>${name}</strong><span class="muted">${role[i]}</span><span class="shift">${shift}</span></li>`).join("")}</ul>
${button(`${links.demo}#${i ? "staff" : "personel"}`, x.teamBtn, true)}</div></div>
<div class="col-5 tile tile--ship"><h3>${x.ship}</h3><p class="readout">${ship[2]} <small>${item[1][i]}</small></p><p><strong>${item[0][i]}</strong><br><span class="muted">SV-${ship[0]}</span></p>
<ol class="route" style="--v:.5">${x.steps.map((s, n) => `<li class="${n < 2 ? "past" : ""}"${n === 1 ? ' aria-current="step"' : ""}>${s}</li>`).join("")}</ol>
<p class="muted">${x.shipText}</p><ul class="lows" aria-label="${x.low}">${low.map((s) => `<li><span>${s[0][i]}</span><strong>${s[2]} ${s[1][i]}</strong></li>`).join("")}</ul>
${button(`${links.demo}#${i ? "supplies" : "stok"}`, x.shipBtn, true)}</div></div></div></section>

<section class="section clean clean--join" aria-labelledby="steps"><div class="wrap grid grid--12"><div class="col-5"><h2 id="steps">${t.stepsTitle}</h2>
<ol class="steps">${t.steps.map(([h, p], n) => `<li><b aria-hidden="true">${n + 1}</b><div><h3>${h}</h3><p class="muted">${p}</p></div></li>`).join("")}</ol></div>
<section class="col-7 faq" aria-labelledby="faq"><h2 id="faq">${x.faqTitle}</h2>
${x.faq.map(([q, a]) => `<details><summary>${q}</summary><p class="muted">${a}</p></details>`).join("")}</section></div></section>
${band(links.root, t.bandTitle, t.bandText, button(links.contact, t.talkBtn) + button(links.demo, t.demoBtn, true))}`;
}
