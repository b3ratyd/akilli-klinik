// Beyaz bina kesiti uzerindeki dort katman tek tuvalde cizilir: temizlik taramasi, hava akisi, soguk zincir, gizlilik.
// Yalnizca ekrandayken ve saniyede en cok 40 kare calisir; hareket kisitliysa durgun son hali gosterilir.
const section = document.querySelector(".guard");
const { zones, words } = JSON.parse(section.dataset.guard);
const lang = document.documentElement.lang;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const stage = section.querySelector(".guard-stage"), canvas = stage.querySelector("canvas"), pen = canvas.getContext("2d");
const card = stage.querySelector(".cold-card"), coldPen = card.querySelector("canvas").getContext("2d"), coldNow = card.querySelector("strong");
const buttons = [...section.querySelectorAll("button[data-layer]")], pause = section.querySelector("[data-guard-pause]");
const css = getComputedStyle(section), tint = (name) => css.getPropertyValue(name).trim();
const C = { green: tint("--lamp"), bad: tint("--alert"), paper: tint("--bg"), sage: tint("--sage"), ink: tint("--text"), line: tint("--line-strong") };
const HOLD = 11; // bir katmanin ekranda kaldigi sure (sn)

let W = 0, H = 0, layer = 0, clock = 0, before = 0, loop = 0, seen = false, stopped = calm, chosen = false;
const chips = Object.fromEntries([...stage.querySelectorAll("[data-chip]")].map((li) => [li.dataset.chip, { li, out: li.querySelector("strong"), text: "" }]));
for (const z of zones) {
  const xs = z.shape.map((p) => p[0]), ys = z.shape.map((p) => p[1]);
  Object.assign(z, { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), chip: chips[z.at] });
}
const px = (x) => (x / 100) * W, py = (y) => (y / 100) * H;
const ease = (k) => { k = Math.min(Math.max(k, 0), 1); return k * k * (3 - 2 * k); };
const say = (z, text, kind = "") => { if (z.chip.text !== text + kind) { z.chip.text = text + kind; z.chip.out.textContent = text; z.chip.li.dataset.kind = kind; } };
const trace = (z) => { pen.beginPath(); z.shape.forEach(([x, y], n) => (n ? pen.lineTo(px(x), py(y)) : pen.moveTo(px(x), py(y)))); pen.closePath(); };
const fill = (color, alpha) => { pen.globalAlpha = alpha; pen.fillStyle = color; pen.fill(); pen.globalAlpha = 1; };
const edge = (color, alpha, width = 2) => { pen.globalAlpha = alpha; pen.strokeStyle = color; pen.lineWidth = width; pen.stroke(); pen.globalAlpha = 1; };

// 0: isik cizgisi odalari sirayla tarar, gectigi yer temiz isaretlenir
function cleaning(t) {
  const each = 1.1;
  zones.forEach((z, n) => {
    const k = ease((t - 0.4 - n * each) / each);
    trace(z);
    if (k >= 1) { fill(C.green, 0.16); edge(C.green, 0.55); say(z, z.time, "ok"); return; }
    if (k <= 0) { say(z, "", "wait"); return; }
    say(z, words.scanning, "run");
    pen.save(); pen.clip();
    const y = py(z.y0) + (py(z.y1) - py(z.y0)) * k, tall = H * 0.11, glow = pen.createLinearGradient(0, y - tall, 0, y);
    glow.addColorStop(0, "transparent"); glow.addColorStop(1, C.green);
    pen.globalAlpha = 0.16; pen.fillStyle = C.green; pen.fillRect(px(z.x0), py(z.y0), px(z.x1 - z.x0), y - py(z.y0));
    pen.globalAlpha = 0.6; pen.fillStyle = glow; pen.fillRect(px(z.x0), y - tall, px(z.x1 - z.x0), tall);
    pen.globalAlpha = 1; pen.fillStyle = C.paper; pen.fillRect(px(z.x0), y - 1.5, px(z.x1 - z.x0), 3);
    pen.restore();
    trace(z); edge(C.green, 0.9, 2.5);
  });
}

