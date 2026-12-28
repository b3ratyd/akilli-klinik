// "Kliniginiz cizilsin": ziyaretcinin yanitlarindan izometrik bina. Ayni kod derlemede (statik cizim) ve tarayicida calisir.
// Parcalar (oda modulleri, zemin, kapi, tabela...) projenin 3D modelinden ayni acida cizilmis saydam gorsellerdir: gunduz (-g) ve aksam (-a).
const C = 0.866, W = 66, D = 96, H = 56, ROOMS = 24; // oda genisligi, derinligi, kat yuksekligi
const n2 = (v) => Math.round(v * 10) / 10;
const P = (x, y, z = 0) => [n2((x - y) * C), n2((x + y) / 2 - z)];
const front = (x, y, z, body) => `<g transform="matrix(${C} .5 0 1 ${P(x, y, z)})">${body}</g>`;
const BOX = { zemin: [-190, -92, 490, 348], m: [-104, -62, 182, 172], kapi: [-100, -6, 80, 98], kanat: [-100, -6, 80, 98], tabela: [-182, -76, 190, 134], ek: [0, 86, 126, 136], direk: [-12, -42, 24, 48], kisi: [-18, -36, 36, 50] };
// Gorunmeyen parcanin dosyasi hemen inmez: adresi data-href'te bekler
const piece = (dir, name, wait) => {
  const [x, y, w, h] = BOX[name] ?? BOX[name.replace(/\d+$/, "")];
  return ["g", "a"].map((k) => `<image class="cd-${k}" ${wait || k === "a" ? "data-" : ""}href="${dir}${name}-${k}.webp" x="${x}" y="${y}" width="${w}" height="${h}"/>`).join("");
};
// Zemin kat: bekleme, karsilama, muayene, gorusme; ust katlarda iki farkli dizi donusumlu
const kind = (i) => { const f = Math.floor(i / 4); return (f ? 2 - (f % 2) : 0) * 4 + (i % 4); };

export function signText(name, base, suffix) {
  let n = name.trim().replace(/\s+/g, " ");
  if (!n) return base;
  if (/(klini[kğ]i?|clinic)$/i.test(n)) suffix = "";
  if (n.length > 18) n = n.slice(0, 17).trimEnd() + "…";
  return suffix ? `${n} ${suffix}` : n;
}
const signSize = (t) => n2(Math.min(14, 160 / (t.length * 0.56)));

// Az odada tabela kucuk durur (kapi onu noktasina gore olceklenir)
function signAt(cols) {
  const [a, b] = P(cols * W / 2, 0), [x, y] = P(0, D + 8, 50), k = cols < 3 ? 0.72 : 1;
  return `translate(${n2(a + x * (1 - k))}px,${n2(b + y * (1 - k))}px) scale(${k})`;
}

// Oda sayisina gore her hareketli parcanin yeri
export function layout(rooms) {
  const floors = Math.ceil(rooms / 4), cols = Math.min(rooms, 4);
  const s = Math.min(1.27, 508 / (290 + floors * H));
  const t = (x, y, z = 0) => { const [a, b] = P(x, y, z); return `translate(${a}px,${b}px)`; };
  return {
    fit: `translate(${n2(300 - 57 * s)}px,${n2(270 - ((211 - floors * H) / 2) * s)}px) scale(${n2(s * 100) / 100})`,
    shift: t((4 - cols) * W / 2, 0),
    sign: signAt(cols),
    door: t(cols > 1 ? W : 0, 0),
    antenna: t(14, 1, floors * H),
    posts: cols < 3,
  };
}

