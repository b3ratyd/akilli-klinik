// Ortak bilesenler: buton, ikon ve cagri bandi bir kez burada tanimlanir
// Gorseli betikle secilen resimlerin bos baslangici: 1x1 saydam, istek yapmaz
export const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
export const button = (href, label, ghost = false) => `<a class="btn${ghost ? " btn--ghost" : ""}" href="${href}">${label}</a>`;

const paths = {
  overview: "M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z",
  clinic: "M4 21V5l8-2 8 2v16M2 21h20M9 21v-5h6v5M8 9h2M14 9h2M8 12.5h2M14 12.5h2",
  doctors: "M6 3v5a4 4 0 0 0 8 0V3M10 12v3a5 5 0 0 0 10 0v-2M20 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4M5 3h2M13 3h2",
  staff: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21c0-4 3-6.500 7-6.500s7 2.500 7 6.500M16 3.500a4 4 0 0 1 0 7M18.500 15c2.200.8 3.500 2.800 3.500 6",
  patients: "M12 12a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7",
  exams: "M4 6h16v15H4zM4 10.500h16M8 3v4M16 3v4M9 15.500l2 2 4-4",
  supplies: "M2 6h12v11H2zM14 10h4l4 4v3h-8M6.500 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17.500 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4",
  finance: "M4 20h16M6 17v-5M11 17V6M16 17V9M4 4v16",
  systems: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.800 2.800M16.200 16.200 19 19M19 5l-2.800 2.800M7.800 16.200 5 19",
  light: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900V16h7v-2.100A6 6 0 0 0 12 3",
  purifier: "M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2 2 0 1 1-2 2",
  music: "M9 18V6l10-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0M19 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  lock: "M6 11h12v10H6zM8.500 11V7.500a3.500 3.500 0 0 1 7 0V11",
};
export const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;

export const band = (root, title, text, action, id = "band") =>
  `<section class="cta" aria-labelledby="${id}"><img src="${root}assets/aksam.webp" srcset="${root}assets/aksam-s.webp 960w, ${root}assets/aksam.webp 1920w" sizes="(min-width: 768px) 100vw, 320px" alt="${root === "../" ? "Klinpilot building with its evening lights on" : "Akşam ışıkları yanan Klinpilot binası"}" width="1920" height="1080" loading="lazy"><div class="wrap"><h2 id="${id}">${title}</h2><p>${text}</p><div class="actions">${action}</div></div></section>`;
