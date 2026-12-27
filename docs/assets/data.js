// Temsili klinik verileri (hem build hem tarayici kullanir)
export const FLOORS = [
  { tr: "Zemin · Kayıt ve Muayene", en: "Ground · Registration & Examination", short: ["Zemin", "Ground"], rooms: [["Danışma ve Kayıt", "Reception & Registration"], ["Muayene Odası 1", "Examination Room 1"], ["Bekleme Alanı", "Waiting Area"], ["Muayene Odası 2", "Examination Room 2"]] },
  { tr: "1. Kat · Bakım ve Personel", en: "Floor 1 · Care & Staff", short: ["1. Kat", "Floor 1"], rooms: [["Aşı, Pansuman ve Numune", "Vaccination, Dressing & Samples"], ["Doktor Görüşme Odası", "Consultation Room"], ["Personel Odası", "Staff Room"], ["Ön Değerlendirme ve EKG", "Triage & ECG"]] },
];

// Odalarin baslangic degerleri: [isik, parlaklik %, sicaklik, nem %, CO2 ppm]
export const ROOMS = [
  [[1, 80, 22.4, 46, 640], [1, 90, 22.1, 44, 710], [1, 70, 23.2, 49, 1080], [0, 80, 21.3, 43, 520]],
  [[1, 85, 22.0, 45, 690], [0, 75, 21.6, 47, 560], [1, 65, 22.8, 42, 830], [0, 60, 21.0, 44, 490]],
];
export const DEVICES = {
  exam: [["Hasta monitörü", "Muayene lambası", "Hava sensörü"], ["Patient monitor", "Exam lamp", "Air sensor"]],
  desk: [["Bilgisayar", "Hareket sensörü", "Hava sensörü"], ["Computer", "Motion sensor", "Air sensor"]],
  lounge: [["Bilgi ekranı", "Su sebili", "Hava sensörü"], ["Info screen", "Water dispenser", "Air sensor"]],
  ecg: [["EKG cihazı", "Tansiyon aleti", "Hava sensörü"], ["ECG unit", "Blood pressure monitor", "Air sensor"]],
};
export const ROOM_KIND = [["desk", "exam", "lounge", "exam"], ["exam", "desk", "desk", "ecg"]];

// Aylik gelir ve sabit giderler (temsili, TL): [tr, en, tutar]
export const INCOME = 1480000;
export const COSTS = [
  ["Kira", "Rent", 85000],
  ["Cihaz bakımı", "Device maintenance", 18000],
  ["Cihazların elektriği", "Equipment electricity", 9500],
];
// Bir odanin aylik isitma ve aydinlatma gideri ayarlara gore hesaplanir
export const roomCost = (target, on, level) => ({ heat: Math.round(1800 + Math.max(0, target - 18) * 450), light: on ? 150 + level * 6 : 0 });

// [ad, brans(tr,en), kat, oda, maas TL, vardiya, deneyim yili]
export const DOCTORS = [
  ["Dr. Elif Aksoy", ["Genel muayene", "General check-up"], 0, 1, 185000, "09:00–17:00", 11],
  ["Dr. Mert Demir", ["Genel sağlık", "General health"], 0, 3, 160000, "09:00–17:00", 7],
  ["Dr. Selin Kurt", ["Cilt sağlığı", "Skin health"], 1, 0, 210000, "10:00–18:00", 14],
  ["Can Yıldız", ["Beslenme ve diyet", "Nutrition"], 1, 1, 115000, "09:00–18:00", 9],
];

// [ad, yas, kan grubu, sikayet(tr,en), son ziyaret, doktor, sigorta(tr,en), nabiz, tansiyon]
export const PATIENTS = [
  ["Ayşe K.", 34, "A Rh+", ["Halsizlik", "Fatigue"], "12.12.2026", 0, ["SGK", "Public"], 76, "118/76"],
  ["Mehmet T.", 58, "0 Rh+", ["Kilo kontrolü", "Weight management"], "03.12.2026", 3, ["Özel", "Private"], 88, "146/94"],
  ["Zeynep A.", 27, "B Rh−", ["Baş ağrısı", "Headache"], "21.11.2026", 1, ["SGK", "Public"], 72, "112/70"],
  ["Ali R.", 45, "AB Rh+", ["Cilt kontrolü", "Skin check"], "15.11.2026", 2, ["Özel", "Private"], 91, "134/86"],
  ["Fatma D.", 62, "A Rh−", ["Şeker takibi", "Diabetes follow-up"], "02.11.2026", 1, ["SGK", "Public"], 80, "128/82"],
  ["Emre S.", 31, "0 Rh−", ["Genel kontrol", "General check-up"], "28.10.2026", 0, ["Özel", "Private"], 70, "120/78"],
];

