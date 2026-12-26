// 3D sahnenin HTML'i. Sahne yuklenene kadar WebP onizleme gorunur.
import { FLOORS } from "../docs/assets/data.js";

export function stage(lang, root, { lazy = false } = {}) {
  const i = lang === "tr" ? 0 : 1;
  const t = [["Sola döndür", "Sağa döndür", "Tüm bina", "Kat seçimi", "Sürükleyerek döndürün", "İki katlı akıllı klinik binasının üç boyutlu modeli"],
    ["Rotate left", "Rotate right", "Whole building", "Choose floor", "Drag to rotate", "3D model of the two-storey smart clinic building"]][i];
  const names = FLOORS.map((f) => f.rooms.map((r) => r[i]));
  return `<div class="stage" data-names='${JSON.stringify(names)}'>
<div class="floors seg" role="group" aria-label="${t[3]}"><button type="button" data-floor="-1" aria-pressed="true">${t[2]}</button>${FLOORS.map((f, n) => `<button type="button" data-floor="${n}" aria-pressed="false">${f.short[i]}</button>`).join("")}</div>
<div class="canvas" role="img" aria-label="${t[5]}"><img src="${root}assets/poster.webp" alt="" width="960" height="720"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'}></div>
<button type="button" class="btn exit" data-exit hidden>${lang === "tr" ? "Kat görünümüne dön" : "Back to floor view"}</button>
<div class="turn"><button type="button" data-turn="-1" aria-label="${t[0]}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg></button><span>${t[4]}</span><button type="button" data-turn="1" aria-label="${t[1]}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg></button></div></div>`;
}
