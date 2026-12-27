// Canli enerji grafigi: egri saga dogru akar, uzerine gelince o anin degeri okunur
const NS = "http://www.w3.org/2000/svg";

export function initCharts({ lang, state, moving }) {
  const svg = document.querySelector("#energy"), tip = document.querySelector("#energy-tip"), box = svg.parentElement;
  const W = 600, H = 200, SIZE = 40, MAX = 5, STEP = 2500, GAP = W / (SIZE - 1); // 2,5 saniyede bir olcum
  const num = (n) => n.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const data = Array.from({ length: SIZE + 1 }, (_, n) => 2.7 + Math.sin(n / 5) * 0.5 + Math.sin(n / 1.7) * 0.18);
  const make = (tag, attrs, to = svg) => { const n = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); to.append(n); return n; };
  [1, 2, 3, 4].forEach((v) => make("line", { x1: 0, x2: W, y1: H - (v / MAX) * H, y2: H - (v / MAX) * H, class: "gridline" }));
  const flow = make("g", {}), area = make("path", { class: "area" }, flow), line = make("path", { class: "line" }, flow);
  const x = (n) => n * GAP, y = (v) => H - (Math.min(v, MAX) / MAX) * H;
  let hover = null, lastAt = 0, seen = true, queued = false, drawnAt = 0;
  new IntersectionObserver((e) => { seen = e.at(-1).isIntersecting; if (seen) slide(); }).observe(box); // ekranda degilken cizilmez
  const shift = () => (moving ? Math.min((performance.now() - lastAt) / STEP, 1) : 1);
  const mark = () => {
    const last = data.length - 1, k = shift(), n = hover === null ? last : Math.round(hover * (SIZE - 1) + k);
    const v = hover === null ? data[last - 1] + (data[last] - data[last - 1]) * k : data[n], ago = Math.round(((last - n) * STEP) / 1000);
    tip.textContent = `${num(hover === null ? data[last] : v)} kW` + (ago ? (lang === "tr" ? `, ${ago} sn önce` : `, ${ago} s ago`) : "");
    box.style.setProperty("--x", Math.min(Math.max((x(n) - k * GAP) / W, 0), 1)); box.style.setProperty("--y", y(v) / H);
  };
  box.addEventListener("pointermove", (e) => { const b = svg.getBoundingClientRect(); hover = Math.min(Math.max((e.clientX - b.left) / b.width, 0), 1); mark(); });
  box.addEventListener("pointerleave", () => { hover = null; mark(); });

  const draw = () => {
    // Noktalardan yumusak egri
    let d = `M${x(0)} ${y(data[0]).toFixed(1)}`;
    for (let n = 1; n < data.length; n++) d += `C${(x(n - 1) + GAP / 2).toFixed(1)} ${y(data[n - 1]).toFixed(1)} ${(x(n) - GAP / 2).toFixed(1)} ${y(data[n]).toFixed(1)} ${x(n).toFixed(1)} ${y(data[n]).toFixed(1)}`;
    line.setAttribute("d", d);
    area.setAttribute("d", `${d}L${x(data.length - 1)} ${H}L0 ${H}Z`);
  };
  // Iki olcum arasinda egri kesintisiz kayar; sekme gizliyken durur
  const slide = (now = performance.now()) => {
    queued = false;
    if (now - drawnAt < 30 && shift() < 1) return next(); // yavas akan egriye saniyede 30 kare yeter
    drawnAt = now;
    flow.setAttribute("transform", `translate(${-shift() * GAP} 0)`);
    mark();
    next();
  };
  const next = () => { if (moving && seen && !queued && shift() < 1) { queued = true; requestAnimationFrame(slide); } };
  return {
    paint() {
      // Ayarlar elle degisince son nokta guncellenir, olcum araliginda yeni nokta eklenir
      if (performance.now() - lastAt > STEP * 0.9 && !state.paused) { data.push(state.kw); data.shift(); lastAt = performance.now(); } else data[data.length - 1] = state.kw;
      draw();
      slide();
    },
  };
}