// 1: tanecikler odadan menfeze suzulur, ustten temiz hava iner; havasiz oda iyilesir
const dust = Array.from({ length: 150 }, (_, n) => ({ z: zones[n % 8], a: (n * 0.618) % 1, b: (n * 0.383) % 1, p: (n * 0.271) % 1, v: 0.1 + ((n * 0.147) % 1) * 0.12 }));
function air(t) {
  for (const z of zones) {
    const heavy = z.air > 1000, k = heavy ? ease((t - 2.5) / 5) : 0, now = Math.round((heavy ? z.air - 450 * k : z.air + Math.sin(t * 0.8 + z.x0) * 8) / 5) * 5;
    z.now = now;
    trace(z); fill(now > 1000 ? C.bad : C.green, now > 1000 ? 0.2 : 0.07); edge(now > 1000 ? C.bad : C.green, 0.45);
    say(z, now.toLocaleString(lang) + " ppm", now > 1000 ? "bad" : "ok");
  }
  for (const d of dust) {
    const { z } = d, life = (d.p + t * d.v) % 1, w = z.x1 - z.x0, h = z.y1 - z.y0, inflow = d.b < 0.5;
    // temiz hava ustteki klimadan yayilir, kirli hava yan duvardaki menfezde toplanir
    const vent = z.x0 < 50 ? z.x1 - w * 0.12 : z.x0 + w * 0.12, k = ease(life);
    const x = inflow ? vent + (z.x0 + w * (0.08 + d.a * 0.84) - vent) * k : z.x0 + w * (0.08 + d.a * 0.84) + (vent - z.x0 - w * (0.08 + d.a * 0.84)) * k * k;
    const y = inflow ? z.y0 + h * 0.08 + h * 0.8 * k * (0.4 + d.b) : z.y0 + h * (0.85 - 0.75 * k) + Math.sin(life * 9 + d.a * 6) * h * 0.04;
    pen.globalAlpha = Math.sin(life * Math.PI) * 0.85;
    pen.fillStyle = inflow ? C.green : z.now > 1000 ? C.bad : C.line;
    pen.beginPath(); pen.arc(px(x), py(y), inflow ? 2.4 : 3, 0, 7); pen.fill();
  }
  pen.globalAlpha = 1;
}

// 2: asi odasi one cikar, dolaptan halkalar yayilir ve son 24 saatin cizgisi akar
const COLD = [4.2, 4.1, 4.3, 4.2, 4, 3.9, 3.8, 4, 4.1, 4.2, 4.1, 4.3, 5.1, 5.6, 4.9, 4.4, 4.2, 4.1, 4.3, 4.5, 4.3, 4.1, 4.2, 4.2];
function cold(t) {
  const dim = ease(t / 0.8);
  for (const z of zones) {
    const here = z.at === "1-0";
    trace(z); if (here) edge(C.green, 1, 3); else fill(C.sage, 0.78 * dim);
    say(z, here ? coldNow.textContent : "", here ? "ok" : "wait");
  }
  const x = px(40), y = py(15);
  for (let n = 0; n < 3; n++) { const k = (t * 0.35 + n / 3) % 1; pen.globalAlpha = (1 - k) * 0.7; pen.strokeStyle = C.green; pen.lineWidth = 2; pen.beginPath(); pen.arc(x, y, 6 + k * W * 0.055, 0, 7); pen.stroke(); }
  pen.globalAlpha = 1; pen.fillStyle = C.green; pen.beginPath(); pen.arc(x, y, 5, 0, 7); pen.fill();
  const c = coldPen.canvas, w = c.width, h = c.height, s = w / c.clientWidth, upto = ease(t / 4) * (COLD.length - 1);
  const at = (n) => [(n / (COLD.length - 1)) * (w - 14 * s) + 4 * s, h - ((n === Math.floor(n) ? COLD[n] : COLD[Math.floor(n)] + (COLD[Math.ceil(n)] - COLD[Math.floor(n)]) * (n % 1)) - 1.5) / 7 * h];
  coldPen.clearRect(0, 0, w, h);
  coldPen.globalAlpha = 0.13; coldPen.fillStyle = C.green; coldPen.fillRect(0, h - (6.5 / 7) * h, w, (6 / 7) * h); coldPen.globalAlpha = 1;
  coldPen.strokeStyle = C.green; coldPen.lineWidth = 2.5 * s; coldPen.lineJoin = "round"; coldPen.beginPath();
  for (let n = 0; n <= upto; n++) coldPen.lineTo(...at(n));
  coldPen.lineTo(...at(upto)); coldPen.stroke();
  const [ex, ey] = at(upto); coldPen.fillStyle = C.green; coldPen.beginPath(); coldPen.arc(ex, ey, 5 * s, 0, 7); coldPen.fill();
  const now = COLD[Math.round(upto)].toLocaleString(lang, { minimumFractionDigits: 1 }) + " °C";
  if (coldNow.textContent !== now) coldNow.textContent = now;
}

