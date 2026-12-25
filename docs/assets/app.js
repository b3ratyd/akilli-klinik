import { FLOORS, DOCTORS } from "./data.js";
import "./smart.js";

const lang = document.documentElement.lang;
const li = lang === "tr" ? 0 : 1;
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

// Klinigin durumu; 3D sahne yuklenince buradan beslenir
const state = {
  lights: [[true, false, true, false], [true, false, false, false]],
  floor: -1, door: false, busy: [], waiting: 6,
};
let clinic = null, loading = null;
const sync = () => {
  if (!clinic) return;
  clinic.setLights(state.lights);
  clinic.setPeople(DOCTORS.map((d) => [d[2], d[3]]), state.busy, state.waiting);
  clinic.setDoor(state.door);
};

// Three.js ilk etkilesimde yuklenir: ilk acilis hizli kalir
const stage = one(".stage");
function load3d() {
  if (!stage || loading) return loading;
  loading = import("./clinic3d.js").then(({ createClinic }) => {
    const host = stage.querySelector(".canvas");
    const names = JSON.parse(stage.dataset.names);
    clinic = createClinic(host, names, { calm: matchMedia("(prefers-reduced-motion: reduce)").matches });
    clinic.setFloor(state.floor);
    sync();
    host.querySelector("img")?.remove();
    return clinic;
  }).catch(() => null); // WebGL yoksa onizleme gorseli kalir
  return loading;
}
if (stage) {
  ["pointermove", "pointerdown", "touchstart", "scroll", "keydown"].forEach((type) => addEventListener(type, load3d, { once: true, passive: true }));
  all("[data-turn]").forEach((b) => b.addEventListener("click", () => load3d().then((c) => c?.turn(Number(b.dataset.turn)))));
  all("[data-floor]").forEach((b) => b.addEventListener("click", () => selectFloor(Number(b.dataset.floor))));
}
function selectFloor(floor) {
  state.floor = floor;
  all("[data-floor]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.floor) === floor)));
  load3d().then((c) => c?.setFloor(floor));
  paintSwitches();
}

// Secili katin isik dugmeleri (tum bina gorunumunde 1. kat)
const shown = () => (state.floor < 0 ? 0 : state.floor);
const setSwitch = (button, on) => {
  button.setAttribute("aria-pressed", String(on));
  button.querySelector("[data-state]").textContent = on ? button.dataset.on : button.dataset.off;
};
function paintSwitches() {
  const f = shown();
  const title = one("#floor-name");
  if (!title) return;
  title.textContent = FLOORS[f][lang];
  all("[data-room]").forEach((b) => {
    const r = Number(b.dataset.room);
    b.querySelector("span").textContent = FLOORS[f].rooms[r][li];
    setSwitch(b, state.lights[f][r]);
  });
}

// Ana sayfa: tum isiklar
const allLights = one("[data-all]");
if (allLights) {
  let on = true;
  allLights.addEventListener("click", () => {
    on = !on;
    state.lights = state.lights.map((f) => f.map(() => on));
    allLights.textContent = on ? allLights.dataset.off : allLights.dataset.on;
    one(".chips strong").textContent = on ? (li ? "All lit" : "Tümü açık") : li ? "All off" : "Tümü kapalı";
    load3d().then(sync);
  });
}

// Demo paneli
const panel = one("[data-panel]");
if (panel) {
  const set = (id, value) => (document.getElementById(id).textContent = value);
  const temp = document.getElementById("temp");
  const door = one("[data-door]");

  // Sekmeler: tiklama, ok tuslari ve adres cubugundaki #bolum
  const tabs = all('[role="tab"]');
  const show = (tab) => tabs.forEach((t) => {
    t.setAttribute("aria-selected", String(t === tab));
    t.tabIndex = t === tab ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = t !== tab;
  });
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => show(tab));
    tab.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      show(next);
      next.focus();
    });
  });
  const fromHash = () => tabs.find((t) => t.getAttribute("aria-controls") === location.hash.slice(1));
  show(fromHash() || tabs[0]);
  addEventListener("hashchange", () => { const tab = fromHash(); if (tab) { show(tab); tab.scrollIntoView(); setMenu(false); } });

  const log = (message) => {
    const item = document.createElement("li");
    const time = document.createElement("time");
    time.textContent = new Date().toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    item.append(time, " " + message);
    const list = document.getElementById("log");
    list.querySelector("[data-empty]")?.remove();
    list.prepend(item);
    while (list.children.length > 5) list.lastChild.remove();
  };

  // Temsili enerji hesabi ve sayaclar
  const update = () => {
    const lit = state.lights.flat().filter(Boolean).length;
    const kw = 0.3 + lit * 0.4 + Math.abs(Number(temp.dataset.value) - 18) * 0.15;
    set("stat-lit", `${lit}/${state.lights.flat().length}`);
    set("kw", kw.toLocaleString(lang, { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + " kW");
    one("meter[low]").value = kw;
    paintSwitches();
    sync();
  };
  const setDoor = (open) => {
    if (open === state.door) return;
    state.door = open;
    setSwitch(door, open);
    log(door.querySelector("span").textContent + ": " + (open ? door.dataset.on : door.dataset.off));
  };
  const setTemp = (value) => {
    if (value < 16 || value > 30 || value === Number(temp.dataset.value)) return;
    temp.dataset.value = value;
    temp.textContent = value + " °C";
    log(temp.dataset.label + ": " + value + " °C");
  };
  all("[data-room]").forEach((b) => b.addEventListener("click", () => {
    const f = shown(), r = Number(b.dataset.room);
    state.lights[f][r] = !state.lights[f][r];
    update();
    log(`${FLOORS[f].short[li]} ${FLOORS[f].rooms[r][li]}: ${state.lights[f][r] ? b.dataset.on : b.dataset.off}`);
    load3d();
  }));
  door.addEventListener("click", () => { setDoor(!state.door); update(); load3d(); });
  all("[data-temp]").forEach((b) => b.addEventListener("click", () => { setTemp(Number(temp.dataset.value) + Number(b.dataset.temp)); update(); }));

  // Senaryolar: tum katlarda isik, kapi ve klima
  const scenes = [
    { lit: () => true, open: true, temp: 22 },
    { lit: (f, r) => r === 2, open: false, temp: 23 },
    { lit: () => false, open: false, temp: 18 },
  ];
  all("[data-scene]").forEach((button) => button.addEventListener("click", () => {
    const scene = scenes[button.dataset.scene];
    log(button.textContent);
    state.lights = state.lights.map((rooms, f) => rooms.map((_, r) => scene.lit(f, r)));
    setDoor(scene.open);
    setTemp(scene.temp);
    all("[data-scene]").forEach((b) => b.classList.toggle("active", b === button));
    update();
    load3d();
  }));

  // Muayene akisi: bekliyor -> muayenede -> tamamlandi
  const visits = all("[data-visit]");
  const startText = visits[0].querySelector("button").textContent;
  const waitText = visits[0].querySelector(".badge").textContent;
  const refresh = () => {
    const active = visits.filter((v) => v.dataset.status === "busy");
    state.busy = active.map((v) => v.dataset.at.split("-").map(Number));
    state.waiting = visits.filter((v) => v.dataset.status === "waiting").length;
    set("stat-wait", state.waiting);
    set("stat-exam", active.length);
    all("[data-doctor]").forEach((d) => {
      const on = active.some((v) => v.dataset.doc === d.dataset.doctor);
      d.textContent = on ? panel.dataset.busy : panel.dataset.free;
      d.classList.toggle("is-busy", on);
    });
    // Dolu odada ikinci muayene baslatilamaz
    visits.filter((v) => v.dataset.status === "waiting").forEach((v) => {
      v.querySelector("button").disabled = active.some((a) => a.dataset.at === v.dataset.at);
    });
  };
  const move = (visit, status) => {
    visit.dataset.status = status;
    const badge = visit.querySelector(".badge");
    const button = visit.querySelector("button");
    badge.textContent = { waiting: waitText, busy: panel.dataset.busy, done: panel.dataset.done }[status];
    badge.classList.toggle("is-busy", status === "busy");
    button.textContent = status === "busy" ? panel.dataset.finish : startText;
    button.hidden = status === "done";
    button.disabled = false;
    if (status === "busy") {
      const [f, r] = visit.dataset.at.split("-").map(Number);
      state.lights[f][r] = true;
    }
    if (status !== "waiting") log(visit.querySelector("h3").textContent + ": " + badge.textContent);
    refresh();
    update();
  };
  visits.forEach((v) => v.querySelector("button").addEventListener("click", () => {
    move(v, v.dataset.status === "waiting" ? "busy" : "done");
    load3d();
  }));

  // "Gunu canlandir": acilis, muayeneler (kat kat), kapanis
  const play = one("[data-play]");
  let timers = [];
  const stop = () => {
    timers.forEach(clearTimeout);
    timers = [];
    play.textContent = play.dataset.start;
  };
  play.addEventListener("click", () => {
    if (timers.length) return stop();
    show(tabs[0]);
    visits.forEach((v) => move(v, "waiting"));
    const [open, noon, close] = all("[data-scene]");
    const steps = [() => { selectFloor(-1); open.click(); }];
    visits.slice(0, 5).forEach((v) => steps.push(
      () => { selectFloor(Number(v.dataset.at[0])); move(v, "busy"); },
      () => move(v, "done")));
    steps.push(() => noon.click(), () => move(visits[5], "busy"), () => move(visits[5], "done"), () => { selectFloor(-1); close.click(); }, stop);
    play.textContent = play.dataset.stop;
    load3d();
    timers = steps.map((run, i) => setTimeout(run, i * 1700 + 300));
  });

  // Hasta arama
  document.getElementById("search").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLocaleLowerCase("tr");
    const rows = all("[data-patient]");
    rows.forEach((r) => (r.hidden = !r.querySelector("h3").textContent.toLocaleLowerCase("tr").includes(q)));
    document.getElementById("none").hidden = rows.some((r) => !r.hidden);
  });
  refresh();
  update();
}

// Iletisim formu: dogrulama (gercek gonderim yok)
const form = one("form[data-demo]");
if (form) {
  const validate = (input) => {
    const ok = input.checkValidity() && (input.type === "checkbox" || input.value.trim() !== "");
    input.setAttribute("aria-invalid", String(!ok));
    document.getElementById(input.id + "-error").textContent = ok ? "" : input.dataset.error;
    return ok;
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const invalid = [...form.querySelectorAll("[required]")].filter((input) => !validate(input));
    document.getElementById("status").textContent = invalid.length ? "" : form.dataset.success;
    if (invalid.length) invalid[0].focus();
    else form.reset();
  });
}
