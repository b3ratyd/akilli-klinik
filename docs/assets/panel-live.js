// Panel bolumlerinin canli sahneleri. Her bolum ilk acilista kurulur; yalnizca acik ve ekrandaki bolum calisir.
// Hareketler sadece transform ve opacity kullanir. Sayilar panelin gercek durumundan okunur.
import { FLOORS, DOCTORS, COSTS, INCOME, roomCost } from "./data.js";
import { people } from "./panel-people.js";

const many = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`; // Ingilizce cogul
const WORDS = {
  tr: {
    next: (t, p) => `Sıradaki: ${t}, ${p}`, late: (p, m) => `${p} ${m} dakikadır bekliyor`, busy: (p, m) => `Muayenede: ${p}, ${m} dk`, free: "Bugün başka randevusu yok", leave: "İzinli", noDoctor: "Doktor atanmadı", empty: "Bugün randevusu yok.", stage: { waiting: "Bekliyor", busy: "Muayenede", done: "Tamamlandı" }, start: "Muayeneyi başlat", finish: "Muayeneyi bitir",
    at: "Şu an", tasks: { clean: "temizlik yapıyor", help: "muayeneye yardım ediyor", vent: "havalandırmayı kontrol ediyor", home: "görev yerinde" }, away: "Bugün izinli", starts: (t) => `Vardiya başlangıcı ${t}`, ended: "Vardiyası bitti", finishTask: "Temizliği bitir", dirty: "Temizlik bekliyor", cleaning: "Temizleniyor", exam: "Muayene sürüyor", vent: "Havalandırılıyor",
    today: (t, d) => `Bugün ${t}, ${d}`, noVisit: (d) => `Son ziyaret ${d}`, min: "dk",
    days: (n) => (n > 30 ? "30+ gün" : `${n} gün`), depot: "Depoda hazırlanıyor", road: (m) => `Yolda, yaklaşık ${m} sn (temsili)`, here: "Kapıda, teslim alabilirsiniz", receive: "Teslim al", none: "Yolda sipariş yok.",
    left: "Kalan", costs: ["Doktor maaşları", "Personel maaşları", "İlaç ve malzeme"], heat: "Isıtma", light: "Aydınlatma", save: "ayda tasarruf", year: (m) => `Yılda ${m}`, more: "ayda ek gider", same: "Şimdiki ayarlarla aynı", applied: "Yeni ayarlar tüm odalara uygulandı.",
    sense: { air: (r, v) => `${r}, ${v} ppm`, empty: (n) => (n ? `${n} boş odada ışık açık` : "Boş odaların ışığı kapalı"), stock: (n) => (n ? `${n} ürün sipariş bekliyor` : "Stok yeterli"), clean: (n) => (n ? `${n} oda temizlik bekliyor` : "Bekleyen oda yok") },
    device: { air: (n) => (n ? `${n} odada çalışıyor` : "Beklemede"), empty: (n) => `${n} odada ışık açık`, stock: (n) => (n ? `${n} sipariş yolda` : "Bekleyen sipariş yok"), clean: (n) => (n ? `${n} açık görev` : "Açık görev yok") },
    did: { air: (r) => `${r} havalandırılıyor.`, empty: (n) => `${n} boş odanın ışığı kapatıldı.`, stock: (n) => `${n} ürün sipariş edildi.`, clean: (r) => `${r} için temizlik görevi verildi.` }, idle: "Sensör okundu, şu an yapılacak bir şey yok.", blocked: "Bu kural kapalı, merkez komutu durdurdu.", tried: "Kural denendi", auto: "Otomatik pilot kuralı çalıştırdı.",
  },
  en: {
    next: (t, p) => `Next: ${t}, ${p}`, late: (p, m) => `${p} has been waiting ${m} min`, busy: (p, m) => `In exam: ${p}, ${m} min`, free: "No more appointments today", leave: "On leave", noDoctor: "No doctor assigned", empty: "No appointments today.", stage: { waiting: "Waiting", busy: "In exam", done: "Completed" }, start: "Start examination", finish: "Finish examination",
    at: "Now", tasks: { clean: "cleaning", help: "helping with an exam", vent: "checking the ventilation", home: "at their post" }, away: "On leave today", starts: (t) => `Shift starts at ${t}`, ended: "Shift ended", finishTask: "Finish cleaning", dirty: "Needs cleaning", cleaning: "Being cleaned", exam: "Exam in progress", vent: "Ventilating",
    today: (t, d) => `Today ${t}, ${d}`, noVisit: (d) => `Last visit ${d}`, min: "min",
    days: (n) => (n > 30 ? "30+ days" : n === 1 ? "1 day" : `${n} days`), depot: "Being packed at the depot", road: (m) => `On the way, about ${m} s (simulated)`, here: "At the door, ready to receive", receive: "Receive delivery", none: "No deliveries on the way.",
    left: "Left over", costs: ["Doctor salaries", "Staff salaries", "Medicine and supplies"], heat: "Heating", light: "Lighting", save: "saved per month", year: (m) => `${m} a year`, more: "extra per month", same: "Same as your current settings", applied: "New settings applied to all rooms.",
    sense: { air: (r, v) => `${r}, ${v} ppm`, empty: (n) => (n ? `Light on in ${many(n, "empty room")}` : "No light on in empty rooms"), stock: (n) => (n ? `${many(n, "item")} to order` : "Stock is fine"), clean: (n) => (n ? `${many(n, "room")} to clean` : "No rooms waiting") },
    device: { air: (n) => (n ? `Running in ${many(n, "room")}` : "Standing by"), empty: (n) => `Light on in ${many(n, "room")}`, stock: (n) => (n ? `${many(n, "order")} on the way` : "No pending orders"), clean: (n) => (n ? `${many(n, "open task")}` : "No open tasks") },
    did: { air: (r) => `Ventilating ${r}.`, empty: (n) => `Light turned off in ${many(n, "empty room")}.`, stock: (n) => `${many(n, "item")} ordered.`, clean: (r) => `Cleaning assigned for ${r}.` }, idle: "Sensor read, nothing to do right now.", blocked: "This rule is off, the hub stopped the command.", tried: "Rule tried", auto: "Autopilot ran this rule.",
  },
};

const OPEN = 510, SHUT = 1110, EXAM = 45; // 08:30-18:30, bir muayene 45 temsili dakika; 1 saniye = 1 temsili dakika
const DAILY = [1.2, 1.1, 0.9, 0.6, 1, 1.6, 0.9, 0.3, 9]; // urun basina temsili gunluk kullanim
const RIDE = 40; // teslimat araci yolu kac saniyede alir
const EASE = "cubic-bezier(.3, .7, .2, 1)";
const mins = (s) => s.split(":").reduce((h, m) => h * 60 + Number(m));
const hm = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(Math.floor(m % 60)).padStart(2, "0")}`;
const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);
const all = (s, root = document) => [...root.querySelectorAll(s)];
const put = (el, value) => { if (el.textContent !== String(value)) el.textContent = value; };
const make = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const svg = (tag, attrs) => { const n = document.createElementNS("http://www.w3.org/2000/svg", tag); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); return n; };

