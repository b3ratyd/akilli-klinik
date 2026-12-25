// Doktorlar sayfasi. Maas gibi yonetim bilgileri burada degil, yalnizca demo panelindedir.
import { DOCTORS, FLOORS } from "../docs/assets/data.js";
import { portrait } from "./portraits.mjs";

export const doctorsText = {
  tr: {
    title: "Doktorlar | Nabız", description: "Örnek Nabız kliniğinin uzman kadrosu: çalışma saatleri, deneyim ve oda bilgileri.",
    h1: "Uzman kadromuz", lead: "Örnek klinikte hastaların gördüğü doktor sayfası. Kişiler temsilidir, portreler illüstrasyondur.",
    exp: "Deneyim", years: "yıl", hours: "Çalışma saatleri", room: "Oda", book: "Randevu iste", portraitOf: "portresi",
    bandTitle: "Ekibinizin durumunu canlı görün", bandText: "Kim müsait, kim muayenede: yönetim panelinde anlık olarak izleyin.", bandBtn: "Panelde aç", bandHash: "doktorlar",
    bios: ["Koruyucu sağlık ve kronik hastalık takibiyle ilgileniyor.", "Her yaştan hasta için ilk başvuru ve yönlendirme yapıyor.", "Cilt kontrolü ve cilt sağlığı danışmanlığı veriyor.", "Kişiye özel beslenme planı ve takip hazırlıyor."],
  },
  en: {
    title: "Doctors | Nabız", description: "The specialists of the sample Nabız clinic: hours, experience and rooms.",
    h1: "Our specialists", lead: "The doctors page patients would see in the sample clinic. People are fictional and portraits are illustrations.",
    exp: "Experience", years: "years", hours: "Working hours", room: "Room", book: "Request an appointment", portraitOf: "portrait",
    bandTitle: "See your team live", bandText: "Who is free and who is busy: follow it in the management panel.", bandBtn: "Open in panel", bandHash: "doctors",
    bios: ["Focuses on preventive care and chronic condition follow-up.", "First contact and referrals for patients of all ages.", "Skin checks and skin health advice.", "Builds personal nutrition plans and follows progress."],
  },
};

export function doctorsPage(lang, root, links) {
  const t = doctorsText[lang];
  const i = lang === "tr" ? 0 : 1;
  return `<section class="section hero-bg"><div class="wrap"><h1>${t.h1}</h1><p class="muted">${t.lead}</p></div></section>
<section class="section" aria-label="${t.h1}"><div class="wrap"><ul class="grid team">${DOCTORS.map(([name, spec, f, r, , shift, years], n) => `<li class="card lift doctor">
${portrait(root, "d", n, `${name} ${t.portraitOf}`)}
<div><h2 class="h3">${name}</h2><p class="role">${spec[i]}</p><p class="muted">${t.bios[n]}</p>
<dl><div><dt>${t.exp}</dt><dd>${years} ${t.years}</dd></div><div><dt>${t.hours}</dt><dd>${shift}</dd></div><div><dt>${t.room}</dt><dd>${FLOORS[f].short[i]} · ${FLOORS[f].rooms[r][i]}</dd></div></dl>
<a class="btn btn--ghost" href="${links.contact}">${t.book}<span class="sr">: ${name}</span></a></div></li>`).join("")}</ul></div></section>
<section class="section reveal"><div class="wrap"><div class="card band"><h2>${t.bandTitle}</h2><p class="muted">${t.bandText}</p><a class="btn" href="${links.demo}#${t.bandHash}">${t.bandBtn}</a></div></div></section>`;
}
