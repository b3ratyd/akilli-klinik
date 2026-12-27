// Iletisim: dolan her alan binada bir odanin isigini yakar; form dogrulanir (bu ders projesinde bilgi saklanmaz ve iletilmez)
const form = document.querySelector("form[data-contact]");
const T = JSON.parse(form.dataset.contact);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const KEY = "klinik-form"; // dil degisince yazilanlar kaybolmasin
const status = document.getElementById("status"), send = form.querySelector("[type=submit]"), tag = document.querySelector(".contact .tag");
const count = document.getElementById("rooms-count"), wall = form.querySelector(".windows");
const need = [...form.querySelectorAll("[required]")];
const lit = Object.fromEntries([...document.querySelectorAll(".contact [data-lit]")].map((el) => [el.dataset.lit, el]));
const bars = [...form.querySelectorAll(".lamps i")];
const good = (el) => el.checkValidity() && (el.type === "checkbox" || el.value.trim() !== "");

function paintCount() {
  document.getElementById("rooms-out").textContent = count.value;
  [...wall.children].forEach((w, n) => w.classList.toggle("lit", n < Number(count.value)));
}
// Alan adi, oda, etiketin yeri
let before = null;
function paint() {
  const done = T.zones.map(([name]) => { const el = form.elements[name]; return el instanceof RadioNodeList ? el.value !== "" : good(el); });
  T.zones.forEach(([, zone], n) => { lit[zone].classList.toggle("off", !done[n]); bars[n].classList.toggle("lit", done[n]); });
  const total = done.filter(Boolean).length;
  document.getElementById("done").textContent = `${total}/${done.length}`;
  const fresh = before ? done.findIndex((d, n) => d && !before[n]) : -1;
  if (fresh >= 0) {
    const [, , x, y, label] = T.zones[fresh];
    tag.style.left = x + "%"; tag.style.top = y + "%";
    tag.querySelector("span").textContent = label; tag.querySelector("strong").textContent = total === done.length ? T.all : T.on;
    tag.classList.add("show");
  } else if (before && done.some((d, n) => !d && before[n])) tag.classList.remove("show");
  before = done;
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
form.addEventListener("input", () => { if (status.textContent) say("", ""); paint(); });
count.addEventListener("input", paintCount);

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (send.getAttribute("aria-disabled") === "true") return;
  const wrong = need.filter((el) => !check(el));
  if (wrong.length) { status.dataset.kind = "bad"; status.textContent = T.missing.replace("{n}", wrong.length); wrong[0].focus(); return; }
  send.setAttribute("aria-disabled", "true"); send.textContent = T.sending; say("", "");
  try {
    // Baglanti denetimi: form bilgisi istege eklenmez
    const [r] = await Promise.all([fetch(location.pathname, { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(8000) }), new Promise((ok) => setTimeout(ok, calm ? 0 : 700))]);
    if (!r.ok) throw new Error(r.status);
    say("ok", T.success);
    form.reset(); need.forEach((el) => el.removeAttribute("aria-invalid")); paintCount(); before = null; paint(); tag.classList.remove("show");
  } catch { say("bad", T.failed); }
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