export function initLive({ lang, state, ops, visits, ledger, money, num, moving, log, panel, refresh, used: usedAt, newDay }) {
  const i = lang === "tr" ? 0 : 1, w = WORDS[lang];
  const scenes = {}, began = new Map();
  let clock = state.clock, goal = null, age = 0, current = null, seen = true, raf = 0, last = 0, painted = performance.now();
  const roomName = (f, r) => FLOORS[f].rooms[r][i];
  const nameOf = (v) => v.querySelector("h3").textContent, timeOf = (v) => v.querySelector(".time").textContent;
  const press = (v) => v.querySelector(".btn").click(); // listedeki ayni dugme calisir: kural tek yerde kalir
  const locked = (v) => v.querySelector(".btn").disabled;
  const spent = (v) => Math.floor(age - (began.get(v) ?? age));
  const onLeave = (n) => document.querySelector(`[data-doctor="${n}"]`).hasAttribute("data-leave");

  // Yer degistiren ogeler eski yerlerinden yenisine kayar (FLIP)
  const glide = (list, change) => {
    const from = new Map(list().map((el) => [el, el.getBoundingClientRect()]));
    const focus = document.activeElement;
    change();
    if (focus?.isConnected && focus !== document.activeElement) focus.focus({ preventScroll: true });
    if (!moving) return;
    list().forEach((el) => {
      const a = from.get(el), b = el.getBoundingClientRect();
      if (!b.width) return;
      if (!a?.width) return void el.animate([{ opacity: 0 }, { opacity: 1 }], 300);
      const dx = a.left - b.left, dy = a.top - b.top;
      if (Math.abs(dx) + Math.abs(dy) > 2) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 750, easing: EASE });
    });
  };

  // Muayenenin basladigi an; saat randevudan gerideyse randevuya kayar
  const track = () => {
    visits.forEach((v) => {
      if (v.dataset.status !== "busy") return void began.delete(v);
      if (began.has(v)) return;
      began.set(v, age);
      const t = clamp(mins(timeOf(v)), OPEN, SHUT);
      // Daha erken randevular bekliyorsa saat ilerlemez: hasta erken alinmis olur
      if (clock < t && !visits.some((x) => x.dataset.status === "waiting" && timeOf(x) < timeOf(v))) goal = t;
    });
  };

  const build = {
    /* Doktorlar, personel ve hastalar: panel-people.js */
    ...people({ i, w, lang, state, ops, visits, moving, log, refresh, panel, tools: { all, put, make, svg, clamp, mins, hm, nameOf, timeOf, press, locked, spent, onLeave, roomName, OPEN, SHUT, EXAM }, time: { get clock() { return clock; }, spent: (v) => age - (began.get(v) ?? age) } }),

    /* ---------- Muayeneler: uc asama ---------- */
    exams(box) {
      const chips = new Map(), clockEl = box.querySelector("[data-clock]");
      const chipFor = (v) => {
        const face = v.querySelector(".face").cloneNode(true);
        const b = make("button", { type: "button", className: "lv-chip" }, face, make("span", {}, make("strong", { textContent: nameOf(v) }), make("small")), make("i"));
        b.addEventListener("click", () => { if (b.getAttribute("aria-disabled") !== "true") press(v); });
        chips.set(v, b);
        return b;
      };
      const home = (v) => (v.dataset.status === "busy" ? box.querySelector(`[data-slot="${v.dataset.at}"] > div`) : box.querySelector(`[data-stage="${v.dataset.status}"]`));
      const paint = () => {
        glide(() => all(".lv-chip", box), () => {
          for (const [v, el] of chips) if (!visits.includes(v)) { el.remove(); chips.delete(v); }
          const seat = new Map();
          visits.forEach((v) => { const el = chips.get(v) || chipFor(v), to = home(v), k = seat.get(to) ?? 0; seat.set(to, k + 1); if (to.children[k] !== el) to.insertBefore(el, to.children[k] || null); });
        });
        for (const [v, el] of chips) {
          const s = v.dataset.status, off = s === "done" || locked(v);
          el.dataset.status = s;
          el.setAttribute("aria-disabled", String(off));
          el.title = v.dataset.why || ""; // neden bekledigi
          el.setAttribute("aria-label", `${nameOf(v)}, ${timeOf(v)}${s === "done" ? "" : ": " + v.querySelector(".btn").textContent}`);
        }
        all("[data-n]", box).forEach((n) => put(n, visits.filter((v) => v.dataset.status === n.dataset.n).length));
        all("[data-slot]", box).forEach((slot) => {
          const [f, r] = slot.dataset.slot.split("-").map(Number), room = state.rooms[f][r], live = visits.find((v) => v.dataset.status === "busy" && v.dataset.at === slot.dataset.slot), busy = !!live;
          // Muayene suruyorsa o doktor, yoksa bu saatte vardiyada olan
          const team = DOCTORS.flatMap((d, n) => (!d.gone && d[2] === f && d[3] === r ? [n] : [])), doc = busy ? Number(live.dataset.doc) : team.findLast((n) => clock >= mins(DOCTORS[n][5].split("–")[0])) ?? team[0];
          slot.classList.toggle("is-live", busy);
          put(slot.querySelector("small"), !busy && room.clean ? w.cleaning : !busy && room.dirty ? w.dirty : doc === undefined ? w.noDoctor : !busy && onLeave(doc) ? w.leave : DOCTORS[doc][0]);
        });
        frame();
      };
      const frame = () => {
        put(clockEl, hm(clock));
        for (const [v, el] of chips) {
          const busy = v.dataset.status === "busy";
          put(el.querySelector("small"), busy ? `${spent(v)} ${w.min}` : timeOf(v));
          el.lastChild.style.transform = `scaleX(${busy ? clamp((age - began.get(v)) / EXAM, 0.03) : 0})`;
        }
      };
      return { paint, frame };
    },

    /* ---------- Stok: kac gun yeter ve teslimat yolu ---------- */
    stock(box) {
      const rows = all("[data-day]", box), list = box.querySelector(".lv-days"), road = box.parentElement.querySelector(".lv-road"), map = road.querySelector(".lv-map"), way = map.querySelector(".way"), note = road.querySelector(".lv-ships");
      const length = way.getTotalLength(), dots = Array.from({ length: 61 }, (_, k) => { const p = way.getPointAtLength((k / 60) * length); return [p.x, p.y]; });
      const vans = new Map(), gone = new Set();
      let load = 1, order = "", ready = false;
      all("[data-load]", box).forEach((b) => b.addEventListener("click", () => { load = Number(b.dataset.load); all("[data-load]", box).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); paint(); }));
      const put3 = (van) => {
        const k = clamp(van.p) * 60, a = dots[Math.floor(k)], b = dots[Math.min(Math.floor(k) + 1, 60)], m = k % 1, s = map.clientWidth / 480;
        van.el.style.transform = `translate(${((a[0] + (b[0] - a[0]) * m) * s).toFixed(1)}px, ${((a[1] + (b[1] - a[1]) * m) * s).toFixed(1)}px)`;
      };
      const say = (van) => (van.ship.step === 0 ? w.depot : van.p >= 0.9 ? w.here : w.road(Math.ceil((0.9 - van.p) * RIDE * van.slow)));
      const paint = () => {
        const { stock, ships } = ops.view();
        const days = stock.map((s, n) => s.qty / (DAILY[n] * load));
        rows.forEach((row) => {
          const n = Number(row.dataset.day), s = stock[n], use = DAILY[n] * load, coming = ships.filter((x) => x.item === s && x.step < 2).reduce((q, x) => q + x.qty, 0), d = Math.floor(days[n]);
          row.dataset.tone = d < 8 ? "low" : d < 15 ? "mid" : "ok";
          row.querySelector(".bar").style.transform = `translateX(${(clamp(days[n] / 30) - 1) * 100}%)`;
          row.querySelector(".ghost").style.transform = `translateX(${(coming ? clamp((s.qty + coming) / use / 30) - 1 : -1) * 100}%)`;
          const due = (s.qty - s.min) / use, tick = row.querySelector("b");
          tick.style.transform = `translateX(${clamp(due / 30) * 100}%)`; tick.style.opacity = due > 0 && due < 30 ? 1 : 0;
          put(row.querySelector("strong"), w.days(d));
        });
        // En once bitecek urun en ustte
        const next = days.map((d, n) => [d, n]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).join();
        if (next !== order) { order = next; glide(() => (ready ? rows : []), () => list.append(...next.split(",").map((n) => rows.find((r) => r.dataset.day === n)))); }
        ready = true;
        // Araclar
        ships.slice().reverse().forEach((ship) => {
          let van = vans.get(ship);
          if (!van && ship.step < 2) {
            const el = make("span", { className: "lv-van" });
            el.append(map.querySelector(".lv-end--a svg").cloneNode(true));
            van = { ship, el, slow: 1 + (ship.no % 3) * 0.35, p: ship.step ? 0.35 : 0, item: make("li", {}, make("p", {}, make("strong", { textContent: `${ship.item.name}, ${ship.qty} ${ship.item.unit}` }), make("span", { className: "muted" })), make("button", { type: "button", className: "btn", textContent: w.receive })) };
            van.item.lastChild.setAttribute("aria-label", `${w.receive}: ${ship.item.name}`);
            van.item.lastChild.addEventListener("click", () => ops.receive(ship));
            vans.set(ship, van);
            map.append(el);
            note.prepend(van.item);
            put3(van);
          }
          if (van && ship.step === 2 && !gone.has(ship)) {
            gone.add(ship);
            van.item.remove();
            if (!moving) { van.el.remove(); vans.delete(ship); }
          }
        });
        if (!moving) vans.forEach((van) => { if (van.ship.step === 1) { van.p = 0.9; put3(van); } });
        note.classList.toggle("is-empty", !note.children.length);
        note.dataset.none = w.none;
        frame(0);
      };
      const frame = (dt) => vans.forEach((van, ship) => {
        if (ship.step === 1 && van.p < 0.9 && dt) { van.p = Math.min(van.p + dt / (RIDE * van.slow), 0.9); put3(van); }
        if (ship.step === 2 && dt) { van.p += dt / 1.4; put3(van); if (van.p >= 1) { van.el.remove(); vans.delete(ship); } }
        van.el.classList.toggle("is-here", ship.step === 1 && van.p >= 0.9);
        put(van.item.querySelector(".muted"), say(van));
        van.item.lastChild.disabled = ship.step !== 1;
      });
      return { paint, frame, size() { vans.forEach(put3); } };
    },

    /* ---------- Finans: para akisi ---------- */
    finance(box) {
      const flow = box.querySelector(".lv-sankey"), art = flow.querySelector("svg"), labels = flow.querySelector("ul"), source = flow.querySelector(".lv-in"), form = document.querySelector(".lv-what");
      const heat = form.querySelector("#what-heat"), light = form.querySelector("#what-light"), outs = all("output", form), save = form.querySelector(".lv-save"), reply = form.querySelector(".reply");
      const names = [["net", w.left], ["doctors", w.costs[0]], ["staff", w.costs[1]], ["supplies", w.costs[2]], ...COSTS.map((c, n) => ["c" + n, c[i]]), ["heat", w.heat], ["light", w.light]];
      const items = names.map(([id, name]) => {
        const path = svg("path", { "data-cost": id }), li = make("li", {}, make("span", { textContent: name }), make("strong"));
        li.dataset.cost = id; art.append(path); labels.append(li);
        return { id, path, li };
      });
      const beads = moving ? Array.from({ length: 14 }, (_, n) => { const el = make("i", { className: "lv-bead" }); el.setAttribute("aria-hidden", "true"); flow.append(el); return { el, t: (n * 0.381) % 1, lane: [1, 0, 2, 1, 3, 1, 2, 4, 0, 1, 7, 2, 5, 1][n], off: ((n * 0.618) % 1) * 0.7 + 0.15 }; }) : [];
      let touched = false, W = 0, geo = [], drawn = "";
      const rooms = () => state.rooms.flat();
      const bill = (preview) => rooms().reduce((s, r) => { const c = preview ? roomCost(Number(heat.value), r.on, Number(light.value)) : roomCost(r.target, r.on, r.level); return { heat: s.heat + c.heat, light: s.light + c.light }; }, { heat: 0, light: 0 });
      const values = () => {
        const b = bill(touched), v = { doctors: ledger.doctors, staff: ops.payroll(), supplies: ops.spent(), heat: b.heat, light: b.light };
        COSTS.forEach((c, n) => (v["c" + n] = c[2]));
        v.net = INCOME - Object.values(v).reduce((a, x) => a + x, 0);
        return v;
      };
      const draw = () => {
        if (!W) return;
        const v = values(), key = JSON.stringify(v) + W;
        if (key === drawn) return;
        drawn = key;
        const wide = W > 560, H = 440, thick = 250, pitch = 37, x0 = wide ? 132 : 14, x1 = W - (wide ? 236 : 158), unit = thick / Math.max(INCOME, INCOME - v.net);
        const hs = items.map((it) => Math.max(v[it.id], 0) * unit), slots = hs.map((h) => Math.max(h + 8, pitch)), scale = Math.min((H - 8) / slots.reduce((a, b) => a + b, 0), 1);
        let from = (H - thick) / 2, y = Math.max((H - slots.reduce((a, b) => a + b * scale, 0)) / 2, 0);
        art.setAttribute("viewBox", `0 0 ${W} ${H}`);
        flow.classList.toggle("is-wide", wide);
        art.style.height = flow.style.height = H + "px";
        geo = items.map((it, n) => {
          const h = Math.max(hs[n], 1.5), c = y + (slots[n] * scale) / 2, a0 = from, b0 = c - h / 2, m = (x0 + x1) / 2;
          from += hs[n]; y += slots[n] * scale;
          it.path.setAttribute("d", `M${x0} ${a0}C${m} ${a0} ${m} ${b0} ${x1} ${b0}h8v${h}h-8C${m} ${b0 + h} ${m} ${a0 + h} ${x0} ${a0 + h}z`);
          it.li.style.transform = `translate(${x1 + 18}px, ${(c - 18).toFixed(1)}px)`;
          put(it.li.lastChild, money(v[it.id]));
          return { a: a0, b: b0, h, x0, x1 };
        });
        put(source.lastChild, money(INCOME));
        labels.firstChild.classList.toggle("is-minus", v.net < 0);
      };
      const paint = () => {
        const nowBill = bill(false), on = rooms().filter((r) => r.on);
        if (!touched) { heat.value = rooms().reduce((s, r) => s + r.target, 0) / 8; if (on.length) light.value = on.reduce((s, r) => s + r.level, 0) / on.length; }
        put(outs[0], num(Number(heat.value)) + " °C"); put(outs[1], (light.value / 100).toLocaleString(lang, { style: "percent" }));
        const next = bill(touched), diff = nowBill.heat + nowBill.light - next.heat - next.light;
        save.classList.toggle("is-more", diff < 0);
        put(save.firstChild, diff ? money(Math.abs(diff)) : money(0));
        put(save.lastChild, diff > 0 ? `${w.save}. ${w.year(money(diff * 12))}` : diff < 0 ? `${w.more}. ${w.year(money(-diff * 12))}` : w.same);
        draw();
        frame(0);
      };
      [heat, light].forEach((el) => el.addEventListener("input", () => { touched = true; reply.textContent = ""; paint(); }));
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        rooms().forEach((r) => { r.target = Number(heat.value); r.level = Number(light.value); });
        touched = false;
        reply.textContent = w.applied;
        log(w.applied);
        refresh();
      });
      const frame = (dt) => beads.forEach((b) => {
        const g = geo[b.lane];
        if (!g) return;
        b.t += dt * 0.16;
        if (b.t > 1) b.t -= 1;
        const t = b.t, k = 1 - t, m = (g.x0 + g.x1) / 2, x = k ** 3 * g.x0 + 3 * k * t * m + t ** 3 * g.x1, s = t * t * (3 - 2 * t);
        b.el.style.transform = `translate(${x.toFixed(1)}px, ${(g.a + (g.b - g.a) * s + g.h * b.off).toFixed(1)}px)`;
        b.el.style.opacity = Math.min(t, k) * 6 > 1 ? 0.9 : Math.min(t, k) * 5;
      });
      return { paint, frame, size() { W = flow.clientWidth; draw(); } };
    },

    /* ---------- Otomasyon: kural devresi ---------- */
    systems(box) {
      const board = box.querySelector(".lv-board"), art = board.querySelector("svg"), hub = board.querySelector(".lv-hub button"), said = box.querySelector(".lv-said");
      const ids = ["air", "empty", "stock", "clean"], wires = {};
      ids.forEach((id) => { const a = svg("path", { class: "wire" }), b = svg("path", { class: "wire" }); art.append(a, b); wires[id] = { a, b, in: board.querySelector(`[data-in="${id}"]`), out: board.querySelector(`[data-out="${id}"]`), button: board.querySelector(`[data-try="${id}"]`) }; });
      const enabled = (id) => document.querySelector(`[data-rule="${id}"]`).getAttribute("aria-pressed") === "true";
      const rooms = () => state.rooms.flatMap((l, f) => l.map((room, r) => ({ room, f, r, name: roomName(f, r) })));
      const used = (x) => usedAt(x.f, x.r);
      const lonely = () => rooms().filter((x) => x.room.on && !used(x)), due = () => rooms().filter((x) => x.room.dirty && !x.room.clean);
      const stuffy = () => rooms().sort((a, b) => b.room.co2 - a.room.co2)[0];
      const act = {
        air: () => { const x = rooms().filter((r) => !r.room.vent).sort((a, b) => b.room.co2 - a.room.co2)[0]; if (x) { x.room.vent = 8; return w.did.air(x.name); } },
        empty: () => { const l = lonely(); l.forEach((x) => (x.room.on = false)); return l.length && w.did.empty(l.length); },
        stock: () => { const l = ops.low(); if (l.length) ops.order(l); return l.length && w.did.stock(l.length); },
        clean: () => { const x = due()[0]; if (x) { ops.clean(x.f, x.r); return w.did.clean(x.name); } },
      };
      const flash = (el) => { if (!moving) return; el.classList.remove("is-hit"); void el.offsetWidth; el.classList.add("is-hit"); };
      // Isik noktasi telin uzerinde kayar
      const run = (path, faint = false, ms = 650) => {
        if (!moving || !path.getAttribute("d")) return Promise.resolve();
        const el = make("i", { className: "lv-pulse" + (faint ? " is-faint" : "") }), len = path.getTotalLength();
        el.setAttribute("aria-hidden", "true");
        board.append(el);
        const play = el.animate(Array.from({ length: 25 }, (_, k) => { const p = path.getPointAtLength((k / 24) * len); return { transform: `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)` }; }), { duration: ms, easing: "cubic-bezier(.4, 0, .5, 1)" });
        return new Promise((done) => (play.onfinish = play.oncancel = () => { el.remove(); done(); }));
      };
      const fire = async (id, act) => {
        const { a, b, in: sense, out } = wires[id];
        flash(sense);
        await run(a);
        flash(hub.parentElement);
        if (!enabled(id)) return void (said.textContent = w.blocked);
        await run(b);
        flash(out);
        const did = act?.();
        said.textContent = act ? did || w.idle : w.auto;
        if (did) { log(`${w.tried}: ${did}`, "auto"); refresh(); }
      };
      ids.forEach((id) => {
        const { button } = wires[id];
        button.addEventListener("click", async () => { if (button.getAttribute("aria-disabled") === "true") return; button.setAttribute("aria-disabled", "true"); await fire(id, act[id]); button.removeAttribute("aria-disabled"); });
        // Otomatik pilot kurali calistirinca sayac artar, devrede de gorunur
        new MutationObserver(() => { if (current === scenes.systems && !box.closest("[hidden]")) fire(id); }).observe(document.querySelector(`[data-ruleset="${id}"] [data-ran]`), { childList: true });
      });
      document.querySelector(".rules").addEventListener("click", () => queueMicrotask(paint));
      const paint = () => {
        const { tasks, ships } = ops.view(), x = stuffy(), low = ops.low().length;
        const read = { air: w.sense.air(x.name, num(x.room.co2, 0)), empty: w.sense.empty(lonely().length), stock: w.sense.stock(low), clean: w.sense.clean(due().length) };
        const alarm = { air: x.room.co2 > 1000, empty: lonely().length, stock: low, clean: due().length };
        const count = { air: rooms().filter((r) => r.room.vent > 0).length, empty: rooms().filter((r) => r.room.on).length, stock: ships.filter((s) => s.step < 2).length, clean: tasks.length };
        ids.forEach((id) => {
          put(wires[id].in.querySelector("small"), read[id]);
          put(wires[id].out.querySelector("small"), w.device[id](count[id]));
          wires[id].in.classList.toggle("is-alarm", !!alarm[id]);
          wires[id].out.classList.toggle("is-live", count[id] > 0);
          [wires[id].in, wires[id].out, wires[id].a, wires[id].b].forEach((el) => el.classList.toggle("is-off", !enabled(id)));
        });
      };
      const size = () => {
        const o = board.getBoundingClientRect(), h = hub.getBoundingClientRect(), hy = (k) => h.top - o.top + h.height * (0.26 + k * 0.16);
        art.setAttribute("viewBox", `0 0 ${o.width} ${o.height}`);
        ids.forEach((id, k) => {
          const s = wires[id].in.getBoundingClientRect(), d = wires[id].out.getBoundingClientRect(), curve = (xa, ya, xb, yb) => `M${xa} ${ya}C${(xa + xb) / 2} ${ya} ${(xa + xb) / 2} ${yb} ${xb} ${yb}`;
          wires[id].a.setAttribute("d", curve(s.right - o.left, s.top - o.top + s.height / 2, h.left - o.left, hy(k)));
          wires[id].b.setAttribute("d", curve(h.right - o.left, hy(k), d.left - o.left, d.top - o.top + d.height / 2));
        });
      };
      // Bosta: sensorler sirayla olcum yollar
      let wait = 0, turn = 0;
      const frame = (dt) => { wait += dt; if (wait > 1.6) { wait = 0; const id = ids[turn++ % 4]; if (enabled(id)) run(wires[id].a, true, 1300); } };
      return { paint, frame, size };
    },
  };

  /* ---------- Ortak saat: yalnizca gorunen bolum icin; insan sahneleri akici, digerleri saniyede en cok 30 kare ---------- */
  const runs = () => moving && current && seen && !document.hidden && !state.paused && !panel.classList.contains("scrolling");
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    if (now - last < (current.smooth ? 12 : 31)) return;
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    age += dt;
    if (goal !== null) { clock += (goal - clock) * Math.min(dt * 5, 1); if (goal - clock < 0.3) { clock = goal; goal = null; } }
    else if ((clock += dt) >= SHUT) { clock = state.clock = OPEN; newDay(); }
    state.clock = clock;
    current.frame(dt);
  };
  const wake = () => {
    if (runs()) { if (!raf) { clock = Math.max(state.clock, OPEN); last = performance.now(); raf = requestAnimationFrame(loop); } }
    else if (raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  const eye = new IntersectionObserver((list) => { list.forEach((e) => { if (e.target === current?.box) seen = e.isIntersecting; }); wake(); });
  const ruler = new ResizeObserver(() => { if (current?.box.offsetParent) current.size?.(); });
  document.addEventListener("visibilitychange", wake);
  new MutationObserver(wake).observe(panel, { attributes: true, attributeFilter: ["class"] });

  return {
    // Canli sahne acik degilken saati app.js ilerletir, buradaki sayac ona uyar
    ticking: () => !!raf,
    rest(min) { age += min; },
    at(min) { clock = min; goal = null; },
    open(id) {
      const box = document.querySelector(`#${id} [data-lv]`), kind = box?.dataset.lv;
      if (current) { eye.unobserve(current.box); ruler.unobserve(current.box); }
      if (!box) { current = null; return wake(); }
      current = scenes[kind] ??= { box, ...build[kind](box) };
      seen = true;
      eye.observe(box);
      ruler.observe(box);
      track();
      current.size?.();
      current.paint();
      wake();
    },
    paint() {
      if (moving && !raf) clock = state.clock;
      track();
      if (moving && !raf && goal !== null) { clock = state.clock = goal; goal = null; }
      // Hareket kisitliysa saat olcumlerle ilerler
      const now = performance.now();
      if (!moving && !state.paused) { const dt = Math.min((now - painted) / 1000, 3); age += dt; const over = goal === null && clock + dt >= SHUT; clock = state.clock = goal ?? (over ? OPEN : clock + dt); goal = null; if (over) return newDay(); }
      painted = now;
      if (current && !document.hidden) current.paint();
    },
  };
}
