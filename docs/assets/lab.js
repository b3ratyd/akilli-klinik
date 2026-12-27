// Akilli Sistemler sayfasi: sekiz oda canli olculur; secilen olay secilen odada, sensorden telefona kadar oynatilir
const lab = document.querySelector(".lab");
const lang = document.documentElement.lang;
const { scenes, use, off } = JSON.parse(lab.dataset.lab);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lit = Object.fromEntries([...lab.querySelectorAll("[data-lit]")].map((el) => [el.dataset.lit, el]));
const picks = [...lab.querySelectorAll("[data-scene]")], steps = [...lab.querySelectorAll(".chain li")];
const ping = lab.querySelector(".ping"), wave = lab.querySelector(".wave");
const rooms = [...lab.querySelectorAll("[data-probe]")].map((el, n) => ({ ...JSON.parse(el.dataset.room), at: el.dataset.probe, el, n, title: el.querySelector("span"), out: el.querySelector("strong") }));

let run = 0, scene = scenes[0], focus = null, seen = true; // yeni olay secilince eskisi birakilir
const wait = (ms) => new Promise((ok) => setTimeout(ok, calm ? 0 : ms));
const light = (at, on) => lit[at].classList.toggle("off", !on);
const degree = (n) => n.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " °C";
const ppm = (n) => (Math.round(n / 5) * 5).toLocaleString(lang) + " ppm";
const show = (n) => (scene.metric === "temp" ? degree(n) : ppm(n));
const read = (r, sway = 0) => ({ use: () => use[r.on], air: () => ppm(Math.min(r.co2, 960) + sway * 12), temp: () => degree(r.temp + sway * 0.12), light: () => (r.on ? (r.level / 100).toLocaleString(lang, { style: "percent" }) : off) })[scene.metric]();
const write = (r, text) => { if (r.out.textContent !== text) r.out.textContent = text; };

// Olayin disindaki odalar da olculmeye devam eder: her saniye birkac oda yeni degerini yazar
let beat = 0;
setInterval(() => {
  if (!seen || calm || document.hidden || !["air", "temp"].includes(scene.metric)) return;
  beat++;
  for (const r of rooms) if (r !== focus && (r.n + beat) % 3 === 0) { write(r, read(r, Math.sin(beat * 0.7 + r.n * 2))); r.out.animate?.([{ opacity: 0.35 }, { opacity: 1 }], { duration: 500, easing: "ease-out" }); }
}, 900);
new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(lab);

// Deger akarak degisir
function flow(id, from, to, limit, ms = 1300) {
  return new Promise((ok) => {
    const t0 = performance.now();
    const step = (t) => {
      if (id !== run) return ok();
      const k = calm ? 1 : Math.min((t - t0) / ms, 1), n = from + (to - from) * (1 - (1 - k) ** 3);
      write(focus, show(n));
      focus.el.classList.toggle("bad", n > limit);
      k < 1 ? requestAnimationFrame(step) : ok();
    };
    requestAnimationFrame(step);
  });
}

async function play(index, at) {
  const id = ++run;
  scene = scenes[index];
  const whole = !scene.home; // kapanis butun binada olur
  focus = whole ? null : rooms.find((r) => r.at === (at || scene.home));
  const cold = scene.cold && focus?.at === "1-0" ? scene.cold : null, told = cold || scene;
  picks.forEach((b, n) => b.setAttribute("aria-pressed", String(n === index)));
  for (const r of rooms) {
    r.el.classList.remove("bad", "good");
    r.el.classList.toggle("focus", r === focus);
    r.el.setAttribute("aria-pressed", String(r === focus));
    r.title.textContent = r === focus && cold ? cold.label : r.name;
    light(r.at, scene.metric === "use" ? (r === focus ? 0 : r.on) : 1);
    write(r, whole ? (r.level / 100).toLocaleString(lang, { style: "percent" }) : r === focus && scene.metric === "use" ? use[0] : r === focus && cold ? degree(cold.base) : read(r));
  }
  steps.forEach((li, n) => { li.classList.remove("on"); li.querySelector("strong").textContent = told.steps[n]; });
  ping.classList.remove("on");
  const [x, y] = (focus ? lit[focus.at] : lit["0-0"]).dataset.mid.split(" ");
  wave.style.left = x + "%"; wave.style.top = y + "%";
  const reach = async (n) => { if (id !== run) return false; steps[n].classList.add("on"); return true; };
  const base = cold ? cold.base : scene.metric === "temp" ? focus?.temp : Math.min(focus?.co2 ?? 0, 760), back = cold ? cold.back : scene.metric === "temp" ? 22 : 690;

  await wait(700);
  // 1: sensor olcer
  if (!(await reach(0))) return;
  wave.classList.remove("go"); void wave.offsetWidth; wave.classList.add("go");
  if (scene.peak) await flow(id, base, told.peak, told.limit);
  await wait(900);
  // 2: merkez karar verir
  if (!(await reach(1))) return;
  await wait(1100);
  // 3: cihaz calisir
  if (!(await reach(2))) return;
  if (scene.metric === "use") { light(focus.at, 1); write(focus, use[1]); }
  if (scene.peak) await flow(id, told.peak, back, told.limit, 1700);
  if (whole) for (const r of [...rooms].reverse()) { if (id !== run) return; light(r.at, 0); write(r, off); await wait(200); }
  if (id !== run) return;
  focus?.el.classList.add("good");
  await wait(700);
  // 4: sahibin telefonuna haber gelir
  if (!(await reach(3))) return;
  ping.querySelector("p").textContent = told.ping.replace("{room}", focus?.name || "");
  ping.classList.add("on");
}

picks.forEach((b, n) => b.addEventListener("click", () => play(n)));
rooms.forEach((r) => r.el.addEventListener("click", () => play(scene.home ? scenes.indexOf(scene) : 0, r.at)));
play(0);
