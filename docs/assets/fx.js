// Hareket katmani: giris fotograflari kaydirdikca degisir (hareket kisitlanmissa hic calismaz)
const moving = document.documentElement.classList.contains("scrub"); // sayfa basindaki kisa betik karar verir
const hero = document.querySelector(".hero");

if (hero && moving) {
  const beats = [...hero.querySelectorAll(".beat")], shots = [...hero.querySelectorAll(".shot")];
  let queued = false;
  const paint = () => {
    queued = false;
    const b = hero.getBoundingClientRect(), p = Math.min(Math.max(-b.top / (b.height - innerHeight), 0), 1);
    const beat = p < 0.3 ? 0 : p < 0.66 ? 1 : 2;
    beats.forEach((el, n) => { el.classList.toggle("on", n === beat); el.inert = n !== beat; });
    shots.forEach((el, n) => el.classList.toggle("on", n === beat));
  };
  // Sonraki fotograflar ilk etkilesimde hazirlanir: ilk acilis hizli kalir
  const start = () => shots.forEach((el) => { const img = el.querySelector("img"); img.loading = "eager"; img.decode().catch(() => {}); });
  ["scroll", "pointermove", "touchstart", "keydown"].forEach((type) => addEventListener(type, start, { once: true, passive: true }));
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(paint); } }, { passive: true });
  paint();
}

// Ust menu, sayfa kayinca yogunlasir
const header = document.querySelector(".header");
const thick = () => header.classList.toggle("stuck", scrollY > 24);
addEventListener("scroll", thick, { passive: true });
thick();
