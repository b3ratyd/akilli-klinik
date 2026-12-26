// Teknoloji sayfasi: kaydirmaya bagli 3B tur, kural denemesi ve sensor listesi (degerler temsilidir)
import { button, band } from "./ui.mjs";
import { FLOORS } from "../docs/assets/data.js";

export const techText = {
  tr: {
    marks: ["Klima", "Sensör paneli", "Hava temizleyici"],
    title: "Akıllı sistemler: sensörler ve otomasyon | Akıllı Klinik", description: "Akıllı Klinik nasıl ölçer, nasıl karar verir? Işık, sıcaklık, hava ve güvenlik sistemlerini 3B binada adım adım gezin.",
    h1: "Bina kendini dinler, siz karar verirsiniz.", lead: "Aşağı kaydırın. Önce odadaki sensör ve cihazları, sonra ışık, ısı ve hava haritalarını göreceksiniz.",
    stageAlt: "Sensörleri işaretlenmiş klinik odası ve kaydırdıkça değişen ölçüm haritaları",
    steps: [
      ["Sekiz oda, tek ağ", "Her odada küçük bir sensör kutusu var. Isıyı, nemi, havayı ve hareketi ölçer; hepsi binadaki tek bir merkeze bağlanır.", "8 oda", "24 sensör"],
      ["Işık doluluğa uyar", "Boş oda karanlıkta kalır, hasta girince yanar. Zemin katta şu an yalnızca kullanılan odalar aydınlık.", "%31", "daha az aydınlatma (temsili)"],
      ["Isı oda oda görünür", "Sıcaklık haritasında soğuk oda mavimsi, sıcak oda kırmızıya yakın durur. Hedefi değiştirince renk de değişir.", "17–28 °C", "ayar aralığı"],
      ["Hava ağırlaşmadan yenilenir", "Bekleme alanı kalabalıklaştıkça CO₂ yükselir. Sınır aşılmadan fan devreye girer, siz fark etmezsiniz.", "1.000 ppm", "uyarı sınırı"],
      ["Odanın içinden bakın", "EKG odasında cihazlar, perde, ışık ve hava temizleyici aynı karttan yönetilir. Panelde her odaya böyle girebilirsiniz.", "6 ayar", "her odada"],
      ["Kapanışta tek dokunuş", "Işıklar söner, ısıtma 18 °C'ye iner, giriş kilitlenir. Aşı dolabı ve kilit gece boyunca izlenmeye devam eder.", "1 dokunuş", "tüm bina"],
    ],
    ruleTitle: "Kuralı kendiniz deneyin", ruleLead: "Bir ölçüm sensörden cihaza saniyeler içinde ulaşır. CO₂ değerini değiştirin, sistemin ne yapacağını görün.",
    co2: "Odada ölçülen CO₂", chain: ["Sensör ölçer", "Merkez karşılaştırır", "Fan çalışır", "Siz haberdar olursunuz"],
    rule: { good: ["Sınırın altında", "Kapalı", "Bildirim yok"], mid: ["Sınıra yaklaşıyor", "%40 hız", "Panelde not"], bad: ["Sınır aşıldı", "%90 hız", "Asistan uyarır"] },
    tableTitle: "Neyi, ne sıklıkta ölçüyoruz?", tableNote: "Değerler bu ders projesi için hazırlanmış temsili teknik bilgilerdir.",
    head: ["Sensör", "Ölçtüğü", "Sıklık", "Sınır aşılınca"],
    rows: [["İklim", "Sıcaklık ve nem", "30 saniye", "Klima hedefe döner"], ["Hava", "CO₂", "30 saniye", "Fan açılır"], ["Hareket", "Doluluk", "Anlık", "Işık yanar ya da söner"], ["Soğuk zincir", "Aşı dolabı ısısı", "10 saniye", "Size ve hemşireye bildirim"], ["Kapı", "Açık, kapalı, kilitli", "Anlık", "Mesai dışında uyarı"], ["Stok", "Ürün adedi", "Her kullanımda", "Sipariş önerisi"]],
    safeTitle: "Kontrol sizde kalır",
    safe: [["İnternet kesilirse", "Kurallar binadaki merkezde çalışır. Işık, kilit ve havalandırma bağlantı olmadan da görevini yapar."], ["Kim neyi görür?", "Maaş ve finans yalnızca klinik sahibine açıktır. Temizlik görevlisi kendi listesini görür."], ["Kamera yok", "Doluluk hareket sensöründen anlaşılır; muayene odasında görüntü ya da ses kaydı yapılmaz."]],
    bandTitle: "Şimdi sıra sizde.", bandText: "Aynı bina panelde sizi bekliyor. Işığını kapatın, odasına girin, siparişini verin.", demo: "Paneli dene", talk: "Görüşme iste",
  },
  en: {
    marks: ["Air conditioner", "Sensor panel", "Air purifier"],
    title: "Smart systems: sensors and automation | Akıllı Klinik", description: "How does Akıllı Klinik measure and decide? Explore the light, heat, air and security systems step by step in a 3D building.",
    h1: "The building listens. You decide.", lead: "Scroll down. First the sensors and devices in a room, then the light, heat and air maps.",
    stageAlt: "A clinic room with its sensors marked, followed by measurement maps as you scroll",
    steps: [
      ["Eight rooms, one network", "Every room has a small sensor box. It measures heat, humidity, air and movement, and all of them report to one hub in the building.", "8 rooms", "24 sensors"],
      ["Light follows people", "An empty room stays dark and lights up when a patient walks in. On the ground floor only the rooms in use are lit right now.", "31%", "less lighting (illustrative)"],
      ["See heat room by room", "On the temperature map a cool room looks bluish and a warm one leans to red. Change the target and the colour follows.", "17–28 °C", "setting range"],
      ["Fresh air before it gets stuffy", "CO₂ climbs as the waiting area fills. The fan starts before the limit is passed and you never notice.", "1,000 ppm", "alert limit"],
      ["Look from inside the room", "In the ECG room, devices, blinds, light and air purifier share one card. You can step into every room like this in the dashboard.", "6 settings", "in every room"],
      ["One tap to close", "Lights go out, heating drops to 18 °C and the entrance locks. The vaccine fridge and lock stay monitored all night.", "1 tap", "whole building"],
    ],
    ruleTitle: "Try the rule yourself", ruleLead: "A reading travels from sensor to device in seconds. Change the CO₂ value and see what the system would do.",
    co2: "CO₂ measured in the room", chain: ["Sensor measures", "Hub compares", "Fan responds", "You are informed"],
    rule: { good: ["Below the limit", "Off", "No notification"], mid: ["Getting close", "40% speed", "Note on the panel"], bad: ["Limit passed", "90% speed", "Assistant alerts you"] },
    tableTitle: "What we measure and how often", tableNote: "These are illustrative specifications prepared for this course project.",
    head: ["Sensor", "Measures", "Interval", "Past the limit"],
    rows: [["Climate", "Temperature, humidity", "30 seconds", "AC returns to target"], ["Air", "CO₂", "30 seconds", "Fan starts"], ["Motion", "Occupancy", "Instant", "Light goes on or off"], ["Cold chain", "Vaccine fridge temperature", "10 seconds", "You and the nurse are notified"], ["Door", "Open, closed, locked", "Instant", "After-hours alert"], ["Stock", "Item count", "On every use", "Order suggestion"]],
    safeTitle: "You stay in control",
    safe: [["If the internet drops", "Rules run on the hub inside the building. Light, lock and ventilation keep working without a connection."], ["Who sees what?", "Salaries and finance are for the owner only. A cleaner sees their own list."], ["No cameras", "Occupancy comes from motion sensors; nothing is filmed or recorded in an examination room."]],
    bandTitle: "Your turn.", bandText: "The same building is waiting in the dashboard. Turn off its lights, step into a room, place an order.", demo: "Try the dashboard", talk: "Request a call",
  },
};

