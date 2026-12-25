// Temsili klinik verileri (hem build hem tarayici kullanir)
export const FLOORS = [
  { tr: "Zemin · Karşılama ve Muayene", en: "Ground · Welcome & Consulting", short: ["Zemin", "Ground"], rooms: [["Karşılama", "Welcome"], ["Muayene 1", "Room 1"], ["Bekleme", "Lounge"], ["Muayene 2", "Room 2"]] },
  { tr: "1. Kat · Bakım ve Yönetim", en: "Floor 1 · Care & Management", short: ["1. Kat", "Floor 1"], rooms: [["Muayene 3", "Room 3"], ["Beslenme", "Nutrition"], ["Yönetim", "Management"], ["Dinlenme", "Staff room"]] },
];

// [ad, brans(tr,en), kat, oda, maas TL, vardiya, deneyim yili]
export const DOCTORS = [
  ["Dr. Elif Aksoy", ["Dahiliye", "Internal medicine"], 0, 1, 185000, "09:00–17:00", 11],
  ["Dr. Mert Demir", ["Aile hekimliği", "Family medicine"], 0, 3, 160000, "09:00–17:00", 7],
  ["Dr. Selin Kurt", ["Dermatoloji", "Dermatology"], 1, 0, 210000, "10:00–18:00", 14],
  ["Dyt. Can Yıldız", ["Beslenme ve diyet", "Nutrition"], 1, 1, 115000, "10:00–18:00", 9],
];

// [ad, yas, kan grubu, sikayet(tr,en), son ziyaret, doktor, sigorta(tr,en), nabiz, tansiyon]
export const PATIENTS = [
  ["Ayşe K.", 34, "A Rh+", ["Halsizlik", "Fatigue"], "12.12.2026", 0, ["SGK", "Public"], 76, "118/76"],
  ["Mehmet T.", 58, "0 Rh+", ["Kilo kontrolü", "Weight management"], "03.12.2026", 2, ["Özel", "Private"], 88, "146/94"],
  ["Zeynep A.", 27, "B Rh−", ["Baş ağrısı", "Headache"], "21.11.2026", 1, ["SGK", "Public"], 72, "112/70"],
  ["Ali R.", 45, "AB Rh+", ["Cilt kontrolü", "Skin check"], "15.11.2026", 3, ["Özel", "Private"], 91, "134/86"],
  ["Fatma D.", 62, "A Rh−", ["Şeker takibi", "Diabetes follow-up"], "02.11.2026", 0, ["SGK", "Public"], 80, "128/82"],
  ["Emre S.", 31, "0 Rh−", ["Genel kontrol", "General check-up"], "28.10.2026", 0, ["Özel", "Private"], 70, "120/78"],
];

// [saat, hasta sirasi, doktor sirasi]
export const VISITS = [["09:00", 0, 0], ["09:30", 1, 3], ["10:15", 2, 1], ["11:00", 3, 2], ["11:45", 5, 0], ["13:30", 4, 1]];
