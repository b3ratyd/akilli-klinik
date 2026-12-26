// Hareket katmani: giris sahnesi kaydirildikca bina kareleri oynar (hareket kisitlanmissa hic calismaz)
const moving = document.documentElement.classList.contains("scrub"); // sayfa basindaki kisa betik karar verir
const hero = document.querySelector(".hero");

if (hero && moving) {
  const canvas = hero.querySelector("canvas"), g = canvas.getContext("2d");
  const beats = [...hero.querySelectorAll(".beat")];
  const COUNT = 48, small = matchMedia("(max-width: 767px)").matches;
  const frames = [];
  let started = false, queued = false, drawn = -1;

  const at = () => { const b = hero.getBoundingClientRect(); return Math.min(Math.max(-b.top / (b.height - innerHeight), 0), 1); };
  const paint = () => {
    queued = false;
    const p = at();
    const beat = p < 0.3 ? 0 : p < 0.66 ? 1 : 2;
    beats.forEach((b, n) => { b.classList.toggle("on", n === beat); b.inert = n !== beat; });
    // Istenen kare yuklenmediyse ona en yakin hazir kare cizilir
    const want = Math.round(p * (COUNT - 1));
    let best = -1;
    for (let d = 0; d < COUNT && best < 0; d++) best = frames[want - d]?.ready ? want - d : frames[want + d]?.ready ? want + d : -1;
    if (best < 0 || best === drawn) return;
    drawn = best;
    const img = frames[best].img;
    if (canvas.width !== img.naturalWidth) { canvas.width = img.naturalWidth; canvas.height = img.naturalHeight; }
    g.drawImage(img, 0, 0);
    canvas.classList.toggle("on", p > 0.004); // en basta keskin ilk gorsel kalir
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  // Kareler ilk etkilesimde, seyrekten siga dogru yuklenir: ilk acilis hizli kalir
  const start = () => {
    if (started) return;
    started = true;
    const order = [0, 47, 24, 12, 36];
    for (let step = 4; step >= 1; step = step === 1 ? 0 : step / 2) for (let n = 0; n < COUNT; n += step) if (!order.includes(n)) order.push(n);
    let next = 0;
    const pull = () => {
      if (next >= order.length) return;
      const n = order[next++], img = new Image();
      frames[n] = { img, ready: false };
      img.src = `${hero.dataset.seq}${small ? "m" : "d"}${n}.webp`;
      img.decode().then(() => { frames[n].ready = true; drawn = -1; queue(); }, () => {}).then(pull);
    };
    for (let k = 0; k < 6; k++) pull();
  };
  ["scroll", "pointermove", "touchstart", "keydown"].forEach((type) => addEventListener(type, start, { once: true, passive: true }));
  addEventListener("scroll", queue, { passive: true });
  if (scrollY > 0) start();
  paint();
}

// Ust menu, sayfa kayinca yogunlasir
const header = document.querySelector(".header");
const thick = () => header.classList.toggle("stuck", scrollY > 24);
addEventListener("scroll", thick, { passive: true });
thick();
