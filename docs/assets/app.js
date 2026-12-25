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

// Demo paneli
const panel = document.querySelector("[data-panel]");
if (panel) {
  const all = (s) => [...panel.querySelectorAll(s)];
  const set = (id, value) => (document.getElementById(id).textContent = value);

  // Sekmeler: tiklama, ok tuslari ve adres cubugundaki #bolum
  const tabs = all('[role="tab"]');
  const show = (tab) => {
    tabs.forEach((t) => {
      t.setAttribute("aria-selected", String(t === tab));
      t.tabIndex = t === tab ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = t !== tab;
    });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => show(tab));
    tab.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      show(next);
      next.focus();
    });
  });
  show(tabs.find((t) => t.getAttribute("aria-controls") === location.hash.slice(1)) || tabs[0]);

  // Isiklar ve kapi
  const press = (button, on) => {
    button.setAttribute("aria-pressed", String(on));
    button.querySelector("[data-state]").textContent = on ? button.dataset.on : button.dataset.off;
    if (button.dataset.room) document.getElementById(button.dataset.room).classList.toggle("on", on);
    set("stat-lit", all('[data-room][aria-pressed="true"]').length);
  };
  all(".switch").forEach((b) => b.addEventListener("click", () => press(b, b.getAttribute("aria-pressed") !== "true")));
  all("[data-room]").forEach((b) => document.getElementById(b.dataset.room).addEventListener("click", () => b.click()));

  all("[data-temp]").forEach((button) => {
    button.addEventListener("click", () => {
      const out = document.getElementById("temp");
      const next = Number(out.dataset.value) + Number(button.dataset.temp);
      if (next < 16 || next > 30) return;
      out.dataset.value = next;
      out.textContent = next + " °C";
    });
  });

  // Muayene akisi: bekliyor -> muayenede -> tamamlandi
  const visits = all("[data-visit]");
  const refresh = () => {
    const active = visits.filter((v) => v.dataset.status === "busy");
    set("stat-wait", visits.filter((v) => v.dataset.status === "waiting").length);
    set("stat-exam", active.length);
    all(".room").forEach((r) => r.classList.toggle("busy", active.some((v) => v.dataset.in === r.id)));
    all("[data-doctor]").forEach((d) => {
      const on = active.some((v) => v.dataset.doc === d.dataset.doctor);
      d.textContent = on ? panel.dataset.busy : panel.dataset.free;
      d.classList.toggle("is-busy", on);
    });
    // Dolu odada ikinci muayene baslatilamaz
    visits.filter((v) => v.dataset.status === "waiting").forEach((v) => {
      v.querySelector("button").disabled = active.some((a) => a.dataset.in === v.dataset.in);
    });
  };
  visits.forEach((v) => {
    const button = v.querySelector("button");
    const badge = v.querySelector(".badge");
    button.addEventListener("click", () => {
      const start = v.dataset.status === "waiting";
      v.dataset.status = start ? "busy" : "done";
      badge.textContent = start ? panel.dataset.busy : panel.dataset.done;
      badge.classList.toggle("is-busy", start);
      if (start) {
        button.textContent = panel.dataset.finish;
        press(panel.querySelector('[data-room="' + v.dataset.in + '"]'), true);
      } else button.hidden = true;
      refresh();
    });
  });

  // Hasta arama
  document.getElementById("search").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLocaleLowerCase("tr");
    const rows = all("[data-patient]");
    rows.forEach((r) => (r.hidden = !r.querySelector("h3").textContent.toLocaleLowerCase("tr").includes(q)));
    document.getElementById("none").hidden = rows.some((r) => !r.hidden);
  });
}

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
