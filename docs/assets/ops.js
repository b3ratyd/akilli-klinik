// Isletme: personel, temizlik gorevleri, stok ve sevkiyat. Durum burada tutulur; panel varsa ekrana cizilir.
import { FLOORS, STAFF, STOCK, SHIPMENTS, SUPPLIES_SPENT } from "./data.js";

const WORDS = {
  tr: {
    starts: (t) => `Vardiya ${t}`, ended: "Vardiyası bitti", after: "muayene bitince temizlenecek",
    on: "Görevde", off: "İzinli", leave: "İzne ayır", back: "Göreve al", working: "Temizlikte", done: "Tamamlandı olarak işaretle", nobody: "Görevli atanmadı",
    assigned: "temizlik görevi verildi", finished: "temizlik tamamlandı", noTask: "Açık temizlik görevi yok.", pickFirst: "Bu oda zaten temizlik listesinde.",
    ok: "Yeterli", low: "Azaldı", coming: "Yolda", order: "Sipariş ver", min: "alt sınır", ordered: "sipariş verildi", receive: "Teslim al", received: "teslim alındı", steps: ["Sipariş verildi", "Yolda", "Teslim edildi"], onRoad: "yola çıktı",
  },
  en: {
    starts: (t) => `Shift from ${t}`, ended: "Shift ended", after: "will be cleaned after the exam",
    on: "On duty", off: "On leave", leave: "Put on leave", back: "Back on duty", working: "Cleaning", done: "Mark as done", nobody: "No one assigned",
    assigned: "cleaning assigned", finished: "cleaning done", noTask: "No open cleaning tasks.", pickFirst: "This room is already on the cleaning list.",
    ok: "In stock", low: "Low", coming: "On the way", order: "Order", min: "minimum", ordered: "ordered", receive: "Receive delivery", received: "received", steps: ["Ordered", "On the way", "Delivered"], onRoad: "is on the way",
  },
};

export const plain = (s) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const one = (s, root = document) => root.querySelector(s);
const all = (s, root = document) => [...root.querySelectorAll(s)];
const el = (tag, props = {}, ...children) => { const n = Object.assign(document.createElement(tag), props); n.append(...children); return n; };

