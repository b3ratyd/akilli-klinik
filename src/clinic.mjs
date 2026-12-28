// Ana sayfanin klinik bolumu: hastanin yolculugu (ust uste binen dosya kartlari)
import { FLOORS, ROOMS } from "../docs/assets/data.js";

const text = {
  tr: {
    title: "Hasta içeri girer, bina hazırdır.", lead: "Bir randevuyu baştan sona izleyin. Hasta yalnızca ilgiyi görür, gerisini klinik halleder.",
    does: "Bu sırada bina", light: "Işık", temp: "Sıcaklık", air: "Hava", open: "Odayı panelde aç",
    // [saat, adim, kat, oda, baslik, metin, binanin yaptiklari]
    steps: [
      ["09:00", "Karşılama", 0, 0, "Adıyla karşılanır.", "Hasta girişte telefonundaki kodu okutur, randevusu danışma ekranına düşer.", ["Girişi algılar, ışığı açar", "Danışmaya “hastanız geldi” der"]],
      ["09:05", "Bekleme", 0, 2, "Beklerken de rahat eder.", "Gün ışığı, temiz hava ve sessiz bir oda. Kalabalık artınca hava kendini toparlar.", ["Karbondioksiti izler", "1.000 ppm geçilince havalandırır"]],
      ["09:15", "Ön değerlendirme", 1, 3, "Ölçümler doktordan önce hazır.", "Tansiyon, nabız ve gerekirse EKG alınır; sonuç doktorun ekranına düşer.", ["Hasta girince ışığı yakar", "Odayı 22 °C'ye getirir"]],
      ["09:30", "Muayene", 0, 1, "Kapı kapanır, oda onundur.", "Doktor ekrana değil hastaya bakar. Muayene bitene kadar oda kimseye verilmez.", ["Odayı dolu gösterir", "Görüntü ve ses kaydı yapmaz"]],
      ["09:50", "Aşı ve uğurlama", 1, 0, "Kontrol günü belli, uğurlama hazır.", "Aşı yapılır, kontrol randevusu verilir. Oda bir sonraki hasta için hemen hazırlanır.", ["Kullanılan aşıyı stoktan düşer", "Odayı temizlik listesine ekler"]],
    ],
  },
  en: {
    title: "The patient walks in and the building is ready.", lead: "Follow one appointment from start to finish. The patient sees only care; the clinic handles the rest.",
    does: "Meanwhile the building", light: "Light", temp: "Temperature", air: "Air", open: "Open room in dashboard",
    steps: [
      ["09:00", "Welcome", 0, 0, "Greeted by name.", "The patient scans a code at the door and the appointment appears on the reception screen.", ["Senses the arrival, turns on the light", "Tells reception “your patient is here”"]],
      ["09:05", "Waiting", 0, 2, "Comfortable while waiting.", "Daylight, clean air and a quiet room. When it fills up, the air recovers by itself.", ["Watches carbon dioxide", "Ventilates above 1,000 ppm"]],
      ["09:15", "Triage", 1, 3, "Measurements ready before the doctor.", "Blood pressure, pulse and an ECG if needed; results land on the doctor's screen.", ["Lights the room on entry", "Brings it to 22 °C"]],
      ["09:30", "Examination", 0, 1, "The door closes, the room is theirs.", "The doctor looks at the patient, not the screen. Nobody else can book the room meanwhile.", ["Shows the room as busy", "Records no video or sound"]],
      ["09:50", "Vaccine and goodbye", 1, 0, "Next visit set, ready to leave.", "The vaccine is given and the follow-up is booked. The room is prepared for the next patient at once.", ["Takes the used vaccine off stock", "Adds the room to the cleaning list"]],
    ],
  },
};

export function journey(lang, links) {
  const t = text[lang], i = lang === "tr" ? 0 : 1;
  const cards = t.steps.map(([time, step, f, r, h, p, acts], n) => {
    const [, level, temp, , co2] = ROOMS[f][r];
    const facts = [[t.light, i ? level + "%" : "%" + level], [t.temp, temp.toLocaleString(lang, { minimumFractionDigits: 1 }) + " °C"], [t.air, Math.min(co2, 940).toLocaleString(lang) + " ppm"]];
    return `<li class="file" style="--n:${n}"><p class="file-tab"><time>${time}</time><strong>${step}</strong></p>
<article class="file-body"><img src="${links.root}assets/rooms/${f}-${r}.webp" srcset="${links.root}assets/rooms/${f}-${r}-s.webp 800w, ${links.root}assets/rooms/${f}-${r}.webp 1440w" sizes="(min-width: 1024px) 700px, 260px" alt="${FLOORS[f].rooms[r][i]}" width="1440" height="960" loading="lazy" decoding="async">
<div class="file-text"><h3>${h}</h3><p class="muted">${p}</p>
<div class="does"><h4>${t.does}</h4><ul>${acts.map((a) => `<li>${a}</li>`).join("")}</ul></div>
<dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
<a href="${links.demo}?oda=${f}-${r}#${i ? "clinic" : "klinik"}">${t.open}<span class="sr">: ${FLOORS[f].rooms[r][i]}</span></a></div></article></li>`;
  });
  return `<section class="section clean sheet journey" aria-labelledby="journey"><div class="wrap"><div class="head"><h2 id="journey">${t.title}</h2><p class="muted">${t.lead}</p></div>
<ol class="files">${cards.join("\n")}</ol></div></section>`;
}
