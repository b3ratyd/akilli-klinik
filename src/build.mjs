// Calistirma: node src/build.mjs  ->  docs/ klasorune TR ve EN sayfalarini yazar
import { mkdirSync, writeFileSync } from "node:fs";
import { content } from "./content.mjs";
import { button } from "./ui.mjs";
import { panel, sections } from "./panel.mjs";
import { home } from "./home.mjs";
import { techPage, techText } from "./tech.mjs";
import { writePortraits } from "./portraits.mjs";
import { clinicSvg } from "../docs/assets/clinic-draw.js";

writePortraits();
for (const lang of ["tr", "en"]) {
  content[lang].tech = techText[lang];
}

// Gorusme formu: FormSubmit takma kodu (e-posta adresi acik yazilmaz). Bos ise form yalnizca ornek calisir, hicbir sey iletilmez.
const FORM_TO = "af7bf7a427e7c0481430cca872396c68";
const SITE = "https://b3ratyd.github.io/akilli-klinik/";
const out = new URL("../docs/", import.meta.url);
const files = { home: "index.html", tech: "akilli-sistemler.html", demo: "demo.html", contact: "iletisim.html", notFound: "404.html" };
const path = (lang, key) => (lang === "en" ? "en/" : "") + (key === "home" ? "" : files[key]);

/* ---- Bilesenler ---- */
const menu = {
  tr: { label: "Yönetim paneli", items: sections("tr") },
  en: { label: "Dashboard", items: sections("en") },
};
const header = (lang, key, root) => {
  const t = content[lang];
  const other = lang === "tr" ? "en" : "tr";
  const link = (k) => `<li><a href="${root}${path(lang, k)}"${k === key ? ' aria-current="page"' : ""}>${t.nav[k]}</a></li>`;
  const m = menu[lang];
  const links = m.items.map(([name, id]) => `<li><a href="${root}${path(lang, "demo")}#${id}" data-section="${id}">${name}</a></li>`).join("");
  return `<a class="skip" href="#main">${t.skip}</a>
<header class="header"><div class="wrap">
<a class="logo" href="${root}${path(lang, "home")}"><svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><path class="frame" d="M5 28V8l11-5 11 5v20z"/><path class="pane" d="M10 11h5v6h-5zM17 19h5v6h-5z"/><path class="pane on" d="M17 11h5v6h-5z"/><path class="pane" d="M10 19h5v6h-5z"/></svg>Klinpilot</a>
<button class="burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="${t.menu}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
<nav class="nav" id="nav" aria-label="${t.menu}"><ul class="main">
${link("home")}${link("tech")}${link("demo")}${link("contact")}
<li class="lang"><a href="${root}${path(other, key === "notFound" ? "home" : key)}" hreflang="${other}" lang="${other}">${t.switchLang}</a></li>
</ul>
<div class="sub"><p id="sub-title">${m.label}</p><ul aria-labelledby="sub-title">${links}</ul></div></nav>
</div></header>`;
};

const footer = (lang, root) => {
  const t = content[lang];
  return `<footer class="footer"><div class="wrap">
<ul>${["home", "tech", "demo", "contact"].map((k) => `<li><a href="${root}${path(lang, k)}">${t.nav[k]}</a></li>`).join("")}</ul>
<p>${t.footer}</p>
</div></footer>`;
};

// GitHub Pages her hatali adreste kokteki 404'u acar; bu yuzden Ingilizce not da icerir
const englishNote = (root) => {
  const t = content.en.notFound;
  return `<div lang="en"><p class="muted">${t.lead}</p>${button(root + path("en", "home"), t.back, true)}</div>`;
};

