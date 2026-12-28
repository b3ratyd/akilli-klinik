// Panel bolumlerinin canli sahneleri: iskelet burada, isleyis docs/assets/panel-live.js'de. Veriler temsilidir.
import { FLOORS, DOCTORS, PATIENTS, STAFF, STOCK } from "../docs/assets/data.js";
import { portrait } from "./portraits.mjs";
import { icon } from "./ui.mjs";
import { ZONES } from "./command.mjs";

const text = {
  tr: {
    day: "Bugünün akışı", dayLead: "Halkayı çevirin ya da listeden seçin. Kadran doktorun gününü gösterir.", agenda: "Bugünkü randevular", clock: "Temsili saat",
    plan: "Kim nerede?", planLead: "Bir kişi seçin. Görev verilince işareti binanın içinden o odaya gider.", planAlt: "Kliniğin iki katının gece kesiti; personelin bulunduğu odalar işaretli", pickStaff: "Personel seçin", shift: "Vardiya", hall: "Koridor", send: "Temizliğe gönder",
    monitor: "Hasta monitörü", monitorNote: "Son ziyarette ölçülen değerlerle çizilen temsili bir canlandırmadır.", sore: "Şikâyet", heart: "Kalp", cuff: "Tansiyon", pick: "Hasta seçin", pulse: "Nabız", unit: "atım/dk", pressure: "Tansiyon", typical: "Açık renkli alan: 80–120", openFile: "Hasta dosyasını aç",
    flow: "Hasta akışı", flowLead: "Bekleyen hastaya dokunun, odasına geçsin. Yeniden dokununca muayenesi biter.", stages: ["Bekliyor", "Muayenede", "Tamamlandı"], none: ["Bekleyen hasta yok.", "Henüz biten muayene yok."],
    days: "Stok kaç gün yeter?", daysLead: "Temsili günlük kullanıma göre hesaplanır.", load: "Hasta yoğunluğu", loads: ["Az", "Normal", "Çok"], axis: ["Bugün", "10 gün", "20 gün", "30 gün"], keys: ["Eldeki stok", "Yoldaki sipariş", "Alt sınıra ineceği gün"],
    road: "Teslimat yolu", depot: "Depo", clinic: "Klinik",
    money: "Para nereye gidiyor?", moneyLead: "Şeritlerin kalınlığı aylık tutarı gösterir.", income: "Aylık gelir",
    what: "Ayarlar değişse ne olur?", whatLead: "Kaydırın, akışta sonucu görün. Uygulayana kadar odalar değişmez.", heat: "Hedef sıcaklık", light: "Işık düzeyi", apply: "Tüm odalara uygula",
    circuit: "Kural devresi", circuitLead: "Sensör ölçer, merkez karar verir, cihaz çalışır. Bir kuralı deneyin.", hub: "Otomatik pilot", on: "Açık", off: "Kapalı", tryIt: "Dene", said: "Otomatik pilot kapalıyken de kuralları tek tek deneyebilirsiniz.",
    rules: [["air", "purifier", "Hava sensörü", "Fanlar"], ["empty", "light", "Hareket sensörü", "Oda ışıkları"], ["stock", "supplies", "Raf sayacı", "Sipariş"], ["clean", "exams", "Muayene kaydı", "Temizlik görevi"]],
  },
  en: {
    day: "Today's flow", dayLead: "Spin the ring or choose from the list. The dial shows the doctor’s day.", agenda: "Today’s appointments", clock: "Simulated time",
    plan: "Who is where?", planLead: "Choose a person. When they get a task, their marker travels through the building to that room.", planAlt: "Night-time cutaway of both clinic floors with staff locations marked", pickStaff: "Choose a staff member", shift: "Shift", hall: "Corridor", send: "Send to clean",
    monitor: "Patient monitor", monitorNote: "An illustration drawn from the values measured at the last visit.", sore: "Complaint", heart: "Heart", cuff: "Pressure", pick: "Choose a patient", pulse: "Pulse", unit: "bpm", pressure: "Blood pressure", typical: "Lighter area: 80–120", openFile: "Open patient file",
    flow: "Patient flow", flowLead: "Tap a waiting patient to send them to their room. Tap again to finish.", stages: ["Waiting", "In exam", "Completed"], none: ["No one is waiting.", "No finished examinations yet."],
    days: "How long will stock last?", daysLead: "Based on illustrative daily use.", load: "How busy", loads: ["Quiet", "Normal", "Busy"], axis: ["Today", "10 days", "20 days", "30 days"], keys: ["In stock", "Ordered", "Day it reaches the minimum"],
    road: "Delivery route", depot: "Depot", clinic: "Clinic",
    money: "Where does the money go?", moneyLead: "The width of each stream is its monthly amount.", income: "Monthly income",
    what: "What if you changed the settings?", whatLead: "Move the sliders and watch the flow. Rooms stay as they are until you apply.", heat: "Target temperature", light: "Light level", apply: "Apply to all rooms",
    circuit: "Rule circuit", circuitLead: "A sensor measures, the hub decides, a device acts. Try a rule.", hub: "Autopilot", on: "On", off: "Off", tryIt: "Try it", said: "You can try each rule even while autopilot is off.",
    rules: [["air", "purifier", "Air sensor", "Fans"], ["empty", "light", "Motion sensor", "Room lights"], ["stock", "supplies", "Shelf counter", "Orders"], ["clean", "exams", "Exam record", "Cleaning task"]],
  },
};
export const DAY = [510, 1110]; // 08:30 - 18:30
const ARC = "M75.6 324.4A176 176 0 1 1 324.4 324.4"; // 270 derecelik kadran
const NOTE = { "1-0": [28, 7], "1-1": [71, 7], "1-2": [16, 27], "1-3": [84, 27], "0-0": [28, 60.5], "0-1": [72, 60.5], "0-2": [28, 94], "0-3": [72, 94] }; // oda durum yazisinin yeri
const mins = (s) => s.split(":").reduce((h, m) => h * 60 + Number(m));
const initials = (name) => name.split(" ").map((p) => p[0]).join("");

