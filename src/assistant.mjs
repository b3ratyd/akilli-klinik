// Akilli asistan: oneri listesi ve yazili komut (isleyisi docs/assets/assistant.js'de)
const text = {
  tr: { title: "Akıllı asistan", lead: "Kliniği izler, neyin düzelmesi gerektiğini söyler. Öneriyi tek dokunuşla uygulayın ya da ne istediğinizi yazın.", label: "Asistana yazın", send: "Uygula", tries: ["Işıkları kapat", "Bekleme alanını temizle", "Eksikleri sipariş et", "Sıcaklığı 21 yap"] },
  en: { title: "Smart assistant", lead: "It watches the clinic and tells you what needs attention. Apply a tip with one tap or type what you want.", label: "Tell the assistant", send: "Apply", tries: ["Turn off the lights", "Clean the waiting area", "Order low items", "Set temperature to 21"] },
};

export function assistant(lang) {
  const t = text[lang];
  return `<div class="card assistant" data-assistant>
<div><h2 class="h3">${t.title}</h2><p class="muted">${t.lead}</p>
<form class="command" novalidate><label for="command">${t.label}</label><div><input id="command" autocomplete="off"><button class="btn" type="submit">${t.send}</button></div></form>
<div class="tries">${t.tries.map((c) => `<button type="button" data-try>${c}</button>`).join("")}</div>
<p class="reply" role="status"></p></div>
<ul class="tips" aria-live="polite"></ul></div>`;
}
