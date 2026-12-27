// Panel bolumlerinin canli sahneleri. Her bolum ilk acilista kurulur; yalnizca acik ve ekrandaki bolum calisir.
// Hareketler sadece transform ve opacity kullanir. Sayilar panelin gercek durumundan okunur.
import { FLOORS, DOCTORS, PATIENTS, STAFF, STOCK, COSTS, INCOME, roomCost } from "./data.js";

const many = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`; // Ingilizce cogul
const WORDS = {
  tr: {
    next: (t, p) => `Sıradaki: ${t}, ${p}`, late: (p, m) => `${p} ${m} dakikadır bekliyor`, busy: (p, m) => `Muayenede: ${p}, ${m} dk`, free: "Bugün başka randevusu yok", leave: "İzinli", start: "Muayeneyi başlat", finish: "Muayeneyi bitir",
    at: "Şu an", tasks: { clean: "temizlik yapıyor", help: "muayeneye yardım ediyor", vent: "havalandırmayı kontrol ediyor", home: "görev yerinde" }, away: "Bugün izinli", finishTask: "Temizliği bitir", dirty: "Temizlik bekliyor", cleaning: "Temizleniyor", exam: "Muayene sürüyor", vent: "Havalandırılıyor",
    today: (t, d) => `Bugün ${t}, ${d}`, noVisit: (d) => `Son ziyaret ${d}`, min: "dk",
    days: (n) => (n > 30 ? "30+ gün" : `${n} gün`), depot: "Depoda hazırlanıyor", road: (m) => `Yolda, yaklaşık ${m} sn (temsili)`, here: "Kapıda, teslim alabilirsiniz", receive: "Teslim al", none: "Yolda sipariş yok.",
    left: "Kalan", costs: ["Doktor maaşları", "Personel maaşları", "İlaç ve malzeme"], heat: "Isıtma", light: "Aydınlatma", save: "ayda tasarruf", year: (m) => `Yılda ${m}`, more: "ayda ek gider", same: "Şimdiki ayarlarla aynı", applied: "Yeni ayarlar tüm odalara uygulandı.",
    sense: { air: (r, v) => `${r}, ${v} ppm`, empty: (n) => (n ? `${n} boş odada ışık açık` : "Boş odaların ışığı kapalı"), stock: (n) => (n ? `${n} ürün sipariş bekliyor` : "Stok yeterli"), clean: (n) => (n ? `${n} oda temizlik bekliyor` : "Bekleyen oda yok") },
    device: { air: (n) => (n ? `${n} odada çalışıyor` : "Beklemede"), empty: (n) => `${n} odada ışık açık`, stock: (n) => (n ? `${n} sipariş yolda` : "Bekleyen sipariş yok"), clean: (n) => (n ? `${n} açık görev` : "Açık görev yok") },
    did: { air: (r) => `${r} havalandırılıyor.`, empty: (n) => `${n} boş odanın ışığı kapatıldı.`, stock: (n) => `${n} ürün sipariş edildi.`, clean: (r) => `${r} için temizlik görevi verildi.` }, idle: "Sensör okundu, şu an yapılacak bir şey yok.", blocked: "Bu kural kapalı, merkez komutu durdurdu.", tried: "Kural denendi", auto: "Otomatik pilot kuralı çalıştırdı.",
  },
  en: {
    next: (t, p) => `Next: ${t}, ${p}`, late: (p, m) => `${p} has been waiting ${m} min`, busy: (p, m) => `In exam: ${p}, ${m} min`, free: "No more appointments today", leave: "On leave", start: "Start examination", finish: "Finish examination",
    at: "Now", tasks: { clean: "cleaning", help: "helping with an exam", vent: "checking the ventilation", home: "at their post" }, away: "On leave today", finishTask: "Finish cleaning", dirty: "Needs cleaning", cleaning: "Being cleaned", exam: "Exam in progress", vent: "Ventilating",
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

export function initLive({ lang, state, ops, visits, ledger, money, num, moving, log, panel, refresh }) {
  const i = lang === "tr" ? 0 : 1, w = WORDS[lang];
  const scenes = {}, began = new Map();
  let clock = 535, goal = null, age = 0, current = null, seen = true, raf = 0, last = 0, painted = performance.now();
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
      if (clock < t) goal = t;
    });
  };

  const build = {
    /* ---------- Doktorlar: gunun seritleri ---------- */
    doctors(box) {
      const nows = all(".lv-now", box), lanes = all("[data-lane]", box), cards = all("[data-doctor]").map((b) => b.closest("li"));
      const clockEl = box.querySelector("[data-clock]"), go = box.querySelector("[data-go]"), blocks = new Map();
      let picked = 0;
      const doctorVisits = (n) => visits.filter((v) => Number(v.dataset.doc) === n);
      const target = (n) => { const list = doctorVisits(n); return list.find((v) => v.dataset.status === "busy") || list.find((v) => v.dataset.status === "waiting"); };
      const line = (n) => {
        const v = target(n);
        if (onLeave(n) && v?.dataset.status !== "busy") return w.leave;
        if (!v) return w.free;
        if (v.dataset.status === "busy") return w.busy(nameOf(v), spent(v));
        const late = Math.floor(clock - mins(timeOf(v)));
        return late > 4 ? w.late(nameOf(v), late) : w.next(timeOf(v), nameOf(v));
      };
      const pick = (n) => { picked = n; paint(); };
      lanes.forEach((lane, n) => lane.addEventListener("click", () => pick(n)));
      go.addEventListener("click", () => { const v = target(picked); if (v) press(v); });
      const paint = () => {
        for (const [v, el] of blocks) if (!visits.includes(v)) { el.remove(); blocks.delete(v); }
        visits.forEach((v) => {
          let el = blocks.get(v);
          if (!el) {
            el = make("span", { className: "lv-block" }, make("i"), make("b", { textContent: nameOf(v).split(" ")[0] }), make("em", { textContent: nameOf(v).split(/\s+/).map((p) => p[0]).slice(0, 2).join("") }), make("small", { textContent: timeOf(v) }));
            const t = clamp(mins(timeOf(v)), OPEN, SHUT - EXAM);
            el.style.cssText = `left:${((t - OPEN) / (SHUT - OPEN)) * 100}%;width:${(EXAM / (SHUT - OPEN)) * 100}%`;
            blocks.set(v, el);
            lanes[v.dataset.doc].querySelector(".lv-track").append(el);
          }
          el.dataset.status = v.dataset.status;
        });
        lanes.forEach((lane, n) => {
          lane.classList.toggle("is-picked", n === picked);
          lane.classList.toggle("is-away", onLeave(n));
          lane.classList.toggle("is-live", target(n)?.dataset.status === "busy");
          lane.querySelector("button").setAttribute("aria-pressed", String(n === picked));
          cards[n].classList.toggle("is-picked", n === picked);
        });
        const v = target(picked);
        put(box.querySelector("[data-name]"), DOCTORS[picked][0]);
        go.hidden = !v;
        if (v) { put(go, v.dataset.status === "busy" ? w.finish : w.start); go.disabled = locked(v); }
        frame();
      };
      const frame = () => {
        const x = `translateX(${((clock - OPEN) / (SHUT - OPEN)) * 100}%)`;
        nows.forEach((el) => (el.style.transform = x));
        put(clockEl, hm(clock));
        for (const [v, el] of blocks) el.firstChild.style.transform = `scaleX(${v.dataset.status === "waiting" ? 0 : v.dataset.status === "done" ? 1 : clamp((age - began.get(v)) / EXAM, 0.04)})`;
        lanes.forEach((lane, n) => put(lane.querySelector("small"), line(n)));
        put(box.querySelector("[data-line]"), line(picked));
      };
      return { paint, frame };
    },

    /* ---------- Personel: kat plani ---------- */
    staff(box) {
      const plan = box.querySelector(".lv-plan"), tokens = all("[data-person]", plan), cells = all("[data-cell]", plan), go = box.querySelector("[data-go]");
      const clockEl = box.querySelector("[data-clock]"), now = box.querySelector(".lv-shiftbar b"), spot = [];
      let picked = 0, rects = {};
      const crew = () => ops.view().staff;
      // Kisi nerede: temizlik gorevi, suren muayene ya da havalandirma varsa oraya gider
      const where = (n) => {
        const p = crew()[n], home = STAFF[n][5];
        if (p.off) return null;
        const task = ops.view().tasks.find((t) => t.who === p);
        if (task) return { f: task.f, r: task.r, why: "clean", task };
        const nurses = STAFF.flatMap((s, k) => (s[2] === "nurse" && !crew()[k].off ? [k] : []));
        const exam = state.busy[nurses.indexOf(n)];
        if (p.kind === "nurse" && exam) return { f: exam[0], r: exam[1], why: "help" };
        if (p.kind === "tech") { const at = state.rooms.flatMap((l, f) => l.map((room, r) => [room.vent > 0, f, r])).find((x) => x[0]); if (at) return { f: at[1], r: at[2], why: "vent" }; }
        return { f: home[0], r: home[1], why: "home" };
      };
      const measure = () => {
        const o = plan.getBoundingClientRect(), rel = (el) => { const b = el.getBoundingClientRect(); return { x: b.left - o.left, y: b.top - o.top, w: b.width, h: b.height }; };
        rects = { cells: Object.fromEntries(cells.map((c) => [c.dataset.cell, rel(c)])), halls: all(".lv-hall", plan).map(rel), stairs: all(".lv-hall i", plan).map(rel) };
      };
      const walk = (el, from, to, next) => {
        const mid = (f) => rects.halls[f].y + rects.halls[f].h / 2 - 22, door = (at) => { const c = rects.cells[`${at.f}-${at.r}`]; return [c.x + c.w / 2 - 22, mid(at.f)]; }, stair = (f) => [rects.stairs[f].x + rects.stairs[f].w / 2 - 22, mid(f)];
        const path = [next.from];
        if (from.f !== to.f || from.r !== to.r) path.push(door(from), ...(from.f !== to.f ? [stair(from.f), stair(to.f)] : []), door(to));
        path.push(next.to);
        const far = path.map((p, k) => (k ? Math.hypot(p[0] - path[k - 1][0], p[1] - path[k - 1][1]) : 0)), total = far.reduce((a, b) => a + b, 0);
        if (total < 2) return;
        let sum = 0;
        el.animate(path.map((p, k) => ({ transform: `translate(${p[0]}px, ${p[1]}px)`, offset: (sum += far[k]) / total })), { duration: clamp(total * 3.6, 350, 3600), easing: "ease-in-out" });
      };
      const paint = (jump = false) => {
        const o = plan.getBoundingClientRect(), groups = {};
        const spots = tokens.map((_, n) => where(n));
        spots.forEach((at, n) => at && (groups[`${at.f}-${at.r}`] ??= []).push(n));
        tokens.forEach((el, n) => {
          const at = spots[n];
          el.classList.toggle("is-away", !at);
          el.tabIndex = at ? 0 : -1;
          el.classList.toggle("is-busy", !!at && at.why !== "home");
          el.setAttribute("aria-pressed", String(n === picked));
          if (!at) return;
          const c = rects.cells[`${at.f}-${at.r}`], mates = groups[`${at.f}-${at.r}`], k = mates.indexOf(n), per = Math.max(Math.floor((c.w - 16) / 50), 1), rows = Math.ceil(mates.length / per);
          const to = [c.x + 12 + (k % per) * 50, c.y + c.h - 54 - (rows - 1 - Math.floor(k / per)) * 48], key = to.join() + at.f + at.r;
          if (spot[n]?.key === key) return;
          const b = el.getBoundingClientRect(), old = spot[n];
          el.style.transform = `translate(${to[0]}px, ${to[1]}px)`;
          if (old && !jump && moving) walk(el, old.at, at, { from: [b.left - o.left, b.top - o.top], to });
          spot[n] = { key, at };
        });
        cells.forEach((cell) => {
          const [f, r] = cell.dataset.cell.split("-").map(Number), room = state.rooms[f][r], busy = state.busy.some((b) => b[0] === f && b[1] === r);
          cell.classList.toggle("lit", room.on);
          cell.classList.toggle("is-due", room.dirty || room.clean);
          put(cell.querySelector("small"), busy ? w.exam : room.clean ? w.cleaning : room.dirty ? w.dirty : room.vent > 0 ? w.vent : "");
        });
        const at = spots[picked], p = crew()[picked], [, role, , shift] = STAFF[picked], [a, b] = shift.split("–").map(mins);
        put(box.querySelector("[data-name]"), `${p.name}, ${role[i].toLocaleLowerCase(lang)}`);
        put(box.querySelector("[data-line]"), at ? `${w.at}: ${roomName(at.f, at.r)}, ${w.tasks[at.why]}` : w.away);
        put(box.querySelector("[data-shift]"), shift);
        box.querySelector("[data-span]").style.cssText = `left:${((a - 420) / 780) * 100}%;width:${((b - a) / 780) * 100}%`;
        go.hidden = p.kind !== "clean" || p.off;
        put(go, at?.task ? w.finishTask : go.dataset.send);
        frame();
      };
      tokens.forEach((el, n) => el.addEventListener("click", () => { picked = n; paint(); }));
      go.addEventListener("click", () => {
        const at = where(picked);
        if (at?.task) return ops.finish(at.task);
        // Once temizlik bekleyen, yoksa bos ve listede olmayan oda
        const rooms = state.rooms.flatMap((l, f) => l.map((room, r) => ({ room, f, r }))).filter((x) => !x.room.clean && !state.busy.some((b) => b[0] === x.f && b[1] === x.r) && !(x.f === 1 && x.r === 2));
        const to = rooms.find((x) => x.room.dirty) || rooms.sort((x, y) => y.room.co2 - x.room.co2)[0];
        if (!to) return;
        ops.clean(to.f, to.r, crew()[picked]);
        log(`${roomName(to.f, to.r)}: ${w.cleaning.toLocaleLowerCase(lang)} (${crew()[picked].name})`);
        refresh();
      });
      const frame = () => { put(clockEl, hm(clock)); now.style.transform = `translateX(${clamp((clock - 420) / 780) * 100}%)`; };
      return { paint, frame, size() { measure(); paint(true); } };
    },

    /* ---------- Hastalar: monitor ---------- */
    patients(box) {
      const picks = all("[data-pick]", box), cards = all("[data-patient]").filter((c) => c.querySelector("details")), big = box.querySelector("canvas");
      const css = getComputedStyle(panel), tone = (n) => css.getPropertyValue(n).trim();
      const colour = { line: tone("--ok"), grid: tone("--line"), dot: tone("--text"), bg: tone("--bg-deep") };
      const strip = make("div", { className: "lv-strip" }, make("canvas", { height: 72 }), make("p", { className: "hint", textContent: box.querySelector(".muted").textContent }));
      strip.firstChild.setAttribute("aria-hidden", "true");
      let picked = 0;
      // Bir atimin temsili bicimi: P, QRS ve T dalgalari
      const wave = (p) => [[0.16, 0.022, 0.12], [0.258, 0.01, -0.14], [0.29, 0.013, 1.05], [0.326, 0.012, -0.28], [0.52, 0.04, 0.24]].reduce((s, [c, d, h]) => s + h * Math.exp(-((p - c) ** 2) / (2 * d * d)), 0);
      const screen = (canvas) => {
        const ctx = canvas.getContext("2d");
        let W = 0, H = 0, x = 0, time = 0, y0 = null, bpm = 70;
        const y = () => H * 0.66 - wave((time * bpm / 60) % 1) * H * 0.5;
        const grid = (from, width) => { ctx.fillStyle = colour.bg; ctx.fillRect(from, 0, width, H); ctx.fillStyle = colour.grid; for (let g = Math.ceil(from / 28) * 28; g < from + width; g += 28) ctx.fillRect(g, 0, 1, H); for (let g = 14; g < H; g += 28) ctx.fillRect(from, g, width, 1); };
        const run = (dt) => {
          // Yalnizca yeni parca cizilir, onundeki serit silinir
          const from = x, steps = Math.max(Math.ceil(dt * 110 / 0.8), 1);
          grid(from + 1, dt * 110 + 26);
          ctx.beginPath(); ctx.strokeStyle = colour.line; ctx.lineWidth = 2.2; ctx.lineJoin = "round"; ctx.lineCap = "round";
          ctx.moveTo(x, y0 ?? y());
          for (let k = 0; k < steps; k++) { x += (dt * 110) / steps; time += dt / steps; ctx.lineTo(x, y()); }
          y0 = y();
          ctx.stroke();
          if (x > W) { x = 0; y0 = null; }
        };
        const size = () => {
          const ratio = Math.min(devicePixelRatio, 1.5);
          W = canvas.clientWidth; H = canvas.clientHeight;
          if (!W) return;
          canvas.width = W * ratio; canvas.height = H * ratio;
          ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
          x = 0; y0 = null; time = 0;
          grid(0, W);
          // Ekran bos baslamaz: once bir tam tur cizilir
          for (let t = 0; t < (moving ? 0.62 : 1) * W / 110; t += 0.04) run(0.04);
        };
        return { size, run: (dt) => W && run(dt), beat(v) { if (v !== bpm) { bpm = v; size(); } } };
      };
      const main = screen(big), small = screen(strip.firstChild);
      const choose = (n) => { picked = n; paint(); };
      picks.forEach((b, n) => b.addEventListener("click", () => choose(n)));
      box.querySelector("[data-go]").addEventListener("click", () => {
        const file = cards[picked].querySelector("details");
        file.open = true;
        file.scrollIntoView({ block: "center", behavior: moving ? "smooth" : "auto" });
        file.querySelector("summary").focus({ preventScroll: true });
      });
      const mount = (file, n) => { file.append(strip); choose(n); small.beat(PATIENTS[n][7]); small.size(); };
      cards.forEach((card, n) => card.querySelector("details").addEventListener("toggle", (e) => {
        if (e.target.open) mount(e.target, n);
        else if (e.target.contains(strip)) strip.remove();
      }));
      const paint = () => {
        const [name, age2, , complaint, before, , , pulse, bp] = PATIENTS[picked], [sys, dia] = bp.split("/").map(Number);
        picks.forEach((b, n) => b.setAttribute("aria-pressed", String(n === picked)));
        cards.forEach((c, n) => c.classList.toggle("is-picked", n === picked));
        main.beat(pulse);
        put(box.querySelector("[data-bpm]"), pulse); put(box.querySelector("[data-bp]"), bp);
        const bar = box.querySelector(".lv-bp i"); // 60-160 arasi olcek
        bar.style.transform = `translateX(${clamp((dia - 60) / 100) * 100}%) scaleX(${(sys - dia) / 100})`;
        const v = visits.find((x) => nameOf(x) === name && x.dataset.status !== "done");
        put(box.querySelector("[data-name]"), `${name}, ${age2}, ${complaint[i].toLocaleLowerCase(lang)}`);
        put(box.querySelector("[data-line]"), v ? w.today(timeOf(v), DOCTORS[v.dataset.doc][0]) : w.noVisit(before));
      };
      cards.forEach((c, n) => { const file = c.querySelector("details"); if (file.open) mount(file, n); });
      return { paint, frame(dt) { if (!dt) return; main.run(dt); if (strip.isConnected) small.run(dt); }, size() { main.size(); if (strip.isConnected) small.size(); } };
    },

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
          el.setAttribute("aria-label", `${nameOf(v)}, ${timeOf(v)}${s === "done" ? "" : ": " + v.querySelector(".btn").textContent}`);
        }
        all("[data-n]", box).forEach((n) => put(n, visits.filter((v) => v.dataset.status === n.dataset.n).length));
        all("[data-slot]", box).forEach((slot) => {
          const [f, r] = slot.dataset.slot.split("-").map(Number), room = state.rooms[f][r], doc = DOCTORS.findIndex((d) => d[2] === f && d[3] === r);
          const busy = visits.some((v) => v.dataset.status === "busy" && v.dataset.at === slot.dataset.slot);
          slot.classList.toggle("is-live", busy);
          put(slot.querySelector("small"), !busy && room.clean ? w.cleaning : !busy && room.dirty ? w.dirty : !busy && onLeave(doc) ? w.leave : DOCTORS[doc][0]);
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
      const length = way.getTotalLength(), dots = Array.from({ length: 121 }, (_, k) => { const p = way.getPointAtLength((k / 120) * length); return [p.x, p.y]; });
      const vans = new Map(), gone = new Set();
      let load = 1, order = "", ready = false;
      all("[data-load]", box).forEach((b) => b.addEventListener("click", () => { load = Number(b.dataset.load); all("[data-load]", box).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); paint(); }));
      const put3 = (van) => {
        const k = clamp(van.p) * 120, a = dots[Math.floor(k)], b = dots[Math.min(Math.floor(k) + 1, 120)], m = k % 1, s = map.clientWidth / 480;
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
      const used = (x) => state.busy.some((b) => b[0] === x.f && b[1] === x.r) || (x.f === 0 && x.r === 2 && state.waiting > 0) || (x.f === 0 && x.r === 0 && state.door);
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

  /* ---------- Ortak saat: saniyede en cok 30 kare, yalnizca gorunen bolum icin ---------- */
  const runs = () => moving && current && seen && !document.hidden && !state.paused && !panel.classList.contains("scrolling");
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    if (now - last < 31) return;
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    age += dt;
    if (goal !== null) { clock += (goal - clock) * Math.min(dt * 5, 1); if (goal - clock < 0.3) { clock = goal; goal = null; } }
    else if ((clock += dt) >= SHUT) clock = OPEN;
    current.frame(dt);
  };
  const wake = () => {
    if (runs()) { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
    else if (raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  const eye = new IntersectionObserver((list) => { list.forEach((e) => { if (e.target === current?.box) seen = e.isIntersecting; }); wake(); });
  const ruler = new ResizeObserver(() => { if (current?.box.offsetParent) current.size?.(); });
  document.addEventListener("visibilitychange", wake);
  new MutationObserver(wake).observe(panel, { attributes: true, attributeFilter: ["class"] });

  return {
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
      track();
      // Hareket kisitliysa saat olcumlerle ilerler
      const now = performance.now();
      if (!moving && !state.paused) { const dt = Math.min((now - painted) / 1000, 3); age += dt; clock = goal ?? (clock + dt >= SHUT ? OPEN : clock + dt); goal = null; }
      painted = now;
      if (current && !document.hidden) current.paint();
    },
  };
}
