// Dondurulebilir klinik cizimi. Hem build.mjs (ilk cizim) hem tarayici (dondurme) kullanir.
const ROOMS = [["r1", 0, 0], ["office", 5, 0], ["r2", 0, 5], ["wait", 5, 5]];
const PEOPLE = { r1: [2.2, 3.5], r2: [2.2, 8.5], office: [7.8, 3.8], wait: [7.4, 7.4] };

// [x, y, genislik, derinlik, yukseklik, oda, tur]
const bed = (x, y, r) => [
  [x + 0.6, y + 0.8, 0.6, 1.4, 24, r, "bed"], [x + 1.2, y + 0.8, 2.2, 1.4, 15, r, "bed"],
  [x + 3.7, y + 0.5, 0.9, 0.9, 30, r, ""], [x + 0.4, y + 3.6, 0.6, 0.6, 26, r, "plant"],
];
const FURNITURE = [
  ...bed(0, 0, "r1"), ...bed(0, 5, "r2"),
  [6.3, 0.8, 2.4, 1.1, 20, "office", ""], [7, 2.2, 0.8, 0.8, 12, "office", "bed"], [9, 0.4, 0.6, 2, 40, "office", ""],
  ...[0, 1.2, 2.4].map((i) => [5.8 + i, 5.7, 0.8, 0.8, 14, "wait", "bed"]),
  [8.9, 7.2, 0.7, 2.2, 22, "wait", ""], [5.7, 8.7, 0.6, 0.6, 30, "wait", "plant"],
];

export function drawClinic(names, angle = 0) {
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const turn = (x, y) => [x * cos - y * sin, x * sin + y * cos];
  const screen = (x, y, z = 0) => {
    const [u, v] = turn(x - 5, y - 5);
    return [300 + (u - v) * 27.7, 232 + (u + v) * 16 - z];
  };
  const depth = (x, y) => { const [u, v] = turn(x - 5, y - 5); return u + v; };
  const path = (cls, pts) => `<path class="${cls}" d="M${pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ")}Z"/>`;

  const box = ([x, y, w, d, h, room, kind]) => {
    const c = [[x, y], [x + w, y], [x + w, y + d], [x, y + d]];
    const normals = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    let out = "";
    normals.forEach(([nx, ny], i) => {
      const [u, v] = turn(nx, ny);
      if (u + v <= 0.001) return;
      const a = c[i], b = c[(i + 1) % 4];
      out += path(u > v ? "side-r" : "side-l", [screen(...a), screen(...b), screen(...b, h), screen(...a, h)]);
    });
    out += path("top", c.map((p) => screen(...p, h)));
    return `<g class="obj ${kind}${room ? " of-" + room : ""}">${out}</g>`;
  };

  const items = FURNITURE.map((f) => ({ z: depth(f[0] + f[2] / 2, f[1] + f[3] / 2), svg: box(f) }));
  const wall = (x, y, w, d, h) => items.push({ z: depth(x + w / 2, y + d / 2), svg: box([x, y, w, d, h, "", "wall"]) });
  // Dis duvarlar: arkada kalan yuksek, onde kalan alcak (ici gorunsun)
  [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([nx, ny]) => {
    const [u, v] = turn(nx, ny);
    const h = u + v < -0.001 ? 60 : 7;
    for (let i = 0; i < 10; i++) {
      if (ny) wall(i, ny < 0 ? -0.25 : 10, 1, 0.25, h);
      else wall(nx < 0 ? -0.25 : 10, i, 0.25, 1, h);
    }
  });
  // Ic duvarlar, kapi bosluklariyla
  [0, 1, 2, 4, 5, 7, 8, 9].forEach((i) => { wall(4.9, i, 0.2, 1, 22); wall(i, 4.9, 1, 0.2, 22); });
  for (const [id, [x, y]] of Object.entries(PEOPLE)) {
    const [cx, cy] = screen(x, y, 30);
    items.push({ z: depth(x, y), svg: `<g class="person of-${id}"><path d="M${cx - 9} ${cy + 27}q0-20 9-20t9 20z"/><circle cx="${cx}" cy="${cy - 1}" r="7"/></g>` });
  }

  const floors = ROOMS.map(([id, x, y]) =>
    path(`floor of-${id}`, [screen(x, y), screen(x + 5, y), screen(x + 5, y + 5), screen(x, y + 5)]).replace("<path", `<path data-floor="${id}"`));
  const labels = ROOMS.map(([id, x, y]) => {
    const [tx, ty] = screen(x + 2.5, y + 2.5, 48);
    return `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}">${names[id]}</text>`;
  });
  const slab = box([0, 0, 10, 10, -14, "", "slab"]);
  return slab + floors.join("") + items.sort((a, b) => a.z - b.z).map((i) => i.svg).join("") + labels.join("");
}
