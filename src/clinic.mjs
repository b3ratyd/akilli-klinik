// Ana sayfanin klinik bolumleri: hastanin yolculugu (ust uste binen dosya kartlari) ile hijyen ve guven
import { FLOORS, ROOMS } from "../docs/assets/data.js";

const text = {
  tr: {
    title: "Hasta içeri girer, bina hazırdır.", lead: "Bir randevuyu baştan sona izleyin. Hasta yalnızca ilgiyi görür, gerisini klinik halleder.",
    does: "Bu sırada bina", light: "Işık", temp: "Sıcaklık", air: "Hava", open: "Odayı panelde aç",
    // [saat, adim, kat, oda, baslik, metin, binanin yaptiklari]
    steps: [
      ["09:00", "Karşılama", 0, 0, "Adıyla karşılanır.", "Randevu danışma ekranında hazırdır. Hasta sıra numarası beklemez.", ["Girişi algılar, ışığı açar", "Danışmaya “hastanız geldi” der"]],
      ["09:05", "Bekleme", 0, 2, "Beklerken de rahat eder.", "Gün ışığı, temiz hava ve sessiz bir oda. Kalabalık artınca hava kendini toparlar.", ["Karbondioksiti izler", "1.000 ppm geçilince havalandırır"]],
      ["09:15", "Ön değerlendirme", 1, 3, "Ölçümler doktordan önce hazır.", "Tansiyon, nabız ve gerekirse EKG alınır; sonuç doktorun ekranına düşer.", ["Hasta girince ışığı yakar", "Odayı 22 °C'ye getirir"]],
      ["09:30", "Muayene", 0, 1, "Kapı kapanır, oda onundur.", "Doktor ekrana değil hastaya bakar. Muayene bitene kadar oda kimseye verilmez.", ["Odayı dolu gösterir", "Görüntü ve ses kaydı yapmaz"]],
      ["09:50", "Aşı ve uğurlama", 1, 0, "Kontrol günü belli, uğurlama hazır.", "Aşı yapılır, kontrol randevusu verilir. Oda bir sonraki hasta için hemen hazırlanır.", ["Kullanılan aşıyı stoktan düşer", "Odayı temizlik listesine ekler"]],
    ],
    hTitle: "Temiz, güvenli ve kayıt altında.", hLead: "Hastanın sormadan güvenmek istediği her şey, sizin ekranınızda da açıkça yazar.",
    fridge: "Aşı dolabı", fridgeText: "Son 24 saat boyunca 2–8 °C aralığında kaldı. Aralık dışına çıkarsa size ve hemşireye bildirim gider.", chart: "Aşı dolabının son 24 saatteki sıcaklığı 3,8 ile 5,6 °C arasında; güvenli aralık 2 ile 8 °C.", opened: "Kapak açıldı", now: "Şimdi", ago: "24 saat önce",
    clean: "Son temizlik", cleanText: "Muayene bittiğinde oda listeye düşer, tamamlanınca saati yazılır.", done: "Hazır", going: "Temizleniyor",
    airTitle: "Hava kalitesi", airText: "Sınır 1.000 ppm. Aşılınca havalandırma kendiliğinden açılır.", fresh: "Temiz",
    privacy: "Muayene odasında kamera yok.", privacyText: "Doluluk, hareket sensöründen anlaşılır.", locks: ["Hasta dosyasını yalnızca doktoru görür", "Danışma yalnızca randevuyu görür", "Her açılış kayda geçer"],
    note: "Değerler temsilidir.",
  },
  en: {
    title: "The patient walks in and the building is ready.", lead: "Follow one appointment from start to finish. The patient sees only care; the clinic handles the rest.",
    does: "Meanwhile the building", light: "Light", temp: "Temperature", air: "Air", open: "Open room in dashboard",
    steps: [
      ["09:00", "Welcome", 0, 0, "Greeted by name.", "The appointment is already on the reception screen. No ticket, no queue number.", ["Senses the arrival, turns on the light", "Tells reception “your patient is here”"]],
      ["09:05", "Waiting", 0, 2, "Comfortable while waiting.", "Daylight, clean air and a quiet room. When it fills up, the air recovers by itself.", ["Watches carbon dioxide", "Ventilates above 1,000 ppm"]],
      ["09:15", "Triage", 1, 3, "Measurements ready before the doctor.", "Blood pressure, pulse and an ECG if needed; results land on the doctor's screen.", ["Lights the room on entry", "Brings it to 22 °C"]],
      ["09:30", "Examination", 0, 1, "The door closes, the room is theirs.", "The doctor looks at the patient, not the screen. Nobody else can book the room meanwhile.", ["Shows the room as busy", "Records no video or sound"]],
      ["09:50", "Vaccine and goodbye", 1, 0, "Next visit set, ready to leave.", "The vaccine is given and the follow-up is booked. The room is prepared for the next patient at once.", ["Takes the used vaccine off stock", "Adds the room to the cleaning list"]],
    ],
    hTitle: "Clean, safe and on record.", hLead: "Everything a patient wants to trust without asking is written plainly on your screen too.",
    fridge: "Vaccine fridge", fridgeText: "Stayed within 2–8 °C for the last 24 hours. If it leaves the range, you and the nurse are notified.", chart: "Vaccine fridge temperature over the last 24 hours, between 3.8 and 5.6 °C; the safe range is 2 to 8 °C.", opened: "Door opened", now: "Now", ago: "24 hours ago",
    clean: "Last cleaned", cleanText: "When an exam ends the room joins the list; the time is noted once it is done.", done: "Ready", going: "Being cleaned",
    airTitle: "Air quality", airText: "The limit is 1,000 ppm. Ventilation starts by itself once it is passed.", fresh: "Clean",
    privacy: "No cameras in the examination room.", privacyText: "Occupancy comes from a motion sensor.", locks: ["Only the doctor sees the patient file", "Reception sees the appointment only", "Every opening is logged"],
    note: "Values are illustrative.",
  },
};

