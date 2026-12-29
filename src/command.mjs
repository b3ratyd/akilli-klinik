// Genel Bakis: canli bina haritasi, bina puani ve otomatik pilot (isleyisi docs/assets/command.js'de)
import { FLOORS } from "../docs/assets/data.js";
import { icon } from "./ui.mjs";

// [kat-oda, bolge kirpmasi %, etiketin tarafi, etiketin yuksekligi %, odadaki nokta x y %]
export const ZONES = [
  ["1-0", "28.6 12,50 12,50 30.6,27 30.6", "l", 15, 38, 21],
  ["1-1", "50 12,71.4 12,73 30.6,50 30.6", "r", 15, 62, 21],
  ["1-2", "27 30.6,50 30.6,50 54,25 54", "l", 39, 38, 40],
  ["1-3", "50 30.6,73 30.6,75 54,50 54", "r", 39, 62, 40],
  ["0-0", "30 56.4,50 56.4,50 61.4,29.4 61.4", "l", 63, 39, 58.8],
  ["0-1", "50 56.4,70 56.4,70.6 61.4,50 61.4", "r", 63, 61, 58.8],
  ["0-2", "29.4 61.4,50 61.4,50 85,28 85", "l", 87, 38, 75],
  ["0-3", "50 61.4,70.6 61.4,72 85,50 85", "r", 87, 62, 75],
];

const text = {
  tr: {
    map: "Canlı bina", mapAlt: "Kliniğin iki katının içeriden görünümü; oda ışıkları ve ölçümler canlı değişir", modeLabel: "Haritada göster", modes: ["Işık", "Sıcaklık", "Hava"],
    pilot: "Otomatik pilot", on: "Açık", off: "Kapalı", light: "Işığı aç", dark: "Işığı kapat", vent: "Havalandır", venting: "Havalandırılıyor", open: "Odayı aç",
    temp: "Sıcaklık", co2: "CO₂", hum: "Nem",
    score: "Bina puanı", parts: ["Cihazlar", "Işık", "Klima", "Havalandırma"], partsTitle: "Tüketim neye gidiyor?",
    rulesTitle: "Otomatik pilot kuralları", rulesLead: "Otomatik pilot açıkken bina bu kuralları sizin yerinize uygular. İstemediğiniz kuralı kapatın.",
    rules: [["air", "Hava 1.000 ppm sınırını geçince", "Odayı havalandır"], ["empty", "Oda boşalınca", "Işığı kapat"], ["stock", "Stok alt sınırın altına inince", "Sipariş ver"], ["clean", "Muayene bitince", "Temizlik görevi ver"]], ran: "kez çalıştı",
  },
  en: {
    map: "Live building", mapAlt: "Inside view of both clinic floors; room lights and readings change live", modeLabel: "Show on the map", modes: ["Light", "Temperature", "Air"],
    pilot: "Autopilot", on: "On", off: "Off", light: "Turn light on", dark: "Turn light off", vent: "Ventilate", venting: "Ventilating", open: "Open room",
    temp: "Temperature", co2: "CO₂", hum: "Humidity",
    score: "Building score", parts: ["Devices", "Light", "Climate", "Ventilation"], partsTitle: "Where the power goes",
    rulesTitle: "Autopilot rules", rulesLead: "While autopilot is on, the building applies these rules for you. Turn off any rule you don't want.",
    rules: [["air", "When air passes the 1,000 ppm limit", "Ventilate the room"], ["empty", "When a room empties", "Turn off the light"], ["stock", "When stock falls below its minimum", "Place an order"], ["clean", "When an exam ends", "Assign cleaning"]], ran: "runs",
  },
};

const poly = (shape) => `polygon(${shape.split(",").map((p) => p.split(" ").map((v) => v + "%").join(" ")).join(",")})`;
const pilotSwitch = (t) => `<button class="switch pilot" type="button" data-pilot data-on="${t.on}" data-off="${t.off}" aria-pressed="false"><span>${icon("systems")}${t.pilot}</span><span data-state>${t.off}</span></button>`;

export function score(lang) {
  const t = text[lang];
  return `<li class="stat score"><span class="ring" aria-hidden="true"></span><strong id="stat-score">0</strong><span>${t.score}</span></li>`;
}

