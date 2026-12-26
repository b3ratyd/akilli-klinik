// Demo paneli: Klinik, Doktorlar, Hastalar, Muayeneler, Finans. Tum veriler temsilidir.
import { stage } from "./plan.mjs";
import { assistant } from "./assistant.mjs";
import { smart } from "./smart.mjs";
import { portrait } from "./portraits.mjs";
import { FLOORS, ROOMS, DOCTORS, PATIENTS, VISITS, INCOME, COSTS, roomCost } from "../docs/assets/data.js";

const text = {
  tr: {
    blinds: "Perde açıklığı", purifier: "Hava temizleyici", music: "Fon müziği", lock: "Oda kilidi", clean: "Temizlik iste", cleaning: "Temizlik istendi", deviceHint: "Açıp kapatmak için cihaza dokunun.",
    pause: "Canlı veriyi duraklat", resume: "Canlı veriyi sürdür",
    enter: "Odayı yakından gör", zoom: "Fotoğrafı büyüt", close: "Kapat", heatCost: "Isıtma / ay", lightCost: "Aydınlatma / ay",
    expenses: "Aylık gider dökümü", salaries: "Doktor maaşları", heating: "Isıtma", lighting: "Aydınlatma", totalCost: "Toplam gider", net: "Kalan", costNote: "Isıtma ve aydınlatma, oda ayarlarını değiştirdikçe güncellenir.",
    rooms: "Odalar", roomLight: "Oda ışığı", level: "Parlaklık", target: "Hedef sıcaklık", now: "Ölçülen", humidity: "Nem", co2: "CO₂", vent: "Havalandır", venting: "Havalandırılıyor…", airGood: "Hava iyi", airMid: "Orta", airBad: "Havalandırın", devices: "Bağlı cihazlar", empty2: "Boş", inUse: "Dolu",
    modes: ["Işık", "Sıcaklık", "Hava kalitesi"], modeLabel: "Harita görünümü", legend: [["karanlık", "aydınlık"], ["17 °C", "28 °C"], ["temiz", "havasız"]], building: "Bina geneli", photoAlt: "odasının görseli",
    tabs: ["Klinik", "Doktorlar", "Hastalar", "Muayeneler", "Finans", "Akıllı Sistemler"], ids: ["klinik", "doktorlar", "hastalar", "muayeneler", "finans", "sistemler"], tabsLabel: "Panel bölümleri",
    stats: ["Açık oda", "Bekleyen", "Muayenede", "Bugünkü randevu"], scenes: ["Sabah açılışı", "Öğle arası", "Kapanış"], sceneTitle: "Akıllı senaryolar", play: "Günü canlandır", stop: "Durdur",
    lights: "Oda ışıkları", on: "Açık", off: "Kapalı", door: "Giriş kapısı", locked: "Kilitli", unlocked: "Açık", climate: "Klima", cooler: "Sıcaklığı azalt", warmer: "Sıcaklığı artır",
    energy: "Anlık tüketim (temsili)", log: "Olay günlüğü", empty: "Henüz bir işlem yok.",
    free: "Müsait", busy: "Muayenede", waiting: "Bekliyor", done: "Tamamlandı", start: "Muayeneyi başlat", finish: "Muayeneyi bitir",
    salary: "Aylık maaş", shift: "Vardiya", exp: "Deneyim", years: "yıl", room: "Oda",
    search: "Hasta ara", none: "Eşleşen hasta yok.", age: "yaş", file: "Hasta dosyası", blood: "Kan grubu", complaint: "Şikâyet", last: "Son ziyaret", doctor: "Doktor", insurance: "Sigorta", pulse: "Nabız", pressure: "Tansiyon",
    payroll: "Aylık doktor maaşı toplamı", income: "Aylık gelir (temsili)", rest: "Maaş sonrası kalan", byDoctor: "Maaş dağılımı", sample: "Kişiler, maaşlar ve sağlık bilgileri tamamen uydurmadır.",
  },
  en: {
    blinds: "Blinds open", purifier: "Air purifier", music: "Background music", lock: "Room lock", clean: "Request cleaning", cleaning: "Cleaning requested", deviceHint: "Tap a device to switch it on or off.",
    pause: "Pause live data", resume: "Resume live data",
    enter: "Step into the room", zoom: "Enlarge photo", close: "Close", heatCost: "Heating / month", lightCost: "Lighting / month",
    expenses: "Monthly expenses", salaries: "Doctor salaries", heating: "Heating", lighting: "Lighting", totalCost: "Total expenses", net: "Left over", costNote: "Heating and lighting update as you change room settings.",
    rooms: "Rooms", roomLight: "Room light", level: "Brightness", target: "Target temperature", now: "Measured", humidity: "Humidity", co2: "CO₂", vent: "Ventilate", venting: "Ventilating…", airGood: "Good air", airMid: "Fair", airBad: "Ventilate now", devices: "Connected devices", empty2: "Empty", inUse: "Occupied",
    modes: ["Light", "Temperature", "Air quality"], modeLabel: "Map view", legend: [["dark", "bright"], ["17 °C", "28 °C"], ["fresh", "stuffy"]], building: "Whole building", photoAlt: "room image",
    tabs: ["Clinic", "Doctors", "Patients", "Examinations", "Finance", "Smart Systems"], ids: ["clinic", "doctors", "patients", "exams", "finance", "systems"], tabsLabel: "Panel sections",
    stats: ["Rooms lit", "Waiting", "In exam", "Appointments today"], scenes: ["Morning opening", "Lunch break", "Closing"], sceneTitle: "Smart scenes", play: "Play a clinic day", stop: "Stop",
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
  const info = (pairs) => `<dl>${pairs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
  const where = (f, r) => `${FLOORS[f].short[i]} · ${FLOORS[f].rooms[r][i]}`;
  const sw = (label, on, off, attr) =>
    `<button class="switch" type="button" ${attr} data-on="${on}" data-off="${off}" aria-pressed="false"><span>${label}</span><span data-state>${off}</span></button>`;
  const stats = ["lit", "wait", "exam", "total"].map((id, n) => `<li class="card stat"><strong id="stat-${id}">${["0/8", VISITS.length, 0, VISITS.length][n]}</strong><span>${t.stats[n]}</span></li>`);
  const payroll = DOCTORS.reduce((sum, d) => sum + d[4], 0);
  const rooms = ROOMS.flat().map(([on, level]) => roomCost(22, on, level));
  const heat = rooms.reduce((sum, c) => sum + c.heat, 0), light = rooms.reduce((sum, c) => sum + c.light, 0);
  const costs = [["", t.salaries, payroll], ...COSTS.map((c) => ["", c[i], c[2]]), ["heat", t.heating, heat], ["light", t.lighting, light]];
  const total = costs.reduce((sum, c) => sum + c[2], 0);
  const percent = (n) => (n / total).toLocaleString(i ? "en" : "tr", { style: "percent", maximumFractionDigits: 1 });

  const views = [
    `<div class="grid grid--12"><div class="col-8 map"><div class="modes" role="group" aria-label="${t.modeLabel}">${["light", "temp", "air"].map((m, n) => `<button type="button" data-mode="${m}" data-from="${t.legend[n][0]}" data-to="${t.legend[n][1]}" aria-pressed="${n === 0}">${t.modes[n]}</button>`).join("")}</div>
${stage(lang, root)}
<p class="legend" id="legend" data-mode="light"><span>${t.legend[0][0]}</span><i></i><span>${t.legend[0][1]}</span></p></div>
<div class="col-4 switches"><h2>${t.rooms}</h2><p id="floor-name" class="muted">${FLOORS[0][lang]}</p>
<div class="roomlist" role="group" aria-label="${t.rooms}">${[0, 1, 2, 3].map((r) => `<button type="button" data-room="${r}" aria-pressed="${r === 0}"><strong>${FLOORS[0].rooms[r][i]}</strong><span></span></button>`).join("")}</div>
<section class="card roomcard" aria-labelledby="room-name" data-good="${t.airGood}" data-mid="${t.airMid}" data-bad="${t.airBad}" data-empty="${t.empty2}" data-used="${t.inUse}" data-alt="${t.photoAlt}">
<button type="button" class="zoom" data-zoom aria-label="${t.zoom}"><img id="room-img" src="${root}assets/rooms/0-0.webp" alt="${FLOORS[0].rooms[0][i]} ${t.photoAlt}" width="960" height="640" loading="lazy"></button>
<div class="roomhead"><h3 id="room-name">${FLOORS[0].rooms[0][i]}</h3><p class="badge" id="room-use">${t.empty2}</p></div>
<button class="btn" type="button" data-enter>${t.enter}</button>
${sw(t.roomLight, t.on, t.off, "data-light")}
<div class="range"><label for="level">${t.level}</label><output id="level-out" for="level"></output><input id="level" type="range" min="10" max="100" step="5" value="${ROOMS[0][0][1]}"></div>
<div class="range"><label for="target">${t.target}</label><output id="target-out" for="target"></output><input id="target" type="range" min="17" max="28" step="0.5" value="22"></div>
<div class="range"><label for="blinds">${t.blinds}</label><output id="blinds-out" for="blinds"></output><input id="blinds" type="range" min="0" max="100" step="10" value="70"></div>
<div class="toggles">${sw(t.purifier, t.on, t.off, 'data-toggle="purifier"')}${sw(t.music, t.on, t.off, 'data-toggle="music"')}${sw(t.lock, t.locked, t.unlocked, 'data-toggle="lock"')}
<button class="btn btn--ghost" type="button" data-clean data-idle="${t.clean}" data-done="${t.cleaning}">${t.clean}</button></div>
<dl class="sensors"><div><dt>${t.now}</dt><dd id="s-temp"></dd></div><div><dt>${t.humidity}</dt><dd id="s-hum"></dd></div><div><dt>${t.co2}</dt><dd id="s-co2"></dd></div></dl>
<div class="air"><p class="badge" id="s-air"></p><button class="btn btn--ghost" type="button" data-vent-room data-idle="${t.vent}" data-run="${t.venting}">${t.vent}</button></div>
<dl class="sensors costs"><div><dt>${t.heatCost}</dt><dd id="c-heat"></dd></div><div><dt>${t.lightCost}</dt><dd id="c-light"></dd></div></dl>
<h4>${t.devices}</h4><p class="hint">${t.deviceHint}</p><ul class="devices" id="room-devices"></ul></section></div></div>
<div class="grid building"><div class="card"><h2 class="h3">${t.building}</h2>${sw(t.door, t.unlocked, t.locked, "data-door")}
<p class="usage">${t.energy}: <strong id="kw">${i ? "0.3" : "0,3"} kW</strong></p><meter min="0" max="7" low="3" high="5" optimum="0" value="0.3" aria-label="${t.energy}"></meter>
<p><button class="btn btn--ghost" type="button" data-live data-pause="${t.pause}" data-resume="${t.resume}">${t.pause}</button></p></div>
<div class="card"><h2 class="h3">${t.log}</h2><ul id="log" class="log" aria-live="polite"><li data-empty class="muted">${t.empty}</li></ul></div></div>`,

    `<h2>${t.tabs[1]}</h2><ul class="grid people">${DOCTORS.map(([name, spec, f, r, salary, shift, years], n) => `<li class="card lift" data-at="${f}-${r}">${portrait(root, "d", n, name, "face")}<h3>${name}</h3><p class="muted">${spec[i]}</p><p class="badge" data-doctor="${n}">${t.free}</p>
${info([[t.salary, money(salary)], [t.shift, shift], [t.exp, `${years} ${t.years}`], [t.room, where(f, r)]])}</li>`).join("")}</ul>`,

    `<h2>${t.tabs[2]}</h2><div class="field"><label for="search">${t.search}</label><input id="search" type="search" autocomplete="off"></div>
<ul class="grid people">${PATIENTS.map(([name, age, blood, complaint, last, d, ins, pulse, pressure]) => `<li class="card" data-patient>${portrait(root, "p", PATIENTS.findIndex((p) => p[0] === name), name, "face")}<h3>${name}</h3><p class="muted">${age} ${t.age} · ${complaint[i]}</p>
<details><summary>${t.file}</summary>${info([[t.blood, blood], [t.complaint, complaint[i]], [t.pulse, pulse], [t.pressure, pressure], [t.doctor, DOCTORS[d][0]], [t.insurance, ins[i]], [t.last, last]])}</details></li>`).join("")}</ul>
<p id="none" role="status" hidden>${t.none}</p>`,

    `<h2>${t.tabs[3]}</h2><ul class="rows">${VISITS.map(([time, p, d]) => `<li class="card row" data-visit data-doc="${d}" data-at="${DOCTORS[d][2]}-${DOCTORS[d][3]}" data-status="waiting"><span class="time">${time}</span>${portrait(root, "p", p, PATIENTS[p][0], "face small")}<h3>${PATIENTS[p][0]}</h3><p class="muted">${PATIENTS[p][3][i]} · ${DOCTORS[d][0]} · ${where(DOCTORS[d][2], DOCTORS[d][3])}</p><p class="badge">${t.waiting}</p><button class="btn" type="button">${t.start}</button></li>`).join("")}</ul>`,

    `<h2>${t.tabs[4]}</h2><ul class="grid stats">${[["", t.income, INCOME], ["total", t.totalCost, total], ["net", t.net, INCOME - total]].map(([id, k, v]) => `<li class="card stat"><strong${id ? ` id="money-${id}"` : ""}>${money(v)}</strong><span>${k}</span></li>`).join("")}</ul>
<div class="card expenses" data-other="${total - heat - light}" data-income="${INCOME}"><h3>${t.expenses}</h3><p class="muted">${t.costNote}</p><ul class="bars">${costs.map(([id, name, v]) => `<li${id ? ` data-cost="${id}"` : ""}><span>${name}</span><meter min="0" max="${payroll}" value="${v}" aria-label="${name}"></meter><strong>${money(v)} · ${percent(v)}</strong></li>`).join("")}</ul></div>
<div class="card"><h3>${t.byDoctor}</h3><ul class="bars">${DOCTORS.map((d) => `<li><span>${d[0]}</span><meter min="0" max="300000" value="${d[4]}" aria-label="${d[0]}"></meter><strong>${money(d[4])}</strong></li>`).join("")}</ul></div>`,
  ];

  views.push(`<h2>${t.tabs[5]}</h2>${smart(lang)}`);

  return `<div class="wrap panel" data-panel data-busy="${t.busy}" data-free="${t.free}" data-done="${t.done}" data-finish="${t.finish}">
<ul class="grid stats">${stats.join("")}</ul>
<dialog id="zoom" aria-labelledby="zoom-title"><img alt="" width="960" height="640"><p id="zoom-title"></p><form method="dialog"><button class="btn">${t.close}</button></form></dialog>
${assistant(lang)}
<div class="scenes" role="group" aria-label="${t.sceneTitle}">${t.scenes.map((s, n) => `<button class="btn btn--ghost" type="button" data-scene="${n}">${s}</button>`).join("")}<button class="btn" type="button" data-play data-start="${t.play}" data-stop="${t.stop}">${t.play}</button></div>
<div class="tabs" role="tablist" aria-label="${t.tabsLabel}">${t.tabs.map((label, n) => `<button type="button" role="tab" id="tab-${t.ids[n]}" aria-controls="${t.ids[n]}" data-other="${text[i ? "tr" : "en"].ids[n]}" aria-selected="${n === 0}">${label}</button>`).join("")}</div>
${views.map((html, n) => `<div class="view" role="tabpanel" id="${t.ids[n]}" aria-labelledby="tab-${t.ids[n]}" tabindex="0">${html}</div>`).join("\n")}
<p class="muted">${t.sample}</p></div>`;
}