export function journey(lang, links) {
  const t = text[lang], i = lang === "tr" ? 0 : 1;
  const cards = t.steps.map(([time, step, f, r, h, p, acts], n) => {
    const [, level, temp, , co2] = ROOMS[f][r];
    const facts = [[t.light, i ? level + "%" : "%" + level], [t.temp, temp.toLocaleString(lang, { minimumFractionDigits: 1 }) + " °C"], [t.air, Math.min(co2, 940).toLocaleString(lang) + " ppm"]];
    return `<li class="file" style="--n:${n}"><p class="file-tab"><time>${time}</time><strong>${step}</strong></p>
<div class="file-body"><img src="${links.root}assets/rooms/${f}-${r}.webp" alt="${FLOORS[f].rooms[r][i]}" width="960" height="640" loading="lazy" decoding="async">
<div class="file-text"><h3>${h}</h3><p class="muted">${p}</p>
<div class="does"><h4>${t.does}</h4><ul>${acts.map((a) => `<li>${a}</li>`).join("")}</ul></div>
<dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
<a href="${links.demo}?oda=${f}-${r}#${i ? "clinic" : "klinik"}">${t.open}<span class="sr">: ${FLOORS[f].rooms[r][i]}</span></a></div></div></li>`;
  });
  return `<section class="section clean sheet journey" aria-labelledby="journey"><div class="wrap"><div class="head"><h2 id="journey">${t.title}</h2><p class="muted">${t.lead}</p></div>
<ol class="files">${cards.join("\n")}</ol></div></section>`;
}

// Asi dolabinin son 24 saati (saat basi olcum, temsili)
const COLD = [4.2, 4.1, 4.3, 4.2, 4, 3.9, 3.8, 4, 4.1, 4.2, 4.1, 4.3, 5.1, 5.6, 4.9, 4.4, 4.2, 4.1, 4.3, 4.5, 4.3, 4.1, 4.2, 4.2];
const CLEANED = [["10:05", 0, 1, 1], ["10:20", 1, 0, 1], ["10:30", 0, 2, 1], ["10:40", 0, 3, 0]];

export function hygiene(lang) {
  const t = text[lang], i = lang === "tr" ? 0 : 1, one = { minimumFractionDigits: 1 };
  const x = (n) => +(n / (COLD.length - 1) * 600).toFixed(1), y = (v) => +(200 - (v - 1) * 25).toFixed(1); // 1–9 °C, 200 birim
  const curve = COLD.slice(1).reduce((d, v, n) => { const m = (x(n) + x(n + 1)) / 2; return d + ` C${m} ${y(COLD[n])} ${m} ${y(v)} ${x(n + 1)} ${y(v)}`; }, `M0 ${y(COLD[0])}`);
  return `<section class="section clean sheet hygiene" aria-labelledby="hygiene"><div class="wrap"><div class="head"><h2 id="hygiene">${t.hTitle}</h2><p class="muted">${t.hLead}</p></div>
<div class="grid grid--12">
<div class="col-7 tile care cold"><div><h3>${t.fridge}</h3><p class="readout">${COLD.at(-1).toLocaleString(lang, one)} <small>°C</small></p></div>
<div class="cold-chart" role="img" aria-label="${t.chart}"><svg viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true"><rect y="${y(8)}" width="600" height="${y(2) - y(8)}"/><path d="${curve}"/></svg>
<span style="top:${y(8) / 2}%">8 °C</span><span style="top:${y(2) / 2}%">2 °C</span><b style="left:${x(13) / 6}%;top:${y(COLD[13]) / 2}%">${t.opened}</b></div>
<p class="cold-ends"><span>${t.ago}</span><span>${t.now}</span></p><p class="muted">${t.fridgeText}</p></div>
<div class="col-5 tile care"><h3>${t.clean}</h3><ul class="cleaned">${CLEANED.map(([time, f, r, ok]) => `<li><time>${time}</time><strong>${FLOORS[f].rooms[r][i]}</strong><span class="${ok ? "yes" : ""}">${ok ? t.done : t.going}</span></li>`).join("")}</ul><p class="muted">${t.cleanText}</p></div>
<div class="col-5 tile care"><h3>${t.airTitle}</h3><p class="readout">640 <small>ppm, ${t.fresh.toLocaleLowerCase(lang)}</small></p><div class="air" aria-hidden="true"><i style="left:${640 / 14}%"></i></div><p class="muted">${t.airText}</p></div>
<div class="col-7 tile care private"><div><h3>${t.privacy}</h3><p>${t.privacyText}</p></div><ul>${t.locks.map((l) => `<li>${l}</li>`).join("")}</ul></div>
</div><p class="note">${t.note}</p></div></section>`;
}
