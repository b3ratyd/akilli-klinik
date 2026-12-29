// Bina gorunumunun HTML'i (ana sayfa ve yonetim paneli)
import { FLOORS } from "../docs/assets/data.js";
import { ZONES } from "./command.mjs";
import { BLANK } from "./ui.mjs";

// Sitenin kendi gorsellerinden kurulur, canli 3D hesap yapmaz (isleyisi docs/assets/plan.js'de).
// solid: dondurulebilen 3D modeli acan dugme; Three.js yalnizca bu dugmeyle yuklenir.
export function plan(lang, root, { solid = false } = {}) {
  const i = lang === "tr" ? 0 : 1;
  const t = [["Tüm bina", "Kat seçimi", "Binadaki odalar", "Kat görünümüne dön", "Odanın soluna bak", "Odanın sağına bak", "İçine girmek için seçili odaya yeniden dokunun."],
    ["Whole building", "Choose floor", "Rooms in the building", "Back to floor view", "Look left in the room", "Look right in the room", "Tap the selected room again to go inside."]][i];
  const say = [["Muayenede", "Giriş açık", "Giriş kapalı", "bekleyen", "Kapalı"], ["In exam", "Entrance open", "Entrance closed", "waiting", "Off"]][i];
  const img = (name) => `<img src="${root}assets/sistem/${name}.webp" srcset="${root}assets/sistem/${name}-s.webp 1280w, ${root}assets/sistem/${name}.webp 1920w" sizes="(min-width: 1024px) 1000px, (min-width: 768px) 1100px, 420px" alt="" width="1920" height="1080" loading="lazy" decoding="async">`;
  const clip = (shape) => `clip-path:polygon(${shape.split(",").map((p) => p.split(" ").map((v) => v + "%").join(" ")).join(",")})`;
  const three = [["3D modelde döndür", "Görsele dön", "3D model hazırlanıyor", "Sürükleyerek döndürün."], ["Turn it in 3D", "Back to the picture", "Preparing the 3D model", "Drag to turn."]][i];
  const arrow = (d) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  return `<div class="stage plan" data-mode="light"${solid ? ` data-names='${JSON.stringify(FLOORS.map((f) => f.rooms.map((r) => r[i])))}'` : ""} data-say='${JSON.stringify(say)}'>
<div class="floors seg" role="group" aria-label="${t[1]}"><button type="button" data-floor="-1" aria-pressed="true">${t[0]}</button>${FLOORS.map((f, n) => `<button type="button" data-floor="${n}" aria-pressed="false">${f.short[i]}</button>`).join("")}</div>
<div class="canvas" role="group" aria-label="${t[2]}"><div class="pl-film" data-view="-1">${img("kapali").replace('alt=""', `alt="${i ? "Cutaway of the clinic's two floors at night" : "Kliniğin iki katının gece kesiti"}"`)}
${ZONES.map(([at, shape]) => `<div class="pl-lit" data-lit="${at}" style="${clip(shape)}">${img("acik")}</div>`).join("")}
<i class="pl-shade" data-shade="1"></i><i class="pl-shade" data-shade="0"></i>
<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${ZONES.map(([at, shape]) => `<polygon data-zone="${at}" points="${shape}"/>`).join("")}</svg>
${ZONES.map(([at, , , , x, y]) => { const [f, r] = at.split("-"); return `<button class="pl-chip" type="button" data-chip="${at}" aria-pressed="false" style="left:${x}%;top:${y}%"><span>${FLOORS[f].rooms[r][i]}</span><strong></strong></button>`; }).join("")}</div>
<div class="pl-room" data-src="${root}assets/rooms/" hidden><img src="${BLANK}" alt="" width="1440" height="960" decoding="async"><i></i></div><p class="pl-note"></p></div>
<div class="turn"><button type="button" data-turn="-1" aria-label="${t[4]}" hidden>${arrow("M15 5l-7 7 7 7")}</button><span>${t[6]}</span><button type="button" class="btn exit" data-exit hidden>${t[3]}</button><button type="button" data-turn="1" aria-label="${t[5]}" hidden>${arrow("M9 5l7 7-7 7")}</button></div>${solid ? `<button class="btn btn--ghost solid" type="button" data-solid data-open="${three[0]}" data-close="${three[1]}" data-wait="${three[2]}" data-hint="${three[3]}">${three[0]}</button>` : ""}</div>`;
}
