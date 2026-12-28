// Akilli asistan: klinik durumunu yorumlar, oneri uretir ve yazili komutlari uygular
import { FLOORS, DOCTORS, roomCost } from "./data.js";
import { number } from "./format.js";
import { plain } from "./ops.js";

const WORDS = {
  tr: {
    air: (n, v) => `${n}: hava ağırlaştı (${v} ppm)`, airDo: "Havalandır",
    empty: (n, v) => `${n} boş odada ışık açık, ayda ${v} boşa gidiyor`, emptyDo: "Kapat",
    heat: (v) => `Isıtmayı 21 °C'ye çekerseniz ayda ${v} tasarruf edersiniz`, heatDo: "21 °C yap",
    low: (n, list) => `${n} ürün alt sınırın altında: ${list}`, lowDo: "Sipariş ver", dirty: (n) => `Muayene sonrası temizlik bekliyor: ${n}`, dirtyDo: "Görevlendir",
    ordered: (n) => `Sipariş verildi: ${n}.`, noLow: "Eksik ürün yok, sipariş gerekmiyor.", received: (n) => `${n} sevkiyat teslim alındı, stok güncellendi.`, noShip: "Teslim alınacak sevkiyat yok.",
    cleaning: (n, p) => (p ? `${n}: temizlik ${p} adlı görevliye verildi.` : `${n}: temizlik listeye alındı, görevde temizlikçi yok.`), whichRoom: "Hangi oda? Örnek: “Bekleme alanını temizle”.",
    fine: "Her şey yolunda. Şu an yapılacak bir şey yok.",
    on: (n) => `${n}: ışık açıldı.`, off: (n) => `${n}: ışık kapatıldı.`, vent: (n) => `${n}: havalandırma başladı.`,
    temp: (n, v) => `${n}: hedef sıcaklık ${v} °C.`, locked: "Giriş kapısı kilitlendi.", opened: "Giriş kapısı açıldı.",
    cost: (h, l) => `Bu ayki ısıtma ${h}, aydınlatma ${l}.`, all: "Tüm odalar", dim: (n, v) => `${n}: ışık %${v} parlaklıkta.`, closed: "Klinik kapandı: ışıklar söndü, ısıtma 18 °C, giriş kilitli.", closedBut: "Klinik kapandı, giriş kilitli. Muayenesi süren odanın ışığı ve ısıtması açık kaldı.", ready: "Klinik açıldı: ışıklar yandı, hedef 22 °C, giriş açık.",
    room: (n, t, c, on) => `${n}: ${t} °C, ${c} ppm, ışık ${on ? "açık" : "kapalı"}.`, sum: (t, c, lit) => `Ortalama ${t} °C, ${c} ppm. ${lit}/8 odada ışık açık.`, busy: (n, list) => (n ? `${n} oda dolu: ${list}.` : "Şu an dolu oda yok."),
    offBut: (n) => `Işıklar kapatıldı. Muayenesi süren ${n} oda açık bırakıldı.`, still: (n) => `${n}: havalandırma durduruldu.`, range: "Hedef sıcaklık 17 ile 28 °C arasında olabilir.",
    people: (a, b) => `${a} hasta bekliyor, ${b} muayene sürüyor.`, doctors: (n) => `Kadroda ${n} uzman var.`, crew: (a, b) => `${b} personelden ${a} kişi şu an görevde.`,
    help: "Işık, sıcaklık, hava, kapı, temizlik ve sipariş işlerini yaparım. Örnek: “Muayene Odası 1 ışığını %40 yap”.",
    unknown: "Bunu anlayamadım. Örnek: “ışıkları kapat” ya da “sıcaklığı 21 yap”.",
    status: (lit, n, co2) => `Şu an ${lit}/8 oda aydınlık · En ağır hava: ${n}, ${co2} ppm`,
  },
  en: {
    air: (n, v) => `${n}: the air is getting stuffy (${v} ppm)`, airDo: "Ventilate",
    empty: (n, v) => `Lights are on in ${n} empty ${n === 1 ? "room" : "rooms"}, wasting ${v} a month`, emptyDo: "Turn off",
    heat: (v) => `Lower the heating to 21 °C and save ${v} a month`, heatDo: "Set 21 °C",
    low: (n, list) => `${n} ${n === 1 ? "item is below its" : "items are below their"} minimum: ${list}`, lowDo: "Order now", dirty: (n) => `Needs cleaning after an exam: ${n}`, dirtyDo: "Assign",
    ordered: (n) => `Order placed: ${n}.`, noLow: "Nothing is low, no order needed.", received: (n) => `${n} ${n === 1 ? "delivery" : "deliveries"} received, stock updated.`, noShip: "No delivery is waiting.",
    cleaning: (n, p) => (p ? `${n}: cleaning assigned to ${p}.` : `${n}: cleaning listed, but no cleaner is on duty.`), whichRoom: "Which room? Try “clean the waiting area”.",
    fine: "All good. Nothing needs your attention.",
    on: (n) => `${n}: lights on.`, off: (n) => `${n}: lights off.`, vent: (n) => `${n}: ventilating.`,
    temp: (n, v) => `${n}: target temperature ${v} °C.`, locked: "Entrance locked.", opened: "Entrance unlocked.",
    cost: (h, l) => `This month: heating ${h}, lighting ${l}.`, all: "All rooms", dim: (n, v) => `${n}: lights at ${v}%.`, closed: "Clinic closed: lights off, heating at 18 °C, entrance locked.", closedBut: "Clinic closed, entrance locked. Light and heating stay on where an exam is in progress.", ready: "Clinic open: lights on, target 22 °C, entrance unlocked.",
    room: (n, t, c, on) => `${n}: ${t} °C, ${c} ppm, light ${on ? "on" : "off"}.`, sum: (t, c, lit) => `Average ${t} °C, ${c} ppm. Lights on in ${lit}/8 rooms.`, busy: (n, list) => (n ? `In use: ${list}.` : "No room is in use right now."),
    offBut: (n) => `Lights off. ${n} ${n === 1 ? "room" : "rooms"} with an exam in progress stay lit.`, still: (n) => `${n}: ventilation stopped.`, range: "The target can be between 17 and 28 °C.",
    people: (a, b) => `${a} ${a === 1 ? "patient" : "patients"} waiting, ${b} in an exam.`, doctors: (n) => `There are ${n} specialists on the team.`, crew: (a, b) => `${a} of ${b} staff are on duty now.`,
    help: "I can handle lights, temperature, air, the door, cleaning and orders. Try “set Examination Room 1 lights to 40%”.",
    unknown: "I didn't get that. Try “turn off the lights” or “set temperature to 21”.",
    status: (lit, n, co2) => `Now ${lit}/8 rooms lit · Stuffiest: ${n}, ${co2} ppm`,
  },
};

