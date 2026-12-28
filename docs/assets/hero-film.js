// Giris filmi: kareler H.264 paketinden donanimla acilir ve sayfadan bagimsiz bir is parcaciginda cizilir.
// Paket: [baslik boyu][baslik JSON: codec, w, h, gop, sizes][kareler]. Her grup kendi basina acilabilir.
let g, head, data, from = [], loaded = 0, decoder, goal = 0, at = -1, speed = 0, before = 0, painted = 0, running = false, drawn = "", shown = false, way = 1;
const frames = new Map(), groups = new Set(), REACH = 3, AHEAD = 1;
let queue = [], fed = 0, got = 0, rest = 0;

// Ekran karti cizimi: her kare bir doku olur, golgelendirici iki komsu kareyi karistirir
const screen = (canvas) => {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false });
  if (!gl) throw 0;
  const program = gl.createProgram();
  for (const [type, code] of [
    [gl.VERTEX_SHADER, "attribute vec2 p; varying vec2 v; void main() { v = vec2(p.x, 1. - p.y); gl_Position = vec4(p * 2. - 1., 0., 1.); }"],
    [gl.FRAGMENT_SHADER, "precision mediump float; varying vec2 v; uniform sampler2D a, b; uniform float k; void main() { gl_FragColor = vec4(mix(texture2D(a, v).rgb, texture2D(b, v).rgb, k), 1.); }"],
  ]) { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(program, s); }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw 0;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
  const names = ["a", "b", "k"].map((n) => gl.getUniformLocation(program, n)), spare = [];
  gl.uniform1i(names[0], 0); gl.uniform1i(names[1], 1);
  const bind = (unit, texture) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, texture); };
  return {
    // Dokularin yeri bastan ayrilir: kaydirma sirasinda bellek ayirmak akisi durdurur
    size(w, h, count) {
      canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h);
      for (let i = 0; i < count; i++) {
        const texture = gl.createTexture();
        bind(2, texture);
        for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        spare.push(texture);
      }
    },
    // Kare kendi dokumuza alinir, cozucununki hemen birakilir: cihazlar ayni anda az sayida acik kare tutabilir
    keep(frame) {
      const texture = spare.pop();
      bind(2, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, frame);
      frame.close();
      return texture;
    },
    drop: (texture) => spare.push(texture),
    paint(a, b, mix) {
      bind(0, frames.get(a)); bind(1, frames.get(b));
      gl.uniform1f(names[2], mix);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
};
const next = self.requestAnimationFrame ? (f) => requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 8);
const last = () => head.sizes.length - 1;
const wanted = () => { const m = Math.floor((Math.max(at, 0) * last()) / head.gop); return [m, m + way, m - way, m + 2 * way].slice(0, REACH); };

// Kareler cozucuye azar azar verilir: topluca verilirse ekran karti bir an tikanir ve akis duraklar
const feed = () => {
  while (queue.length && fed - got < AHEAD) {
    const n = queue.shift();
    fed++;
    decoder.decode(new EncodedVideoChunk({ type: n % head.gop ? "delta" : "key", timestamp: n, data: data.subarray(from[n], from[n] + head.sizes[n]) }));
  }
  clearTimeout(rest);
  if (fed > got && !queue.length) rest = setTimeout(() => decoder.flush().catch(() => {}), 60); // son kareyi tutan cozuculer icin
};
const open = () => {
  const list = wanted(), group = (n) => Math.floor(n / head.gop);
  for (const [n, img] of frames) if (!list.includes(group(n))) { g.drop(img); frames.delete(n); }
  for (const k of groups) if (!list.includes(k)) { groups.delete(k); if (queue.includes(k * head.gop)) queue = queue.filter((n) => group(n) !== k); }
  for (const k of list) {
    const a = k * head.gop, b = Math.min(a + head.gop, head.sizes.length);
    if (k < 0 || a > last() || groups.has(k) || loaded < b) continue;
    if (queue.length > head.gop) break;
    groups.add(k);
    for (let n = a; n < b; n++) queue.push(n);
  }
  feed();
};
const receive = (frame) => {
  const n = frame.timestamp;
  got++;
  if (groups.has(Math.floor(n / head.gop))) { if (frames.has(n)) g.drop(frames.get(n)); frames.set(n, g.keep(frame)); } else frame.close();
  feed(); wake();
};

