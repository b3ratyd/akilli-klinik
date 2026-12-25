// Demo paneli: Klinik, Doktorlar, Hastalar, Muayeneler. Tum veriler temsilidir.
import { clinicPlan } from "./plan.mjs";

const text = {
  tr: {
    scenes: ["Sabah açılışı", "Öğle arası", "Kapanış"], sceneTitle: "Akıllı senaryolar", play: "▶ Günü canlandır", stop: "■ Durdur", energy: "Anlık tüketim (temsili)", log: "Olay günlüğü", empty: "Henüz bir işlem yok.",
    tabs: ["Klinik", "Doktorlar", "Hastalar", "Muayeneler"], ids: ["klinik", "doktorlar", "hastalar", "muayeneler"], tabsLabel: "Panel bölümleri",
    stats: ["Açık oda", "Bekleyen", "Muayenede", "Bugünkü randevu"],
    lights: "Oda ışıkları", on: "Açık", off: "Kapalı", door: "Giriş kapısı", locked: "Kilitli", unlocked: "Açık", climate: "Klima", cooler: "Sıcaklığı azalt", warmer: "Sıcaklığı artır",
    hint: "Plandaki bir odaya dokunarak da ışığı açıp kapatabilirsiniz.",
    free: "Müsait", busy: "Muayenede", waiting: "Bekliyor", done: "Tamamlandı", start: "Muayeneyi başlat", finish: "Muayeneyi bitir",
    search: "Hasta ara", none: "Eşleşen hasta yok.", last: "Son ziyaret", sample: "Kişiler ve kayıtlar temsilidir.",
    specialties: ["Dahiliye", "Kardiyoloji", "Dermatoloji", "Aile hekimliği"],
    reasons: ["Genel kontrol", "Tansiyon takibi", "Cilt kontrolü", "Tahlil sonucu"],
  },
  en: {
    scenes: ["Morning opening", "Lunch break", "Closing"], sceneTitle: "Smart scenes", play: "▶ Play a clinic day", stop: "■ Stop", energy: "Current usage (illustrative)", log: "Activity log", empty: "No activity yet.",
    tabs: ["Clinic", "Doctors", "Patients", "Examinations"], ids: ["clinic", "doctors", "patients", "exams"], tabsLabel: "Panel sections",
    stats: ["Rooms lit", "Waiting", "In exam", "Appointments today"],
    lights: "Room lights", on: "On", off: "Off", door: "Entrance door", locked: "Locked", unlocked: "Open", climate: "Climate", cooler: "Lower temperature", warmer: "Raise temperature",
    hint: "You can also tap a room on the plan to switch its light.",
    free: "Available", busy: "In exam", waiting: "Waiting", done: "Completed", start: "Start examination", finish: "Finish examination",
    search: "Search patients", none: "No matching patient.", last: "Last visit", sample: "People and records are fictional.",
    specialties: ["Internal medicine", "Cardiology", "Dermatology", "Family medicine"],
    reasons: ["General check-up", "Blood pressure follow-up", "Skin check", "Test results"],
  },
};

const doctors = [["Dr. Elif Aksoy", "EA", "r1"], ["Dr. Mert Demir", "MD", "r2"], ["Dr. Selin Kurt", "SK", "r1"], ["Dr. Can Yıldız", "CY", "r2"]];
const visits = [["09:30", "Ayşe K.", 0, "r1"], ["10:00", "Mehmet T.", 1, "r2"], ["10:30", "Zeynep A.", 2, "r1"], ["11:15", "Ali R.", 3, "r2"]];
const patients = [["Ayşe K.", 34, "12.12.2026"], ["Mehmet T.", 58, "03.12.2026"], ["Zeynep A.", 27, "21.11.2026"], ["Ali R.", 45, "15.11.2026"], ["Fatma D.", 62, "02.11.2026"], ["Emre S.", 31, "28.10.2026"]];

