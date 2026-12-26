// Iki katli klinik binasi
import * as THREE from "./vendor/three.module.min.js";

const H = 3.2; // kat araligi
const SPOTS = [[-3, -2], [3, -2], [-3, 2], [3, 2]]; // oda merkezleri (12 x 8 m)

export function createClinic(host, names, { lang = "tr", calm = false, onPick = () => {} } = {}) {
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

  // Kenarlari yumusatilmis kutu: mobilyalar daha gercekci durur
  const soft = (p, w, h, d, material, x, y, z, r = 0.04) => {
    const b = Math.min(r, w / 4, h / 4, d / 4);
    const W = w / 2 - b, D = d / 2 - b, c = Math.min(b, W / 2, D / 2);
    const shape = new THREE.Shape();
    shape.moveTo(-W + c, -D); shape.lineTo(W - c, -D); shape.quadraticCurveTo(W, -D, W, -D + c);
    shape.lineTo(W, D - c); shape.quadraticCurveTo(W, D, W - c, D); shape.lineTo(-W + c, D);
    shape.quadraticCurveTo(-W, D, -W, D - c); shape.lineTo(-W, -D + c); shape.quadraticCurveTo(-W, -D, -W + c, -D);
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 5 });
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(0, b, 0);
    return add(p, geometry, material, x, y, z);
  };
  const metal = mat(0xb9c1c9, { metalness: 0.85, roughness: 0.3 });
  const dark = mat(0x23282e, { roughness: 0.5 });
  const white = mat(0xf7f6f2, { roughness: 0.45 });
  const oak = mat(0xb98f64, { roughness: 0.55 });
  const fabric = mat(0x6f8f95, { roughness: 0.95 });
  const screenOn = mat(0x0e1a24, { emissive: 0x3f8fb8, emissiveIntensity: 0.7, roughness: 0.2 });

  const limb = (p, r, a, b, material) => {
    const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b);
    const m = add(p, new THREE.CapsuleGeometry(r, from.distanceTo(to), 6, 12), material, 0, 0, 0);
    m.position.copy(from).add(to).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.sub(from).normalize());
  };
  const person = (parent, x, z, { top = 0xffffff, legs = 0x3b4a5c, hair = 0x3a2a22, skin = 0xe3b48f } = {}, sitting = false, turn = 0) => {
    const g = new THREE.Group();
    const cloth = mat(top, { roughness: 0.9 }), trousers = mat(legs, { roughness: 0.9 }), face = mat(skin, { roughness: 0.6 });
    const hip = sitting ? 0.55 : 0.84;
    const torso = add(g, new THREE.CapsuleGeometry(0.17, 0.32, 8, 18), cloth, 0, hip + 0.3, 0);
    torso.scale.set(1.12, 1, 0.78);
    [-1, 1].forEach((side) => {
      const lx = side * 0.095;
      if (sitting) { limb(g, 0.075, [lx, hip, 0], [lx, hip, 0.4], trousers); limb(g, 0.062, [lx, hip, 0.42], [lx, 0.1, 0.42], trousers); soft(g, 0.1, 0.08, 0.24, dark, lx, 0, 0.48); }
      else { limb(g, 0.078, [lx, hip, 0], [lx, 0.12, 0], trousers); soft(g, 0.1, 0.08, 0.26, dark, lx, 0, 0.05); }
      const hand = sitting ? [side * 0.13, hip + 0.1, 0.3] : [side * 0.25, hip + 0.02, 0.1];
      limb(g, 0.052, [side * 0.22, hip + 0.46, 0], [side * 0.27, hip + 0.22, 0.03], cloth);
      limb(g, 0.045, [side * 0.27, hip + 0.22, 0.03], hand, cloth);
      ball(g, 0.05, face, ...hand);
    });
    if (!sitting && top === 0xffffff) { const skirt = cyl(g, 0.2, 0.36, cloth, 0, 0.55, 0, 0.235); skirt.scale.z = 0.78; }
    cyl(g, 0.055, 0.1, face, 0, hip + 0.58, 0);
    ball(g, 0.125, face, 0, hip + 0.78, 0.01).scale.set(0.92, 1.12, 1);
    ball(g, 0.135, mat(hair, { roughness: 0.95 }), 0, hip + 0.83, -0.025).scale.set(0.96, 0.98, 1);
    g.position.set(x, 0.03, z);
    g.rotation.y = turn;
    parent.add(g);
    return g;
  };

  const leafy = mat(0x4c7a45, { roughness: 0.8, side: THREE.DoubleSide });
  const plant = (p, x, z, s = 1) => {
    cyl(p, 0.2 * s, 0.4 * s, white, x, 0.03, z, 0.15 * s);
    cyl(p, 0.18 * s, 0.02, mat(0x4a3a2c), x, 0.42 * s, z);
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, tilt = 0.25 + (i % 5) * 0.17;
      const l = add(p, new THREE.SphereGeometry(0.1 * s, 10, 8), leafy, x + Math.cos(a) * Math.sin(tilt) * 0.38 * s, (0.62 + Math.cos(tilt) * 0.42 - (i % 5) * 0.05) * s, z + Math.sin(a) * Math.sin(tilt) * 0.38 * s);
      l.scale.set(0.55, 2.1, 0.16);
      l.rotation.set(Math.sin(a) * tilt, -a, -Math.cos(a) * tilt);
    }
  };
  const chair = (p, x, z, flip = 1, material = fabric) => {
    soft(p, 0.52, 0.09, 0.5, material, x, 0.42, z);
    soft(p, 0.52, 0.5, 0.08, material, x, 0.52, z + 0.24 * flip);
    [[-0.21, -0.2], [0.21, -0.2], [-0.21, 0.2], [0.21, 0.2]].forEach(([dx, dz]) => cyl(p, 0.018, 0.42, metal, x + dx, 0.02, z + dz));
  };
  const officeChair = (p, x, z) => {
    soft(p, 0.52, 0.09, 0.5, dark, x, 0.46, z); soft(p, 0.48, 0.58, 0.07, dark, x, 0.62, z + 0.25);
    cyl(p, 0.03, 0.36, metal, x, 0.1, z);
    for (let i = 0; i < 5; i++) { const a = i * 1.257; limb(p, 0.02, [x, 0.1, z], [x + Math.cos(a) * 0.26, 0.07, z + Math.sin(a) * 0.26], metal); }
  };
  const desk = (p, x, z) => {
    soft(p, 1.6, 0.05, 0.75, oak, x, 0.73, z, 0.015);
    [-0.72, 0.72].forEach((dx) => [-0.3, 0.3].forEach((dz) => cyl(p, 0.025, 0.71, dark, x + dx, 0.02, z + dz)));
    soft(p, 0.4, 0.55, 0.6, white, x + 0.5, 0.05, z);
    [0.2, 0.38].forEach((y) => box(p, 0.14, 0.015, 0.02, metal, x + 0.5, y, z + 0.31));
    soft(p, 0.66, 0.4, 0.035, dark, x - 0.1, 0.93, z - 0.2, 0.01); box(p, 0.62, 0.36, 0.01, screenOn, x - 0.1, 0.95, z - 0.178);
    cyl(p, 0.02, 0.18, metal, x - 0.1, 0.78, z - 0.21); cyl(p, 0.11, 0.015, metal, x - 0.1, 0.78, z - 0.21);
    soft(p, 0.42, 0.02, 0.14, white, x - 0.1, 0.78, z + 0.12, 0.008); soft(p, 0.06, 0.025, 0.1, white, x + 0.2, 0.78, z + 0.12, 0.01);
    box(p, 0.21, 0.012, 0.29, mat(0xffffff), x - 0.55, 0.78, z + 0.08).rotation.y = 0.2; cyl(p, 0.035, 0.09, mat(0x2f6f86), x + 0.45, 0.78, z - 0.1);
    officeChair(p, x - 0.1, z + 0.72);
  };
  const bed = (p, x, z) => {
    soft(p, 0.78, 0.1, 1.95, metal, x, 0.42, z, 0.02);
    soft(p, 0.8, 0.13, 1.3, mat(0x5f9aa0, { roughness: 0.6 }), x, 0.52, z + 0.32, 0.05);
    soft(p, 0.8, 0.13, 0.66, mat(0x5f9aa0, { roughness: 0.6 }), x, 0.56, z - 0.64, 0.05).rotation.x = 0.28;
    box(p, 0.5, 0.005, 1.92, mat(0xffffff), x, 0.655, z + 0.02); soft(p, 0.5, 0.1, 0.3, white, x, 0.74, z - 0.74, 0.05);
    [[-0.3, -0.7], [0.3, -0.7], [-0.3, 0.7], [0.3, 0.7]].forEach(([dx, dz]) => { cyl(p, 0.025, 0.36, metal, x + dx, 0.08, z + dz); ball(p, 0.045, dark, x + dx, 0.06, z + dz); });
    // hasta monitoru ve muayene lambasi
    cyl(p, 0.02, 1.25, metal, x + 0.75, 0.03, z - 0.95); soft(p, 0.46, 0.32, 0.07, white, x + 0.75, 1.2, z - 0.95, 0.02);
    box(p, 0.4, 0.26, 0.01, mat(0x06140f, { emissive: 0x1fae74, emissiveIntensity: 0.6 }), x + 0.75, 1.23, z - 0.91);
    cyl(p, 0.02, 1.7, metal, x - 0.65, 0.03, z - 0.95); limb(p, 0.015, [x - 0.65, 1.7, z - 0.95], [x - 0.15, 1.85, z - 0.5], metal);
    cyl(p, 0.17, 0.06, white, x - 0.12, 1.79, z - 0.45, 0.13);
    // tekerlekli tabure ve basamak
    cyl(p, 0.17, 0.07, dark, x + 0.75, 0.46, z + 0.5); cyl(p, 0.025, 0.42, metal, x + 0.75, 0.05, z + 0.5); cyl(p, 0.18, 0.03, metal, x + 0.75, 0.03, z + 0.5);
    soft(p, 0.45, 0.2, 0.32, metal, x, 0.03, z + 1.25);
  };
  const cabinet = (p, x, z, w = 1.6) => { // lavabolu tezgah ve ust dolap
    soft(p, w, 0.82, 0.5, white, x, 0.03, z, 0.015); soft(p, w + 0.04, 0.04, 0.54, mat(0xd8d2c7, { roughness: 0.3 }), x, 0.85, z, 0.01);
    for (let i = 1; i < 3; i++) box(p, 0.008, 0.74, 0.01, dark, x - w / 2 + (i * w) / 3, 0.07, z + 0.252);
    soft(p, 0.42, 0.03, 0.32, metal, x + w / 4, 0.88, z, 0.01); limb(p, 0.013, [x + w / 4, 0.9, z - 0.18], [x + w / 4, 1.12, z - 0.16], metal); limb(p, 0.013, [x + w / 4, 1.12, z - 0.16], [x + w / 4, 1.1, z - 0.02], metal);
    [0x7fb3c4, 0xe0a06a, 0xf2f2f2].forEach((c, i) => cyl(p, 0.045, 0.17, mat(c), x - w / 3 + i * 0.13, 0.89, z - 0.05));
  };
  const shelf = (p, x, z) => {
    [-0.55, 0.55].forEach((dx) => box(p, 0.03, 1.75, 0.32, oak, x + dx, 0.03, z));
    for (let k = 0; k < 5; k++) {
      box(p, 1.1, 0.03, 0.32, oak, x, 0.05 + k * 0.42, z);
      if (k < 4) for (let i = 0; i < 9 - (k % 2) * 3; i++) box(p, 0.06, 0.24 + ((i * 7 + k) % 4) * 0.025, 0.22, mat([0x2f6f86, 0xd9c7a8, 0x8a4f3d, 0x56707d, 0xf0ece2][(i + k * 2) % 5]), x - 0.46 + i * 0.085, 0.08 + k * 0.42, z);
    }
  };
  const picture = (p, x, y, z, tone) => { box(p, 0.8, 0.56, 0.03, oak, x, y, z); box(p, 0.72, 0.48, 0.01, mat(0xf6f2ea), x, y + 0.04, z + 0.018); ball(p, 0.13, mat(tone), x - 0.1, y + 0.28, z + 0.02).scale.z = 0.05; ball(p, 0.09, mat(0x2f6f86), x + 0.13, y + 0.2, z + 0.02).scale.z = 0.05; };
  const rug = (p, x, z, r, tone) => cyl(p, r, 0.015, mat(tone, { roughness: 1 }), x, 0.03, z);
  // Akilli oda donanimi: klima, duvar paneli, hava sensoru
  const smartKit = (p, x, z, back) => {
    const wz = z < 0 ? -3.98 : 0.08;
    if (back) { soft(p, 1, 0.26, 0.2, white, x + 1.1, 1.52, wz + 0.1, 0.03); box(p, 0.86, 0.02, 0.02, dark, x + 1.1, 1.55, wz + 0.205); }
    soft(p, 0.16, 0.22, 0.03, dark, x - 0.45, back ? 1.15 : 0.82, wz + 0.02, 0.01); box(p, 0.12, 0.16, 0.005, screenOn, x - 0.45, back ? 1.18 : 0.85, wz + 0.037);
  };

  function furnish(g, floor, room, x, z) {
    const name = `${floor}-${room}`;
    smartKit(g, x, z, z < 0);
    if (["0-1", "0-3", "1-0"].includes(name)) {
      bed(g, x - 1.7, z - 0.55); desk(g, x + 1.55, z + 0.1); cabinet(g, x + 0.45, z - 1.55, 1.5); plant(g, x + 2.45, z - 1.35, 0.9);
      chair(g, x + 0.35, z + 1.25, 1); if (z < 0) picture(g, x + 0.2, 1.15, -3.97, 0xe0a06a);
    } else if (name === "0-0") {
      soft(g, 3, 1.02, 0.5, white, x, 0.03, z + 0.1); for (let i = 0; i < 22; i++) box(g, 0.07, 0.9, 0.03, oak, x - 1.42 + i * 0.135, 0.07, z + 0.365);
      soft(g, 3.12, 0.05, 0.62, mat(0xe9e4da, { roughness: 0.25 }), x, 1.05, z + 0.1, 0.015); soft(g, 3, 0.05, 0.5, oak, x, 0.73, z - 0.3, 0.015);
      [-0.75, 0.75].forEach((dx) => { soft(g, 0.6, 0.38, 0.03, dark, x + dx, 0.92, z - 0.22, 0.01); officeChair(g, x + dx, z - 1); });
      shelf(g, x - 1.9, z - 1.75); picture(g, x + 0.1, 1.05, -3.97, 0x5f9aa0); plant(g, x + 2.45, z - 1.4, 1.1); cyl(g, 0.09, 0.2, mat(0x5f9aa0), x + 1.25, 1.1, z + 0.1); ball(g, 0.16, leafy, x + 1.25, 1.4, z + 0.1);
    } else if (name === "0-2") {
      rug(g, x, z + 0.1, 1.35, 0xd9cbb4);
      for (let i = 0; i < 4; i++) chair(g, x - 1.65 + i * 1.1, z + 1.35, 1);
      soft(g, 1.9, 0.38, 0.75, fabric, x - 0.4, 0.08, z - 1.25, 0.08); soft(g, 1.9, 0.45, 0.2, fabric, x - 0.4, 0.4, z - 1.55, 0.07); [-1.4, 0.6].forEach((dx) => soft(g, 0.18, 0.55, 0.75, fabric, x + dx, 0.08, z - 1.25, 0.07));
      soft(g, 0.4, 0.36, 0.14, mat(0xe0a06a, { roughness: 1 }), x - 0.95, 0.47, z - 1.3, 0.06).rotation.x = -0.25;
      cyl(g, 0.42, 0.04, oak, x, 0.4, z + 0.05); cyl(g, 0.03, 0.38, dark, x, 0.03, z + 0.05); box(g, 0.24, 0.015, 0.32, mat(0x2f6f86), x + 0.1, 0.445, z + 0.05).rotation.y = 0.5;
      cyl(g, 0.16, 0.9, mat(0xdfeaf0, { roughness: 0.2 }), x - 2.55, 0.03, z - 1.35); cyl(g, 0.14, 0.32, mat(0x9fd0e6, { transparent: true, opacity: 0.65, roughness: 0.05 }), x - 2.55, 0.95, z - 1.35);
      plant(g, x - 2.5, z + 1.45, 1.2);
    } else if (name === "1-1") {
      desk(g, x - 1.2, z); chair(g, x - 1.2, z - 1.05, -1); shelf(g, x + 0.35, z - 1.75); cabinet(g, x + 1.95, z - 1.6, 1.4);
      [0xd9534a, 0xe8a33a, 0x79a94f, 0xd9534a, 0xe8c23a].forEach((c, i) => ball(g, 0.055, mat(c, { roughness: 0.4 }), x + 1.7 + (i % 3) * 0.09, 0.94 + (i > 2) * 0.07, z - 1.5 + (i % 2) * 0.07));
      soft(g, 0.42, 0.06, 0.42, dark, x + 1.7, 0.03, z + 1); cyl(g, 0.025, 1.15, metal, x + 1.7, 0.09, z + 0.82); soft(g, 0.28, 0.16, 0.05, white, x + 1.7, 1.2, z + 0.84, 0.02); plant(g, x + 2.45, z + 1.4, 0.9);
      picture(g, x - 1.5, 1.15, -3.97, 0x79a94f);
    } else if (name === "1-2") {
      desk(g, x - 1.2, z - 0.3); shelf(g, x - 2.2, z - 1.65); rug(g, x + 1.35, z + 0.2, 1.15, 0xcfd8dc);
      cyl(g, 0.62, 0.05, oak, x + 1.35, 0.72, z + 0.2); cyl(g, 0.05, 0.7, dark, x + 1.35, 0.03, z + 0.2); cyl(g, 0.3, 0.03, dark, x + 1.35, 0.03, z + 0.2);
      chair(g, x + 1.35, z + 1.05, 1); chair(g, x + 1.35, z - 0.65, -1); soft(g, 0.36, 0.02, 0.25, metal, x + 1.35, 0.78, z + 0.25, 0.008); plant(g, x + 2.45, z - 1.4, 1.1);
    } else {
      rug(g, x - 0.6, z + 0.2, 1.3, 0xd9cbb4);
      soft(g, 2.2, 0.38, 0.8, mat(0x8a6f5c, { roughness: 1 }), x - 0.6, 0.08, z - 1.2, 0.08); soft(g, 2.2, 0.46, 0.2, mat(0x8a6f5c, { roughness: 1 }), x - 0.6, 0.4, z - 1.52, 0.07);
      [-1.2, 0].forEach((dx) => soft(g, 0.42, 0.36, 0.14, mat(dx ? 0xe0a06a : 0x5f9aa0, { roughness: 1 }), x + dx, 0.47, z - 1.3, 0.06).rotation.x = -0.25);
      cyl(g, 0.42, 0.04, oak, x - 0.6, 0.38, z + 0.2); cyl(g, 0.03, 0.36, dark, x - 0.6, 0.03, z + 0.2); cyl(g, 0.04, 0.09, white, x - 0.5, 0.42, z + 0.15);
      cabinet(g, x + 1.85, z - 1.55, 1.5); soft(g, 0.3, 0.38, 0.32, dark, x + 1.4, 0.89, z - 1.55, 0.03); box(g, 0.1, 0.05, 0.01, screenOn, x + 1.4, 1.15, z - 1.38); plant(g, x + 2.4, z + 1.35, 1.1); plant(g, x - 2.5, z - 1.4, 1.1);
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
      group.children.at(-1).userData.room = [f, r];
      const lamp = new THREE.PointLight(0xffd99a, 0, 6, 1.6);
      lamp.position.set(x, 2.3, z);
      group.add(lamp);
      const inside = new THREE.Group();
      group.add(inside);
      furnish(inside, f, r, x, z);
      // Etiket: oda adi ve anlik deger
      const tag = document.createElement("canvas");
      tag.width = 512; tag.height = 128;
      const map = new THREE.CanvasTexture(tag);
      map.colorSpace = THREE.SRGBColorSpace;
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, toneMapped: false }));
      sprite.renderOrder = 5;
      sprite.position.set(x, 2.45, z);
      sprite.scale.set(3, 0.75, 1);
      group.add(sprite);
      let last = "";
      const label = (value, active) => {
        if (last === value + active) return;
        last = value + active;
        const c = tag.getContext("2d");
        c.clearRect(0, 0, 512, 128);
        c.fillStyle = active ? "#0b63bd" : "#ffffff"; c.beginPath(); c.roundRect(8, 14, 496, 100, 50); c.fill();
        c.lineWidth = 3; c.strokeStyle = active ? "#0b63bd" : "#b9c9d8"; c.stroke();
        c.textBaseline = "middle"; c.fillStyle = active ? "#fff" : "#12263a"; c.font = "700 40px sans-serif"; c.textAlign = "left"; c.fillText(rooms[r], 44, 66, 280);
        c.font = "600 36px sans-serif"; c.textAlign = "right"; c.fillStyle = active ? "#dcecff" : "#0b63bd"; c.fillText(value, 470, 66, 170);
        map.needsUpdate = true;
      };
      return { floorMat, lamp, sprite, inside, label };
    });

    // Ic duvarlar, supurgelik ve pencereler (yalnizca secili katta gorunur)
    const interior = new THREE.Group();
    group.add(interior);
    const wallMat = mat(0xf3f0ea, { roughness: 0.95 }), cap = mat(0x3a4652);
    [[-4.6, 0, 2.8, 0.12], [-0.9, 0, 1.8, 0.12], [0.9, 0, 1.8, 0.12], [4.6, 0, 2.8, 0.12], [0, -3, 0.12, 2], [0, -0.6, 0.12, 1.2], [0, 0.6, 0.12, 1.2], [0, 3, 0.12, 2]]
      .forEach(([x, z, w, d]) => { box(interior, w, 1.1, d, wallMat, x, 0, z); box(interior, w + 0.01, 0.025, d + 0.01, cap, x, 1.1, z); box(interior, w + 0.02, 0.1, d + 0.03, white, x, 0.03, z); });
    [[0, -4.1, 12.4, 0.2], [-6.1, 0, 0.2, 8], [6.1, 0, 0.2, 8]].forEach(([x, z, w, d]) => { box(interior, w, 1.9, d, wallMat, x, 0, z); box(interior, w + 0.01, 0.03, d + 0.01, cap, x, 1.9, z); });
    [-2, 2].forEach((z) => [-1, 1].forEach((side) => { box(interior, 0.24, 1.05, 1.9, white, side * 6.1, 0.65, z); box(interior, 0.26, 0.93, 1.78, mat(0xbfe0f2, { emissive: 0x9fcdea, emissiveIntensity: 0.35, roughness: 0.05 }), side * 6.1, 0.71, z); box(interior, 0.28, 0.93, 0.05, white, side * 6.1, 0.71, z); }));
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
  b.fillStyle = "#0b63bd"; b.font = "700 96px Sora, sans-serif"; b.textAlign = "center"; b.textBaseline = "middle"; b.fillText("AKILLI KLİNİK", 512, 86);
  const boardMap = new THREE.CanvasTexture(board);
  boardMap.colorSpace = THREE.SRGBColorSpace;
  add(porch, new THREE.PlaneGeometry(3.6, 0.56), new THREE.MeshStandardMaterial({ map: boardMap, roughness: 0.6 }), 0, 2.93, 5.62, false);

  // Oda ici gorunum: tam boy duvarlar, tavan ve pencere yalnizca iceri girince kurulur
  let close = null, look = 0, lastRooms = null;
  const shells = new Map();
  const shell = (f, r) => {
    const key = f + "-" + r;
    if (shells.has(key)) return shells.get(key);
    const [x, z] = SPOTS[r], s = Math.sign(x), g = new THREE.Group();
    floors[f].group.add(g);
    const wall = mat(0xf1ede4, { roughness: 0.95 }), accent = mat([0x9dbdb9, 0xd9c6a8, 0xa9bccb, 0xc9d3bf][(f * 2 + r) % 4], { roughness: 0.95 });
    box(g, 6, 2.9, 0.08, accent, x, 0, z - 1.99, false);
    box(g, 6, 2.9, 0.08, wall, x, 0, z + 1.99, false);
    box(g, 0.08, 2.9, 4, wall, x - s * 2.99, 0, z, false);
    box(g, 0.08, 2.9, 4, wall, x + s * 2.99, 0, z, false);
    box(g, 6, 0.06, 4, mat(0xfbfaf6, { emissive: 0x555049 }), x, 2.9, z, false);
    box(g, 0.06, 1.7, 2.8, mat(0xbfe0f2, { emissive: 0x9fcdea, emissiveIntensity: 0.7 }), x + s * 2.93, 0.7, z, false);
    [-1.4, -0.47, 0.47, 1.4].forEach((d) => box(g, 0.09, 1.78, 0.06, dark, x + s * 2.92, 0.66, z + d, false));
    [-1.4, 1.4].forEach((d) => box(g, 1.1, 0.03, 0.3, mat(0xffffff, { emissive: 0xfff0d2 }), x + d, 2.87, z, false));
    shells.set(key, g);
    return g;
  };
  const showClose = () => {
    floors.forEach((floor, f) => {
      const here = close && close[0] === f;
      floor.interior.children.forEach((c) => (c.visible = !here || c === floor.doctors || c === floor.patients));
      floor.glow.forEach((g, r) => { if (close) { g.inside.visible = here && close[1] === r; g.sprite.visible = false; } });
    });
    shells.forEach((g, key) => (g.visible = !!close && key === close.join("-")));
    const room = close && lastRooms?.[close[0]][close[1]];
    renderer.toneMappingExposure = room && !room.on ? 0.3 : 0.92;
    camera.fov = close ? 68 : 30;
    camera.updateProjectionMatrix();
  };

  // Kamera ve gorunum
  let selected = -1, yaw = 0.6, targetY = 1.4, distance = 32, frame = 0;
  const view = { yaw, targetY, distance };
  const render = () => {
    if (close) {
      const [f, r] = close, [x, z] = SPOTS[r], s = Math.sign(x), y = f * H;
      camera.position.set(x - s * 2.55, y + 1.85, z + 1.7);
      const angle = Math.atan2(s * 3.1, -2.7) + look;
      camera.lookAt(camera.position.x + Math.sin(angle) * 4, y + 0.6, camera.position.z + Math.cos(angle) * 4);
      renderer.render(scene, camera);
      return;
    }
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
    enter(floor, room) {
      api.setFloor(floor);
      close = [floor, room];
      look = 0;
      shell(floor, room);
      floors.forEach((fl, i) => (fl.group.visible = i === floor));
      showClose();
      animate();
    },
    setFloor(index) {
      close = null;
      showClose();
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
    // rooms[kat][oda] = { on, level, temp, co2 }; mode: light | temp | air
    setRooms(rooms, mode, active) {
      lastRooms = rooms;
      rooms.forEach((list, f) => list.forEach((room, r) => {
        const g = floors[f].glow[r];
        const power = room.on ? 0.35 + room.level / 100 : 0;
        if (mode === "light") g.floorMat.color.set(0x5f6f84).lerp(new THREE.Color(0xe2bd8a), room.on ? 0.45 + room.level / 180 : 0);
        else {
          const k = mode === "temp" ? (room.temp - 17) / 11 : (room.co2 - 450) / 900;
          g.floorMat.color.setHSL(0.58 - Math.min(Math.max(k, 0), 1) * 0.56, 0.75, 0.55);
        }
        g.lamp.intensity = mode === "light" ? 2 * power : 0.6;
        g.label(mode === "air" ? Math.round(room.co2) + " ppm" : mode === "temp" ? room.temp.toLocaleString(lang, { maximumFractionDigits: 1 }) + "°" : room.on ? (room.level / 100).toLocaleString(lang, { style: "percent" }) : "—", active && active[0] === f && active[1] === r);
        floors[f].glass[r].emissiveIntensity = 0.45 * power;
        floors[f].glass[r].color.set(room.on ? 0x8a7a63 : 0x2f4a63);
      }));
      if (close) showClose();
      animate();
    },
    // doctors: [[kat, oda]], busy: [[kat, oda]], waiting: bekleyen sayisi
    setPeople(doctors, busy, waiting) {
      floors.forEach((floor) => { floor.doctors.clear(); floor.patients.clear(); });
      const hairs = [0x4a2c1f, 0x2b211d, 0x8a4b25, 0x1f1a18];
      doctors.forEach(([f, r], i) => person(floors[f].doctors, SPOTS[r][0] - 0.45, SPOTS[r][1] + 0.75, { hair: hairs[i % 4] }, false, -0.9));
      busy.forEach(([f, r]) => { person(floors[f].patients, SPOTS[r][0] + 0.35, SPOTS[r][1] + 1.2, { top: 0xb8604a, legs: 0x4a5560 }, true, Math.PI); });
      const tops = [0x6d5f94, 0x3d7f74, 0xb9853d, 0x566f8c];
      for (let i = 0; i < Math.min(waiting, 4); i++) person(floors[0].patients, SPOTS[2][0] - 1.65 + i * 1.1, SPOTS[2][1] + 1.3, { top: tops[i], hair: hairs[(i + 2) % 4] }, true, Math.PI);
      animate();
    },
    setDoor(open) { leaves.forEach((l, i) => (l.position.x = (i ? 1 : -1) * (open ? 1.3 : 0.52))); animate(); },
    turn(dir) {
      if (close) look = Math.min(Math.max(look - dir * 0.35, -0.7), 0.7);
      else yaw += dir * Math.PI / 4;
      animate();
    },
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
  let last = null, moved = 0;
  renderer.domElement.addEventListener("pointerdown", (e) => { last = e.clientX; moved = 0; });
  addEventListener("pointermove", (e) => {
    if (last === null) return;
    moved += Math.abs(last - e.clientX);
    if (close) look = Math.min(Math.max(look + (e.clientX - last) / 250, -0.7), 0.7);
    else view.yaw = yaw += (last - e.clientX) / 150;
    last = e.clientX;
    render();
  });
  ["pointerup", "pointercancel"].forEach((type) => addEventListener(type, () => (last = null)));

  // Tiklanan oda (bina gorunumunde kat) secilir
  const ray = new THREE.Raycaster();
  renderer.domElement.addEventListener("click", (e) => {
    if (moved > 6 || close) return;
    const b = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), camera);
    if (selected < 0) {
      const hit = ray.intersectObjects(floors.map((f) => f.facade))[0];
      if (hit) onPick(Math.min(Math.floor(hit.point.y / H), floors.length - 1) || 0, null);
      return;
    }
    const point = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -selected * H), new THREE.Vector3());
    if (point && Math.abs(point.x) < 6 && Math.abs(point.z) < 4) onPick(selected, (point.x > 0 ? 1 : 0) + (point.z > 0 ? 2 : 0));
  });

  return api;
}
