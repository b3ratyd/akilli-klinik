// Klinik planinin HTML'i: cizim docs/assets/clinic.js icinde
import { drawClinic } from "../docs/assets/clinic.js";

const labels = {
  "Muayene 1": ["Sola döndür", "Sağa döndür", "Sürükleyerek döndürün"],
  "Exam 1": ["Rotate left", "Rotate right", "Drag to rotate"],
};

export function clinicPlan(t) {
  const [left, right, hint] = labels[t.rooms.r1];
  return `<div class="stage" data-names='${JSON.stringify(t.rooms)}'>
<svg class="plan on-r1 on-wait" viewBox="0 0 600 420" role="img" aria-label="${t.planAlt}">${drawClinic(t.rooms)}</svg>
<div class="turn"><button type="button" data-turn="-1" aria-label="${left}">⟲</button><span>${hint}</span><button type="button" data-turn="1" aria-label="${right}">⟳</button></div></div>`;
}
