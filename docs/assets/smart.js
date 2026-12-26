// "Akilli Sistemler" sekmesinin etkilesimleri (temsili)
const q = (s) => document.querySelector(s);
const lang = document.documentElement.lang;

q("[data-call]")?.addEventListener("click", () => {
  const out = q("#queue");
  out.textContent = "A-" + (Number(out.textContent.split("-")[1]) + 1);
});

q("[data-vent]")?.addEventListener("click", (e) => {
  const button = e.currentTarget;
  q("#co2").textContent = "620 ppm";
  q("#air-state").textContent = button.dataset.ok;
  q("#air-state").classList.remove("is-busy");
  button.disabled = true;
});

q("[data-fridge]")?.addEventListener("click", (e) => {
  const button = e.currentTarget;
  const bad = !q("#fridge-state").classList.contains("is-busy");
  q("#fridge").textContent = (bad ? 9.6 : 4.2).toLocaleString(lang) + " °C";
  q("#fridge-state").textContent = bad ? button.dataset.bad : button.dataset.ok;
  q("#fridge-state").classList.toggle("is-busy", bad);
  button.textContent = bad ? button.dataset.fix : button.dataset.fail;
});

q("[data-power]")?.addEventListener("click", (e) => {
  const button = e.currentTarget, cut = button.getAttribute("aria-pressed") !== "true";
  button.setAttribute("aria-pressed", String(cut));
  button.textContent = cut ? button.dataset.fix : button.dataset.fail;
  q("#power-state").textContent = cut ? button.dataset.bad : button.dataset.ok;
  q("#power-state").classList.toggle("is-busy", cut);
});

q("[data-remind]")?.addEventListener("click", (e) => {
  q("#remind-state").textContent = e.currentTarget.dataset.done;
  e.currentTarget.disabled = true;
});