export function createOps({ lang, state }) {
  const i = lang === "tr" ? 0 : 1, w = WORDS[lang];
  const staff = STAFF.map(([name, , kind, , salary]) => ({ name, kind, salary, off: false }));
  const stock = STOCK.map(([name, unit, qty, min, goal, price, , words]) => ({ name: name[i], unit: unit[i], qty, min, goal, price, words: words.split(" ") }));
  const ships = SHIPMENTS.map(([no, item, qty, step, from, date]) => ({ no, item: stock[item], qty, step, from, date }));
  let used = 0, tasks = [], spent = SUPPLIES_SPENT, log = () => {}, update = () => {}, money = String, seen = "";
  const roomName = (f, r) => FLOORS[f].rooms[r][i];
  // Vardiya: -1 baslamadi, 0 is basinda, 1 bitti (saat temsili klinik saatidir)
  const shiftOf = (n) => { const [a, b] = STAFF[n][3].split("–").map((s) => s.split(":").reduce((h, m) => h * 60 + Number(m), 0)); return state.clock < a ? -1 : state.clock >= b ? 1 : 0; };
  const ready = (p) => !p.off && !p.gone && shiftOf(staff.indexOf(p)) === 0;
  const inExam = (t) => state.busy.some(([f, r]) => f === t.f && r === t.r);
  const cleaners = () => staff.filter((p) => p.kind === "clean" && ready(p));
  const loadOf = (p) => tasks.filter((t) => t.who === p).length;
  const pick = () => cleaners().sort((a, b) => loadOf(a) - loadOf(b))[0] || null; // en az isi olan gorevli
  const pending = (s) => ships.some((x) => x.item === s && x.step < 2);
  const roads = () => ships.filter((x) => x.step === 1);

  // Temsili: siparis birkac saniye sonra yola cikar
  const depart = (ship, wait) => setTimeout(() => { if (ship.step === 0) { ship.step = 1; log(`SV-${ship.no} ${w.onRoad}`); update(); } }, wait);

  const duty = (card, n) => one("[data-duty]", card).addEventListener("click", () => {
    const p = staff[n];
    p.off = !p.off;
    // izne ayrilanin isleri baskasina gecer; donen kisi bosta kalan isleri alir
    tasks.forEach((t) => { if (t.who === p && p.off) t.who = pick(); else if (!t.who) t.who = pick(); });
    log(p.name + ": " + (p.off ? w.off : w.on));
    update();
  });

  const api = {
    payroll: () => staff.reduce((sum, p) => sum + (p.gone ? 0 : p.salary), 0),
    spent: () => spent,
    view: () => ({ staff, tasks, stock, ships, pending }), // canli sahneler buradan okur
    low: () => stock.filter((s) => s.qty < s.min && !pending(s)),
    // Komutta adi gecen urun, yoksa azalan tum urunler
    find: (text) => { const hit = stock.filter((s) => s.words.some((x) => new RegExp("\\b" + x).test(text))); return hit.length ? hit.filter((s) => !pending(s)) : api.low(); },
    clean(f, r, who) {
      const room = state.rooms[f][r], old = tasks.find((t) => t.f === f && t.r === r);
      if (old) return old.who?.name;
      const task = { f, r, who: who || pick(), left: 10 };
      tasks.push(task);
      room.clean = true;
      return task.who?.name;
    },
    shiftOf,
    // Kisi nerede: temizlik gorevi, suren muayene ya da havalandirma varsa oraya gider
    place(n) {
      const p = staff[n], [f, r] = STAFF[n][5];
      if (!ready(p)) return null;
      const task = tasks.find((t) => t.who === p && !inExam(t));
      if (task) return { f: task.f, r: task.r, why: "clean", task };
      const exam = p.kind === "nurse" && state.busy[staff.filter((q) => q.kind === "nurse" && ready(q)).indexOf(p)];
      if (exam) return { f: exam[0], r: exam[1], why: "help" };
      if (p.kind === "tech") { const at = state.rooms.flatMap((l, a) => l.map((room, b) => [room.vent > 0, a, b])).find((x) => x[0]); if (at) return { f: at[1], r: at[2], why: "vent" }; }
      return { f, r, why: "home" };
    },
    inside: (f, r) => staff.some((_, n) => { const at = api.place(n); return at && at.f === f && at.r === r; }),
    // Temizlik temsili 10 saniye surer; her gorevli sirayla calisir, muayene suren oda bekler
    tick(sec) {
      const hands = new Set();
      tasks.slice().forEach((t) => {
        if (!t.who || !ready(t.who)) t.who = pick();
        if (!t.who || hands.has(t.who) || inExam(t)) return;
        hands.add(t.who);
        if ((t.left -= sec) <= 0) api.finish(t);
      });
    },
    tidy(f, r) { tasks = tasks.filter((t) => t.f !== f || t.r !== r); Object.assign(state.rooms[f][r], { clean: false, dirty: false }); },
    finish(task) {
      tasks = tasks.filter((t) => t !== task);
      Object.assign(state.rooms[task.f][task.r], { clean: false, dirty: false });
      log(roomName(task.f, task.r) + ": " + w.finished);
      update();
    },
    order(items) {
      items.forEach((s) => {
        const ship = { no: Math.max(...ships.map((x) => x.no)) + 1, item: s, qty: Math.max(s.goal - s.qty, 5), step: 0, from: i ? "Kuzey Medikal (fictional)" : "Kuzey Medikal (temsili)", date: new Date().toLocaleDateString("tr", { day: "2-digit", month: "2-digit" }) };
        ships.unshift(ship);
        log(`${s.name}: ${w.ordered} (${ship.qty} ${s.unit})`);
        depart(ship, 5000);
      });
      update();
    },
    receive(ship) {
      if (ship.step !== 1) return;
      ship.step = 2;
      ship.item.qty += ship.qty;
      spent += ship.qty * ship.item.price;
      log(`SV-${ship.no}: ${ship.item.name} ${w.received}`);
      update();
    },
    receiveAll() { const list = roads(); list.forEach(api.receive); return list.length; },
    // Her muayene bir numune tupu, her altinci muayene bir kutu eldiven ve maske bitirir
    use() { (++used % 6 ? [8] : [8, 4, 5]).forEach((n) => { if (stock[n].qty > 0) stock[n].qty--; }); },
    // Kadroya katilan ve ayrilan kisi
    hire(row, card, n) { const [name, , kind, , salary] = row; STAFF.push(row); staff.push({ name, kind, salary, off: false }); duty(card, n); tasks.forEach((t) => (t.who ??= pick())); },
    dismiss(n) { staff[n].gone = true; tasks.forEach((t) => { if (t.who === staff[n]) t.who = pick(); }); },
    bind(tools) {
      ({ log, money, update } = tools);
      all("[data-staff]").forEach(duty);
      ships.filter((x) => x.step === 0).forEach((x) => depart(x, 25000));
      const form = one("#clean-form"), note = one(".reply", form);
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const [f, r] = one("#clean-room").value.split("-").map(Number);
        if (tasks.some((t) => t.f === f && t.r === r)) return (note.textContent = w.pickFirst);
        const who = api.clean(f, r, staff[Number(one("#clean-who").value)]);
        note.textContent = `${roomName(f, r)}: ${inExam({ f, r }) ? w.after : w.assigned} (${who || w.nobody}).`;
        log(note.textContent);
        update();
      });
      one("#order-low").addEventListener("click", () => api.order(api.low()));
      all("[data-stock]").forEach((row, n) => one("button", row).addEventListener("click", () => api.order([stock[n]])));
      api.paint();
    },
    paint() {
      if (!one("[data-staff]")) return;
      const key = JSON.stringify([staff.map((p, n) => [p.off, p.gone, shiftOf(n)]), tasks.map((t) => [t.f, t.r, t.who?.name]), stock.map((s) => s.qty), ships.map((s) => [s.no, s.step])]);
      if (key === seen) return;
      seen = key;
      all("[data-staff]").forEach((card, n) => {
        const p = staff[n], busy = loadOf(p) > 0, badge = one(".badge", card);
        const turn = shiftOf(n);
        badge.textContent = p.off ? w.off : turn < 0 ? w.starts(STAFF[n][3].slice(0, 5)) : turn ? w.ended : busy ? w.working : w.on;
        badge.classList.toggle("is-busy", busy && !turn);
        badge.classList.toggle("is-off", p.off || turn !== 0);
        one("[data-duty]", card).firstChild.textContent = p.off ? w.back : w.leave;
      });
      const who = one("#clean-who"), kept = who.value;
      who.replaceChildren(...staff.map((p, n) => [p, n]).filter(([p]) => p.kind === "clean" && ready(p)).map(([p, n]) => new Option(p.name, n)));
      if ([...who.options].some((o) => o.value === kept)) who.value = kept;
      one("#clean-form button").disabled = !who.options.length;
      one("#tasks").replaceChildren(...(tasks.length ? tasks.map((t) => {
        const b = el("button", { type: "button", className: "btn btn--ghost", textContent: w.done });
        b.setAttribute("aria-label", `${w.done}: ${roomName(t.f, t.r)}`);
        b.addEventListener("click", () => api.finish(t));
        return el("li", {}, el("strong", { textContent: roomName(t.f, t.r) }), el("span", { className: "muted", textContent: t.who?.name || w.nobody }), b);
      }) : [el("li", { className: "muted", textContent: w.noTask })]));
      const team = staff.filter((p) => !p.gone);
      one("#duty-count").textContent = `${team.filter(ready).length}/${team.length}`;
      one("#staff-pay").textContent = money(api.payroll());
      one("#task-count").textContent = tasks.length;

      // Stok
      all("[data-stock]").forEach((row, n) => {
        const s = stock[n], low = s.qty < s.min, soon = pending(s), badge = one(".badge", row);
        row.classList.toggle("is-low", low);
        one(".qty", row).textContent = s.qty;
        one(".level", row).style.setProperty("--v", Math.min(s.qty / s.goal, 1));
        badge.textContent = low ? (soon ? `${w.low}, ${w.coming.toLocaleLowerCase(lang)}` : w.low) : w.ok;
        badge.classList.toggle("is-low", low);
        one("button", row).disabled = soon;
      });
      const low = api.low();
      one("#low-count").textContent = stock.filter((s) => s.qty < s.min).length;
      one("#ship-count").textContent = ships.filter((s) => s.step < 2).length;
      one("#spent").textContent = money(spent);
      one("#order-low").disabled = !low.length;
      one("#ships").replaceChildren(...ships.slice(0, 6).map((s) => {
        const steps = el("ol", { className: "route" }, ...w.steps.map((name, n) => { const step = el("li", { className: n <= s.step ? "past" : "", textContent: name }); if (n === s.step) step.setAttribute("aria-current", "step"); return step; }));
        steps.style.setProperty("--v", s.step / 2);
        const b = el("button", { type: "button", className: "btn", textContent: w.receive, disabled: s.step !== 1 });
        b.setAttribute("aria-label", `${w.receive}: SV-${s.no}`);
        b.addEventListener("click", () => api.receive(s));
        const item = el("li", { className: "ship" }, el("div", {}, el("strong", { textContent: `${s.item.name}, ${s.qty} ${s.item.unit}` }), el("span", { className: "muted", textContent: `SV-${s.no}, ${s.date}, ${s.from}` }), el("span", { textContent: money(s.qty * s.item.price) })), steps);
        if (s.step < 2) item.append(b);
        return item;
      }));
    },
  };
  return api;
}