/* ---- Sayfalar ---- */
const pages = {
  home(lang, root) {
    return home(lang, content[lang], { root, demo: root + path(lang, "demo"), contact: root + path(lang, "contact") });
  },
  tech(lang, root) {
    return techPage(lang, root, { demo: root + path(lang, "demo"), contact: root + path(lang, "contact") });
  },
  demo(lang, root) {
    const t = content[lang].demo;
    return panel(lang, root, t);
  },
  contact(lang, root) {
    const t = content[lang].contact;
    const field = (id, label, control) =>
      `<div class="field"><label for="${id}">${label}</label>${control}<p class="error" id="${id}-error"></p></div>`;
    const attrs = (id) => `id="${id}" name="${id}" required data-error="${t.errors[id]}" aria-describedby="${id}-error"`;
    const pills = (name, legend, list) => `<fieldset class="pills"><legend>${legend}</legend><div>${list.map((v, n) => `<label><input type="radio" name="${name}" value="${v}"${n ? "" : " checked"}><span>${v}</span></label>`).join("")}</div></fieldset>`;
    // Sayilan alanlar: ziyaretcinin dolduracaklari (konu, oda ve saat secili gelir)
    const words = { to: FORM_TO,  fields: ["name", "email", "message", "consent"], draw: t.draw, send: t.send, sending: t.sending, missing: t.missing, failed: t.failed, success: FORM_TO ? t.delivered : t.success, subject: t.subject, inactive: t.inactive, slow: t.slow };
    const label = t.draw.label.replace("{n}", 8).replace("{sign}", t.draw.sign);
    const to = { demo: root + path(lang, "demo"), tech: root + path(lang, "tech"), code: "https://github.com/b3ratyd/akilli-klinik" };
    return `<section class="contact" data-time="0">${[0, 1, 2].map((n) => `<div class="cd-sky cd-sky-${n}" aria-hidden="true"></div>`).join("")}<div class="wrap">
<div class="contact-side"><h1>${t.h1}</h1><p class="muted">${t.lead}</p>
<div class="clinic"><div class="cd-stage">${clinicSvg({ rooms: 8, sign: t.draw.sign, label, dir: root + "assets/bina/" })}</div>
<p class="cd-note" aria-hidden="true">${t.draw.start}</p></div></div>
<form class="form" data-contact='${JSON.stringify(words).replace(/'/g, "&#39;")}'${FORM_TO ? ` action="https://formsubmit.co/${FORM_TO}" method="post"` : ""} aria-labelledby="form-title"><div class="form-head"><h2 id="form-title">${t.formTitle}</h2><p><strong id="done">0/4</strong> ${t.ready}</p><div class="lamps" aria-hidden="true">${"<i></i>".repeat(4)}</div><p class="muted">${t.required}</p></div>
${pills("topic", t.topic, t.topics)}
<div class="counter"><label for="rooms-count">${t.count}</label><output id="rooms-out" for="rooms-count">8</output><input id="rooms-count" name="rooms" type="range" min="1" max="24" value="8"><div class="windows" aria-hidden="true">${"<i></i>".repeat(24)}</div></div>
<div class="pair">${field("name", t.name, `<input ${attrs("name")} autocomplete="name">`)}
${field("email", t.email, `<input ${attrs("email")} type="email" autocomplete="email">`)}</div>
${pills("time", t.when, t.times)}
${field("message", t.message, `<textarea ${attrs("message")} rows="4" placeholder="${t.hint}"></textarea>`)}
<div class="field"><label class="check"><input type="checkbox" ${attrs("consent")}><span>${t.consent}</span></label><p class="error" id="consent-error"></p></div>
<input type="text" name="_honey" aria-label="${t.honey}" hidden tabindex="-1" autocomplete="off">${FORM_TO ? `<p class="muted">${t.service}</p>` : ""}<button class="btn" type="submit">${t.send}</button><p id="status" role="status"></p></form>
</div></section>
<section class="section more clean sheet" aria-labelledby="more"><div class="wrap"><img src="${root}assets/giris.webp" alt="${t.photoAlt}" width="1400" height="1120" loading="lazy"><div><h2 id="more">${t.moreTitle}</h2><ul>${t.more.map(([k, h, p]) => `<li><a href="${to[k]}"><strong>${h}</strong><span>${p}</span></a></li>`).join("")}</ul></div></div></section>`;
  },
  notFound(lang, root) {
    const t = content[lang].notFound;
    return `<section class="lost"><img src="${root}assets/rooms/0-0.webp" alt="" width="1440" height="960"><div class="wrap"><h1>${t.h1}</h1><p>${t.lead}</p><div class="actions"><button class="btn" type="button" data-lamp aria-pressed="false" data-on="${t.lampOn}" data-off="${t.lampOff}">${t.lampOn}</button>${button(root + path(lang, "home"), t.back, true)}</div>${lang === "tr" ? englishNote(root) : ""}</div></section>`;
  },
};

