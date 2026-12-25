// Temsili klinik verileri (hem build hem tarayici kullanir)
export const FLOORS = [
  { tr: "Zemin · Kabul ve Acil", en: "Ground · Reception & ER", short: ["Zemin", "Ground"], rooms: [["Kabul", "Reception"], ["Acil", "Emergency"], ["Bekleme", "Waiting"], ["Eczane", "Pharmacy"]] },
  { tr: "1. Kat · Dahiliye", en: "Floor 1 · Internal Medicine", short: ["1. Kat", "Floor 1"], rooms: [["Muayene 1", "Exam 1"], ["Muayene 2", "Exam 2"], ["Bekleme", "Waiting"], ["Laboratuvar", "Laboratory"]] },
  { tr: "2. Kat · Kardiyoloji", en: "Floor 2 · Cardiology", short: ["2. Kat", "Floor 2"], rooms: [["Kardiyoloji", "Cardiology"], ["EKG", "ECG"], ["Bekleme", "Waiting"], ["Eko", "Echo"]] },
  { tr: "3. Kat · Yönetim", en: "Floor 3 · Management", short: ["3. Kat", "Floor 3"], rooms: [["Başhekim", "Chief"], ["Toplantı", "Meeting"], ["Muhasebe", "Accounts"], ["Dinlenme", "Lounge"]] },
];

// [ad, brans(tr,en), kat, oda, maas TL, vardiya, deneyim yili]
export const DOCTORS = [
  ["Dr. Elif Aksoy", ["Dahiliye", "Internal medicine"], 1, 0, 185000, "08:00–16:00", 11],
  ["Dr. Mert Demir", ["Aile hekimliği", "Family medicine"], 1, 1, 160000, "09:00–17:00", 7],
  ["Dr. Selin Kurt", ["Kardiyoloji", "Cardiology"], 2, 0, 240000, "08:30–16:30", 14],
  ["Dr. Can Yıldız", ["Kardiyoloji", "Cardiology"], 2, 3, 215000, "10:00–18:00", 9],
  ["Dr. Aylin Şahin", ["Acil tıp", "Emergency medicine"], 0, 1, 205000, "08:00–20:00", 8],
  ["Dr. Burak Ersoy", ["Başhekim", "Chief physician"], 3, 0, 290000, "09:00–18:00", 21],
];

// [ad, yas, kan grubu, sikayet(tr,en), son ziyaret, doktor, sigorta(tr,en), nabiz, tansiyon]
export const PATIENTS = [
  ["Ayşe K.", 34, "A Rh+", ["Halsizlik", "Fatigue"], "12.12.2026", 0, ["SGK", "Public"], 76, "118/76"],
  ["Mehmet T.", 58, "0 Rh+", ["Yüksek tansiyon", "High blood pressure"], "03.12.2026", 2, ["Özel", "Private"], 88, "146/94"],
  ["Zeynep A.", 27, "B Rh−", ["Baş ağrısı", "Headache"], "21.11.2026", 1, ["SGK", "Public"], 72, "112/70"],
  ["Ali R.", 45, "AB Rh+", ["Göğüs ağrısı", "Chest pain"], "15.11.2026", 3, ["Özel", "Private"], 91, "134/86"],
  ["Fatma D.", 62, "A Rh−", ["Şeker takibi", "Diabetes follow-up"], "02.11.2026", 0, ["SGK", "Public"], 80, "128/82"],
  ["Emre S.", 31, "0 Rh−", ["Bilek burkulması", "Sprained wrist"], "28.10.2026", 4, ["Özel", "Private"], 70, "120/78"],
];

// [saat, hasta sirasi, doktor sirasi]
export const VISITS = [["09:00", 0, 0], ["09:30", 1, 2], ["10:15", 2, 1], ["11:00", 3, 3], ["11:45", 5, 4], ["13:30", 4, 0]];
