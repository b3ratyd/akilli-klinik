// Akilli Sistemler sayfasi: bina uzerinde oynatilan olaylar ve sensor listesi (degerler temsilidir)
import { button, band } from "./ui.mjs";
import { ZONES } from "./command.mjs";
import { FLOORS, ROOMS } from "../docs/assets/data.js";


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
    lead: "Bir olay ve bir oda seçin. Sekiz oda da ölçülür; sensörden telefonunuza kadar ne olduğunu izleyin.",
    stageAlt: "Akıllı Klinik'in iki katının içeriden görünümü; seçilen olaya göre oda ışıkları ve ölçümler değişir",
    pick: "Olay seçin",
    phone: "Akıllı Klinik, şimdi",
    chain: ["Sensör ölçer","Merkez karar verir","Cihaz çalışır","Siz haberdar olursunuz"],
    scenes: [
      {name:"Hasta içeri girdi",hint:"Doluluk",metric:"use",home:"0-3",steps:["Hareket sensörü girişi görür","Randevuyla eşleştirir","Işık yanar, klima 22 °C'ye gelir","Panelde oda dolu görünür"],ping:"{room} doldu. Işık ve klima hazır."},
      {name:"Oda kalabalıklaştı",hint:"Hava",metric:"air",home:"0-2",peak:1180,limit:1000,steps:["CO₂ 1.180 ppm ölçülür","1.000 ppm sınırıyla karşılaştırır","Havalandırma %90'a çıkar","Hava düzelince haber gelir"],ping:"{room} havalandırıldı. Hava yeniden iyi."},
      {name:"Sıcaklık yükseldi",hint:"İklim ve soğuk zincir",metric:"temp",home:"1-0",peak:25.4,limit:24,steps:["Oda 25,4 °C ölçülür","24 °C sınırıyla karşılaştırır","Klima soğutmaya geçer","Hedefe dönünce haber gelir"],ping:"{room} serinletildi. Sıcaklık yeniden hedefte.",
        cold:{label:"Aşı dolabı",base:4.2,peak:8.6,back:4.6,limit:8,steps:["Dolap 8,6 °C ölçülür","2–8 °C aralığının dışında","Yedek soğutma devreye girer","Siz ve hemşire bildirim alırsınız"],ping:"Aşı dolabı 8,6 °C'ye çıktı, yedek soğutma açıldı. Şu an 4,6 °C."}},
      {name:"Klinik kapanıyor",hint:"Tüm bina",metric:"light",steps:["Son kişinin çıktığını görür","Kapanış düzenini seçer","Işıklar söner, giriş kilitlenir","Kapanış özeti telefonunuza gelir"],ping:"Klinik kapandı. Işıklar sönük, giriş kilitli."},
    ],
    use: ["Boş", "Dolu"], lightOff: "Kapalı", tapRoom: "Bir odaya dokunun, olay orada başlasın.", tryHere: "olayı burada başlat",
    tableTitle: "Neyi, ne sıklıkta ölçüyoruz?", tableLead: "Her nokta bir ölçüm. Bir sensörü deneyin, sınır aşılınca binanın ne yaptığını izleyin.", tableNote: "Şerit gerçek zamandan 10 kat hızlı akar. Değerler ve görseller bu ders projesi için temsilidir.",
    past: "Sınır aşılınca", now: "Şu an", tryIt: "Dene", tryLabel: "sensörünü dene", stop: "Akışı durdur", go: "Akışı başlat", pieces: "adet", words: { 2: ["Boş", "Dolu"], 4: ["Kilitli", "Açık"] },
    rows: [["İklim", "Sıcaklık ve nem", "30 saniyede bir", "Klima hedefe döner"], ["Hava", "CO₂", "30 saniyede bir", "Fan açılır"], ["Hareket", "Doluluk", "Anlık", "Işık yanar"], ["Soğuk zincir", "Aşı dolabı ısısı", "10 saniyede bir", "Size ve hemşireye bildirim"], ["Kapı", "Mesai dışı giriş", "Anlık", "Uyarı gelir"], ["Stok", "Ürün adedi", "Her kullanımda", "Sipariş önerisi"]],
    safeTitle: "Kontrol sizde kalır", safeAlt: "Klinik odasında masadaki ekranda açık yönetim paneli",
    safe: [["İnternet kesilirse", "Kurallar binadaki merkezde çalışır. Işık, kilit ve havalandırma bağlantı olmadan da görevini yapar."], ["Kim neyi görür?", "Maaş ve finans yalnızca klinik sahibine açıktır. Temizlik görevlisi kendi listesini görür."], ["Kamera yok", "Doluluk hareket sensöründen anlaşılır; muayene odasında görüntü ya da ses kaydı yapılmaz."]],
    bandTitle: "Şimdi sıra sizde.", bandText: "Aynı bina panelde sizi bekliyor. Işığını kapatın, odasına girin, siparişini verin.", demo: "Paneli dene", talk: "Görüşme iste",
  },
  en: {
    title: "Smart systems: sensors and automation | Akıllı Klinik", description: "How does Akıllı Klinik measure and decide? Explore the light, heat, air and security systems room by room.",
    h1: "Something happens. The building responds.",
    lead: "Choose an event and a room. All eight rooms are measured; follow it from the sensor to your phone.",
    stageAlt: "Inside view of both Akıllı Klinik floors; room lights and readings change with the chosen event",
    pick: "Choose an event",
    phone: "Akıllı Klinik, now",
    chain: ["Sensor measures","Hub decides","Device acts","You are informed"],
    scenes: [
      {name:"A patient walks in",hint:"Occupancy",metric:"use",home:"0-3",steps:["Motion sensor sees the entry","Matches it to the appointment","Light goes on, AC moves to 22 °C","The dashboard shows the room as busy"],ping:"{room} is in use. Light and AC are ready."},
      {name:"The room fills up",hint:"Air",metric:"air",home:"0-2",peak:1180,limit:1000,steps:["CO₂ reads 1,180 ppm","Compares it with the 1,000 ppm limit","Ventilation rises to 90%","You hear back once the air is good"],ping:"{room} ventilated. The air is good again."},
      {name:"The temperature rises",hint:"Climate and cold chain",metric:"temp",home:"1-0",peak:25.4,limit:24,steps:["Room reads 25.4 °C","Compares it with the 24 °C limit","AC switches to cooling","You hear back once it is on target"],ping:"{room} cooled down. Temperature is back on target.",
        cold:{label:"Vaccine fridge",base:4.2,peak:8.6,back:4.6,limit:8,steps:["Fridge reads 8.6 °C","Outside the 2–8 °C range","Backup cooling starts","You and the nurse are notified"],ping:"Vaccine fridge reached 8.6 °C and backup cooling started. Now 4.6 °C."}},
      {name:"The clinic closes",hint:"Whole building",metric:"light",steps:["Sees the last person leave","Picks the closing routine","Lights go out, entrance locks","A closing summary reaches your phone"],ping:"The clinic is closed. Lights off, entrance locked."},
    ],
    use: ["Empty", "In use"], lightOff: "Off", tapRoom: "Tap a room to start the event there.", tryHere: "start the event here",
    tableTitle: "What we measure and how often", tableLead: "Every dot is a reading. Try a sensor and watch what the building does once a limit is passed.", tableNote: "The strip runs 10 times faster than real time. Readings and images are illustrative, prepared for this course project.",
    past: "Past the limit", now: "Now", tryIt: "Try", tryLabel: "sensor: try it", stop: "Pause", go: "Resume", pieces: "items", words: { 2: ["Empty", "In use"], 4: ["Locked", "Open"] },
    rows: [["Climate", "Temperature, humidity", "Every 30 seconds", "AC returns to target"], ["Air", "CO₂", "Every 30 seconds", "Fan starts"], ["Motion", "Occupancy", "Instant", "Light goes on"], ["Cold chain", "Vaccine fridge", "Every 10 seconds", "You and the nurse are notified"], ["Door", "After-hours entry", "Instant", "You get an alert"], ["Stock", "Item count", "On every use", "Order suggestion"]],
    safeTitle: "You stay in control", safeAlt: "Dashboard open on a desk screen in a clinic room",
    safe: [["If the internet drops", "Rules run on the hub inside the building. Light, lock and ventilation keep working without a connection."], ["Who sees what?", "Salaries and finance are for the owner only. A cleaner sees their own list."], ["No cameras", "Occupancy comes from motion sensors; nothing is filmed or recorded in an examination room."]],
    bandTitle: "Your turn.", bandText: "The same building is waiting in the dashboard. Turn off its lights, step into a room, place an order.", demo: "Try the dashboard", talk: "Request a call",
  },
};

