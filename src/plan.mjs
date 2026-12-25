// Izometrik klinik plani: zemin koordinatlari (x, y, yukseklik) SVG'ye cevrilir
const P = (x, y, z = 0) => `${(300 + (x - y) * 27.7).toFixed(1)},${(78 + (x + y) * 16 - z).toFixed(1)}`;
const face = (cls, pts) => `<path class="${cls}" d="M${pts.join(" ")}Z"/>`;
const box = (x, y, w, d, h, cls = "") =>
  `<g class="obj ${cls}">` +
  face("side-l", [P(x, y + d), P(x + w, y + d), P(x + w, y + d, h), P(x, y + d, h)]) +
  face("side-r", [P(x + w, y), P(x + w, y + d), P(x + w, y + d, h), P(x + w, y, h)]) +
  face("top", [P(x, y, h), P(x + w, y, h), P(x + w, y + d, h), P(x, y + d, h)]) +
  `</g>`;

const person = (x, y) => {
  const [cx, cy] = P(x, y, 30).split(",").map(Number);
  return `<g class="person"><path d="M${cx - 9} ${cy + 26}q0-20 9-20t9 20z"/><circle cx="${cx}" cy="${cy - 2}" r="7"/></g>`;
};

const room = (id, name, x, y, on, furniture, who) => {
  const [tx, ty] = P(x + 2.5, y + 2.5, 52).split(",");
  return `<g id="${id}" class="room${on ? " on" : ""}">
${face("floor", [P(x, y), P(x + 5, y), P(x + 5, y + 5), P(x, y + 5)])}${furniture}${person(...who)}
<text x="${tx}" y="${ty}">${name}</text></g>`;
};

const exam = (x, y) => box(x + 0.6, y + 0.8, 2.6, 1.3, 16, "bed") + box(x + 0.6, y + 0.8, 0.7, 1.3, 22, "bed") + box(x + 3.6, y + 0.5, 1, 1, 30);

export function clinicPlan(t) {
  const n = t.rooms;
  return `<svg class="plan" viewBox="0 0 600 410" role="img" aria-label="${t.planAlt}">
${box(0, 0, 10, 10, -14, "slab")}
${box(0, -0.25, 10, 0.25, 62, "wall")}${box(-0.25, 0, 0.25, 10, 62, "wall")}
${room("r1", n.r1, 0, 0, true, exam(0, 0), [2, 3.4])}
${box(4.9, 0, 0.2, 3.6, 24, "wall")}${box(0, 4.9, 3.6, 0.2, 24, "wall")}
${room("office", n.office, 5, 0, false, box(6.4, 0.8, 2.4, 1.2, 20) + box(7.1, 2.3, 0.8, 0.8, 12) + box(9, 0.3, 0.7, 2, 40), [8.5, 3.6])}
${room("r2", n.r2, 0, 5, false, exam(0, 5), [2, 8.4])}
${box(4.9, 5, 0.2, 3.6, 24, "wall")}${box(5, 4.9, 3.6, 0.2, 24, "wall")}
${room("wait", n.wait, 5, 5, true, [0, 1.2, 2.4].map((i) => box(5.8 + i, 5.6, 0.8, 0.8, 14, "bed")).join("") + box(9, 7.4, 0.7, 2, 22) + box(5.6, 8.8, 0.6, 0.6, 26, "bed"), [7.2, 7.3])}
</svg>`;
}
