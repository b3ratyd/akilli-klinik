// Panel yonetimi: randevu ekle/iptal, hasta kaydi, doktor izni ve maasi (veriler sayfa yenilenince sifirlanir)
const WORDS = {
  tr: {
    cancel: "İptal et", cancelled: "randevu iptal edildi", added: "randevu eklendi", registered: "hasta kaydedildi",
    newVisit: "Yeni randevu", newPatient: "Yeni hasta", patient: "Hasta", doctor: "Doktor", time: "Saat", name: "Ad soyad", age: "Yaş", complaint: "Şikâyet",
    addVisit: "Randevu ekle", addPatient: "Hastayı kaydet", missing: "Lütfen tüm alanları doldurun.", years: "yaş",
    leave: "İzne ayır", back: "Göreve al", onLeave: "İzinli", raise: "Maaşı artır", cut: "Maaşı azalt",
  },
  en: {
    cancel: "Cancel", cancelled: "appointment cancelled", added: "appointment added", registered: "patient registered",
    newVisit: "New appointment", newPatient: "New patient", patient: "Patient", doctor: "Doctor", time: "Time", name: "Full name", age: "Age", complaint: "Complaint",
    addVisit: "Add appointment", addPatient: "Save patient", missing: "Please fill in every field.", years: "years old",
    leave: "Put on leave", back: "Back on duty", onLeave: "On leave", raise: "Raise salary", cut: "Lower salary",
  },
};

const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const all = (s, root = document) => [...root.querySelectorAll(s)];
const initials = (name) => el("span", { className: "face small initials", textContent: name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toLocaleUpperCase("tr") });

