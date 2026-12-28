// Temsili klinik verileri (hem build hem tarayici kullanir)
export const FLOORS = [
  { tr: "Zemin · Kayıt ve Muayene", en: "Ground · Registration & Examination", short: ["Zemin", "Ground"], rooms: [["Danışma ve Kayıt", "Reception & Registration"], ["Muayene Odası 1", "Examination Room 1"], ["Bekleme Alanı", "Waiting Area"], ["Muayene Odası 2", "Examination Room 2"]] },
  { tr: "1. Kat · Bakım ve Personel", en: "Floor 1 · Care & Staff", short: ["1. Kat", "Floor 1"], rooms: [["Aşı, Pansuman ve Numune", "Vaccination, Dressing & Samples"], ["Doktor Görüşme Odası", "Consultation Room"], ["Personel Odası", "Staff Room"], ["Ön Değerlendirme ve EKG", "Triage & ECG"]] },
];

// Odalarin baslangic degerleri: [isik, parlaklik %, sicaklik, nem %, CO2 ppm]
export const ROOMS = [
  [[1, 80, 22.4, 46, 640], [1, 90, 22.1, 44, 710], [1, 70, 23.2, 49, 1080], [0, 80, 21.3, 43, 520]],
  [[1, 85, 22.0, 45, 690], [0, 75, 21.6, 47, 560], [1, 65, 22.8, 42, 830], [1, 60, 21.0, 44, 490]],
];
export const DEVICES = {
  exam: [["Hasta monitörü", "Muayene lambası", "Hava sensörü"], ["Patient monitor", "Exam lamp", "Air sensor"]],
  desk: [["Bilgisayar", "Hareket sensörü", "Hava sensörü"], ["Computer", "Motion sensor", "Air sensor"]],
  lounge: [["Bilgi ekranı", "Su sebili", "Hava sensörü"], ["Info screen", "Water dispenser", "Air sensor"]],
  ecg: [["EKG cihazı", "Tansiyon aleti", "Hava sensörü"], ["ECG unit", "Blood pressure monitor", "Air sensor"]],
};
export const ROOM_KIND = [["desk", "exam", "lounge", "exam"], ["exam", "desk", "desk", "ecg"]];

// Aylik gelir ve sabit giderler (temsili, TL): [tr, en, tutar]
export const INCOME = 2280000;
export const COSTS = [
  ["Kira", "Rent", 85000],
  ["Cihaz bakımı", "Device maintenance", 18000],
  ["Cihazların elektriği", "Equipment electricity", 9500],
];
// Bir odanin aylik isitma ve aydinlatma gideri ayarlara gore hesaplanir
export const roomCost = (target, on, level) => ({ heat: Math.round(1800 + Math.max(0, target - 18) * 450), light: on ? 150 + level * 6 : 0 });

// [ad, brans(tr,en), kat, oda, maas TL, vardiya, deneyim yili]; bir odayi sabah ve ogleden sonra iki kisi paylasir
export const DOCTORS = [
  ["Dr. Elif Aksoy", ["Genel muayene", "General check-up"], 0, 1, 185000, "09:00–13:30", 11],
  ["Dr. Mert Demir", ["Medikal estetik", "Aesthetic medicine"], 1, 0, 195000, "09:00–13:30", 7],
  ["Dr. Selin Kurt", ["Cilt sağlığı", "Skin health"], 0, 3, 210000, "09:00–13:30", 14],
  ["Can Yıldız", ["Beslenme ve diyet", "Nutrition"], 1, 1, 115000, "09:00–13:30", 9],
  ["Ece Tunç", ["Fizyoterapi", "Physiotherapy"], 0, 1, 110000, "13:30–18:00", 6],
  ["Dr. Kerem Aydın", ["Saç sağlığı", "Hair health"], 1, 0, 190000, "13:30–18:00", 12],
  ["Melis Arı", ["Uyku ve stres", "Sleep and stress"], 1, 1, 120000, "13:30–18:00", 16],
  ["Dr. Onur Taş", ["Kilo yönetimi", "Weight management"], 0, 3, 175000, "13:30–18:00", 10],
];

// [ad, yas, kan grubu, sikayet(tr,en), son ziyaret, doktor, sigorta(tr,en), nabiz, tansiyon]
export const PATIENTS = [
  ["Ayşe K.", 26, "A Rh+", ["Akne", "Acne"], "12.12.2026", 2, ["SGK", "Public"], 76, "118/76"],
  ["Mehmet T.", 58, "0 Rh+", ["Kilo kontrolü", "Weight control"], "03.12.2026", 3, ["Özel", "Private"], 88, "146/94"],
  ["Zeynep A.", 27, "B Rh−", ["Cilt kuruluğu", "Dry skin"], "21.11.2026", 2, ["SGK", "Public"], 72, "112/70"],
  ["Ali R.", 45, "AB Rh+", ["Saç dökülmesi", "Hair loss"], "15.11.2026", 5, ["Özel", "Private"], 81, "134/86"],
  ["Fatma D.", 62, "A Rh−", ["Bel ağrısı", "Lower back pain"], "02.11.2026", 4, ["SGK", "Public"], 80, "128/82"],
  ["Emre S.", 31, "0 Rh−", ["Genel kontrol", "General check-up"], "28.10.2026", 0, ["Özel", "Private"], 70, "120/78"],
  ["Derya N.", 38, "B Rh+", ["Cilt lekesi", "Dark spots"], "08.12.2026", 1, ["Özel", "Private"], 74, "116/74"],
  ["Hakan B.", 47, "A Rh+", ["Göbek yağlanması", "Belly fat"], "05.12.2026", 7, ["Özel", "Private"], 86, "138/88"],
  ["Merve Ç.", 29, "0 Rh+", ["Beslenme planı", "Meal plan"], "30.11.2026", 3, ["SGK", "Public"], 68, "110/70"],
  ["Cem U.", 33, "AB Rh−", ["Uyku sorunu", "Poor sleep"], "24.11.2026", 6, ["Özel", "Private"], 79, "126/80"],
  ["Sevgi L.", 54, "A Rh+", ["Boyun ağrısı", "Neck pain"], "18.11.2026", 4, ["SGK", "Public"], 75, "124/80"],
  ["Kaan E.", 34, "0 Rh+", ["Egzama", "Eczema"], "09.11.2026", 2, ["SGK", "Public"], 71, "119/77"],
];

// [saat, hasta sirasi, doktor sirasi]
export const VISITS = [["09:00", 0, 2], ["09:30", 1, 3], ["10:00", 6, 1], ["10:15", 5, 0], ["10:45", 2, 2], ["11:30", 8, 3], ["12:15", 11, 2], ["13:45", 4, 4], ["14:15", 7, 7], ["14:45", 3, 5], ["15:30", 9, 6], ["16:15", 10, 4]];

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
