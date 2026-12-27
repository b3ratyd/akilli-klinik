// Akilli Sistemler sayfasi: bina uzerinde oynatilan olaylar ve sensor listesi (degerler temsilidir)
import { button, band } from "./ui.mjs";

// Isigi ayri acilip kapanan bolgeler (gorseldeki kirpma, %)
export const ROOMS = { "1-0": "27 10,50 10,50 30.6,25.5 30.6", "1-1": "50 10,72.5 10,74.5 30.6,50 30.6", "1-2": "25.5 30.6,50 30.6,50 56.4,23.4 56.4", "1-3": "50 30.6,74.5 30.6,76.6 56.4,50 56.4", "0-x": "28 56.4,72 56.4,72.5 61.4,27.5 61.4", "0-2": "27.5 61.4,50 61.4,50 96,22 96", "0-3": "50 61.4,72.5 61.4,78 96,50 96" };

// Olcum seridi: her sensorun olagan degeri, siniri ve olay aninda ciktigi deger
const SENSORS = [
  { base: 22, sway: .25, peak: 25.4, limit: 24, min: 20.5, max: 26.5, digits: 1, unit: "°C", every: 30 },
  { base: 640, sway: 28, peak: 1180, limit: 1000, min: 480, max: 1300, digits: 0, unit: "ppm", every: 30 },
  { base: 0, peak: 1, limit: .5, min: -.3, max: 1.3, every: 0 },
  { base: 4.4, sway: .2, peak: 8.6, limit: 8, min: 3, max: 9.4, digits: 1, unit: "°C", every: 10 },
  { base: 0, peak: 1, limit: .5, min: -.3, max: 1.3, every: 0 },
  { base: 24, peak: 4, limit: 6, min: 0, max: 27, digits: 0, step: true, below: true, every: 0 },
];

