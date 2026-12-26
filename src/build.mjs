// Calistirma: node src/build.mjs  ->  docs/ klasorune TR ve EN sayfalarini yazar
import { mkdirSync, writeFileSync } from "node:fs";
import { content } from "./content.mjs";
import { button } from "./ui.mjs";
import { panel } from "./panel.mjs";
import { home } from "./home.mjs";
import { doctorsPage, doctorsText } from "./doctors.mjs";
import { writePortraits } from "./portraits.mjs";

writePortraits();
for (const lang of ["tr", "en"]) {
  content[lang].doctors = doctorsText[lang];
  content[lang].nav.doctors = lang === "tr" ? "Doktorlar" : "Doctors";
}

const SITE = "https://b3ratyd.github.io/akilli-klinik/";
const out = new URL("../docs/", import.meta.url);
const files = { home: "index.html", doctors: "doktorlar.html", demo: "demo.html", contact: "iletisim.html", notFound: "404.html" };
const path = (lang, key) => (lang === "en" ? "en/" : "") + (key === "home" ? "" : files[key]);

/* ---- Bilesenler ---- */
const menu = {
  tr: { label: "Yönetim Paneli", items: [["Klinik", "3D odalar: ışık, sıcaklık, hava", "klinik"], ["Doktorlar", "Kim müsait, kim muayenede", "doktorlar"], ["Hastalar", "Hızlı arama ve hasta dosyası", "hastalar"], ["Muayeneler", "Günün akışını yönetin", "muayeneler"], ["Finans", "Maaş ve gelir özeti", "finans"], ["Akıllı Sistemler", "Sıra, aşı dolabı, stok, bakım", "sistemler"]] },
  en: { label: "Dashboard", items: [["Clinic", "3D rooms: light, temperature, air", "clinic"], ["Doctors", "Who is free, who is busy", "doctors"], ["Patients", "Quick search and patient files", "patients"], ["Examinations", "Run the day's flow", "exams"], ["Finance", "Salary and income summary", "finance"], ["Smart Systems", "Queue, vaccine fridge, stock, service", "systems"]] },
};
const header = (lang, key, root) => {
  const t = content[lang];
  const other = lang === "tr" ? "en" : "tr";
  const link = (k) => `<li><a href="${root}${path(lang, k)}"${k === key ? ' aria-current="page"' : ""}>${t.nav[k]}</a></li>`;
  const m = menu[lang];
  const drop = `<li class="drop"><button type="button" aria-expanded="false" aria-controls="panel-menu"${key === "demo" ? ' class="current"' : ""}>${m.label}</button>
<ul id="panel-menu">${m.items.map(([name, text, id]) => `<li><a href="${root}${path(lang, "demo")}#${id}"><strong>${name}</strong><span>${text}</span></a></li>`).join("")}</ul></li>`;
  return `<a class="skip" href="#main">${t.skip}</a>
<header class="header"><div class="wrap">
<a class="logo" href="${root}${path(lang, "home")}">Akıllı Klinik</a>
<button class="burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="${t.menu}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
<nav class="nav" id="nav" aria-label="${t.menu}"><ul>
${link("home")}${drop}${link("doctors")}${link("contact")}
<li><a href="${root}${path(other, key === "notFound" ? "home" : key)}" hreflang="${other}" lang="${other}">${t.switchLang}</a></li>
</ul></nav>
</div></header>`;
};

const footer = (lang, root) => {
  const t = content[lang];
  return `<footer class="footer"><div class="wrap">
<p>${["home", "doctors", "demo", "contact"].map((k) => `<a href="${root}${path(lang, k)}">${t.nav[k]}</a>`).join("")}</p>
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
  doctors(lang, root) {
    return doctorsPage(lang, root, { demo: root + path(lang, "demo"), contact: root + path(lang, "contact") });
  },
  demo(lang, root) {
    const t = content[lang].demo;
    return `<section class="section"><div class="wrap"><h1>${t.h1}</h1><p class="muted">${t.lead}</p></div>
${panel(lang, root)}</section>`;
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
    return `<section class="section"><div class="wrap band"><h1>${t.h1}</h1><p class="muted">${t.lead}</p>${button(root + path(lang, "home"), t.back)}${lang === "tr" ? englishNote(root) : ""}</div></section>`;
  },
};

/* ---- Sayfa kabugu ---- */
function layout(lang, key) {
  const t = content[lang][key];
  // 404 her derinlikte acilabildigi icin tam yol kullanir
  const root = key === "notFound" ? new URL(SITE).pathname : lang === "en" ? "../" : "./";
  const url = SITE + path(lang, key);
  const schema = { "@context": "https://schema.org", "@type": "Organization", name: "Akıllı Klinik", url: SITE, description: content[lang].home.description };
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
<meta property="og:image" content="${SITE}assets/og.jpg">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><circle cx='8' cy='8' r='7' fill='%230b63bd'/></svg>">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@600;700&family=Source+Sans+3:wght@400;700&display=swap">
<link rel="stylesheet" href="${root}assets/tokens.css">
<link rel="stylesheet" href="${root}assets/style.css">
<script>document.documentElement.classList.add("js")</script>
<script type="module" src="${root}assets/app.js"></script>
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
writeFileSync(new URL("llms.txt", out), `# Akıllı Klinik\n\n> ${content.en.home.description} Course project with a fictional company.\n\n## Pages\n${urls.map((u) => `- ${u}`).join("\n")}\n`);
console.log("Tamam:", urls.length + 2, "sayfa");
