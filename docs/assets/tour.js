// Akilli Sistemler sayfasi: kaydirdikca oda fotograflari ve sensor isaretleri degisir (zayif ekran kartinda da akici)
const lang = document.documentElement.lang;
const tour = document.querySelector(".tour");
const host = tour.querySelector(".tour-stage");
const steps = [...tour.querySelectorAll(".tour-step")];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const size = matchMedia("(min-width: 768px)").matches ? "d" : "m";

// Sira: danisma odasi (iki adim), isik, sicaklik, hava, muayene, kapanis
const names = ["room", "room", "light", "heat", "air", "exam", "night"];
const marks = [...host.querySelectorAll(".marks")];
let stills = null;
const load = () => {
  if (stills) return;
  stills = names.map((name) => {
    const img = Object.assign(new Image(), { src: new URL(`tour/${size}-${name}.webp`, import.meta.url).href, alt: "", className: "tour-still" });
    host.append(img);
    img.decode().catch(() => {}); // gecis aninda takilmasin
    return img;
  });
  host.append(Object.assign(document.createElement("i"), { className: "scan" }));
  paint();
};

const progress = () => { // ekranin ortasindaki adim, kesirli
  const mid = innerHeight * 0.55;
  let at = 0;
  steps.forEach((s, n) => { const b = s.getBoundingClientRect(); at = Math.max(at, n + Math.min((mid - b.top) / b.height, 1) - (b.top > mid ? 9 : 0)); });
  return at;
};

let queued = false, shown = -1;
function paint() {
  queued = false;
  const at = progress(), n = Math.max(0, Math.min(Math.floor(at), steps.length - 1));
  steps.forEach((s, k) => s.classList.toggle("on", k === n));
  if (!stills) return;
  marks.forEach((list, k) => list.classList.toggle("on", k === Math.max(0, n - 1)));
  if (n === shown) return;
  // Ayni gorseli paylasan adimlar arasinda gecis efekti oynamaz
  const same = (shown === 0 && n === 1) || (shown === 1 && n === 0);
  shown = n;
  stills.forEach((img, k) => img.classList.toggle("on", k === n));
  if (same || calm) return;
  const scan = host.querySelector(".scan");
  scan.classList.remove("run");
  void scan.offsetWidth; // animasyonu bastan baslatir
  scan.classList.add("run");
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };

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
