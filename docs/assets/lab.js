// Akilli Sistemler sayfasi: secilen olayda sensorden telefona kadar ne oldugu bina uzerinde oynatilir
const lab = document.querySelector(".lab");
const lang = document.documentElement.lang;
const scenes = JSON.parse(lab.dataset.scenes);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lit = Object.fromEntries([...lab.querySelectorAll("[data-lit]")].map((el) => [el.dataset.lit, el]));
const picks = [...lab.querySelectorAll("[data-scene]")], steps = [...lab.querySelectorAll(".chain li")];
const tag = lab.querySelector(".tag"), ping = lab.querySelector(".ping"), wave = lab.querySelector(".wave");

let run = 0; // yeni olay secilince eskisi birakilir
const wait = (ms) => new Promise((ok) => setTimeout(ok, calm ? 0 : ms));
const light = (room, on) => lit[room].classList.toggle("off", !on);
const show = (n, unit) => n.toLocaleString(lang, { minimumFractionDigits: unit.includes("C") ? 1 : 0, maximumFractionDigits: unit.includes("C") ? 1 : 0 }) + " " + unit;

// Deger akarak degisir
function flow(id, from, to, scene, ms = 1300) {
  const { unit, limit } = scene, value = tag.querySelector("strong");
  return new Promise((ok) => {
    const t0 = performance.now();
    const step = (t) => {
      if (id !== run) return ok();
      const k = calm ? 1 : Math.min((t - t0) / ms, 1), n = from + (to - from) * (1 - (1 - k) ** 3);
      value.textContent = show(n, unit);
      tag.classList.toggle("bad", n > limit);
      k < 1 ? requestAnimationFrame(step) : ok();
    };
    requestAnimationFrame(step);
  });
}

async function play(index) {
  const id = ++run, scene = scenes[index];
  picks.forEach((b, n) => b.setAttribute("aria-pressed", String(n === index)));
  Object.keys(lit).forEach((room) => light(room, !(scene.dark || []).includes(room)));
  steps.forEach((li, n) => { li.classList.remove("on"); li.querySelector("strong").textContent = scene.steps[n]; });
  ping.classList.remove("on");
  tag.classList.remove("bad", "good");
  tag.style.left = wave.style.left = scene.at[0] + "%";
  tag.style.top = wave.style.top = scene.at[1] + "%";
  tag.querySelector("span").textContent = scene.room;
  tag.querySelector("strong").textContent = scene.flow ? show(scene.flow[0], scene.unit) : scene.before;
  const reach = async (n) => { if (id !== run) return false; steps[n].classList.add("on"); return true; };

  await wait(700);
  // 1: sensor olcer
  if (!(await reach(0))) return;
  wave.classList.remove("go"); void wave.offsetWidth; wave.classList.add("go");
  if (scene.flow) await flow(id, scene.flow[0], scene.flow[1], scene);
  await wait(900);
  // 2: merkez karar verir
  if (!(await reach(1))) return;
  await wait(1100);
  // 3: cihaz calisir
  if (!(await reach(2))) return;
  for (const [room, on] of scene.lights || []) { if (id !== run) return; light(room, on); await wait(260); }
  if (scene.flow) await flow(id, scene.flow[1], scene.flow[2], scene, 1700); else tag.querySelector("strong").textContent = scene.after;
  if (id !== run) return;
  tag.classList.add("good");
  await wait(700);
  // 4: sahibin telefonuna haber gelir
  if (!(await reach(3))) return;
  ping.querySelector("p").textContent = scene.ping;
  ping.classList.add("on");
}

picks.forEach((b, n) => b.addEventListener("click", () => play(n)));
play(0);
