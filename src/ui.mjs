// Ortak bilesenler: buton, kart ve cagri bandi bir kez burada tanimlanir
export const button = (href, label, ghost = false) => `<a class="btn${ghost ? " btn--ghost" : ""}" href="${href}">${label}</a>`;
export const card = ([title, text]) => `<li class="card lift"><h3>${title}</h3><p class="muted">${text}</p></li>`;
export const band = (title, text, action, id = "band") =>
  `<section class="section reveal" aria-labelledby="${id}"><div class="wrap"><div class="card band"><h2 id="${id}">${title}</h2><p class="muted">${text}</p>${action}</div></div></section>`;
