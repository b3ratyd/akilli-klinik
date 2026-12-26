// Akilli asistan: klinik durumunu yorumlar, oneri uretir ve yazili komutlari uygular
import { FLOORS, roomCost } from "./data.js";

const WORDS = {
  tr: {
    air: (n, v) => `${n}: hava ağırlaştı (${v} ppm)`, airDo: "Havalandır",
    empty: (n, v) => `Boş ${n} odada ışık açık, ayda ${v} boşa gidiyor`, emptyDo: "Kapat",
    heat: (v) => `Isıtmayı 21 °C'ye çekerseniz ayda ${v} tasarruf edersiniz`, heatDo: "21 °C yap",
    fine: "Her şey yolunda. Şu an yapılacak bir şey yok.",
    on: (n) => `${n}: ışık açıldı.`, off: (n) => `${n}: ışık kapatıldı.`, vent: (n) => `${n}: havalandırma başladı.`,
    temp: (n, v) => `${n}: hedef sıcaklık ${v} °C.`, locked: "Giriş kapısı kilitlendi.", opened: "Giriş kapısı açıldı.",
    cost: (h, l) => `Bu ayki ısıtma ${h}, aydınlatma ${l}.`, all: "Tüm odalar",
    unknown: "Bunu anlayamadım. Örnek: “ışıkları kapat” ya da “sıcaklığı 21 yap”.",
    status: (lit, n, co2) => `Şu an ${lit}/8 oda aydınlık · En ağır hava: ${n}, ${co2} ppm`,
  },
  en: {
    air: (n, v) => `${n}: the air is getting stuffy (${v} ppm)`, airDo: "Ventilate",
    empty: (n, v) => `Lights are on in ${n} empty rooms, wasting ${v} a month`, emptyDo: "Turn off",
    heat: (v) => `Lower the heating to 21 °C and save ${v} a month`, heatDo: "Set 21 °C",
    fine: "All good. Nothing needs your attention.",
    on: (n) => `${n}: lights on.`, off: (n) => `${n}: lights off.`, vent: (n) => `${n}: ventilating.`,
    temp: (n, v) => `${n}: target temperature ${v} °C.`, locked: "Entrance locked.", opened: "Entrance unlocked.",
    cost: (h, l) => `This month: heating ${h}, lighting ${l}.`, all: "All rooms",
    unknown: "I didn't get that. Try “turn off the lights” or “set temperature to 21”.",
    status: (lit, n, co2) => `Now ${lit}/8 rooms lit · Stuffiest: ${n}, ${co2} ppm`,
  },
};

const plain = (s) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function initAssistant({ state, lang, used, money, refresh, setDoor }) {
  const li = lang === "tr" ? 0 : 1, w = WORDS[lang];
  const rooms = () => state.rooms.flatMap((list, f) => list.map((room, r) => ({ room, f, r, name: FLOORS[f].rooms[r][li] })));
  const empty = () => rooms().filter((x) => x.room.on && !used(x.f, x.r));
  const sum = (key, list = rooms()) => list.reduce((s, x) => s + roomCost(x.room.target, x.room.on, x.room.level)[key], 0);

  const tips = () => {
    const out = [];
    rooms().filter((x) => x.room.co2 > 1000 && !x.room.vent).forEach((x) => out.push([w.air(x.name, Math.round(x.room.co2)), w.airDo, () => (x.room.vent = 6)]));
    const idle = empty();
    if (idle.length) out.push([w.empty(idle.length, money(sum("light", idle))), w.emptyDo, () => idle.forEach((x) => (x.room.on = false))]);
    const save = sum("heat") - rooms().reduce((s, x) => s + roomCost(Math.min(x.room.target, 21), false, 0).heat, 0);
    if (save > 0) out.push([w.heat(money(save)), w.heatDo, () => rooms().forEach((x) => (x.room.target = Math.min(x.room.target, 21)))]);
    return out;
  };

  const boxes = [...document.querySelectorAll("[data-assistant]")];
  const status = document.querySelector("[data-live-status]");
  let last = "";
  const paint = () => {
    if (status) {
      const worst = rooms().reduce((a, b) => (b.room.co2 > a.room.co2 ? b : a));
      status.textContent = w.status(rooms().filter((x) => x.room.on).length, worst.name, Math.round(worst.room.co2));
    }
    const list = tips();
    const key = list.map((t) => t[1] + t[0].replace(/\(\d+ ppm\)/, "")).join("|") || "-";
    if (key === last) return;
    last = key;
    boxes.forEach((box) => box.querySelector(".tips").replaceChildren(...(list.length ? list : [[w.fine]]).map(([label, action, run]) => {
      const item = document.createElement("li");
      item.append(Object.assign(document.createElement("span"), { textContent: label }));
      if (action) {
        const button = Object.assign(document.createElement("button"), { type: "button", className: "btn", textContent: action });
        button.addEventListener("click", () => { run(); refresh(); paint(); });
        item.append(button);
      }
      return item;
    })));
  };

  // Komut cozumleme: oda adi gecerse o oda, gecmezse tum odalar
  const run = (command) => {
    const c = plain(command);
    // Once tam oda adi; yoksa addaki ayirt edici bir sozcuk
    const names = (x) => FLOORS[x.f].rooms[x.r].map((n) => plain(n).replace(/ (odasi|room)\b/g, ""));
    let named = rooms().filter((x) => names(x).some((n) => c.replace(/ (odasi|room)\b/g, "").includes(n)));
    if (!named.length) named = rooms().filter((x) => names(x).some((n) => n.split(/[^a-z0-9]+/).some((part) => part.length > 2 && !["and", "area"].includes(part) && new RegExp("\\b" + part).test(c))));
    const target = named.length ? named : rooms();
    const who = named.length ? named.map((x) => x.name).join(", ") : w.all;
    const degree = Number(c.match(/\b(1[7-9]|2[0-8])\b/)?.[1]);
    if (/kilit|lock|kapi/.test(c)) { const open = /kilidi ac|unlock|kapiyi ac/.test(c); setDoor(open); return open ? w.opened : w.locked; }
    if (/gider|tasarruf|maliyet|cost|expense/.test(c)) return w.cost(money(sum("heat")), money(sum("light")));
    if (degree) { target.forEach((x) => (x.room.target = degree)); return w.temp(who, degree); }
    if (/havalandir|ventilat/.test(c)) { target.forEach((x) => (x.room.vent = 6)); return w.vent(who); }
    if (/isik|isig|lamba|light/.test(c)) {
      const off = /kapat|sondur|\boff\b/.test(c);
      if (!off && !/\bac\b|yak|\bon\b/.test(c)) return w.unknown;
      target.forEach((x) => (x.room.on = !off));
      return off ? w.off(who) : w.on(who);
    }
    return w.unknown;
  };
  boxes.forEach((box) => {
    const form = box.querySelector("form"), input = form.querySelector("input");
    const say = (command) => {
      if (!command.trim()) return input.focus();
      box.querySelector(".reply").textContent = run(command);
      refresh();
      paint();
    };
    form.addEventListener("submit", (e) => { e.preventDefault(); say(input.value); input.value = ""; });
    box.querySelectorAll("[data-try]").forEach((b) => b.addEventListener("click", () => say(b.textContent)));
  });
  paint();
  setInterval(paint, 2500);
}
