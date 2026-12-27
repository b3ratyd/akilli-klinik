// "Kliniginiz cizilsin": ziyaretcinin yanitlarindan izometrik bina. Ayni kod derlemede (statik cizim) ve tarayicida calisir.
const C = 0.866, W = 66, D = 96, H = 56; // oda genisligi, derinligi, kat yuksekligi
const n2 = (v) => Math.round(v * 10) / 10;
const P = (x, y, z = 0) => [n2((x - y) * C), n2((x + y) / 2 - z)];
const poly = (cls, ...pts) => `<polygon class="${cls}" points="${pts.map((p) => P(...p)).join(" ")}"/>`;
const front = (x, y, z, body, cls = "") => `<g${cls ? ` class="${cls}"` : ""} transform="matrix(${C} .5 0 1 ${P(x, y, z)})">${body}</g>`;
const side = (x, y, z, body) => `<g transform="matrix(${C} -.5 0 1 ${P(x, y, z)})">${body}</g>`;
const rect = (cls, u, v, w, h, r = 0) => `<rect class="${cls}" x="${u}" y="${v}" width="${w}" height="${h}"${r ? ` rx="${r}"` : ""}/>`;
const box = (x, y, z, w, d, h, c) => poly(c + "-s", [x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]) +
  poly(c + "-f", [x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]) +
  poly(c + "-t", [x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]);

function room(i) {
  const x = (i % 4) * W, z = Math.floor(i / 4) * H;
  const slats = [3, 7, 11, 15].map((u) => rect("cd-slat", u, -H + 6, 2.2, H - 6)).join("");
  const win = rect("cd-frame", 22, -44, 38, 32, 1.5) + rect("cd-glass", 24.5, -41.5, 33, 27) + rect("cd-lit", 24.5, -41.5, 33, 27) +
    rect("cd-mullion", 40.2, -41.5, 1.6, 27) + rect("cd-mullion", 24.5, -23, 33, 1.2) + rect("cd-sill", 21, -12, 40, 2.4) +
    `<circle class="cd-sensor" cx="55" cy="-47.5" r="2.6"/>`;
  const sideWin = (u) => rect("cd-frame", u, -42, 24, 28, 1) + rect("cd-glass", u + 2, -40, 20, 24) + rect("cd-lit", u + 2, -40, 20, 24);
  return (z ? "" : poly("cd-shade", [x, D], [x + W, D], [x + W + 14, D + 20], [x + 14, D + 20])) + poly("cd-front", [x, D, z], [x + W, D, z], [x + W, D, z + H], [x, D, z + H]) +
    poly("cd-side", [x + W, D, z], [x + W, 0, z], [x + W, 0, z + H], [x + W, D, z + H]) +
    front(x, D, z, rect("cd-wood", 1, -H + 6, 18, H - 6) + slats + win + rect("cd-slab", 0, -H, W, 6)) +
    side(x + W, D, z, sideWin(16) + sideWin(56) + rect("cd-slab-s", 0, -H, D, 6)) +
    poly("cd-top", [x, 0, z + H], [x + W, 0, z + H], [x + W, D, z + H], [x, D, z + H]) +
    poly("cd-deck", [x + 5, 5, z + H], [x + W - 5, 5, z + H], [x + W - 5, D - 5, z + H], [x + 5, D - 5, z + H]);
}

const shrub = (x, y, s = 1) => {
  const [a, b] = P(x, y);
  return `<g transform="translate(${a} ${b}) scale(${s})">` + `<path class="cd-pot" d="M-7-9H7L5 2H-5Z"/><circle class="cd-leaf" cy="-18" r="10"/><circle class="cd-leaf2" cx="-4" cy="-22" r="6"/></g>`;
};
const tree = (x, y) => {
  const [a, b] = P(x, y);
  return `<g transform="translate(${a} ${b})"><path class="cd-trunk" d="M-1.5 0V-24H1.5V0Z"/><ellipse class="cd-leaf" cy="-38" rx="13" ry="19"/><ellipse class="cd-leaf2" cx="-4" cy="-42" rx="7" ry="12"/></g>`;
};
const person = (x, y, c, s = 1) => {
  const [a, b] = P(x, y);
  return `<g transform="translate(${a} ${b}) scale(${s})"><ellipse class="cd-shade" rx="8" ry="3.5"/><path class="${c}" d="M-6 0V-13Q-6-20 0-20T6-13V0Z"/><circle class="${c}" cy="-25.5" r="4.6"/></g>`;
};
const wheel = (x, y) => front(x, y, 6, `<circle class="cd-tyre" r="7"/><circle class="cd-hub" r="2.6"/>`);

