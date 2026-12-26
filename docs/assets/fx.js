// Hareket katmani: kaydirinca 3B belirme, imlece gore egilen kartlar, derinlikli giris gorseli
import { ROOMS } from "./data.js";

const moving = !matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(pointer: fine)").matches;
const all = (s) => [...document.querySelectorAll(s)];

if (moving && "IntersectionObserver" in window) {
  const seen = new IntersectionObserver((entries) => {
    let order = 0;
    entries.filter((e) => e.isIntersecting).forEach(({ target }) => {
      seen.unobserve(target);
      target.style.transitionDelay = `${order++ * 90}ms`;
      target.classList.add("in");
      // Bitince siniflar kalkar ki egilme ve uzerine gelme efektleri calissin
      setTimeout(() => { target.classList.remove("reveal", "in"); target.style.transitionDelay = ""; }, 900 + order * 90);
    });
  }, { threshold: 0.12 });
  all(".section h2, .section .card, .room, .features > div, .step, .faq details, .panel .stat, .people > li, .row").forEach((el) => {
    el.classList.add("reveal");
    seen.observe(el);
  });
}

if (moving && fine) {
  all(".room, .panel .stat, .people > li, .step").forEach((card) => {
    card.classList.add("tilt");
    card.addEventListener("pointermove", (e) => {
      const box = card.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5, y = (e.clientY - box.top) / box.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${-y * 7}deg) rotateY(${x * 9}deg) translateY(-4px)`;
      card.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
      card.style.setProperty("--my", `${(y + 0.5) * 100}%`);
    });
    card.addEventListener("pointerleave", () => (card.style.transform = ""));
  });
}

// Giris gorselinin onunde suzulen canli bilgi kartlari (ayni bilgi baslik altinda metin olarak da var)
const hero = document.querySelector(".hero");
if (hero) {
  const tr = document.documentElement.lang === "tr";
  const [, , temp, , co2] = ROOMS[0][2];
  const lit = ROOMS.flat().filter((r) => r[0]).length;
  const layer = document.createElement("div");
  layer.className = "floating";
  layer.setAttribute("aria-hidden", "true");
  [
    [tr ? "Aydınlık oda" : "Rooms lit", `${lit}/8`],
    [tr ? "Bekleme alanı" : "Waiting area", `${co2} ppm`],
    [tr ? "Sıcaklık" : "Temperature", `${temp.toLocaleString(document.documentElement.lang)} °C`],
  ].forEach(([label, value]) => {
    const chip = document.createElement("p");
    chip.append(Object.assign(document.createElement("span"), { textContent: label }), Object.assign(document.createElement("strong"), { textContent: value }));
    layer.append(chip);
  });
  hero.append(layer);
  if (moving && fine) {
    hero.addEventListener("pointermove", (e) => {
      const box = hero.getBoundingClientRect();
      hero.style.setProperty("--px", ((e.clientX - box.left) / box.width - 0.5).toFixed(3));
      hero.style.setProperty("--py", ((e.clientY - box.top) / box.height - 0.5).toFixed(3));
    });
  }
}