export function clinicSvg({ rooms = 8, sign, label, dir, id = "cd-svg" }) {
  const L = layout(rooms), st = (v) => `style="transform:${v}"`, at = (x, y, body) => `<g transform="translate(${P(x, y)})">${body}</g>`;
  const mods = Array.from({ length: ROOMS }, (_, i) => `<g class="cd-room${i < rooms ? "" : " off"}" style="--floor:${Math.floor(i / 4)}"><g transform="translate(${P((i % 4) * W, 0, Math.floor(i / 4) * H)})"><g class="cd-hop">${piece(dir, "m" + kind(i), i >= rooms)}${front(W - 11, D, 45, `<circle class="cd-halo" r="8"/><circle class="cd-sensor" r="3.8"/>`)}</g></g></g>`).join("");
  const post = (u) => `<rect class="cd-post" x="${u}" y="0" width="3" height="69"/>`;
  return `<svg id="${id}" class="cd-svg" viewBox="0 0 600 540" role="img" aria-label="${label}" data-topic="0">
<defs><radialGradient id="cd-under"><stop offset=".35" class="cd-dark"/><stop offset="1" class="cd-dark" stop-opacity="0"/></radialGradient></defs>
<g class="cd-fit" ${st(L.fit)}><ellipse cx="56" cy="158" rx="262" ry="132" fill="url(#cd-under)"/>${piece(dir, "zemin")}
<g class="cd-shift" ${st(L.shift)}>
<g class="cd-apos" ${st(L.antenna)}><g class="cd-antenna cd-on-email">${piece(dir, "direk", 1)}<path class="cd-wave" d="M7-39Q13-32 7-25M13-44Q23-32 13-20M-7-39Q-13-32-7-25M-13-44Q-23-32-13-20"/></g></g>
<g>${mods}</g>
<g class="cd-doorpos" ${st(L.door)}><g class="cd-leaf-l">${piece(dir, "kanat")}</g><g transform="translate(13.9 8)"><g class="cd-leaf-r">${piece(dir, "kanat")}</g></g>${piece(dir, "kapi")}</g>
<g class="cd-signpos" ${st(L.sign)}>${front(0, D + 4, 50, `<g class="cd-posts${L.posts ? "" : " off"}">${post(-95)}${post(92)}</g>`)}${piece(dir, "tabela")}${front(0, D + 7, 50, `<text class="cd-name" text-anchor="middle" x="9" y="-4.8" font-size="${signSize(sign)}">${sign}</text>`)}</g></g>
<g class="cd-on-message">${at(66, D + 36, piece(dir, "kisi0", 1))}${at(100, D + 40, piece(dir, "kisi1", 1))}${at(136, D + 33, piece(dir, "kisi2", 1))}</g>
${[0, 1, 2].map((n) => `<g class="cd-topic cd-topic-${n}">${piece(dir, "ek" + n, n)}</g>`).join("")}
</g></svg>`;
}

// Tarayicida: ayni cizimi yerinde gunceller
export function liveClinic(root, calm) {
  const svg = root.querySelector(".cd-svg"), $ = (s) => svg.querySelector(s);
  const rooms = [...svg.querySelectorAll(".cd-room")], text = $(".cd-name");
  let count = rooms.filter((r) => !r.classList.contains("off")).length, timer = 0, held = null;
  const fetchAll = (q) => svg.querySelectorAll(q).forEach((im) => { im.setAttribute("href", im.dataset.href); im.removeAttribute("data-href"); });
  // Bekleyen gorseller sayfa acildiktan sonra sirayla iner; yanit once gelirse hemen
  const later = () => setTimeout(() => { fetchAll(".cd-g[data-href]"); setTimeout(() => fetchAll("[data-href]"), 900); }, 600);
  if (document.readyState === "complete") later(); else addEventListener("load", later, { once: true });
  function set(s) {
    if (timer) { held = s; return; }
    const L = layout(s.rooms), evening = s.time === 2;
    if (s.rooms !== count) {
      fetchAll(".cd-room .cd-g[data-href]");
      const up = s.rooms > count, moved = Math.abs(s.rooms - count), step = Math.min(70, 480 / moved);
      rooms.forEach((r, i) => {
        const k = up ? i - count : count - 1 - i;
        r.style.transitionDelay = !calm && k >= 0 && k < moved ? `${Math.round(k * step)}ms` : "0ms";
        r.classList.toggle("off", i >= s.rooms);
      });
      count = s.rooms;
    }
    if (evening) fetchAll("[data-href]");
    for (const [sel, v] of [[".cd-fit", L.fit], [".cd-shift", L.shift], [".cd-signpos", L.sign], [".cd-doorpos", L.door], [".cd-apos", L.antenna]]) $(sel).style.transform = v;
    $(".cd-posts").classList.toggle("off", !L.posts);
    text.textContent = s.sign; text.setAttribute("font-size", signSize(s.sign));
    svg.setAttribute("aria-label", s.label);
    svg.dataset.topic = s.topic;
    root.dataset.time = s.time;
    for (const k of ["email", "message", "consent"]) svg.classList.toggle("has-" + k, s[k]);
  }
  function release() {
    if (!timer) return;
    clearTimeout(timer); timer = 0; root.classList.remove("party");
    if (held) set(held);
    held = null;
  }
  // Gonderim basarili: aksam olur, isiklar kat kat yanar, sonra cizim bosalan forma doner
  function celebrate() {
    release();
    fetchAll("[data-href]");
    rooms.forEach((r) => { r.style.transitionDelay = "0ms"; });
    root.classList.add("party");
    timer = setTimeout(release, 4200);
  }
  return { set, celebrate, release };
}
