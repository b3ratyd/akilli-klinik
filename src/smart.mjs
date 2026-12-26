// "Akilli Sistemler" sekmesi: sira, hava, asi dolabi, stok, hatirlatma, cihaz bakimi (temsili)
const text = {
  tr: {
    queue: "Temassız karşılama", queueText: "Hasta girişte QR kodu okutur, sıra ekranı güncellenir.", now: "Sıradaki numara", call: "Sıradaki hastayı çağır",
    air: "Hava kalitesi", co2: "Bekleme alanı CO₂", airOk: "İyi", airBad: "Havalandırma gerekli", vent: "Havalandır",
    fridge: "Aşı dolabı", fridgeText: "Güvenli aralık 2–8 °C", fridgeOk: "Güvenli", fridgeBad: "Uyarı: sıcaklık yükseldi!", fail: "Arıza simüle et", fix: "Soğutmayı düzelt",
    stock: "Sarf malzeme", items: ["Eldiven", "Maske", "Enjektör"], order: "Eksikleri sipariş et", ordered: "Sipariş verildi (demo)",
    remind: "Randevu hatırlatma", remindText: "Yarınki randevular için SMS ve e-posta.", send: "Hatırlatmaları gönder", sent: "6 hatırlatma gönderildi (demo)",
    service: "Cihaz bakımı", devices: [["EKG cihazı", "14.01.2027"], ["Sterilizatör", "03.01.2027"], ["Klima ünitesi", "20.02.2027"]], next: "Sonraki bakım",
  },
  en: {
    queue: "Contactless check-in", queueText: "Patients scan a QR code at the door and the queue screen updates.", now: "Now serving", call: "Call next patient",
    air: "Air quality", co2: "Waiting area CO₂", airOk: "Good", airBad: "Ventilation needed", vent: "Ventilate",
    fridge: "Vaccine fridge", fridgeText: "Safe range 2–8 °C", fridgeOk: "Safe", fridgeBad: "Warning: temperature rising!", fail: "Simulate a fault", fix: "Restore cooling",
    stock: "Supplies", items: ["Gloves", "Masks", "Syringes"], order: "Order low items", ordered: "Order placed (demo)",
    remind: "Appointment reminders", remindText: "SMS and email for tomorrow's appointments.", send: "Send reminders", sent: "6 reminders sent (demo)",
    service: "Equipment service", devices: [["ECG device", "14.01.2027"], ["Sterilizer", "03.01.2027"], ["Air conditioner", "20.02.2027"]], next: "Next service",
  },
};

export function smart(lang) {
  const t = text[lang];
  const button = (attrs, label) => `<button class="btn btn--ghost" type="button" ${attrs}>${label}</button>`;
  return `<ul class="grid people smart">
<li class="card"><h3>${t.queue}</h3><p class="muted">${t.queueText}</p><p>${t.now}</p><p class="big" id="queue" role="status">A-12</p>${button("data-call", t.call)}</li>
<li class="card"><h3>${t.air}</h3><p class="muted">${t.co2}</p><p class="big" id="co2">1150 ppm</p><p class="badge is-busy" id="air-state" role="status">${t.airBad}</p>${button(`data-vent data-ok="${t.airOk}"`, t.vent)}</li>
<li class="card"><h3>${t.fridge}</h3><p class="muted">${t.fridgeText}</p><p class="big" id="fridge">${lang === "tr" ? "4,2" : "4.2"} °C</p><p class="badge" id="fridge-state" role="alert">${t.fridgeOk}</p>${button(`data-fridge data-ok="${t.fridgeOk}" data-bad="${t.fridgeBad}" data-fail="${t.fail}" data-fix="${t.fix}"`, t.fail)}</li>
<li class="card"><h3>${t.stock}</h3><ul class="stock">${[18, 64, 27].map((v, i) => `<li><span>${t.items[i]}</span><meter min="0" max="100" low="30" high="60" optimum="90" value="${v}" aria-label="${t.items[i]}"></meter></li>`).join("")}</ul><p id="order-state" role="status"></p>${button(`data-order data-done="${t.ordered}"`, t.order)}</li>
<li class="card"><h3>${t.remind}</h3><p class="muted">${t.remindText}</p><p id="remind-state" role="status"></p>${button(`data-remind data-done="${t.sent}"`, t.send)}</li>
<li class="card"><h3>${t.service}</h3><dl>${t.devices.map(([d, date]) => `<div><dt>${d}</dt><dd><span class="sr">${t.next}: </span>${date}</dd></div>`).join("")}</dl></li>
</ul>`;
}