export function initManage({ lang, money, log, visits, bindVisit, refresh, update }) {
  const w = WORDS[lang];
  const doctors = all("[data-doctor]").map((badge) => badge.closest("li"));
  const view = (child) => child.closest(".view");
  const visitList = view(visits[0]).querySelector(".rows");
  const patientList = view(document.querySelector("[data-patient]")).querySelector(".people");

  // Form: etiketli alanlar, bos gonderimde uyari
  const form = (title, fields, submit, done) => {
    const note = el("p", { className: "reply" });
    note.setAttribute("role", "status");
    const node = el("form", { className: "card adder", noValidate: true }, el("h3", { textContent: title }),
      ...fields.map(([id, label, control]) => el("div", {}, el("label", { htmlFor: id, textContent: label }), Object.assign(control, { id, required: true }))),
      el("button", { className: "btn", type: "submit", textContent: submit }), note);
    node.addEventListener("submit", (e) => {
      e.preventDefault();
      const values = fields.map((f) => f[2].value.trim());
      if (values.some((v) => !v) || !node.checkValidity()) return (note.textContent = w.missing);
      note.textContent = done(values);
      update();
    });
    return node;
  };

  // Randevular
  const patientSelect = el("select");
  const doctorSelect = el("select");
  const names = () => all("[data-patient] h3", patientList).map((h) => h.textContent);
  const fillPatients = () => patientSelect.replaceChildren(...names().map((n) => new Option(n, n)));
  doctorSelect.replaceChildren(...doctors.map((d, n) => new Option(d.querySelector("h3").textContent, n)));
  fillPatients();
  const total = () => (document.getElementById("stat-total").textContent = visits.length);

  const addCancel = (visit) => {
    const button = el("button", { className: "btn btn--ghost cancel", type: "button", textContent: w.cancel });
    button.addEventListener("click", () => {
      log(visit.querySelector("h3").textContent + ": " + w.cancelled);
      visits.splice(visits.indexOf(visit), 1);
      visit.remove();
      total();
      refresh();
      update();
    });
    visit.append(button);
  };
  const template = visits[0].cloneNode(true);
  visits.forEach(addCancel);

  const newVisit = form(w.newVisit, [["v-patient", w.patient, patientSelect], ["v-doctor", w.doctor, doctorSelect], ["v-time", w.time, el("input", { type: "time", value: "17:00" })]], w.addVisit, ([name, doc, time]) => {
    const card = all("[data-patient]", patientList).find((c) => c.querySelector("h3").textContent === name);
        const doctor = doctors[doc];
    const row = template.cloneNode(true);
    const room = doctor.querySelector("dl div:last-child dd").textContent;
    row.dataset.doc = doc;
    row.dataset.at = doctor.dataset.at;
    row.dataset.status = "waiting";
    row.querySelector(".time").textContent = time;
    row.querySelector(".face").replaceWith(card.querySelector("img") ? Object.assign(card.querySelector("img").cloneNode(), { className: "face small" }) : initials(name));
    row.querySelector("h3").textContent = name;
    row.querySelector(".muted").textContent = [card.dataset.complaint || card.querySelector(".muted").textContent.split(" · ")[1], doctor.querySelector("h3").textContent, room].join(" · ");
    visitList.insertBefore(row, visits.find((v) => v.querySelector(".time").textContent > time)?.closest("li") ?? null);
    visits.push(row);
    visits.sort((a, b) => a.querySelector(".time").textContent.localeCompare(b.querySelector(".time").textContent));
    bindVisit(row);
    addCancel(row);
    total();
    refresh();
    log(name + ": " + w.added + " (" + time + ")");
    return name + ": " + w.added + ".";
  });
  visitList.before(newVisit);

  // Hasta kaydi
  const newPatient = form(w.newPatient, [["p-name", w.name, el("input", { autocomplete: "off", maxLength: 40 })], ["p-age", w.age, el("input", { type: "number", min: 0, max: 120 })], ["p-complaint", w.complaint, el("input", { autocomplete: "off", maxLength: 60 })]], w.addPatient, ([name, age, complaint]) => {
    const card = el("li", { className: "card" }, Object.assign(initials(name), { className: "face initials" }), el("h3", { textContent: name }), el("p", { className: "muted", textContent: `${age} ${w.years} · ${complaint}` }));
    card.dataset.patient = "";
    card.dataset.complaint = complaint;
    patientList.prepend(card);
    fillPatients();
    newPatient.reset();
    log(name + ": " + w.registered);
    return name + ": " + w.registered + ".";
  });
  patientList.before(newPatient);

  // Doktor izni ve maasi
  const box = document.querySelector(".expenses");
  const bars = all(".bars li", box.nextElementSibling);
  const salaryRow = box.querySelector(".bars li");
  doctors.forEach((card, n) => {
    const badge = card.querySelector("[data-doctor]");
    const shown = card.querySelector("dl dd");
    const pay = (delta) => {
      const meter = bars[n].querySelector("meter");
      const next = Math.max(meter.value + delta, 0);
      const change = next - meter.value;
      const sum = salaryRow.querySelector("meter");
      meter.value = next;
      sum.max += change;
      sum.value += change;
      box.dataset.other = Number(box.dataset.other) + change;
      shown.textContent = bars[n].querySelector("strong").textContent = money(next);
      log(card.querySelector("h3").textContent + ": " + money(next));
      update();
    };
    const button = (text, label, run) => {
      const b = el("button", { className: "btn btn--ghost", type: "button", textContent: text });
      if (label) b.setAttribute("aria-label", `${label}: ${card.querySelector("h3").textContent}`);
      b.addEventListener("click", run);
      return b;
    };
    const leave = button(w.leave, null, () => {
      const off = badge.toggleAttribute("data-leave");
      leave.textContent = off ? w.back : w.leave;
      log(card.querySelector("h3").textContent + ": " + (off ? w.onLeave : w.back));
      refresh();
    });
    badge.dataset.leaveText = w.onLeave;
    card.append(el("div", { className: "manage" }, leave, button("− ₺5.000", w.cut, () => pay(-5000)), button("+ ₺5.000", w.raise, () => pay(5000))));
  });
}
