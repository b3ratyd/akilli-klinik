// Teknoloji sayfasi: kaydirdikca 3B bina katlarina ayrilir, olcum haritalarina gecer ve bir odaya girer
import { ROOMS, DOCTORS } from "./data.js";

const lang = document.documentElement.lang;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const tour = document.querySelector(".tour");
const host = tour.querySelector(".tour-stage");
const steps = [...tour.querySelectorAll(".tour-step")];
const wide = matchMedia("(min-width: 1024px)");
let api = null, loading = false, current = -1, queued = false;

const rooms = (change = () => ({})) => ROOMS.map((list, f) => list.map(([, level, temp, hum, co2], r) => ({ on: true, level, temp, hum, co2, ...change(f, r) })));
const busy = [[0, 1]];
// Her adimin sahnesi: kat, harita turu, oda degerleri
const SCENES = [
  { floor: -1, mode: "light", rooms: rooms() },
  { floor: -1, mode: "light", rooms: rooms() },
  { floor: 0, mode: "light", rooms: rooms((f, r) => ({ on: r === 1 || r === 2, level: 95 })) },
  { floor: 1, mode: "temp", rooms: rooms((f, r) => ({ temp: [18.6, 22, 26.4, 20.4][r] })) },
  { floor: 0, mode: "air", rooms: rooms((f, r) => ({ co2: [620, 760, 1180, 520][r] })) },
  { room: [1, 3], mode: "light", rooms: rooms() },
  { floor: -1, mode: "light", rooms: rooms(() => ({ on: false })) },
];
const ease = (x) => { x = Math.min(Math.max(x, 0), 1); return x * x * (3 - 2 * x); };
const progress = () => { // ekranin ortasindaki adim, kesirli
  const mid = innerHeight * 0.55;
  let at = 0;
  steps.forEach((s, n) => { const b = s.getBoundingClientRect(); at = Math.max(at, n + Math.min((mid - b.top) / b.height, 1) - (b.top > mid ? 9 : 0)); });
  return at;
};

function paint() {
  queued = false;
  const at = progress(), n = Math.min(Math.floor(at), steps.length - 1), scene = SCENES[n];
  steps.forEach((s, k) => s.classList.toggle("on", k === n));
  if (!api) return;
  if (n !== current) {
    current = n;
    if (scene.room) { api.enter(...scene.room); api.setPeople([], [], 0); }
    else { api.setFloor(scene.floor); api.setPeople(DOCTORS.map((d) => [d[2], d[3]]), n === 6 ? [] : busy, n === 6 ? 0 : 3); }
    api.setRooms(scene.rooms, scene.mode, null);
    api.setDoor(n < 6);
  }
  if (scene.room) return;
  // Ilk iki adimda bina kaydirmayla birlikte acilir; digerlerinde yavasca doner
  const apart = n === 0 ? ease((at - 0.35) / 0.65) : n === 1 ? 1 : 0;
  const side = wide.matches ? [-0.17, 0] : [0, 0.2];
  if (n < 2) api.setView({ apart, yaw: 0.62 - at * 0.6, pitch: 0.06 + apart * 0.46, distance: 27 + apart * 13, targetY: 3 + apart * 2.4, shift: side });
  else if (n === 6) api.setView({ yaw: -0.4 + (at - 6) * 0.5, pitch: 0.08, distance: 29, targetY: 3, shift: side });
  else api.setView({ yaw: 0.35 + (at - n) * 0.5, pitch: 0.8, distance: wide.matches ? 26 : 32, targetY: n === 3 ? 3.2 : 0, shift: side });
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };

async function load() {
  if (loading) return;
  loading = true;
  try {
    const { createClinic } = await import("./clinic3d.js");
    const layer = Object.assign(document.createElement("div"), { className: "tour-canvas" });
    host.append(layer);
    api = createClinic(layer, JSON.parse(tour.dataset.names), { lang, calm });
    await api.ready;
    paint();
    host.classList.add("ready");
  } catch { api = null; } // WebGL yoksa gorsel kalir
}
["scroll", "pointermove", "touchstart", "keydown"].forEach((type) => addEventListener(type, load, { once: true, passive: true }));
addEventListener("scroll", queue, { passive: true });
addEventListener("resize", queue);
if (scrollY > 0) load();
paint();

// Kural denemesi
const box = document.querySelector("[data-rule]"), rule = JSON.parse(box.dataset.rule), input = box.querySelector("input");
input.addEventListener("input", () => {
  const v = Number(input.value), level = v < 800 ? "good" : v < 1000 ? "mid" : "bad";
  box.dataset.level = level;
  const text = v.toLocaleString(lang) + " ppm";
  box.querySelector("output").textContent = document.getElementById("rule-0").textContent = text;
  rule[level].forEach((s, n) => (document.getElementById("rule-" + (n + 1)).textContent = s));
});