export const techText = {
  tr: {
    title: "Akıllı sistemler: sensörler ve otomasyon | Akıllı Klinik", description: "Akıllı Klinik nasıl ölçer, nasıl karar verir? Işık, sıcaklık, hava ve güvenlik sistemlerini oda oda gezin.",
    h1: "Bir şey olur, bina gereğini yapar.",
    lead: "Bir olay seçin. Sensörden telefonunuza kadar ne olduğunu binanın üzerinde izleyin.",
    stageAlt: "Akıllı Klinik'in iki katının içeriden görünümü; seçilen olaya göre oda ışıkları ve ölçümler değişir",
    pick: "Olay seçin",
    phone: "Akıllı Klinik, şimdi",
    chain: ["Sensör ölçer","Merkez karar verir","Cihaz çalışır","Siz haberdar olursunuz"],
    scenes: [
      {"name":"Hasta içeri girdi","hint":"Muayene Odası 2","room":"Muayene Odası 2","at":[61,67],"dark":["0-3"],"lights":[["0-3",1]],"before":"Boş, ışık kapalı","after":"Dolu, 22 °C","steps":["Hareket sensörü girişi görür","Randevuyla eşleştirir","Işık yanar, klima 22 °C'ye gelir","Panelde oda dolu görünür"],"ping":"Muayene Odası 2 doldu. 14:30 randevusu başladı."},
      {"name":"Bekleme alanı kalabalıklaştı","hint":"Hava kalitesi","room":"Bekleme Alanı","at":[38,67],"flow":[640,1180,690],"unit":"ppm","limit":1000,"steps":["CO₂ 1.180 ppm ölçülür","1.000 ppm sınırıyla karşılaştırır","Havalandırma %90'a çıkar","Hava düzelince haber gelir"],"ping":"Bekleme alanı havalandırıldı. Hava yeniden iyi."},
      {"name":"Aşı dolabı ısındı","hint":"Soğuk zincir","room":"Aşı dolabı","at":[37,21],"flow":[4.2,8.6,4.6],"unit":"°C","limit":8,"steps":["Dolap 8,6 °C ölçülür","2–8 °C aralığının dışında","Yedek soğutma devreye girer","Siz ve hemşire bildirim alırsınız"],"ping":"Aşı dolabı 8,6 °C'ye çıktı, yedek soğutma açıldı. Şu an 4,6 °C."},
      {"name":"Klinik kapanıyor","hint":"Tek dokunuş","room":"Tüm bina","at":[50,54],"lights":[["0-3",0],["0-2",0],["0-x",0],["1-3",0],["1-2",0],["1-1",0],["1-0",0]],"before":"Açık","after":"Kilitli, 18 °C","steps":["Son kişinin çıktığını görür","Kapanış düzenini seçer","Işıklar söner, giriş kilitlenir","Kapanış özeti telefonunuza gelir"],"ping":"Klinik kapandı. Işıklar sönük, giriş kilitli."},
    ],
    tableTitle: "Neyi, ne sıklıkta ölçüyoruz?", tableLead: "Her nokta bir ölçüm. Bir sensörü deneyin, sınır aşılınca binanın ne yaptığını izleyin.", tableNote: "Şerit gerçek zamandan 10 kat hızlı akar. Değerler ve görseller bu ders projesi için temsilidir.",
    past: "Sınır aşılınca", now: "Şu an", tryIt: "Dene", tryLabel: "sensörünü dene", stop: "Akışı durdur", go: "Akışı başlat", pieces: "adet", words: { 2: ["Boş", "Dolu"], 4: ["Kilitli", "Açık"] },
    rows: [["İklim", "Sıcaklık ve nem", "30 saniyede bir", "Klima hedefe döner"], ["Hava", "CO₂", "30 saniyede bir", "Fan açılır"], ["Hareket", "Doluluk", "Anlık", "Işık yanar"], ["Soğuk zincir", "Aşı dolabı ısısı", "10 saniyede bir", "Size ve hemşireye bildirim"], ["Kapı", "Mesai dışı giriş", "Anlık", "Uyarı gelir"], ["Stok", "Ürün adedi", "Her kullanımda", "Sipariş önerisi"]],
    safeTitle: "Kontrol sizde kalır",
    safe: [["İnternet kesilirse", "Kurallar binadaki merkezde çalışır. Işık, kilit ve havalandırma bağlantı olmadan da görevini yapar."], ["Kim neyi görür?", "Maaş ve finans yalnızca klinik sahibine açıktır. Temizlik görevlisi kendi listesini görür."], ["Kamera yok", "Doluluk hareket sensöründen anlaşılır; muayene odasında görüntü ya da ses kaydı yapılmaz."]],
    bandTitle: "Şimdi sıra sizde.", bandText: "Aynı bina panelde sizi bekliyor. Işığını kapatın, odasına girin, siparişini verin.", demo: "Paneli dene", talk: "Görüşme iste",
  },
  en: {
    title: "Smart systems: sensors and automation | Akıllı Klinik", description: "How does Akıllı Klinik measure and decide? Explore the light, heat, air and security systems room by room.",
    h1: "Something happens. The building responds.",
    lead: "Choose an event and follow it on the building, from the sensor to your phone.",
    stageAlt: "Inside view of both Akıllı Klinik floors; room lights and readings change with the chosen event",
    pick: "Choose an event",
    phone: "Akıllı Klinik, now",
    chain: ["Sensor measures","Hub decides","Device acts","You are informed"],
    scenes: [
      {"name":"A patient walks in","hint":"Examination Room 2","room":"Examination Room 2","at":[61,67],"dark":["0-3"],"lights":[["0-3",1]],"before":"Empty, light off","after":"In use, 22 °C","steps":["Motion sensor sees the entry","Matches it to the appointment","Light goes on, AC moves to 22 °C","The dashboard shows the room as busy"],"ping":"Examination Room 2 is in use. The 14:30 appointment has started."},
      {"name":"The waiting area fills up","hint":"Air quality","room":"Waiting Area","at":[38,67],"flow":[640,1180,690],"unit":"ppm","limit":1000,"steps":["CO₂ reads 1,180 ppm","Compares it with the 1,000 ppm limit","Ventilation rises to 90%","You hear back once the air is good"],"ping":"Waiting area ventilated. The air is good again."},
      {"name":"The vaccine fridge warms up","hint":"Cold chain","room":"Vaccine fridge","at":[37,21],"flow":[4.2,8.6,4.6],"unit":"°C","limit":8,"steps":["Fridge reads 8.6 °C","Outside the 2–8 °C range","Backup cooling starts","You and the nurse are notified"],"ping":"Vaccine fridge reached 8.6 °C and backup cooling started. Now 4.6 °C."},
      {"name":"The clinic closes","hint":"One tap","room":"Whole building","at":[50,54],"lights":[["0-3",0],["0-2",0],["0-x",0],["1-3",0],["1-2",0],["1-1",0],["1-0",0]],"before":"Open","after":"Locked, 18 °C","steps":["Sees the last person leave","Picks the closing routine","Lights go out, entrance locks","A closing summary reaches your phone"],"ping":"The clinic is closed. Lights off, entrance locked."},
    ],
    tableTitle: "What we measure and how often", tableLead: "Every dot is a reading. Try a sensor and watch what the building does once a limit is passed.", tableNote: "The strip runs 10 times faster than real time. Readings and images are illustrative, prepared for this course project.",
    past: "Past the limit", now: "Now", tryIt: "Try", tryLabel: "sensor: try it", stop: "Pause", go: "Resume", pieces: "items", words: { 2: ["Empty", "In use"], 4: ["Locked", "Open"] },
    rows: [["Climate", "Temperature, humidity", "Every 30 seconds", "AC returns to target"], ["Air", "CO₂", "Every 30 seconds", "Fan starts"], ["Motion", "Occupancy", "Instant", "Light goes on"], ["Cold chain", "Vaccine fridge", "Every 10 seconds", "You and the nurse are notified"], ["Door", "After-hours entry", "Instant", "You get an alert"], ["Stock", "Item count", "On every use", "Order suggestion"]],
    safeTitle: "You stay in control",
    safe: [["If the internet drops", "Rules run on the hub inside the building. Light, lock and ventilation keep working without a connection."], ["Who sees what?", "Salaries and finance are for the owner only. A cleaner sees their own list."], ["No cameras", "Occupancy comes from motion sensors; nothing is filmed or recorded in an examination room."]],
    bandTitle: "Your turn.", bandText: "The same building is waiting in the dashboard. Turn off its lights, step into a room, place an order.", demo: "Try the dashboard", talk: "Request a call",
  },
};

