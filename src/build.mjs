// Calistirma: node src/build.mjs  ->  docs/ klasorune TR ve EN sayfalarini yazar
import { mkdirSync, writeFileSync } from "node:fs";
import { content } from "./content.mjs";

const SITE = "https://b3ratyd.github.io/akilli-klinik/";
const out = new URL("../docs/", import.meta.url);
const files = { home: "index.html", demo: "demo.html", contact: "iletisim.html", notFound: "404.html" };
const path = (lang, key) => (lang === "en" ? "en/" : "") + (key === "home" ? "" : files[key]);

/* ---- Bilesenler ---- */
const header = (lang, key, root) => {
  const t = content[lang];
  const other = lang === "tr" ? "en" : "tr";
  const link = (k) => `<li><a href="${root}${path(lang, k)}"${k === key ? ' aria-current="page"' : ""}>${t.nav[k]}</a></li>`;
  return `<a class="skip" href="#main">${t.skip}</a>
<header class="header"><div class="wrap">
<a class="logo" href="${root}${path(lang, "home")}">Nabız</a>
<button class="burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="${t.menu}">☰</button>
<nav class="nav" id="nav" aria-label="${t.menu}"><ul>
${["home", "demo", "contact"].map(link).join("\n")}
<li><a href="${root}${path(other, key === "notFound" ? "home" : key)}" hreflang="${other}" lang="${other}">${t.switchLang}</a></li>
</ul></nav>
</div></header>`;
};

const footer = (lang, root) => {
  const t = content[lang];
  return `<footer class="footer"><div class="wrap">
<p>${["home", "demo", "contact"].map((k) => `<a href="${root}${path(lang, k)}">${t.nav[k]}</a>`).join("")}</p>
<p>${t.footer}</p>
</div></footer>`;
};

const button = (href, label, ghost) => `<a class="btn${ghost ? " btn--ghost" : ""}" href="${href}">${label}</a>`;
const card = ([title, text]) => `<li class="card"><h3>${title}</h3><p class="muted">${text}</p></li>`;

const plan = (lang) => {
  const t = content[lang];
  const room = (id, points, x, y, on) =>
    `<path id="${id}" class="room${on ? " on" : ""}" d="${points}"/><text x="${x}" y="${y}">${t.rooms[id]}</text>`;
  return `<svg class="plan" viewBox="0 0 600 340" role="img" aria-label="${t.planAlt}">
<path class="base" d="M20 180v26l280 116 280-116v-26L300 312z"/>
${room("r1", "M300 20 440 100 300 180 160 100Z", 300, 106, true)}
${room("r2", "M160 100 300 180 160 260 20 180Z", 160, 186, false)}
${room("office", "M440 100 580 180 440 260 300 180Z", 440, 186, false)}
${room("wait", "M300 180 440 260 300 320 160 260Z", 300, 256, true)}
</svg>`;
};