function ground() {
  const x0 = -20, x1 = 4 * W + 30, y0 = -10, y1 = D + 72;
  return poly("cd-base-f", [x0, y1, -10], [x1, y1, -10], [x1, y1, 0], [x0, y1, 0]) +
    poly("cd-base-s", [x1, y0, -10], [x1, y1, -10], [x1, y1, 0], [x1, y0, 0]) +
    poly("cd-ground", [x0, y0], [x1, y0], [x1, y1], [x0, y1]) +
    poly("cd-walk", [x0, D + 24], [x1, D + 24], [x1, D + 48], [x0, D + 48]);
}
// Konuya gore eklenenler: 0 kurulum, 1 panel, 2 destek
const extras = [
  box(204, D + 30, 0, 30, 26, 22, "cd-crate") + box(238, D + 40, 0, 20, 20, 15, "cd-crate") + box(210, D + 34, 22, 20, 18, 14, "cd-crate") + front(204, D + 56, 0, rect("cd-tape", 12, -22, 6, 22)),
  box(222, D + 38, 0, 6, 6, 18, "cd-metal") + box(204, D + 40, 18, 42, 5, 30, "cd-metal") + front(204, D + 45, 18, rect("cd-screen", 3, -27, 36, 24, 1.5) + [8, 14, 11, 18].map((h, k) => rect("cd-bar", 8 + k * 8, -6 - h, 4.5, h, 1)).join("")),
  box(178, D + 34, 7, 56, 32, 32, "cd-van") + box(234, D + 34, 7, 22, 32, 22, "cd-van") + front(178, D + 66, 7, rect("cd-stripe", 0, -13, 78, 5) + rect("cd-screen", 60, -20, 14, 7, 1) + rect("cd-cross", 24, -28, 5, 13) + rect("cd-cross", 20, -24, 13, 5)) + wheel(194, D + 66) + wheel(240, D + 66),
];

export function signText(name, base, suffix) {
  let n = name.trim().replace(/\s+/g, " ");
  if (!n) return base;
  if (/(klini[kğ]i?|clinic)$/i.test(n)) suffix = "";
  if (n.length > 18) n = n.slice(0, 17).trimEnd() + "…";
  return suffix ? `${n} ${suffix}` : n;
}
const signSize = (t) => n2(Math.min(15.5, 180 / (t.length * 0.56)));

// Az odada tabela kucuk durur (kapi onu noktasina gore olceklenir)
function signAt(cols) {
  const [a, b] = P(cols * W / 2, 0), [x, y] = P(0, D + 8, 50), k = cols < 3 ? 0.72 : 1;
  return `translate(${n2(a + x * (1 - k))}px,${n2(b + y * (1 - k))}px) scale(${k})`;
}

// Oda sayisina gore her hareketli parcanin yeri
export function layout(rooms) {
  const floors = Math.ceil(rooms / 4), cols = Math.min(rooms, 4), top = (floors - 1) * 4, last = (rooms - 1) % 4;
  const s = Math.min(590 / 426, 524 / (297 + floors * H), 1.38);
  const t = (x, y, z = 0) => { const [a, b] = P(x, y, z); return `translate(${a}px,${b}px)`; };
  return {
    fit: `translate(${n2(300 - 50 * s)}px,${n2(270 - ((241 - floors * H - 56) / 2) * s)}px) scale(${n2(s * 100) / 100})`,
    shift: t((4 - cols) * W / 2, 0),
    sign: signAt(cols),
    door: t(cols > 1 ? W : 0, 0),
    antenna: t(20, 30, floors * H),
    vents: t(last * W + 26, 44, floors * H),
    posts: cols < 3,
    top,
  };
}

