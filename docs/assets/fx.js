// Hareket katmani: kaydirdikca bina acilir ve klinikte bir gun akar (hareket kisitlanmissa hic calismaz)
const moving = document.documentElement.classList.contains("scrub"); // sayfa basindaki kisa betik karar verir
const small = matchMedia("(max-width: 767px)").matches;
const lang = document.documentElement.lang;
const through = (el) => { const b = el.getBoundingClientRect(); return Math.min(Math.max(-b.top / (b.height - innerHeight), 0), 1); };
const firstTouch = (go) => {
  ["scroll", "pointermove", "touchstart", "keydown"].forEach((type) => addEventListener(type, go, { once: true, passive: true }));
  if (scrollY > 0) go();
};
const onScroll = (paint) => {
  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; paint(); }); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  paint();
  return queue;
};

// Giris: onceden cizilmis kareler tuvalde oynar
const hero = document.querySelector(".hero");
if (hero && moving) {
  const canvas = hero.querySelector("canvas"), g = canvas.getContext("2d");
  const beats = [...hero.querySelectorAll(".beat")], COUNT = 36, frames = [];
  let drawn = -1, started = false;
  const queue = onScroll(() => {
    const p = through(hero), beat = p < 0.2 ? 0 : p < 0.7 ? 1 : 2;
    beats.forEach((b, n) => { b.classList.toggle("on", n === beat); b.inert = n !== beat; });
    // Istenen kare yuklenmediyse ona en yakin hazir kare cizilir
    const want = Math.round(p * (COUNT - 1));
    let best = -1;
    for (let d = 0; d < COUNT && best < 0; d++) best = frames[want - d] ? want - d : frames[want + d] ? want + d : -1;
    if (best < 0) return;
    canvas.classList.toggle("on", p > 0.004); // en basta keskin ilk gorsel kalir
    if (best === drawn) return;
    drawn = best;
    const img = frames[best];
    if (canvas.width !== img.width) { canvas.width = img.width; canvas.height = img.height; }
    g.drawImage(img, 0, 0);
  });
  // Kareler ilk etkilesimde, seyrekten siga dogru yuklenir: ilk acilis hizli kalir
  firstTouch(() => {
    if (started) return;
    started = true;
    const order = [];
    for (const step of [12, 6, 3, 1]) for (let n = 0; n < COUNT; n += step) if (!order.includes(n)) order.push(n);
    const pull = async () => {
      if (!order.length) return;
      const n = order.shift();
      try {
        const file = await fetch(`${hero.dataset.seq}${small ? "m" : "d"}${n}.webp`);
        frames[n] = await createImageBitmap(await file.blob()); // cozme isi kaydirmayi bekletmez
        queue();
      } catch { /* kare gelmezse komsusu cizilir */ }
      pull();
    };
    for (let k = 0; k < 4; k++) pull();
  });
}

// Klinikte bir gun: saat, gokyuzu ve olcumler kaydirmayla ilerler
const day = document.querySelector(".day");
if (day && moving) {
  const data = JSON.parse(day.dataset.moments), end = data.length - 1;
  const skies = [...day.querySelectorAll(".sky")], moments = [...day.querySelectorAll(".moment")], gauges = [...day.querySelectorAll("[data-gauge]")];
  const clock = day.querySelector(".clock"), line = day.querySelector(".day-line i");
  const two = (n) => String(n).padStart(2, "0");
  onScroll(() => {
    const p = through(day), at = p * (data.length - 0.55), n = Math.min(Math.floor(at), end);
    // her anin ilk yarisi durur, ikinci yarisi sonrakine akar
    const k = n < end ? Math.min(Math.max((at - n - 0.45) / 0.55, 0), 1) : 0, e = k * k * (3 - 2 * k);
    const next = data[Math.min(n + 1, end)], mix = (i) => data[n][i] + (next[i] - data[n][i]) * e;
    const minutes = Math.round(mix(0)), current = k > 0.5 ? n + 1 : n;
    clock.textContent = `${two(Math.floor(minutes / 60))}:${two(minutes % 60)}`;
    skies.forEach((s, i) => (s.style.opacity = i <= n ? 1 : i === n + 1 ? e : 0));
    moments.forEach((m, i) => m.classList.toggle("on", i === current));
    gauges.forEach((el, i) => {
      const v = Math.round(mix(i + 1));
      el.style.setProperty("--v", v / Number(el.dataset.gauge));
      el.querySelector("strong").textContent = (el.dataset.unit === "%" && lang === "tr" ? "%" + v : v.toLocaleString(lang) + el.dataset.unit);
    });
    line.style.scale = `${p} 1`;
  });
  // Gokyuzu gorselleri bolume yaklasinca cozulur: acilis animasyonuyla yarismaz
  const near = new IntersectionObserver((seen) => {
    if (!seen.some((s) => s.isIntersecting)) return;
    near.disconnect();
    day.querySelectorAll("img").forEach((img) => { img.loading = "eager"; img.decode().catch(() => {}); });
  }, { rootMargin: "1600px" });
  near.observe(day);
}

// Ust menu, sayfa kayinca yogunlasir
const header = document.querySelector(".header");
const thick = () => header.classList.toggle("stuck", scrollY > 24);
addEventListener("scroll", thick, { passive: true });
thick();
