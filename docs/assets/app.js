import { drawClinic } from "./clinic.js";

// Mobil menu: ac/kapat, Esc ile kapat
const burger = document.querySelector(".burger");
const nav = document.querySelector(".nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
}
burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    burger.focus();
  }
});

// 3D klinik: surukle veya dugmelerle dondur
document.querySelectorAll(".stage").forEach((stage) => {
  const svg = stage.querySelector("svg");
  const names = JSON.parse(stage.dataset.names);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let angle = 0, frame = 0, startX = null, startAngle = 0, moved = false;
  const draw = () => (svg.innerHTML = drawClinic(names, angle));
  const turnTo = (target) => {
    cancelAnimationFrame(frame);
    if (calm) { angle = target; return draw(); }
    const from = angle, t0 = performance.now();
    const step = (now) => {
      const p = Math.min((now - t0) / 500, 1);
      angle = from + (target - from) * (1 - (1 - p) ** 3);
      draw();
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };
  stage.querySelectorAll("[data-turn]").forEach((b) =>
    b.addEventListener("click", () => turnTo(angle + Number(b.dataset.turn) * Math.PI / 2)));
  svg.addEventListener("pointerdown", (e) => {
    cancelAnimationFrame(frame);
    startX = e.clientX; startAngle = angle; moved = false;
  });
  addEventListener("pointermove", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 6) moved = true;
    if (moved) { angle = startAngle + dx / 120; draw(); }
  });
  ["pointerup", "pointercancel"].forEach((type) => addEventListener(type, () => (startX = null)));
  // Surukleme degilse odaya tiklama: isigi ac/kapat
  svg.addEventListener("click", (e) => {
    if (moved) return;
    const room = e.target.dataset.floor || [...e.target.closest("g")?.classList ?? []].find((c) => c.startsWith("of-"))?.slice(3);
    if (room) document.querySelector(`button[data-room="${room}"]`)?.click();
  });
});

// Ana sayfa: tek dugmeyle tum isiklar
const allLights = document.querySelector("[data-all]");
if (allLights) {
  const svg = document.querySelector(".showcase .plan");
  const chip = document.querySelector(".chips strong");
  const first = chip.textContent;
  let on = true;
  allLights.addEventListener("click", () => {
    on = !on;
    ["r1", "r2", "office", "wait"].forEach((id) => svg.classList.toggle("on-" + id, on));
    allLights.textContent = on ? allLights.dataset.off : allLights.dataset.on;
    chip.textContent = on ? first : document.documentElement.lang === "tr" ? "Işık kapalı" : "Light off";
  });
}

