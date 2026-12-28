// Canli olcum seridi: her sensor kendi sikliginda olcer; sinir asilinca otomasyon degeri geri getirir (degerler temsilidir)
const root = document.querySelector(".pulse");
const lang = document.documentElement.lang;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const css = getComputedStyle(root);
const color = (name) => css.getPropertyValue(name).trim();
const C = { lamp: color("--lamp"), alert: color("--alert"), ok: color("--ok"), line: color("--line-strong"), dot: color("--text") };
const FAST = 10; // gosterim gercek zamandan 10 kat hizli
const SPAN = 14; // seritte gorunen saniye
const say = document.getElementById("pulse-say"), pause = document.getElementById("pulse-pause");

const rows = [...root.querySelectorAll("li")].map((el) => {
  const d = JSON.parse(el.dataset.pulse), canvas = el.querySelector("canvas");
  return { ...d, el, canvas, pen: canvas.getContext("2d"), out: el.querySelector(".p-now strong"), v: d.base, shown: d.base, log: [], dots: [], next: 0, event: -1, state: "" };
});
const past = (r, v) => r.below ? v < r.limit : v > r.limit;
const text = (r, v) => r.words ? r.words[v > .5 ? 1 : 0] : v.toLocaleString(lang, { minimumFractionDigits: r.digits, maximumFractionDigits: r.digits }) + " " + r.unit;
const smooth = (k) => { k = Math.min(Math.max(k, 0), 1); return k * k * (3 - 2 * k); };

