// Panel yonetimi: doktor, personel, hasta ve randevu ekleme/cikarma, doktor izni ve maasi.
// Kayitlar yalnizca bu sayfada durur; yenilenince ornek verilere donulur, hicbir yere gonderilmez.
import { FLOORS, DOCTORS, STAFF } from "./data.js";

const WORDS = {
  tr: {
    cancel: "İptal et", cancelled: "randevu iptal edildi", added: "randevu eklendi", registered: "hasta kaydedildi", hired: "kadroya eklendi", left: "kadrodan çıkarıldı", erased: "hasta kaydı silindi",
    newVisit: "Yeni randevu", newPatient: "Yeni hasta", newDoctor: "Yeni doktor", newStaff: "Yeni personel", patient: "Hasta", doctor: "Doktor", time: "Saat", name: "Ad soyad", age: "Yaş", complaint: "Şikâyet",
    field: "Uzmanlık", room: "Çalışacağı oda", shift: "Vardiya", exp: "Deneyim (yıl)", salary: "Aylık maaş (TL)", photo: "Fotoğraf (isteğe bağlı)", role: "Görev", insurance: "Sigorta", last: "Son ziyaret", fresh: "Yeni kayıt", file: "Hasta dosyası", year: "yıl", onDuty: "Görevde",
    addVisit: "Randevuyu ekle", addPatient: "Hastayı kaydet", addDoctor: "Doktoru ekle", addStaff: "Personeli ekle", close: "Vazgeç", missing: "İşaretli alanları kontrol edin.", twice: "Bu isimde bir hasta zaten kayıtlı.", years: "yaş",
    demo: "Bu bir demo: kayıt yalnızca bu ekranda durur, sayfa yenilenince silinir.", monitor: "Nabız ve tansiyon ilk ölçümden sonra monitöre eklenir.",
    room2: (r, t) => `Oda: ${r} (doktorun odası). ${t ? "İlk boş saat " + t + "." : "Bugün boş saati yok."}`, hours: (d, a, b) => `${d} için randevu saati ${a} ile ${b} arasında olmalı.`, full: (r, t, p) => `${r} o saatte dolu (${t}, ${p}). Muayeneler arasında 45 dakika gerekir.`, same: (t) => `Bu hastanın ${t} için başka bir randevusu var.`, away: (d) => `${d} bugün izinli.`,
    leave: "İzne ayır", back: "Göreve al", onLeave: "İzinli", raise: "Maaşı artır", cut: "Maaşı azalt", dismiss: "Kadrodan çıkar", erase: "Kaydı sil", nobody: "Atanacak",
    askOut: (n) => `${n} kadrodan çıkarılsın mı?`, askErase: (n) => `${n} adlı hastanın kaydı silinsin mi?`, visits: (n) => (n ? `Bekleyen ${n} randevusu iptal edilir.` : "Bekleyen randevusu yok."), tasks: "Üzerindeki temizlik görevleri başka bir görevliye geçer.", inExam: "Şu anda muayenede. Önce muayeneyi bitirin.",
  },
  en: {
    cancel: "Cancel", cancelled: "appointment cancelled", added: "appointment added", registered: "patient registered", hired: "added to the team", left: "removed from the team", erased: "patient record deleted",
    newVisit: "New appointment", newPatient: "New patient", newDoctor: "New doctor", newStaff: "New staff member", patient: "Patient", doctor: "Doctor", time: "Time", name: "Full name", age: "Age", complaint: "Complaint",
    field: "Specialty", room: "Room", shift: "Shift", exp: "Experience (years)", salary: "Monthly salary (TRY)", photo: "Photo (optional)", role: "Role", insurance: "Insurance", last: "Last visit", fresh: "New record", file: "Patient file", year: "years", onDuty: "On duty",
    addVisit: "Add appointment", addPatient: "Save patient", addDoctor: "Add doctor", addStaff: "Add staff member", close: "Cancel", missing: "Please check the marked fields.", twice: "A patient with this name is already registered.", years: "years old",
    demo: "This is a demo: the record stays on this screen only and is cleared when you reload.", monitor: "Pulse and blood pressure join the monitor after the first reading.",
    room2: (r, t) => `Room: ${r} (the doctor’s room). ${t ? "First free time " + t + "." : "No free time today."}`, hours: (d, a, b) => `Appointments with ${d} must be between ${a} and ${b}.`, full: (r, t, p) => `${r} is taken then (${t}, ${p}). Exams need 45 minutes between them.`, same: (t) => `This patient already has an appointment at ${t}.`, away: (d) => `${d} is on leave today.`,
    leave: "Put on leave", back: "Back on duty", onLeave: "On leave", raise: "Raise salary", cut: "Lower salary", dismiss: "Remove from team", erase: "Delete record", nobody: "To be assigned",
    askOut: (n) => `Remove ${n} from the team?`, askErase: (n) => `Delete the record of ${n}?`, visits: (n) => (n ? `Waiting appointments to be cancelled: ${n}.` : "No waiting appointments."), tasks: "Open cleaning tasks pass to another cleaner.", inExam: "Currently in an examination. Finish it first.",
  },
};
const SHIFTS = ["09:00–13:30", "13:30–18:00", "09:00–18:00"], TOP_PAY = 300000, EXAM = 45;
const mins = (s) => s.split(":").reduce((h, m) => h * 60 + Number(m), 0), hm = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const one = (s, root = document) => root.querySelector(s);
const all = (s, root = document) => [...root.querySelectorAll(s)];
// "Dr." unvani bas harflere katilmaz
export const letters = (name) => name.replace(/^Dr\.?\s+/i, "").split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toLocaleUpperCase("tr");
const initials = (name, cls = "face small") => { const n = el("span", { className: cls + " initials", textContent: letters(name) }); n.setAttribute("aria-hidden", "true"); return n; };
const facts = (pairs) => el("dl", {}, ...pairs.map(([k, v]) => el("div", {}, el("dt", { textContent: k }), el("dd", { textContent: v }))));

