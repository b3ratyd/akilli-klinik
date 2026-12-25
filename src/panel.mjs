// Demo paneli: Klinik, Doktorlar, Hastalar, Muayeneler, Finans. Tum veriler temsilidir.
import { stage } from "./plan.mjs";
import { smart } from "./smart.mjs";
import { portrait } from "./portraits.mjs";
import { FLOORS, DOCTORS, PATIENTS, VISITS } from "../docs/assets/data.js";

const text = {
  tr: {
    tabs: ["Klinik", "Doktorlar", "Hastalar", "Muayeneler", "Finans", "Akıllı Sistemler"], ids: ["klinik", "doktorlar", "hastalar", "muayeneler", "finans", "sistemler"], tabsLabel: "Panel bölümleri",
    stats: ["Açık oda", "Bekleyen", "Muayenede", "Bugünkü randevu"], scenes: ["Sabah açılışı", "Öğle arası", "Kapanış"], sceneTitle: "Akıllı senaryolar", play: "▶ Günü canlandır", stop: "■ Durdur",
    lights: "Oda ışıkları", on: "Açık", off: "Kapalı", door: "Giriş kapısı", locked: "Kilitli", unlocked: "Açık", climate: "Klima", cooler: "Sıcaklığı azalt", warmer: "Sıcaklığı artır",
    energy: "Anlık tüketim (temsili)", log: "Olay günlüğü", empty: "Henüz bir işlem yok.",
    free: "Müsait", busy: "Muayenede", waiting: "Bekliyor", done: "Tamamlandı", start: "Muayeneyi başlat", finish: "Muayeneyi bitir",
    salary: "Aylık maaş", shift: "Vardiya", exp: "Deneyim", years: "yıl", room: "Oda",
    search: "Hasta ara", none: "Eşleşen hasta yok.", age: "yaş", file: "Hasta dosyası", blood: "Kan grubu", complaint: "Şikâyet", last: "Son ziyaret", doctor: "Doktor", insurance: "Sigorta", pulse: "Nabız", pressure: "Tansiyon",
    payroll: "Aylık doktor maaşı toplamı", income: "Aylık gelir (temsili)", rest: "Maaş sonrası kalan", byDoctor: "Maaş dağılımı", sample: "Kişiler, maaşlar ve sağlık bilgileri tamamen uydurmadır.",
  },
  en: {
    tabs: ["Clinic", "Doctors", "Patients", "Examinations", "Finance", "Smart Systems"], ids: ["clinic", "doctors", "patients", "exams", "finance", "systems"], tabsLabel: "Panel sections",
    stats: ["Rooms lit", "Waiting", "In exam", "Appointments today"], scenes: ["Morning opening", "Lunch break", "Closing"], sceneTitle: "Smart scenes", play: "▶ Play a clinic day", stop: "■ Stop",
    lights: "Room lights", on: "On", off: "Off", door: "Entrance door", locked: "Locked", unlocked: "Open", climate: "Climate", cooler: "Lower temperature", warmer: "Raise temperature",
    energy: "Current usage (illustrative)", log: "Activity log", empty: "No activity yet.",
    free: "Available", busy: "In exam", waiting: "Waiting", done: "Completed", start: "Start examination", finish: "Finish examination",
    salary: "Monthly salary", shift: "Shift", exp: "Experience", years: "years", room: "Room",
    search: "Search patients", none: "No matching patient.", age: "years old", file: "Patient file", blood: "Blood type", complaint: "Complaint", last: "Last visit", doctor: "Doctor", insurance: "Insurance", pulse: "Pulse", pressure: "Blood pressure",
    payroll: "Total monthly doctor salaries", income: "Monthly income (illustrative)", rest: "Left after salaries", byDoctor: "Salary breakdown", sample: "All people, salaries and health data are fictional.",
  },
};

