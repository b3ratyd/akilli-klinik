// Mobil menu: ac/kapat, Esc ile kapat
const burger = document.querySelector(".burger");
const nav = document.querySelector(".nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
}
burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    burger.focus();
  }
});

// Demo: oda isiklari ve klima
document.querySelectorAll("[data-room]").forEach((button) => {
  button.addEventListener("click", () => {
    const on = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(on));
    button.querySelector("[data-state]").textContent = on ? button.dataset.on : button.dataset.off;
    document.getElementById(button.dataset.room).classList.toggle("on", on);
    const count = document.querySelectorAll('[data-room][aria-pressed="true"]').length;
    document.getElementById("count").textContent = count;
  });
});
document.querySelectorAll("[data-temp]").forEach((button) => {
  button.addEventListener("click", () => {
    const out = document.getElementById("temp");
    const next = Number(out.dataset.value) + Number(button.dataset.temp);
    if (next < 16 || next > 30) return;
    out.dataset.value = next;
    out.textContent = next + " °C";
  });
});

// Iletisim formu: dogrulama (gercek gonderim yok)
const form = document.querySelector("form[data-demo]");
if (form) {
  const validate = (input) => {
    const ok = input.checkValidity() && (input.type === "checkbox" || input.value.trim() !== "");
    input.setAttribute("aria-invalid", String(!ok));
    document.getElementById(input.id + "-error").textContent = ok ? "" : input.dataset.error;
    return ok;
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const invalid = [...form.querySelectorAll("[required]")].filter((input) => !validate(input));
    const status = document.getElementById("status");
    status.textContent = invalid.length ? "" : form.dataset.success;
    if (invalid.length) invalid[0].focus();
    else form.reset();
  });
}