export function clinicSvg({ rooms = 8, sign, label, id = "cd-svg" }) {
  const L = layout(rooms), st = (v) => `style="transform:${v}"`;
  const mods = Array.from({ length: 24 }, (_, i) => `<g class="cd-room${i < rooms ? "" : " off"}" data-floor="${Math.floor(i / 4)}">${room(i)}</g>`).join("");
  const post = (u) => rect("cd-post", u, 0, 3, 69);
  const canopy = poly("cd-canopy-t", [-98, D, 68], [98, D, 68], [98, D + 8, 68], [-98, D + 8, 68]) +
    front(0, D + 8, 50, `<g class="cd-posts${L.posts ? "" : " off"}">${post(-95)}${post(92)}</g>` + rect("cd-canopy", -98, -18, 196, 18, 2) + rect("cd-glow", -98, -1.4, 196, 1.4) +
      `<text class="cd-name" text-anchor="middle" y="-4.5" font-size="${signSize(sign)}">${sign}</text>`) +
    poly("cd-canopy-s", [98, D, 50], [98, D + 8, 50], [98, D + 8, 68], [98, D, 68]);
  const door = front(0, D, 0, rect("cd-front-flat", 18, -44, 44, 44) + rect("cd-frame", 24, -42, 34, 42, 1.5) + rect("cd-hall", 27, -39, 28, 39) +
    `<g class="cd-leafdoor">${rect("cd-door", 27, -39, 28, 39)}${rect("cd-doorglass", 31, -34, 20, 22, 1)}${rect("cd-handle", 49, -20, 2, 7, 1)}</g>`);
  const antenna = `<g class="cd-antenna cd-on-email"><path class="cd-mast" d="M0 0V-30M-7 2L0-9L7 2"/><circle class="cd-beacon" cy="-31" r="3.4"/><path class="cd-wave" d="M7-38Q13-31 7-24M13-43Q23-31 13-19M-7-38Q-13-31-7-24M-13-43Q-23-31-13-19"/></g>`;
  const vents = `<g class="cd-vents cd-topic cd-topic-0">${box(0, 0, 0, 28, 24, 14, "cd-metal")}${box(2, 30, 0, 24, 16, 10, "cd-metal")}<ellipse class="cd-fan" cx="${P(14, 12, 14)[0]}" cy="${P(14, 12, 14)[1]}" rx="10" ry="5.6"/></g>`;
  return `<svg id="${id}" class="cd-svg" viewBox="0 0 600 540" role="img" aria-label="${label}" data-topic="0">
<g class="cd-fit" ${st(L.fit)}>${ground()}
<g class="cd-shift" ${st(L.shift)}>
<g>${mods}</g>
<g class="cd-doorpos" ${st(L.door)}>${door}</g>
<g class="cd-vpos" ${st(L.vents)}>${vents}</g>
<g class="cd-apos" ${st(L.antenna)}>${antenna}</g>
<g class="cd-signpos" ${st(L.sign)}>${canopy}</g></g>
${tree(-6, D + 6)}${tree(4 * W + 18, 10)}${shrub(4, D + 62, 1.1)}${shrub(30, D + 64, 0.8)}
<g class="cd-on-message">${person(70, D + 40, "cd-p1", 1.1)}${person(92, D + 44, "cd-p2")}${person(140, D + 38, "cd-p3", 0.95)}</g>
${extras.map((e, n) => `<g class="cd-topic cd-topic-${n}">${e}</g>`).join("")}
</g></svg>`;
}

// Tarayicida: ayni cizimi yerinde gunceller
export function liveClinic(root, calm) {
  const svg = root.querySelector(".cd-svg"), $ = (s) => svg.querySelector(s);
  const rooms = [...svg.querySelectorAll(".cd-room")], text = $(".cd-name");
  let count = rooms.filter((r) => !r.classList.contains("off")).length, timer = 0, held = null;
  function set(s) {
    if (timer) { held = s; return; }
    const L = layout(s.rooms);
    if (s.rooms !== count) {
      const up = s.rooms > count, moved = Math.abs(s.rooms - count), step = Math.min(45, 360 / moved);
      rooms.forEach((r, i) => {
        const k = up ? i - count : count - 1 - i;
        r.style.transitionDelay = !calm && k >= 0 && k < moved ? `${Math.round(k * step)}ms` : "0ms";
        r.classList.toggle("off", i >= s.rooms);
      });
      count = s.rooms;
    }
    for (const [sel, v] of [[".cd-fit", L.fit], [".cd-shift", L.shift], [".cd-signpos", L.sign], [".cd-doorpos", L.door], [".cd-apos", L.antenna], [".cd-vpos", L.vents]]) $(sel).style.transform = v;
    $(".cd-posts").classList.toggle("off", !L.posts);
    text.textContent = s.sign; text.setAttribute("font-size", signSize(s.sign));
    svg.setAttribute("aria-label", s.label);
    svg.dataset.topic = s.topic;
    root.dataset.time = s.time;
    for (const k of ["email", "message", "consent"]) svg.classList.toggle("has-" + k, s[k]);
  }
  function release() {
    if (!timer) return;
    clearTimeout(timer); timer = 0; svg.classList.remove("party");
    if (held) set(held);
    held = null;
  }
  // Gonderim basarili: isiklar kat kat yanar, sonra cizim bosalan forma doner
  function celebrate() {
    release();
    rooms.forEach((r) => { r.style.transitionDelay = "0ms"; r.style.setProperty("--floor", r.dataset.floor); });
    svg.classList.add("party");
    timer = setTimeout(release, 3200);
  }
  return { set, celebrate, release };
}
