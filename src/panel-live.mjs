// Panel bolumlerinin canli sahneleri: iskelet burada, isleyis docs/assets/panel-live.js'de. Veriler temsilidir.
import { FLOORS, DOCTORS, PATIENTS, STAFF, STOCK } from "../docs/assets/data.js";
import { portrait } from "./portraits.mjs";
import { icon } from "./ui.mjs";

const text = {
  tr: {
    day: "Bugünün akışı", dayLead: "Bir doktor seçin, sıradaki muayeneyi buradan başlatın.", clock: "Temsili saat",
    plan: "Kim nerede?", planLead: "Bir kişiye dokunun. Görev verilince kişi o odaya yürür.", shift: "Vardiya", hall: "Koridor", send: "Temizliğe gönder",
    monitor: "Hasta monitörü", monitorNote: "Eğri, son ziyarette ölçülen nabızla çizilen temsili bir canlandırmadır.", pick: "Hasta seçin", pulse: "Nabız", unit: "atım/dk", pressure: "Tansiyon", typical: "Açık renkli alan: 80–120", openFile: "Hasta dosyasını aç",
    flow: "Hasta akışı", flowLead: "Bekleyen hastaya dokunun, odasına geçsin. Yeniden dokununca muayenesi biter.", stages: ["Bekliyor", "Muayenede", "Tamamlandı"], none: ["Bekleyen hasta yok.", "Henüz biten muayene yok."],
    days: "Stok kaç gün yeter?", daysLead: "Temsili günlük kullanıma göre hesaplanır.", load: "Hasta yoğunluğu", loads: ["Az", "Normal", "Çok"], axis: ["Bugün", "10 gün", "20 gün", "30 gün"], keys: ["Eldeki stok", "Yoldaki sipariş", "Alt sınıra ineceği gün"],
    road: "Teslimat yolu", depot: "Depo", clinic: "Klinik",
    money: "Para nereye gidiyor?", moneyLead: "Şeritlerin kalınlığı aylık tutarı gösterir.", income: "Aylık gelir",
    what: "Ayarlar değişse ne olur?", whatLead: "Kaydırın, akışta sonucu görün. Uygulayana kadar odalar değişmez.", heat: "Hedef sıcaklık", light: "Işık düzeyi", apply: "Tüm odalara uygula",
    circuit: "Kural devresi", circuitLead: "Sensör ölçer, merkez karar verir, cihaz çalışır. Bir kuralı deneyin.", hub: "Otomatik pilot", on: "Açık", off: "Kapalı", tryIt: "Dene", said: "Otomatik pilot kapalıyken de kuralları tek tek deneyebilirsiniz.",
    rules: [["air", "purifier", "Hava sensörü", "Fanlar"], ["empty", "light", "Hareket sensörü", "Oda ışıkları"], ["stock", "supplies", "Raf sayacı", "Sipariş"], ["clean", "exams", "Muayene kaydı", "Temizlik görevi"]],
  },
  en: {
    day: "Today's flow", dayLead: "Pick a doctor and start their next examination here.", clock: "Simulated time",
    plan: "Who is where?", planLead: "Tap a person. When they get a task, they walk to that room.", shift: "Shift", hall: "Corridor", send: "Send to clean",
    monitor: "Patient monitor", monitorNote: "The trace is an illustration drawn from the pulse measured at the last visit.", pick: "Choose a patient", pulse: "Pulse", unit: "bpm", pressure: "Blood pressure", typical: "Lighter area: 80–120", openFile: "Open patient file",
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
const at = (m) => (((m - DAY[0]) / (DAY[1] - DAY[0])) * 100).toFixed(2);
const mins = (s) => s.split(":").reduce((h, m) => h * 60 + Number(m));
const initials = (name) => name.split(" ").map((p) => p[0]).join("");

export function live(lang, root, id) {
  const t = text[lang], i = lang === "tr" ? 0 : 1;
  const box = (title, lead, body, extra = "") => `<section class="card lv lv-${id}" data-lv="${id}" aria-labelledby="lv-${id}"><div class="cardhead"><div><h3 id="lv-${id}">${title}</h3><p class="muted">${lead}</p></div>${extra}</div>${body}</section>`;
  const clock = `<p class="lv-clock"><span>${t.clock}</span><strong data-clock>08:55</strong></p>`;
  const now = `<i class="lv-now"></i>`;

  const views = {
    doctors: () => box(t.day, t.dayLead, `<div class="lv-hours" aria-hidden="true">${[9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map((h) => `<span style="left:${at(h * 60)}%">${String(h).padStart(2, "0")}</span>`).join("")}${now}</div>
<ul class="lv-lanes">${DOCTORS.map(([name, , , , , shift], n) => { const [a, b] = shift.split("–").map(mins); return `<li data-lane="${n}"><button type="button" class="lv-who" aria-pressed="${n === 0}">${portrait(root, "d", n, name, "face small")}<span><strong>${name}</strong><small></small></span></button><div class="lv-track" aria-hidden="true"><i class="lv-shift" style="left:${at(a)}%;width:${(((b - a) / (DAY[1] - DAY[0])) * 100).toFixed(2)}%"></i>${now}</div></li>`; }).join("")}</ul>
<div class="lv-foot"><p><strong data-name></strong><span class="muted" data-line></span></p><button class="btn" type="button" data-go></button></div>`, clock),

    staff: () => box(t.plan, t.planLead, `<div class="lv-plan">${FLOORS.map((fl, f) => `<div class="lv-floor" data-plan="${f}"><h4>${fl.short[i]}</h4>${fl.rooms.map((r, n) => `<div class="lv-room" data-cell="${f}-${n}"><strong>${r[i]}</strong><small></small></div>`).join("")}<p class="lv-hall" aria-hidden="true"><span>${t.hall}</span><i></i></p></div>`).join("")}
${STAFF.map(([name, role], n) => `<button type="button" class="lv-token" data-person="${n}" aria-pressed="${n === 0}" aria-label="${name}, ${role[i]}">${initials(name)}</button>`).join("")}</div>
<div class="lv-foot lv-person"><p aria-live="polite"><strong data-name></strong><span class="muted" data-line></span></p>
<div class="lv-shiftbar"><span>${t.shift} <strong data-shift></strong></span><div aria-hidden="true"><i data-span></i><b></b></div></div><button class="btn" type="button" data-go data-send="${t.send}"></button></div>`, clock),

    patients: () => box(t.monitor, t.monitorNote, `<div class="lv-pick" role="group" aria-label="${t.pick}">${PATIENTS.map(([name], n) => `<button type="button" data-pick="${n}" aria-pressed="${n === 0}">${portrait(root, "p", n, name, "face small")}<span>${name}</span></button>`).join("")}</div>
<div class="lv-screen"><canvas height="190" aria-hidden="true"></canvas>
<dl><div><dt>${t.pulse}</dt><dd><strong data-bpm></strong> ${t.unit}</dd></div><div><dt>${t.pressure}</dt><dd><strong data-bp></strong> mmHg</dd><dd class="lv-bp" aria-hidden="true"><i></i><b></b></dd><dd class="hint">${t.typical}</dd></div></dl></div>
<div class="lv-foot"><p><strong data-name></strong><span class="muted" data-line></span></p><button class="btn" type="button" data-go>${t.openFile}</button></div>`),

    exams: () => box(t.flow, t.flowLead, `<div class="lv-stages">
<div class="lv-stage" role="group" aria-labelledby="st-0"><h4 id="st-0">${t.stages[0]} <strong data-n="waiting"></strong></h4><div class="lv-chips" data-stage="waiting" data-none="${t.none[0]}"></div></div>
<div class="lv-stage lv-stage--rooms" role="group" aria-labelledby="st-1"><h4 id="st-1">${t.stages[1]} <strong data-n="busy"></strong></h4><div class="lv-slots">${DOCTORS.map(([, , f, r]) => `<div class="lv-slot" data-slot="${f}-${r}"><p>${FLOORS[f].rooms[r][i]}<small></small></p><div></div></div>`).join("")}</div></div>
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
