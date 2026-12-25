// Illustrasyon portreler (SVG). Ayni adla .webp dosyasi konursa onun yerine o kullanilir.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";

// [ten, ten golgesi, sac, sac stili, kiyafet, arka plan, gozluk, sakal]
const LOOKS = {
  d: [
    ["#f2c9a5", "#dba77f", "#4a2c1f", "long", "coat", "#dcecfb", true, false],
    ["#e8b58e", "#cf9468", "#2b211d", "short", "coat", "#dff1ec", false, true],
    ["#f6d3b4", "#e0af89", "#8a4b25", "bun", "coat", "#efe6f8", false, false],
    ["#d9a47c", "#bd845c", "#1f1a18", "wave", "coat", "#fdf0d8", true, false],
  ],
  p: [
    ["#f4cdab", "#dca983", "#5a3522", "long", "#c2577a", "#fbe6ee", false, false],
    ["#e3ae86", "#c78d64", "#7d7a78", "short", "#3b6ea8", "#e2edf9", true, true],
    ["#f7d7ba", "#e2b491", "#2a1d17", "bun", "#2f8f7d", "#dff3ee", false, false],
    ["#c98f66", "#ab714a", "#18130f", "wave", "#b9682f", "#fbeada", false, true],
    ["#efc4a0", "#d59f78", "#b9b4b0", "long", "#6a5aa8", "#ece9f8", true, false],
    ["#f2c8a4", "#d8a47e", "#a0682f", "short", "#47606f", "#e6edf1", false, false],
  ],
};

function svg([skin, shade, hair, style, wear, bg, glasses, beard]) {
  const back = style === "long" ? `<path d="M52 96c-6-60 28-78 68-78s74 18 68 78l8 80c-30 14-122 14-152 0z" fill="${hair}"/>`
    : style === "bun" ? `<circle cx="120" cy="34" r="24" fill="${hair}"/>` : "";
  const top = {
    long: "M66 108c-4-50 22-70 54-70s60 18 54 72c-18-8-36-24-44-44-14 22-38 36-64 42z",
    bun: "M68 100c-2-42 22-60 52-60s56 18 52 60c-12-26-30-34-52-34s-40 10-52 34z",
    short: "M68 98c-6-44 20-62 52-62 36 0 60 20 52 62-6-18-10-28-18-34-24 10-52 8-72 0-8 8-12 18-14 34z",
    wave: "M66 102c-12-40 16-70 48-66 10-12 46-6 52 14 14 10 12 34 6 52-4-18-12-30-20-34-20 14-52 4-68 6-10 4-16 14-18 28z",
  }[style];
  const coat = wear === "coat";
  const body = `<path d="M34 240c4-52 40-70 86-70s82 18 86 70z" fill="${coat ? "#ffffff" : wear}"/>` + (coat
    ? `<path d="M96 174l24 40 24-40-10-6h-28z" fill="#5ab4ac"/><path d="M96 174l24 66-34-48zM144 174l-24 66 34-48z" fill="#dde6ee"/>
<path d="M84 180c-8 30 2 42 16 44M156 180v26" fill="none" stroke="#33475c" stroke-width="4" stroke-linecap="round"/><circle cx="156" cy="214" r="9" fill="#8b9aaa" stroke="#33475c" stroke-width="3"/><circle cx="102" cy="224" r="5" fill="#33475c"/>`
    : `<path d="M98 172q22 26 44 0z" fill="${shade}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
<defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset=".45" stop-color="${skin}"/><stop offset="1" stop-color="${shade}"/></linearGradient></defs>
<rect width="240" height="240" fill="${bg}"/><circle cx="196" cy="46" r="62" fill="#fff" opacity=".45"/>
${back}<path d="M102 140h36v34q-18 18-36 0z" fill="${shade}"/>${body}
<ellipse cx="70" cy="108" rx="8" ry="12" fill="${shade}"/><ellipse cx="170" cy="108" rx="8" ry="12" fill="${shade}"/>
<path d="M70 96c0-34 22-52 50-52s50 18 50 52c0 42-26 66-50 66s-50-24-50-66z" fill="url(#s)"/>
${beard ? `<path d="M74 114c2 34 24 50 46 50s44-16 46-50c-8 20-18 18-28 14-10-5-26-5-36 0-10 4-20 6-28-14z" fill="${hair}" opacity=".85"/>` : ""}
<path d="${top}" fill="${hair}"/>
<path d="M88 94q10-6 20 0M132 94q10-6 20 0" fill="none" stroke="${hair}" stroke-width="4" stroke-linecap="round"/>
<g fill="#2b2320"><ellipse cx="98" cy="107" rx="4.5" ry="5"/><ellipse cx="142" cy="107" rx="4.5" ry="5"/></g><g fill="#fff"><circle cx="99.5" cy="105.5" r="1.5"/><circle cx="143.5" cy="105.5" r="1.5"/></g>
<path d="M120 110q-6 16-2 18 4 2 9 0" fill="none" stroke="${shade}" stroke-width="3" stroke-linecap="round"/>
<path d="M104 140q16 12 32 0" fill="${beard ? "#fff" : "none"}" stroke="#a8504a" stroke-width="3.5" stroke-linecap="round"/>
<g fill="#e88a7d" opacity=".25"><ellipse cx="88" cy="126" rx="9" ry="6"/><ellipse cx="152" cy="126" rx="9" ry="6"/></g>
${glasses ? `<g fill="none" stroke="#33475c" stroke-width="3"><rect x="83" y="96" width="31" height="23" rx="10"/><rect x="126" y="96" width="31" height="23" rx="10"/><path d="M114 104q6-4 12 0"/></g>` : ""}
</svg>`;
}

const dir = new URL("../docs/assets/people/", import.meta.url);

export function writePortraits() {
  mkdirSync(dir, { recursive: true });
  for (const [kind, looks] of Object.entries(LOOKS))
    looks.forEach((look, i) => writeFileSync(new URL(`${kind}${i}.svg`, dir), svg(look)));
}

export const portrait = (root, kind, i, alt, cls = "photo") => {
  const ext = existsSync(new URL(`${kind}${i}.webp`, dir)) ? "webp" : "svg";
  return `<img class="${cls}" src="${root}assets/people/${kind}${i}.${ext}" alt="${alt}" width="240" height="240" loading="lazy">`;
};