export function panel(lang, content) {
  const t = text[lang];
  const rooms = content.rooms;
  const sw = (label, pressed, on, off, attr) =>
    `<button class="switch" type="button" ${attr} data-on="${on}" data-off="${off}" aria-pressed="${pressed}"><span>${label}</span><span data-state>${pressed ? on : off}</span></button>`;
  const lamp = (id, pressed) => sw(rooms[id], pressed, t.on, t.off, `data-room="${id}"`);
  const stats = ["lit", "wait", "exam", "total"].map((id, i) => `<li class="card stat"><strong id="stat-${id}">${[2, 4, 0, 4][i]}</strong><span>${t.stats[i]}</span></li>`);

  const scenes = [
    { rooms: ["r1", "r2", "office", "wait"], open: true, temp: 22 },
    { rooms: ["wait"], open: false, temp: 23 },
    { rooms: [], open: false, temp: 18 },
  ];

  const views = [
    `<div class="grid grid--12"><div class="col-8">${clinicPlan(content)}<p class="muted">${t.hint}</p>
<div class="card energy"><p>${t.energy}: <strong id="kw">1,7 kW</strong></p><meter min="0" max="4" low="1.5" high="2.8" optimum="0" value="1.7" aria-label="${t.energy}"></meter></div>
<div class="card"><h2 class="h3">${t.log}</h2><ul id="log" class="log" aria-live="polite"><li data-empty class="muted">${t.empty}</li></ul></div></div>
<div class="col-4 switches"><h2>${t.lights}</h2>${lamp("r1", true)}${lamp("r2", false)}${lamp("wait", true)}${lamp("office", false)}
${sw(t.door, false, t.unlocked, t.locked, "data-door")}
<h2>${t.climate}</h2><div class="card temp"><button class="btn btn--ghost" type="button" data-temp="-1" aria-label="${t.cooler}">−</button>
<output id="temp" data-value="22" data-label="${t.climate}">22 °C</output><button class="btn btn--ghost" type="button" data-temp="1" aria-label="${t.warmer}">+</button></div></div></div>`,
    `<h2>${t.tabs[1]}</h2><ul class="grid cards">${doctors.map(([name, initials, r], i) => `<li class="card person-card"><span class="avatar" aria-hidden="true">${initials}</span><h3>${name}</h3><p class="muted">${t.specialties[i]} · ${rooms[r]}</p><p class="badge" data-doctor="${i}">${t.free}</p></li>`).join("")}</ul>`,
    `<h2>${t.tabs[2]}</h2><div class="field"><label for="search">${t.search}</label><input id="search" type="search" autocomplete="off"></div>
<ul class="rows">${patients.map(([name, age, date]) => `<li class="card row" data-patient><span class="avatar" aria-hidden="true">${name[0]}</span><h3>${name}</h3><p class="muted">${age} · ${t.last}: ${date}</p></li>`).join("")}</ul>
<p id="none" role="status" hidden>${t.none}</p>`,
    `<h2>${t.tabs[3]}</h2><ul class="rows">${visits.map(([time, name, d, r], i) => `<li class="card row" data-visit="${i}" data-doc="${d}" data-in="${r}" data-status="waiting"><span class="time">${time}</span><h3>${name}</h3><p class="muted">${t.reasons[i]} · ${doctors[d][0]} · ${rooms[r]}</p><p class="badge">${t.waiting}</p><button class="btn" type="button">${t.start}</button></li>`).join("")}</ul>`,
  ];

  return `<div class="wrap panel" data-panel data-busy="${t.busy}" data-free="${t.free}" data-done="${t.done}" data-finish="${t.finish}">
<ul class="grid stats">${stats.join("")}</ul>
<div class="scenes" role="group" aria-label="${t.sceneTitle}">${scenes.map((scene, i) => `<button class="btn btn--ghost" type="button" data-scene='${JSON.stringify(scene)}'>${t.scenes[i]}</button>`).join("")}<button class="btn" type="button" data-play data-start="${t.play}" data-stop="${t.stop}" aria-pressed="false">${t.play}</button></div>
<div class="tabs" role="tablist" aria-label="${t.tabsLabel}">${t.tabs.map((label, i) => `<button type="button" role="tab" id="tab-${t.ids[i]}" aria-controls="${t.ids[i]}" aria-selected="${i === 0}">${label}</button>`).join("")}</div>
${views.map((html, i) => `<div class="view" role="tabpanel" id="${t.ids[i]}" aria-labelledby="tab-${t.ids[i]}" tabindex="0">${html}</div>`).join("\n")}
<p class="muted">${t.sample}</p></div>`;
}
