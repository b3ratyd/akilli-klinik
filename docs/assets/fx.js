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

// Giris: onceden cizilmis kareler tuvalde oynar. Oynatma basi kaydirmayi yumusakca izler,
// akarken komsu kareler birbirine karistirilir: tekerlek adimlari hissedilmez.
const hero = document.querySelector(".hero");
if (hero && moving) {
  const canvas = hero.querySelector("canvas"), g = canvas.getContext("2d", { alpha: false });
  const beats = [...hero.querySelectorAll(".beat")], COUNT = small ? 71 : 106, files = [], frames = [];
  let goal = 0, at = -1, speed = 0, before = 0, running = false, started = false, drawn = "";
  const near = (n, step) => { for (let i = n; i >= 0 && i < COUNT; i += step) if (frames[i]) return i; return -1; };
  const draw = (calm = true) => { // hizli akista tek kare yeter, yavaslayinca karisim baslar
    const spot = at * (COUNT - 1);
    let a = near(Math.floor(spot), -1), b = near(Math.ceil(spot), 1);
    if (a < 0) a = b;
    if (b < 0) b = a;
    if (a < 0) return;
    if (b - a > 1) a = b = spot - a < b - spot ? a : b; // aradaki kareler inmediyse karistirma, yakin olani goster
    const mix = b > a && calm ? Math.round((spot - a) * 20) / 20 : 0, key = a + "/" + b + "/" + mix;
    if (key === drawn) return;
    drawn = key;
    const img = frames[a];
    if (canvas.width !== img.width) { canvas.width = img.width; canvas.height = img.height; }
    g.globalAlpha = 1;
    g.drawImage(img, 0, 0);
    if (mix > 0) { g.globalAlpha = mix; g.drawImage(frames[b], 0, 0); }
  };
  // Dosyalarin hepsi bellekte sikistirilmis durur; yalnizca oynatma basinin cevresi (ve her 7. kare) acilir
  const opening = new Set();
  const keep = () => {
    const mid = Math.round(Math.max(at, 0) * (COUNT - 1)), way = goal < at ? -1 : 1;
    frames.forEach((img, n) => { if (n % 7 && Math.abs(n - mid) > 14) { img.close(); delete frames[n]; } });
    const wish = [];
    for (let i = 0; i <= 10; i++) wish.push(mid + i * way, mid - Math.ceil(i / 2) * way);
    for (let n = 0; n < COUNT; n += 7) wish.push(n);
    for (const n of wish) {
      if (opening.size >= 4) return;
      if (!files[n] || frames[n] || opening.has(n)) continue;
      opening.add(n);
      createImageBitmap(files[n]).then((img) => { frames[n] = img; }).catch(() => { delete files[n]; }).finally(() => { opening.delete(n); wake(); });
    }
  };
  const step = (now) => {
    const dt = Math.min(now - before, 50);
    before = now;
    const from = at;
    // kritik sonumlu yay: her tekerlek adiminda hiz sicramaz, akici hizlanir ve yumusak durur
    const w = 2 / 260, x = w * dt, fade = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), gap = at - goal, pull = (speed + w * gap) * dt;
    speed = (speed - w * pull) * fade;
    at = goal + (gap + pull) * fade;
    if (Math.abs(goal - at) < 0.0004 && Math.abs(speed) < 0.00001) { at = goal; speed = 0; }
    canvas.classList.toggle("on", at > 0.002); // en basta keskin ilk gorsel kalir
    draw(Math.abs(at - from) * (COUNT - 1) < 1.2);
    keep();
    if (at === goal) running = false; else requestAnimationFrame(step);
  };
  const wake = () => { if (!running) { running = true; before = performance.now(); requestAnimationFrame(step); } };
  onScroll(() => {
    goal = Math.round(through(hero) * (COUNT - 1)) / (COUNT - 1); // durunca hep tam ve keskin bir karede kalir
    if (at < 0) at = goal; // sayfa ortadan acildiysa bastan oynatma
    const beat = goal < 0.2 ? 0 : goal < 0.7 ? 1 : 2;
    beats.forEach((b, n) => { b.classList.toggle("on", n === beat); b.inert = n !== beat; });
    if (goal !== at || !drawn) wake();
  });
  // Kareler ilk etkilesimde, seyrekten siga dogru yuklenir: ilk acilis hizli kalir
  firstTouch(() => {
    if (started) return;
    started = true;
    const order = [];
    for (const gap of [21, 7, 3, 1]) for (let n = 0; n < COUNT; n += gap) if (!order.includes(n)) order.push(n);
    const pull = async () => {
      if (!order.length) return;
      const n = order.shift();
      try {
        const file = await fetch(`${hero.dataset.seq}${small ? "m" : "d"}${n}.webp`);
        if (file.ok) files[n] = await file.blob();
        wake();
      } catch { /* kare gelmezse komsulari karistirilir */ }
      pull();
    };
    for (let k = 0; k < 5; k++) pull();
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

// Canli katmanlar bolume yaklasinca yuklenir
const guard = document.querySelector(".guard");
if (guard) {
  const close = new IntersectionObserver(([e]) => { if (e.isIntersecting) { close.disconnect(); import("./guard.js"); } }, { rootMargin: "900px" });
  close.observe(guard);
}

// Yolculuk fotograflari ilk etkilesimden sonra tek tek acilir: hepsi ayni karede acilip kaydirmayi durdurmasin
if (moving) firstTouch(async () => {
  for (const img of document.querySelectorAll(".file img")) {
    img.loading = "eager";
    await img.decode().catch(() => {});
    await new Promise((next) => setTimeout(next, 60));
  }
});

// Ust menu, sayfa kayinca yogunlasir
const header = document.querySelector(".header");
const thick = () => header.classList.toggle("stuck", scrollY > 24);
addEventListener("scroll", thick, { passive: true });
thick();