export function techPage(lang, root, links) {
  const t = techText[lang];
  const img = (name, extra = "") => `<img src="${root}assets/sistem/${name}.webp" alt="" width="1920" height="1080"${extra}>`;
  return `<section class="lab" data-scenes='${JSON.stringify(t.scenes).replace(/'/g, "&#39;")}'><div class="wrap">
<div class="lab-head"><h1>${t.h1}</h1><p>${t.lead}</p></div>
<div class="picks" role="group" aria-label="${t.pick}">${t.scenes.map((s, n) => `<button type="button" data-scene="${n}" aria-pressed="${n === 0}"><strong>${s.name}</strong><span>${s.hint}</span></button>`).join("")}</div>
<div class="lab-stage"><div class="lab-view" role="img" aria-label="${t.stageAlt}">${img("kapali", ' fetchpriority="high"')}
${Object.entries(ROOMS).map(([room, shape]) => `<div data-lit="${room}" style="clip-path:polygon(${shape.split(",").map((p) => p.split(" ").map((v) => v + "%").join(" ")).join(",")})">${img("acik")}</div>`).join("")}
<i class="wave"></i><p class="tag"><span></span><strong></strong></p></div>
<div class="ping" role="status"><span>${t.phone}</span><p></p></div></div>
<ol class="chain">${t.chain.map((c, n) => `<li><span class="muted">${c}</span><strong>${t.scenes[0].steps[n]}</strong></li>`).join("")}</ol></div></section>

<section class="section clean sheet" aria-labelledby="table"><div class="wrap"><div class="pulse-head"><div><h2 id="table">${t.tableTitle}</h2><p class="muted">${t.tableLead}</p></div><button class="btn btn--ghost" type="button" id="pulse-pause" data-stop="${t.stop}" data-go="${t.go}">${t.stop}</button></div>
<ul class="pulse">${t.rows.map(([name, what, often, action], n) => { const s = { ...SENSORS[n], name, action, words: t.words[n], unit: SENSORS[n].unit || t.pieces }; const first = s.words ? s.words[0] : s.base.toLocaleString(lang, { minimumFractionDigits: s.digits }) + " " + s.unit; return `<li data-pulse='${JSON.stringify(s)}'><div class="p-name"><h3>${name}</h3><span>${what}</span></div><canvas aria-hidden="true"></canvas><p class="p-now"><span class="sr">${t.now}: </span><strong>${first}</strong><span>${often}</span></p><p class="p-act"><span>${t.past}</span><strong>${action}</strong></p><button class="btn btn--ghost" type="button" aria-label="${name} ${t.tryLabel}">${t.tryIt}</button></li>`; }).join("")}</ul>
<p class="sr" id="pulse-say" role="status"></p><p class="muted note">${t.tableNote}</p></div></section>

<section class="section clean clean--join" aria-labelledby="safe"><div class="wrap grid grid--12"><h2 id="safe" class="col-5">${t.safeTitle}</h2><dl class="col-7 safe">${t.safe.map(([h, p]) => `<div><dt>${h}</dt><dd>${p}</dd></div>`).join("")}</dl></div></section>
${band(root, t.bandTitle, t.bandText, button(links.demo, t.demo) + button(links.contact, t.talk, true))}`;
}