// Demo paneli
const panel = document.querySelector("[data-panel]");
if (panel) {
  const all = (s) => [...panel.querySelectorAll(s)];
  const one = (s) => panel.querySelector(s);
  const set = (id, value) => (document.getElementById(id).textContent = value);
  const svg = one(".plan");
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
  show(tabs.find((t) => t.getAttribute("aria-controls") === location.hash.slice(1)) || tabs[0]);

  // Olay gunlugu
  const log = (message) => {
    const item = document.createElement("li");
    const time = new Date().toLocaleTimeString(document.documentElement.lang, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    item.innerHTML = `<time>${time}</time> <span></span>`;
    item.querySelector("span").textContent = message;
    const list = document.getElementById("log");
    list.querySelector("[data-empty]")?.remove();
    list.prepend(item);
    while (list.children.length > 5) list.lastChild.remove();
  };

  // Temsili enerji hesabi: temel yuk + aydinlatma + klima
  const energy = () => {
    const lit = all('[data-room][aria-pressed="true"]').length;
    const kw = 0.3 + lit * 0.4 + Math.abs(Number(temp.dataset.value) - 18) * 0.15;
    set("stat-lit", lit);
    set("kw", kw.toLocaleString(document.documentElement.lang, { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + " kW");
    one("meter").value = kw;
  };

  // Isiklar, kapi, klima
  const press = (button, on) => {
    if (on === (button.getAttribute("aria-pressed") === "true")) return;
    button.setAttribute("aria-pressed", String(on));
    const state = on ? button.dataset.on : button.dataset.off;
    button.querySelector("[data-state]").textContent = state;
    if (button.dataset.room) svg.classList.toggle("on-" + button.dataset.room, on);
    else svg.classList.toggle("door-open", on);
    energy();
    log(button.querySelector("span").textContent + ": " + state);
  };
  all(".switch").forEach((b) => b.addEventListener("click", () => press(b, b.getAttribute("aria-pressed") !== "true")));
  const setTemp = (value) => {
    if (value < 16 || value > 30 || value === Number(temp.dataset.value)) return;
    temp.dataset.value = value;
    temp.textContent = value + " °C";
    energy();
    log(temp.dataset.label + ": " + value + " °C");
  };
  all("[data-temp]").forEach((b) => b.addEventListener("click", () => setTemp(Number(temp.dataset.value) + Number(b.dataset.temp))));

  // Senaryolar: tek dugmeyle isik + kapi + klima
  all("[data-scene]").forEach((button) => button.addEventListener("click", () => {
    const scene = JSON.parse(button.dataset.scene);
    log(button.textContent);
    all("button[data-room]").forEach((b) => press(b, scene.rooms.includes(b.dataset.room)));
    press(door, scene.open);
    setTemp(scene.temp);
    all("[data-scene]").forEach((b) => b.classList.toggle("active", b === button));
  }));

  // Muayene akisi: bekliyor -> muayenede -> tamamlandi
  const visits = all("[data-visit]");
  const startText = visits[0].querySelector("button").textContent;
  const waitText = visits[0].querySelector(".badge").textContent;
  const refresh = () => {
    const active = visits.filter((v) => v.dataset.status === "busy");
    set("stat-wait", visits.filter((v) => v.dataset.status === "waiting").length);
    set("stat-exam", active.length);
    svg.dataset.waiting = visits.filter((v) => v.dataset.status === "waiting").length;
    ["r1", "r2", "office", "wait"].forEach((id) => svg.classList.toggle("busy-" + id, active.some((v) => v.dataset.in === id)));
    all("[data-doctor]").forEach((d) => {
      const on = active.some((v) => v.dataset.doc === d.dataset.doctor);
      d.textContent = on ? panel.dataset.busy : panel.dataset.free;
      d.classList.toggle("is-busy", on);
    });
    // Dolu odada ikinci muayene baslatilamaz
    visits.filter((v) => v.dataset.status === "waiting").forEach((v) => {
      v.querySelector("button").disabled = active.some((a) => a.dataset.in === v.dataset.in);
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
    if (status === "busy") press(one(`button[data-room="${visit.dataset.in}"]`), true);
    if (status !== "waiting") log(visit.querySelector("h3").textContent + ": " + badge.textContent);
    refresh();
  };
  visits.forEach((v) => v.querySelector("button").addEventListener("click", () =>
    move(v, v.dataset.status === "waiting" ? "busy" : "done")));

  // "Gunu canlandir": acilis, muayeneler, kapanis
  const play = one("[data-play]");
  let timers = [];
  const stop = () => {
    timers.forEach(clearTimeout);
    timers = [];
    play.textContent = play.dataset.start;
    play.setAttribute("aria-pressed", "false");
  };
  play.addEventListener("click", () => {
    if (timers.length) return stop();
    show(tabs[0]);
    visits.forEach((v) => move(v, "waiting"));
    const [open, noon, close] = all("[data-scene]");
    const [a, b, c, d] = visits;
    const steps = [() => open.click(), () => move(a, "busy"), () => move(b, "busy"), () => move(a, "done"), () => move(c, "busy"),
      () => move(b, "done"), () => move(c, "done"), () => noon.click(), () => move(d, "busy"), () => move(d, "done"), () => close.click(), stop];
    play.textContent = play.dataset.stop;
    play.setAttribute("aria-pressed", "true");
    timers = steps.map((run, i) => setTimeout(run, i * 1600 + 200));
  });

  // Hasta arama
  document.getElementById("search").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLocaleLowerCase("tr");
    const rows = all("[data-patient]");
    rows.forEach((r) => (r.hidden = !r.querySelector("h3").textContent.toLocaleLowerCase("tr").includes(q)));
    document.getElementById("none").hidden = rows.some((r) => !r.hidden);
  });
  energy();
  refresh();
}

// Iletisim formu: dogrulama (gercek gonderim yok)
const form = document.querySelector("form[data-demo]");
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
