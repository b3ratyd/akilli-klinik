// Ana sayfa, "Temiz, guvenli ve kayit altinda": beyaz bina kesiti uzerinde dort canli katman (degerler temsilidir)
import { FLOORS } from "../docs/assets/data.js";
import { ZONES } from "./command.mjs";

// Kesit gorseli (1530x1245), kodun geri kalaninin kullandigi 2880x1620 karenin bir parcasidir
const X = (v) => +((v * 28.8 - 675) / 15.3).toFixed(2), Y = (v) => +((v * 16.2 - 171) / 12.45).toFixed(2);
// Etiketlerin yeri: [x, y] kesit %, okunakli kalsin diye kisilerin ustune gelmez
const SPOT = { "1-0": [24, 20], "1-1": [78, 20], "1-2": [22, 47], "1-3": [73, 47], "0-0": [27, 64], "0-1": [67, 64], "0-2": [36, 95], "0-3": [70, 95] };
const CLEANED = { "0-0": "08:20", "0-1": "10:05", "0-2": "10:30", "0-3": "10:40", "1-0": "10:20", "1-1": "09:15", "1-2": "08:45", "1-3": "09:50" };
const AIR = { "0-0": 640, "0-1": 710, "0-2": 1080, "0-3": 520, "1-0": 690, "1-1": 560, "1-2": 830, "1-3": 490 };
const PEOPLE = { "0-0": 0, "0-1": 2, "0-2": 3, "0-3": 1, "1-0": 0, "1-1": 1, "1-2": 0, "1-3": 0 };

const text = {
  tr: {
    title: "Temiz, güvenli ve kayıt altında.", lead: "Binanın gördüğünü siz de görün. Bir katman seçin; sekiz odanın hepsi aynı anda ölçülür.",
    pick: "Katman seçin", stop: "Akışı durdur", go: "Akışı başlat", alt: "Kliniğin iki katının gün ışığındaki kesiti; seçilen katmana göre odaların değerleri değişir",
    layers: [
      ["Temizlik", "8 oda", "Muayene bitince oda listeye düşer. Tarama tamamlanınca saati kendiliğinden yazılır."],
      ["Hava", "ppm", "Kirli hava çekilir, temiz hava verilir. 1.000 ppm aşılınca havalandırma kendiliğinden açılır."],
      ["Soğuk zincir", "°C", "Aşı dolabı 2–8 °C aralığında kalır. Aralık dışına çıkarsa siz ve hemşire haberdar olursunuz."],
      ["Gizlilik", "0 kamera", "Sistem yüz görmez, ses duymaz. Yalnızca odada hareket olup olmadığını bilir; gördüğü tam olarak budur."],
    ],
    scanning: "Taranıyor", ready: "Hazır", empty: "Boş", person: "kişi", fridge: "Aşı dolabı", day: "Son 24 saat", range: "2–8 °C", watched: "İzleniyor", note: "Değerler temsilidir.",
  },
  en: {
    title: "Clean, safe and on record.", lead: "See what the building sees. Choose a layer; all eight rooms are measured at once.",
    pick: "Choose a layer", stop: "Pause", go: "Resume", alt: "Daylight cutaway of both clinic floors; room values change with the chosen layer",
    layers: [
      ["Cleaning", "8 rooms", "When an exam ends the room joins the list. Its time is written automatically once the scan is complete."],
      ["Air", "ppm", "Stale air is drawn out and fresh air comes in. Ventilation starts by itself above 1,000 ppm."],
      ["Cold chain", "°C", "The vaccine fridge stays within 2–8 °C. If it leaves the range, you and the nurse are notified."],
      ["Privacy", "0 cameras", "The system sees no faces and hears no voices. It only knows whether something moves; this is exactly what it sees."],
    ],
    scanning: "Scanning", ready: "Ready", empty: "Empty", person: "people", fridge: "Vaccine fridge", day: "Last 24 hours", range: "2–8 °C", watched: "Monitored", note: "Values are illustrative.",
  },
};

export function hygiene(lang, root) {
  const t = text[lang], i = lang === "tr" ? 0 : 1;
  const zones = ZONES.map(([at, shape]) => ({ at, shape: shape.split(",").map((p) => { const [x, y] = p.split(" ").map(Number); return [X(x), Y(y)]; }), time: CLEANED[at], air: AIR[at], people: PEOPLE[at] }));
  const words = { scanning: t.scanning, ready: t.ready, empty: t.empty, person: t.person, watched: t.watched, stop: t.stop, go: t.go };
  return `<section class="section clean sheet guard" aria-labelledby="hygiene" data-guard='${JSON.stringify({ zones, words })}'><div class="wrap">
<div class="guard-side"><h2 id="hygiene">${t.title}</h2><p class="muted">${t.lead}</p>
<div class="layers" role="group" aria-label="${t.pick}">${t.layers.map(([name, unit, p], n) => `<button type="button" data-layer="${n}" aria-pressed="${n === 0}"><span class="layer-top"><strong>${name}</strong><span>${unit}</span></span><span class="layer-text"><span>${p}</span></span><i aria-hidden="true"></i></button>`).join("")}</div>
<p class="guard-foot"><button class="live-btn" type="button" data-guard-pause><i aria-hidden="true"></i><span>${t.stop}</span></button><span class="muted">${t.note}</span></p></div>
<div class="guard-stage" data-layer="0"><img src="${root}assets/kesit.webp" srcset="${root}assets/kesit-s.webp 900w, ${root}assets/kesit.webp 1530w" sizes="(min-width: 1024px) 820px, 100vw" alt="${t.alt}" width="1530" height="1245" loading="lazy" decoding="async"><canvas aria-hidden="true"></canvas>
<ul class="chips">${ZONES.map(([at]) => { const [f, r] = at.split("-"); return `<li data-chip="${at}" style="left:${SPOT[at][0]}%;top:${SPOT[at][1]}%"><span>${FLOORS[f].rooms[r][i]}</span><strong>${CLEANED[at]}</strong></li>`; }).join("")}</ul>
<div class="cold-card" aria-hidden="true"><p><span>${t.fridge}, ${t.day.toLocaleLowerCase(lang)}</span><strong>${(4.2).toLocaleString(lang)} °C</strong></p><canvas></canvas><p><span>${t.range}</span></p></div></div></div></section>`;
}