export function live(lang, root, id) {
  const t = text[lang], i = lang === "tr" ? 0 : 1;
  const box = (title, lead, body, extra = "") => `<section class="card lv lv-${id}" data-lv="${id}" aria-labelledby="lv-${id}"><div class="cardhead"><div><h3 id="lv-${id}">${title}</h3><p class="muted">${lead}</p></div>${extra}</div>${body}</section>`;
  const clock = `<p class="lv-clock"><span>${t.clock}</span><strong data-clock>08:55</strong></p>`;

  const views = {
    doctors: () => box(t.day, t.dayLead, `<div class="lv-duo"><div class="lv-ring" aria-hidden="true">${DOCTORS.map(([name, , , , , shift], n) => { const [a, b] = shift.split("–").map(mins); return `<div class="lv-orb" data-orb="${n}"><svg viewBox="0 0 400 400"><path class="track" d="${ARC}" pathLength="600"/><path class="shift" d="${ARC}" pathLength="600" style="stroke-dasharray:${b - a} 2000;stroke-dashoffset:${DAY[0] - a}"/><g class="visits"></g>${[9, 12, 15, 18].map((h) => { const g = ((-135 + ((h * 60 - DAY[0]) / 600) * 270) * Math.PI) / 180; return `<text x="${(200 + 141 * Math.sin(g)).toFixed(1)}" y="${(206 - 141 * Math.cos(g)).toFixed(1)}">${String(h).padStart(2, "0")}</text>`; }).join("")}</svg>${portrait(root, "d", n, "", "lv-face")}<i class="lv-hand"></i></div>`; }).join("")}</div>
<div class="lv-side"><ul class="lv-crew">${DOCTORS.map(([name], n) => `<li data-lane="${n}"><button type="button" class="lv-who" aria-pressed="${n === 0}">${portrait(root, "d", n, "", "face small")}<span><strong>${name}</strong><small></small></span></button></li>`).join("")}</ul>
<h4>${t.agenda}</h4><ol class="lv-agenda"></ol></div></div>
<div class="lv-foot"><p aria-live="polite"><strong data-name></strong><span class="muted" data-line></span></p><button class="btn" type="button" data-go></button></div>`, clock),

    staff: () => { const img = (name) => `<img src="${root}assets/sistem/${name}.webp" srcset="${root}assets/sistem/${name}-s.webp 1280w, ${root}assets/sistem/${name}.webp 1920w" sizes="(min-width: 1024px) 1180px, 175vw" alt="" width="1920" height="1080" loading="lazy" decoding="async">`; return box(t.plan, t.planLead, `<div class="lv-duo"><div class="lv-twin"><div class="lv-photo" role="img" aria-label="${t.planAlt}">${img("kapali")}${ZONES.map(([at, shape]) => `<div data-lit="${at}" style="clip-path:polygon(${shape.split(",").map((p) => p.split(" ").map((v) => v + "%").join(" ")).join(",")})">${img("acik")}</div>`).join("")}</div><canvas aria-hidden="true"></canvas>
${ZONES.map(([at]) => `<small class="lv-note" data-cell="${at}" style="left:${NOTE[at][0]}%;top:${NOTE[at][1]}%"></small>`).join("")}</div>
<div class="lv-side"><ul class="lv-crew" aria-label="${t.pickStaff}">${STAFF.map(([name, role], n) => `<li><button type="button" class="lv-who" data-person="${n}" aria-pressed="${n === 0}"><span class="face small initials" aria-hidden="true">${initials(name)}</span><span><strong>${name}</strong><small>${role[i]}</small></span></button></li>`).join("")}</ul></div></div>
<div class="lv-foot lv-person"><p aria-live="polite"><strong data-name></strong><span class="muted" data-line></span></p>
<div class="lv-shiftbar"><span>${t.shift} <strong data-shift></strong></span><div aria-hidden="true"><i data-span></i><b></b></div></div><button class="btn" type="button" data-go data-send="${t.send}"></button></div>`, clock); },

    patients: () => box(t.monitor, t.monitorNote, `<div class="lv-pick" role="group" aria-label="${t.pick}">${PATIENTS.map(([name], n) => `<button type="button" data-pick="${n}" aria-pressed="${n === 0}">${portrait(root, "p", n, "", "face small")}<span>${name}</span></button>`).join("")}</div>
<div class="lv-duo lv-duo--body"><div class="lv-holo" aria-hidden="true"><canvas></canvas>${[t.sore, t.heart, t.cuff].map((k, n) => `<p data-tag="${n}"><small>${k}</small><strong></strong></p>`).join("")}</div>
<div class="lv-screen"><canvas height="190" aria-hidden="true"></canvas>
<dl><div><dt>${t.pulse}</dt><dd><strong data-bpm data-unit="${t.unit}"></strong> ${t.unit}</dd></div><div><dt>${t.pressure}</dt><dd><strong data-bp></strong> mmHg</dd><dd class="lv-bp" aria-hidden="true"><i></i><b></b></dd><dd class="hint">${t.typical}</dd></div></dl>
<div class="lv-foot"><p><strong data-name></strong><span class="muted" data-line></span></p><button class="btn" type="button" data-go>${t.openFile}</button></div></div></div>`),

    exams: () => box(t.flow, t.flowLead, `<div class="lv-stages">
<div class="lv-stage" role="group" aria-labelledby="st-0"><h4 id="st-0">${t.stages[0]} <strong data-n="waiting"></strong></h4><div class="lv-chips" data-stage="waiting" data-none="${t.none[0]}"></div></div>
<div class="lv-stage lv-stage--rooms" role="group" aria-labelledby="st-1"><h4 id="st-1">${t.stages[1]} <strong data-n="busy"></strong></h4><div class="lv-slots">${DOCTORS.filter(([, , f, r], n) => DOCTORS.findIndex((d) => d[2] === f && d[3] === r) === n).map(([, , f, r]) => `<div class="lv-slot" data-slot="${f}-${r}"><p>${FLOORS[f].rooms[r][i]}<small></small></p><div></div></div>`).join("")}</div></div>
<div class="lv-stage" role="group" aria-labelledby="st-2"><h4 id="st-2">${t.stages[2]} <strong data-n="done"></strong></h4><div class="lv-chips" data-stage="done" data-none="${t.none[1]}"></div></div></div>`, clock),

    stock: () => `<div class="split lv-pair">${box(t.days, t.daysLead, `<ul class="lv-days">${STOCK.map(([name], n) => `<li data-day="${n}"><span>${name[i]}</span><div class="lv-lane" aria-hidden="true"><i class="ghost"></i><i class="bar"></i><b></b></div><strong></strong></li>`).join("")}</ul>
<p class="lv-axis" aria-hidden="true">${t.axis.map((a) => `<span>${a}</span>`).join("")}</p><p class="keys lv-keys">${t.keys.map((k, n) => `<span data-key="${n}">${k}</span>`).join("")}</p>`, `<div class="seg" role="group" aria-label="${t.load}">${t.loads.map((l, n) => `<button type="button" data-load="${[0.7, 1, 1.5][n]}" aria-pressed="${n === 1}">${l}</button>`).join("")}</div>`)}
<section class="card lv lv-road" aria-labelledby="lv-road"><h3 id="lv-road">${t.road}</h3><div class="lv-map" aria-hidden="true"><svg viewBox="0 0 480 270"><g class="blocks"><path d="M112 14h64v32h-64zM186 14h44v32h-44zM240 14h76v32h-76zM60 84h50v36H60zM120 84h70v36h-70zM200 84h40v36h-40zM250 84h72v36h-72zM332 84h30v36h-30zM140 158h46v30h-46zM196 158h80v30h-80zM286 158h40v30h-40zM336 158h64v30h-64zM418 14h46v78h-46zM418 102h46v60h-46zM16 100h32v70H16zM16 180h50v76H16zM76 226h70v30H76zM156 226h48v30h-48zM214 226h90v30h-90z"/></g>
<path class="way" d="M46 64H350C398 64 398 138 350 138H132C84 138 84 206 132 206H428"/></svg><span class="lv-end lv-end--a">${icon("supplies")}${t.depot}</span><span class="lv-end lv-end--b">${icon("clinic")}${t.clinic}</span></div>
<ul class="lv-ships"></ul></section></div>`,

    finance: () => `<div class="split lv-pair lv-money">${box(t.money, t.moneyLead, `<div class="lv-sankey"><svg aria-hidden="true"></svg><p class="lv-in"><span>${t.income}</span><strong></strong></p><ul></ul></div>`)}
<form class="card lv lv-what" aria-labelledby="lv-what"><h3 id="lv-what">${t.what}</h3><p class="muted">${t.whatLead}</p>
<div class="lv-slide"><label for="what-heat">${t.heat}</label><output for="what-heat"></output><input id="what-heat" type="range" min="18" max="26" step="0.5" value="22"></div>
<div class="lv-slide"><label for="what-light">${t.light}</label><output for="what-light"></output><input id="what-light" type="range" min="10" max="100" step="5" value="75"></div>
<p class="lv-save"><strong></strong><span></span></p><button class="btn" type="submit">${t.apply}</button><p class="reply" role="status"></p></form></div>`,

    systems: () => box(t.circuit, t.circuitLead, `<div class="lv-board"><svg aria-hidden="true"></svg>
<div class="lv-hub"><button type="button" data-pilot data-on="${t.on}" data-off="${t.off}" aria-pressed="false">${icon("systems")}<strong>${t.hub}</strong><span data-state>${t.off}</span></button></div>
${t.rules.map(([rule, ico, sense, device], n) => `<div class="lv-node lv-node--in" data-in="${rule}" style="grid-row:${n + 1}"><strong>${sense}</strong><small></small></div>
<div class="lv-node lv-node--out" data-out="${rule}" style="grid-row:${n + 1}">${icon(ico)}<p><strong>${device}</strong><small></small></p><button class="btn btn--ghost" type="button" data-try="${rule}">${t.tryIt}<span class="sr">: ${device}</span></button></div>`).join("")}</div>
<p class="lv-said" role="status">${t.said}</p>`),
  };
  return views[id]();
}