// Olay: deger yukselir, sinirda bekler, cihaz calisinca geri doner
function value(r, t) {
  const calmValue = r.words || r.step ? r.base : r.base + Math.sin(t * .9 + r.phase) * r.sway + Math.sin(t * 2.3 + r.phase * 3) * r.sway * .4;
  if (r.event < 0) return calmValue;
  const e = t - r.event;
  if (e > 6.5) { r.event = -1; return calmValue; }
  if (r.words) return e < 4 ? r.peak : r.base;
  if (r.step) return e < 2.4 ? r.base + (r.peak - r.base) * Math.floor(e / .6 + 1) / 5 : e < 4.4 ? r.peak : r.base;
  return calmValue + (r.peak - r.base) * (smooth(e / 2) - smooth((e - 3.4) / 2.8));
}
function setState(r, state) {
  if (r.state === state) return;
  r.state = state; r.el.dataset.state = state;
  if (state === "act" && r.asked) { say.textContent = `${r.name}: ${text(r, r.peak)}. ${r.action}.`; r.asked = false; }
}
function measure(r, t) {
  const value = text(r, r.v), node = r.out.firstChild;
  r.shown = r.v; if (!node) r.out.textContent = value; else if (node.data !== value) node.data = value; r.dots.push([t, r.v]);
}
// Once sinir asimi, kisa sure sonra binanin tepkisi gorunur
function react(r, t) {
  const e = r.event < 0 ? 9 : t - r.event;
  setState(r, past(r, r.shown) ? (e > (r.words ? .8 : 2) ? "act" : "alert") : e < 6.4 && r.state === "act" ? "act" : "");
}
function draw(r, t) {
  const { pen, canvas } = r, w = canvas.width, h = canvas.height, s = devicePixelRatio > 1 ? 2 : 1;
  const x = (at) => w - 10 * s - (t - at) / SPAN * w, y = (v) => h - 12 * s - (v - r.min) / (r.max - r.min) * (h - 24 * s);
  pen.clearRect(0, 0, w, h);
  pen.strokeStyle = C.line; pen.lineWidth = s; pen.setLineDash([4 * s, 6 * s]);
  pen.beginPath(); pen.moveTo(0, y(r.limit)); pen.lineTo(w, y(r.limit)); pen.stroke(); pen.setLineDash([]);
  pen.lineWidth = 2.5 * s; pen.lineJoin = "round";
  // Ayni renkteki komsu parcalar tek cizgide birlesir: ekran karti yorulmaz
  let hue = "";
  for (let i = 1; i < r.log.length; i++) {
    const [a, va] = r.log[i - 1], [b, vb] = r.log[i], next = past(r, vb) ? C.alert : C.lamp;
    if (next !== hue) { if (hue) pen.stroke(); pen.strokeStyle = hue = next; pen.beginPath(); pen.moveTo(x(a), y(va)); }
    if (r.words || r.step) pen.lineTo(x(b), y(va));
    pen.lineTo(x(b), y(vb));
  }
  if (hue) pen.stroke();
  for (const [at, v] of r.dots) { pen.fillStyle = past(r, v) ? C.alert : C.dot; pen.beginPath(); pen.arc(x(at), y(v), 3 * s, 0, 7); pen.fill(); }
  const last = r.log.at(-1);
  if (last) { pen.fillStyle = past(r, last[1]) ? C.alert : C.lamp; pen.beginPath(); pen.arc(x(last[0]), y(last[1]), 5 * s, 0, 7); pen.fill(); }
}
function size() {
  const s = devicePixelRatio > 1 ? 2 : 1;
  for (const r of rows) { r.canvas.width = r.canvas.clientWidth * s; r.canvas.height = r.canvas.clientHeight * s; }
}
let clock = 0, before = 0, seen = false, stopped = calm, loop = 0, auto = 2.5, turn = 0;
function tick(dt) {
  clock += dt;
  for (const r of rows) {
    const old = r.v; r.v = value(r, clock);
    // Saniyede 30 nokta yeter; en sondaki nokta her karede guncellenir
    const end = r.log.length;
    if (end > 1 && clock - r.log[end - 2][0] < 1 / 30 && past(r, r.v) === past(r, r.log[end - 1][1])) r.log[end - 1] = [clock, r.v]; else r.log.push([clock, r.v]);
    while (r.log[0][0] < clock - SPAN - 1) r.log.shift();
    while (r.dots[0]?.[0] < clock - SPAN) r.dots.shift();
    // Araligi olan sensor sirasi gelince, anlik olan degisince olcer
    if (r.every ? clock >= r.next : Math.abs(r.v - old) > .01 || !r.dots.length && !r.next) { r.next = clock + (r.every || 1) / FAST; measure(r, clock); }
    react(r, clock);
  }
}
function frame(now) {
  if (now - before < 12) return void (loop = requestAnimationFrame(frame)); // 144 Hz ekranda saniyede 72 kare
  const dt = Math.min((now - before) / 1000, .1); before = now;
  if (dt > 0) { tick(dt); rows.forEach((r) => draw(r, clock)); }
  if (clock > auto) { const r = rows[[1, 3, 2, 5, 0, 4][turn++ % 6]]; if (r.event < 0) r.event = clock; auto = clock + 5; }
  loop = requestAnimationFrame(frame);
}
function run() {
  cancelAnimationFrame(loop); loop = 0;
  if (seen && !stopped) { before = performance.now(); loop = requestAnimationFrame(frame); }
}
const still = () => rows.forEach((r) => draw(r, clock));
rows.forEach((r, n) => {
  r.phase = n * 1.7;
  r.el.querySelector("button").addEventListener("click", () => {
    r.event = clock; r.asked = true; auto = clock + 9;
    if (stopped) { for (let k = 0; k < 90; k++) tick(1 / 30); measure(r, clock); react(r, clock); still(); } // hareket kapaliyken sonuc dogrudan gorunur
  });
});
pause.addEventListener("click", () => { stopped = !stopped; pause.textContent = stopped ? pause.dataset.go : pause.dataset.stop; run(); });
if (calm) pause.hidden = true;
size();
for (let k = 0; k < SPAN * 20; k++) tick(1 / 20); // serit bos baslamasin
auto = clock + 1.5; still();
addEventListener("resize", () => { size(); still(); });
new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(root);
