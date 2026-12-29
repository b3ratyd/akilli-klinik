// Yonetim paneli: dokuz bolumlu kontrol merkezi. Tum veriler temsilidir.
import { plan } from "./plan.mjs";
import { assistant } from "./assistant.mjs";
import { smart } from "./smart.mjs";
import { command, score, split, rules } from "./command.mjs";
import { live } from "./panel-live.mjs";
import { portrait } from "./portraits.mjs";
import { icon, BLANK } from "./ui.mjs";
import { FLOORS, ROOMS, DOCTORS, PATIENTS, VISITS, INCOME, COSTS, STAFF, STOCK, SUPPLIES_SPENT, roomCost } from "../docs/assets/data.js";

const ICONS = ["overview", "clinic", "doctors", "staff", "patients", "exams", "supplies", "finance", "systems"];
export const sections = (lang) => text[lang].tabs.map((name, n) => [name, text[lang].ids[n]]);

const text = {
  tr: {
    adds: { doctor: "Doktor ekle", staff: "Personel ekle", patient: "Hasta ekle", visit: "Randevu ekle" },
    blinds: "Perde açıklığı", purifier: "Hava temizleyici", music: "Fon müziği", lock: "Oda kilidi", clean: "Temizlik iste", cleaning: "Temizlik istendi", deviceHint: "Açıp kapatmak için cihaza dokunun.",
    pause: "Canlı veriyi duraklat", resume: "Canlı veriyi sürdür",
    enter: "Odayı yakından gör", zoom: "Fotoğrafı büyüt", close: "Kapat", heatCost: "Isıtma / ay", lightCost: "Aydınlatma / ay",
    expenses: "Aylık gider dökümü", salaries: "Doktor maaşları", heating: "Isıtma", lighting: "Aydınlatma", totalCost: "Toplam gider", net: "Kalan", costNote: "Isıtma ve aydınlatma, oda ayarlarını değiştirdikçe güncellenir.",
    rooms: "Odalar", roomLight: "Oda ışığı", level: "Parlaklık", target: "Hedef sıcaklık", now: "Ölçülen", humidity: "Nem", co2: "CO₂", vent: "Havalandır", venting: "Havalandırılıyor…", airGood: "Hava iyi", airMid: "Orta", airBad: "Havalandırın", devices: "Bağlı cihazlar", empty2: "Boş", inUse: "Dolu",
    modes: ["Işık", "Sıcaklık", "Hava kalitesi"], modeLabel: "Harita görünümü", legend: [["karanlık", "aydınlık"], ["17 °C", "28 °C"], ["temiz", "havasız"]], building: "Bina geneli", photoAlt: "odasının görseli",
    tabs: ["Genel Bakış", "Klinik", "Doktorlar", "Personel", "Hastalar", "Muayeneler", "Sevkiyat ve Stok", "Finans", "Otomasyon"], ids: ["genel", "klinik", "doktorlar", "personel", "hastalar", "muayeneler", "stok", "finans", "sistemler"],
    roomsTitle: "Oda yönetimi", pickRoom: "Oda seçin", energyChart: "Enerji kullanımı", energyAlt: "Son 100 saniyenin enerji kullanımı, alan grafiği", airByRoom: "Odaların havası", airLimit: "Çizgi 1.000 ppm uyarı sınırını gösterir.",
    duty: "Görevde", openTasks: "Açık temizlik görevi", staffPay: "Aylık personel maaşı", role: "Görev", place: "Çalışma yeri", leave: "İzne ayır", cleaning2: "Temizlik görevleri", assignTitle: "Temizlik görevi ver", cleaner: "Görevli", assign: "Görevi ver",
    stockTitle: "Stok durumu", med: "İlaç", supply: "Tıbbi malzeme", min: "alt sınır", order: "Sipariş ver", orderLow: "Azalanların tümünü sipariş et", shipsTitle: "Sevkiyatlar", lowCount: "Alt sınırın altında", shipCount: "Bekleyen sevkiyat", spent: "Bu ay teslim alınan", ok: "Yeterli",
    staffCost: "Personel maaşları", supplyCost: "İlaç ve malzeme", months: ["Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"], monthsTitle: "Son altı ay", earned: "Gelir", paid: "Gider", tabsLabel: "Panel bölümleri",
    stats: ["Açık oda", "Bekleyen", "Muayenede", "Randevu"], scenes: ["Sabah açılışı", "Öğle arası", "Kapanış"], sceneTitle: "Akıllı senaryolar", play: "Günü canlandır", stop: "Durdur",
    lights: "Oda ışıkları", on: "Açık", off: "Kapalı", door: "Giriş kapısı", locked: "Kilitli", unlocked: "Açık", unlock: "Kilitsiz", climate: "Klima", cooler: "Sıcaklığı azalt", warmer: "Sıcaklığı artır",
    energy: "Anlık tüketim (temsili)", log: "Olay günlüğü", empty: "Henüz bir işlem yok.",
    free: "Müsait", busy: "Muayenede", waiting: "Bekliyor", done: "Tamamlandı", start: "Muayeneyi başlat", finish: "Muayeneyi bitir",
    salary: "Aylık maaş", shift: "Vardiya", exp: "Deneyim", years: "yıl", room: "Oda",
    search: "Hasta ara", none: "Eşleşen hasta yok.", age: "yaş", file: "Hasta dosyası", blood: "Kan grubu", complaint: "Şikâyet", last: "Son ziyaret", doctor: "Doktor", insurance: "Sigorta", pulse: "Nabız", pressure: "Tansiyon",
    income: "Aylık gelir (temsili)", rest: "Maaş sonrası kalan", byDoctor: "Maaş dağılımı", sample: "Kişiler, maaşlar ve sağlık bilgileri tamamen uydurmadır.",
  },
  en: {
    adds: { doctor: "Add doctor", staff: "Add staff", patient: "Add patient", visit: "Add appointment" },
    blinds: "Blinds open", purifier: "Air purifier", music: "Background music", lock: "Room lock", clean: "Request cleaning", cleaning: "Cleaning requested", deviceHint: "Tap a device to switch it on or off.",
    pause: "Pause live data", resume: "Resume live data",
    enter: "Step into the room", zoom: "Enlarge photo", close: "Close", heatCost: "Heating / month", lightCost: "Lighting / month",
    expenses: "Monthly expenses", salaries: "Doctor salaries", heating: "Heating", lighting: "Lighting", totalCost: "Total expenses", net: "Left over", costNote: "Heating and lighting update as you change room settings.",
    rooms: "Rooms", roomLight: "Room light", level: "Brightness", target: "Target temperature", now: "Measured", humidity: "Humidity", co2: "CO₂", vent: "Ventilate", venting: "Ventilating…", airGood: "Good air", airMid: "Fair", airBad: "Ventilate now", devices: "Connected devices", empty2: "Empty", inUse: "Occupied",
    modes: ["Light", "Temperature", "Air quality"], modeLabel: "Map view", legend: [["dark", "bright"], ["17 °C", "28 °C"], ["fresh", "stuffy"]], building: "Whole building", photoAlt: "room image",
    tabs: ["Overview", "Clinic", "Doctors", "Staff", "Patients", "Examinations", "Supplies", "Finance", "Automation"], ids: ["overview", "clinic", "doctors", "staff", "patients", "exams", "supplies", "finance", "systems"],
    roomsTitle: "Room control", pickRoom: "Choose a room", energyChart: "Energy use", energyAlt: "Energy use over the last 100 seconds, area chart", airByRoom: "Air by room", airLimit: "The line marks the 1,000 ppm alert limit.",
    duty: "On duty", openTasks: "Open cleaning tasks", staffPay: "Monthly staff salaries", role: "Role", place: "Based in", leave: "Put on leave", cleaning2: "Cleaning tasks", assignTitle: "Assign cleaning", cleaner: "Cleaner", assign: "Assign task",
    stockTitle: "Stock levels", med: "Medicine", supply: "Medical supply", min: "minimum", order: "Order", orderLow: "Order all low items", shipsTitle: "Deliveries", lowCount: "Below minimum", shipCount: "Pending deliveries", spent: "Received this month", ok: "In stock",
    staffCost: "Staff salaries", supplyCost: "Medicine and supplies", months: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], monthsTitle: "Last six months", earned: "Income", paid: "Expenses", tabsLabel: "Panel sections",
    stats: ["Rooms lit", "Waiting", "In exam", "Appointments"], scenes: ["Morning opening", "Lunch break", "Closing"], sceneTitle: "Smart scenes", play: "Play a clinic day", stop: "Stop",
    lights: "Room lights", on: "On", off: "Off", door: "Entrance door", locked: "Locked", unlocked: "Open", unlock: "Unlocked", climate: "Climate", cooler: "Lower temperature", warmer: "Raise temperature",
    energy: "Current usage (illustrative)", log: "Activity log", empty: "No activity yet.",
    free: "Available", busy: "In exam", waiting: "Waiting", done: "Completed", start: "Start examination", finish: "Finish examination",
    salary: "Monthly salary", shift: "Shift", exp: "Experience", years: "years", room: "Room",
    search: "Search patients", none: "No matching patient.", age: "years old", file: "Patient file", blood: "Blood type", complaint: "Complaint", last: "Last visit", doctor: "Doctor", insurance: "Insurance", pulse: "Pulse", pressure: "Blood pressure",
    income: "Monthly income (illustrative)", rest: "Left after salaries", byDoctor: "Salary breakdown", sample: "All people, salaries and health data are fictional.",
  },
};

