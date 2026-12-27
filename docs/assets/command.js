// Genel Bakis'in canli katmani: bina haritasi, bina puani, sayaclar ve otomatik pilot
import { FLOORS } from "./data.js";

const WORDS = {
  tr: {
    off: "Işık kapalı", busy: "Dolu", free: "Boş", vent: "Havalandırılıyor", bad: "Hava ağır",
    watch: (n) => `${n} oda izleniyor, tüm sensörler çevrimiçi`, limit: (n, v) => `${n}: CO₂ sınırı aştı, ${v} ppm`, clear: (n, v) => `${n}: hava yeniden iyi, ${v} ppm`,
    pilotOn: "Otomatik pilot açıldı", pilotOff: "Otomatik pilot kapandı", auto: "Otomatik pilot",
    air: (n) => `${n} havalandırılıyor`, empty: (n) => `${n} boş, ışık kapatıldı`, stock: (n) => `${n} eksik ürün sipariş edildi`, clean: (n, p) => `${n} temizliği ${p ? p + " adlı görevliye verildi" : "listeye alındı"}`,
    light: (n, on) => `${n}: ışık ${on ? "açıldı" : "kapatıldı"}`, venting: (n) => `${n}: havalandırma başladı`,
  },
  en: {
    off: "Light off", busy: "Occupied", free: "Empty", vent: "Ventilating", bad: "Stuffy",
    watch: (n) => `Watching ${n} rooms, all sensors online`, limit: (n, v) => `${n}: CO₂ passed the limit, ${v} ppm`, clear: (n, v) => `${n}: air is good again, ${v} ppm`,
    pilotOn: "Autopilot turned on", pilotOff: "Autopilot turned off", auto: "Autopilot",
    air: (n) => `ventilating ${n}`, empty: (n) => `${n} is empty, light turned off`, stock: (n) => `ordered ${n} low items`, clean: (n, p) => `${n} cleaning ${p ? "assigned to " + p : "added to the list"}`,
    light: (n, on) => `${n}: light ${on ? "on" : "off"}`, venting: (n) => `${n}: ventilation started`,
  },
};