// 3: odalar ortulur; geriye sistemin gercekten bildigi kalir: hareket var ya da yok
function privacy(t) {
  zones.forEach((z, n) => {
    const k = ease((t - n * 0.12) / 0.7), w = z.x1 - z.x0, h = z.y1 - z.y0;
    trace(z); fill(C.ink, 0.93 * k); edge(C.green, k, 2);
    say(z, z.people ? z.people + " " + words.person : words.empty, z.people ? "ok" : "none");
    if (k < 0.6) return;
    pen.save(); trace(z); pen.clip();
    for (let p = 0; p < z.people; p++) {
      const x = px(z.x0 + w * ((z.people === 1 ? 0.42 : z.at === "0-1" ? 0.62 : 0.3) + p * 0.2) + Math.sin(t * 0.7 + p * 2 + n) * w * 0.05), y = py(z.y0 + h * 0.52 + Math.cos(t * 0.6 + p + n) * h * 0.1);
      for (let q = 0; q < 2; q++) { const r = (t * 0.6 + q / 2 + p * 0.3) % 1; pen.globalAlpha = (1 - r) * 0.7; pen.strokeStyle = C.sage; pen.lineWidth = 1.5; pen.beginPath(); pen.arc(x, y, 5 + r * W * 0.035, 0, 7); pen.stroke(); }
      pen.globalAlpha = 1; pen.fillStyle = C.sage; pen.beginPath(); pen.arc(x, y, 5, 0, 7); pen.fill();
    }
    pen.restore();
  });
}

const layers = [cleaning, air, cold, privacy];
function draw() {
  if (!W) return;
  pen.clearRect(0, 0, W, H);
  layers[layer](clock);
}
function show(n) {
  layer = n; clock = 0;
  stage.dataset.layer = n;
  buttons.forEach((b, k) => { b.setAttribute("aria-pressed", String(k === n)); b.style.setProperty("--v", 0); });
  if (stopped) clock = HOLD; // durgunken katmanin tamamlanmis hali gorunur
  draw();
}
function frame(now) {
  loop = requestAnimationFrame(frame);
  const dt = now - before;
  if (dt < 24) return;
  before = now;
  clock += Math.min(dt, 100) / 1000;
  if (!chosen) buttons[layer].style.setProperty("--v", Math.min(clock / HOLD, 1));
  if (!chosen && clock > HOLD) show((layer + 1) % layers.length); else draw();
}
const run = () => { cancelAnimationFrame(loop); loop = 0; if (seen && !stopped) { before = performance.now(); loop = requestAnimationFrame(frame); } };

buttons.forEach((b, n) => b.addEventListener("click", () => { chosen = true; section.classList.add("chosen"); show(n); }));
pause.addEventListener("click", () => { stopped = !stopped; pause.querySelector("span").textContent = stopped ? words.go : words.stop; pause.classList.toggle("off", stopped); run(); });
if (calm) pause.hidden = true;
new ResizeObserver(() => {
  const r = stage.getBoundingClientRect();
  if (!r.width) return;
  W = canvas.width = Math.round(r.width); H = canvas.height = Math.round(r.width * 1245 / 1530);
  const c = coldPen.canvas, s = Math.min(devicePixelRatio, 2); c.width = c.clientWidth * s; c.height = c.clientHeight * s;
  draw();
}).observe(stage);
new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { threshold: 0.15 }).observe(stage);
show(0);
