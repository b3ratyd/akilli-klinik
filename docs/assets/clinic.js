// Dondurulebilir klinik cizimi. Hem build.mjs (ilk cizim) hem tarayici (dondurme) kullanir.
const ROOMS = [["r1", 0, 0], ["office", 5, 0], ["r2", 0, 5], ["wait", 5, 5]];

// [x, y, genislik, derinlik, yukseklik, oda, tur, tabandan yukseklik]
const examRoom = (x, y, r) => [
  [x + 0.6, y + 0.9, 0.5, 1.4, 25, r, "bed"], [x + 1.1, y + 0.9, 2.3, 1.4, 13, r, "bed"],
  [x + 3.7, y + 0.4, 0.9, 0.7, 24, r, ""], [x + 3.95, y + 0.55, 0.5, 0.15, 14, r, "screen", 24],
  [x + 0.35, y + 0.35, 0.12, 0.12, 44, r, ""], [x + 0.35, y + 0.35, 0.7, 0.4, 5, r, "lamp", 44],
  [x + 3.6, y + 2.6, 0.7, 0.7, 10, r, "bed"],
  [x + 0.4, y + 4, 0.5, 0.5, 12, r, ""], [x + 0.45, y + 4.05, 0.4, 0.4, 18, r, "plant", 12],
];
const chair = (x, y) => [[x, y, 0.8, 0.8, 10, "wait", "bed"], [x, y + 0.65, 0.8, 0.15, 14, "wait", "bed", 10]];
const FURNITURE = [
  ...examRoom(0, 0, "r1"), ...examRoom(0, 5, "r2"),
  [6.2, 1, 2.5, 1, 19, "office", ""], [6.7, 1.2, 0.8, 0.15, 13, "office", "screen", 19], [7.8, 1.2, 0.8, 0.15, 13, "office", "screen", 19],
  [7, 2.5, 0.8, 0.8, 10, "office", "bed"], [9.1, 0.4, 0.6, 1.6, 40, "office", ""], [5.6, 0.5, 0.5, 0.5, 12, "office", ""], [5.65, 0.55, 0.4, 0.4, 20, "office", "plant", 12],
  ...chair(5.7, 5.6), ...chair(6.8, 5.6), ...chair(7.9, 5.6),
  [8.9, 7.2, 0.7, 2, 22, "wait", ""], [9, 7.5, 0.15, 0.7, 13, "wait", "screen", 22],
  [5.4, 8.9, 0.6, 0.6, 14, "wait", ""], [5.45, 8.95, 0.5, 0.5, 22, "wait", "plant", 14],
];

// Kisiler: [x, y, sinif, yerden yukseklik]
const PEOPLE = [
  [3, 3.2, "doctor of-r1", 0], [3, 8.2, "doctor of-r2", 0], [8, 3.2, "doctor of-office", 0],
  [2.2, 2.6, "patient of-r1", 6], [2.2, 7.6, "patient of-r2", 6],
  [6.1, 6, "seat seat-1", 6], [7.2, 6, "seat seat-2", 6], [8.3, 6, "seat seat-3", 6], [7.4, 8, "seat seat-4", 0],
];

export function drawClinic(names, angle = 0) {
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const turn = (x, y) => [x * cos - y * sin, x * sin + y * cos];
  const screen = (x, y, z = 0) => {
    const [u, v] = turn(x - 5, y - 5);
    return [300 + (u - v) * 27.7, 232 + (u + v) * 16 - z];
  };
  const depth = (x, y) => { const [u, v] = turn(x - 5, y - 5); return u + v; };
  const path = (cls, pts, extra = "") => `<path class="${cls}"${extra} d="M${pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ")}Z"/>`;

  const box = ([x, y, w, d, h, room, kind, z = 0]) => {
    const c = [[x, y], [x + w, y], [x + w, y + d], [x, y + d]];
    const normals = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    let out = "";
    normals.forEach(([nx, ny], i) => {
      const [u, v] = turn(nx, ny);
      if (u + v <= 0.001) return;
      const a = c[i], b = c[(i + 1) % 4];
      out += path(u > v ? "side-r" : "side-l", [screen(...a, z), screen(...b, z), screen(...b, z + h), screen(...a, z + h)]);
    });
    out += path("top", c.map((p) => screen(...p, z + h)));
    return `<g class="obj ${kind}${room ? " of-" + room : ""}">${out}</g>`;
  };

  // Ustte duran parcalar (z) alttakinden sonra cizilsin diye derinlige kucuk bir pay eklenir
  const items = FURNITURE.map((f) => ({ z: depth(f[0] + f[2] / 2, f[1] + f[3] / 2) + (f[7] || 0) / 400, svg: box(f) }));
  const wall = (x, y, w, d, h, kind = "wall") => items.push({ z: depth(x + w / 2, y + d / 2), svg: box([x, y, w, d, h, "", kind]) });
  // Dis duvarlar: arkada kalan yuksek, onde kalan alcak (ici gorunsun)
  [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([nx, ny]) => {
    const [u, v] = turn(nx, ny);
    const h = u + v < -0.001 ? 60 : 7;
    for (let i = 0; i < 10; i++) {
      if (ny > 0 && i === 7) wall(i, 10, 1, 0.25, 34, "door");
      else if (ny) wall(i, ny < 0 ? -0.25 : 10, 1, 0.25, h);
      else wall(nx < 0 ? -0.25 : 10, i, 0.25, 1, h);
    }
  });
  // Ic duvarlar, kapi bosluklariyla
  [0, 1, 2, 4, 5, 7, 8, 9].forEach((i) => { wall(4.9, i, 0.2, 1, 22); wall(i, 4.9, 1, 0.2, 22); });
  PEOPLE.forEach(([x, y, cls, z]) => {
    const [cx, cy] = screen(x, y, z + 26);
    items.push({
      z: depth(x, y) + 0.3,
      svg: `<g class="person ${cls}"><ellipse cx="${cx.toFixed(1)}" cy="${(cy + 26).toFixed(1)}" rx="11" ry="5"/><path d="M${(cx - 8).toFixed(1)} ${(cy + 25).toFixed(1)}q0-21 8-21t8 21z"/><circle cx="${cx.toFixed(1)}" cy="${(cy - 1).toFixed(1)}" r="6.5"/></g>`,
    });
  });

  const floors = ROOMS.map(([id, x, y]) =>
    path(`floor of-${id}`, [screen(x, y), screen(x + 5, y), screen(x + 5, y + 5), screen(x, y + 5)], ` data-floor="${id}"`));
  const labels = ROOMS.map(([id, x, y]) => {
    const [tx, ty] = screen(x + 2.5, y + 2.5, 64);
    const w = names[id].length * 9 + 22;
    return `<g class="label of-${id}"><rect x="${(tx - w / 2).toFixed(1)}" y="${(ty - 17).toFixed(1)}" width="${w}" height="25" rx="12"/><text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}">${names[id]}</text></g>`;
  });
  const slab = box([-0.25, -0.25, 10.5, 10.5, 14, "", "slab", -14]);
  return slab + floors.join("") + items.sort((a, b) => a.z - b.z).map((i) => i.svg).join("") + labels.join("");
}