export function panel(lang, root, head) {
  const t = text[lang];
  const i = lang === "tr" ? 0 : 1;
  const money = (n) => new Intl.NumberFormat(i ? "en-GB" : "tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(n);
  const info = (pairs) => `<dl>${pairs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
  const where = (f, r) => `${FLOORS[f].short[i]}, ${FLOORS[f].rooms[r][i]}`;
  const sw = (label, on, off, attr, name = "") =>
    `<button class="switch" type="button" ${attr} data-on="${on}" data-off="${off}" aria-pressed="false"><span>${name ? icon(name) : ""}${label}</span><span data-state>${off}</span></button>`;
  const face = (name) => `<span class="face initials" aria-hidden="true">${name.split(" ").map((p) => p[0]).join("")}</span>`;
  const kpi = (id, value, label, tag = "li") => `<${tag} class="stat"><strong id="${id}">${value}</strong><span>${label}</span></${tag}>`;
  const allRooms = FLOORS.flatMap((fl, f) => fl.rooms.map((name, r) => [f, r, name[i]]));

  // Finans kalemleri: [kimlik, ad, tutar]
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  const used = ROOMS.flat().map(([on, level]) => roomCost(22, on, level));
  const costs = [["doctors", t.salaries, sum(DOCTORS.map((d) => d[4]))], ["staff", t.staffCost, sum(STAFF.map((p) => p[4]))], ["supplies", t.supplyCost, SUPPLIES_SPENT], ...COSTS.map((c, n) => ["c" + n, c[i], c[2]]), ["heat", t.heating, sum(used.map((c) => c.heat))], ["light", t.lighting, sum(used.map((c) => c.light))]];
  const total = sum(costs.map((c) => c[2]));
  const percent = (n) => (n / total).toLocaleString(i ? "en" : "tr", { style: "percent", maximumFractionDigits: 1 });
  const history = [[1985, 1788], [1960, 1812], [2070, 1820], [2140, 1851], [2205, 1884], [INCOME / 1000, Math.round(total / 1000)]];

  const headed = (n, kind) => `<div class="viewhead"><h2 class="big-title">${t.tabs[n]}</h2><button class="btn" type="button" data-add="${kind}">${t.adds[kind]}</button><p class="reply" role="status"></p></div>`;

  const views = [
    // Genel bakis
    `<div class="overhead"><div><h2 class="big-title">${t.tabs[0]}</h2><p class="live-line" data-live-status>${i ? "Now 5/8 rooms lit · Stuffiest: Waiting Area, 1,080 ppm" : "Şu an 5/8 oda aydınlık · En ağır hava: Bekleme Alanı, 1.080 ppm"}</p>
<button class="live-btn" type="button" data-live data-pause="${t.pause}" data-resume="${t.resume}"><i aria-hidden="true"></i><span>${t.pause}</span></button></div>
<ul class="stats">${score(lang)}${kpi("stat-lit", "0/8", t.stats[0])}${kpi("stat-wait", VISITS.length, t.stats[1])}${kpi("stat-exam", 0, t.stats[2])}${kpi("stat-total", VISITS.length, t.stats[3])}</ul></div>
<div class="bento">${command(lang, root)}
<div class="b-assistant">${assistant(lang)}</div>
<section class="card b-energy" aria-labelledby="energy-title"><div class="cardhead"><h3 id="energy-title">${t.energyChart}</h3><p class="readout" id="kw">${i ? "0.3" : "0,3"} kW</p></div>
<div class="chart"><svg id="energy" viewBox="0 0 600 200" preserveAspectRatio="none" role="img" aria-label="${t.energyAlt}"></svg><output id="energy-tip" aria-hidden="true"></output></div>
${split(lang)}</section>
<section class="card b-log" aria-labelledby="log-title"><h3 id="log-title">${t.log}</h3><ul id="log" class="log" aria-live="polite"><li data-empty class="muted">${t.empty}</li></ul></section></div>`,
    // Klinik: oda secici + buyuk kontroller
    `<h2 class="big-title">${t.roomsTitle}</h2>
<div class="roomlist" role="group" aria-label="${t.pickRoom}">${allRooms.map(([f, r, name], n) => `<button type="button" data-at="${f}" data-room="${r}" aria-pressed="${n === 0}"><img src="${root}assets/rooms/${f}-${r}-s.webp" alt="" width="96" height="64" loading="lazy"><strong>${name}</strong><span></span></button>`).join("")}</div>
<div class="control"><div class="map"><div class="modes seg" role="group" aria-label="${t.modeLabel}">${["light", "temp", "air"].map((m, n) => `<button type="button" data-mode="${m}" data-from="${t.legend[n][0]}" data-to="${t.legend[n][1]}" aria-pressed="${n === 0}">${t.modes[n]}</button>`).join("")}</div>
${plan(lang, root)}
<p class="legend" id="legend" data-mode="light"><span>${t.legend[0][0]}</span><i></i><span>${t.legend[0][1]}</span></p></div>
<section class="roomcard" aria-labelledby="room-name" data-good="${t.airGood}" data-mid="${t.airMid}" data-bad="${t.airBad}" data-empty="${t.empty2}" data-used="${t.inUse}" data-alt="${t.photoAlt}">
<div class="card c-photo"><button type="button" class="zoom" data-zoom aria-label="${t.zoom}"><img id="room-img" src="${root}assets/rooms/0-0.webp" alt="${FLOORS[0].rooms[0][i]} ${t.photoAlt}" width="1440" height="960" loading="lazy"></button>
<div class="roomhead"><h3 id="room-name">${FLOORS[0].rooms[0][i]}</h3><p class="badge" id="room-use">${t.empty2}</p></div><button class="btn" type="button" data-enter>${t.enter}</button></div>
<div class="card c-temp"><div class="cardhead"><label for="target">${t.target}</label><p class="muted">${t.now} <strong id="s-temp"></strong></p></div><output class="readout" id="target-out" for="target"></output>
<div class="ruler"><input id="target" type="range" min="17" max="28" step="0.5" value="22"><i aria-hidden="true"></i><p aria-hidden="true"><span>17°</span><span>20°</span><span>23°</span><span>28°</span></p></div></div>
<div class="card c-light"><label for="level">${t.level}</label><div class="dial"><svg viewBox="0 0 200 112" aria-hidden="true"><path class="rail" pathLength="100" d="M16 100a84 84 0 0 1 168 0"/><path class="fill" pathLength="100" d="M16 100a84 84 0 0 1 168 0"/></svg><output class="readout" id="level-out" for="level"></output><input id="level" type="range" min="10" max="100" step="5" value="${ROOMS[0][0][1]}"></div>
${sw(t.roomLight, t.on, t.off, "data-light", "light")}</div>
<div class="card c-switches">${sw(t.purifier, t.on, t.off, 'data-toggle="purifier"', "purifier")}${sw(t.music, t.on, t.off, 'data-toggle="music"', "music")}${sw(t.lock, t.locked, t.unlock, 'data-toggle="lock"', "lock")}
<div class="range"><label for="blinds">${t.blinds}</label><output id="blinds-out" for="blinds"></output><input id="blinds" type="range" min="0" max="100" step="10" value="70"></div></div>
<div class="card c-air"><div class="cardhead"><h4>${t.modes[2]}</h4><p class="badge" id="s-air"></p></div><p class="readout" id="s-co2"></p><div class="airbar" aria-hidden="true"></div><p class="muted">${t.humidity} <strong id="s-hum"></strong></p>
<button class="btn btn--ghost" type="button" data-vent-room data-idle="${t.vent}" data-run="${t.venting}">${t.vent}</button></div>
<div class="card c-more"><h4>${t.devices}</h4><p class="hint">${t.deviceHint}</p><ul class="devices" id="room-devices"></ul>
<dl class="sensors"><div><dt>${t.heatCost}</dt><dd id="c-heat"></dd></div><div><dt>${t.lightCost}</dt><dd id="c-light"></dd></div></dl>
<button class="btn btn--ghost" type="button" data-clean data-idle="${t.clean}" data-done="${t.cleaning}">${t.clean}</button></div></section></div>`,

    // Doktorlar
    `${headed(2, "doctor")}${live(lang, root, "doctors")}<ul class="people">${DOCTORS.map(([name, spec, f, r, salary, shift, years], n) => `<li class="card" data-at="${f}-${r}">${portrait(root, "d", n, name, "face")}<h3>${name}</h3><p class="muted">${spec[i]}</p><p class="badge" data-doctor="${n}">${t.free}</p>
${info([[t.salary, money(salary)], [t.shift, shift], [t.exp, `${years} ${t.years}`], [t.room, where(f, r)]])}</li>`).join("")}</ul>`,

    // Personel
    `${headed(3, "staff")}${live(lang, root, "staff")}<ul class="stats three">${kpi("duty-count", `${STAFF.length}/${STAFF.length}`, t.duty)}${kpi("task-count", 0, t.openTasks)}${kpi("staff-pay", money(costs[1][2]), t.staffPay)}</ul>
<div class="split"><section class="card" aria-labelledby="crew"><h3 id="crew">${t.tabs[3]}</h3><ul class="staff">${STAFF.map(([name, role, , shift, salary, [f, r]]) => `<li data-staff>${face(name)}<div class="who"><h4>${name}</h4><p class="muted">${role[i]}</p></div><p class="badge">${t.duty}</p>
<dl><div><dt>${t.shift}</dt><dd>${shift}</dd></div><div><dt>${t.salary}</dt><dd>${money(salary)}</dd></div><div><dt>${t.place}</dt><dd>${FLOORS[f].rooms[r][i]}</dd></div></dl><div class="acts"><button class="btn btn--ghost" type="button" data-duty>${t.leave}<span class="sr">: ${name}</span></button></div></li>`).join("")}</ul></section>
<div class="side"><form class="card adder" id="clean-form"><h3>${t.assignTitle}</h3><div><label for="clean-room">${t.room}</label><select id="clean-room">${allRooms.map(([f, r, name]) => `<option value="${f}-${r}">${name}</option>`).join("")}</select></div>
<div><label for="clean-who">${t.cleaner}</label><select id="clean-who"></select></div><button class="btn" type="submit">${t.assign}</button><p class="reply" role="status"></p></form>
<section class="card" aria-labelledby="tasks-title"><h3 id="tasks-title">${t.cleaning2}</h3><ul id="tasks" class="tasks"></ul></section></div></div>`,

    // Hastalar
    `${headed(4, "patient")}${live(lang, root, "patients")}<div class="field finder"><label for="search">${t.search}</label><input id="search" type="search" autocomplete="off"></div>
<ul class="people">${PATIENTS.map(([name, age, blood, complaint, last, d, ins, pulse, pressure], n) => `<li class="card" data-patient data-with="${d}" data-complaint="${complaint[i]}">${portrait(root, "p", n, name, "face")}<h3>${name}</h3><p class="muted">${age} ${t.age}, ${complaint[i]}</p>
<details><summary>${t.file}</summary>${info([[t.blood, blood], [t.complaint, complaint[i]], [t.pulse, pulse], [t.pressure, pressure], [t.doctor, DOCTORS[d][0]], [t.insurance, ins[i]], [t.last, last]])}</details></li>`).join("")}</ul>
<p id="none" role="status" hidden>${t.none}</p>`,

    // Muayeneler
    `${headed(5, "visit")}${live(lang, root, "exams")}<ul class="rows">${VISITS.map(([time, p, d]) => `<li class="card row" data-visit data-doc="${d}" data-at="${DOCTORS[d][2]}-${DOCTORS[d][3]}" data-status="waiting"><span class="time">${time}</span>${portrait(root, "p", p, PATIENTS[p][0], "face small")}<h3>${PATIENTS[p][0]}</h3><p class="muted">${PATIENTS[p][3][i]}, ${DOCTORS[d][0]}, ${FLOORS[DOCTORS[d][2]].rooms[DOCTORS[d][3]][i]}</p><p class="badge">${t.waiting}</p><button class="btn" type="button">${t.start}</button></li>`).join("")}</ul>`,

    // Sevkiyat ve stok
    `<h2 class="big-title">${t.tabs[6]}</h2>${live(lang, root, "stock")}<ul class="stats three">${kpi("low-count", 0, t.lowCount)}${kpi("ship-count", 0, t.shipCount)}${kpi("spent", money(SUPPLIES_SPENT), t.spent)}</ul>
<div class="split"><section class="card" aria-labelledby="stock-title"><div class="cardhead"><h3 id="stock-title">${t.stockTitle}</h3><button class="btn" type="button" id="order-low">${t.orderLow}</button></div>
<ul class="stock">${STOCK.map(([name, unit, qty, min, goal, price, med]) => `<li data-stock><div class="who"><h4>${name[i]}</h4><p class="muted">${med ? t.med : t.supply}, ${money(price)}</p></div><p class="count"><strong class="qty">${qty}</strong> ${unit[i]}</p><div class="level" style="--v:${Math.min(qty / goal, 1).toFixed(2)};--min:${(min / goal).toFixed(2)}" aria-hidden="true"></div><p class="hint">${t.min} ${min}</p><p class="badge">${t.ok}</p><button class="btn btn--ghost" type="button">${t.order}<span class="sr">: ${name[i]}</span></button></li>`).join("")}</ul></section>
<section class="card side" aria-labelledby="ships-title"><h3 id="ships-title">${t.shipsTitle}</h3><ul id="ships" class="ships" aria-live="polite"></ul></section></div>`,

    // Finans
    `<h2 class="big-title">${t.tabs[7]}</h2>${live(lang, root, "finance")}<ul class="stats three">${kpi("money-income", money(INCOME), t.income)}${kpi("money-total", money(total), t.totalCost)}${kpi("money-net", money(INCOME - total), t.net)}</ul>
<div class="split"><section class="card expenses" aria-labelledby="costs-title"><h3 id="costs-title">${t.expenses}</h3><p class="muted">${t.costNote}</p>
<div class="stack" aria-hidden="true">${costs.map(([id, , v]) => `<i data-part="${id}" style="flex-grow:${(v / total).toFixed(4)}"></i>`).join("")}</div>
<ul class="bars">${costs.map(([id, name, v]) => `<li data-cost="${id}"><span>${name}</span><meter min="0" max="1500000" value="${v}" aria-label="${name}"></meter><strong>${money(v)} · ${percent(v)}</strong></li>`).join("")}</ul></section>
<div class="side"><section class="card" aria-labelledby="months-title"><h3 id="months-title">${t.monthsTitle}</h3><p class="keys"><span class="k-in">${t.earned}</span><span class="k-out">${t.paid}</span></p>
<ul class="months">${history.map(([a, b], n) => `<li><span class="cols" style="--a:${(a / 2400).toFixed(2)};--b:${(b / 2400).toFixed(2)}" aria-hidden="true"><i></i><i></i></span><span>${t.months[n]}</span><span class="sr">${t.earned} ${money(a * 1000)}, ${t.paid} ${money(b * 1000)}</span></li>`).join("")}</ul></section>
<section class="card" aria-labelledby="pay-title"><h3 id="pay-title">${t.byDoctor}</h3><ul class="bars" id="doctor-pay">${DOCTORS.map((d) => `<li><span>${d[0]}</span><meter min="0" max="300000" value="${d[4]}" aria-label="${d[0]}"></meter><strong>${money(d[4])}</strong></li>`).join("")}</ul></section></div></div>`,

    `<h2 class="big-title">${t.tabs[8]}</h2>${live(lang, root, "systems")}${rules(lang)}${smart(lang)}`,
  ];

  return `<div class="panel" data-panel data-busy="${t.busy}" data-free="${t.free}" data-done="${t.done}" data-finish="${t.finish}">
<div class="tabs" role="tablist" aria-label="${t.tabsLabel}">${t.tabs.map((label, n) => `<button type="button" role="tab" id="tab-${t.ids[n]}" aria-controls="${t.ids[n]}" data-other="${text[i ? "tr" : "en"].ids[n]}" aria-selected="${n === 0}">${icon(ICONS[n])}<span>${label}</span></button>`).join("")}</div>
<div class="desk"><div class="topbar"><div><h1>${head.h1}</h1><p class="muted">${head.lead}</p></div>
<div class="scenes" role="group" aria-label="${t.sceneTitle}">${t.scenes.map((s, n) => `<button class="btn btn--ghost" type="button" data-scene="${n}">${s}</button>`).join("")}</div>
${sw(t.door, t.unlocked, t.locked, "data-door", "lock")}<button class="btn" type="button" data-play data-start="${t.play}" data-stop="${t.stop}">${t.play}</button></div>
${views.map((html, n) => `<div class="view" role="tabpanel" id="${t.ids[n]}" aria-labelledby="tab-${t.ids[n]}" tabindex="0"${n ? " hidden" : ""}>${html}</div>`).join("\n")}
<p class="muted note">${t.sample}</p></div>
<dialog id="zoom" aria-labelledby="zoom-title"><img src="${BLANK}" alt="" width="960" height="640"><p id="zoom-title">${t.zoom}</p><form method="dialog"><button class="btn" type="submit">${t.close}</button></form></dialog></div>`;
}