const near = (n, step) => { for (let i = n, k = 0; k < 2 * head.gop && i >= 0 && i <= last(); i += step, k++) if (frames.has(i)) return i; return -1; };
const draw = (calm) => {
  const spot = at * last();
  let a = near(Math.floor(spot), -1), b = near(Math.ceil(spot), 1);
  if (a < 0) a = b;
  if (b < 0) b = a;
  if (a < 0) return;
  if (b - a > 1) a = b = spot - a < b - spot ? a : b;
  const mix = b > a && calm ? Math.round((spot - a) * 20) / 20 : 0, key = a + "/" + b + "/" + mix; // yavas akista komsu kareler karisir
  if (key !== drawn) {
    drawn = key;
    g.paint(a, b, mix);
  }
  if (at > 0.002 !== shown) { shown = !shown; postMessage({ on: shown }); }
};

const step = (now) => {
  const dt = Math.min(Math.max(now - before, 0), 50), start = at;
  before = now;
  // inmemis yere atlama: film gelene kadar son hazir karede akici bekle
  const end = Math.min(Math.round(goal * last()), Math.max(Math.floor(loaded / head.gop) * head.gop - 1, loaded > last() ? last() : 0)) / last();
  // kritik sonumlu yay: tekerlek ve parmak adimlari hissedilmez
  const w = 2 / 240, x = w * dt, fade = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), gap = at - end, pull = (speed + w * gap) * dt;
  speed = (speed - w * pull) * fade;
  at = end + (gap + pull) * fade;
  if (Math.abs(end - at) < 0.0003 && Math.abs(speed) < 0.00001) { at = end; speed = 0; }
  if (at !== start) way = at > start ? 1 : -1;
  open();
  // 120-144 Hz ekranda iki tazelemede bir cizilir: ekran karti nefes alir, akis hic duraklamaz (60-90 Hz ayni kalir)
  const turn = now - painted > 10;
  if (turn) { painted = now; draw(Math.abs(at - start) * last() < 1.2); }
  if (turn && at === end && frames.has(Math.round(at * last()))) running = false; else next(step);
};
const wake = () => { if (head && decoder && !running) { running = true; before = performance.now(); next(step); } };

const load = async (url) => {
  const file = await fetch(url);
  if (!file.ok) throw 0;
  const reader = file.body.getReader();
  let early = new Uint8Array(0), size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!data) {
      const both = new Uint8Array(early.length + value.length); both.set(early); both.set(value, early.length); early = both;
      const len = early.length > 4 ? new DataView(early.buffer).getUint32(0, true) : Infinity;
      if (early.length < 4 + len) continue;
      head = JSON.parse(new TextDecoder().decode(early.subarray(4, 4 + len)));
      let sum = 0; for (const s of head.sizes) { from.push(sum); sum += s; }
      data = new Uint8Array(sum); data.set(early.subarray(4 + len)); size = early.length - 4 - len;
      g.size(head.w, head.h, REACH * head.gop);
      decoder = new VideoDecoder({ output: receive, error: () => postMessage({ fail: true }) });
      decoder.configure({ codec: head.codec, codedWidth: head.w, codedHeight: head.h, optimizeForLatency: true });
      at = 0;
    } else { data.set(value, size); size += value.length; }
    while (loaded <= last() && from[loaded] + head.sizes[loaded] <= size) loaded++;
    wake();
  }
};

onmessage = ({ data: m }) => {
  goal = m.goal;
  if (!m.sheet) return wake();
  try { g = screen(m.sheet); } catch { return postMessage({ fail: true }); }
  load(m.url).catch(() => postMessage({ fail: true }));
};
