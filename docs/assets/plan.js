// Paneldeki bina gorunumu. clinic3d.js ile ayni komutlari alir ama hazir cizilmis gorselleri kullanir:
// yalnizca saydamlik ve tasima degisir, bu yuzden telefonda da takilmaz.
export function createPlan(root, { lang, onPick }) {
  const one = (s) => root.querySelector(s), all = (s) => [...root.querySelectorAll(s)];
  const [busyWord, openWord, shutWord, waitWord, offWord] = JSON.parse(root.dataset.say);
  const film = one(".pl-film"), room = one(".pl-room"), photo = room.querySelector("img"), veil = room.querySelector("i"), note = one(".pl-note");
  const parts = all("[data-chip]").map((chip) => {
    const at = chip.dataset.chip, [f, r] = at.split("-").map(Number);
    const part = { at, f, r, chip, name: chip.querySelector("span").textContent, value: chip.querySelector("strong"), lit: one(`[data-lit="${at}"]`), zone: one(`[data-zone="${at}"]`) };
    [chip, part.zone].forEach((el) => el.addEventListener("click", () => onPick(f, r)));
    return part;
  });
  const percent = (n) => (n / 100).toLocaleString(lang, { style: "percent" });
  const degree = (n) => n.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "°";
  const put = (el, text) => { if (el.textContent !== text) el.textContent = text; };
  let rooms = null, mode = "light", inside = null, picked = parts[0], busy = [], waiting = 0, open = true, pan = 0;

  const value = (it) => (mode === "air" ? Math.round(it.co2) + " ppm" : mode === "temp" ? degree(it.temp) : it.on ? percent(it.level) : offWord);
  const examIn = (p) => busy.some(([f, r]) => f === p.f && r === p.r);
  // Lejanttaki renk gecisi: maviden kirmiziya
  const hue = (it) => 209 - Math.min(Math.max(mode === "temp" ? (it.temp - 17) / 11 : (it.co2 - 450) / 900, 0), 1) * 202;
  function paint(active) {
    if (!rooms) return;
    if (root.dataset.mode !== mode) root.dataset.mode = mode;
    for (const p of parts) {
      const it = rooms[p.f][p.r], exam = examIn(p), text = value(it);
      p.lit.style.opacity = it.on ? 0.35 + it.level * 0.0065 : 0;
      if (mode !== "light") p.zone.style.setProperty("--h", Math.round(hue(it)));
      put(p.value, text);
      p.chip.classList.toggle("is-busy", exam);
      p.chip.setAttribute("aria-label", [p.name, text, exam && busyWord].filter(Boolean).join(", "));
      if (!active) continue;
      const on = active[0] === p.f && active[1] === p.r;
      p.chip.setAttribute("aria-pressed", String(on));
      p.zone.classList.toggle("is-on", on);
      if (on) picked = p;
    }
    if (inside) {
      const it = rooms[inside.f][inside.r];
      veil.style.opacity = it.on ? (100 - it.level) * 0.0055 : 0.74;
    }
    // Kat ve oda gorunumunde secili oda, tum binada giris ve bekleyenler yazar
    const told = inside || (Number(film.dataset.view) === picked.f && picked);
    if (told) put(note, [told.name, value(rooms[told.f][told.r]), examIn(told) && busyWord].filter(Boolean).join(", "));
    else put(note, (open ? openWord : shutWord) + (waiting ? `, ${waiting} ${waitWord}` : ""));
  }

  const look = (x) => {
    pan = Math.min(Math.max(x, -1), 1);
    photo.style.setProperty("--pan", pan);
    all("[data-turn]").forEach((b) => (b.disabled = Number(b.dataset.turn) === pan));
  };
  function setInside(next) {
    inside = next;
    room.hidden = !next;
    film.inert = !!next;
    all("[data-turn]").forEach((b) => (b.hidden = !next));
    one(".turn span").hidden = !!next;
  }
  // Odanin icinde surukleyerek saga sola bakilir
  let from = null;
  room.addEventListener("pointerdown", (e) => { from = [e.clientX, pan]; room.setPointerCapture(e.pointerId); room.classList.add("is-held"); });
  room.addEventListener("pointermove", (e) => { if (from) look(from[1] - (e.clientX - from[0]) / (room.clientWidth * 0.25)); });
  ["pointerup", "pointercancel"].forEach((type) => room.addEventListener(type, () => { from = null; room.classList.remove("is-held"); }));

  return {
    setFloor(f) { setInside(null); film.dataset.view = f; paint(); },
    enter(f, r) {
      const next = parts.find((p) => p.f === f && p.r === r), src = room.dataset.src + next.at + ".webp";
      if (photo.getAttribute("src") !== src) photo.src = src;
      setInside(next);
      look(0);
      paint();
    },
    setRooms(list, kind, active) { rooms = list; mode = kind; paint(active); },
    setPeople(_, exams, count) { busy = exams; waiting = count; paint(); },
    setDoor(state) { open = state; paint(); },
    turn(dir) { look(pan + dir); },
  };
}