/* ---- Sayfalar ---- */
const pages = {
  home(lang, root) {
    const t = content[lang].home;
    return `<section class="section"><div class="wrap grid grid--12 hero">
<div class="col-5"><h1>${t.h1}</h1><p class="muted">${t.lead}</p>
<div class="actions">${button(root + path(lang, "demo"), t.demoBtn)}${button(root + path(lang, "contact"), t.talkBtn, true)}</div></div>
<div class="col-7">${plan(lang)}</div>
</div></section>
<section class="section" aria-labelledby="features"><div class="wrap"><h2 id="features">${t.featuresTitle}</h2>
<ul class="grid cards">${t.features.map(card).join("")}</ul></div></section>
<section class="section" aria-labelledby="steps"><div class="wrap"><h2 id="steps">${t.stepsTitle}</h2>
<ol class="grid steps">${t.steps.map(([h, p], i) => `<li class="step"><b aria-hidden="true">${i + 1}</b><h3>${h}</h3><p class="muted">${p}</p></li>`).join("")}</ol></div></section>
<section class="section" aria-labelledby="band"><div class="wrap"><div class="card band"><h2 id="band">${t.bandTitle}</h2><p class="muted">${t.bandText}</p>${button(root + path(lang, "contact"), t.talkBtn)}</div></div></section>`;
  },
  demo(lang) {
    const t = content[lang].demo;
    const rooms = content[lang].rooms;
    const sw = (id, on) =>
      `<button class="switch" type="button" data-room="${id}" data-on="${t.on}" data-off="${t.off}" aria-pressed="${on}"><span>${rooms[id]}</span><span data-state>${on ? t.on : t.off}</span></button>`;
    return `<section class="section"><div class="wrap"><h1>${t.h1}</h1><p class="muted">${t.lead}</p></div>
<div class="wrap grid grid--12 section">
<div class="col-8">${plan(lang)}</div>
<div class="col-4 switches"><h2>${t.lights}</h2>
${sw("r1", true)}${sw("r2", false)}${sw("wait", true)}${sw("office", false)}
<p role="status">${t.openCount} <strong id="count">2</strong></p>
<h2>${t.climate}</h2>
<div class="card temp"><button class="btn btn--ghost" type="button" data-temp="-1" aria-label="${t.cooler}">−</button>
<output id="temp" data-value="22">22 °C</output>
<button class="btn btn--ghost" type="button" data-temp="1" aria-label="${t.warmer}">+</button></div>
</div></div></section>`;
  },
  contact(lang) {
    const t = content[lang].contact;
    const field = (id, label, control) =>
      `<div class="field"><label for="${id}">${label}</label>${control}<p class="error" id="${id}-error"></p></div>`;
    const attrs = (id) => `id="${id}" name="${id}" required data-error="${t.errors[id]}" aria-describedby="${id}-error"`;
    return `<section class="section"><div class="wrap grid grid--12">
<div class="col-7"><h1>${t.h1}</h1><p class="muted">${t.lead}</p>
<form class="form" data-demo data-success="${t.success}" novalidate>
${field("name", t.name, `<input ${attrs("name")} autocomplete="name">`)}
${field("email", t.email, `<input ${attrs("email")} type="email" autocomplete="email">`)}
${field("message", t.message, `<textarea ${attrs("message")} rows="4"></textarea>`)}
<div class="field"><label class="check"><input type="checkbox" ${attrs("consent")}><span>${t.consent}</span></label><p class="error" id="consent-error"></p></div>
<button class="btn" type="submit">${t.send}</button>
<p id="status" role="status"></p>
</form></div>
<aside class="col-5"><div class="card"><h2>${t.infoTitle}</h2><ul>${t.info.map((i) => `<li>${i}</li>`).join("")}</ul></div></aside>
</div></section>`;
  },
  notFound(lang, root) {
    const t = content[lang].notFound;
    return `<section class="section"><div class="wrap band"><h1>${t.h1}</h1><p class="muted">${t.lead}</p>${button(root + path(lang, "home"), t.back)}</div></section>`;
  },
};

/* ---- Sayfa kabugu ---- */
function layout(lang, key) {
  const t = content[lang][key];
  // 404 her derinlikte acilabildigi icin tam yol kullanir
  const root = key === "notFound" ? new URL(SITE).pathname : lang === "en" ? "../" : "./";
  const url = SITE + path(lang, key);
  const schema = { "@context": "https://schema.org", "@type": "Organization", name: "Nabız", url: SITE, description: content[lang].home.description };
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t.title}</title>
<meta name="description" content="${t.description}">
${key === "notFound" ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="tr" href="${SITE + path("tr", key)}">
<link rel="alternate" hreflang="en" href="${SITE + path("en", key)}">`}
<meta property="og:type" content="website">
<meta property="og:title" content="${t.title}">
<meta property="og:description" content="${t.description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}assets/og.png">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><circle cx='8' cy='8' r='7' fill='%235fd3c6'/></svg>">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@600;700&family=Source+Sans+3:wght@400;700&display=swap">
<link rel="stylesheet" href="${root}assets/tokens.css">
<link rel="stylesheet" href="${root}assets/style.css">
<script>document.documentElement.classList.add("js")</script>
<script src="${root}assets/app.js" defer></script>
<script type="application/ld+json">${JSON.stringify(schema)}</script>
</head>
<body>
${header(lang, key, root)}
<main id="main">
${pages[key](lang, root)}
</main>
${footer(lang, root)}
</body>
</html>
`;
}

mkdirSync(new URL("en/", out), { recursive: true });
const urls = [];
for (const lang of ["tr", "en"]) {
  for (const key of Object.keys(files)) {
    writeFileSync(new URL((lang === "en" ? "en/" : "") + files[key], out), layout(lang, key));
    if (key !== "notFound") urls.push(SITE + path(lang, key));
  }
}
writeFileSync(new URL("sitemap.xml", out), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `<url><loc>${u}</loc></url>`).join("\n")}
</urlset>
`);
writeFileSync(new URL("robots.txt", out), `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
writeFileSync(new URL("llms.txt", out), `# Nabız\n\n> ${content.en.home.description} Course project with a fictional company.\n\n## Pages\n${urls.map((u) => `- ${u}`).join("\n")}\n`);
console.log("Tamam:", urls.length + 2, "sayfa");
