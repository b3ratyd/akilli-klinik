// Iki katli butik klinik binasi: gercek dokular, HDR gokyuzu ve bekleyince netlesen isik
import * as THREE from "./vendor/three.module.min.js";

const H = 3.2; // kat araligi
const SPOTS = [[-3, -2], [3, -2], [-3, 2], [3, 2]]; // oda merkezleri (12 x 8 m)
const FILES = new URL("./3d/", import.meta.url).href;
const SUN = new THREE.Vector3(-0.62, 0.3, 0.55); // batan gunes: alcak ve yandan
const SAMPLES = 48; // goruntu durunca biriktirilen kare sayisi

// Kurulum parcalara bolunur: aralarda sayfa kaydirma ve tiklamaya yanit verir
const breathe = () => new Promise((ok) => setTimeout(ok));

export async function createClinic(host, names, { lang = "tr", calm = false, onPick = () => {}, samples = 16 } = {}) { // samples: ekranda duran goruntu icin biriktirilen kare (0: hic)
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
  renderer.shadowMap.enabled = samples > 0; // kaydirmali turda golge yok: akicilik icin
  renderer.shadowMap.autoUpdate = false; // golge yalnizca sahne degisince hesaplanir
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.autoClear = false;
  renderer.debug.checkShaderErrors = false; // acilistaki beklemeyi kisaltir
  renderer.domElement.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const tags = new THREE.Scene(); // oda etiketleri en uste ayri cizilir
  const camera = new THREE.PerspectiveCamera(30, 4 / 3, 0.1, 400);
  scene.fog = new THREE.Fog(new THREE.Color(0x3b2a33), 40, 170);

  // Dokular
  const manager = new THREE.LoadingManager();
  const ready = new Promise((ok) => (manager.onLoad = ok));
  manager.itemStart("modeller");
  const loader = new THREE.TextureLoader(manager), textures = new Map();
  const tex = (name, size = 1, color = true) => {
    const key = name + size;
    if (!textures.has(key)) {
      const t = loader.load(FILES + name + ".webp");
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.setScalar(1 / size); // kaplama olculeri metredir
      t.anisotropy = 8;
      if (color) t.colorSpace = THREE.SRGBColorSpace;
      textures.set(key, t);
    }
    return textures.get(key);
  };
  const pbr = (map, size, { normal, ...extra } = {}) => new THREE.MeshStandardMaterial({ map: map && tex(map, size), normalMap: normal ? tex(normal, size, false) : null, roughness: 0.85, ...extra });

  // Alacakaranlik gokyuzu: tuvale cizilir, hem arka plan hem ortam isigidir
  const SKY = 1.5;
  {
    const c = document.createElement("canvas");
    c.width = 2048; c.height = 1024;
    const g = c.getContext("2d");
    g.scale(2, 2);
    const sky = g.createLinearGradient(0, 0, 0, 512);
    [[0, "#0f0c16"], [0.26, "#191322"], [0.36, "#2a1f35"], [0.42, "#54405f"], [0.46, "#8f6f8c"], [0.485, "#c9a3b4"], [0.499, "#e6c6cc"], [0.506, "#b893a4"], [0.525, "#7c627a"], [0.56, "#453748"], [0.62, "#2a1f2a"], [0.72, "#1d171f"], [1, "#120f15"]].forEach(([at, color]) => sky.addColorStop(at, color));
    g.fillStyle = sky; g.fillRect(0, 0, 1024, 512);
    // ince yatay bulut seritleri
    for (let i = 0; i < 60; i++) {
      const y = 150 + ((i * 53) % 95), x = (i * 197) % 1024, w = 90 + ((i * 71) % 200), k = (y - 150) / 95;
      const m = g.createRadialGradient(0, 0, 0, 0, 0, w);
      m.addColorStop(0, `rgba(${190 + k * 60},${105 + k * 60},${110 + k * 10},${0.05 + k * 0.1})`); m.addColorStop(1, "rgba(190,110,110,0)");
      [x, x - 1024, x + 1024].forEach((at) => { g.save(); g.translate(at, y); g.scale(1, 0.045); g.fillStyle = m; g.fillRect(-w, -w, w * 2, w * 2); g.restore(); });
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.mapping = THREE.EquirectangularReflectionMapping;
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(t).texture;
    scene.background = t;
    scene.backgroundIntensity = 1.05;
    pmrem.dispose();
  }
  const shiny = (m, power = 1) => { m.envMapIntensity = SKY * power; m.envMap = scene.environment; return m; };

  await breathe();
  // Isiklar: gunes, gokten gelen yaygin isik, oda lambasi
  const shade = (light, size, reach) => {
    light.castShadow = true;
    light.shadow.mapSize.set(size, size);
    light.shadow.bias = -0.0005;
    light.shadow.normalBias = 0.025;
    if (reach) Object.assign(light.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 90 });
    scene.add(light);
    return light;
  };
  const sun = shade(new THREE.DirectionalLight(0xffdccb, 1), 2048, 19);
  const air = shade(new THREE.DirectionalLight(0xb9a4d6, 0), 1024, 19);
  const bulb = shade(new THREE.PointLight(0xffe2bd, 0, 9, 1.4), 1024);
  bulb.shadow.camera.near = 0.05;
  const fill = new THREE.HemisphereLight(0xffe9d2, 0xb99c80, 0);
  scene.add(fill, sun.target, air.target);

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
  const box = (p, w, h, d, material, x, y, z, shadow) => {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
    [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]].forEach(([a, b], k) => { for (let i = k * 4; i < k * 4 + 4; i++) uv.setXY(i, uv.getX(i) * a + x + z, uv.getY(i) * b + y); });
    return add(p, g, material, x, y + h / 2, z, shadow);
  };
  const cyl = (p, r, h, material, x, y, z, r2 = r) => add(p, new THREE.CylinderGeometry(r, r2, h, 28), material, x, y + h / 2, z);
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
  const limb = (p, r, a, b, material, r2 = r) => {
    const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b);
    const m = add(p, new THREE.CylinderGeometry(r2, r, from.distanceTo(to), 10), material, 0, 0, 0);
    m.position.copy(from).add(to).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.sub(from).normalize());
    return m;
  };

  // Ayni malzemeli parcalar tek aga birlesir: cizim cagrisi azalir, telefonda akici kalir
  const merge = (group) => {
    group.updateMatrixWorld(true);
    const back = group.matrixWorld.clone().invert(), sets = new Map();
    group.traverse((o) => {
      if (!o.isMesh) return;
      const key = o.material.uuid + o.castShadow;
      if (!sets.has(key)) sets.set(key, []);
      sets.get(key).push(o);
    });
    group.clear();
    sets.forEach((list) => {
      const parts = list.map((o) => (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(back.clone().multiply(o.matrixWorld)));
      const geometry = new THREE.BufferGeometry();
      for (const [name, { itemSize }] of Object.entries(parts[0].attributes)) {
        const all = new Float32Array(parts.reduce((n, g) => n + g.attributes[name].array.length, 0));
        let at = 0;
        parts.forEach((g) => { all.set(g.attributes[name].array, at); at += g.attributes[name].array.length; });
        geometry.setAttribute(name, new THREE.BufferAttribute(all, itemSize));
      }
      add(group, geometry, list[0].material, 0, 0, 0, list[0].castShadow);
    });
    return group;
  };

  // Malzemeler
  const plaster = (color, extra) => pbr(null, 1.2, { normal: "siva-n", color, roughness: 0.95, ...extra });
  const metal = shiny(mat(0xc4c6c8, { metalness: 0.9, roughness: 0.32 }), 0.45);
  const brass = shiny(mat(0xb08d57, { metalness: 0.9, roughness: 0.35 }), 0.7);
  const dark = mat(0x24262a, { roughness: 0.5 });
  const white = mat(0xf3efe7, { roughness: 0.45 });
  const oak = pbr("mese", 1, { roughness: 0.5 });
  const wood = pbr("ahsap", 1.3, { normal: "ahsap-n", roughness: 0.65 });
  const stone = mat(0xe2dacd, { roughness: 0.25 });
  const cloth = (color) => pbr(null, 0.3, { normal: "kumas-n", color, roughness: 1 });
  const sage = cloth(0x93a78f), sand = cloth(0xd3c4ab), clay = cloth(0x3f8068), cream = cloth(0xeeeae0);

  // Kucuk cizimler: ekran, tablo, gunes paneli
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const drawn = (w, h, paint, extra = {}) => {
    const c = Object.assign(document.createElement("canvas"), { width: w, height: h });
    paint(c.getContext("2d"), w, h);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return new THREE.MeshStandardMaterial({ map, roughness: 0.6, ...(extra.glow ? { emissive: 0xffffff, emissiveMap: map, emissiveIntensity: extra.glow, roughness: 0.2 } : {}) });
  };
  const screenOn = drawn(256, 160, (g) => {
    g.fillStyle = "#f4f7f9"; g.fillRect(0, 0, 256, 160); g.fillStyle = "#1f4f5e"; g.fillRect(0, 0, 44, 160);
    g.fillStyle = "#8fb0b5"; for (let i = 0; i < 6; i++) g.fillRect(10, 14 + i * 20, 24, 6);
    g.fillStyle = "#d9e5e6"; [[54, 12], [120, 12], [186, 12]].forEach(([x, y]) => g.fillRect(x, y, 58, 34));
    g.strokeStyle = "#2f8f83"; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 12; i++) g.lineTo(58 + i * 16, 112 - Math.sin(i * 0.9) * 14 - i * 2); g.stroke();
    g.fillStyle = "#c9ccd0"; for (let i = 0; i < 3; i++) g.fillRect(56, 130 + i * 9, 170 - i * 30, 4);
  }, { glow: 0.55 });
  const scan = drawn(200, 240, (g) => { // goruntuleme ekrani: soluk gogus filmi
    g.fillStyle = "#0a0f14"; g.fillRect(0, 0, 200, 240); g.filter = "blur(3px)"; g.strokeStyle = "#8ea3ae"; g.lineCap = "round";
    g.lineWidth = 12; g.beginPath(); g.moveTo(100, 20); g.lineTo(100, 220); g.stroke(); g.lineWidth = 5;
    for (let i = 0; i < 8; i++) [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(100, 50 + i * 18); g.quadraticCurveTo(100 + s * 70, 40 + i * 18, 100 + s * (58 + i * 3), 84 + i * 17); g.stroke(); });
  }, { glow: 0.5 });
  const arts = [["#e9ddc8", "#c07a56", "#7d8f78"], ["#efe6d6", "#7d8f78", "#d8a978"], ["#e6d9c6", "#51666b", "#c98f63"]].map(([paper, a, b]) => drawn(320, 230, (g) => {
    g.fillStyle = "#f7f2e8"; g.fillRect(0, 0, 320, 230); g.fillStyle = paper; g.fillRect(28, 26, 264, 178);
    g.fillStyle = b; g.beginPath(); g.arc(210, 86, 36, 0, 7); g.fill();
    g.fillStyle = a; g.beginPath(); g.moveTo(28, 204); g.quadraticCurveTo(110, 70, 200, 204); g.fill();
    g.globalAlpha = 0.75; g.fillStyle = "#3f4f48"; g.beginPath(); g.moveTo(120, 204); g.quadraticCurveTo(220, 110, 292, 176); g.lineTo(292, 204); g.fill();
    g.globalAlpha = 0.06; for (let i = 0; i < 1500; i++) { g.fillStyle = i % 2 ? "#000" : "#fff"; g.fillRect(rnd() * 320, rnd() * 230, 2, 2); }
  }));

  await breathe();
  // Yapraklar: gercek yaprak fotografindan dal kumeleri, normali disa donuk
  const leafMat = new THREE.MeshStandardMaterial({ map: tex("yaprak"), alphaTest: 0.38, side: THREE.DoubleSide, vertexColors: true, color: 0xdfe8b8, roughness: 0.85 });
  leafMat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;"); };
  const bark = pbr("kabuk", 0.6);
  const foliage = (blobs, count, size) => {
    const pos = [], nor = [], uv = [], col = [];
    const total = blobs.reduce((n, b) => n + b[3] ** 2, 0), c = new THREE.Vector3(), up = new THREE.Vector3(), side = new THREE.Vector3(), n = new THREE.Vector3(), v = new THREE.Vector3();
    const low = Math.min(...blobs.map((b) => b[1] - b[3])), high = Math.max(...blobs.map((b) => b[1] + b[3]));
    const middle = blobs.reduce((s, b) => s.add(v.set(b[0], b[1], b[2])), new THREE.Vector3()).divideScalar(blobs.length).clone();
    blobs.forEach(([bx, by, bz, r]) => {
      for (let i = 0; i < Math.round((count * r * r) / total); i++) {
        const out = Math.cbrt(rnd()), s = size * (0.7 + rnd() * 0.6);
        up.set(rnd() - 0.5, (rnd() - 0.5) * 0.9, rnd() - 0.5).normalize();
        c.set(bx, by, bz).addScaledVector(up, r * out);
        n.copy(c).sub(middle).normalize().multiplyScalar(0.6).addScaledVector(up, 0.5).add(v.set(0, 0.35, 0)).normalize();
        up.add(v.set((rnd() - 0.5) * 1.3, rnd() * 0.5, (rnd() - 0.5) * 1.3)).normalize();
        side.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).cross(up).normalize();
        const light = (0.38 + 0.42 * out + 0.3 * ((c.y - low) / (high - low))) * (0.85 + rnd() * 0.25), warm = 0.9 + rnd() * 0.2;
        [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]].forEach(([a, b]) => {
          v.copy(c).addScaledVector(side, a * s * 0.5).addScaledVector(up, (b - 0.4) * s);
          pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); uv.push((a + 1) / 2, b); col.push(light * warm, light, light * 0.82);
        });
      }
    });
    const g = new THREE.BufferGeometry();
    [["position", pos, 3], ["normal", nor, 3], ["uv", uv, 2], ["color", col, 3]].forEach(([k, a, s]) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)));
    return g;
  };
  const tree = (p, x, y, z, h, { cards = 900, size = 0.62, spread = 1 } = {}) => {
    const g = new THREE.Group(), stem = h * 0.42, blobs = [];
    g.position.set(x, y, z); g.rotation.y = rnd() * 6; p.add(g);
    limb(g, h * 0.026, [0, 0, 0], [h * 0.015, stem, 0], bark, h * 0.018);
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4, r = i ? h * (0.13 + rnd() * 0.09) * spread : 0, top = stem + h * (0.12 + (i ? rnd() * 0.3 : 0.36));
      limb(g, h * 0.013, [h * 0.012, stem * (0.82 + rnd() * 0.18), 0], [Math.cos(a) * r, top, Math.sin(a) * r], bark, h * 0.004);
      blobs.push([Math.cos(a) * r, top, Math.sin(a) * r, h * (0.12 + rnd() * 0.05)]);
    }
    add(g, foliage(blobs, cards, size), leafMat, 0, 0, 0);
  };

  const pot = mat(0xd9cfc0, { roughness: 0.8 });
  const plant = (p, x, z, s = 1) => { // saksida ic mekan agaci
    cyl(p, 0.21 * s, 0.38 * s, pot, x, 0.03, z, 0.16 * s);
    cyl(p, 0.19 * s, 0.02, mat(0x3f3226), x, 0.4 * s, z);
    tree(p, x, 0.38 * s, z, 1.45 * s, { cards: 95, size: 0.3 * s, spread: 0.9 });
  };

  // Hazir modeller: kisiler ve koltuk (modeller.bin), gelince yerlerine konur
  const models = new Map();
  let loaded = false;
  let finish;
  const built = new Promise((ok) => (finish = ok)); // modeller, bina kurulup birlestirildikten sonra yerine konur
  fetch(FILES + "modeller.bin").then(async (r) => { const buffer = await r.arrayBuffer(); await built; return buffer; }).then((buffer) => {
    const size = new DataView(buffer).getUint32(0, true), at = 4 + size;
    JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size))).meshes.forEach(({ name, tex: file, n, count, lo, size: s, at: [p, q, t, i] }) => {
      const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3);
      new Uint16Array(buffer, at + p, n * 3).forEach((v, k) => (pos[k] = lo[k % 3] + (v / 65535) * s[k % 3]));
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(new Int8Array(buffer, at + q, n * 3)).map((v) => v / 127), 3));
      g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(new Uint16Array(buffer, at + t, n * 2)).map((v) => v / 65535), 2));
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(buffer, at + i, count), 1));
      const map = tex(file);
      map.flipY = false;
      const material = new THREE.MeshStandardMaterial({ map, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.78 });
      // Deri gri, ahsap sicak tonludur: yalniz deri adacayina boyanir
      if (name === "koltuk") material.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.46, 0.53, 0.44), smoothstep(0.5, 0.72, diffuseColor.b / max(diffuseColor.r, 0.001)));"); };
      models.set(name, [g, material]);
    });
    loaded = true;
    waitingFor.splice(0).forEach((put) => put());
  }).catch(() => {}).then(() => manager.itemEnd("modeller"));
  const waitingFor = [];
  const model = (p, name, x, y, z, turn = 0, scale = 1, tone = null) => {
    const spot = new THREE.Group();
    spot.position.set(x, y, z); spot.rotation.y = turn; spot.scale.setScalar(scale);
    p.add(spot);
    const put = () => { const [g, m] = models.get(name); add(spot, g, tone ? toned(name, m, tone) : m, 0, 0, 0); };
    if (loaded) put(); else waitingFor.push(put);
    return spot;
  };
  // Ayni modelin farkli kiyafet renklisi: dokunun kiyafet ceyregi yeniden boyanir
  const toned = (name, base, tone) => {
    const key = name + tone;
    if (!models.has(key)) {
      const c = Object.assign(document.createElement("canvas"), { width: 1024, height: 1024 }), g = c.getContext("2d"), map = new THREE.CanvasTexture(c), m = base.clone();
      const paint = () => { g.drawImage(base.map.image, 0, 0); g.globalCompositeOperation = "color"; g.fillStyle = tone; g.fillRect(512, 0, 512, 512); g.globalCompositeOperation = "source-over"; map.needsUpdate = true; };
      Object.assign(map, { flipY: false, colorSpace: THREE.SRGBColorSpace });
      ready.then(() => { if (base.map.image) { paint(); refresh(); } });
      m.map = map;
      models.set(key, m);
    }
    return models.get(key);
  };

  // Mobilyalar
  const chairs = []; // koltuklar birlesmeyen ayri grupta durur
  const chair = (p, x, z, turn = Math.PI) => chairs.push([p, x, z, turn]);
  const officeChair = (p, x, z, turn = 0) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = turn; p.add(g);
    soft(g, 0.52, 0.1, 0.5, sand, 0, 0.45, 0, 0.05); soft(g, 0.46, 0.56, 0.07, sand, 0, 0.62, 0.25, 0.035).rotation.x = 0.1; box(g, 0.05, 0.3, 0.02, dark, 0, 0.45, 0.3);
    [-0.29, 0.29].forEach((dx) => { soft(g, 0.05, 0.03, 0.28, dark, dx, 0.66, 0.02, 0.01); box(g, 0.03, 0.2, 0.05, dark, dx, 0.47, 0.06); });
    cyl(g, 0.028, 0.34, metal, 0, 0.11, 0);
    for (let i = 0; i < 5; i++) { const a = i * 1.257; limb(g, 0.02, [0, 0.12, 0], [Math.cos(a) * 0.28, 0.08, Math.sin(a) * 0.28], metal, 0.013); ball(g, 0.03, dark, Math.cos(a) * 0.28, 0.05, Math.sin(a) * 0.28); }
  };
  const monitor = (p, x, y, z, material = screenOn) => {
    soft(p, 0.62, 0.37, 0.03, dark, x, y + 0.13, z, 0.01); add(p, new THREE.PlaneGeometry(0.595, 0.345), material, x, y + 0.315, z + 0.017, false);
    box(p, 0.05, 0.2, 0.02, metal, x, y, z - 0.03); soft(p, 0.22, 0.012, 0.16, metal, x, y, z - 0.02, 0.005);
  };
  const desk = (p, x, z) => {
    soft(p, 1.6, 0.045, 0.75, oak, x, 0.73, z, 0.012);
    [-0.72, 0.72].forEach((dx) => [-0.3, 0.3].forEach((dz) => limb(p, 0.014, [x + dx, 0.03, z + dz], [x + dx * 0.95, 0.74, z + dz * 0.95], oak, 0.026)));
    soft(p, 0.4, 0.5, 0.58, white, x + 0.5, 0.06, z, 0.015); box(p, 0.4, 0.02, 0.56, oak, x + 0.5, 0.56, z);
    [0.22, 0.4].forEach((y) => { box(p, 0.39, 0.004, 0.005, dark, x + 0.5, y + 0.06, z + 0.29); box(p, 0.12, 0.012, 0.02, brass, x + 0.5, y, z + 0.3); });
    monitor(p, x - 0.1, 0.775, z - 0.2);
    soft(p, 0.42, 0.016, 0.13, white, x - 0.1, 0.775, z + 0.12, 0.007); for (let i = 0; i < 4; i++) box(p, 0.39, 0.004, 0.021, mat(0xd4cec4), x - 0.1, 0.791, z + 0.077 + i * 0.028);
    soft(p, 0.06, 0.025, 0.1, white, x + 0.2, 0.775, z + 0.12, 0.012);
    box(p, 0.21, 0.012, 0.29, white, x - 0.55, 0.775, z + 0.08).rotation.y = 0.2; limb(p, 0.004, [x - 0.6, 0.79, z], [x - 0.5, 0.79, z + 0.11], dark);
    cyl(p, 0.037, 0.085, mat(0xb5745a, { roughness: 0.4 }), x + 0.48, 0.775, z - 0.12);
    // masa lambasi
    cyl(p, 0.07, 0.015, brass, x - 0.62, 0.775, z - 0.24); limb(p, 0.007, [x - 0.62, 0.78, z - 0.24], [x - 0.66, 1.12, z - 0.24], brass); limb(p, 0.007, [x - 0.66, 1.12, z - 0.24], [x - 0.5, 1.22, z - 0.18], brass); cyl(p, 0.03, 0.09, brass, x - 0.47, 1.13, z - 0.17, 0.07);
    officeChair(p, x - 0.1, z + 0.72, 0.15);
  };
  const bed = (p, x, z, tone = sage) => { // ahsap kasali muayene koltugu
    soft(p, 0.7, 0.3, 1.7, oak, x, 0.06, z, 0.02); soft(p, 0.78, 0.06, 1.95, white, x, 0.38, z, 0.02);
    soft(p, 0.8, 0.13, 1.32, tone, x, 0.44, z + 0.32, 0.055); const head = soft(p, 0.8, 0.13, 0.68, tone, x, 0.5, z - 0.62, 0.055); head.rotation.x = 0.34;
    box(p, 0.55, 0.004, 1.28, cream, x, 0.571, z + 0.33); soft(p, 0.5, 0.11, 0.3, cream, x, 0.72, z - 0.76, 0.055).rotation.x = 0.34;
    soft(p, 0.82, 0.03, 0.42, sand, x, 0.565, z + 0.72, 0.014); soft(p, 0.05, 0.13, 0.42, sand, x + 0.405, 0.45, z + 0.72, 0.012);
    // ayakli lamba ve tabure
    cyl(p, 0.14, 0.02, brass, x - 0.66, 0.03, z - 1.05); limb(p, 0.012, [x - 0.66, 0.04, z - 1.05], [x - 0.66, 1.62, z - 1.05], brass); limb(p, 0.01, [x - 0.66, 1.62, z - 1.05], [x - 0.22, 1.78, z - 0.66], brass);
    cyl(p, 0.07, 0.12, white, x - 0.2, 1.67, z - 0.64, 0.16);
    cyl(p, 0.18, 0.08, sand, x + 0.78, 0.46, z + 0.45); cyl(p, 0.025, 0.42, brass, x + 0.78, 0.05, z + 0.45); cyl(p, 0.19, 0.02, brass, x + 0.78, 0.03, z + 0.45);
  };
  const trolley = (p, x, z) => { // tekerlekli cihaz sehpasi, tablet ekran
    [0.32, 0.62, 0.9].forEach((y) => soft(p, 0.46, 0.025, 0.36, oak, x, y, z, 0.01)); [[-0.2, -0.15], [0.2, -0.15], [-0.2, 0.15], [0.2, 0.15]].forEach(([dx, dz]) => { cyl(p, 0.01, 0.86, brass, x + dx, 0.07, z + dz); ball(p, 0.03, dark, x + dx, 0.05, z + dz); });
    const t = soft(p, 0.3, 0.22, 0.015, dark, x, 0.93, z - 0.05, 0.006); t.rotation.x = -0.25; const s = add(p, new THREE.PlaneGeometry(0.27, 0.19), screenOn, x, 1.035, z - 0.062, false); s.rotation.x = -0.25;
    [[-0.12, 0.05], [0.02, 0.07], [0.12, 0.03]].forEach(([dx, dz], i) => cyl(p, 0.03, 0.09 + i * 0.03, [white, clay, pot][i], x + dx, 0.645, z + dz)); soft(p, 0.34, 0.07, 0.26, cream, x, 0.345, z, 0.03);
  };
  const cabinet = (p, x, z, w = 1.6) => { // lavabolu ahsap tezgah ve acik raf
    box(p, w - 0.06, 0.08, 0.42, dark, x, 0.03, z); soft(p, w, 0.74, 0.5, oak, x, 0.11, z, 0.008); soft(p, w + 0.04, 0.035, 0.54, stone, x, 0.85, z, 0.01);
    const n = Math.round(w / 0.5); for (let i = 0; i < n; i++) { const c = x - w / 2 + ((i + 0.5) * w) / n; soft(p, w / n - 0.012, 0.71, 0.02, white, c, 0.125, z + 0.255, 0.005); box(p, 0.1, 0.012, 0.018, brass, c, 0.77, z + 0.27); }
    cyl(p, 0.17, 0.09, white, x + w / 4, 0.885, z + 0.02, 0.12); limb(p, 0.011, [x + w / 4, 0.88, z - 0.2], [x + w / 4, 1.16, z - 0.2], brass); limb(p, 0.011, [x + w / 4, 1.155, z - 0.2], [x + w / 4, 1.15, z - 0.04], brass);
    [clay, white, pot].forEach((m, i) => cyl(p, 0.038 - i * 0.004, 0.13 + (i % 2) * 0.05, m, x - w / 3 + i * 0.11, 0.885, z - 0.06)); soft(p, 0.2, 0.09, 0.16, cream, x - 0.02, 0.885, z - 0.02, 0.03);
    box(p, w, 0.03, 0.22, oak, x, 1.42, z - 0.13); [-0.3, -0.12, 0.05].forEach((d, i) => cyl(p, 0.045, 0.1 + i * 0.04, [pot, white, sage][i], x + d * w, 1.45, z - 0.13));
  };
  const shelf = (p, x, z) => {
    [-0.55, 0.55].forEach((dx) => box(p, 0.03, 1.8, 0.32, oak, x + dx, 0.03, z)); box(p, 1.1, 1.78, 0.012, oak, x, 0.03, z - 0.15);
    for (let k = 0; k < 5; k++) {
      box(p, 1.1, 0.028, 0.32, oak, x, 0.06 + k * 0.43, z);
      if (k === 4) continue;
      let at = x - 0.5;
      while (at < x - 0.5 + (k % 2 ? 0.5 : 0.85)) { const w = 0.022 + rnd() * 0.03, h = 0.2 + rnd() * 0.09; box(p, w, h, 0.17 + rnd() * 0.06, mat([0x51666b, 0xd8c7a8, 0x9c5f49, 0x7d8f78, 0xefe8da, 0x3c4348][Math.floor(rnd() * 6)]), at + w / 2, 0.088 + k * 0.43, z + 0.02); at += w + 0.003; }
      if (k % 2) { cyl(p, 0.06, 0.16, k > 2 ? clay : pot, x + 0.3, 0.088 + k * 0.43, z, 0.045); soft(p, 0.2, 0.1, 0.15, sand, x + 0.08, 0.088 + k * 0.43, z + 0.03, 0.02); }
    }
  };
  const picture = (p, x, y, z, k) => { box(p, 0.86, 0.63, 0.03, oak, x, y, z); add(p, new THREE.PlaneGeometry(0.81, 0.58), arts[k % 3], x, y + 0.315, z + 0.017, false); };
  const rug = (p, x, z, w, d, tone) => { soft(p, w, 0.018, d, tone, x, 0.03, z, 0.008); box(p, w - 0.2, 0.002, d - 0.2, cream, x, 0.0475, z); box(p, w - 0.26, 0.002, d - 0.26, tone, x, 0.049, z); };
  const sofa = (p, x, z, w, tone) => {
    soft(p, w, 0.2, 0.82, tone, x, 0.14, z, 0.05); const n = Math.round(w / 0.75), one = (w - 0.32) / n;
    for (let i = 0; i < n; i++) { const c = x - w / 2 + 0.16 + one * (i + 0.5); soft(p, one - 0.01, 0.17, 0.66, tone, c, 0.32, z + 0.06, 0.06); soft(p, one - 0.02, 0.42, 0.18, tone, c, 0.46, z - 0.25, 0.08).rotation.x = -0.14; }
    [-1, 1].forEach((s) => soft(p, 0.17, 0.5, 0.82, tone, x + s * (w / 2 - 0.085), 0.14, z, 0.07)); soft(p, w, 0.62, 0.14, tone, x, 0.14, z - 0.36, 0.06);
    [-1, 1].forEach((s) => [-0.3, 0.3].forEach((dz) => cyl(p, 0.022, 0.12, oak, x + s * (w / 2 - 0.12), 0.03, z + dz)));
    [[-0.3, clay], [0.28, cream]].forEach(([d, m]) => { const c = soft(p, 0.42, 0.4, 0.13, m, x + d * w, 0.49, z - 0.1, 0.06); c.rotation.set(-0.3, 0, d); });
  };
  const table = (p, x, z, r, h) => { cyl(p, r, 0.035, oak, x, h, z); [0, 2.09, 4.19].forEach((a) => limb(p, 0.013, [x + Math.cos(a) * r * 0.75, 0.03, z + Math.sin(a) * r * 0.75], [x + Math.cos(a) * r * 0.45, h, z + Math.sin(a) * r * 0.45], oak, 0.022)); };
  const slats = (p, x, z, w, h = 2.9) => { box(p, w, h, 0.02, dark, x, 0, z, false); for (let d = -w / 2 + 0.03; d < w / 2; d += 0.075) box(p, 0.045, h, 0.03, oak, x + d, 0, z + 0.022); };
  // Akilli oda donanimi: klima ve duvar paneli
  const smartKit = (p, x, z, back) => {
    const wz = z < 0 ? -3.98 : 0.08;
    soft(p, 0.96, 0.28, 0.2, white, x + 1.1, back ? 1.95 : 2.2, wz + 0.1, 0.05); box(p, 0.84, 0.03, 0.02, dark, x + 1.1, back ? 1.98 : 2.23, wz + 0.195);
    soft(p, 0.13, 0.19, 0.02, dark, x - 0.45, 1.25, wz + 0.02, 0.008); add(p, new THREE.PlaneGeometry(0.11, 0.165), screenOn, x - 0.45, 1.345, wz + 0.032, false);
  };
  const clear = shiny(new THREE.MeshStandardMaterial({ color: 0xdfe9ea, metalness: 0.9, roughness: 0.04, transparent: true, opacity: 0.16, depthWrite: false }), 1);
  function furnish(g, floor, room, x, z) {
    const name = `${floor}-${room}`, wall = z < 0 ? -3.98 : 0.065;
    smartKit(g, x, z, z < 0);
    if (["0-1", "0-3", "1-0", "1-3"].includes(name)) {
      bed(g, x - 1.7, z - 0.55, name === "1-0" ? sand : name === "0-3" ? cloth(0x8fa3a8) : sage); trolley(g, x - 0.82, z - 1.45); desk(g, x + 1.55, z + 0.1); plant(g, x + 2.5, z - 1.4, 1);
      chair(g, x + 0.35, z + 1.25); picture(g, x - 1.75, 1.35, wall, floor + room);
      if (name === "0-3") { shelf(g, x + 0.75, z - 1.78); rug(g, x + 0.1, z + 0.5, 1.4, 1.6, clay); } else cabinet(g, x + 0.75, z - 1.68, 1.5);
      if (name === "1-0") { cyl(g, 0.3, 0.02, brass, 0, 0, 0).rotation.x = Math.PI / 2; g.children.at(-1).position.set(x + 0.4, 1.85, wall + 0.01); const m = add(g, new THREE.CircleGeometry(0.28, 40), mirror, x + 0.4, 1.85, wall + 0.024, false); m.rotation.z = 0; }
    } else if (name === "0-0") {
      soft(g, 3, 1.02, 0.5, white, x, 0.03, z + 0.1); for (let i = 0; i < 40; i++) box(g, 0.045, 0.96, 0.03, oak, x - 1.46 + i * 0.075, 0.05, z + 0.365);
      soft(g, 3.12, 0.05, 0.62, stone, x, 1.05, z + 0.1, 0.015); soft(g, 3, 0.05, 0.5, oak, x, 0.73, z - 0.3, 0.015);
      [-0.75, 0.75].forEach((dx) => { monitor(g, x + dx, 0.78, z - 0.22); officeChair(g, x + dx, z - 1, Math.PI); });
      slats(g, x + 0.1, -3.97, 2.3, 2.85); shelf(g, x - 1.95, z - 1.78); plant(g, x + 2.45, z - 1.4, 1.15); cyl(g, 0.08, 0.2, clay, x + 1.25, 1.1, z + 0.1, 0.06); add(g, foliage([[0, 0.16, 0, 0.14]], 26, 0.2), leafMat, x + 1.25, 1.32, z + 0.1);
      [-0.9, 0, 0.9].forEach((dx) => { limb(g, 0.004, [x + dx, 2.9, z + 0.1], [x + dx, 2.3, z + 0.1], dark); add(g, new THREE.SphereGeometry(0.11, 20, 12), bulbMat, x + dx, 2.22, z + 0.1, false); });
      chair(g, x - 1.9, z + 1.3, 2.4); table(g, x - 1.1, z + 1.5, 0.24, 0.45);
    } else if (name === "0-2") {
      rug(g, x, z + 0.15, 2.9, 1.9, sage); for (let i = 0; i < 4; i++) chair(g, x - 1.65 + i * 1.1, z + 1.35);
      sofa(g, x - 0.5, z - 1.35, 2.3, sand); table(g, x - 0.3, z + 0.05, 0.42, 0.4); box(g, 0.24, 0.015, 0.32, clay, x - 0.2, 0.437, z + 0.05).rotation.y = 0.5; cyl(g, 0.05, 0.13, white, x - 0.48, 0.435, z - 0.05, 0.035);
      picture(g, x - 1.15, 1.35, wall, 0); picture(g, x - 0.05, 1.35, wall, 2);
      soft(g, 0.32, 1.02, 0.32, white, x + 1.4, 0.03, z - 1.7, 0.03); box(g, 0.2, 0.2, 0.05, dark, x + 1.4, 0.72, z - 1.55); cyl(g, 0.03, 0.09, white, x + 1.4, 0.73, z - 1.53);
      plant(g, x - 2.45, z - 1.35, 1.2); plant(g, x + 2.4, z - 1.3, 1);
    } else if (name === "1-1") {
      desk(g, x - 1.2, z); shelf(g, x + 0.35, z - 1.78); cabinet(g, x + 1.95, z - 1.68, 1.5); rug(g, x + 0.7, z + 0.6, 1.6, 1.8, sand); chair(g, x + 0.6, z + 1.2, 2.7);
      cyl(g, 0.15, 0.05, oak, x + 1.65, 0.885, z - 1.6, 0.09); [0xb84a3c, 0xd98f3a, 0x8aa05a, 0xc2573f, 0xd9b24a].forEach((c, i) => ball(g, 0.045, mat(c, { roughness: 0.4 }), x + 1.61 + (i % 3) * 0.075, 0.96 + (i > 2) * 0.05, z - 1.64 + (i % 2) * 0.07));
      soft(g, 0.4, 0.05, 0.42, oak, x + 1.75, 0.03, z + 0.9, 0.02); limb(g, 0.018, [x + 1.75, 0.08, z + 0.72], [x + 1.75, 1.2, z + 0.72], brass); soft(g, 0.24, 0.14, 0.04, white, x + 1.75, 1.18, z + 0.74, 0.02);
      plant(g, x + 2.45, z + 0.2, 1); picture(g, x - 1.6, 1.35, wall, 1);
    } else if (name === "1-2") {
      slats(g, x - 0.7, wall - 0.005, 2, 2.85); desk(g, x - 1.2, z - 0.3); shelf(g, x + 1.1, z - 1.76); rug(g, x + 1.35, z + 0.2, 2, 2.1, sage);
      table(g, x + 1.35, z + 0.2, 0.55, 0.72); chair(g, x + 1.35, z + 1.05); chair(g, x + 1.35, z - 0.7, 0); soft(g, 0.32, 0.016, 0.23, metal, x + 1.35, 0.76, z + 0.25, 0.007); plant(g, x + 2.5, z - 1.4, 1.15);
    }
  }
  const thin = new THREE.MeshBasicMaterial({ color: 0xe6f0f2, transparent: true, opacity: 0.05, depthWrite: false }); // iceriden bakilan cam: lamba lekesi yapmaz
  const mirror = shiny(new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.03 }), 0.7);
  const bulbMat = mat(0xfff1d8, { emissive: 0xffdca6, emissiveIntensity: 1.1 });

  await breathe();
  // Zemin ve cevre
  const world = new THREE.Group(), land = new THREE.Group();
  scene.add(world);
  world.add(land);
  const paving = pbr("tas", 1.6, { normal: "tas-n", color: 0xf2efe9 }), asphalt = pbr("asfalt", 3, { color: 0xb9bcc2, roughness: 0.95 }), kerb = mat(0xbdb8ae, { roughness: 0.9 });
  const profile = shiny(mat(0x2b2f34, { metalness: 0.5, roughness: 0.4 }), 0.6);
  const lawn = new THREE.MeshStandardMaterial({ map: tex("cim", 2.4), vertexColors: true, roughness: 1 });
  const patch = (x, z) => 0.92 + 0.13 * Math.sin(x * 0.33 + Math.sin(z * 0.21) * 2) * Math.sin(z * 0.27 + x * 0.11) + 0.07 * Math.sin(x * 1.3 + z * 0.9);
  {
    const g = new THREE.PlaneGeometry(420, 420, 140, 140).rotateX(-Math.PI / 2), at = g.attributes.position, col = [], uv = g.attributes.uv;
    for (let i = 0; i < at.count; i++) { const k = patch(at.getX(i), at.getZ(i)); col.push(k * 0.84, k * 0.86, k * 0.78); uv.setXY(i, at.getX(i), at.getZ(i)); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    add(land, g, lawn, 0, -0.29, 0, false);
    // binaya yakin gercek cim yapraklari
    const blades = [], normals = [], tint = [], empty = [];
    for (let i = 0; i < 30000; i++) {
      const x = (rnd() - 0.5) * 34, z = (rnd() - 0.5) * 24 - 1.6;
      if ((Math.abs(x) < 7.5 && Math.abs(z - 0.2) < 5.7) || (Math.abs(x) < 2.4 && z > 0) || z > 7.9) continue;
      const a = rnd() * 6.3, h = 0.05 + rnd() * 0.08, k = patch(x, z) * (0.8 + rnd() * 0.4), c = Math.cos(a) * 0.016, s = Math.sin(a) * 0.016;
      blades.push(x - c, -0.29, z - s, x + c, -0.29, z + s, x + s * 3, -0.29 + h, z - c * 3);
      for (let n = 0; n < 3; n++) { normals.push(0, 1, 0); empty.push(0, 0); const d = n < 2 ? 0.5 : 1.15; tint.push(0.1 * k * d, 0.17 * k * d, 0.035 * k * d); }
    }
    const b = new THREE.BufferGeometry();
    [["position", blades, 3], ["normal", normals, 3], ["uv", empty, 2], ["color", tint, 3]].forEach(([k, v, n]) => b.setAttribute(k, new THREE.Float32BufferAttribute(v, n)));
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 });
    m.onBeforeCompile = leafMat.onBeforeCompile;
    add(land, b, m, 0, 0, 0, false);
  }
  box(land, 14.6, 0.06, 11, paving, 0, -0.29, 0.2, false);
  box(land, 4.4, 0.06, 3, paving, 0, -0.29, 6.9, false);
  box(land, 420, 0.08, 2, paving, 0, -0.29, 9, false); // kaldirim, bordur ve yol
  [10.08, 17.2].forEach((z) => box(land, 420, 0.13, 0.16, kerb, 0, -0.33, z));
  box(land, 420, 0.03, 7, asphalt, 0, -0.3, 13.65, false);
  for (let x = -100; x <= 100; x += 5) box(land, 2.4, 0.004, 0.11, mat(0xe9e6dc, { roughness: 0.9 }), x, -0.27, 13.65, false);
  box(land, 14.7, 0.05, 0.12, kerb, 0, -0.26, 5.7); box(land, 12.36, 0.26, 8.36, mat(0x8f8a82, { roughness: 0.9 }), 0, -0.29, 0);

  [[-10.8, -5, 5.6], [-12.6, 0.6, 4.6], [-10.6, 5.6, 4], [12.4, 2.6, 4.4], [11, -3.6, 5.6], [13.6, -8.4, 6.4], [-4.2, -9.6, 5.8], [3.2, -10.4, 6.2], [-15.5, -8, 6.6]].forEach(([x, z, h]) => tree(land, x, -0.29, z, h, { cards: 820, size: 0.17 * h ** 0.8 }));
  for (let i = 0; i < 46; i++) { const a = i * 0.1366 + rnd() * 0.08, r = 47 + rnd() * 34, x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > 6 && z < 20) continue; tree(land, x, -0.4, z, 8 + rnd() * 6, { cards: 230, size: 1.7, spread: 1.25 }); }
  [-1, 1].forEach((s) => { // cephe onunde beton saksida cit bitkileri
    box(land, 3.6, 0.42, 0.55, plaster(0xcfc8bc), s * 4.1, -0.24, 4.95); box(land, 3.44, 0.02, 0.42, mat(0x3f3226), s * 4.1, 0.17, 4.95);
    add(land, foliage(Array.from({ length: 9 }, (_, i) => [s * 4.1 - 1.5 + i * 0.375, 0.36 + (i % 2) * 0.05, 4.95, 0.23]), 330, 0.24), leafMat, 0, 0, 0);
    add(land, foliage(Array.from({ length: 12 }, (_, i) => [s * 7.75, 0.1 + (i % 3) * 0.05, -4.6 + i * 0.75, 0.42]), 520, 0.34), leafMat, 0, 0, 0);
    // park lambasi ve bank
    limb(land, 0.055, [s * 6.9, -0.25, 7.5], [s * 6.9, 3.7, 7.5], profile, 0.035); limb(land, 0.025, [s * 6.9, 3.66, 7.5], [s * 6.1, 3.78, 7.5], profile); soft(land, 0.5, 0.05, 0.16, profile, s * 5.95, 3.76, 7.5, 0.02); box(land, 0.4, 0.01, 0.1, mat(0xfff4dc, { emissive: 0xffe2b0, emissiveIntensity: 0.6 }), s * 5.95, 3.75, 7.5);
    for (let i = 0; i < 4; i++) { soft(land, 1.7, 0.035, 0.09, wood, s * 4.4, 0.2, 6.55 + i * 0.11, 0.01); if (i < 3) soft(land, 1.7, 0.09, 0.03, wood, s * 4.4, 0.34 + i * 0.12, 6.44 - i * 0.025, 0.01); }
    [-0.62, 0.62].forEach((dx) => { box(land, 0.05, 0.42, 0.42, profile, s * 4.4 + dx, -0.23, 6.7); limb(land, 0.02, [s * 4.4 + dx, 0.15, 6.48], [s * 4.4 + dx, 0.66, 6.38], profile); });
  });

  await breathe();
  // Araba: yan profilden cikarilan govde, daralan cam kabin, jantli teker
  const car = (x, z, color, turn = 0) => {
    const g = new THREE.Group(); g.position.set(x, -0.27, z); g.rotation.y = turn; land.add(g);
    const paint = shiny(mat(color, { metalness: 0.35, roughness: 0.22 }), 0.8), tint = shiny(mat(0x11161a, { metalness: 0.6, roughness: 0.05 }), 1), lamp = mat(0xf4f6f6, { emissive: 0xffffff, emissiveIntensity: 0.25, roughness: 0.1 }), red = mat(0x8e1b18, { roughness: 0.2 });
    const hull = (points, width, material, bevel, narrow = 0) => {
      const shape = new THREE.Shape(); shape.moveTo(...points[0]); shape.splineThru(points.slice(1).map((p) => new THREE.Vector2(...p))); shape.closePath();
      const e = new THREE.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel * 0.7, bevelThickness: bevel, bevelSegments: 4, curveSegments: 40 });
      e.translate(0, 0, -(width - bevel * 2) / 2); const p = e.attributes.position;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i), dx = Math.abs(p.getX(i)); p.setZ(i, p.getZ(i) * (1 - Math.max(0, y - 0.8) * narrow) * (1 - Math.max(0, dx - 1.5) * 0.14)); }
      e.computeVertexNormals(); return add(g, e, material, 0, 0, 0);
    };
    hull([[-2.12, 0.32], [-2.16, 0.6], [-2.06, 0.86], [-1.7, 0.94], [-0.8, 0.95], [0.6, 0.93], [1.45, 0.82], [2.02, 0.66], [2.14, 0.45], [2.08, 0.28], [1, 0.22], [-1, 0.22]], 1.74, paint, 0.14);
    hull([[-1.86, 0.88], [-1.5, 1.22], [-0.95, 1.4], [-0.2, 1.43], [0.42, 1.32], [1.22, 0.86], [0, 0.82]], 1.6, tint, 0.1, 0.34);
    hull([[-1.42, 1.35], [-0.95, 1.435], [-0.2, 1.465], [0.36, 1.375], [-0.2, 1.4], [-0.95, 1.38]], 1.32, paint, 0.05, 0.1);
    [-1, 1].forEach((s) => {
      limb(g, 0.035, [-0.32, 0.9, s * 0.78], [-0.36, 1.41, s * 0.62], paint); limb(g, 0.045, [-1.72, 0.92, s * 0.75], [-1.15, 1.37, s * 0.6], paint); limb(g, 0.035, [1.2, 0.86, s * 0.74], [0.42, 1.36, s * 0.6], paint);
      soft(g, 0.16, 0.12, 0.2, paint, 0.78, 0.92, s * 0.95, 0.04); [0.1, -0.85].forEach((dx) => box(g, 0.16, 0.02, 0.02, metal, dx, 0.78, s * 0.875)); box(g, 0.008, 0.5, 0.01, dark, -0.34, 0.34, s * 0.872);
      soft(g, 0.24, 0.12, 0.42, lamp, 1.93, 0.56, s * 0.56, 0.04); soft(g, 0.14, 0.14, 0.4, red, -2.06, 0.66, s * 0.56, 0.04);
      [-1.3, 1.32].forEach((dx) => {
        const w = new THREE.Group(); w.position.set(dx, 0.33, s * 0.78); w.rotation.x = (s * Math.PI) / 2; g.add(w);
        cyl(w, 0.39, 0.16, dark, 0, -0.06, 0); cyl(w, 0.33, 0.24, mat(0x15161a, { roughness: 0.95 }), 0, -0.1, 0); cyl(w, 0.23, 0.02, dark, 0, 0.135, 0); cyl(w, 0.06, 0.035, metal, 0, 0.135, 0);
        for (let k = 0; k < 5; k++) { const a = k * 1.257; limb(w, 0.03, [0, 0.155, 0], [Math.cos(a) * 0.21, 0.15, Math.sin(a) * 0.21], metal, 0.022); }
        const rim = add(w, new THREE.TorusGeometry(0.215, 0.018, 8, 32), metal, 0, 0.15, 0); rim.rotation.x = Math.PI / 2;
      });
    });
    [2.13, -2.17].forEach((dx) => box(g, 0.02, 0.1, 0.46, white, dx, 0.4, 0)); box(g, 0.06, 0.12, 0.9, dark, 2.1, 0.32, 0);
  };
  car(-23, 11.3, 0x5f7480); car(19, 11.3, 0xe4e2dc); car(27, 16, 0x7a2f28, Math.PI);

  await breathe();
  // Pencere ve kapi bosluklu duvar; delikler: [merkez, genislik, alt, ust]
  const wall = (p, side, at, from, to, h, holes, material, t = 0.12) => {
    const put = (a, b, y, k) => b - a > 0.001 && k > 0.001 && (side ? box(p, t, k, b - a, material, at, y, (a + b) / 2) : box(p, b - a, k, t, material, (a + b) / 2, y, at));
    let x = from;
    holes.forEach(([c, w, low, high]) => { put(x, c - w / 2, 0, h); put(c - w / 2, c + w / 2, 0, low); put(c - w / 2, c + w / 2, high, h - high); x = c + w / 2; });
    put(x, to, 0, h);
  };
  // Dogramali cam: ince profiller, gokyuzunu yansitan yari saydam yuzey
  const pane = (p, material, side, at, c, w, low, high, n = 4) => {
    const size = (a, h, t) => (side ? [t, h, a] : [a, h, t]), put = (a, h, t, m, o, y, s) => box(p, ...size(a, h, t), m, side ? at : c + o, y, side ? c + o : at, s);
    put(w, high - low, 0.02, material, 0, low, false);
    [low, high - 0.06].forEach((y) => put(w, 0.06, 0.13, profile, 0, y));
    for (let k = 0; k <= n; k++) put(k % n ? 0.045 : 0.06, high - low, 0.12, profile, -w / 2 + 0.03 + (k * (w - 0.06)) / n, low);
    const out = Math.sign(at) * 0.1; box(p, ...size(w + 0.2, 0.05, 0.3), stone, side ? at + out : c, low - 0.05, side ? c : at + out);
  };

  // Dis cephe: beyaz tas, acik mese, adacayi giris, notr beyaz isik
  const stoneWall = plaster(0xe9ebe6), facadeWood = mat(0xd9bd9b, { roughness: 0.6 }), portal = plaster(0x8fb09a), signGreen = mat(0x1c5a45, { emissive: 0x1c5a45, emissiveIntensity: 0.5, roughness: 0.5 }), cross = mat(0x7ff0b4, { emissive: 0x4fe39a, emissiveIntensity: 1.6 }), glowStrip = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffeed8, emissiveIntensity: 2.4 });
  const guard = shiny(new THREE.MeshStandardMaterial({ color: 0xc9dade, metalness: 1, roughness: 0.03, transparent: true, opacity: 0.2, depthWrite: false }), 1);
  const outside = plaster(0xf3f4ef), band = plaster(0xe8eae4), roomTones = [0xcbd8c9, 0xc2d3c4, 0xc6d6c8, 0xcfdad6];
  const raise = (rooms, f) => {
    const group = new THREE.Group();
    group.position.y = f * H;
    world.add(group);
    box(group, 12.4, 0.25, 8.4, band, 0, -0.25, 0);
    const glow = SPOTS.map(([x, z], r) => {
      const floorMat = pbr("zemin", 2.2, { normal: "zemin-n", roughness: 0.5, color: 0xf0f0ff });
      box(group, 5.94, 0.03, 3.94, floorMat, x, 0, z, false);
      const lamp = new THREE.PointLight(0xfff3e4, 0, 6, 1.6);
      lamp.position.set(x, f * H + 2.3, z);
      world.add(lamp); // isik sayisi hep ayni kalir: degisirse butun golgelendiriciler yeniden derlenir
      const inside = new THREE.Group();
      group.add(inside);
      furnish(inside, f, r, x, z);
      merge(inside);
      chairs.splice(0).forEach(([p, cx, cz, turn]) => model(p, "koltuk", cx, 0.03, cz, turn, 0.94));
      // Etiket: oda adi ve anlik deger
      const tag = document.createElement("canvas");
      tag.width = 720; tag.height = 248;
      const map = new THREE.CanvasTexture(tag);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 8;
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, toneMapped: false }));
      sprite.position.set(x, f * H + 2.45, z);
      sprite.scale.set(2.9, 1, 1);
      tags.add(sprite);
      let last = "";
      const label = (value, active) => {
        if (last === value + active) return;
        last = value + active;
        const c = tag.getContext("2d");
        c.clearRect(0, 0, 720, 248);
        c.fillStyle = active ? "#ffc27a" : "#211c28"; c.beginPath(); c.roundRect(8, 8, 704, 232, 56); c.fill();
        c.lineWidth = 4; c.strokeStyle = active ? "#ffc27a" : "#8d7f96"; c.stroke();
        c.textBaseline = "alphabetic"; c.textAlign = "center"; c.fillStyle = active ? "#1a1320" : "#f8f2ec";
        let size = 62;
        do c.font = `600 ${size}px "Mona Sans", sans-serif`; while (c.measureText(rooms[r]).width > 640 && (size -= 2) > 36);
        c.fillText(rooms[r], 360, 102);
        c.font = '700 76px "Mona Sans", sans-serif'; c.fillStyle = active ? "#4a2c10" : "#ffc27a"; c.fillText(value, 360, 196);
        map.needsUpdate = true;
      };
      return { floorMat, lamp, sprite, inside, label };
    });

    // Kesit gorunumundeki alcak ic duvarlar (yalnizca secili katta gorunur)
    const interior = new THREE.Group();
    group.add(interior);
    const inner = plaster(0xf0eade), cap = mat(0x4a4a48);
    [[-4.6, 0, 2.8, 0.12], [-0.9, 0, 1.8, 0.12], [0.9, 0, 1.8, 0.12], [4.6, 0, 2.8, 0.12], [0, -3, 0.12, 2], [0, -0.6, 0.12, 1.2], [0, 0.6, 0.12, 1.2], [0, 3, 0.12, 2]]
      .forEach(([x, z, w, d]) => { box(interior, w, 1.1, d, inner, x, 0, z); box(interior, w + 0.01, 0.025, d + 0.01, cap, x, 1.1, z); box(interior, w + 0.02, 0.1, d + 0.03, white, x, 0.03, z); });
    wall(interior, false, -4.1, -6.2, 6.2, 1.9, [], inner, 0.2); box(interior, 12.41, 0.03, 0.21, cap, 0, 1.9, -4.1);
    [-6.1, 6.1].forEach((x) => { wall(interior, true, x, -4, 4.1, 1.9, [[-2, 2.9, 0.5, 1.9], [2, 2.9, 0.5, 1.9]], inner, 0.2); [-2, 2].forEach((z) => pane(interior, clear, true, x, z, 2.9, 0.5, 1.9)); });
    merge(interior);
    const doctors = new THREE.Group(), patients = new THREE.Group();
    interior.add(doctors, patients);

    // Dis cephe: onde boydan cam ve ahsap citalar, yanlarda tas duvar
    const facade = new THREE.Group();
    group.add(facade);
    const glass = SPOTS.map(() => shiny(new THREE.MeshStandardMaterial({ color: 0xc9dade, metalness: 1, roughness: 0.03, transparent: true, opacity: 0.34, depthWrite: false }), 1));
    const cozy = SPOTS.map((_, r) => plaster(roomTones[(f * 2 + r) % 4], { emissive: 0xffc58a, emissiveIntensity: 0 }));
    const lights = SPOTS.map(() => new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffdcae, emissiveIntensity: 0 }));
    const front = f ? 3 : 3.75, wide = f ? 5.96 : 4.5;
    if (!f) { [-1.3, 1.3].forEach((x) => box(facade, 0.42, 2.95, 0.16, portal, x, 0, 3.99)); box(facade, 2.2, 0.55, 0.16, portal, 0, 2.4, 3.99); }
    wall(facade, false, -3.99, -6, 6, 2.95, [[-3.35, 4.4, 0.5, 2.45], [3.35, 4.4, 0.5, 2.45]], outside, 0.16);
    [-5.99, 5.99].forEach((x) => wall(facade, true, x, -3.9, 3.9, 2.95, [[-2, 2.9, 0.5, 2.45], [2, 2.9, 0.5, 2.45]], stoneWall, 0.16));
    SPOTS.forEach(([x, z], r) => {
      const s = Math.sign(x);
      pane(facade, glass[r], false, Math.sign(z) * 3.99, z > 0 ? s * front : s * 3.35, z > 0 ? wide : 4.4, z > 0 ? 0.05 : 0.5, z > 0 ? 2.88 : 2.45, z > 0 ? 3 : 4);
      pane(facade, glass[r], true, s * 5.99, z, 2.9, 0.5, 2.45, 3);
      box(facade, 5.9, 2.92, 0.05, cozy[r], x, 0, Math.sign(z) * 0.03); box(facade, 0.05, 2.92, 3.9, cozy[r], s * 0.03, 0, z); box(facade, 5.9, 0.04, 3.9, cozy[r], x, 2.88, z);
      [-1.4, 1.4].forEach((d) => box(facade, 1.5, 0.03, 0.14, lights[r], x + d, 2.85, z, false));
    });
    box(facade, 12.5, 0.24, 8.5, band, 0, 2.9, 0); box(facade, 12.56, 0.04, 8.56, profile, 0, 3.12, 0);
    box(facade, 0.5, 3.2, 2.15, stoneWall, -6.37, f ? 0 : -0.28, 4.95); // iki kati baglayan tas perde
    box(facade, 11.9, 0.03, 0.05, glowStrip, 0, 2.86, 4.24, false);
    if (f > 0) {
      for (let x = -1.9; x < 1.95; x += 0.17) box(facade, 0.05, 2.9, 0.3, facadeWood, x, 0, 4.37);
      for (let x = 4.55; x < 6.1; x += 0.17) box(facade, 0.05, 2.9, 0.3, facadeWood, x, 0, 4.37);
      [[-4.3, 4], [4.38, 4.15]].forEach(([x, w]) => { box(facade, w, 0.97, 0.02, guard, x, -0.05, 5.71, false); box(facade, w, 0.03, 0.05, profile, x, 0.92, 5.71); });
    }
    if (f > 0) { box(facade, 0.6, 0.2, 0.04, cross, -6.37, 2.1, 6.03, false); box(facade, 0.2, 0.6, 0.04, cross, -6.37, 1.9, 6.035, false); }
    merge(facade);
    return { group, glow, interior, facade, doctors, patients, glass, cozy, lights };
  };
  const floors = [];
  for (const rooms of names) { await breathe(); floors.push(raise(rooms, floors.length)); }
  await breathe();

  // Cati: ince genis sacak, gunes panelleri, teras bitkileri, klima dis uniteleri
  const roof = new THREE.Group();
  roof.position.y = floors.length * H;
  world.add(roof);
  box(roof, 12.3, 0.18, 8.3, pbr("cakil", 1.4, { color: 0xd8d2c8 }), 0, -0.25, 0);
  [[0, 5.2, 14.2, 2.2], [0, -4.4, 14.2, 0.6], [-6.6, 0, 1, 8.2], [6.6, 0, 1, 8.2]].forEach(([x, z, w, d]) => { box(roof, w, 0.24, d, band, x, -0.27, z); box(roof, w - 0.08, 0.04, d, facadeWood, x, -0.31, z); });
  [[0, 6.31, 14.26, 0.05], [0, -4.71, 14.26, 0.05], [-7.11, 0.8, 0.05, 11], [7.11, 0.8, 0.05, 11]].forEach(([x, z, w, d]) => box(roof, w, 0.09, d, profile, x, -0.06, z));
  [-6.42, 6.42].forEach((x) => box(roof, 0.05, 0.03, 8, glowStrip, x, -0.34, 0, false));
  const solar = shiny(drawn(256, 384, (g) => { g.fillStyle = "#0d1a2c"; g.fillRect(0, 0, 256, 384); g.strokeStyle = "#5f7488"; g.lineWidth = 1.5; for (let i = 0; i <= 6; i++) { g.strokeRect(i * 42.6, -2, 0, 390); } for (let i = 0; i <= 10; i++) g.strokeRect(-2, i * 38.4, 260, 0); g.strokeStyle = "#c3c9ce"; g.lineWidth = 7; g.strokeRect(0, 0, 256, 384); }), 0.8);
  Object.assign(solar, { metalness: 0.5, roughness: 0.12 });
  for (let x = -4.8; x <= -0.4; x += 1.12) for (let z = -2.4; z <= 0.6; z += 2) {
    const g = new THREE.Group(); g.position.set(x, 0.24, z); g.rotation.x = 0.36; roof.add(g);
    box(g, 1.06, 0.035, 1.6, metal, 0, 0, 0); add(g, new THREE.PlaneGeometry(1.04, 1.58).rotateX(-Math.PI / 2), solar, 0, 0.037, 0); [-0.4, 0.4].forEach((dx) => limb(roof, 0.018, [x + dx, -0.07, z - 0.65], [x + dx, 0.48, z - 0.65], metal));
  }
  [2.6, 4.1].forEach((x) => { soft(roof, 1.1, 0.75, 0.42, mat(0xdedbd4, { roughness: 0.5 }), x, -0.02, -2.6, 0.03); const fan = add(roof, new THREE.TorusGeometry(0.26, 0.012, 6, 32), profile, x - 0.18, 0.36, -2.38); for (let i = 1; i < 5; i++) add(roof, new THREE.TorusGeometry(i * 0.055, 0.005, 4, 24), profile, fan.position.x, 0.36, -2.38); });
  box(roof, 4.8, 0.05, 2.6, wood, 2.9, -0.07, 1.9); [1.2, 4.6].forEach((x) => { box(roof, 1.5, 0.42, 0.5, plaster(0xcfc8bc), x, -0.02, 3); add(roof, foliage([-0.5, -0.15, 0.2, 0.52].map((d) => [x + d, 0.62, 3, 0.3]), 220, 0.32), leafMat, 0, 0, 0); });
  merge(roof);

  await breathe();
  // Giris: boydan sacak, ahsap cerceve, surgulu cam kapi, isikli tabela
  const entry = floors[0].group;
  const porch = new THREE.Group();
  entry.add(porch);
  box(porch, 13.2, 0.18, 1.95, outside, 0.1, 2.95, 5.02); box(porch, 13.1, 0.05, 1.88, facadeWood, 0.1, 2.9, 5.02); box(porch, 13.24, 0.05, 0.05, profile, 0.1, 3.1, 6);
  [-5.2, -3.4, 0, 3.4, 5.2].forEach((x) => cyl(porch, 0.06, 0.012, bulbMat, x, 2.89, 5.1));
  [-1.61, 1.61].forEach((x) => box(porch, 0.22, 2.95, 1.75, portal, x, -0.05, 4.87));
  soft(porch, 1.8, 0.02, 0.9, mat(0x4b4742, { roughness: 1 }), 0, -0.23, 4.85, 0.008);
  [-1.07, 1.07].forEach((x) => box(porch, 0.07, 2.4, 0.16, profile, x, 0, 4.02)); box(porch, 2.2, 0.08, 0.16, profile, 0, 2.34, 4.02);
  [-2.1, 2.1].forEach((x) => { cyl(porch, 0.24, 0.5, pot, x, -0.24, 4.6, 0.18); add(porch, foliage([[x, 0.5, 4.6, 0.26], [x, 0.85, 4.6, 0.2]], 130, 0.26), leafMat, 0, 0, 0); });
  const board = document.createElement("canvas");
  board.width = 1024; board.height = 160;
  const b = board.getContext("2d");
  b.fillStyle = "#1c5a45"; b.fillRect(0, 0, 1024, 160); b.fillStyle = "#7ff0b4"; b.fillRect(84, 66, 84, 28); b.fillRect(112, 38, 28, 84);
  b.fillStyle = "#ffffff"; b.font = "600 88px 'Mona Sans', sans-serif"; b.textAlign = "center"; b.textBaseline = "middle"; b.fillText("AKILLI KLİNİK", 566, 86);
  const boardMap = new THREE.CanvasTexture(board);
  boardMap.colorSpace = THREE.SRGBColorSpace;
  box(porch, 4.6, 0.98, 0.06, signGreen, 0, 3.13, 5.87);
  add(porch, new THREE.PlaneGeometry(4.6, 0.72), new THREE.MeshStandardMaterial({ map: boardMap, roughness: 0.6, emissive: 0xffffff, emissiveMap: boardMap, emissiveIntensity: 0.9 }), 0, 3.62, 5.905, false);
  merge(porch);
  const door = new THREE.Group();
  entry.add(door);
  const leaves = [-0.52, 0.52].map((x) => {
    const l = new THREE.Group(); l.position.x = x; door.add(l);
    box(l, 0.98, 2.2, 0.02, floors[0].glass[2], 0, 0.04, 4.1, false); [-0.49, 0.49].forEach((dx) => box(l, 0.05, 2.28, 0.05, profile, dx, 0, 4.1)); [0, 2.24].forEach((y) => box(l, 1, 0.06, 0.05, profile, 0, y, 4.1));
    limb(l, 0.014, [x < 0 ? 0.36 : -0.36, 0.75, 4.16], [x < 0 ? 0.36 : -0.36, 1.45, 4.16], metal); return l;
  });
  await breathe();
  merge(land);
  await breathe();

  // Aksam aydinlatmasi: sacak alti, park lambalari ve pencerelerden cime vuran isik
  const spot = (x, y, z, power, reach, color = 0xffe6cc) => { const l = new THREE.PointLight(color, power, reach, 1.5); l.position.set(x, y, z); world.add(l); return l; };
  const porchLamp = spot(0, 2.3, 5.2, 9, 8);
  [-5.95, 5.95].forEach((x) => spot(x, 3.5, 7.5, 9, 9));
  const spill = [-4, 4].map((x) => spot(x, 1.5, 5.6, 0, 9));

  // Oda ici gorunum: tam boy duvarlar, tavan, perde ve pencere yalnizca iceri girince kurulur
  let close = null, look = 0, lastRooms = null;
  const shells = new Map(), ceiling = mat(0xf7f3ea, { roughness: 0.95 }), strip = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe0b4, emissiveIntensity: 1.6 });
  const tulle = mat(0xf3ece0, { roughness: 1, side: THREE.DoubleSide, transparent: true, opacity: 0.86 });
  const shell = (f, r) => {
    const key = f + "-" + r;
    if (shells.has(key)) return shells.get(key);
    const [x, z] = SPOTS[r], s = Math.sign(x), g = new THREE.Group(), front = new THREE.Group();
    const plain = plaster(0xf0e9dc), accent = plaster(roomTones[(f * 2 + r) % 4]), backZ = z < 0 ? -4.03 : 0.01, outer = x + s * 3.04;
    wall(g, false, backZ, x - 3, x + 3, 2.9, [], accent, 0.1);
    wall(front, false, z + 2, x - 3, x + 3, 2.9, [], plain, 0.08);
    wall(g, true, x - s * 2.98, z - 2.1, z + 2.05, 2.9, [], plain, 0.08);
    wall(g, true, outer, z - 2.1, z + 2.05, 2.9, [[z, 2.9, 0.5, 2.45]], plain, 0.16);
    pane(g, thin, true, outer, z, 2.9, 0.5, 2.45, 3); box(g, 0.22, 0.03, 3, oak, outer - s * 0.16, 0.5, z);
    box(g, 6.2, 0.06, 4.2, ceiling, x, 2.9, z); box(g, 6, 0.09, 0.02, white, x, 0.03, backZ + 0.06); box(g, 0.02, 0.09, 4, white, outer - s * 0.09, 0.03, z); box(g, 0.02, 0.09, 4, white, x - s * 2.93, 0.03, z);
    [-0.95, 0.95].forEach((d) => { box(g, 4.4, 0.025, 0.09, strip, x, 2.877, z + d, false); box(g, 4.44, 0.03, 0.13, dark, x, 2.88, z + d, false); });
    [-1.62, 1.62].forEach((d) => { // kivrimli tul perde
      const c = new THREE.PlaneGeometry(0.62, 2.45, 60, 1), p = c.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 62) * 0.035);
      c.rotateY(Math.PI / 2); c.computeVertexNormals(); add(g, c, tulle, outer - s * 0.2, 1.4, z + d);
    });
    limb(g, 0.012, [outer - s * 0.2, 2.65, z - 1.95], [outer - s * 0.2, 2.65, z + 1.95], brass);
    merge(g); g.add(merge(front)); g.front = front;
    floors[f].group.add(g);
    shells.set(key, g);
    return g;
  };
  const roomOn = () => close && lastRooms?.[close[0]][close[1]];
  const showClose = () => {
    floors.forEach((floor, f) => {
      const here = close && close[0] === f;
      floor.interior.children.forEach((c) => (c.visible = !here || c === floor.doctors || c === floor.patients));
      floor.glow.forEach((g, r) => {
        const paint = close ? g.tones : g.map; // olcum renkleri yalnizca kat planinda gorunur
        if (paint) { g.floorMat.color.copy(paint[0]); g.floorMat.emissive.copy(paint[1]); }
        if (close) { g.inside.visible = here && close[1] === r; g.sprite.visible = false; g.open = false; }
        g.lamp.intensity = g.open ? g.power || 0 : 0;
      });
    });
    shells.forEach((g, key) => (g.visible = !!close && key === close.join("-")));
    if (close) floors[close[0]].facade.visible = false;
    camera.fov = close ? 64 : 30;
    camera.updateProjectionMatrix();
    door.visible = !close;
  };

  // Isik duzeni: fine=true iken gok isigi ve lamba her karede baska noktadan gelir
  const jitter = (i, base) => { let r = 0, k = 1 / base; for (let n = i + 1; n; n = Math.floor(n / base), k /= base) r += (n % base) * k; return r; };
  const light = (fine, i = 0) => {
    const room = roomOn(), on = !room || room.on, level = room ? 0.35 + room.level / 130 : 1;
    const u = jitter(i, 2), v = jitter(i, 3), a = v * Math.PI * 2;
    // odada gunes pencerenin oldugu yandan girer
    const from = close ? new THREE.Vector3(Math.sign(SPOTS[close[1]][0]) * 0.76, 0.52, 0.34) : SUN.clone();
    if (fine) from.add(new THREE.Vector3(jitter(i, 5) - 0.5, jitter(i, 7) - 0.5, jitter(i, 11) - 0.5).multiplyScalar(0.035));
    sun.position.copy(from.normalize().multiplyScalar(42));
    sun.intensity = close ? 0.5 : selected < 0 && !apart ? 0.9 : 0.55;
    air.intensity = fine ? (close ? 0.5 : 0.75) : 0;
    const up = 0.06 + 0.94 * u, flat = Math.sqrt(1 - up * up);
    air.position.set(Math.cos(a) * flat * 42, up * 42, Math.sin(a) * flat * 42);
    scene.environmentIntensity = SKY * (close ? (fine ? 0.22 : 0.3) : fine ? 0.62 : 1);
    fill.intensity = close ? (on ? (fine ? 0.62 : 0.95) * level + 0.2 : 0.09) : 0;
    bulb.visible = !!close;
    if (close) {
      const [x, z] = SPOTS[close[1]];
      // her uc kareden biri lambanin yerden ve duvardan seken isigidir (renk yansimasi)
      const bounce = fine && i % 3 === 2, spread = jitter(i, 5) - 0.5;
      bulb.position.set(x + (fine ? spread * (bounce ? 5 : 4.2) : 0.4), close[0] * H + (bounce ? 0.45 + u * 1.1 : 2.72), z + (bounce ? (v - 0.5) * 3 : fine ? (i % 2 ? 0.95 : -0.95) : 0.3));
      bulb.color.set(bounce ? 0xf0b47c : 0xffe2bd);
      bulb.intensity = (on ? 9 * level : 0) * (bounce ? 1.1 : fine ? 1.5 : 1) + (bounce && on ? 2 : 0);
      strip.emissiveIntensity = on ? 1.1 + level : 0.03;
    }
    renderer.toneMappingExposure = close ? (on ? 0.95 : 1) : selected < 0 && !apart ? 1.12 : 1.3;
    renderer.shadowMap.needsUpdate = true;
  };

  // Kamera ve gorunum
  let selected = -1, yaw = 0.6, targetY = 2.5, distance = 31, pitch = null, apart = 0, frame = 0;
  const view = { yaw, targetY, distance };
  let shift = null; // sahneyi ekranin bir yanina kaydirir
  const aim = () => {
    camera.clearViewOffset();
    if (close) {
      const [f, r] = close, [x, z] = SPOTS[r], s = Math.sign(x), y = f * H;
      camera.position.set(x - s * 2.6, y + 1.62, z + 1.75);
      const angle = Math.atan2(s * 3.1, -2.5) + look;
      camera.lookAt(camera.position.x + Math.sin(angle) * 4, y + 0.95, camera.position.z + Math.cos(angle) * 4);
      return;
    }
    const tilt = pitch ?? (selected < 0 ? 0.2 : 0.85);
    const d = view.distance * Math.max(1, 1.35 / camera.aspect);
    camera.position.set(Math.sin(view.yaw) * Math.cos(tilt) * d, view.targetY + Math.sin(tilt) * d, Math.cos(view.yaw) * Math.cos(tilt) * d);
    camera.lookAt(0, view.targetY, 0);
    if (shift) camera.setViewOffset(1000, 1000, shift[0] * 1000, shift[1] * 1000, 1000, 1000);
  };

  // Kare biriktirme: goruntu durunca yumusak golge ve ortam golgesi (AO) icin kareler ortalanir
  const target = (depthBuffer) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer });
  const shot = target(true); shot.samples = 0; // kenarlari biriktirme yumusatir
  const quick = target(true); quick.samples = 4; // dondururken yarim cozunurluk: dahili ekran kartinda da akar
  const sum = target(false);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flatCam = new THREE.Camera(), stageQuad = new THREE.Scene().add(quad);
  quad.frustumCulled = false;
  const pass = (map, tail, extra) => new THREE.ShaderMaterial({ uniforms: { map: { value: map.texture }, k: { value: 1 } }, depthTest: false, depthWrite: false, ...extra,
    vertexShader: "varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader: `uniform sampler2D map; uniform float k; varying vec2 at; void main() { gl_FragColor = vec4(min(texture2D(map, at).rgb, vec3(12.)), k);\n${tail}\n}` });
  const blend = pass(shot, "", { transparent: true, toneMapped: false }), show = pass(sum, "#include <tonemapping_fragment>\n#include <colorspace_fragment>", {});
  const paint = (material, to) => { quad.material = material; renderer.setRenderTarget(to); renderer.render(stageQuad, flatCam); renderer.setRenderTarget(null); };
  const overlay = () => { if (!close && selected >= 0) { renderer.clearDepth(); renderer.render(tags, camera); } };

  // Golgelendiriciler arka planda derlenir; hazir olana dek onizleme (ya da onceki gorunum) kalir, sayfa donmaz
  const warm = { out: false, in: false }, heating = {};
  const heat = (side) => heating[side] ??= (async () => {
    light(false);
    bulb.visible = side === "in";
    renderer.setRenderTarget(shot);
    const wait = renderer.compileAsync(scene, camera);
    renderer.setRenderTarget(null);
    bulb.visible = !!close;
    fresh = false;
    await wait.catch(() => {});
    warm[side] = true;
  })();
  let open = false; // dokular ve modeller geldi mi
  let last = null, moved = 0; // surukleme durumu
  let done = 0, fresh = false, slow = 0, began = 0;
  const render = (still = false) => { // hareket sirasinda tek kare
    aim();
    if (!fresh) { light(false); fresh = true; }
    // Tek bir golgelendirici takimi yetsin diye hareketli kare de ayni ara goruntuye cizilir
    renderer.setRenderTarget(still ? shot : quick);
    renderer.clear();
    renderer.render(scene, camera);
    blend.uniforms.k.value = 1;
    blend.uniforms.map.value = (still ? shot : quick).texture;
    paint(blend, sum);
    blend.uniforms.map.value = shot.texture;
    redraw();
    done = 0;
  };
  const refine = () => {
    light(true, done);
    fresh = false;
    const { width: w, height: h } = shot;
    const [sx, sy] = !close && shift ? shift : [0, 0];
    camera.setViewOffset(w, h, sx * w + jitter(done, 2) - 0.5, sy * h + jitter(done, 3) - 0.5, w, h);
    renderer.setRenderTarget(shot);
    renderer.clear();
    renderer.render(scene, camera);
    if (sx || sy) camera.setViewOffset(w, h, sx * w, sy * h, w, h); else camera.clearViewOffset();
    blend.uniforms.k.value = 1 / ++done;
    paint(blend, sum);
    if (done >= 12) redraw();
  };
  const redraw = () => { paint(show, null); overlay(); };
  const settle = () => { aim(); done = 0; while (done < SAMPLES) refine(); };
  let scrolled = 0;
  addEventListener("scroll", () => { scrolled = performance.now(); }, { passive: true });
  const animate = () => {
    cancelAnimationFrame(frame);
    const side = close ? "in" : "out";
    if (!open) return;
    if (!warm[side]) { heat(side).then(refresh); return; }
    const step = () => {
      if (performance.now() - scrolled < 180) { began = 0; frame = requestAnimationFrame(step); return; } // sayfa kayarken cizim bekler
      let moving = false;
      for (const [key, goal] of Object.entries({ yaw, targetY, distance })) {
        const diff = goal - view[key];
        if (!calm && Math.abs(diff) > 0.005) { view[key] += diff * 0.16; moving = true; } else view[key] = goal;
      }
      if (moving || !done) { render(!moving); if (!moving && samples && slow < 3 && loaded && last === null) refine(); }
      else refine();
      // yavas cihazda biriktirme birakilir
      if (done === 2) began = performance.now();
      if (done === 8 && began && performance.now() - began > 3200) { slow++; done = 0; render(true); return; }
      if (moving || (done && done < samples)) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };
  const refresh = () => { fresh = false; done = 0; animate(); };

  let looks = "", crowd = "";
  const api = {
    ready,
    enter(floor, room) {
      api.setFloor(floor);
      close = [floor, room];
      look = 0;
      shell(floor, room);
      floors.forEach((fl, i) => (fl.group.visible = i === floor));
      showClose();
      refresh();
    },
    setFloor(index) {
      if (apart) api.setView({ apart: 0 });
      close = null;
      showClose();
      selected = index;
      floors.forEach((floor, i) => {
        floor.group.visible = index < 0 || i <= index;
        const open = i === index;
        floor.interior.visible = open;
        floor.facade.visible = !open;
        floor.glow.forEach((g) => { g.sprite.visible = open; g.open = open || index < 0; g.inside.visible = open || index < 0; g.lamp.intensity = g.open ? g.power || 0 : 0; });
      });
      roof.visible = porch.visible = index < 0;
      targetY = index < 0 ? 2.5 : index * H;
      distance = index < 0 ? 31 : 24;
      refresh();
    },
    // rooms[kat][oda] = { on, level, temp, co2 }; mode: light | temp | air
    setRooms(rooms, mode, active) {
      lastRooms = rooms;
      const hue = (room) => { const k = mode === "temp" ? (room.temp - 17) / 11 : (room.co2 - 450) / 900; return 0.58 - Math.round(Math.min(Math.max(k, 0), 1) * 24) / 24 * 0.56; };
      const key = JSON.stringify([mode, rooms.map((list) => list.map((r) => [r.on, r.on && r.level, mode === "light" ? 0 : hue(r)]))]);
      rooms.forEach((list, f) => list.forEach((room, r) => {
        const g = floors[f].glow[r];
        const power = room.on ? 0.35 + room.level / 100 : 0;
        g.tones = [new THREE.Color(0x8e949c).lerp(new THREE.Color(0xf6f8ff), room.on ? 0.55 + room.level / 220 : 0).multiplyScalar(room.on ? 1.7 : 1), new THREE.Color(0)];
        g.map = mode === "light" ? g.tones : [new THREE.Color().setHSL(hue(room), 0.7, 0.55), new THREE.Color().setHSL(hue(room), 0.85, 0.3)];
        g.power = mode === "light" ? 9 * power : 5;
        g.label(mode === "air" ? Math.round(room.co2) + " ppm" : mode === "temp" ? room.temp.toLocaleString(lang, { maximumFractionDigits: 1 }) + "°" : room.on ? (room.level / 100).toLocaleString(lang, { style: "percent" }) : "—", active && active[0] === f && active[1] === r);
        floors[f].cozy[r].emissiveIntensity = 0.85 * power;
        floors[f].lights[r].emissiveIntensity = 5 * power;
        floors[f].glass[r].opacity = room.on ? 0.26 : 0.4;
      }));
      spill.forEach((l, i) => (l.intensity = 9 * (rooms[0][i + 2]?.on ? 0.35 + rooms[0][i + 2].level / 100 : 0)));
      showClose();
      // gorunum ayniysa yalnizca etiketler tazelenir
      if (key === looks && done >= 12) redraw(); else if (key !== looks || !samples) refresh();
      looks = key;
    },
    // doctors: [[kat, oda]], busy: [[kat, oda]], waiting: bekleyen sayisi
    setPeople(doctors, busy, waiting) {
      const key = JSON.stringify([doctors, busy, waiting]);
      if (key === crowd) return;
      crowd = key;
      floors.forEach((floor) => { floor.doctors.clear(); floor.patients.clear(); });
      doctors.forEach(([f, r], i) => model(floors[f].doctors, i % 2 ? "doktor-b" : "doktor-a", SPOTS[r][0] - 0.3, 0.03, SPOTS[r][1] + 0.35, -0.75, 1, i === 2 ? "#a98f74" : null));
      busy.forEach(([f, r], i) => {
        const x = SPOTS[r][0] + 0.35, z = SPOTS[r][1] + 1.2;
        if (f === 1 && r === 1) return model(floors[f].patients, "hasta-b", SPOTS[r][0] + 0.55, 0.03, z, 2.7);
        model(floors[f].patients, i % 2 ? "hasta-b" : "hasta-a", x, 0.03, z, Math.PI, 1, i > 1 ? "#5f7f78" : null);
      });
      for (let i = 0; i < Math.min(waiting, 4); i++) model(floors[0].patients, i % 2 ? "hasta-b" : "hasta-a", SPOTS[2][0] - 1.65 + i * 1.1, 0.03, SPOTS[2][1] + 1.3, Math.PI, 1, [null, null, "#6d6a92", "#9c7a4a"][i]);
      refresh();
    },
    setDoor(open) { leaves.forEach((l, i) => (l.position.x = (i ? 1 : -1) * (open ? 1.45 : 0.52))); refresh(); },
    // Kaydirmaya bagli gorunum: aci, egim, uzaklik, bakis yuksekligi, ekran kaymasi ve katlarin ayrilmasi (0-1)
    setView(v) {
      ({ yaw, targetY, distance } = { yaw, targetY, distance, ...v });
      if ("pitch" in v) pitch = v.pitch;
      if ("shift" in v) shift = v.shift;
      if (v.instant) Object.assign(view, { yaw, targetY, distance });
      if (v.apart !== undefined && v.apart !== apart) {
        apart = v.apart;
        floors.forEach((floor, f) => {
          floor.group.position.y = f * (H + apart * 3.2);
          floor.glow.forEach((g) => (g.lamp.position.y = floor.group.position.y + 2.3));
          if (selected < 0 && !close) {
            floor.group.visible = true;
            floor.interior.visible = apart > 0.02;
            floor.facade.visible = apart <= 0.02;
          }
        });
        roof.position.y = floors.length * (H + apart * 3.2);
        porch.visible = selected < 0 && apart <= 0.02;
        door.visible = !close && apart <= 0.02;
        fresh = false;
      }
      done = 0;
      animate();
    },
    turn(dir) {
      if (close) look = Math.min(Math.max(look - dir * 0.35, -0.7), 0.7);
      else yaw += dir * Math.PI / 4;
      done = 0;
      animate();
    },
    snapshot() { cancelAnimationFrame(frame); Object.assign(view, { yaw, targetY, distance }); settle(); return renderer.domElement.toDataURL("image/webp", 0.86); },
  };
  finish();
  api.ready = ready.then(() => { open = true; return heat("out"); }).then(() => { refresh(); setTimeout(() => heat("in"), 2500); }); // oda ici gorunum de bosta hazirlanir

  host.append(renderer.domElement);
  new ResizeObserver(() => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    // buyuk ekranda piksel sayisi sinirlanir
    // duran goruntu ekrandan daha sik cizilir (en cok ~1,7 milyon nokta): kat gorunumu keskin kalir
    const sharp = samples ? Math.min(2, Math.max(1, Math.sqrt(1.7e6 / (width * height)))) : Math.min(1, Math.sqrt(4.5e5 / (width * height)));
    renderer.setPixelRatio(sharp);
    renderer.setSize(width, height, false);
    const { width: w, height: h } = renderer.domElement;
    shot.setSize(w, h); { const q = samples ? 0.62 : 0.55 * sharp; quick.setSize(Math.round(width * q), Math.round(height * q)); } sum.setSize(w, h);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (open && warm[close ? "in" : "out"]) render(true);
    animate();
  }).observe(host);

  // Surukleyerek dondurme (dikey kaydirma telefonda serbest kalir)
  renderer.domElement.addEventListener("pointerdown", (e) => { last = e.clientX; moved = 0; });
  addEventListener("pointermove", (e) => {
    if (last === null) return;
    moved += Math.abs(last - e.clientX);
    if (close) look = Math.min(Math.max(look + (e.clientX - last) / 250, -0.7), 0.7);
    else view.yaw = yaw += (last - e.clientX) / 150;
    last = e.clientX;
    cancelAnimationFrame(frame);
    if (warm[close ? "in" : "out"]) render();
  });
  ["pointerup", "pointercancel"].forEach((type) => addEventListener(type, () => { if (last !== null) { last = null; done = 0; animate(); } }));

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
