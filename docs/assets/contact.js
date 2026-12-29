// Iletisim: yanitlar geldikce bina cizilir; form dogrulanir ve talep FormSubmit ile e-postaya iletilir
import { liveClinic, signText } from "./clinic-draw.js";

const form = document.querySelector("form[data-contact]");
form.noValidate = true; // uyarilari asagidaki denetim yazar; bu betik yuklenene kadar tarayicinin kendi denetimi calisir
const T = JSON.parse(form.dataset.contact);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const KEY = "klinik-form"; // dil degisince yazilanlar kaybolmasin
const status = document.getElementById("status"), send = form.querySelector("[type=submit]"), note = document.querySelector(".cd-note");
const count = document.getElementById("rooms-count"), wall = form.querySelector(".windows");
const need = [...form.querySelectorAll("[required]")];
const bars = [...form.querySelectorAll(".lamps i")];
const good = (el) => el.checkValidity() && (el.type === "checkbox" || el.value.trim() !== "");

function paintCount() {
  document.getElementById("rooms-out").textContent = count.value;
  [...wall.children].forEach((w, n) => w.classList.toggle("lit", n < Number(count.value)));
}
const choice = (name) => [...form.elements[name]].findIndex((el) => el.checked);
const clinic = liveClinic(document.querySelector(".contact"), calm);
function tell(text) {
  note.textContent = text;
  note.classList.remove("fresh"); void note.offsetWidth; note.classList.add("fresh");
}
// Sayac, lambalar, cizim ve altindaki satir
let before = null;
function paint(event) {
  const done = T.fields.map((name) => good(form.elements[name])), total = done.filter(Boolean).length;
  bars.forEach((bar, n) => bar.classList.toggle("lit", n < total));
  document.getElementById("done").textContent = `${total}/${done.length}`;
  const f = form.elements, rooms = Number(count.value), sign = signText(f.name.value, T.draw.sign, T.draw.suffix);
  const now = { rooms, sign, topic: choice("topic"), time: choice("time"), email: good(f.email), message: f.message.value.trim() !== "", consent: f.consent.checked, label: T.draw.label.replace("{n}", rooms).replace("{sign}", () => sign) };
  clinic.set(now);
  if (event && before) {
    const key = ["rooms", "topic", "time", "sign", "email", "message", "consent"].find((k) => now[k] !== before[k]);
    if (total === done.length && before.total < total) tell(T.draw.all);
    else if (before.total === done.length && total < done.length) tell(T.draw.start);
    else if (key === "topic" || key === "time") tell(T.draw[key][now[key]]);
    else if (key === "rooms") tell(T.draw.rooms.replace("{n}", rooms));
    else if (key === "sign") { if (sign !== T.draw.sign) tell(T.draw.name); }
    else if (key && now[key]) tell(T.draw[key]);
  }
  before = { ...now, total };
}
function check(el) {
  const ok = good(el);
  el.setAttribute("aria-invalid", String(!ok));
  document.getElementById(el.id + "-error").textContent = ok ? "" : el.dataset.error;
  return ok;
}
function say(kind, text) { status.dataset.kind = kind; status.textContent = text; if (text) status.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" }); }

need.forEach((el) => {
  // Kullanici alandan cikinca uyar, duzeltirken uyariyi hemen kaldir
  el.addEventListener("blur", () => { if (el.type !== "checkbox" && el.value !== "") check(el); });
  el.addEventListener("input", () => { if (el.getAttribute("aria-invalid") === "true") check(el); });
});
form.addEventListener("input", (e) => { if (status.textContent) say("", ""); clinic.release(); paint(e); });
count.addEventListener("input", paintCount);

// Talep FormSubmit ile e-postaya iletilir
const deliver = async () => {
  const f = Object.fromEntries(new FormData(form));
  delete f.consent;
  const r = await fetch("https://formsubmit.co/ajax/" + T.to, {
    method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, signal: AbortSignal.timeout(15000),
    body: JSON.stringify({ ...f, _replyto: f.email, _subject: `${T.subject}: ${f.name}`, _template: "table", _captcha: "false" }),
  });
  const { success, message = "" } = await r.json();
  if (String(success) === "true") return r;
  throw new Error(/activat/i.test(message) ? T.inactive : r.status);
};
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (send.getAttribute("aria-disabled") === "true") return;
  const wrong = need.filter((el) => !check(el));
  if (wrong.length) { status.dataset.kind = "bad"; status.textContent = T.missing.replace("{n}", wrong.length); wrong[0].focus(); return; }
  send.setAttribute("aria-disabled", "true"); send.textContent = T.sending; say("", "");
  try {
    // Alici tanimliysa talep iletilir; yoksa yalnizca baglanti denetlenir, form bilgisi istege eklenmez
    const [r] = await Promise.all([T.to ? deliver() : fetch(location.pathname, { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(8000) }), new Promise((ok) => setTimeout(ok, calm ? 0 : 700))]);
    if (!r.ok) throw new Error(r.status);
    say("ok", T.success);
    clinic.celebrate(); tell(T.draw.sent);
    form.reset(); need.forEach((el) => el.removeAttribute("aria-invalid")); paintCount(); paint();
  } catch (err) {
    // Hizmet talebi alip onayi gec verebiliyor: zaman asimi hata sayilmaz, yazilanlar formda kalir
    if (T.to && err.name === "TimeoutError") { say("ok", T.slow); tell(T.draw.sent); }
    else say("bad", err.message === T.inactive ? T.inactive : T.failed);
  }
  send.removeAttribute("aria-disabled"); send.textContent = T.send;
});

// Dil degisince ayni sayfada, ayni yerde ve ayni bilgilerle devam et
document.querySelector(".nav .lang a").addEventListener("click", () => {
  const data = {};
  for (const el of form.elements) if (el.name) { if (el.type === "radio") { if (el.checked) data[el.name] = [...form.elements[el.name]].indexOf(el); } else data[el.name] = el.type === "checkbox" ? el.checked : el.value; }
  try { sessionStorage.setItem(KEY, JSON.stringify({ data, y: scrollY })); } catch {}
});
try {
  const saved = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY);
  if (saved) {
    for (const [name, v] of Object.entries(saved.data)) { const el = form.elements[name]; if (el instanceof RadioNodeList) el[v].checked = true; else if (el.type === "checkbox") el.checked = v; else el.value = v; }
    scrollTo({ top: saved.y, behavior: "instant" });
  }
} catch {}
paintCount(); paint();
