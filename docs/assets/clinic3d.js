// Dort katli klinik binasi (Three.js). Yalnizca gerektiginde yuklenir, degisiklik olunca cizer.
import * as THREE from "./vendor/three.module.min.js";

const H = 3.2; // kat araligi
const SPOTS = [[-3, -2], [3, -2], [-3, 2], [3, 2]]; // oda merkezleri (12 x 8 m)

export function createClinic(host, names, { calm = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 4 / 3, 0.1, 200);
  const sky = new THREE.Scene();
  const dome = new THREE.SphereGeometry(20, 32, 16);
  const tones = [], top = new THREE.Color(0x7fb2ea), horizon = new THREE.Color(0xf6efe4), low = new THREE.Color(0x8d9284);
  for (let i = 0; i < dome.attributes.position.count; i++) {
    const h = dome.attributes.position.getY(i) / 20;
    const c = horizon.clone().lerp(h > 0 ? top : low, Math.min(Math.abs(h) * 2, 1));
    tones.push(c.r, c.g, c.b);
  }
  dome.setAttribute("color", new THREE.Float32BufferAttribute(tones, 3));
  sky.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(sky, 0.02).texture;
  pmrem.dispose();
  renderer.toneMappingExposure = 0.92;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8f9a8a, 0.55));
  const sun = new THREE.DirectionalLight(0xfff2df, 2);
  sun.position.set(12, 26, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 20, bottom: -14 });
  sun.shadow.bias = -0.0004;
  scene.add(sun);

  const materials = new Map();
  const mat = (color, extra = {}) => {
    const key = color + JSON.stringify(extra);
    if (!materials.has(key)) materials.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...extra }));
    return materials.get(key);
  };
  const add = (parent, geometry, material, x, y, z, shadow = true) => {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = shadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const box = (p, w, h, d, material, x, y, z, shadow) => add(p, new THREE.BoxGeometry(w, h, d), material, x, y + h / 2, z, shadow);
  const cyl = (p, r, h, material, x, y, z, r2 = r) => add(p, new THREE.CylinderGeometry(r, r2, h, 20), material, x, y + h / 2, z);
  const ball = (p, r, material, x, y, z) => add(p, new THREE.SphereGeometry(r, 20, 16), material, x, y, z);

  const person = (parent, x, z, body, sitting = false) => {
    const g = new THREE.Group();
    add(g, new THREE.CapsuleGeometry(0.22, sitting ? 0.3 : 0.62, 6, 14), mat(body), 0, sitting ? 0.82 : 0.72, 0);
    ball(g, 0.19, mat(0xf0c7a4), 0, sitting ? 1.36 : 1.52, 0);
    ball(g, 0.195, mat(0x4a352b), 0, sitting ? 1.42 : 1.58, -0.04);
    if (!sitting) [-0.1, 0.1].forEach((dx) => cyl(g, 0.08, 0.34, mat(0x33475c), dx, 0, 0));
    g.position.set(x, 0, z);
    parent.add(g);
    return g;
  };

  const plant = (p, x, z, s = 1) => {
    cyl(p, 0.2 * s, 0.4 * s, mat(0xd9d2c5), x, 0, z, 0.15 * s);
    [[0, 0.72, 0.3], [0.15, 0.55, 0.2], [-0.14, 0.6, 0.22]].forEach(([dx, y, r]) => ball(p, r * s, mat(0x4f9a63), x + dx * s, y * s, z));
  };
  const chair = (p, x, z) => {
    box(p, 0.55, 0.1, 0.55, mat(0x2f7fc1), x, 0.42, z);
    box(p, 0.55, 0.55, 0.09, mat(0x2f7fc1), x, 0.52, z + 0.24);
    box(p, 0.45, 0.42, 0.06, mat(0x8b9aaa), x, 0, z);
  };
  const desk = (p, x, z) => {
    box(p, 1.5, 0.08, 0.7, mat(0xc9a47a), x, 0.74, z);
    [-0.68, 0.68].forEach((dx) => box(p, 0.08, 0.74, 0.65, mat(0xf2f4f7), x + dx, 0, z));
    box(p, 0.6, 0.4, 0.05, mat(0x1d2b3a, { emissive: 0x2a6f97, emissiveIntensity: 0.5 }), x, 0.94, z - 0.15);
    box(p, 0.08, 0.14, 0.08, mat(0x8b9aaa), x, 0.82, z - 0.15);
    chair(p, x, z + 0.7);
  };
  const bed = (p, x, z) => {
    box(p, 0.95, 0.35, 2, mat(0xdfe6ee), x, 0.18, z);
    box(p, 0.9, 0.18, 1.95, mat(0xffffff), x, 0.53, z);
    box(p, 0.92, 0.04, 1.1, mat(0x5ab4ac), x, 0.71, z + 0.42);
    box(p, 0.6, 0.12, 0.35, mat(0xeaf2fb), x, 0.71, z - 0.7);
    [[-0.4, -0.9], [0.4, -0.9], [-0.4, 0.9], [0.4, 0.9]].forEach(([dx, dz]) => cyl(p, 0.04, 0.18, mat(0x8b9aaa), x + dx, 0, z + dz));
    box(p, 0.55, 0.4, 0.06, mat(0x10222f, { emissive: 0x23c07a, emissiveIntensity: 0.55 }), x + 0.95, 1.15, z - 0.9);
    cyl(p, 0.035, 1.15, mat(0x8b9aaa), x + 0.95, 0, z - 0.9);
  };

  function furnish(g, floor, room, x, z) {
    const name = `${floor}-${room}`;
    if (["0-1", "0-3", "1-0"].includes(name)) {
      bed(g, x - 1.5, z - 0.3); desk(g, x + 1.3, z - 1); plant(g, x + 2.4, z + 1.4, 0.8);
    } else if (name === "0-0") {
      box(g, 3, 1.05, 0.55, mat(0x0b6bcb), x, 0, z); box(g, 3.1, 0.07, 0.65, mat(0xffffff), x, 1.05, z);
      chair(g, x - 0.7, z - 0.8); chair(g, x + 0.7, z - 0.8); plant(g, x - 2.3, z - 1.4);
    } else if (name === "0-2") {
      for (let i = 0; i < 4; i++) chair(g, x - 1.65 + i * 1.1, z + 0.6);
      plant(g, x - 2.4, z - 1.4); box(g, 1.4, 0.8, 0.08, mat(0x10222f, { emissive: 0x2a6f97, emissiveIntensity: 0.6 }), x, 1, z - 1.85);
    } else if (false) {
      [-1.6, 0, 1.6].forEach((dx) => { box(g, 1.3, 1.5, 0.45, mat(0xffffff), x + dx, 0, z - 1.55);
        [0.3, 0.75, 1.2].forEach((y) => [-0.4, 0, 0.4].forEach((k) => cyl(g, 0.11, 0.26, mat([0x2f7fc1, 0x5ab4ac, 0xe5735a][(k + 0.4) * 2.5]), x + dx + k, y, z - 1.28))); });
      desk(g, x, z + 0.3);
    } else if (name === "3-1") {
      box(g, 3, 0.1, 1.3, mat(0xc9a47a), x, 0.74, z); cyl(g, 0.15, 0.74, mat(0x8b9aaa), x, 0, z);
      [-1, 0, 1].forEach((dx) => { chair(g, x + dx, z + 1); chair(g, x + dx, z - 1); });
    } else if (name === "1-3") {
      box(g, 2.4, 0.45, 0.85, mat(0x7a5ea8), x, 0, z - 0.9); box(g, 2.4, 0.55, 0.2, mat(0x7a5ea8), x, 0.45, z - 1.22);
      cyl(g, 0.5, 0.4, mat(0xc9a47a), x, 0, z + 0.3); plant(g, x + 2.3, z - 1.3, 1.2);
    } else {
      desk(g, x, z - 0.5); box(g, 0.9, 1.6, 0.4, mat(0xd9d2c5), x - 2.2, 0, z - 1.6); plant(g, x + 2.3, z - 1.3);
    }
  }

  // Dokular (dosya indirmeden, canvas ile)
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const texture = (base, paint, rx = 1, ry = 1) => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    paint(g);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 8;
    return t;
  };
  const speckle = (colors, n, size) => (g) => { for (let i = 0; i < n; i++) { g.fillStyle = colors[i % colors.length]; g.fillRect(rnd() * 256, rnd() * 256, size, size); } };
  const surface = (map, roughness = 0.9) => new THREE.MeshStandardMaterial({ map, roughness });
  const grass = surface(texture("#6f8f55", speckle(["#5f7f47", "#82a266", "#789a5c"], 5000, 3), 5, 4));
  const paving = surface(texture("#cfc9bf", (g) => { speckle(["#c4beb3", "#d8d3ca"], 1800, 3)(g); g.strokeStyle = "#aaa397"; g.lineWidth = 3; for (let i = 0; i <= 256; i += 64) { g.strokeRect(i, -2, 0, 260); g.strokeRect(-2, i, 260, 0); } }, 6, 2));
  const asphalt = surface(texture("#4a4e54", speckle(["#3f4348", "#575b61"], 3500, 2), 8, 1));
  const wood = surface(texture("#a8784d", (g) => { for (let x = 0; x < 256; x += 32) { g.fillStyle = ["#a8784d", "#9a6b43", "#b48556"][(x / 32) % 3]; g.fillRect(x, 0, 30, 256); g.fillStyle = "#5e4029"; g.fillRect(x + 30, 0, 2, 256); } speckle(["#8c5f3a55"], 500, 2)(g); }), 0.6);

  // Zemin ve cevre
  const world = new THREE.Group();
  scene.add(world);
  box(world, 24, 0.5, 19, grass, 0, -0.77, 0.5, false);
  box(world, 14.5, 0.04, 10.5, paving, 0, -0.27, 0.2, false);
  box(world, 4.4, 0.05, 2.4, paving, 0, -0.27, 6.4, false);
  box(world, 24, 0.04, 2.6, asphalt, 0, -0.27, 8.6, false);
  for (let x = -11; x <= 11; x += 2.4) box(world, 1.1, 0.01, 0.09, mat(0xf4f1e8), x, -0.23, 8.6, false);

  const leaf = [0x4e7d42, 0x5f9150, 0x729f57, 0x3f6b39].map((c) => mat(c, { flatShading: true, roughness: 0.95 }));
  const foliage = (p, x, y, z, r, count) => {
    for (let i = 0; i < count; i++) add(p, new THREE.IcosahedronGeometry(r * (0.45 + rnd() * 0.3), 1), leaf[Math.floor(rnd() * 4)],
      x + (rnd() - 0.5) * r * 1.5, y + (rnd() - 0.5) * r * 1.3, z + (rnd() - 0.5) * r * 1.5);
  };
  const tree = (x, z, h) => { cyl(world, 0.09, h, mat(0x6b4f3a), x, -0.27, z, 0.17); foliage(world, x, h + 0.35, z, 0.95, 14); };
  [[-9.6, -6, 2.4], [-9.8, -1.5, 1.9], [-9.4, 3.4, 2.2], [9.6, -5.6, 2], [9.8, -0.8, 2.5], [9.5, 4.2, 1.8], [-3.5, -7.4, 2.1], [4, -7.2, 2.3]].forEach(([x, z, h]) => tree(x, z, h));
  [-5.6, -4.7, -3.8, -2.9, 2.9, 3.8, 4.7, 5.6].forEach((x) => { box(world, 0.85, 0.3, 0.5, mat(0x8a8f95), x, -0.27, 4.85); foliage(world, x, 0.22, 4.85, 0.33, 7); });
  [-7.4, 7.4].forEach((x) => { cyl(world, 0.05, 2.6, mat(0x2b3138, { metalness: 0.6 }), x, -0.27, 6.4); ball(world, 0.17, mat(0xfff4d6, { emissive: 0xffd98a, emissiveIntensity: 0.8 }), x, 2.45, 6.4); });
  [-4.4, 4.4].forEach((x) => { box(world, 1.5, 0.08, 0.45, wood, x, 0.18, 6.1); box(world, 1.5, 0.4, 0.07, wood, x, 0.34, 5.88); [-0.6, 0.6].forEach((dx) => box(world, 0.08, 0.45, 0.4, mat(0x2b3138), x + dx, -0.27, 6.1)); });
  const car = (x, z, color) => {
    const paint = mat(color, { metalness: 0.55, roughness: 0.28 });
    box(world, 2.3, 0.45, 1.05, paint, x, -0.05, z);
    box(world, 1.25, 0.4, 0.98, mat(0x1c2a38, { metalness: 0.7, roughness: 0.1 }), x - 0.12, 0.4, z);
    box(world, 1.05, 0.07, 1, paint, x - 0.15, 0.8, z);
    [[-0.75, -0.52], [0.75, -0.52], [-0.75, 0.52], [0.75, 0.52]].forEach(([dx, dz]) => { add(world, new THREE.CylinderGeometry(0.26, 0.26, 0.18, 20), mat(0x17191c), x + dx, -0.01, z + dz).rotation.x = Math.PI / 2; });
    box(world, 0.05, 0.12, 0.7, mat(0xfff6df, { emissive: 0xfff0c4, emissiveIntensity: 0.4 }), x + 1.16, 0.12, z);
  };
  car(-7.2, 8.1, 0x1f4e79); car(6.4, 9.1, 0xd9dde1);

  const parquet = new THREE.CanvasTexture(Object.assign(document.createElement("canvas"), { width: 256, height: 256 }));
  {
    const g = parquet.image.getContext("2d");
    for (let row = 0; row < 8; row++) for (let x = (row % 2) * -48; x < 256; x += 96) {
      g.fillStyle = ["#ffffff", "#e9ded0", "#f4ece1"][(row + Math.abs(x / 48)) % 3 | 0];
      g.fillRect(x, row * 32, 96, 32);
      g.strokeStyle = "#b9a48a"; g.strokeRect(x, row * 32, 96, 32);
    }
  }
  parquet.colorSpace = THREE.SRGBColorSpace;
  parquet.wrapS = parquet.wrapT = THREE.RepeatWrapping;
  parquet.repeat.set(2, 1.4);
  parquet.anisotropy = 8;

  const floors = names.map((rooms, f) => {
    const group = new THREE.Group();
    group.position.y = f * H;
    world.add(group);
    box(group, 12.4, 0.25, 8.4, mat(0xf4f6f9), 0, -0.25, 0);
    const glow = SPOTS.map(([x, z], r) => {
      const floorMat = new THREE.MeshStandardMaterial({ color: 0xbfcbd8, roughness: 0.55, map: parquet });
      box(group, 5.9, 0.03, 3.9, floorMat, x, 0, z, false);
      const lampMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe2a8 });
      const lamp = new THREE.PointLight(0xffd99a, 0, 6, 1.6);
      lamp.position.set(x, 2.3, z);
      group.add(lamp);
      const inside = new THREE.Group();
      group.add(inside);
      furnish(inside, f, r, x, z);
      const tag = document.createElement("canvas");
      tag.width = 384; tag.height = 96;
      const c = tag.getContext("2d");
      c.fillStyle = "#12263a"; c.beginPath(); c.roundRect(12, 12, 360, 72, 36); c.fill();
      c.fillStyle = "#fff"; c.font = "700 38px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(rooms[r], 192, 50);
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(tag), depthTest: false }));
      sprite.position.set(x, 2.35, z);
      sprite.scale.set(3, 0.75, 1);
      group.add(sprite);
      return { floorMat, lamp, lampMat, sprite, inside };
    });

    // Ic duvarlar (yalnizca secili katta gorunur)
    const interior = new THREE.Group();
    group.add(interior);
    const wallMat = mat(0xffffff);
    [[-4.6, 0, 2.8, 0.12], [-0.9, 0, 1.8, 0.12], [0.9, 0, 1.8, 0.12], [4.6, 0, 2.8, 0.12], [0, -3, 0.12, 2], [0, -0.6, 0.12, 1.2], [0, 0.6, 0.12, 1.2], [0, 3, 0.12, 2]]
      .forEach(([x, z, w, d]) => box(interior, w, 1.1, d, wallMat, x, 0, z));
    [[0, -4.1, 12.4, 0.2], [-6.1, 0, 0.2, 8], [6.1, 0, 0.2, 8]].forEach(([x, z, w, d]) => box(interior, w, 1.9, d, mat(0xe6eef6), x, 0, z));
    const doctors = new THREE.Group(), patients = new THREE.Group();
    interior.add(doctors, patients);

    // Dis cephe: dogramali yansiyan camlar, kat silmesi, ahsap panel
    const facade = new THREE.Group();
    group.add(facade);
    const glass = SPOTS.map(() => new THREE.MeshStandardMaterial({ color: 0x2f4a63, roughness: 0.06, metalness: 0.75, emissive: 0xffc47a, emissiveIntensity: 0, envMapIntensity: 1.4 }));
    const frame = mat(0x2b3138, { metalness: 0.7, roughness: 0.35 });
    const render = mat(0xeeeae2, { roughness: 0.95 });
    [[0, -3.95, 11.9, 0.1], [0, 3.95, 11.9, 0.1], [-5.95, 0, 0.1, 7.9], [5.95, 0, 0.1, 7.9]].forEach(([x, z, w, d]) => box(facade, w, 2.95, d, render, x, 0, z));
    const pane = (material, length, x, z, side) => {
      const size = (a, h, t) => (side ? [t, h, a] : [a, h, t]);
      box(facade, ...size(length, 1.9, 0.06), material, x, 0.5, z, false);
      [0.42, 2.4].forEach((y) => box(facade, ...size(length + 0.16, 0.09, 0.14), frame, x, y, z));
      for (let k = 0; k <= 4; k++) { const o = -length / 2 + (k * length) / 4; box(facade, ...size(0.07, 1.95, 0.14), frame, x + (side ? 0 : o), 0.47, z + (side ? o : 0)); }
      box(facade, ...size(length + 0.3, 0.08, 0.3), mat(0xd8d3c9), x, 0.34, z);
    };
    SPOTS.forEach(([x, z], r) => {
      pane(glass[r], f === 0 && z > 0 ? 3.5 : 4.4, Math.sign(x) * (f === 0 && z > 0 ? 3.9 : 3.35), Math.sign(z) * 4.02, false);
      pane(glass[r], 2.9, Math.sign(x) * 6.02, z, true);
    });
    box(facade, 12.5, 0.22, 8.5, mat(0xfbf9f4), 0, 2.9, 0);
    if (f > 0) { box(facade, 2, 2.9, 0.16, wood, 0, 0, 4.03); for (let x = -0.85; x <= 0.86; x += 0.34) box(facade, 0.07, 2.9, 0.12, wood, x, 0, 4.16); }
    return { group, glow, interior, facade, doctors, patients, glass };
  });

  // Cati: parapet, gunes panelleri, teras bitkileri
  const roof = new THREE.Group();
  roof.position.y = floors.length * H;
  world.add(roof);
  box(roof, 12.5, 0.18, 8.5, mat(0xbdb8ae), 0, -0.25, 0);
  [[0, -4.15, 12.5, 0.18], [0, 4.15, 12.5, 0.18], [-6.15, 0, 0.18, 8.5], [6.15, 0, 0.18, 8.5]].forEach(([x, z, w, d]) => box(roof, w, 0.55, d, mat(0xfbf9f4), x, -0.1, z));
  const solar = mat(0x17304d, { metalness: 0.85, roughness: 0.15 });
  for (let x = -4.6; x <= -0.4; x += 1.4) for (let z = -2.4; z <= 0.1; z += 2) { box(roof, 1.25, 0.06, 1.5, solar, x, 0.28, z).rotation.x = 0.32; box(roof, 0.08, 0.3, 0.08, mat(0x8a8f95), x, -0.07, z); }
  box(roof, 1.8, 0.55, 1.3, mat(0xd7dade, { metalness: 0.4 }), 3.6, -0.07, -2.2);
  box(roof, 4.6, 0.3, 2, wood, 2.8, -0.07, 1.8);
  [1.2, 2.3, 3.4, 4.5].forEach((x) => foliage(roof, x, 0.5, 1.8, 0.4, 9));

  // Giris: sacak, kolonlar, surgulu cam kapi, tabela
  const entry = floors[0].group;
  const porch = new THREE.Group();
  entry.add(porch);
  box(porch, 4.2, 0.16, 1.7, mat(0xfbf9f4), 0, 2.55, 4.75);
  box(porch, 4.22, 0.07, 1.72, wood, 0, 2.48, 4.75);
  [-1.95, 1.95].forEach((x) => cyl(porch, 0.06, 2.55, mat(0x2b3138, { metalness: 0.7 }), x, -0.25, 5.45));
  box(porch, 2.3, 2.4, 0.08, mat(0x1b2733, { metalness: 0.5, roughness: 0.2 }), 0, 0, 4.02);
  const door = new THREE.Group();
  entry.add(door);
  const doorGlass = mat(0x9fc4dc, { metalness: 0.6, roughness: 0.05, transparent: true, opacity: 0.72 });
  const leaves = [-0.52, 0.52].map((x) => { const l = new THREE.Group(); l.position.x = x; door.add(l); box(l, 1, 2.25, 0.05, doorGlass, 0, 0, 4.12); box(l, 0.05, 0.6, 0.05, mat(0xd7dade, { metalness: 0.9, roughness: 0.2 }), x < 0 ? 0.36 : -0.36, 0.85, 4.17); return l; });
  const board = document.createElement("canvas");
  board.width = 1024; board.height = 160;
  const b = board.getContext("2d");
  b.fillStyle = "#fbf9f4"; b.fillRect(0, 0, 1024, 160);
  b.fillStyle = "#0b63bd"; b.font = "700 96px Sora, sans-serif"; b.textAlign = "center"; b.textBaseline = "middle"; b.fillText("NABIZ KLİNİK", 512, 86);
  const boardMap = new THREE.CanvasTexture(board);
  boardMap.colorSpace = THREE.SRGBColorSpace;
  add(porch, new THREE.PlaneGeometry(3.6, 0.56), new THREE.MeshStandardMaterial({ map: boardMap, roughness: 0.6 }), 0, 2.93, 5.62, false);

  // Kamera ve gorunum
  let selected = -1, yaw = 0.6, targetY = 1.4, distance = 32, frame = 0;
  const view = { yaw, targetY, distance };
  const render = () => {
    const pitch = selected < 0 ? 0.36 : 0.85;
    const d = view.distance * Math.max(1, 1.35 / camera.aspect);
    camera.position.set(Math.sin(view.yaw) * Math.cos(pitch) * d, view.targetY + Math.sin(pitch) * d, Math.cos(view.yaw) * Math.cos(pitch) * d);
    camera.lookAt(0, view.targetY, 0);
    renderer.render(scene, camera);
  };
  const animate = () => {
    cancelAnimationFrame(frame);
    const step = () => {
      let moving = false;
      for (const [key, goal] of Object.entries({ yaw, targetY, distance })) {
        const diff = goal - view[key];
        if (!calm && Math.abs(diff) > 0.005) { view[key] += diff * 0.16; moving = true; } else view[key] = goal;
      }
      render();
      if (moving) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };

  const api = {
    setFloor(index) {
      selected = index;
      floors.forEach((floor, i) => {
        floor.group.visible = index < 0 || i <= index;
        const open = i === index;
        floor.interior.visible = open;
        floor.facade.visible = !open;
        floor.glow.forEach((g) => { g.sprite.visible = open; g.inside.visible = open; g.lamp.visible = open; });
      });
      roof.visible = porch.visible = index < 0;
      targetY = index < 0 ? 1.4 : index * H;
      distance = index < 0 ? 41 : 24;
      animate();
    },
    setLights(lights) {
      lights.forEach((rooms, f) => rooms.forEach((on, r) => {
        const g = floors[f].glow[r];
        g.floorMat.color.set(on ? 0xe2bd8a : 0x5f6f84);
        g.lamp.intensity = on ? 2.2 : 0;
        floors[f].glass[r].emissiveIntensity = on ? 0.55 : 0;
        floors[f].glass[r].color.set(on ? 0x8a7a63 : 0x2f4a63);
      }));
      animate();
    },
    // doctors: [[kat, oda]], busy: [[kat, oda]], waiting: bekleyen sayisi
    setPeople(doctors, busy, waiting) {
      floors.forEach((floor) => { floor.doctors.clear(); floor.patients.clear(); });
      doctors.forEach(([f, r]) => person(floors[f].doctors, SPOTS[r][0] - 0.3, SPOTS[r][1] + 0.5, 0xffffff));
      busy.forEach(([f, r]) => person(floors[f].patients, SPOTS[r][0] - 0.6, SPOTS[r][1] - 0.2, 0xe5735a, true));
      for (let i = 0; i < Math.min(waiting, 8); i++) person(floors[0].patients, SPOTS[2][0] - 1.65 + Math.floor(i / 3) * 1.1, SPOTS[2][1] + 0.6, [0x7a5ea8, 0x2f9e8f, 0xd98b2b][i % 3], true);
      animate();
    },
    setDoor(open) { leaves.forEach((l, i) => (l.position.x = (i ? 1 : -1) * (open ? 1.3 : 0.52))); animate(); },
    turn(dir) { yaw += dir * Math.PI / 4; animate(); },
    snapshot() { Object.assign(view, { yaw, targetY, distance }); render(); return renderer.domElement.toDataURL("image/webp", 0.86); },
  };

  host.append(renderer.domElement);
  new ResizeObserver(() => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    render();
  }).observe(host);

  // Surukleyerek dondurme (dikey kaydirma telefonda serbest kalir)
  let last = null;
  renderer.domElement.addEventListener("pointerdown", (e) => (last = e.clientX));
  addEventListener("pointermove", (e) => {
    if (last === null) return;
    yaw += (last - e.clientX) / 150;
    view.yaw = yaw;
    last = e.clientX;
    render();
  });
  ["pointerup", "pointercancel"].forEach((type) => addEventListener(type, () => (last = null)));

  return api;
}
