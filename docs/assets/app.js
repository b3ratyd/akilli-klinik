import { FLOORS, DOCTORS, ROOMS, DEVICES, ROOM_KIND, COSTS, INCOME, roomCost } from "./data.js";
import "./smart.js";
import "./fx.js";
import { initAssistant } from "./assistant.js";
import { initManage } from "./manage.js";
import { createOps } from "./ops.js";
import { initCharts } from "./charts.js";
import { initCommand } from "./command.js";
import { createPlan } from "./plan.js";
import { number, percent as share, lira, clock as hm } from "./format.js";

const lang = document.documentElement.lang;
const li = lang === "tr" ? 0 : 1;
const moving = !matchMedia("(prefers-reduced-motion: reduce)").matches;
const all = (s) => [...document.querySelectorAll(s)];
const one = (s) => document.querySelector(s);

// Mobil menu: ac/kapat, Esc ile kapat
const burger = one(".burger");
const nav = one(".nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
}
burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); burger.focus(); }
});

// Ust menudeki panel bolumune tiklayinca mobil menu kapanir
all("[data-section]").forEach((a) => a.addEventListener("click", () => setMenu(false)));

// Klinigin durumu; bina gorunumu buradan beslenir
const state = {
  rooms: ROOMS.map((list) => list.map(([on, level, temp, hum, co2]) => ({ on: !!on, level, temp, target: 22, hum, co2, vent: 0, blinds: 70, purifier: false, music: false, lock: false, clean: false, dirty: false, off: new Set() }))),
  mode: "light", close: false, room: 0, floor: -1, door: true, paused: false, clock: 540, waiting: 4,
  busy: one("[data-panel]") ? [] : [[0, 1], [1, 0]], // ana sayfadaki binada iki muayene suruyor
};
const ops = createOps({ lang, state });
// Oda dolu mu: muayene surer ya da acik klinikte bekleyen hasta veya personel vardir
const examIn = (f, r) => state.busy.some(([a, b]) => a === f && b === r);
const crowded = (f, r) => examIn(f, r) || (f === 0 && r === 2 && state.door && state.waiting > 0);
const used = (f, r) => crowded(f, r) || (state.door && ops.inside(f, r));
const ledger = { doctors: DOCTORS.reduce((s, d) => s + d[4], 0) }; // doktor maaslari toplami
// Panel varsa asagida daha genis bir guncelleme ve kapi kontrolu baglanir
let refreshAll = null, lockDoor = null;
const shown = () => Math.max(state.floor, 0);
let clinic = null;
// Muayenesi surmeyen odalar: toplu isik komutu yalniz bunlari kapatir
const loose = () => state.rooms.flatMap((list, f) => list.filter((_, r) => !examIn(f, r)));
const sync = () => {
  if (!clinic) return;
  const lights = one("[data-all]");
  if (lights) lights.textContent = loose().some((r) => r.on) ? lights.dataset.off : lights.dataset.on;
  clinic.setRooms(state.rooms, state.mode, clinic === solid ? null : [shown(), state.room]);
};
const syncPeople = () => {
  if (!clinic) return;
  clinic.setPeople(state.busy, state.busy, state.door ? state.waiting : 0); // doktor, muayenesi suren odada gorunur
  clinic.setDoor(state.door);
};

