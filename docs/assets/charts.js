// Canli grafikler: enerji alan grafigi (uzerine gelince deger) ve odalara gore CO2 cubuklari
const NS = "http://www.w3.org/2000/svg";

export function initCharts({ lang, state }) {
  const svg = document.querySelector("#energy"), tip = document.querySelector("#energy-tip");
  const bars = [...document.querySelectorAll("[data-co2]")];
  const W = 600, H = 200, SIZE = 40, MAX = 5, STEP = 2.5; // saniyede bir degil, 2,5 saniyede bir olcum
  const num = (n) => n.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const data = Array.from({ length: SIZE }, (_, n) => 3 + Math.sin(n / 5) * 0.5 + Math.sin(n / 1.7) * 0.18);
  const make = (tag, attrs) => { const n = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); svg.append(n); return n; };
  [1, 2, 3, 4].forEach((v) => make("line", { x1: 0, x2: W, y1: H - (v / MAX) * H, y2: H - (v / MAX) * H, class: "gridline" }));
  const area = make("path", { class: "area" }), line = make("path", { class: "line" }), dot = make("circle", { r: 5, class: "dot" });
  const x = (n) => (n / (SIZE - 1)) * W, y = (v) => H - (Math.min(v, MAX) / MAX) * H;
  let hover = null, lastAt = 0;
  const mark = () => {
    const n = hover ?? SIZE - 1, v = data[n], ago = Math.round((SIZE - 1 - n) * STEP);
    dot.setAttribute("cx", x(n)); dot.setAttribute("cy", y(v));
    tip.textContent = `${num(v)} kW` + (ago ? (lang === "tr" ? `, ${ago} sn önce` : `, ${ago} s ago`) : "");
    tip.style.setProperty("--x", x(n) / W); tip.style.setProperty("--y", y(v) / H);
  };
  svg.parentElement.addEventListener("pointermove", (e) => {
    const b = svg.getBoundingClientRect();
    hover = Math.round(Math.min(Math.max((e.clientX - b.left) / b.width, 0), 1) * (SIZE - 1));
    mark();
  });
  svg.parentElement.addEventListener("pointerleave", () => { hover = null; mark(); });

  return {
    paint() {
      // Ayarlar elle degisince son nokta guncellenir, olcum araliginda yeni nokta eklenir
      if (Date.now() - lastAt > STEP * 900 && !state.paused) { data.push(state.kw); data.shift(); lastAt = Date.now(); } else data[SIZE - 1] = state.kw;
      const d = data.map((v, n) => `${n ? "L" : "M"}${x(n).toFixed(1)} ${y(v).toFixed(1)}`).join("");
      line.setAttribute("d", d);
      area.setAttribute("d", `${d}L${W} ${H}L0 ${H}Z`);
      mark();
      bars.forEach((bar) => {
        const [f, r] = bar.dataset.co2.split("-").map(Number), v = Math.round(state.rooms[f][r].co2);
        bar.style.setProperty("--v", Math.min((v - 400) / 1000, 1));
        bar.classList.toggle("is-bad", v >= 1000);
        const out = bar.querySelector("strong");
        if (out.textContent !== v + " ppm") out.textContent = v + " ppm";
      });
    },
  };
}