export function command(lang, root) {
  const t = text[lang], i = lang === "tr" ? 0 : 1;
  const img = (name, extra) => `<img src="${root}assets/sistem/${name}.webp" srcset="${root}assets/sistem/${name}-s.webp 1280w, ${root}assets/sistem/${name}.webp 1920w" sizes="(min-width: 1024px) 62vw, (min-width: 768px) 92vw, 170vw" alt="" width="1920" height="1080"${extra}>`;
  const name = (at) => { const [f, r] = at.split("-"); return FLOORS[f].rooms[r][i]; };
  return `<section class="card b-map" aria-labelledby="map-title"><div class="cardhead"><h3 id="map-title">${t.map}</h3>
<div class="seg" role="group" aria-label="${t.modeLabel}">${["light", "temp", "air"].map((m, n) => `<button type="button" data-show="${m}" aria-pressed="${n === 0}">${t.modes[n]}</button>`).join("")}</div>${pilotSwitch(t)}</div>
<div class="twin" data-view="light"><div class="twin-view"><div role="img" aria-label="${t.mapAlt}">${img("kapali", ' fetchpriority="high"')}
${ZONES.map(([at, shape]) => `<div class="zone" data-zone="${at}" style="clip-path:${poly(shape)}">${img("acik", ' fetchpriority="low"')}</div>`).join("")}</div>
<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${ZONES.map(([at, shape, side, y, px, py]) => `<g data-wire="${at}"><polygon points="${shape}"/><polyline points="${side === "l" ? 20 : 80} ${y},${side === "l" ? 24 : 76} ${y},${px} ${py}"/></g>`).join("")}</svg><i class="scan" aria-hidden="true"></i>
${ZONES.map(([at, , side, y, px, py]) => `<i class="node" data-node="${at}" style="left:${px}%;top:${py}%" aria-hidden="true"></i><button class="spot spot--${side}" type="button" data-spot="${at}" aria-pressed="false" style="--y:${y}%;--px:${px}%;--py:${py}%"><span>${name(at)}</span><strong></strong><small></small></button>`).join("")}</div></div>
<div class="dock"><div class="dock-name"><strong id="dock-name"></strong><span class="badge" id="dock-use"></span></div>
<dl><div><dt>${t.temp}</dt><dd id="dock-temp"></dd></div><div><dt>${t.co2}</dt><dd id="dock-co2"></dd></div><div><dt>${t.hum}</dt><dd id="dock-hum"></dd></div></dl>
<div class="dock-acts"><button class="btn btn--ghost" type="button" data-dock="light" data-on="${t.dark}" data-off="${t.light}">${t.light}</button><button class="btn btn--ghost" type="button" data-dock="vent" data-idle="${t.vent}" data-run="${t.venting}">${t.vent}</button><button class="btn" type="button" data-dock="open">${t.open}</button></div></div></section>`;
}

export function split(lang) {
  const t = text[lang];
  return `<div class="split-kw"><p class="hint">${t.partsTitle}</p><div class="kwbar" aria-hidden="true">${t.parts.map((_, n) => `<i data-kw="${n}"></i>`).join("")}</div><ul>${t.parts.map((p, n) => `<li><i aria-hidden="true"></i>${p} <strong data-kwout="${n}"></strong></li>`).join("")}</ul></div>`;
}

export function rules(lang) {
  const t = text[lang];
  return `<section class="card rules" aria-labelledby="rules-title"><div class="cardhead"><div><h3 id="rules-title">${t.rulesTitle}</h3><p class="muted">${t.rulesLead}</p></div>${pilotSwitch(t)}</div>
<ul>${t.rules.map(([id, when, then]) => `<li data-ruleset="${id}"><button class="switch" type="button" data-rule="${id}" data-on="${t.on}" data-off="${t.off}" aria-pressed="true"><span><span><span class="muted">${when}</span><strong>${then}</strong></span></span><span data-state>${t.on}</span></button><p class="hint"><strong data-ran>0</strong> ${t.ran}</p></li>`).join("")}</ul></section>`;
}