export function techPage(lang, root, links) {
  const t = techText[lang], i = lang === "tr" ? 0 : 1;
  const img = (name, extra = "") => `<img src="${root}assets/sistem/${name}.webp" alt="" width="1920" height="1080"${extra}>`;
  return `<section class="lab" data-lab='${JSON.stringify({ scenes: t.scenes, use: t.use, off: t.lightOff }).replace(/'/g, "&#39;")}'><div class="wrap">
<div class="lab-head"><h1>${t.h1}</h1><p>${t.lead}</p></div>
<div class="picks" role="group" aria-label="${t.pick}">${t.scenes.map((s, n) => `<button type="button" data-scene="${n}" aria-pressed="${n === 0}"><strong>${s.name}</strong><span>${s.hint}</span></button>`).join("")}</div>
<div class="lab-stage"><div class="lab-view"><div class="lab-scene" role="img" aria-label="${t.stageAlt}">${img("kapali", ' fetchpriority="high"')}
${ZONES.map(([at, shape, , , x, y]) => `<div data-lit="${at}" data-mid="${x} ${y}" style="clip-path:polygon(${shape.split(",").map((p) => p.split(" ").map((v) => v + "%").join(" ")).join(",")})">${img("acik")}</div>`).join("")}
<i class="wave"></i></div>
<ul class="probes">${ZONES.map(([at, , , , x, y]) => { const [f, r] = at.split("-"), [on, level, temp, , co2] = ROOMS[f][r]; return `<li style="left:${x}%;top:${y}%"><button type="button" data-probe="${at}" data-room='${JSON.stringify({ on, level, temp, co2, name: FLOORS[f].rooms[r][i] })}'><span>${FLOORS[f].rooms[r][i]}</span><strong>${t.use[on]}</strong><span class="sr">, ${t.tryHere}</span></button></li>`; }).join("")}</ul></div>
<p class="tap">${t.tapRoom}</p>
<div class="ping" role="status"><span>${t.phone}</span><p></p></div></div>
<ol class="chain">${t.chain.map((c, n) => `<li><span class="muted">${c}</span><strong>${t.scenes[0].steps[n]}</strong></li>`).join("")}</ol></div></section>

<section class="section clean sheet" aria-labelledby="table"><div class="wrap"><div class="pulse-head"><div><h2 id="table">${t.tableTitle}</h2><p class="muted">${t.tableLead}</p></div><button class="btn btn--ghost" type="button" id="pulse-pause" data-stop="${t.stop}" data-go="${t.go}">${t.stop}</button></div>
<ul class="pulse">${t.rows.map(([name, what, often, action], n) => { const s = { ...SENSORS[n], name, action, words: t.words[n], unit: SENSORS[n].unit || t.pieces }; const first = s.words ? s.words[0] : s.base.toLocaleString(lang, { minimumFractionDigits: s.digits }) + " " + s.unit; return `<li data-pulse='${JSON.stringify(s)}'><div class="p-name"><h3>${name}</h3><span>${what}</span></div><canvas aria-hidden="true"></canvas><p class="p-now"><span class="sr">${t.now}: </span><strong>${first}</strong><span>${often}</span></p><p class="p-act"><span>${t.past}</span><strong>${action}</strong></p><button class="btn btn--ghost" type="button" aria-label="${name} ${t.tryLabel}">${t.tryIt}</button></li>`; }).join("")}</ul>
<p class="sr" id="pulse-say" role="status"></p><p class="muted note">${t.tableNote}</p></div></section>

<section class="section clean clean--join" aria-labelledby="safe"><div class="wrap grid grid--12"><div class="col-5 safe-side"><h2 id="safe">${t.safeTitle}</h2><img src="${root}assets/masa.webp" alt="${t.safeAlt}" width="1200" height="1000" loading="lazy" decoding="async"></div><dl class="col-7 safe">${t.safe.map(([h, p]) => `<div><dt>${h}</dt><dd>${p}</dd></div>`).join("")}</dl></div></section>
${band(root, t.bandTitle, t.bandText, button(links.demo, t.demo) + button(links.contact, t.talk, true))}`;
}
