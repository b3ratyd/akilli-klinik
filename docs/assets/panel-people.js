// Panelin insan bolumleri: yana kayan doktor kartlari, bina kesitinde personel, nokta bulutundan hasta figuru.
// panel-live.js kurar ve calistirir; hareket kisitliysa ya da duraklatildiysa sahneler son halinde durur.
import { FLOORS, DOCTORS, PATIENTS, STAFF } from "./data.js";
import { letters } from "./manage.js";

export function people({ i, w, lang, state, ops, visits, moving, log, refresh, panel, time, tools }) {
  const { all, put, make, clamp, mins, hm, nameOf, timeOf, press, locked, spent, onLeave, roomName, EXAM } = tools;
  const css = getComputedStyle(panel), tone = (n) => css.getPropertyValue(n).trim();
  const still = () => !moving || state.paused;
  const ease = (k) => k * k * (3 - 2 * k);
  // Sonradan eklenen kisinin yuzu: yukledigi fotograf ya da bas harfleri
  const face = (name, cls, photo) => (photo ? make("img", { className: cls, src: photo, alt: "" }) : make("span", { className: cls + " initials", textContent: letters(name) }));
  const ratio = (max) => Math.min(devicePixelRatio || 1, max);

  /* ---------- Doktorlar: yana kayan portre kartlari; suren muayene kartin altinda cizgiyle dolar ---------- */
  function doctors(box) {
    const ring = box.querySelector(".lv-ring"), orbs = all("[data-orb]", ring), runs = all(".lv-run", ring), rows = all("[data-lane]", box), agenda = box.querySelector(".lv-agenda");
    const card = (n) => document.querySelector(`[data-doctor="${n}"]`).closest("li"), clockEl = box.querySelector("[data-clock]"), go = box.querySelector("[data-go]");
    let team = DOCTORS.map((_, n) => n).slice(0, orbs.length), count = team.length; // kadrodakilerin sira numaralari
    let picked = 0, turn = moving ? -1.6 : 0, goal = 0, speed = 0, W = 0, drawn = null, hold = null, listed = "";
    const mine = (n) => visits.filter((v) => Number(v.dataset.doc) === n);
    const target = (n) => { const list = mine(n); return list.find((v) => v.dataset.status === "busy") || list.find((v) => v.dataset.status === "waiting"); };
    const line = (n) => {
      const v = target(n);
      if (onLeave(n) && v?.dataset.status !== "busy") return w.leave;
      if (!v) return w.free;
      if (v.dataset.status === "busy") return w.busy(nameOf(v), spent(v));
      const late = Math.floor(time.clock - mins(timeOf(v)));
      return late > 4 ? w.late(nameOf(v), late) : w.next(timeOf(v), nameOf(v));
    };
    const near = (n) => { let d = (team.indexOf(n) - goal) % count; if (d > count / 2) d -= count; if (d < -count / 2) d += count; return goal + d; }; // en kisa yon
    const pick = (n) => { picked = n; goal = near(n); paint(); };

    // Kadro degisince kartlar yenilenir: yeni gelen one alinir, ayrilan gizlenir
    const muster = () => {
      const built = orbs.length, was = team.indexOf(picked);
      for (let n = built; n < DOCTORS.length; n++) {
        const [name, field] = DOCTORS[n], photo = DOCTORS[n].photo, run = make("i", { className: "lv-run" });
        const orb = make("div", { className: "lv-orb" }, face(name, "lv-face", photo), make("div", {}, make("strong", { textContent: name }), make("small", { textContent: field[i] })), run);
        const row = make("li", {}, make("button", { type: "button", className: "lv-who" }, face(name, "face small", photo), make("span", {}, make("strong", { textContent: name }), make("small"))));
        orb.dataset.orb = row.dataset.lane = n;
        row.addEventListener("click", () => pick(n));
        ring.append(orb); rows[0].parentElement.append(row);
        orbs.push(orb); runs.push(run); rows.push(row);
      }
      const next = DOCTORS.flatMap((d, n) => (d.gone ? [] : [n]));
      if (String(next) === String(team)) return;
      team = next; count = team.length;
      orbs.forEach((orb, n) => { orb.hidden = rows[n].hidden = !team.includes(n); });
      if (!team.includes(picked)) picked = team[Math.min(was, count - 1)];
      turn = goal = team.indexOf(picked); speed = 0; drawn = null;
      if (DOCTORS.length > built) { picked = team[count - 1]; goal = near(picked); }
    };

    // Siradaki yer: secilen kart onde ve tam boy, digerleri iki yanda kuculup soluklasir.
    // Her satir ondekinden 0, 1, 2, 3, 4 adim uzaktaki deger; aradaki degerler egriyle bulunur
    const PATH = [0, 1.06, 1.5, 1.5, 0], SIZE = [1, 0.62, 0.42, 0.3, 0.24], GLOW = [1, 0.55, 0, 0, 0];
    const along = (list, d, odd) => { const n = Math.min(Math.floor(d), 3), k = d - n, at = (m) => (m < 0 ? (odd ? -list[1] : list[1]) : list[Math.min(m, 4)]), [a, b, c, e] = [at(n - 1), at(n), at(n + 1), at(n + 2)]; return b + 0.5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - e + k * (3 * (b - c) + e - a))); };
    const place = () => {
      if (!W || drawn === turn) return;
      drawn = turn;
      const reach = Math.min(W * 0.36, 330);
      team.forEach((who, n) => {
        const orb = orbs[who];
        let d = (((n - turn) % count) + count) % count;
        if (d > count / 2) d -= count;
        const far = Math.min(Math.abs(d), 4), size = along(SIZE, far);
        orb.style.transform = `translate(${(Math.sign(d) * along(PATH, far, true) * reach).toFixed(1)}px, 0) scale(${size.toFixed(4)})`;
        orb.style.opacity = (clamp(along(GLOW, far)) * (count > 1 ? clamp((count / 2 - far) * 3) : 1)).toFixed(3); // az kisi varken kart yan degistirirken gorunmez
        orb.style.zIndex = Math.round((4 - far) * 10);
      });
    };
    ring.addEventListener("pointerdown", (e) => { if (e.button) return; hold = { x: e.clientX, from: turn, last: turn, v: 0, at: e.timeStamp, moved: false, orb: e.target.closest("[data-orb]") }; });
    addEventListener("pointermove", (e) => {
      if (!hold) return;
      const dx = e.clientX - hold.x;
      if (!hold.moved && Math.abs(dx) < 6) return;
      if (!hold.moved) { hold.moved = true; ring.setPointerCapture?.(e.pointerId); }
      const next = hold.from - dx / Math.max(W * 0.34, 90), dt = Math.max(e.timeStamp - hold.at, 1) / 1000;
      hold.v = hold.v * 0.6 + ((next - hold.last) / dt) * 0.4; hold.last = next; hold.at = e.timeStamp;
      turn = goal = next; speed = 0;
      place();
    });
    const release = (e) => {
      if (!hold) return;
      const h = hold; hold = null;
      if (!h.moved) return void (h.orb && e.type === "pointerup" && pick(Number(h.orb.dataset.orb)));
      goal = Math.round(turn + clamp(h.v * 0.16, -1, 1));
      picked = team[((goal % count) + count) % count];
      paint();
    };
    addEventListener("pointerup", release); addEventListener("pointercancel", release);
    rows.forEach((row, n) => row.addEventListener("click", () => pick(n)));
    go.addEventListener("click", () => { const v = target(picked); if (v) press(v); });

    const paint = () => {
      muster();
      orbs.forEach((orb, n) => { orb.classList.toggle("is-live", target(n)?.dataset.status === "busy"); orb.classList.toggle("is-away", onLeave(n)); orb.classList.toggle("is-front", n === picked); });
      rows.forEach((row, n) => { row.classList.toggle("is-picked", n === picked); row.classList.toggle("is-live", target(n)?.dataset.status === "busy"); row.querySelector("button").setAttribute("aria-pressed", String(n === picked)); card(n).classList.toggle("is-picked", n === picked); });
      const list = mine(picked), key = picked + list.map((v) => nameOf(v) + timeOf(v) + v.dataset.status).join();
      if (key !== listed) {
        listed = key;
        agenda.replaceChildren(...(list.length ? list.map((v) => { const li = make("li", {}, make("span", { className: "time", textContent: timeOf(v) }), make("strong", { textContent: nameOf(v) }), make("small", { textContent: w.stage[v.dataset.status] })); li.dataset.status = v.dataset.status; return li; }) : [make("li", { className: "muted", textContent: w.empty })]));
      }
      const v = target(picked);
      put(box.querySelector("[data-name]"), `${DOCTORS[picked][0]}, ${DOCTORS[picked][1][i].toLocaleLowerCase(lang)}`);
      go.hidden = !v;
      if (v) { put(go, v.querySelector(".btn").textContent); go.disabled = locked(v); }
      frame(0);
    };
    const frame = (dt) => {
      if (still() && !hold) { turn = goal; speed = 0; }
      else if (!hold && (turn !== goal || speed)) {
        speed += ((goal - turn) * 70 - speed * 12.5) * dt; turn += speed * dt;
        if (Math.abs(goal - turn) < 0.0006 && Math.abs(speed) < 0.004) { turn = goal; speed = 0; }
      }
      place();
      put(clockEl, hm(time.clock));
      runs.forEach((run, n) => { const v = target(n), k = v?.dataset.status === "busy" ? clamp(time.spent(v) / EXAM).toFixed(3) : "0"; if (run.k !== k) { run.k = k; run.style.transform = `scaleX(${k})`; } });
      rows.forEach((row, n) => put(row.querySelector("small"), line(n)));
      put(box.querySelector("[data-line]"), line(picked));
    };
    return { smooth: true, paint, frame, size() { W = ring.clientWidth; drawn = null; place(); } };
  }

  /* ---------- Personel: bina kesitinde canli konum ---------- */
  // Kesit fotografini ceken kameranin aynisi: metre cinsinden yer -> goruntudeki yuzde
  const CROP = { x: 440, y: 105, w: 1040, h: 840 }, SPOTS = [[-3, -2], [3, -2], [-3, 2], [3, 2]], SIN = Math.sin(0.7), COS = Math.cos(0.7), LENS = 2 * Math.tan(Math.PI / 12), STOREY = 6.24;
  const see = (x, y, z) => {
    const b = y - 3.6 - SIN * 30, c = z - COS * 30, deep = -SIN * b - COS * c;
    return [(960 + ((x / deep / LENS) * 1080) - CROP.x) / CROP.w, (540 - (((COS * b - SIN * c) / deep) / LENS) * 1080 - CROP.y) / CROP.h, 1080 / deep / LENS / CROP.w];
  };
  const SEATS = [[-1.5, 1.1], [0.1, 1.45], [1.6, 1.1], [1.2, -0.2], [-0.9, -0.3], [-2.2, 0.2], [2.1, 0], [0, 0.8]];
  function staff(box) {
    const stage = box.querySelector(".lv-twin"), canvas = stage.querySelector("canvas"), pen = canvas.getContext("2d"), lights = all("[data-lit]", stage), notes = all("[data-cell]", stage), rows = all("[data-person]", box), go = box.querySelector("[data-go]");
    const clockEl = box.querySelector("[data-clock]"), now = box.querySelector(".lv-shiftbar b"), C = { lamp: tone("--lamp"), ink: tone("--on-lamp"), text: tone("--text"), dark: tone("--surface") }, font = css.fontFamily;
    let picked = 0, W = 0, H = 0, t = 0, idle = 0;
    const crew = () => ops.view().staff;
    const where = (n) => ops.place(n);
    const absent = (n) => (crew()[n].off ? w.away : ops.shiftOf(n) < 0 ? w.starts(STAFF[n][3].slice(0, 5)) : w.ended);
    const pin = ([name], n) => ({ n, tag: letters(name), name, show: 0, at: null, pos: null, from: null, to: null, k: 1, trail: [], hit: 9 });
    const pins = STAFF.slice(0, rows.length).map(pin);
    // Sonradan eklenen personel listeye ve kat planina katilir, ayrilan gizlenir
    const muster = () => {
      for (let n = pins.length; n < STAFF.length; n++) {
        const row = make("button", { type: "button", className: "lv-who" }, face(STAFF[n][0], "face small"), make("span", {}, make("strong", { textContent: STAFF[n][0] }), make("small")));
        row.dataset.person = n;
        row.addEventListener("click", () => choose(n));
        rows[0].closest("ul").append(make("li", {}, row));
        rows.push(row); pins.push(pin(STAFF[n], n)); picked = n;
      }
      rows.forEach((row, n) => (row.parentElement.hidden = !!crew()[n].gone));
      if (crew()[picked].gone) picked = crew().findIndex((p) => !p.gone);
    };
    const seat = (at, k) => { const [x, z] = SPOTS[at.r], [dx, dz] = SEATS[k % SEATS.length]; return at.f === 0 && at.r < 2 ? [x + dx, 0, -1.95] : [x + dx, at.f * STOREY, z + dz]; };

    const draw = () => {
      if (!W) return;
      pen.clearRect(0, 0, W, H);
      const main = pins[picked], on = main.at && !main.gone;
      if (on) { // secilen kisinin odasi
        const { f, r } = main.at, [x, z] = SPOTS[r], y = f * STOREY;
        pen.save();
        if (!f) { pen.beginPath(); pen.rect(0, H * 0.601, W, H); pen.clip(); }
        pen.beginPath(); [[-2.9, -1.9], [2.9, -1.9], [2.9, 1.9], [-2.9, 1.9]].forEach(([a, b]) => { const q = see(x + a, y, z + b); pen.lineTo(q[0] * W, q[1] * H); }); pen.closePath();
        pen.fillStyle = pen.strokeStyle = C.lamp; pen.globalAlpha = 0.14; pen.fill(); pen.globalAlpha = 0.75; pen.lineWidth = 1.5; pen.stroke();
        pen.restore();
      }
      const size = clamp(W * 0.021, 10, 15), stem = clamp(W * 0.05, 20, 34);
      const seen = pins.filter((p) => p.pos && p.show > 0.01).map((p) => ({ p, q: see(p.pos[0] + (p.k < 1 || still() ? 0 : Math.sin(t * 0.5 + p.n * 1.7) * 0.14), p.pos[1], p.pos[2] + (p.k < 1 || still() ? 0 : Math.cos(t * 0.4 + p.n) * 0.09)) })).sort((a, b) => a.q[1] - b.q[1]);
      for (const { p, q } of seen) {
        const low = clamp((p.pos[1] - 0.02) * 4 + (p.pos[2] > -1.9 ? 1 : 0)), x = q[0] * W, y = q[1] * H, m = q[2] * W, busy = p.at && p.at.why !== "home", me = p.n === picked, up = y - stem * low; // ust katin altinda kalan odada isaret yere iner
        // iz
        if (p.trail.length > 1) {
          pen.strokeStyle = C.lamp; pen.lineCap = "round";
          for (let k = 1; k < p.trail.length; k++) { const a = p.trail[k - 1], b = p.trail[k]; pen.globalAlpha = (k / p.trail.length) ** 2 * 0.9; pen.lineWidth = 1 + (k / p.trail.length) * 4; pen.beginPath(); pen.moveTo(a[0] * W, a[1] * H - stem * 0.8); pen.lineTo(b[0] * W, b[1] * H - stem * 0.8); pen.stroke(); }
        }
        const oval = (r, alpha, width) => { pen.globalAlpha = alpha * p.show; pen.lineWidth = width; pen.beginPath(); pen.ellipse(x, y, r, r * SIN, 0, 0, 7); pen.stroke(); };
        pen.strokeStyle = C.lamp;
        if (me) { const g = pen.createLinearGradient(0, y, 0, y - m * 3); g.addColorStop(0, C.lamp); g.addColorStop(1, "transparent"); pen.globalAlpha = 0.34; pen.fillStyle = g; pen.beginPath(); pen.moveTo(x - m * 0.42, y); pen.lineTo(x - m * 0.62, y - m * 3); pen.lineTo(x + m * 0.62, y - m * 3); pen.lineTo(x + m * 0.42, y); pen.ellipse(x, y, m * 0.42, m * 0.42 * SIN, 0, 0, Math.PI); pen.fill(); }
        oval(m * 0.4, me ? 1 : 0.7, me ? 2 : 1.4);
        if ((busy || me) && !still()) for (const o of [0, 0.5]) { const k = (t * 0.55 + o + p.n * 0.13) % 1; oval(m * (0.4 + k * 0.75), (1 - k) * 0.65, 1.4); }
        if (p.hit < 0.8) { const k = p.hit / 0.8; oval(m * (0.3 + k * 1.7), (1 - k) * 0.9, 2.4); }
        pen.globalAlpha = p.show; pen.lineWidth = 1.5; pen.strokeStyle = me ? C.text : C.lamp; pen.beginPath(); pen.moveTo(x, y); pen.lineTo(x, Math.min(up + size, y)); pen.stroke();
        pen.beginPath(); pen.arc(x, up, size, 0, 7); pen.fillStyle = busy ? C.lamp : C.dark; pen.fill(); pen.lineWidth = me ? 2.5 : 1.6; pen.stroke();
        pen.fillStyle = busy ? C.ink : me ? C.text : C.lamp; pen.font = `700 ${(size * 0.86).toFixed(1)}px ${font}`; pen.textAlign = "center"; pen.textBaseline = "middle"; pen.fillText(p.tag, x, up + 0.5);
        p.sx = x; p.sy = up;
      }
      if (on && main.pos) { // ad etiketi
        const slim = W < 480, name = slim ? main.name.split(" ")[0] : main.name; pen.font = `600 ${slim ? 11.5 : 13}px ${font}`;
        const wide = pen.measureText(name).width + (slim ? 14 : 20), x = clamp(main.sx, wide / 2 + 6, W - wide / 2 - 6), y = Math.max(main.sy - size - (slim ? 13 : 18), 16);
        pen.globalAlpha = 1; pen.fillStyle = C.text; pen.beginPath(); pen.roundRect(x - wide / 2, y - (slim ? 9 : 12), wide, slim ? 18 : 24, 12); pen.fill(); pen.fillStyle = C.ink; pen.fillText(name, x, y + 0.5);
      }
      pen.globalAlpha = 1;
    };
    const step = (dt) => {
      let busy = false;
      for (const p of pins) {
        const aim = p.gone || !p.at ? 0 : 1;
        if (p.show !== aim) { p.show = clamp(p.show + Math.sign(aim - p.show) * dt * 2.4); busy = true; }
        if (p.hit < 1) { p.hit += dt; busy = true; }
        if (p.k < 1) {
          busy = true;
          p.k = Math.min(p.k + dt / p.span, 1);
          const e = ease(p.k), hop = Math.sin(Math.PI * e) * p.lift;
          p.pos = p.from.map((v, c) => v + (p.to[c] - v) * e + (c === 1 ? hop : 0));
          p.trail.push(see(...p.pos)); if (p.trail.length > 26) p.trail.shift();
          if (p.k === 1 && p.lift > 0.5) p.hit = 0;
        } else if (p.trail.length) { p.trail.splice(0, 2); busy = true; }
      }
      return busy;
    };
    const paint = () => {
      muster();
      const groups = {}, spots = STAFF.map((_, n) => where(n));
      spots.forEach((at, n) => at && (groups[`${at.f}-${at.r}`] ??= []).push(n));
      pins.forEach((p, n) => {
        const at = spots[n];
        p.gone = !at;
        rows[n].classList.toggle("is-away", !at); rows[n].classList.toggle("is-busy", !!at && at.why !== "home"); rows[n].setAttribute("aria-pressed", String(n === picked));
        put(rows[n].querySelector("small"), at ? `${roomName(at.f, at.r)}, ${w.tasks[at.why]}` : absent(n));
        if (!at) return;
        const to = seat(at, groups[`${at.f}-${at.r}`].indexOf(n));
        p.at = at;
        if (!p.pos || still()) { p.pos = p.to = to; p.k = 1; if (still()) { p.show = 1; p.trail = []; p.hit = 9; } return; }
        if (String(to) === String(p.to)) return;
        const far = Math.hypot(to[0] - p.pos[0], to[1] - p.pos[1], to[2] - p.pos[2]);
        Object.assign(p, { from: p.pos, to, k: 0, span: clamp(far * 0.16, 0.5, 1.9), lift: far < 3 ? 0.25 : 0.9 + far * 0.12 });
      });
      if (still()) pins.forEach((p) => p.gone && (p.show = 0));
      lights.forEach((el) => { const [f, r] = el.dataset.lit.split("-"); el.classList.toggle("is-on", state.rooms[f][r].on); });
      notes.forEach((el) => {
        const [f, r] = el.dataset.cell.split("-").map(Number), room = state.rooms[f][r], busy = state.busy.some((b) => b[0] === f && b[1] === r);
        put(el, busy ? w.exam : room.clean ? w.cleaning : room.dirty ? w.dirty : room.vent > 0 ? w.vent : "");
      });
      const at = spots[picked], p = crew()[picked], [, role, , shift] = STAFF[picked], [a, b] = shift.split("–").map(mins);
      put(box.querySelector("[data-name]"), `${p.name}, ${role[i].toLocaleLowerCase(lang)}`);
      put(box.querySelector("[data-line]"), at ? `${w.at}: ${roomName(at.f, at.r)}, ${w.tasks[at.why]}` : absent(picked));
      put(box.querySelector("[data-shift]"), shift);
      box.querySelector("[data-span]").style.cssText = `left:${((a - 420) / 780) * 100}%;width:${((b - a) / 780) * 100}%`;
      go.hidden = p.kind !== "clean" || !at;
      put(go, at?.task ? w.finishTask : go.dataset.send);
      dial(); draw();
    };
    const choose = (n) => { picked = n; if (!still() && pins[n].pos) pins[n].hit = 0; paint(); };
    rows.forEach((el, n) => el.addEventListener("click", () => choose(n)));
    stage.addEventListener("click", (e) => {
      const o = canvas.getBoundingClientRect(), near = pins.filter((p) => p.show > 0.5).map((p) => [Math.hypot(p.sx - e.clientX + o.left, p.sy - e.clientY + o.top), p.n]).sort((a, b) => a[0] - b[0])[0];
      if (near && near[0] < 34) choose(near[1]);
    });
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
    const dial = () => { put(clockEl, hm(time.clock)); now.style.transform = `translateX(${clamp((time.clock - 420) / 780) * 100}%)`; };
    const frame = (dt) => { t += dt; idle += dt; const busy = step(dt); if (!busy && idle < 0.03) return; idle = 0; dial(); draw(); };
    return { smooth: true, paint, frame, size() { const r = ratio(2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * r; canvas.height = H * r; pen.setTransform(r, 0, 0, r, 0, 0); draw(); } };
  }

  /* ---------- Hastalar: nokta bulutundan figur ---------- */
  const DOTS = 6400, TALL = [1.61, 1.77], BODY = [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1]; // figur.bin: iki beden
  const SORE = [[0, 0.925, 0.08, 0.13], [0, 0.61, 0.08, 0.24], [-0.22, 0.56, 0.05, 0.18], [0, 0.99, 0, 0.12], [0, 0.6, -0.06, 0.24], [0, 0.5, 0.05, 0], [0.04, 0.925, 0.08, 0.1], [0, 0.6, 0.08, 0.22], [0, 0.63, 0.08, 0.18], [0, 0.95, 0.02, 0.18], [0, 0.85, -0.03, 0.13], [-0.26, 0.56, 0.05, 0.18]]; // sikayet bolgesi: x, boy orani, z, yaricap
  const EYE = 4.2, ZOOM = 3.95, TILT = 0.13;
  const VERTEX = `attribute vec3 a,b,p,q;attribute float r;uniform float k,t,yaw,beat,dot,asp,scan;uniform vec4 sore;uniform vec3 heart,body,lamp,red;varying vec4 c;
void main(){float e=smoothstep(r*.5,r*.5+.5,k),u=sin(3.1416*e),w=r*37.+t*.5;vec3 s=mix(a,b,e),n=mix(p,q,e);
s+=u*.2*vec3(sin(w*3.1+s.y*5.),sin(w*5.7)*.7,cos(w*4.3+s.y*4.));
float cy=cos(yaw),sy=sin(yaw),nz=n.z*cy-n.x*sy;vec3 v=vec3(s.x*cy+s.z*sy,s.y-.9,s.z*cy-s.x*sy);
v=vec3(v.x,v.y*${Math.cos(TILT).toFixed(4)}-v.z*${Math.sin(TILT).toFixed(4)},v.y*${Math.sin(TILT).toFixed(4)}+v.z*${Math.cos(TILT).toFixed(4)});float z=${EYE.toFixed(1)}-v.z;gl_Position=vec4(v.x*${ZOOM}/asp,v.y*${ZOOM},0.,z);
float l=(.15+.85*pow(1.-abs(nz),1.4))*mix(.22,1.,smoothstep(-.4,.25,nz)),g=exp(-pow((s.y-scan)*15.,2.)),h=sore.w>0.?smoothstep(sore.w,sore.w*.15,distance(s,sore.xyz))*(.72+.28*sin(t*3.6)):0.,o=smoothstep(.16,.02,distance(s,heart))*beat;
vec3 m=mix(body,vec3(1.),g*.55);m=mix(m,lamp*vec3(1.,.86,.72),min(h*1.5,1.));m=mix(m,red,min(o*1.5,1.));float f=clamp(l+g*.7+h*.22+o*.8,0.,1.)*(1.-u*.3);c=vec4(m*f,f*.75);gl_PointSize=dot*(1.+g*.4+h*.25+o*.7)*4.2/z;}`;
  const FRAGMENT = `precision mediump float;varying vec4 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=c*smoothstep(.5,.28,d);}`;
  function hologram(stage) {
    const canvas = stage.querySelector("canvas"), gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true }), tags = all("[data-tag]", stage);
    if (!gl) { stage.classList.add("is-flat"); return { size() {}, run() {}, show() {} }; }
    const program = (vs, fs) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, code]) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(p, s); }); gl.linkProgram(p); return p; };
    const rgb = (name) => { const h = tone(name); return [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255); };
    const dots = program(VERTEX, FRAGMENT), wire = program("attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}", "precision mediump float;uniform vec4 c;void main(){gl_FragColor=vec4(c.rgb*c.a,c.a);}");
    const at = {}, U = (n) => (at[n] ??= gl.getUniformLocation(dots, n)), A = Object.fromEntries(["a", "b", "p", "q", "r"].map((n) => [n, gl.getAttribLocation(dots, n)]));
    const tint = { blue: rgb("--data-5"), lamp: rgb("--lamp"), red: rgb("--alert") }, cloud = gl.createBuffer(), lines = gl.createBuffer(), hue = gl.getUniformLocation(wire, "c"), wa = gl.getAttribLocation(wire, "a");
    let ready = false, from = 2, to = 0, k = 0, t = 0, yaw = -0.45, spin = 0, W = 0, H = 0, sore = SORE[0], hold = null, slots = [];
    // Iki beden + dagilmis hal ayni tamponda durur; gecis yalnizca baslangic adresini degistirir
    const fill = (buffer) => {
      const f = new Float32Array(DOTS * 19), view = new DataView(buffer);
      for (let b = 0; b < 2; b++) for (let n = 0; n < DOTS; n++) for (let c = 0; c < 3; c++) {
        f[(b * DOTS + n) * 3 + c] = (view.getUint16((b * DOTS * 9) + (n * 3 + c) * 2, true) / 65535) * 2 - (c === 1 ? 0.1 : 1);
        f[((b + 3) * DOTS + n) * 3 + c] = view.getInt8(b * DOTS * 9 + DOTS * 6 + n * 3 + c) / 127;
      }
      for (let n = 0; n < DOTS; n++) { const g = n * 2.39996, r = 0.35 + 0.35 * ((n * 0.618) % 1); f.set([Math.cos(g) * r, ((n * 0.7548) % 1) * 1.9, Math.sin(g) * r], (2 * DOTS + n) * 3); f[DOTS * 18 + n] = (n * 0.5698) % 1; }
      gl.bindBuffer(gl.ARRAY_BUFFER, cloud); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW);
      ready = true; k = still() ? 1 : 0; draw();
    };
    fetch(new URL("./figur.bin", import.meta.url)).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(fill).catch(() => stage.classList.add("is-flat"));
    // Golgelendiricideki hesabin aynisi: etiket cizgileri ve halkalar icin
    const project = (x, y, z) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), vx = x * cy + z * sy, vy = y - 0.9, vz = z * cy - x * sy, d = EYE - (vy * Math.sin(TILT) + vz * Math.cos(TILT)); return [(vx * ZOOM * H) / W / d, ((vy * Math.cos(TILT) - vz * Math.sin(TILT)) * ZOOM) / d]; };
    const stroke = (mode, points, color, alpha) => { gl.uniform4f(hue, ...color, alpha); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.DYNAMIC_DRAW); gl.drawArrays(mode, 0, points.length / 2); };
    const circle = (r, y) => Array.from({ length: 65 }, (_, n) => project(Math.cos((n / 64) * 6.2832) * r, y, Math.sin((n / 64) * 6.2832) * r)).flat();
    const draw = (beat = 0.6) => {
      if (!ready || !W) return;
      const tall = TALL[to], scan = still() ? -1 : ((t * 0.34) % 1.35) * tall * 1.02 - 0.03, chest = [0.045, tall * 0.765, 0.07];
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(wire); gl.bindBuffer(gl.ARRAY_BUFFER, lines); gl.enableVertexAttribArray(wa); gl.vertexAttribPointer(wa, 2, gl.FLOAT, false, 0, 0);
      [[0.46, 0.55], [0.56, 0.3], [0.7, 0.16]].forEach(([r, alpha]) => stroke(gl.LINE_STRIP, circle(r, 0), tint.blue, alpha));
      const spokes = []; for (let n = 0; n < 36; n++) { const g = (n / 36) * 6.2832 - yaw - t * 0.12, r = n % 3 ? 0.6 : 0.56; spokes.push(...project(Math.cos(g) * r, 0, Math.sin(g) * r), ...project(Math.cos(g) * 0.64, 0, Math.sin(g) * 0.64)); }
      stroke(gl.LINES, spokes, tint.blue, 0.5);
      if (scan > 0 && scan < tall) stroke(gl.LINE_STRIP, circle(0.46, scan), tint.blue, 0.55);
      const s = [sore[0], sore[1] * tall, sore[2]], marks = [s, chest, [to ? 0.27 : 0.21, tall * 0.76, -0.02]];
      if (k > 0.75) slots.forEach(([x, y], n) => { const [px, py] = project(...marks[n]), bend = x + (px - x) * 0.3; stroke(gl.LINE_STRIP, [x, y, bend, y, px, py], n ? (n === 1 ? tint.red : tint.blue) : tint.lamp, 0.85 * Math.min((k - 0.75) * 4, 1)); });
      gl.useProgram(dots); gl.bindBuffer(gl.ARRAY_BUFFER, cloud);
      [["a", from * 3], ["b", to * 3], ["p", (from + 3) * 3], ["q", (to + 3) * 3]].forEach(([n, o]) => { gl.enableVertexAttribArray(A[n]); gl.vertexAttribPointer(A[n], 3, gl.FLOAT, false, 0, o * DOTS * 4); });
      gl.enableVertexAttribArray(A.r); gl.vertexAttribPointer(A.r, 1, gl.FLOAT, false, 0, DOTS * 18 * 4);
      gl.uniform1f(U("k"), k); gl.uniform1f(U("t"), t); gl.uniform1f(U("yaw"), yaw); gl.uniform1f(U("beat"), beat); gl.uniform1f(U("dot"), (H / 480) * 2.5 * (canvas.width / W)); gl.uniform1f(U("asp"), W / H); gl.uniform1f(U("scan"), scan);
      gl.uniform4f(U("sore"), ...s, sore[3]); gl.uniform3f(U("heart"), ...chest); gl.uniform3f(U("body"), ...tint.blue); gl.uniform3f(U("lamp"), ...tint.lamp); gl.uniform3f(U("red"), ...tint.red);
      gl.drawArrays(gl.POINTS, 0, DOTS);
    };
    // Parmakla ya da fareyle cevirme
    stage.addEventListener("pointerdown", (e) => { hold = { x: e.clientX, yaw }; stage.setPointerCapture?.(e.pointerId); });
    stage.addEventListener("pointermove", (e) => { if (!hold) return; const next = hold.yaw + (e.clientX - hold.x) * 0.011; spin = (next - yaw) * 60; yaw = next; if (still()) draw(); });
    ["pointerup", "pointercancel"].forEach((n) => stage.addEventListener(n, () => { hold = null; spin = clamp(spin, -6, 6); }));
    return {
      draw,
      size() {
        W = canvas.clientWidth; H = canvas.clientHeight;
        if (!W) return;
        const r = ratio(2), o = canvas.getBoundingClientRect();
        canvas.width = W * r; canvas.height = H * r;
        slots = tags.map((el) => { const b = el.getBoundingClientRect(), left = b.left + b.width / 2 < o.left + W / 2; return [(((left ? b.right : b.left) - o.left + (left ? 6 : -6)) / W) * 2 - 1, 1 - ((b.top + b.height / 2 - o.top) / H) * 2]; });
        draw();
      },
      show(n) { sore = SORE[n]; if (ready) { from = to; k = still() ? 1 : 0; } to = BODY[n]; draw(); },
      run(dt, beat) { t += dt; k = Math.min(k + dt / 1.5, 1); if (!hold) { spin += (0.42 - spin) * Math.min(dt * 1.6, 1); yaw += spin * dt; } draw(beat); },
    };
  }

  function patients(box) {
    const picks = all("[data-pick]", box), cards = all("[data-patient]:not([data-fresh])"), big = box.querySelector(".lv-screen canvas"), holo = hologram(box.querySelector(".lv-holo"));
    const tag = (n) => box.querySelector(`[data-tag="${n}"] strong`), bpmEl = box.querySelector("[data-bpm]"), bpEl = box.querySelector("[data-bp]");
    const colour = { line: tone("--ok"), grid: tone("--line"), bg: tone("--bg-deep") };
    const strip = make("div", { className: "lv-strip" }, make("canvas", { height: 72 }), make("p", { className: "hint", textContent: box.querySelector(".muted").textContent }));
    strip.firstChild.setAttribute("aria-hidden", "true");
    let picked = 0, shown = null, aim = null;
    // Bir atimin temsili bicimi: P, QRS ve T dalgalari
    const wave = (p) => [[0.16, 0.022, 0.12], [0.258, 0.01, -0.14], [0.29, 0.013, 1.05], [0.326, 0.012, -0.28], [0.52, 0.04, 0.24]].reduce((s, [c, d, h]) => s + h * Math.exp(-((p - c) ** 2) / (2 * d * d)), 0);
    const screen = (canvas) => {
      const ctx = canvas.getContext("2d");
      let W = 0, H = 0, x = 0, now = 0, y0 = null, bpm = 70;
      const y = () => H * 0.66 - wave((now * bpm / 60) % 1) * H * 0.5;
      const grid = (from, width) => { ctx.fillStyle = colour.bg; ctx.fillRect(from, 0, width, H); ctx.fillStyle = colour.grid; for (let g = Math.ceil(from / 28) * 28; g < from + width; g += 28) ctx.fillRect(g, 0, 1, H); for (let g = 14; g < H; g += 28) ctx.fillRect(from, g, width, 1); };
      const run = (dt) => {
        // Yalnizca yeni parca cizilir, onundeki serit silinir
        const from = x, steps = Math.max(Math.ceil(dt * 110 / 0.8), 1);
        grid(from + 1, dt * 110 + 26);
        ctx.beginPath(); ctx.strokeStyle = colour.line; ctx.lineWidth = 2.2; ctx.lineJoin = "round"; ctx.lineCap = "round";
        ctx.moveTo(x, y0 ?? y());
        for (let k = 0; k < steps; k++) { x += (dt * 110) / steps; now += dt / steps; ctx.lineTo(x, y()); }
        y0 = y();
        ctx.stroke();
        if (x > W) { x = 0; y0 = null; }
      };
      const size = () => {
        const r = ratio(1.5);
        W = canvas.clientWidth; H = canvas.clientHeight;
        if (!W) return;
        canvas.width = W * r; canvas.height = H * r;
        ctx.setTransform(r, 0, 0, r, 0, 0);
        x = 0; y0 = null; now = 0;
        grid(0, W);
        // Ekran bos baslamaz: once bir tam tur cizilir
        for (let t = 0; t < (moving ? 0.62 : 1) * W / 110; t += 0.04) run(0.04);
      };
      return { size, run: (dt) => W && run(dt), beat(v) { if (v !== bpm) { bpm = v; size(); } }, throb: () => { const p = (now * bpm / 60) % 1; return Math.exp(-(((p - 0.33) / 0.085) ** 2)) + 0.45 * Math.exp(-(((p - 0.53) / 0.07) ** 2)); } };
    };
    const main = screen(big), small = screen(strip.firstChild);
    const choose = (n) => { if (n !== picked) { picked = n; holo.show(n); } paint(); };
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
    // Olcumler eski degerden yenisine akar
    const read = () => { const [p, s, d] = shown.map(Math.round); put(bpmEl, p); put(bpEl, `${s}/${d}`); put(tag(1), `${p} ${bpmEl.dataset.unit}`); put(tag(2), `${s}/${d}`); };
    const paint = () => {
      if ("gone" in cards[picked].dataset) { const n = cards.findIndex((c) => !("gone" in c.dataset)); if (n >= 0) { picked = n; holo.show(n); } } // kaydi silinen hasta monitorden cikar
      picks.forEach((b, n) => (b.hidden = "gone" in cards[n].dataset));
      const [name, age, , complaint, before, , , pulse, bp] = PATIENTS[picked], [sys, dia] = bp.split("/").map(Number);
      picks.forEach((b, n) => b.setAttribute("aria-pressed", String(n === picked)));
      cards.forEach((c, n) => c.classList.toggle("is-picked", n === picked));
      main.beat(pulse);
      aim = [pulse, sys, dia];
      if (!shown || still()) shown = [...aim];
      read(); put(tag(0), complaint[i]);
      box.querySelector(".lv-bp i").style.transform = `translateX(${clamp((dia - 60) / 100) * 100}%) scaleX(${(sys - dia) / 100})`; // 60-160 arasi olcek
      const v = visits.find((x) => nameOf(x) === name && x.dataset.status !== "done");
      put(box.querySelector("[data-name]"), `${name}, ${age}, ${complaint[i].toLocaleLowerCase(lang)}`);
      put(box.querySelector("[data-line]"), v ? w.today(timeOf(v), DOCTORS[v.dataset.doc][0]) : w.noVisit(before));
    };
    cards.forEach((c, n) => { const file = c.querySelector("details"); if (file.open) mount(file, n); });
    return {
      smooth: true, paint,
      frame(dt) {
        if (!dt) return;
        main.run(dt); holo.run(dt, main.throb());
        if (strip.isConnected) small.run(dt);
        if (aim.some((v, n) => Math.abs(v - shown[n]) > 0.4)) { shown = shown.map((v, n) => v + (aim[n] - v) * Math.min(dt * 5, 1)); read(); }
        else if (String(shown) !== String(aim)) { shown = [...aim]; read(); }
      },
      size() { main.size(); holo.size(); if (strip.isConnected) small.size(); },
    };
  }

  return { doctors, staff, patients };
}