export function techPage(lang, root, links) {
  const t = techText[lang], i = lang === "tr" ? 0 : 1;
  const names = FLOORS.map((f) => f.rooms.map((r) => r[i]));
  return `<section class="tour" data-names='${JSON.stringify(names)}'><div class="tour-stage" role="img" aria-label="${t.stageAlt}"><img src="${root}assets/rooms/0-2.webp" alt="" width="1440" height="960" fetchpriority="high"><ul class="marks">${t.marks.map((m) => `<li>${m}</li>`).join("")}</ul></div>
<div class="wrap tour-steps"><div class="tour-step tour-intro" data-step="0"><h1>${t.h1}</h1><p>${t.lead}</p></div>
${t.steps.map(([h, p, big, small], n) => `<article class="tour-step" data-step="${n + 1}"><div class="glass"><h2>${h}</h2><p>${p}</p><p class="readout">${big} <small>${small}</small></p></div></article>`).join("\n")}</div></section>

<section class="section" aria-labelledby="rule"><div class="wrap"><div class="head"><h2 id="rule">${t.ruleTitle}</h2><p class="muted">${t.ruleLead}</p></div>
<div class="rule glass" data-rule='${JSON.stringify(t.rule)}'><div class="rule-in"><label for="rule-co2">${t.co2}</label><output class="readout" id="rule-out" for="rule-co2">${i ? "1,080" : "1.080"} ppm</output><input id="rule-co2" type="range" min="420" max="1400" step="20" value="1080"></div>
<ol class="chain">${t.chain.map((c, n) => `<li><span class="muted">${c}</span><strong id="rule-${n}">${n ? t.rule.bad[n - 1] : (i ? "1,080" : "1.080") + " ppm"}</strong></li>`).join("")}</ol></div></div></section>

<section class="section" aria-labelledby="table"><div class="wrap"><h2 id="table">${t.tableTitle}</h2>
<table class="spec"><thead><tr>${t.head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${t.rows.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c, n) => `<td data-label="${t.head[n + 1]}">${c}</td>`).join("")}</tr>`).join("")}</tbody></table><p class="muted note">${t.tableNote}</p></div></section>

<section class="section" aria-labelledby="safe"><div class="wrap grid grid--12"><h2 id="safe" class="col-5">${t.safeTitle}</h2><dl class="col-7 safe">${t.safe.map(([h, p]) => `<div><dt>${h}</dt><dd>${p}</dd></div>`).join("")}</dl></div></section>
${band(root, t.bandTitle, t.bandText, button(links.demo, t.demo) + button(links.contact, t.talk, true))}`;
}