// Bina gorunumu hazir gorsellerden kurulur, 3D hesap yapilmaz (plan.js)
const stage = one(".stage");
let flat = null, solid = null;
function building() {
  if (!stage) return null;
  if (!flat) {
    clinic = flat = createPlan(stage, { lang, onPick: (floor, room) => {
      const again = state.floor === floor && state.room === room; // secili odaya yeniden dokununca iceri girilir
      state.room = room;
      if (again) enterRoom(); else selectFloor(floor);
    } });
    sync();
    syncPeople();
  }
  return Promise.resolve(clinic);
}
if (stage) {
  building();
  all("[data-turn]").forEach((b) => b.addEventListener("click", () => clinic.turn(Number(b.dataset.turn))));
  all("[data-floor]").forEach((b) => b.addEventListener("click", () => selectFloor(Number(b.dataset.floor))));
}
// Dondurulebilen 3D model: Three.js ancak bu dugmeye basilinca yuklenir
one("[data-solid]")?.addEventListener("click", async (e) => {
  const b = e.currentTarget, hint = stage.querySelector(".turn span"), tap = hint.dataset.tap ??= hint.textContent, on = !stage.classList.contains("is-3d");
  setClose(false);
  if (on && !solid) {
    b.disabled = true;
    b.textContent = b.dataset.wait;
    await new Promise((ok) => setTimeout(ok, 60)); // yazi once ekrana gelsin
    solid = await import("./clinic3d.js").then(async ({ createClinic }) => {
      const made = await createClinic(stage.querySelector(".canvas"), JSON.parse(stage.dataset.names), { lang, calm: !moving, onPick: (floor, room) => { if (room !== null) state.room = room; selectFloor(floor); } });
      made.setFloor(state.floor);
      made.setRooms(state.rooms, state.mode, null);
      await made.ready;
      return made;
    }).catch(() => null); // WebGL yoksa gorsel kalir
    b.disabled = false;
    if (!solid) return void (b.hidden = true);
  }
  clinic = on ? solid : flat;
  clinic.setFloor(state.floor);
  stage.classList.toggle("is-3d", on);
  b.textContent = on ? b.dataset.close : b.dataset.open;
  hint.textContent = on ? b.dataset.hint : tap;
  hint.hidden = false;
  all("[data-turn]").forEach((x) => { x.hidden = !on; x.disabled = false; });
  sync();
  syncPeople();
});
const exit = one("[data-exit]");
const setClose = (close) => { state.close = close; if (exit) exit.hidden = !close; };
function enterRoom() {
  if (state.floor < 0) selectFloor(0);
  setClose(true);
  building().then((c) => c?.enter(shown(), state.room));
}
exit?.addEventListener("click", () => selectFloor(shown()));
function selectFloor(floor) {
  setClose(false);
  state.floor = floor;
  all("[data-floor]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.floor) === floor)));
  building().then((c) => { c?.setFloor(floor); sync(); });
  paintRooms();
}

const money = (n) => lira(n, lang);
// Finans: isitma ve aydinlatma oda ayarlarindan hesaplanir
function paintCosts() {
  const box = one(".expenses");
  if (!box) return;
  const sum = { doctors: ledger.doctors, staff: ops.payroll(), supplies: ops.spent(), heat: 0, light: 0 };
  COSTS.forEach((c, n) => (sum["c" + n] = c[2]));
  state.rooms.flat().forEach((r) => { const c = roomCost(r.target, r.on, r.level); sum.heat += c.heat; sum.light += c.light; });
  const total = Object.values(sum).reduce((a, b) => a + b, 0);
  for (const [id, value] of Object.entries(sum)) {
    const row = box.querySelector(`[data-cost="${id}"]`);
    row.querySelector("meter").value = value;
    box.querySelector(`[data-part="${id}"]`).style.flexGrow = value / total;
    row.querySelector("strong").textContent = money(value) + " · " + share(value / total * 100, lang, 1);
  }
  const month = one(".months li:last-child"); // icinde bulunulan ay da guncellenir
  month.querySelector(".cols").style.setProperty("--b", (total / 2400000).toFixed(2));
  month.querySelector(".sr").textContent = `${one(".k-in").textContent} ${money(INCOME)}, ${one(".k-out").textContent} ${money(total)}`;
  one("#money-total").textContent = money(total);
  one("#money-net").textContent = money(INCOME - total);
}

// Oda listesi ve secili odanin karti
const setSwitch = (button, on) => {
  button.setAttribute("aria-pressed", String(on));
  button.querySelector("[data-state]").textContent = on ? button.dataset.on : button.dataset.off;
};
const num = (n, digits = 1) => number(n, lang, digits);
const percent = (n) => share(n, lang);
const airLevel = (co2) => (co2 < 800 ? "good" : co2 < 1000 ? "mid" : "bad");
function paintRooms() {
  const card = one(".roomcard");
  if (!card) return;
  const f = shown(), r = state.room, room = state.rooms[f][r], name = FLOORS[f].rooms[r][li];
  const text = (id, value) => { const el = document.getElementById(id); if (el.textContent !== value) el.textContent = value; };
  all("[data-room]").forEach((b) => {
    const bf = Number(b.dataset.at), n = Number(b.dataset.room), it = state.rooms[bf][n];
    b.setAttribute("aria-pressed", String(bf === f && n === r));
    b.classList.toggle("lit", it.on);
    b.classList.toggle("stuffy", airLevel(it.co2) === "bad");
    b.querySelector("span").textContent = num(it.temp) + "°, " + number(it.co2, lang) + " ppm";
  });
  text("room-name", name);
  const src = one("#room-img").getAttribute("src").replace(/\d-\d\.webp$/, f + "-" + r + ".webp");
  if (one("#room-img").getAttribute("src") !== src) { one("#room-img").src = src; one("#room-img").alt = name + " " + card.dataset.alt; }
  one("#room-img").classList.toggle("dim", !room.on);
  const occupied = used(f, r);
  text("room-use", occupied ? card.dataset.used : card.dataset.empty);
  one("#room-use").classList.toggle("is-busy", occupied);
  setSwitch(one("[data-light]"), room.on);
  one(".dial").style.setProperty("--v", room.on ? room.level : 0);
  one(".ruler").style.setProperty("--v", (room.target - 17) / 11);
  one(".airbar").style.setProperty("--v", Math.min(Math.max((room.co2 - 400) / 1000, 0), 1));
  one(".airbar").dataset.air = airLevel(room.co2);
  one("#level").value = room.level; one("#level").disabled = !room.on; text("level-out", percent(room.level));
  one("#target").value = room.target; text("target-out", num(room.target) + "°");
  text("s-temp", num(room.temp) + " °C"); text("s-hum", percent(room.hum)); text("s-co2", number(room.co2, lang) + " ppm");
  const air = airLevel(room.co2);
  text("s-air", card.dataset[air]);
  one("#s-air").classList.toggle("is-busy", air !== "good");
  const vent = one("[data-vent-room]");
  vent.disabled = room.vent > 0;
  vent.textContent = room.vent > 0 ? vent.dataset.run : vent.dataset.idle;
  const cost = roomCost(room.target, room.on, room.level);
  text("c-heat", money(cost.heat)); text("c-light", money(cost.light));
  paintCosts();
  one("#blinds").value = room.blinds; text("blinds-out", percent(room.blinds));
  all("[data-toggle]").forEach((b) => setSwitch(b, room[b.dataset.toggle]));
  const clean = one("[data-clean]");
  clean.disabled = room.clean;
  clean.textContent = room.clean ? clean.dataset.done : clean.dataset.idle;
  const list = DEVICES[ROOM_KIND[f][r]][li];
  const ul = one("#room-devices");
  if (ul.dataset.list !== list.join("|")) {
    ul.dataset.list = list.join("|");
    ul.replaceChildren(...list.map((d, n) => {
      const item = document.createElement("li");
      const b = Object.assign(document.createElement("button"), { type: "button", textContent: d });
      b.dataset.device = n;
      item.append(b);
      return item;
    }));
  }
  ul.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(!room.off.has(Number(b.dataset.device)))));
}