/* ---- Sayfa kabugu ---- */
const sheets = { demo: ["panel.css", "plan.css"], contact: ["contact.css"], tech: ["tech.css"], home: ["home.css", "plan.css"] }; // yalnizca o sayfada gereken stiller
function layout(lang, key) {
  const t = content[lang][key];
  // 404 her derinlikte acilabildigi icin tam yol kullanir
  const root = key === "notFound" ? new URL(SITE).pathname : lang === "en" ? "../" : "./";
  const url = SITE + path(lang, key);
  const schema = { "@context": "https://schema.org", "@graph": [
    { "@type": "Organization", name: "Klinpilot", url: SITE, description: content[lang].home.description },
    { "@type": "WebPage", name: t.title, url, inLanguage: lang, description: t.description },
  ] };
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t.title}</title>
<meta name="description" content="${t.description}">
${key === "notFound" ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="tr" href="${SITE + path("tr", key)}">
<link rel="alternate" hreflang="en" href="${SITE + path("en", key)}">
<link rel="alternate" hreflang="x-default" href="${SITE + path("tr", key)}">`}
<meta property="og:type" content="website">
<meta property="og:title" content="${t.title}">
<meta property="og:description" content="${t.description}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="Klinpilot">
<meta property="og:locale" content="${lang === "tr" ? "tr_TR" : "en_US"}">
<meta property="og:image" content="${SITE}assets/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><path d='M3 30V8l13-6 13 6v22z' fill='%23241c2c'/><path d='M17 11h6v7h-6z' fill='%23ffc27a'/><path d='M9 11h6v7H9zM9 20h6v6H9zM17 20h6v6h-6z' fill='%236d6076'/></svg>">
<meta name="theme-color" content="#17121c">
<link rel="preload" href="${root}assets/fonts/mona-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/tokens.css">
<link rel="stylesheet" href="${root}assets/style.css">
${(sheets[key] ?? []).map((name) => `<link rel="stylesheet" href="${root}assets/${name}">\n`).join("")}<script>document.documentElement.classList.add("js", ...(matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData ? [] : ["scrub"]))</script>
<script type="module" src="${root}assets/app.js"></script>
<script type="application/ld+json">${JSON.stringify(schema)}</script>
</head>
<body class="page-${key}">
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
const about = { tr: { home: "ana sayfa: hastanın yolculuğu, kat planı ve asistan, Klinikte bir gün, güvenlik katmanları", tech: "sekiz odada sensörler ve otomatik tepkiler", demo: "örnek yönetim paneli: odalar, doktorlar, personel, hastalar, muayeneler, stok, finans, otomasyon", contact: "görüşme talebi formu" }, en: { home: "home: patient journey, floor plan and assistant, a day in the clinic, safety layers", tech: "sensors and automatic responses in eight rooms", demo: "sample dashboard: rooms, doctors, staff, patients, exams, stock, finance, automation", contact: "meeting request form" } };
const topics = [...Object.values(about.tr), ...Object.values(about.en)];
writeFileSync(new URL("llms.txt", out), `# Klinpilot\n\n> ${content.en.home.description} Course project with a fictional company; names, prices and health data are illustrative.\n\nLanguages: Turkish (root) and English (/en/).\n\n## Pages\n${urls.map((u, n) => `- [${u}](${u}): ${topics[n]}`).join("\n")}\n`);
console.log("Tamam:", urls.length + 2, "sayfa");