// [saat, hasta sirasi, doktor sirasi]
export const VISITS = [["09:00", 0, 0], ["09:30", 1, 3], ["10:15", 2, 1], ["11:00", 3, 2], ["11:45", 5, 0], ["13:30", 4, 1]];

// Personel: [ad, gorev(tr,en), tur, vardiya, maas TL, calisma yeri [kat, oda]]
export const STAFF = [
  ["Hatice Güneş", ["Temizlik görevlisi", "Cleaner"], "clean", "07:00–15:00", 36000, [1, 2]],
  ["Osman Kaya", ["Temizlik görevlisi", "Cleaner"], "clean", "12:00–20:00", 36000, [1, 2]],
  ["Derya Şahin", ["Resepsiyon", "Receptionist"], "desk", "08:30–17:30", 42000, [0, 0]],
  ["Burak Çelik", ["Hemşire", "Nurse"], "nurse", "09:00–18:00", 58000, [1, 3]],
  ["Gül Arslan", ["Hemşire, numune alma", "Nurse, sample collection"], "nurse", "09:00–18:00", 56000, [1, 0]],
  ["Kemal Öz", ["Güvenlik görevlisi", "Security guard"], "guard", "10:00–19:00", 40000, [0, 0]],
  ["Tolga Er", ["Teknik servis", "Technician"], "tech", "09:00–17:00", 50000, [1, 2]],
  ["Nilay Koç", ["Satın alma ve stok", "Purchasing and stock"], "store", "09:00–17:00", 44000, [1, 2]],
];

// Bu ay teslim alinmis malzemelerin tutari; yeni teslimatlar uzerine eklenir
export const SUPPLIES_SPENT = 95000;
// Stok: [ad(tr,en), birim(tr,en), adet, alt sinir, hedef, birim fiyat TL, ilac mi, komut sozcukleri]
export const STOCK = [
  [["Grip aşısı", "Flu vaccine"], ["doz", "doses"], 14, 20, 60, 420, 1, "asi vaccine"],
  [["Parasetamol 500 mg", "Paracetamol 500 mg"], ["kutu", "boxes"], 26, 10, 50, 48, 1, "parasetamol paracetamol"],
  [["Serum fizyolojik", "Saline solution"], ["şişe", "bottles"], 9, 10, 40, 35, 1, "serum saline"],
  [["Cilt antiseptiği", "Skin antiseptic"], ["şişe", "bottles"], 18, 6, 24, 130, 1, "antisepti"],
  [["Nitril eldiven", "Nitrile gloves"], ["kutu", "boxes"], 6, 10, 40, 180, 0, "eldiven glove"],
  [["Cerrahi maske", "Surgical masks"], ["kutu", "boxes"], 22, 10, 50, 90, 0, "maske mask"],
  [["Steril gazlı bez", "Sterile gauze"], ["paket", "packs"], 18, 8, 40, 65, 0, "gazli gauze"],
  [["EKG elektrodu", "ECG electrodes"], ["paket", "packs"], 11, 5, 30, 210, 0, "elektro"],
  [["Numune tüpü", "Sample tubes"], ["adet", "pcs"], 120, 50, 300, 6, 0, "tup tube"],
];
// Sevkiyatlar: [no, stok sirasi, adet, durum (0 siparis, 1 yolda, 2 teslim), tedarikci, tarih]
export const SHIPMENTS = [
  [1041, 0, 40, 1, "Marmara Ecza (temsili)", "26.12"],
  [1040, 7, 20, 0, "Kuzey Medikal (temsili)", "26.12"],
  [1038, 5, 20, 2, "Kuzey Medikal (temsili)", "24.12"],
];
