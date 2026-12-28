// Hareket katmani: kaydirdikca bina acilir ve klinikte bir gun akar (hareket kisitlanmissa hic calismaz)
import { number } from "./format.js";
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

// Giris: onceden cizilmis kareler kaydirmayla oynar. Destekleyen tarayicida tek film dosyasi ayri is
// parcaciginda donanimla acilir (hero-film.js); digerlerinde ayni kareler tek tek WebP olarak gelir (hero-frames.js).
const hero = document.querySelector(".hero");
if (hero && moving) {
  const pin = hero.querySelector(".hero-pin"), beats = [...hero.querySelectorAll(".beat")], kind = small ? "m" : "d";
  let goal = 0, player = null, started = false;
  const show = (on) => hero.querySelector("canvas").classList.toggle("on", on); // en basta keskin ilk gorsel kalir
  const frames = async () => { player = (await import("./hero-frames.js")).play({ hero, kind, small, show }); player.go(goal); };
  const film = async () => {
    const canvas = hero.querySelector("canvas");
    const config = { codec: "avc1.64002a", codedWidth: small ? 720 : 1920, codedHeight: 1080 };
    if (!canvas.transferControlToOffscreen || !window.VideoDecoder || !(await VideoDecoder.isConfigSupported(config)).supported) throw 0;
    const worker = new Worker(new URL("./hero-film.js", import.meta.url), { type: "module" }), sheet = canvas.transferControlToOffscreen();
    const fail = () => { worker.terminate(); canvas.replaceWith(canvas.cloneNode()); show(false); frames(); };
    worker.onerror = fail;
    worker.onmessage = ({ data }) => (data.fail ? fail() : show(data.on));
    worker.postMessage({ sheet, url: new URL(hero.dataset.seq + "../film-" + kind + ".bin", document.baseURI).href, goal }, [sheet]);
    player = { go: (to) => worker.postMessage({ goal: to }) };
  };
  const start = () => { if (!started) { started = true; film().catch(frames); } };
  onScroll(() => {
    // sabitlenen bolumun kendi boyu kullanilir: telefonda adres cubugu kapaninca oynatma basi sicramaz
    const b = hero.getBoundingClientRect();
    goal = Math.min(Math.max(-b.top / (b.height - pin.offsetHeight), 0), 1);
    const beat = goal < 0.2 ? 0 : goal < 0.7 ? 1 : 2;
    beats.forEach((el, n) => { if (el.inert !== (n !== beat)) { el.classList.toggle("on", n === beat); el.inert = n !== beat; } });
    player?.go(goal);
  });
  // Film ilk etkilesimde ya da sayfa sakinlesince iner: ilk acilis hizli kalir, kaydirma basladiginda hazirdir
  firstTouch(start);
  if (!navigator.connection?.saveData) addEventListener("load", () => setTimeout(start, 900));
}

// Klinikte bir gun: saat, gokyuzu ve olcumler kaydirmayla ilerler
const day = document.querySelector(".day");
if (day && moving) {
  const data = JSON.parse(day.dataset.moments), end = data.length - 1;
  const skies = [...day.querySelectorAll(".sky")], moments = [...day.querySelectorAll(".moment")], gauges = [...day.querySelectorAll("[data-gauge]")];
  const clock = day.querySelector(".clock"), line = day.querySelector(".day-line i");
  const two = (n) => String(n).padStart(2, "0");
  // Yalnizca degisen deger yazilir; yazi dugumu yerinde kalir, sayfa yeniden yerlestirilmez
  const write = (el, value) => { const node = el.firstChild; if (!node) el.textContent = value; else if (node.data !== value) node.data = value; };
  let last = -1;
  onScroll(() => {
    const p = through(day);
    if (p === last) return; // bolum ekranda degilken is yapilmaz
    last = p;
    const at = p * (data.length - 0.55), n = Math.min(Math.floor(at), end);
    // her anin ilk yarisi durur, ikinci yarisi sonrakine akar
    const k = n < end ? Math.min(Math.max((at - n - 0.45) / 0.55, 0), 1) : 0, e = k * k * (3 - 2 * k);
    const next = data[Math.min(n + 1, end)], mix = (i) => data[n][i] + (next[i] - data[n][i]) * e;
    const minutes = Math.round(mix(0)), current = k > 0.5 ? n + 1 : n;
    write(clock, `${two(Math.floor(minutes / 60))}:${two(minutes % 60)}`);
    skies.forEach((s, i) => { const o = i <= n ? 1 : i === n + 1 ? e : 0; if (s.shown !== o) s.style.opacity = s.shown = o; });
    moments.forEach((m, i) => m.classList.toggle("on", i === current));
    gauges.forEach((el, i) => {
      const v = Math.round(mix(i + 1));
      el.style.setProperty("--v", v / Number(el.dataset.gauge));
      if (el.shown === v) return;
      el.shown = v;
      write(el.querySelector("strong"), el.dataset.unit === "%" && lang === "tr" ? "%" + v : number(v, lang, 0, 3) + el.dataset.unit);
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

// Yolculuk fotograflari kaydirma durdugunda tek tek acilir: giris animasyonuyla yarismaz.
// Giris biterken hala acilmamis olan varsa beklemeden acilir
if (moving) {
  let quiet = 0;
  addEventListener("scroll", () => { quiet = performance.now() + 250; }, { passive: true });
  addEventListener("load", async () => {
    const wait = (ms) => new Promise((next) => setTimeout(next, ms));
    await wait(400);
    for (const img of document.querySelectorAll(".file img")) {
      while (performance.now() < quiet && !(hero && hero.getBoundingClientRect().bottom < innerHeight * 1.6)) await wait(120);
      img.loading = "eager";
      await img.decode().catch(() => {});
      await wait(90);
    }
  });
}

// Ust menu, sayfa kayinca yogunlasir
const header = document.querySelector(".header");
const thick = () => header.classList.toggle("stuck", scrollY > 24);
addEventListener("scroll", thick, { passive: true });
thick();
