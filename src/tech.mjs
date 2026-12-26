// Teknoloji sayfasi: kaydirmaya bagli 3B tur, kural denemesi ve sensor listesi (degerler temsilidir)
import { button, band } from "./ui.mjs";
import { FLOORS } from "../docs/assets/data.js";

const SPOTS = [[[68,22],[73,49],[44,62]],[[53,15],[61,66]],[[41,36],[66,66]],[[52,22],[69,50]],[[29,30],[72,31]],[[51,61],[70,80]]]; // isaret konumlari (% sol, % ust), foto sirasiyla

export const techText = {
  tr: {
    marks: [["Işık · %80","İklim sensörü · 22,4 °C","Hareket sensörü: oda dolu"],["Tavan ışığı · %60","Hareket: oda dolu"],["Pencere: kapalı","Oda 22,8 °C · hedef 22"],["Havalandırma · %40","CO₂ 910 ppm"],["Tansiyon ölçer","Hasta ekranı: hazır"],["Işıklar kapalı","Isıtma 18 °C · giriş kilitli"]],
    title: "Akıllı sistemler: sensörler ve otomasyon | Akıllı Klinik", description: "Akıllı Klinik nasıl ölçer, nasıl karar verir? Işık, sıcaklık, hava ve güvenlik sistemlerini oda oda gezin.",
    h1: "Bina kendini dinler, siz karar verirsiniz.", lead: "Aşağı kaydırın. Işığın, ısının, havanın ve güvenliğin her odada nasıl yönetildiğini göreceksiniz.",
    stageAlt: "Kaydırdıkça değişen klinik odaları ve üzerlerinde sensör değerleri",
    steps: [
      ["Sekiz oda, tek ağ", "Her odada küçük bir sensör kutusu var. Isıyı, nemi, havayı ve hareketi ölçer; hepsi binadaki tek bir merkeze bağlanır.", "8 oda", "24 sensör"],
      ["Işık doluluğa uyar", "Boş oda karanlıkta kalır, hasta girince yanar. Oda boşalınca ışık kendiliğinden söner.", "%31", "daha az aydınlatma (temsili)"],
      ["Isı oda oda görünür", "Her odanın sıcaklığını ayrı görür, hedefi tek dokunuşla değiştirirsiniz.", "17–28 °C", "ayar aralığı"],
      ["Hava ağırlaşmadan yenilenir", "Bekleme alanı kalabalıklaştıkça CO₂ yükselir. Sınır aşılmadan fan devreye girer, siz fark etmezsiniz.", "1.000 ppm", "uyarı sınırı"],
      ["Odanın içinden bakın", "Muayene odasında cihazlar, perde, ışık ve hava temizleyici aynı karttan yönetilir. Panelde her odaya böyle girebilirsiniz.", "6 ayar", "her odada"],
      ["Kapanışta tek dokunuş", "Işıklar söner, ısıtma 18 °C'ye iner, giriş kilitlenir. Aşı dolabı ve kilit gece boyunca izlenmeye devam eder.", "1 dokunuş", "tüm bina"],
    ],
    ruleTitle: "Kuralı kendiniz deneyin", ruleLead: "Bir ölçüm sensörden cihaza saniyeler içinde ulaşır. CO₂ değerini değiştirin, sistemin ne yapacağını görün.",
    co2: "Odada ölçülen CO₂", chain: ["Sensör ölçer", "Merkez karşılaştırır", "Fan çalışır", "Siz haberdar olursunuz"],
    rule: { good: ["Sınırın altında", "Kapalı", "Bildirim yok"], mid: ["Sınıra yaklaşıyor", "%40 hız", "Panelde not"], bad: ["Sınır aşıldı", "%90 hız", "Asistan uyarır"] },
    tableTitle: "Neyi, ne sıklıkta ölçüyoruz?", tableNote: "Değerler ve oda fotoğrafları bu ders projesi için temsilidir.",
    head: ["Sensör", "Ölçtüğü", "Sıklık", "Sınır aşılınca"],
    rows: [["İklim", "Sıcaklık ve nem", "30 saniye", "Klima hedefe döner"], ["Hava", "CO₂", "30 saniye", "Fan açılır"], ["Hareket", "Doluluk", "Anlık", "Işık yanar ya da söner"], ["Soğuk zincir", "Aşı dolabı ısısı", "10 saniye", "Size ve hemşireye bildirim"], ["Kapı", "Açık, kapalı, kilitli", "Anlık", "Mesai dışında uyarı"], ["Stok", "Ürün adedi", "Her kullanımda", "Sipariş önerisi"]],
    safeTitle: "Kontrol sizde kalır",
    safe: [["İnternet kesilirse", "Kurallar binadaki merkezde çalışır. Işık, kilit ve havalandırma bağlantı olmadan da görevini yapar."], ["Kim neyi görür?", "Maaş ve finans yalnızca klinik sahibine açıktır. Temizlik görevlisi kendi listesini görür."], ["Kamera yok", "Doluluk hareket sensöründen anlaşılır; muayene odasında görüntü ya da ses kaydı yapılmaz."]],
    bandTitle: "Şimdi sıra sizde.", bandText: "Aynı bina panelde sizi bekliyor. Işığını kapatın, odasına girin, siparişini verin.", demo: "Paneli dene", talk: "Görüşme iste",
  },
  en: {
    marks: [["Light · 80%","Climate sensor · 22.4 °C","Motion sensor: occupied"],["Ceiling light · 60%","Motion: occupied"],["Window: closed","Room 22.8 °C · target 22"],["Ventilation · 40%","CO₂ 910 ppm"],["Blood pressure monitor","Patient screen: ready"],["Lights off","Heating 18 °C · entrance locked"]],
    title: "Smart systems: sensors and automation | Akıllı Klinik", description: "How does Akıllı Klinik measure and decide? Explore the light, heat, air and security systems room by room.",
    h1: "The building listens. You decide.", lead: "Scroll down. See how light, heat, air and security are managed in every room.",
    stageAlt: "Clinic rooms that change as you scroll, with sensor readings on them",
    steps: [
      ["Eight rooms, one network", "Every room has a small sensor box. It measures heat, humidity, air and movement, and all of them report to one hub in the building.", "8 rooms", "24 sensors"],
      ["Light follows people", "An empty room stays dark and lights up when a patient walks in. When the room empties, the light goes off by itself.", "31%", "less lighting (illustrative)"],
      ["See heat room by room", "You see each room's temperature separately and change its target with one tap.", "17–28 °C", "setting range"],
      ["Fresh air before it gets stuffy", "CO₂ climbs as the waiting area fills. The fan starts before the limit is passed and you never notice.", "1,000 ppm", "alert limit"],
      ["Look from inside the room", "In the examination room, devices, blinds, light and air purifier share one card. You can step into every room like this in the dashboard.", "6 settings", "in every room"],
      ["One tap to close", "Lights go out, heating drops to 18 °C and the entrance locks. The vaccine fridge and lock stay monitored all night.", "1 tap", "whole building"],
    ],
    ruleTitle: "Try the rule yourself", ruleLead: "A reading travels from sensor to device in seconds. Change the CO₂ value and see what the system would do.",
    co2: "CO₂ measured in the room", chain: ["Sensor measures", "Hub compares", "Fan responds", "You are informed"],
    rule: { good: ["Below the limit", "Off", "No notification"], mid: ["Getting close", "40% speed", "Note on the panel"], bad: ["Limit passed", "90% speed", "Assistant alerts you"] },
    tableTitle: "What we measure and how often", tableNote: "Readings and room photos are illustrative, prepared for this course project.",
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
  return `<section class="tour" data-names='${JSON.stringify(names)}'><div class="tour-stage" role="img" aria-label="${t.stageAlt}"><picture><source media="(max-width: 767px)" srcset="${root}assets/tour/m-room.webp" width="720" height="1280"><img src="${root}assets/tour/d-room.webp" alt="" width="1920" height="1080" fetchpriority="high"></picture>${t.marks.map((g, k) => `<ul class="marks${k ? "" : " on"}">${g.map((m, j) => `<li style="left:${SPOTS[k][j][0]}%;top:${SPOTS[k][j][1]}%">${m}</li>`).join("")}</ul>`).join("")}</div>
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