export function initManage({ lang, money, log, visits, bindVisit, refresh, update, ledger, ops, state, syncPeople }) {
  const i = lang === "tr" ? 0 : 1, w = WORDS[lang];
  const doctors = all("[data-doctor]").map((badge) => badge.closest("li")), crew = all("[data-staff]");
  const view = (child) => child.closest(".view");
  const visitList = one(".rows", view(visits[0]));
  const patientList = one(".people", view(one("[data-patient]")));
  const nameOf = (card) => one("h3, h4", card).textContent;
  const changed = () => { fill(); refresh(); update(); syncPeople(); };
  // Sonuc, bolum basligindaki canli satirda okunur ve olay gunlugune dusur
  const tell = (kind, message) => { one(`[data-add="${kind}"]`).closest(".viewhead").querySelector("[role=status]").textContent = message + "."; log(message); };

  /* ---------- Pencereler ---------- */
  const sheet = (title, ...body) => {
    const head = el("h2", { textContent: title, id: "modal-" + document.querySelectorAll(".modal").length }), box = el("dialog", { className: "modal" }, head, ...body);
    box.setAttribute("aria-labelledby", head.id);
    box.addEventListener("click", (e) => { if (e.target === box) box.close(); }); // disina dokununca kapanir
    document.body.append(box);
    return box;
  };
  const quit = (box) => { const b = el("button", { className: "btn btn--ghost", type: "button", textContent: w.close }); b.addEventListener("click", () => box().close()); return b; };
  // Form penceresi: hatali alan isaretlenir ve odaklanir. done() yazi dondururse uyari olarak gosterilir
  const form = (kind, title, fields, submit, done, hint = w.demo) => {
    const note = el("p", { className: "reply" }), info = el("p", { className: "hint", textContent: hint });
    note.setAttribute("role", "alert");
    const node = el("form", { className: "adder", noValidate: true },
      ...fields.map(([id, label, control]) => el("div", {}, el("label", { htmlFor: id, textContent: label }), Object.assign(control, { id, required: control.type !== "file" }))),
      note, info, el("div", { className: "acts" }, el("button", { className: "btn", type: "submit", textContent: submit }), quit(() => box)));
    const box = sheet(title, node);
    const controls = fields.map((f) => f[2]), good = (c) => c.checkValidity() && (c.type === "file" || !!c.value.trim());
    const mark = (c) => { if (good(c)) c.removeAttribute("aria-invalid"); else c.setAttribute("aria-invalid", "true"); };
    node.addEventListener("input", (e) => { if (e.target.hasAttribute("aria-invalid")) mark(e.target); note.textContent = ""; });
    node.addEventListener("submit", (e) => {
      e.preventDefault();
      controls.forEach(mark);
      const wrong = controls.find((c) => !good(c));
      if (wrong) { note.textContent = w.missing; wrong.focus(); return; }
      const problem = done(controls.map((c) => (c.type === "file" ? c.files[0] : c.value.trim())));
      if (problem) { note.textContent = problem; return; }
      node.reset();
      box.close();
    });
    one(`[data-add="${kind}"]`).addEventListener("click", () => { note.textContent = ""; controls.forEach((c) => c.removeAttribute("aria-invalid")); box.showModal(); box.dispatchEvent(new Event("ready")); });
    return { box, info };
  };
  // Onay penceresi: engel varsa yalnizca nedeni yazar
  const askText = el("p"), askYes = el("button", { className: "btn", type: "button" }), ask = sheet(w.dismiss, askText, el("div", { className: "acts" }, askYes, quit(() => ask)));
  let confirmed = null;
  askYes.addEventListener("click", () => { ask.close(); confirmed?.(); });
  const confirm = (title, text, label, run) => { one("h2", ask).textContent = title; askText.textContent = text; askYes.hidden = !run; askYes.textContent = label; confirmed = run; ask.showModal(); };

  const field = (props = {}) => el("input", { autocomplete: "off", ...props });
  const select = (options) => el("select", {}, ...options.map(([value, text]) => new Option(text, value)));
  const outButton = (text, name, run) => { const b = el("button", { className: "btn btn--ghost btn--out", type: "button", textContent: text }); b.setAttribute("aria-label", `${text}: ${name}`); b.addEventListener("click", run); return b; };
  // Son kisi silinemez: bolum bos kalmasin
  const keepOne = (cards) => { const left = cards.filter((c) => !c.hasAttribute("data-gone")); cards.forEach((c) => { const b = one(".btn--out", c); if (b) b.disabled = left.length < 2; }); };
  const hide = (card) => { card.hidden = true; card.dataset.gone = ""; }; // sira numaralari bozulmasin diye ogeler gizlenir

  /* ---------- Randevular ---------- */
  const patientSelect = el("select"), doctorSelect = el("select"), patientDoctor = el("select");
  const patientCards = () => all("[data-patient]:not([data-gone])", patientList);
  const fill = () => {
    const keep = (box, options) => { const old = box.value; box.replaceChildren(...options); if (options.some((o) => o.value === old)) box.value = old; };
    const team = () => DOCTORS.flatMap((d, n) => (d.gone ? [] : [new Option(d[0], n)]));
    keep(patientSelect, patientCards().map((c) => new Option(nameOf(c), nameOf(c))));
    keep(doctorSelect, team()); keep(patientDoctor, team());
    keepOne(doctors); keepOne(crew); keepOne(all("[data-patient]", patientList));
    document.getElementById("stat-total").textContent = visits.length;
  };
  const cancelVisit = (visit) => { visits.splice(visits.indexOf(visit), 1); visit.remove(); };
  // Ayrilan kisinin bekleyen randevulari iptal olur; tamamlananlar listede kalir ama gun canlandirmasina katilmaz
  const release = (list) => list.forEach((v) => { if (v.dataset.status === "waiting") cancelVisit(v); else v.dataset.past = ""; });
  const waiting = (list) => list.filter((v) => v.dataset.status === "waiting").length;

  const addCancel = (visit) => {
    const button = el("button", { className: "btn btn--ghost cancel", type: "button", textContent: w.cancel });
    button.setAttribute("aria-label", `${w.cancel}: ${nameOf(visit)}`);
    button.addEventListener("click", () => { cancelVisit(visit); tell("visit", nameOf(visit) + ": " + w.cancelled); changed(); });
    visit.append(button);
  };
  const template = visits[0].cloneNode(true);
  visits.forEach(addCancel);

  // Randevu kurallari: doktor gorevde olmali, muayene vardiyaya sigmali, oda ve hasta o saatte bos olmali
  const clash = (doc, time, name) => {
    const [who, , f, r, , shift] = DOCTORS[doc], [a, b] = shift.split("–").map(mins), t = mins(time), at = (v) => one(".time", v).textContent;
    if (one(`[data-doctor="${doc}"]`).hasAttribute("data-leave")) return w.away(who);
    if (t < a || t + EXAM > b) return w.hours(who, hm(a), hm(b - EXAM));
    const near = visits.filter((v) => v.dataset.status !== "done" && Math.abs(mins(at(v)) - t) < EXAM), taken = near.find((v) => v.dataset.at === `${f}-${r}`), twice = near.find((v) => nameOf(v) === name);
    return taken ? w.full(FLOORS[f].rooms[r][i], at(taken), nameOf(taken)) : twice ? w.same(at(twice)) : "";
  };
  const timeBox = field({ type: "time" });
  const advise = () => {
    const doc = doctorSelect.value, [, , f, r, , shift] = DOCTORS[doc], [a, b] = shift.split("–").map(mins);
    let t = Math.max(a, Math.ceil(state.clock / 15) * 15);
    while (t + EXAM <= b && clash(doc, hm(t), patientSelect.value)) t += 15;
    const free = t + EXAM <= b ? hm(t) : "";
    timeBox.value = free;
    booking.info.textContent = `${w.room2(FLOORS[f].rooms[r][i], free)} ${w.demo}`;
  };
  // Hasta secilince kendi doktoru onerilir
  const own = () => { const doc = patientCards().find((c) => nameOf(c) === patientSelect.value)?.dataset.with; if (doc && !DOCTORS[doc].gone) doctorSelect.value = doc; advise(); };
  patientSelect.addEventListener("change", own); doctorSelect.addEventListener("change", advise);

  const booking = form("visit", w.newVisit, [["v-patient", w.patient, patientSelect], ["v-doctor", w.doctor, doctorSelect], ["v-time", w.time, timeBox]], w.addVisit, ([name, doc, time]) => {
    const problem = clash(doc, time, name);
    if (problem) return problem;
    const card = patientCards().find((c) => nameOf(c) === name), [who, , f, r] = DOCTORS[doc], row = template.cloneNode(true), photo = one("img", card);
    Object.assign(row.dataset, { doc, at: `${f}-${r}`, status: "waiting" });
    one(".time", row).textContent = time;
    one(".face", row).replaceWith(photo ? Object.assign(photo.cloneNode(), { className: "face small" }) : initials(name));
    one("h3", row).textContent = name;
    one(".muted", row).textContent = [card.dataset.complaint, who, FLOORS[f].rooms[r][i]].join(", ");
    visitList.insertBefore(row, visits.find((v) => one(".time", v).textContent > time) ?? null);
    visits.push(row);
    visits.sort((a, b) => one(".time", a).textContent.localeCompare(one(".time", b).textContent));
    bindVisit(row);
    addCancel(row);
    tell("visit", `${name}: ${w.added} (${time}, ${FLOORS[f].rooms[r][i]})`);
    changed();
  });
  booking.box.addEventListener("ready", own);

  /* ---------- Hastalar ---------- */
  const erasable = (card) => {
    const name = nameOf(card), mine = () => visits.filter((v) => nameOf(v) === name);
    card.append(el("div", { className: "manage" }, outButton(w.erase, name, () => {
      const busy = mine().some((v) => v.dataset.status === "busy");
      confirm(w.askErase(name), busy ? w.inExam : w.visits(waiting(mine())), w.erase, busy ? null : () => { release(mine()); hide(card); tell("patient", name + ": " + w.erased); changed(); });
    })));
  };
  all("[data-patient]", patientList).forEach(erasable);

  form("patient", w.newPatient, [["p-name", w.name, field({ maxLength: 40 })], ["p-age", w.age, field({ type: "number", min: 0, max: 120 })], ["p-complaint", w.complaint, field({ maxLength: 60 })], ["p-doctor", w.doctor, patientDoctor], ["p-insurance", w.insurance, select((i ? ["Public", "Private"] : ["SGK", "Özel"]).map((x) => [x, x]))]], w.addPatient, ([name, age, complaint, doc, insurance]) => {
    if (patientCards().some((c) => nameOf(c).toLocaleLowerCase("tr") === name.toLocaleLowerCase("tr"))) return w.twice;
    const card = el("li", { className: "card" }, initials(name, "face"), el("h3", { textContent: name }), el("p", { className: "muted", textContent: `${age} ${w.years}, ${complaint}` }),
      el("details", {}, el("summary", { textContent: w.file }), facts([[w.complaint, complaint], [w.doctor, DOCTORS[doc][0]], [w.insurance, insurance], [w.last, w.fresh]])));
    Object.assign(card.dataset, { patient: "", fresh: "", complaint, with: doc });
    erasable(card);
    patientList.prepend(card);
    tell("patient", name + ": " + w.registered);
    changed();
  }, `${w.monitor} ${w.demo}`);

  /* ---------- Doktorlar ---------- */
  const bars = all("#doctor-pay li"), blank = doctors[0].cloneNode(true);
  const equip = (card, n) => {
    const badge = one("[data-doctor]", card), shown = one("dl dd", card), name = nameOf(card), mine = () => visits.filter((v) => Number(v.dataset.doc) === n);
    const pay = (delta) => {
      const old = DOCTORS[n].pay ?? DOCTORS[n][4], next = Math.min(Math.max(old + delta, 0), TOP_PAY);
      DOCTORS[n].pay = one("meter", bars[n]).value = next;
      ledger.doctors += next - old;
      shown.textContent = one("strong", bars[n]).textContent = money(next);
      log(name + ": " + money(next));
      update();
    };
    const button = (text, label, run) => {
      const b = el("button", { className: "btn btn--ghost", type: "button", textContent: text });
      if (label) b.setAttribute("aria-label", `${text} ${label}: ${name}`);
      b.addEventListener("click", run);
      return b;
    };
    const leave = button(w.leave, null, () => {
      const off = badge.toggleAttribute("data-leave");
      leave.textContent = off ? w.back : w.leave;
      log(name + ": " + (off ? w.onLeave : w.back));
      refresh();
    });
    const out = outButton(w.dismiss, name, () => {
      const busy = mine().some((v) => v.dataset.status === "busy");
      confirm(w.askOut(name), busy ? w.inExam : w.visits(waiting(mine())), w.dismiss, busy ? null : () => {
        release(mine());
        DOCTORS[n].gone = true;
        ledger.doctors -= DOCTORS[n].pay ?? DOCTORS[n][4];
        hide(card); bars[n].hidden = true;
        all("[data-patient] details dd").forEach((dd) => { if (dd.textContent === name) dd.textContent = w.nobody; });
        tell("doctor", name + ": " + w.left);
        changed();
      });
    });
    badge.dataset.leaveText = w.onLeave;
    card.append(el("div", { className: "manage" }, leave, button("− ₺5.000", w.cut, () => pay(-5000)), button("+ ₺5.000", w.raise, () => pay(5000)), out));
  };
  doctors.forEach(equip);

  const rooms = DOCTORS.map((d) => `${d[2]}-${d[3]}`).filter((at, n, list) => list.indexOf(at) === n).map((at) => { const [f, r] = at.split("-"); return [at, `${FLOORS[f].short[i]}, ${FLOORS[f].rooms[r][i]}`]; });
  form("doctor", w.newDoctor, [["d-name", w.name, field({ maxLength: 40 })], ["d-field", w.field, field({ maxLength: 40 })], ["d-room", w.room, select(rooms)], ["d-shift", w.shift, select(SHIFTS.map((s) => [s, s]))], ["d-exp", w.exp, field({ type: "number", min: 0, max: 60 })], ["d-pay", w.salary, field({ type: "number", min: 0, max: TOP_PAY, step: 1000, value: 150000 })], ["d-photo", w.photo, field({ type: "file", accept: "image/*" })]], w.addDoctor, ([name, skill, at, shift, years, salary, photo]) => {
    const n = DOCTORS.length, [f, r] = at.split("-").map(Number), pay = Number(salary), card = blank.cloneNode(true), bar = bars[0].cloneNode(true);
    const who = [name, [skill, skill], f, r, pay, shift, Number(years)];
    if (photo?.type.startsWith("image/")) who.photo = URL.createObjectURL(photo); // gorsel cihazda kalir
    DOCTORS.push(who);
    card.dataset.at = at;
    one(".face", card).replaceWith(who.photo ? el("img", { className: "face", src: who.photo, alt: name }) : initials(name, "face"));
    one("h3", card).textContent = name;
    one(".muted", card).textContent = skill;
    one("[data-doctor]", card).dataset.doctor = n;
    all("dd", card).forEach((dd, k) => (dd.textContent = [money(pay), shift, `${years} ${w.year}`, rooms.find((x) => x[0] === at)[1]][k]));
    one("span", bar).textContent = name; one("strong", bar).textContent = money(pay);
    one("meter", bar).value = pay; one("meter", bar).setAttribute("aria-label", name); bar.hidden = false;
    bars[0].parentElement.append(bar); bars.push(bar);
    doctors[0].parentElement.append(card); doctors.push(card);
    ledger.doctors += pay;
    equip(card, n);
    tell("doctor", name + ": " + w.hired);
    changed();
  });

  /* ---------- Personel ---------- */
  const enlist = (card, n) => one(".acts", card).append(outButton(w.dismiss, nameOf(card), () => {
    const name = nameOf(card);
    confirm(w.askOut(name), STAFF[n][2] === "clean" ? w.tasks : "", w.dismiss, () => { ops.dismiss(n); hide(card); tell("staff", name + ": " + w.left); changed(); });
  }));
  const plate = crew[0].cloneNode(true);
  crew.forEach(enlist);
  const jobs = STAFF.filter((p, n) => STAFF.findIndex((q) => q[2] === p[2]) === n); // her gorevin ilk ornegi ad ve calisma yerini verir
  form("staff", w.newStaff, [["s-name", w.name, field({ maxLength: 40 })], ["s-role", w.role, select(jobs.map((p) => [p[2], p[1][i]]))], ["s-shift", w.shift, select(STAFF.map((p) => p[3]).filter((s, n, list) => list.indexOf(s) === n).sort().map((s) => [s, s]))], ["s-pay", w.salary, field({ type: "number", min: 0, max: TOP_PAY, step: 500, value: 40000 })]], w.addStaff, ([name, kind, shift, salary]) => {
    const [, role, , , , home] = jobs.find((p) => p[2] === kind), n = STAFF.length, card = plate.cloneNode(true);
    one(".face", card).replaceWith(initials(name, "face"));
    one("h4", card).textContent = name;
    one(".muted", card).textContent = role[i];
    one(".sr", card).textContent = ": " + name;
    all("dd", card).forEach((dd, k) => (dd.textContent = [shift, money(Number(salary)), FLOORS[home[0]].rooms[home[1]][i]][k]));
    crew[0].parentElement.append(card); crew.push(card);
    ops.hire([name, role, kind, shift, Number(salary), home], card, n);
    enlist(card, n);
    tell("staff", name + ": " + w.hired);
    changed();
  });

  fill();
}