export function panel(lang, root) {
  const t = text[lang];
  const i = lang === "tr" ? 0 : 1;
  const money = (n) => new Intl.NumberFormat(i ? "en-GB" : "tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(n);
  const initials = (name) => name.replace("Dr. ", "").split(" ").map((p) => p[0]).join("");
  const info = (pairs) => `<dl>${pairs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
  const where = (f, r) => `${FLOORS[f].short[i]} · ${FLOORS[f].rooms[r][i]}`;
  const sw = (label, on, off, attr) =>
    `<button class="switch" type="button" ${attr} data-on="${on}" data-off="${off}" aria-pressed="false"><span>${label}</span><span data-state>${off}</span></button>`;
  const stats = ["lit", "wait", "exam", "total"].map((id, n) => `<li class="card stat"><strong id="stat-${id}">${["0/8", VISITS.length, 0, VISITS.length][n]}</strong><span>${t.stats[n]}</span></li>`);
  const payroll = DOCTORS.reduce((sum, d) => sum + d[4], 0);
  const income = 1150000;

  const views = [
    `<div class="grid grid--12"><div class="col-8">${stage(lang, root)}</div>
<div class="col-4 switches"><h2>${t.lights}</h2><p id="floor-name" class="muted">${FLOORS[0][lang]}</p>
${[0, 1, 2, 3].map((r) => sw(FLOORS[0].rooms[r][i], t.on, t.off, `data-room="${r}"`)).join("")}
${sw(t.door, t.unlocked, t.locked, "data-door")}
<div class="card temp"><button class="btn btn--ghost" type="button" data-temp="-1" aria-label="${t.cooler}">−</button>
<span>${t.climate} <output id="temp" data-value="22" data-label="${t.climate}">22 °C</output></span><button class="btn btn--ghost" type="button" data-temp="1" aria-label="${t.warmer}">+</button></div>
<div class="card"><p>${t.energy}: <strong id="kw">0,3 kW</strong></p><meter min="0" max="10" low="4" high="7" optimum="0" value="0.3" aria-label="${t.energy}"></meter></div></div></div>
<div class="card logbox"><h2 class="h3">${t.log}</h2><ul id="log" class="log" aria-live="polite"><li data-empty class="muted">${t.empty}</li></ul></div>`,

    `<h2>${t.tabs[1]}</h2><ul class="grid people">${DOCTORS.map(([name, spec, f, r, salary, shift, years], n) => `<li class="card lift">${portrait(root, "d", n, "", "face")}<h3>${name}</h3><p class="muted">${spec[i]}</p><p class="badge" data-doctor="${n}">${t.free}</p>
${info([[t.salary, money(salary)], [t.shift, shift], [t.exp, `${years} ${t.years}`], [t.room, where(f, r)]])}</li>`).join("")}</ul>`,

    `<h2>${t.tabs[2]}</h2><div class="field"><label for="search">${t.search}</label><input id="search" type="search" autocomplete="off"></div>
<ul class="grid people">${PATIENTS.map(([name, age, blood, complaint, last, d, ins, pulse, pressure]) => `<li class="card" data-patient>${portrait(root, "p", PATIENTS.findIndex((p) => p[0] === name), "", "face")}<h3>${name}</h3><p class="muted">${age} ${t.age} · ${complaint[i]}</p>
<details><summary>${t.file}</summary>${info([[t.blood, blood], [t.complaint, complaint[i]], [t.pulse, pulse], [t.pressure, pressure], [t.doctor, DOCTORS[d][0]], [t.insurance, ins[i]], [t.last, last]])}</details></li>`).join("")}</ul>
<p id="none" role="status" hidden>${t.none}</p>`,

    `<h2>${t.tabs[3]}</h2><ul class="rows">${VISITS.map(([time, p, d]) => `<li class="card row" data-visit data-doc="${d}" data-at="${DOCTORS[d][2]}-${DOCTORS[d][3]}" data-status="waiting"><span class="time">${time}</span>${portrait(root, "p", p, "", "face small")}<h3>${PATIENTS[p][0]}</h3><p class="muted">${PATIENTS[p][3][i]} · ${DOCTORS[d][0]} · ${where(DOCTORS[d][2], DOCTORS[d][3])}</p><p class="badge">${t.waiting}</p><button class="btn" type="button">${t.start}</button></li>`).join("")}</ul>`,

    `<h2>${t.tabs[4]}</h2><ul class="grid stats">${[[t.payroll, payroll], [t.income, income], [t.rest, income - payroll]].map(([k, v]) => `<li class="card stat"><strong>${money(v)}</strong><span>${k}</span></li>`).join("")}</ul>
<div class="card"><h3>${t.byDoctor}</h3><ul class="bars">${DOCTORS.map((d) => `<li><span>${d[0]}</span><meter min="0" max="300000" value="${d[4]}" aria-label="${d[0]}"></meter><strong>${money(d[4])}</strong></li>`).join("")}</ul></div>`,
  ];

  views.push(`<h2>${t.tabs[5]}</h2>${smart(lang)}`);

  return `<div class="wrap panel" data-panel data-busy="${t.busy}" data-free="${t.free}" data-done="${t.done}" data-finish="${t.finish}">
<ul class="grid stats">${stats.join("")}</ul>
<div class="scenes" role="group" aria-label="${t.sceneTitle}">${t.scenes.map((s, n) => `<button class="btn btn--ghost" type="button" data-scene="${n}">${s}</button>`).join("")}<button class="btn" type="button" data-play data-start="${t.play}" data-stop="${t.stop}">${t.play}</button></div>
<div class="tabs" role="tablist" aria-label="${t.tabsLabel}">${t.tabs.map((label, n) => `<button type="button" role="tab" id="tab-${t.ids[n]}" aria-controls="${t.ids[n]}" aria-selected="${n === 0}">${label}</button>`).join("")}</div>
${views.map((html, n) => `<div class="view" role="tabpanel" id="${t.ids[n]}" aria-labelledby="tab-${t.ids[n]}" tabindex="0">${html}</div>`).join("\n")}
<p class="muted">${t.sample}</p></div>`;
}
