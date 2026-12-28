// Giris animasyonunun yedek yolu: film acamayan tarayicida kareler tek tek WebP olarak iner ve tuvale cizilir
export function play({ hero, kind, small, show }) {
  const canvas = hero.querySelector("canvas"), g = canvas.getContext("2d", { alpha: false });
  const COUNT = small ? 71 : 106, files = [], frames = [];
  let goal = 0, at = -1, speed = 0, before = 0, running = false, drawn = "";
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
    show(at > 0.002);
    draw(Math.abs(at - from) * (COUNT - 1) < 1.2);
    keep();
    if (at === goal) running = false; else requestAnimationFrame(step);
  };
  const wake = () => { if (!running) { running = true; before = performance.now(); requestAnimationFrame(step); } };
  // Kareler seyrekten siga dogru yuklenir
  const order = [];
  for (const gap of [21, 7, 3, 1]) for (let n = 0; n < COUNT; n += gap) if (!order.includes(n)) order.push(n);
  const pull = async () => {
    if (!order.length) return;
    const n = order.shift();
    try {
      const file = await fetch(`${hero.dataset.seq}${kind}${n}.webp`);
      if (file.ok) files[n] = await file.blob();
      wake();
    } catch { /* kare gelmezse komsulari karistirilir */ }
    pull();
  };
  for (let k = 0; k < 5; k++) pull();
  return {
    go(to) {
      goal = Math.round(to * (COUNT - 1)) / (COUNT - 1); // durunca hep tam ve keskin bir karede kalir
      if (at < 0) at = goal; // sayfa ortadan acildiysa bastan oynatma
      if (goal !== at || !drawn) wake();
    },
  };
}
