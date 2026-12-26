// Ortak bilesenler: buton ve cagri bandi bir kez burada tanimlanir
export const button = (href, label, ghost = false) => `<a class="btn${ghost ? " btn--ghost" : ""}" href="${href}">${label}</a>`;
export const band = (title, text, action, id = "band") =>
  `<section class="section" aria-labelledby="${id}"><div class="wrap"><div class="card band"><h2 id="${id}">${title}</h2><p class="muted">${text}</p>${action}</div></div></section>`;