// Ana sayfa: tum isiklar
const allLights = one("[data-all]");
if (allLights) {
  allLights.addEventListener("click", () => {
    const on = !loose().some((r) => r.on); // yanan oda varsa kapatir, yoksa acar
    loose().forEach((r) => (r.on = on));
    building()?.then(sync);
  });
}

// Demo paneli
const panel = one("[data-panel]");
if (panel) {
  const set = (id, value) => (document.getElementById(id).textContent = value);
  const door = one("[data-door]");
  state.door = true; // gun icinde kapi acik baslar
  setSwitch(door, true);

  // Bolumlerin canli sahneleri ilk acilista yuklenir (Genel Bakis ve Klinik haric)
  let live = null, wantLive = null, openView = null;
  const wakeLive = (id) => {
    openView = id;
    if (live) return live.open(id);
    if (document.querySelector(`#${id} [data-lv]`)) wantLive ??= import("./panel-live.js").then((m) => { live = m.initLive({ lang, state, ops, visits, ledger, money, num, moving, log, panel, refresh: update, used, newDay: () => newDay() }); live.open(openView); });
  };

  // Sekmeler: tiklama, ok tuslari ve adres cubugundaki #bolum
  const tabs = all('[role="tab"]');
  const langLink = one(".nav a[hreflang]");
  const langPage = langLink.getAttribute("href");
  const clinicTab = tabs[1];
  const show = (tab) => {
    const same = tab.getAttribute("aria-selected") === "true" && !document.getElementById(tab.getAttribute("aria-controls")).hidden;
    if (!same) paintTabs(tab); // bolumler CSS ile sirayla belirir
    // Once bolum gorunur, canli sahnesi hemen ardindan kurulur: basisa aninda tepki verilir
    requestAnimationFrame(() => setTimeout(() => { if (tab.getAttribute("aria-selected") === "true") wakeLive(tab.getAttribute("aria-controls")); }));
    tab.scrollIntoView({ block: "nearest", inline: "center" });
  };
  // Asagi kaydirilmisken bolum degisince yeni bolum basligindan baslar
  const toTop = (tab) => {
    const view = document.getElementById(tab.getAttribute("aria-controls"));
    const bar = tab.parentElement.getBoundingClientRect();
    const sticky = bar.width > innerWidth / 2 ? bar.height + 88 : 104; // telefonda sekmeler ustte, genis ekranda yandadir
    const top = view.getBoundingClientRect().top + scrollY - sticky;
    if (scrollY > top) scrollTo({ top, behavior: "instant" });
  };
  const paintTabs = (tab) => tabs.forEach((t) => {
    if (t === tab) langLink.href = langPage + "#" + t.dataset.other; // dil degisince ayni bolum acilir
    t.setAttribute("aria-selected", String(t === tab));
    t.tabIndex = t === tab ? 0 : -1;
    const id = t.getAttribute("aria-controls");
    document.getElementById(id).hidden = t !== tab;
    one(`[data-section="${id}"]`)?.toggleAttribute("data-current", t === tab);
  });
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => { show(tab); toTop(tab); history.replaceState(null, "", location.pathname + "#" + tab.getAttribute("aria-controls")); });
    tab.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      show(next);
      toTop(next);
      next.focus({ preventScroll: true });
    });
  });
  const fromHash = () => tabs.find((t) => t.getAttribute("aria-controls") === location.hash.slice(1));
  // Ana sayfadaki oda kartindan gelindiyse o oda secili acilir
  const wanted = new URLSearchParams(location.search).get("oda")?.match(/^([01])-([0-3])$/);
  if (wanted) { state.floor = Number(wanted[1]); state.room = Number(wanted[2]); all("[data-floor]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.floor === wanted[1]))); }
  show(fromHash() || tabs[0]);
  // Adresteki #bolum ile gelince sayfa ustten baslar, bolumun cevresinde odak cizgisi kalmaz
  if (fromHash()) addEventListener("load", () => requestAnimationFrame(() => { if (document.activeElement?.matches(".view")) document.activeElement.blur(); scrollTo({ top: 0, behavior: "instant" }); }), { once: true });
  addEventListener("hashchange", () => { const tab = fromHash(); if (tab) { show(tab); scrollTo({ top: 0 }); setMenu(false); } });

  const log = (message, kind = "user") => {
    const item = document.createElement("li");
    item.className = "log-" + kind;
    const time = document.createElement("time");
    time.textContent = hm(state.clock);
    item.append(time, Object.assign(document.createElement("span"), { textContent: message }));
    const list = document.getElementById("log");
    list.querySelector("[data-empty]")?.remove();
    list.prepend(item);
    while (list.children.length > 7) list.lastChild.remove();
  };

  addEventListener("clinic-note", (e) => log(e.detail, "alert")); // otomasyon kartlari (smart.js)
  const charts = initCharts({ lang, state, moving });
  // Temsili enerji hesabi ve sayaclar
  const update = () => {
    const rooms = state.rooms.flat();
    const total = (part) => rooms.reduce((sum, r) => sum + part(r), 0);
    const parts = [0.3 + rooms.length * 0.12, total((r) => (r.on ? r.level * 0.003 : 0)), total((r) => Math.abs(r.target - r.temp) * 0.15), total((r) => (r.vent > 0 ? 0.2 : 0))];
    const kw = parts.reduce((a, b) => a + b, 0);
    center.count(one("#stat-lit"), rooms.filter((r) => r.on).length, (v) => `${Math.round(v)}/${rooms.length}`);
    center.count(one("#kw"), kw, (v) => num(v) + " kW");
    parts.forEach((v, n) => { one(`[data-kw="${n}"]`).style.flexGrow = v; one(`[data-kwout="${n}"]`).textContent = num(v); });
    const waitAir = Math.round(state.rooms[0][2].co2), airTag = one("#air-state"), airVent = one("[data-vent]");
    set("co2", number(waitAir, lang) + " ppm");
    airTag.textContent = waitAir > 1000 ? airTag.dataset.bad : airTag.dataset.ok;
    airTag.classList.toggle("is-busy", waitAir > 1000);
    one("#co2-bar").style.setProperty("--v", Math.min((waitAir - 400) / 1000, 1));
    one("#co2-bar").classList.toggle("is-bad", waitAir > 1000);
    airVent.disabled = state.rooms[0][2].vent > 0;
    center.paint();
    state.kw = kw;
    ops.paint();
    charts.paint();
    paintRooms();
    paintVisits();
    sync();
    live?.paint();
  };
  refreshAll = update;
  // Kaydirici surerken ekran karesi basina bir kez guncellenir
  let due = 0;
  const soon = () => { due ||= requestAnimationFrame(() => { due = 0; update(); }); };
  lockDoor = (open) => { setDoor(open); syncPeople(); };
  const setDoor = (open) => {
    if (open === state.door) return;
    state.door = open;
    setSwitch(door, open);
    log(door.querySelector("span").textContent + ": " + (open ? door.dataset.on : door.dataset.off));
  };
  const roomName = () => FLOORS[shown()].short[li] + " " + FLOORS[shown()].rooms[state.room][li];
  const current = () => state.rooms[shown()][state.room];
  all("[data-room]").forEach((b) => b.addEventListener("click", () => {
    const f = Number(b.dataset.at), inside = state.close;
    state.room = Number(b.dataset.room);
    if (state.floor !== f) selectFloor(f); else { paintRooms(); building().then(sync); }
    if (inside) enterRoom();
  }));
  one("[data-vent]").addEventListener("click", () => { state.rooms[0][2].vent = 6; log(FLOORS[0].rooms[2][li] + ": " + one("[data-vent]").textContent); update(); });
  const openRoom = (f, r) => { show(clinicTab); one(`.roomlist [data-at="${f}"][data-room="${r}"]`).click(); scrollTo({ top: 0 }); clinicTab.focus({ preventScroll: true }); };
  const center = initCommand({ lang, state, ops, used, log, refresh: update, openRoom, moving, setSwitch });
  one("[data-enter]").addEventListener("click", () => {
    enterRoom();
    stage.scrollIntoView({ block: "center" });
    building().then(sync);
  });
  const dialog = one("#zoom");
  one("[data-zoom]").addEventListener("click", () => {
    const img = one("#room-img");
    dialog.querySelector("img").src = img.src;
    dialog.querySelector("img").alt = img.alt;
    dialog.querySelector("p").textContent = one("#room-name").textContent + ", " + one("#s-temp").textContent + ", " + one("#s-co2").textContent;
    dialog.showModal();
  });
  one("#blinds").addEventListener("input", (e) => { current().blinds = Number(e.target.value); soon(); });
  all("[data-toggle]").forEach((b) => b.addEventListener("click", () => {
    const room = current(), key = b.dataset.toggle;
    room[key] = !room[key];
    update();
    log(roomName() + ": " + b.firstElementChild.textContent + ", " + (room[key] ? b.dataset.on : b.dataset.off));
  }));
  one("[data-clean]").addEventListener("click", (e) => { const done = e.currentTarget.dataset.done, who = ops.clean(shown(), state.room); update(); log(roomName() + ": " + done + (who ? " (" + who + ")" : "")); });
  one("#room-devices").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const off = current().off, n = Number(b.dataset.device);
    if (!off.delete(n)) off.add(n);
    update();
    log(roomName() + ": " + b.textContent + ", " + (off.has(n) ? one("[data-light]").dataset.off : one("[data-light]").dataset.on));
  });
  one("[data-light]").addEventListener("click", (e) => {
    const room = current(), b = e.currentTarget;
    room.on = !room.on;
    update();
    log(roomName() + ": " + (room.on ? b.dataset.on : b.dataset.off));
  });
  one("#level").addEventListener("input", (e) => { current().level = Number(e.target.value); soon(); });
  one("#target").addEventListener("input", (e) => { current().target = Number(e.target.value); soon(); });
  one("#target").addEventListener("change", (e) => log(roomName() + ": " + num(Number(e.target.value)) + " °C"));
  one("[data-vent-room]").addEventListener("click", (e) => { log(roomName() + ": " + e.currentTarget.dataset.idle); current().vent = 6; update(); });
  all("[data-mode]:is(button)").forEach((b) => b.addEventListener("click", () => {
    state.mode = b.dataset.mode;
    all("button[data-mode]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    const legend = one("#legend");
    legend.dataset.mode = state.mode;
    legend.firstElementChild.textContent = b.dataset.from;
    legend.lastElementChild.textContent = b.dataset.to;
    if (state.floor < 0) selectFloor(0);
    else building().then(sync);
  }));
  door.addEventListener("click", () => { setDoor(!state.door); update(); syncPeople(); });

  one("[data-live]").addEventListener("click", (e) => {
    state.paused = !state.paused;
    e.currentTarget.querySelector("span").textContent = state.paused ? e.currentTarget.dataset.resume : e.currentTarget.dataset.pause;
    panel.classList.toggle("paused", state.paused);
  });

  // Temsili saat her bolumde ilerler; canli sahne aciksa saati o yurutur
  const passTime = (min) => {
    if (live && (!moving || live.ticking())) return;
    live?.rest(min);
    if ((state.clock += min) >= 1110) { state.clock = 510; newDay(); }
  };
  const setTime = (min) => { state.clock = min; live?.at(min); };

  // Canli sensor benzetimi: dolu odada CO2 artar, havalandirinca duser, sicaklik hedefe yaklasir
  setInterval(() => {
    if (state.paused || document.hidden) return;
    state.rooms.forEach((list, f) => list.forEach((room, r) => {
      room.temp += (room.target - room.temp) * 0.12;
      room.hum += Math.sin(Date.now() / 9000 + f * 3 + r) * 0.2;
      if (room.vent > 0) { room.co2 += (450 - room.co2) * 0.28; room.vent--; }
      else room.co2 = Math.min(Math.max(room.co2 + (crowded(f, r) ? 9 : used(f, r) ? 1 : -4) - (room.purifier ? 14 : 0), 450), 1350);
    }));
    ops.tick(2.5);
    passTime(2.5);
    center.tick();
    update();
  }, 2500);

  // Senaryolar: tum katlarda isik, kapi ve klima
  const scenes = [
    { lit: () => true, open: true, temp: 22 },
    { lit: (f, r) => r === 2, open: false, temp: 23 },
    { lit: () => false, open: false, temp: 18 },
  ];
  const applyScene = (n) => {
    const scene = scenes[n];
    state.rooms.forEach((list, f) => list.forEach((room, r) => { const exam = examIn(f, r); room.on = exam || scene.lit(f, r); if (!exam) room.target = scene.temp; }));
    setDoor(scene.open);
  };
  all("[data-scene]").forEach((button) => button.addEventListener("click", () => {
    log(button.textContent);
    applyScene(button.dataset.scene);
    all("[data-scene]").forEach((b) => b.classList.toggle("active", b === button));
    update();
    syncPeople();
    building();
  }));

  // Muayene akisi: bekliyor -> muayenede -> tamamlandi
  const visits = all("[data-visit]");
  const startText = visits[0].querySelector("button").textContent;
  const waitText = visits[0].querySelector(".badge").textContent;
  // Randevu neden baslatilamaz: izin, dolu oda, baslamamis vardiya, temizlik
  const say = li ? { leave: "Doctor on leave", full: "Room occupied", other: "Patient in another exam", starts: (t) => `Doctor starts ${t}`, cleaning: "Room being cleaned", dirty: "Clean the room first", nobody: "No cleaner on duty", ended: "Shift ended", day: "A new day has started" } : { leave: "Doktor izinli", full: "Oda dolu", other: "Hasta başka muayenede", starts: (t) => `Doktor ${t} vardiyasında`, cleaning: "Oda temizleniyor", dirty: "Önce odayı temizlet", nobody: "Görevde temizlikçi yok", ended: "Vardiyası bitti", day: "Yeni gün başladı" };
  const minutes = (s) => s.split(":").reduce((h, m) => h * 60 + Number(m), 0), timeOf = (v) => v.querySelector(".time").textContent, whoOf = (v) => v.querySelector("h3").textContent, roomOf = (v) => { const [f, r] = v.dataset.at.split("-").map(Number); return state.rooms[f][r]; };
  const why = (v) => {
    const active = visits.filter((x) => x.dataset.status === "busy"), start = DOCTORS[v.dataset.doc][5].slice(0, 5), room = roomOf(v);
    if (one(`[data-doctor="${v.dataset.doc}"][data-leave]`)) return say.leave;
    if (active.some((x) => x.dataset.at === v.dataset.at)) return say.full;
    if (active.some((x) => whoOf(x) === whoOf(v))) return say.other;
    if (state.clock < minutes(start) && visits.some((x) => x.dataset.status === "waiting" && timeOf(x) < timeOf(v))) return say.starts(start);
    return room.clean ? (ops.view().tasks.some((t) => state.rooms[t.f][t.r] === room && t.who) ? say.cleaning : say.nobody) : room.dirty ? say.dirty : "";
  };
  const paintVisits = () => {
    visits.filter((v) => v.dataset.status === "waiting").forEach((v) => {
      const reason = why(v), b = v.querySelector("button");
      if (v.dataset.why !== reason) { v.dataset.why = reason; b.textContent = reason || startText; }
      b.disabled = !!reason && reason !== say.dirty;
    });
    all("[data-doctor]").forEach((d) => {
      const on = visits.some((v) => v.dataset.status === "busy" && v.dataset.doc === d.dataset.doctor), [a, b] = DOCTORS[d.dataset.doctor][5].split("–"), off = !on && !d.hasAttribute("data-leave") && (state.clock < minutes(a) || state.clock >= minutes(b));
      const text = on ? panel.dataset.busy : d.hasAttribute("data-leave") ? d.dataset.leaveText : off ? (state.clock < minutes(a) ? (li ? `Shift from ${a}` : `Vardiya ${a}`) : say.ended) : panel.dataset.free;
      if (d.textContent !== text) d.textContent = text;
      d.classList.toggle("is-busy", on); d.classList.toggle("is-off", off);
    });
  };
  const refresh = () => {
    const active = visits.filter((v) => v.dataset.status === "busy");
    state.busy = active.map((v) => v.dataset.at.split("-").map(Number));
    state.waiting = visits.filter((v) => v.dataset.status === "waiting").length;
    set("stat-wait", state.waiting);
    set("stat-exam", active.length);
    syncPeople();
    paintVisits();
    live?.paint();
  };
  const move = (visit, status) => {
    visit.dataset.status = status;
    visit.dataset.why = "";
    const badge = visit.querySelector(".badge");
    const button = visit.querySelector("button");
    badge.textContent = { waiting: waitText, busy: panel.dataset.busy, done: panel.dataset.done }[status];
    badge.classList.toggle("is-busy", status === "busy");
    button.textContent = status === "busy" ? panel.dataset.finish : startText;
    button.hidden = status === "done";
    button.disabled = false;
    const cancel = visit.querySelector(".cancel");
    if (cancel) cancel.hidden = status !== "waiting";
    if (status === "done") { // muayene malzeme harcar, oda temizlik bekler
      const [f, r] = visit.dataset.at.split("-").map(Number);
      state.rooms[f][r].dirty = true;
      ops.use();
    }
    if (status === "busy") {
      const [f, r] = visit.dataset.at.split("-").map(Number);
      state.rooms[f][r].on = true;
      state.room = r;
      if (!live) state.clock = Math.max(state.clock, minutes(timeOf(visit))); // muayene randevu saatinde baslar
    }
    if (status !== "waiting") log(visit.querySelector("h3").textContent + ": " + badge.textContent);
    refresh();
    update();
    syncPeople();
  };
  const bindVisit = (v) => v.querySelector("button").addEventListener("click", () => {
    // Oda once temizlenir, sonra yeni hasta alinir
    if (v.dataset.status === "waiting" && roomOf(v).dirty) { const [f, r] = v.dataset.at.split("-").map(Number), who = ops.clean(f, r); log(FLOORS[f].rooms[r][li] + ": " + (who ? `${say.cleaning} (${who})` : say.nobody)); return update(); }
    move(v, v.dataset.status === "waiting" ? "busy" : "done");
    building();
  });
  visits.forEach(bindVisit);
  initManage({ lang, money, log, visits, bindVisit, refresh, update, ledger, ops, state, syncPeople });
  ops.bind({ log, money, update });

  // "Gunu canlandir": acilis, muayeneler (kat kat), kapanis
  const play = one("[data-play]");
  let timers = [];
  const stop = () => {
    timers.forEach(clearTimeout);
    timers = [];
    play.textContent = play.dataset.start;
  };
  // Temsili gun 18:30'da biter: randevular yeni gun icin sifirlanir, ayrilanlarin kayitlari listeden cikar
  const newDay = () => {
    if (timers.length) return;
    visits.filter((v) => "past" in v.dataset).forEach((v) => { visits.splice(visits.indexOf(v), 1); v.remove(); });
    state.rooms.forEach((l, f) => l.forEach((_, r) => ops.tidy(f, r)));
    set("stat-total", visits.length);
    visits.forEach((v) => move(v, "waiting"));
    log(say.day);
  };
  play.addEventListener("click", () => {
    if (timers.length) return stop();
    if (![0, 2, 3, 5].some((n) => tabs[n].getAttribute("aria-selected") === "true")) show(clinicTab); // canli sahnesi olan bolumler yerinde oynar
    const list = visits.filter((v) => !("past" in v.dataset) && !one(`[data-doctor="${v.dataset.doc}"][data-leave]`)); // ayrilan ve izinli doktorlarin muayeneleri baslamaz
    state.rooms.forEach((l, f) => l.forEach((_, r) => ops.tidy(f, r)));
    list.forEach((v) => move(v, "waiting"));
    const [open, noon, close] = all("[data-scene]");
    const steps = [() => { selectFloor(-1); setTime(510); open.click(); }];
    // Sabah muayeneleri, ogle arasi, ogleden sonra muayeneleri, kapanis
    const later = list.findIndex((v) => minutes(timeOf(v)) >= 780), cut = later < 0 ? list.length : later;
    list.forEach((v, n) => {
      if (n === cut) steps.push(() => { selectFloor(-1); setTime(780); noon.click(); }, () => applyScene(0));
      steps.push(
        () => { const [f, r] = v.dataset.at.split("-").map(Number); selectFloor(f); ops.tidy(f, r); setTime(minutes(timeOf(v))); move(v, "busy"); },
        () => { setTime(Math.min(minutes(timeOf(v)) + 45, list[n + 1] ? minutes(timeOf(list[n + 1])) : 1080)); move(v, "done"); });
    });
    steps.push(() => { selectFloor(-1); setTime(1080); close.click(); }, stop);
    play.textContent = play.dataset.stop;
    building();
    timers = steps.map((run, i) => setTimeout(run, i * 1150 + 300));
  });

  // Kaydirirken suren animasyonlar bekler
  let rest = 0;
  addEventListener("scroll", () => { if (!rest) panel.classList.add("scrolling"); clearTimeout(rest); rest = setTimeout(() => { rest = 0; panel.classList.remove("scrolling"); }, 160); }, { passive: true });

  // Kartin isigi imleci izler
  if (moving) panel.addEventListener("pointermove", (e) => {
    const card = e.target.closest(".card");
    if (!card) return;
    const b = card.getBoundingClientRect();
    card.style.setProperty("--mx", e.clientX - b.left + "px"); card.style.setProperty("--my", e.clientY - b.top + "px");
  }, { passive: true });

  // Hasta arama
  document.getElementById("search").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLocaleLowerCase("tr");
    const rows = all("[data-patient]:not([data-gone])");
    rows.forEach((r) => (r.hidden = !r.querySelector("h3").textContent.toLocaleLowerCase("tr").includes(q)));
    document.getElementById("none").hidden = rows.some((r) => !r.hidden);
  });
  refresh();
  update();
}

// Akilli asistan (ana sayfa ve panel)
initAssistant({
  state, lang, money, ops,
  used,
  refresh: () => { if (refreshAll) refreshAll(); else { paintRooms(); building()?.then(sync); } },
  setDoor: (open) => { if (lockDoor) lockDoor(open); else { state.door = open; syncPeople(); } },
});

// Akilli Sistemler sayfasi: kaydirmaya bagli 3B tur
if (one(".lab")) import("./lab.js");
if (one(".pulse")) import("./pulse.js");

// 404: odanin isigi
one("[data-lamp]")?.addEventListener("click", (e) => {
  const b = e.currentTarget, on = one(".lost").classList.toggle("lit");
  b.setAttribute("aria-pressed", String(on));
  b.textContent = on ? b.dataset.off : b.dataset.on;
});

if (one("form[data-contact]")) import("./contact.js");
// Betigi sonradan yuklenen bir form erken gonderilirse sayfa yenilenmesin
document.addEventListener("submit", (e) => { if (!e.target.hasAttribute("action") && e.target.getAttribute("method") !== "dialog") e.preventDefault(); });
