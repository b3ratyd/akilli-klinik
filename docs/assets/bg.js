// Arka plan: birbirine baglanan "akilli cihaz" noktalari; imlec yaklasinca ona da baglanir
const canvas = Object.assign(document.createElement("canvas"), { className: "network" });
canvas.setAttribute("aria-hidden", "true");
document.body.prepend(canvas);
const ctx = canvas.getContext("2d");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const pointer = { x: -999, y: -999 };
let width = 0, height = 0, nodes = [], last = 0;

function resize() {
  const ratio = Math.min(devicePixelRatio, 2);
  width = innerWidth;
  height = innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const count = Math.min(Math.round((width * height) / 17000), 80);
  nodes = Array.from({ length: count }, () => ({ x: Math.random() * width, y: Math.random() * height, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35 }));
  draw();
}

function line(a, b, reach, color) {
  const far = Math.hypot(a.x - b.x, a.y - b.y);
  if (far > reach) return;
  ctx.strokeStyle = `rgb(${color} / ${(1 - far / reach) * 0.4})`;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}

function draw() {
  ctx.clearRect(0, 0, width, height);
  nodes.forEach((a, i) => {
    for (let j = i + 1; j < nodes.length; j++) line(a, nodes[j], 140, "11 99 190");
    line(a, pointer, 200, "14 130 130");
    ctx.fillStyle = i % 5 ? "rgb(11 99 190 / .35)" : "rgb(14 130 130 / .7)";
    ctx.beginPath();
    ctx.arc(a.x, a.y, i % 5 ? 1.8 : 3, 0, Math.PI * 2);
    ctx.fill();
  });
}

// Saniyede ~30 kare yeter; sekme gizliyken tarayici zaten durdurur
function tick(time) {
  requestAnimationFrame(tick);
  if (time - last < 33) return;
  last = time;
  nodes.forEach((n) => {
    n.x = (n.x + n.vx + width) % width;
    n.y = (n.y + n.vy + height) % height;
  });
  draw();
}

resize();
addEventListener("resize", resize);
if (!calm) {
  addEventListener("pointermove", (e) => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
  requestAnimationFrame(tick);
}