// Sayi, eski degerden yenisine akar (hareket kisitliysa dogrudan yazilir)
export function createCounter(moving) {
  const now = new Map();
  return (el, to, format) => {
    const from = now.get(el) ?? 0;
    if (from === to && el.textContent) return;
    now.set(el, to);
    if (!moving || document.hidden || !el.offsetParent) return void (el.textContent = format(to));
    const start = performance.now(), span = 700;
    const step = (t) => {
      if (now.get(el) !== to) return; // yeni deger geldi
      const k = Math.min(Math.max((t - start) / span, 0), 1), e = 1 - (1 - k) ** 4;
      el.textContent = format(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
}

export function initCommand({ lang, state, ops, used, log, refresh, openRoom, moving, setSwitch }) {
  const li = lang === "tr" ? 0 : 1, w = WORDS[lang];
  const one = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)];
  const twin = one(".twin"), count = createCounter(moving);
  const num = (n, d = 0) => n.toLocaleString(lang, { minimumFractionDigits: d, maximumFractionDigits: d });
  const percent = (n) => (n / 100).toLocaleString(lang, { style: "percent" });
  const parts = all("[data-spot]").map((spot) => {
    const at = spot.dataset.spot, [f, r] = at.split("-").map(Number);
    return { at, f, r, spot, room: state.rooms[f][r], name: FLOORS[f].rooms[r][li], zone: one(`[data-zone="${at}"]`), wire: one(`[data-wire="${at}"]`), node: one(`[data-node="${at}"]`), over: false };
  });
  let show = "light", picked = parts.find((p) => p.at === "0-2");
  const put = (el, value) => { if (el.textContent !== value) el.textContent = value; };

  // Olay olan oda haritada bir kez parlar
  const ping = (p) => {
    if (!moving) return;
    [p.wire, p.node].forEach((el) => { el.classList.remove("hit"); void el.getBoundingClientRect(); el.classList.add("hit"); });
  };

  // Bina puani: bos odada isik, agir hava ve eksik stok puani dusurur
  const score = () => parts.reduce((s, { room, f, r }) => s - (room.on && !used(f, r) ? 6 : 0) - (room.co2 > 1000 ? 15 : room.co2 > 800 ? 5 : 0) - (room.dirty && !room.clean ? 4 : 0), 100) - ops.low().length * 5;

  const paint = () => {
    parts.forEach((p) => {
      const { room, spot, wire } = p, busy = used(p.f, p.r), bad = room.co2 >= 1000, vent = room.vent > 0;
      p.zone.style.opacity = room.on ? 0.35 + room.level * 0.0065 : 0;
      put(spot.querySelector("strong"), show === "temp" ? num(room.temp, 1) + " °C" : show === "air" ? num(room.co2) + " ppm" : room.on ? percent(room.level) : w.off);
      put(spot.querySelector("small"), vent ? w.vent : bad ? w.bad : busy ? w.busy : w.free);
      spot.setAttribute("aria-pressed", String(p === picked));
      [spot, wire, p.node].forEach((el) => { el.classList.toggle("is-busy", busy); el.classList.toggle("is-bad", bad && !vent); el.classList.toggle("is-vent", vent); el.classList.toggle("is-picked", p === picked); });
      wire.style.setProperty("--heat", Math.min(Math.max((room.temp - 18) / 8, 0), 1) * 100 + "%");
      wire.style.setProperty("--co2", Math.min(Math.max((room.co2 - 500) / 600, 0), 1) * 100 + "%");
    });
    const { room, name, f, r } = picked, busy = used(f, r);
    put(one("#dock-name"), name);
    put(one("#dock-use"), busy ? w.busy : w.free);
    one("#dock-use").classList.toggle("is-busy", busy);
    put(one("#dock-temp"), num(room.temp, 1) + " °C"); put(one("#dock-co2"), num(room.co2) + " ppm"); put(one("#dock-hum"), percent(Math.round(room.hum)));
    const light = one('[data-dock="light"]'), vent = one('[data-dock="vent"]');
    put(light, room.on ? light.dataset.on : light.dataset.off);
    put(vent, room.vent > 0 ? vent.dataset.run : vent.dataset.idle);
    vent.disabled = room.vent > 0;
    const s = Math.max(score(), 0);
    count(one("#stat-score"), s, (v) => String(Math.round(v)));
    one(".score").style.setProperty("--v", s);
    one(".score").classList.toggle("is-good", s >= 85);
    all("[data-pilot]").forEach((b) => setSwitch(b, pilot.on));
    twin.classList.toggle("is-pilot", pilot.on);
  };

  // Otomatik pilot: her olcumde sirasi gelen tek isi yapar, boylece adimlar izlenebilir
  const pilot = { on: false, rules: { air: true, empty: true, stock: true, clean: true }, ran: {} };
  const acts = {
    air: () => { const p = parts.find((x) => x.room.co2 > 1000 && !x.room.vent); if (p) { p.room.vent = 8; return [w.air(p.name), p]; } },
    clean: () => { const p = parts.find((x) => x.room.dirty && !x.room.clean && !used(x.f, x.r)); if (p) return [w.clean(p.name, ops.clean(p.f, p.r)), p]; },
    empty: () => { const p = parts.find((x) => x.room.on && !used(x.f, x.r)); if (p) { p.room.on = false; return [w.empty(p.name), p]; } },
    stock: () => { const low = ops.low(); if (low.length) { ops.order(low); return [w.stock(low.length)]; } },
  };
  const drive = () => {
    if (!pilot.on) return;
    for (const [id, act] of Object.entries(acts)) {
      const did = pilot.rules[id] && act();
      if (!did) continue;
      log(w.auto + ": " + did[0], "auto");
      if (did[1]) ping(did[1]);
      pilot.ran[id] = (pilot.ran[id] || 0) + 1;
      one(`[data-ruleset="${id}"] [data-ran]`).textContent = pilot.ran[id];
      return;
    }
  };
  let turn = 0;
  const tick = () => {
    // Her olcumde siradaki odanin sensoru okunur
    if (moving) { const el = parts[turn++ % parts.length].node; parts.forEach((p) => p.node.classList.remove("read")); requestAnimationFrame(() => el.classList.add("read")); }
    parts.forEach((p) => {
      const v = p.room.co2;
      if (!p.over && v > 1000) { p.over = true; log(w.limit(p.name, num(v)), "alert"); ping(p); }
      else if (p.over && v < 800) { p.over = false; log(w.clear(p.name, num(v)), "good"); ping(p); }
    });
    drive();
  };

  all("[data-show]").forEach((b) => b.addEventListener("click", () => {
    show = twin.dataset.view = b.dataset.show;
    all("[data-show]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    paint();
  }));
  parts.forEach((p) => p.spot.addEventListener("click", () => { picked = p; ping(p); paint(); }));
  one('[data-dock="light"]').addEventListener("click", () => { const { room, name } = picked; room.on = !room.on; log(w.light(name, room.on)); ping(picked); refresh(); });
  one('[data-dock="vent"]').addEventListener("click", () => { picked.room.vent = 6; log(w.venting(picked.name)); ping(picked); refresh(); });
  one('[data-dock="open"]').addEventListener("click", () => openRoom(picked.f, picked.r));
  all("[data-pilot]").forEach((b) => b.addEventListener("click", () => {
    pilot.on = !pilot.on;
    log(pilot.on ? w.pilotOn : w.pilotOff, "auto");
    drive();
    refresh();
  }));
  all("[data-rule]").forEach((b) => b.addEventListener("click", () => { const id = b.dataset.rule; pilot.rules[id] = !pilot.rules[id]; setSwitch(b, pilot.rules[id]); }));
  log(w.watch(parts.length), "good");
  return { paint, tick, count };
}