export function initAssistant({ state, lang, used, money, refresh, setDoor, ops }) {
  const li = lang === "tr" ? 0 : 1, w = WORDS[lang];
  const rooms = () => state.rooms.flatMap((list, f) => list.map((room, r) => ({ room, f, r, name: FLOORS[f].rooms[r][li] })));
  const empty = () => rooms().filter((x) => x.room.on && !used(x.f, x.r));
  const sum = (key, list = rooms()) => list.reduce((s, x) => s + roomCost(x.room.target, x.room.on, x.room.level)[key], 0);

  const tips = () => {
    const out = [];
    rooms().filter((x) => x.room.co2 > 1000 && !x.room.vent).forEach((x) => out.push([w.air(x.name, number(Math.round(x.room.co2), lang)), w.airDo, () => (x.room.vent = 6)]));
    const low = ops.low();
    if (low.length) out.push([w.low(low.length, low.map((s) => s.name).join(", ")), w.lowDo, () => ops.order(low)]);
    const dirty = rooms().filter((x) => x.room.dirty && !x.room.clean && !used(x.f, x.r));
    if (dirty.length) out.push([w.dirty(dirty.map((x) => x.name).join(", ")), w.dirtyDo, () => dirty.forEach((x) => ops.clean(x.f, x.r))]);
    const idle = empty();
    if (idle.length) out.push([w.empty(idle.length, money(sum("light", idle))), w.emptyDo, () => idle.forEach((x) => (x.room.on = false))]);
    const save = sum("heat") - rooms().reduce((s, x) => s + roomCost(Math.min(x.room.target, 21), false, 0).heat, 0);
    if (save > 0) out.push([w.heat(money(save)), w.heatDo, () => rooms().forEach((x) => (x.room.target = Math.min(x.room.target, 21)))]);
    return out.slice(0, 4);
  };

  const boxes = [...document.querySelectorAll("[data-assistant]")];
  const status = document.querySelector("[data-live-status]");
  let last = "";
  const paint = () => {
    if (status) {
      const worst = rooms().reduce((a, b) => (b.room.co2 > a.room.co2 ? b : a));
      status.textContent = w.status(rooms().filter((x) => x.room.on).length, worst.name, number(Math.round(worst.room.co2), lang));
    }
    const list = tips();
    const key = list.map((t) => t[1] + t[0].replace(/\([\d.,]+ ppm\)/, "")).join("|") || "-";
    if (key === last) return boxes.forEach((box) => box.querySelectorAll(".tips span").forEach((el, n) => { if (list[n] && el.textContent !== list[n][0]) el.textContent = list[n][0]; }));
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
  const exam = (x) => state.busy.some(([f, r]) => f === x.f && r === x.r);
  const VERB = /\b(kapat|ac|yap|yak|sondur|kilitle|temizle|havalandir|turn|set|lock|unlock|open|close|clean|order|ventilate)|siparis/;
  const run = (command) => {
    const c = plain(command);
    // "Isiklari kapat ve kapiyi kilitle": her parcada bir is varsa sirayla yapilir
    const steps = c.split(/ ve | and |, | sonra | then /).filter((s) => s.trim());
    if (steps.length > 1 && steps.every((s) => VERB.test(s))) return steps.map(run).join(" ");
    // Once tam oda adi; yoksa addaki ayirt edici bir sozcuk
    const names = (x) => FLOORS[x.f].rooms[x.r].map((n) => plain(n).replace(/ (odasi|room)\b/g, ""));
    let named = rooms().filter((x) => names(x).some((n) => c.replace(/ (odasi|room)\b/g, "").includes(n)));
    if (!named.length) named = rooms().filter((x) => names(x).some((n) => n.split(/[^a-z0-9]+/).some((part) => part.length > 2 && !["and", "area"].includes(part) && new RegExp("\\b" + part).test(c))));
    const target = named.length ? named : rooms();
    const who = named.length ? named.map((x) => x.name).join(", ") : w.all;
    const lamp = /isik|isig|lamba|parlak|light|bright/.test(c), mean = (key) => target.reduce((n, x) => n + x.room[key], 0) / target.length;
    const share = lamp && Number(c.match(/(?:%|yuzde )\s*(\d{1,3})|\b(\d{1,3})\s*(?:%|percent)|\b(\d{2,3})\b/)?.slice(1).find(Boolean));
    const degree = !share && Number(c.match(/\b(1[7-9]|2[0-8])\b/)?.[1]);
    if (/teslim al|receive/.test(c)) { const n = ops.receiveAll(); return n ? w.received(n) : w.noShip; }
    if (/siparis|order/.test(c)) { const items = ops.find(c); if (!items.length) return w.noLow; ops.order(items); return w.ordered(items.map((s) => s.name).join(", ")); }
    const ask = /kac|ne kadar|how many|how much/.test(c) && !/oda|room|derece|degree|ppm/.test(c);
    const goods = ops.view().stock.filter((s) => s.words.some((x) => new RegExp("\\b" + x).test(c)));
    if (goods.length && (ask || /stok|stog|stock/.test(c))) return goods.map((s) => `${s.name}: ${s.qty} ${s.unit}`).join(", ") + ".";
    if (/stok|stog|stock/.test(c)) { const low = ops.low(); return low.length ? w.low(low.length, low.map((s) => s.name).join(", ")) + "." : w.noLow; }
    if (ask && /hasta|patient/.test(c)) return w.people(state.waiting, state.busy.length);
    if (ask && /doktor|uzman|doctor|specialist/.test(c)) return w.doctors(DOCTORS.filter((d) => !d.gone).length);
    if (ask && /personel|calisan|staff|people/.test(c)) { const team = ops.view().staff; return w.crew(team.filter((p, n) => ops.place(n)).length, team.filter((p) => !p.gone).length); }
    if (/temizl|temizle|clean/.test(c)) {
      const list = named.length ? named : rooms().filter((x) => x.room.dirty);
      if (!list.length) return w.whichRoom;
      const who = list.map((x) => ops.clean(x.f, x.r));
      return w.cleaning(list.map((x) => x.name).join(", "), who.find(Boolean));
    }
    if (/klinig?i? kapat|gunu bitir|kapanis|close the clinic|closing/.test(c)) { rooms().forEach((x) => { x.room.on = exam(x); x.room.target = exam(x) ? x.room.target : 18; }); setDoor(false); return state.busy.length ? w.closedBut : w.closed; }
    if (/klinig?i? ac|gunu basla|sabah acilis|open the clinic|morning/.test(c)) { rooms().forEach((x) => { x.room.on = true; x.room.target = 22; }); setDoor(true); return w.ready; }
    if (/kilit|lock|kapi(?!at|al)|door/.test(c)) { const open = /\bac\b|unlock|open/.test(c); setDoor(open); return open ? w.opened : w.locked; }
    if (/gider|tasarruf|maliyet|cost|expense/.test(c)) return w.cost(money(sum("heat")), money(sum("light")));
    if (/dolu|bos oda|\bbusy\b|in use|occupied/.test(c)) { const list = rooms().filter((x) => used(x.f, x.r)); return w.busy(list.length, list.map((x) => x.name).join(", ")); }
    if (share) { const v = Math.min(Math.max(Math.round(share / 5) * 5, 10), 100); target.forEach((x) => { x.room.on = true; x.room.level = v; }); return w.dim(who, v); }
    if (degree) { target.forEach((x) => (x.room.target = degree)); return w.temp(who, degree); }
    const step = /serin|sogut|sicak oldu|cok sicak|cooler|cool down|too hot/.test(c) ? -1 : /isit|usu|soguk oldu|cok soguk|warmer|warm up|too cold/.test(c) ? 1 : 0;
    if (step) { const v = Math.min(Math.max(Math.round(mean("target")) + step, 17), 28); target.forEach((x) => (x.room.target = v)); return w.temp(who, v); }
    if (/havalandir|havayi|ventilat|fresh air/.test(c)) { const stop = /kapat|durdur|stop|\boff\b/.test(c); target.forEach((x) => (x.room.vent = stop ? 0 : 6)); return stop ? w.still(who) : w.vent(who); }
    if (!lamp && /sicaklik|sicakligi|derece|isitma|temperature|degree|heating/.test(c) && /\d/.test(c.replace(/(odasi|room) \d/, ""))) return w.range;
    if (/kac|nasil|durum|nedir|how|what|status/.test(c) && !/yapabil|can you/.test(c)) { const t = mean("temp").toLocaleString(lang, { maximumFractionDigits: 1 }), a = Math.round(mean("co2")).toLocaleString(lang); return named.length === 1 ? w.room(who, t, a, named[0].room.on) : w.sum(t, a, rooms().filter((x) => x.room.on).length); }
    if (/merhaba|selam|yardim|yapabil|hello|\bhi\b|help|can you/.test(c)) return w.help;
    if (lamp) {
      const off = /kapat|sondur|\boff\b/.test(c);
      if (!off && !/\bac\b|yak|\bon\b/.test(c)) return w.unknown;
      // Hepsi kapatilirken muayenesi suren oda karanlikta kalmaz
      const kept = off && !named.length ? target.filter(exam) : [];
      target.forEach((x) => { if (!kept.includes(x)) x.room.on = !off; });
      return kept.length ? w.offBut(kept.length) : off ? w.off(who) : w.on(who);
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
