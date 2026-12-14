// Foro Vivo · la storia in 3D
// Un mondo solo, quattro "set": il Vesuvio col Foro, il cuore di lava,
// la Margherita, il forno con la tavola. La telecamera li attraversa
// seguendo lo scroll; i cambi di set avvengono dietro cenere e vapore
// (disegnati dallo script della storia sopra questo canvas).
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const tela = document.getElementById("tela3d");
let renderer;
try {
  // niente antialias qui: lo fa il buffer del bagliore (sotto), che è quello che si vede davvero
  renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: false, powerPreference: "high-performance" });
} catch (e) { tela.remove(); throw e; }

const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.3;
renderer.outputColorSpace = THREE.SRGBColorSpace;

// texture nitide anche viste di sbieco (il piano infarinato, il pavimento)
const ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());

/* ── numeri casuali ripetibili ── */
let seme = 7;
const rnd = () => (seme = (seme * 16807) % 2147483647) / 2147483647;
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const fa = (p, a, b) => cl((p - a) / (b - a));
const liscio = t => t * t * (3 - 2 * t);

/* ── texture disegnate ── */
function tela2d(w, h, disegna) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  disegna(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return t;
}
const sbuffo = (stops) => tela2d(128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(s => gr.addColorStop(s[0], s[1])); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const T_FUMO = sbuffo([[0, "rgba(255,255,255,1)"], [.45, "rgba(255,255,255,.5)"], [1, "rgba(255,255,255,0)"]]);
const T_LUCE = sbuffo([[0, "rgba(255,240,200,1)"], [.2, "rgba(255,160,60,.8)"], [.5, "rgba(255,90,20,.25)"], [1, "rgba(255,60,0,0)"]]);

function disegnaPizza(g, N) {
  const C = N / 2, s = N / 1000;
  const bordo = (r, v, n) => { g.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * 6.283, rr = r * s * (1 + Math.sin(a * 5 + 1) * v * .5 + Math.sin(a * 13) * v * .3 + (rnd() - .5) * v * .4); g.lineTo(C + Math.cos(a) * rr, C + Math.sin(a) * rr); } g.closePath(); };
  g.fillStyle = "#121010"; g.fillRect(0, 0, N, N);
  bordo(490, .03, 90); let gr = g.createRadialGradient(C, C, 330 * s, C, C, 495 * s);
  gr.addColorStop(0, "#d99a4e"); gr.addColorStop(.55, "#ecc184"); gr.addColorStop(.85, "#d8a05c"); gr.addColorStop(1, "#9a6330"); g.fillStyle = gr; g.fill();
  for (let i = 0; i < 150; i++) { const a = rnd() * 6.28, r = (395 + rnd() * 90) * s, k = (4 + rnd() * 16) * s; g.fillStyle = `rgba(${40 + rnd() * 30 | 0},${22 + rnd() * 15 | 0},12,${.45 + rnd() * .45})`; g.beginPath(); g.ellipse(C + Math.cos(a) * r, C + Math.sin(a) * r, k, k * (.5 + rnd() * .5), a, 0, 6.28); g.fill(); }
  bordo(375, .05, 70); gr = g.createRadialGradient(C - 60 * s, C - 60 * s, 40 * s, C, C, 380 * s);
  gr.addColorStop(0, "#d8432a"); gr.addColorStop(.7, "#b9301d"); gr.addColorStop(1, "#8f2414"); g.fillStyle = gr; g.fill();
  for (let i = 0; i < 260; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 360 * s; g.fillStyle = rnd() < .5 ? "rgba(120,20,10,.25)" : "rgba(240,110,60,.18)"; g.beginPath(); g.arc(C + Math.cos(a) * r, C + Math.sin(a) * r, (2 + rnd() * 7) * s, 0, 6.28); g.fill(); }
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * 6.28 + rnd() * .4, r = (i < 2 ? rnd() * 90 : 140 + rnd() * 150) * s, x = C + Math.cos(a) * r, y = C + Math.sin(a) * r, R = (58 + rnd() * 46) * s;
    g.beginPath(); for (let j = 0; j <= 24; j++) { const b = j / 24 * 6.28, rr = R * (.75 + rnd() * .4); g.lineTo(x + Math.cos(b) * rr, y + Math.sin(b) * rr); } g.closePath();
    const mg = g.createRadialGradient(x - R * .3, y - R * .3, 2, x, y, R * 1.1); mg.addColorStop(0, "#fffdf6"); mg.addColorStop(.7, "#f4ecdc"); mg.addColorStop(1, "#e3cfa9"); g.fillStyle = mg; g.fill();
  }
  for (let i = 0; i < 7; i++) {
    const a = rnd() * 6.28, r = (60 + rnd() * 260) * s, x = C + Math.cos(a) * r, y = C + Math.sin(a) * r, L = (34 + rnd() * 18) * s;
    g.save(); g.translate(x, y); g.rotate(rnd() * 6.28); g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, -L * .75, L, 0); g.quadraticCurveTo(0, L * .75, -L, 0);
    const lg = g.createLinearGradient(0, -L * .6, 0, L * .6); lg.addColorStop(0, "#5aa547"); lg.addColorStop(1, "#24661f"); g.fillStyle = lg; g.fill(); g.restore();
  }
}
const T_PIZZA = tela2d(1024, 1024, (g, N) => disegnaPizza(g, N));
// rilievo: il cornicione è alto, il centro è basso, la mozzarella fa bolle
const T_RILIEVO = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "#202020"); gr.addColorStop(.72, "#262626"); gr.addColorStop(.8, "#9a9a9a"); gr.addColorStop(.9, "#ffffff"); gr.addColorStop(.97, "#808080"); gr.addColorStop(1, "#000");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, r = 90 + rnd() * 30; g.fillStyle = "rgba(255,255,255,.25)"; g.beginPath(); g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 5 + rnd() * 8, 0, 6.28); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = ANISO; return t;
})();

const T_FARINA = tela2d(1024, 1024, (g, N) => {
  g.fillStyle = "#151313"; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 9000; i++) { const a = rnd() * 6.28, r = (.18 + Math.pow(rnd(), .6) * .34) * N; g.fillStyle = `rgba(255,255,255,${rnd() * .5 + .1})`; g.fillRect(N / 2 + Math.cos(a) * r, N / 2 + Math.sin(a) * r, rnd() * 2.5 + .5, rnd() * 2.5 + .5); }
  for (let i = 0; i < 14; i++) { const a = rnd() * 6.28, r = (.25 + rnd() * .2) * N, L = 14 + rnd() * 10; g.save(); g.translate(N / 2 + Math.cos(a) * r, N / 2 + Math.sin(a) * r); g.rotate(rnd() * 6.28); g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, -L * .8, L, 0); g.quadraticCurveTo(0, L * .8, -L, 0); g.fillStyle = "#3f8a33"; g.fill(); g.restore(); }
});
const T_LEGNO = tela2d(1024, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#5a3a20"); gr.addColorStop(1, "#3a2414"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(${rnd() < .5 ? "20,10,5" : "120,80,45"},${.15 + rnd() * .2})`; g.lineWidth = 1 + rnd() * 2; const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + (rnd() - .5) * 20, w * .7, y + (rnd() - .5) * 20, w, y + (rnd() - .5) * 10); g.stroke(); }
  for (let i = 1; i < 4; i++) { g.fillStyle = "rgba(0,0,0,.5)"; g.fillRect(0, h * i / 4, w, 2); }
});
const T_MOSAICO = tela2d(1024, 512, (g, w, h) => {
  g.fillStyle = "#17110c"; g.fillRect(0, 0, w, h);
  const q = 16; for (let y = 0; y < h; y += q) for (let x = 0; x < w; x += q) { const r = rnd(); g.fillStyle = r < .08 ? "#c9a24a" : r < .45 ? "#3b2f25" : r < .8 ? "#2a211a" : "#4a3b2c"; g.fillRect(x + 1.5, y + 1.5, q - 3, q - 3); }
});
const T_FINESTRA = tela2d(1024, 768, (g, w, h) => {
  let gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0e1530"); gr.addColorStop(.55, "#28284a"); gr.addColorStop(.7, "#6a3d36"); gr.addColorStop(.72, "#0c1022"); gr.addColorStop(1, "#05070f"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * .7})`; g.fillRect(rnd() * w, rnd() * h * .5, 1.5, 1.5); }
  g.fillStyle = "#0b0e1c"; g.beginPath(); g.moveTo(0, h * .72); g.bezierCurveTo(w * .2, h * .66, w * .32, h * .5, w * .45, h * .42); g.lineTo(w * .55, h * .41); g.bezierCurveTo(w * .68, h * .5, w * .82, h * .66, w, h * .7); g.lineTo(w, h * .75); g.lineTo(0, h * .75); g.fill();
  const cx = w * .5, cy = h * .415; gr = g.createRadialGradient(cx, cy, 0, cx, cy, 60); gr.addColorStop(0, "rgba(255,150,60,.9)"); gr.addColorStop(1, "rgba(255,90,20,0)"); g.fillStyle = gr; g.fillRect(cx - 60, cy - 60, 120, 120);
  for (let i = 0; i < 500; i++) { const y = h * .72 + rnd() * h * .08; g.fillStyle = rnd() < .2 ? "#fff6dd" : "#e6c97e"; g.globalAlpha = .4 + rnd() * .6; g.fillRect(rnd() * w, y, 2, 2); g.globalAlpha = .12; g.fillRect(rnd() * w, h * .82 + rnd() * h * .15, 2, 6); }
  g.globalAlpha = 1;
});
const T_CIELO = tela2d(16, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, "#0e1428"); gr.addColorStop(.25, "#1a2342"); gr.addColorStop(.4, "#323a5e"); gr.addColorStop(.46, "#6b4c56"); gr.addColorStop(.49, "#c26c3c"); gr.addColorStop(.5, "#e08c4a"); gr.addColorStop(.52, "#3c2c26"); gr.addColorStop(1, "#1a1512");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});

/* ── mondo ── */
const scena = new THREE.Scene();
scena.background = new THREE.Color("#0a0807");
scena.fog = new THREE.FogExp2("#1a120d", .0016);
const camera = new THREE.PerspectiveCamera(50, 1, .1, 4000);

function gruppo(x) { const g = new THREE.Group(); g.position.x = x; scena.add(g); return g; }
const SET = { vulcano: gruppo(0), cuore: gruppo(2000), pizza: gruppo(4000), forno: gruppo(6000) };

let PM;
/* SET 1 · il Foro e il Vesuvio */
{
  const S = SET.vulcano;
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(1800, 32, 16), new THREE.MeshBasicMaterial({ map: T_CIELO, side: THREE.BackSide, fog: false, depthWrite: false }));
  cielo.position.set(0, 0, -400); S.add(cielo);
  // stelle
  const sg = new THREE.BufferGeometry(), sp = [];
  for (let i = 0; i < 900; i++) { const a = rnd() * 6.28, e = .15 + rnd() * 1.2, r = 1700; sp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, -400 + Math.sin(a) * Math.cos(e) * r); }
  sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
  S.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: "#fff", size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: .7 })));

  // terreno e Vesuvio: un piano deformato
  const VX = 0, VZ = -400;
  const altezza = (x, z) => {
    const dx = x - VX, dz = z - VZ, r = Math.hypot(dx, dz), a = Math.atan2(dz, dx);
    let h = 175 * Math.exp(-Math.pow(r / 165, 1.7));                     // Gran Cono
    const rs = Math.hypot(dx + 90, dz + 70);                               // Monte Somma, dietro a sinistra
    h = Math.max(h, 120 * Math.exp(-Math.pow(rs / 210, 2)) * (dx < 20 ? 1 : .6));
    if (r < 26) h -= (26 - r) * 1.1;                                       // cratere
    h += (Math.sin(a * 9 + r * .05) * .5 + Math.sin(a * 23) * .3) * Math.min(1, r / 60) * 6 * Math.exp(-r / 400);
    // la piana di Pompei: piatta sotto la città antica, poi sale verso il vulcano
    const piana = Math.max(cl((Math.abs(x) - 140) / 80), cl((-120 - z) / 90));
    return h * piana;
  };
  const tg = new THREE.PlaneGeometry(2400, 2400, 210, 210); tg.rotateX(-Math.PI / 2);
  const pos = tg.attributes.position, col = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i); const y = altezza(x, z); pos.setY(i, y);
    const k = cl(y / 170); col.push(.22 + k * .18, .19 + k * .14, .17 + k * .11);
  }
  tg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); tg.computeVertexNormals();
  S.add(new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0 })));

  // colate di lava: tubi che scendono lungo il terreno
  const lava = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff6a18").multiplyScalar(1.6), toneMapped: false });
  const alone = new THREE.MeshBasicMaterial({ color: "#ff5a10", transparent: true, opacity: .25, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const gLava = [], gAlone = [];
  [-.5, .35, 1.2, 2.3, 3.4].forEach((a0, n) => {
    const pts = []; let a = a0;
    for (let r = 22; r < 230 + n * 25; r += 12) { a += (rnd() - .5) * .18; const x = VX + Math.cos(a) * r, z = VZ + Math.sin(a) * r; pts.push(new THREE.Vector3(x, altezza(x, z) + .8, z)); }
    const curva = new THREE.CatmullRomCurve3(pts);
    gLava.push(new THREE.TubeGeometry(curva, 120, .9, 6)); gAlone.push(new THREE.TubeGeometry(curva, 60, 3, 6));
  });
  S.add(new THREE.Mesh(mergeGeometries(gLava), lava), new THREE.Mesh(mergeGeometries(gAlone), alone));
  // bocca del cratere
  const bocca = new THREE.Sprite(new THREE.SpriteMaterial({ map: T_LUCE, color: new THREE.Color(2.5, 1.2, .5), blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  bocca.position.set(VX, altezza(VX, VZ) + 6, VZ); bocca.scale.set(80, 55, 1); S.add(bocca);
  const lc = new THREE.PointLight("#ff7a2a", 9, 900, 1.2); lc.position.set(VX, 190, VZ); S.add(lc);

  // il pennacchio: tanti sbuffi che salgono
  const N = 520, pg = new THREE.BufferGeometry(), pp = new Float32Array(N * 3), pc = new Float32Array(N * 3), ps = new Float32Array(N), seme_ = [];
  for (let i = 0; i < N; i++) seme_.push([rnd(), rnd() * 6.28, .5 + rnd(), rnd()]);
  pg.setAttribute("position", new THREE.BufferAttribute(pp, 3)); pg.setAttribute("color", new THREE.BufferAttribute(pc, 3)); pg.setAttribute("dim", new THREE.BufferAttribute(ps, 1));
  const pm = new THREE.ShaderMaterial({
    uniforms: { map: { value: T_FUMO }, scala: { value: 1 } }, transparent: true, depthWrite: false,
    vertexShader: `attribute float dim; attribute vec3 color; varying vec3 vC; varying float vV; uniform float scala;
      void main(){ vC=color; vec4 mv=modelViewMatrix*vec4(position,1.); vV=smoothstep(18.,150.,-mv.z);
        gl_PointSize=min(dim*scala/-mv.z, 900.); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform sampler2D map; varying vec3 vC; varying float vV; void main(){ vec4 t=texture2D(map,gl_PointCoord); gl_FragColor=vec4(vC,t.a*.32*vV); }`
  });
  PM = pm;
  const pennacchio = new THREE.Points(pg, pm); pennacchio.frustumCulled = false; S.add(pennacchio);
  S.userData.pennacchio = (tempo, forza) => {
    const top = altezza(VX, VZ);
    for (let i = 0; i < N; i++) {
      const [k0, a, v, w] = seme_[i]; const k = (k0 + tempo * .02 * v) % 1;
      const h = k * 480 * forza, sp = 14 + Math.pow(k, .8) * 270 * forza;
      pp[i * 3] = VX + Math.cos(a + k * 2) * sp * w + h * .25; pp[i * 3 + 1] = top + h; pp[i * 3 + 2] = VZ + Math.sin(a + k * 2) * sp * w;
      const calda = Math.pow(1 - k, 16);                 // acceso dal fuoco solo vicino alla bocca, poi cenere
      pc[i * 3] = .055 + calda * .85; pc[i * 3 + 1] = .05 + calda * .32; pc[i * 3 + 2] = .055 + calda * .08;
      ps[i] = (50 + k * 520) * forza;
    }
    pg.attributes.position.needsUpdate = pg.attributes.color.needsUpdate = pg.attributes.dim.needsUpdate = true;
  };

  // luci della città ai piedi del vulcano
  const cg = new THREE.BufferGeometry(), cp = [];
  for (let i = 0; i < 2600; i++) { const a = rnd() * 6.28, r = 260 + Math.pow(rnd(), .5) * 600; const x = VX + Math.cos(a) * r, z = VZ + Math.sin(a) * r; if (z > -80) continue; cp.push(x, altezza(x, z) + 1.5, z); }
  cg.setAttribute("position", new THREE.Float32BufferAttribute(cp, 3));
  S.add(new THREE.Points(cg, new THREE.PointsMaterial({ color: new THREE.Color("#ffd38a").multiplyScalar(1.6), size: 2, sizeAttenuation: false, toneMapped: false })));

  // POMPEI: arco d'ingresso, strada basolata, case, il Foro e il Tempio col Vesuvio dietro.
  // Tutte le pietre finiscono in un solo pezzo (una sola chiamata alla scheda grafica).
  const pezzi = [], M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), U = new THREE.Vector3();
  const TUFO = new THREE.Color("#9b8a72"), MATTONE = new THREE.Color("#7c5c47"), BASOLO = new THREE.Color("#4a4540"), INTONACO = new THREE.Color("#a3876a");
  function pezzo(geo, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rz = 0, colore = TUFO) {
    const g = (geo.index ? geo.toNonIndexed() : geo.clone());
    E.set(0, ry, rz); Q.setFromEuler(E); M4.compose(V.set(x, y, z), Q, U.set(sx, sy, sz)); g.applyMatrix4(M4);
    const n = g.attributes.position.count, c = new Float32Array(n * 3), t = colore.clone().multiplyScalar(.85 + rnd() * .3);
    for (let k = 0; k < n; k++) { c[k * 3] = t.r; c[k * 3 + 1] = t.g; c[k * 3 + 2] = t.b; }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3)); if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    pezzi.push(g);
  }
  const cubo = new THREE.BoxGeometry(1, 1, 1);
  const fusto = (() => { const g = new THREE.CylinderGeometry(.82, 1, 1, 28, 1); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), f = 1 - .05 * Math.pow(Math.abs(Math.cos(a * 10)), .5); p.setX(i, x * f); p.setZ(i, z * f); }
    g.computeVertexNormals(); return g; })();
  const echino = new THREE.CylinderGeometry(1.15, .85, .45, 20);
  function colonna(x, z, y0, h, intera) {
    pezzo(fusto, x, y0 + h / 2, z, 1, h, 1, rnd() * 3);
    if (intera) { pezzo(echino, x, y0 + h + .22, z); pezzo(cubo, x, y0 + h + .7, z, 2.4, .5, 2.4); }
  }
  // un muro a filari, con la cima sbrecciata (pezzetti di altezza diversa)
  function muro(x0, z0, x1, z1, hMax, colore = MATTONE, y0 = 0) {
    const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0), n = Math.max(1, Math.round(L / 1.6)), w = L / n;
    let h = hMax * (.6 + rnd() * .4);
    for (let k = 0; k < n; k++) {
      h = cl(h + (rnd() - .5) * hMax * .45, hMax * .25, hMax);
      const t = (k + .5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
      pezzo(cubo, x, y0 + h / 2, z, w + .02, h, .9, -a, 0, colore);
    }
  }
  // il Foro: basamento e colonnati sui due lati
  pezzo(cubo, 0, .6, -30, 46, 1.2, 120);
  for (let z = 10; z >= -70; z -= 9) for (const x of [-14, 14]) {
    const rotta = rnd() < .45, h = rotta ? 3 + rnd() * 6 : 11;
    colonna(x, z, 1.2, h, !rotta);
    if (rotta && rnd() < .5) pezzo(fusto, x + (x < 0 ? 3 : -3), 2.2, z + 2, 1, 2.4, 1, rnd() * 3, Math.PI / 2);
  }
  // il Tempio in fondo al Foro, con il Vesuvio alle spalle
  pezzo(cubo, 0, 3.2, -92, 24, 6.4, 22);
  for (let k = 0; k < 7; k++) pezzo(cubo, 0, .45 + k * .9, -78 - k * 1.05, 13, .9, 1.4);   // la scalinata
  [-9.6, -5.8, -1.9, 1.9, 5.8, 9.6].forEach((x, k) => { const intera = k !== 1 && k !== 4; colonna(x, -84, 6.4, intera ? 13 : 4 + rnd() * 5, intera); });
  [-9.6, 9.6].forEach(x => colonna(x, -90, 6.4, 3 + rnd() * 4, false));
  muro(-7, -96, 7, -96, 9, INTONACO, 6.4); muro(-7, -96, -7, -88, 6, INTONACO, 6.4); muro(7, -96, 7, -89, 7, INTONACO, 6.4);
  // la strada basolata che entra nel Foro, con i marciapiedi
  pezzo(cubo, 0, .12, 52, 9, .24, 46, 0, 0, BASOLO);
  pezzo(cubo, -6, .35, 52, 3, .7, 46, 0, 0, TUFO); pezzo(cubo, 6, .35, 52, 3, .7, 46, 0, 0, TUFO);
  // l'arco d'ingresso
  {
    const f = new THREE.Shape(); f.moveTo(-6.4, 0); f.lineTo(6.4, 0); f.lineTo(6.4, 12.5); f.lineTo(3.5, 13.4); f.lineTo(.8, 12.2); f.lineTo(-2.6, 13.8); f.lineTo(-6.4, 12.8); f.lineTo(-6.4, 0);
    const buco = new THREE.Path(); buco.moveTo(-3.9, 0); buco.lineTo(-3.9, 6.6); buco.absarc(0, 6.6, 3.9, Math.PI, 0, true); buco.lineTo(3.9, 0); buco.lineTo(-3.9, 0); f.holes.push(buco);
    const ag = new THREE.ExtrudeGeometry(f, { depth: 2.6, bevelEnabled: false, curveSegments: 16 }); ag.translate(0, 0, -1.3);
    pezzo(ag, 0, 0, 44, 1, 1, 1, 0, 0, MATTONE);
  }
  // le case lungo la strada: muri spezzati, porte, qualche colonna di peristilio
  for (const lato of [-1, 1]) {
    muro(lato * 8, 30, lato * 8, 41, 6.5); muro(lato * 8, 47, lato * 8, 58, 5); muro(lato * 8, 62, lato * 8, 75, 4.2);
    muro(lato * 8, 41, lato * 20, 41, 4.5); muro(lato * 8, 58, lato * 22, 58, 3.6); muro(lato * 20, 30, lato * 20, 41, 3);
    colonna(lato * 15, 50, 0, 4 + rnd() * 3, false); colonna(lato * 15, 54, 0, 5.5, true);
  }
  // il resto della città: isolati di muri bassi, a perdita d'occhio, nell'ombra
  for (let gx = -150; gx <= 150; gx += 22) for (let gz = -130; gz <= 110; gz += 20) {
    if (Math.abs(gx) < 36 && gz > -110) continue; if (rnd() < .3) continue;
    const x = gx + (rnd() - .5) * 8, z = gz + (rnd() - .5) * 8, y = altezza(x, z), w = 8 + rnd() * 9, d = 7 + rnd() * 8, h = 1.5 + rnd() * 3.5;
    muro(x - w / 2, z - d / 2, x + w / 2, z - d / 2, h, MATTONE, y); muro(x - w / 2, z - d / 2, x - w / 2, z + d / 2, h * .8, MATTONE, y);
    if (rnd() < .6) muro(x + w / 2, z - d / 2, x + w / 2, z + d / 2 * rnd(), h * .7, INTONACO, y);
  }
  const rovine = new THREE.Mesh(mergeGeometries(pezzi), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0 }));
  S.add(rovine);
  // luce calda dal vulcano e luna fredda
  const dl = new THREE.DirectionalLight("#ff9a5a", 1.6); dl.position.set(0, 120, -400); dl.target.position.set(0, 0, 0); S.add(dl, dl.target);
  const cielo2 = new THREE.HemisphereLight("#7a88b8", "#3a281a", 1.2); S.add(cielo2);
  const luna = new THREE.DirectionalLight("#d8c9b0", 1.3); luna.position.set(-80, 90, 140); S.add(luna);
  S.userData.luci = { luna, cielo2 };
}

/* SET 2 · il cuore di lava */
const NOISE = `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;} vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);} vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
i=mod289(i);vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}`;
const uCuore = { tempo: { value: 0 }, forza: { value: 1 } };
{
  const S = SET.cuore;
  const sfera = new THREE.Mesh(new THREE.IcosahedronGeometry(6, 64), new THREE.ShaderMaterial({
    uniforms: uCuore, toneMapped: false,
    vertexShader: NOISE + `varying vec3 vP; varying vec3 vN; varying vec3 vV; uniform float tempo;
      void main(){ vec3 p=position; float n=snoise(p*.35)*.35+snoise(p*1.1)*.08; p+=normal*n; vP=position;
        vec4 w=modelMatrix*vec4(p,1.); vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: NOISE + `varying vec3 vP; varying vec3 vN; varying vec3 vV; uniform float tempo; uniform float forza;
      void main(){ vec3 q=vP*.42; float n=snoise(q+vec3(0.,0.,tempo*.03))+.5*snoise(q*2.1);
        float crepa=1.-smoothstep(.0,.09,abs(n)); float sottile=1.-smoothstep(.0,.03,abs(snoise(vP*1.3)));
        float pulsa=.75+.25*sin(tempo*2.2+snoise(vP*.2)*3.);
        vec3 roccia=mix(vec3(.05,.035,.03),vec3(.16,.1,.07),smoothstep(-.4,.6,snoise(vP*2.5)));
        float luce=max(dot(vN,normalize(vec3(.3,1.,.4))),0.)*.6+.15; float bordo=pow(1.-max(dot(vN,vV),0.),3.);
        vec3 c=roccia*luce + vec3(3.2,1.1,.25)*(crepa+sottile*.5)*pulsa*forza + vec3(1.,.3,.05)*bordo*.6*forza;
        gl_FragColor=vec4(c,1.); }`
  }));
  sfera.position.y = 6; S.add(sfera); S.userData.sfera = sfera;
  // la conca di roccia intorno
  const cg = new THREE.LatheGeometry([...Array(24)].map((_, i) => new THREE.Vector2(8 + i * 1.6, Math.pow(i / 23, 1.6) * 20 - 1)), 120);
  const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const k = 1 + (rnd() - .5) * .08; p.setX(i, x * k); p.setZ(i, z * k); p.setY(i, p.getY(i) + (rnd() - .5) * .8); }
  cg.computeVertexNormals();
  S.add(new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: "#2a211b", roughness: 1, side: THREE.DoubleSide, flatShading: true })));
  const l = new THREE.PointLight("#ff6a20", 60, 80, 1.4); l.position.set(0, 6, 0); S.add(l); S.userData.luce = l;
  S.add(new THREE.AmbientLight("#3a2418", .9));
}

/* SET 3 · la Margherita, la regina delle pizze.
   (La Superior resta pronta: nuovaPizza("superior").) */
const T_PIZZE = {};
function texPizza(tipo) {
  if (T_PIZZE[tipo]) return T_PIZZE[tipo];
  // sotto c'è solo il fondo: fior di latte e basilico della Margherita sono in 3D vero
  const ric = tipo === "superior" ? { base: "bianca", ingr: ["fior", "olio"] } : { base: "rossa", ingr: ["parmigiano", "olio"] };
  return (T_PIZZE[tipo] = tela2d(1024, 1024, (g, N) => {
    g.fillStyle = "#121010"; g.fillRect(0, 0, N, N);
    if (window.disegnaPizzaFV) window.disegnaPizzaFV(g, N, ric, 41);
    else disegnaPizza(g, N);
  }));
}
// fetta di prosciutto: una striscia ondulata, rosa, col bordo arrostito e il grasso
const T_PROSCIUTTO = tela2d(512, 128, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, "#a85a46"); gr.addColorStop(.12, "#e99a90"); gr.addColorStop(.55, "#f3b2a9"); gr.addColorStop(.84, "#f6c7bd"); gr.addColorStop(.9, "#fff0e8"); gr.addColorStop(1, "#e8cfc4");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${rnd() < .5 ? "255,235,228" : "200,110,100"},${.12 + rnd() * .15})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h * .85, 6 + rnd() * 26, 2 + rnd() * 5, rnd() * .4, 0, 6.28); g.fill(); }
});
function fettaProsciutto() {
  const geo = new THREE.PlaneGeometry(3.9, 1.45, 48, 8); const p = geo.attributes.position;
  const fase = rnd() * 6.28, onde = 2.2 + rnd() * 1.4;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), u = x / 3.9 + .5;
    const larg = .55 + .45 * Math.sin(Math.PI * u);           // più stretta in punta
    p.setY(i, y * larg + Math.sin(u * 9 + fase) * .12);
    p.setZ(i, Math.max(0, Math.sin(u * Math.PI * onde + fase)) * .38 + Math.sin(u * 20 + y * 3) * .02 + Math.abs(y) * .12);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: T_PROSCIUTTO, roughness: .5, metalness: 0, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; return m;
}
const MAT_CREMA = new THREE.MeshPhysicalMaterial({ color: "#c2c97a", roughness: .35, metalness: 0, clearcoat: .8, clearcoatRoughness: .25 });
const GEO_GOCCIA = new THREE.SphereGeometry(1, 20, 12);
const GEO_GRANELLA = new THREE.DodecahedronGeometry(.055, 0);
// fior di latte: pezzi sciolti dal forno, bianchi e lucidi, col bordo che si scioglie nel pomodoro
const MAT_FIOR = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .4, metalness: 0, clearcoat: .45, clearcoatRoughness: .35, emissive: "#38342e", emissiveIntensity: .55 });
const C_LATTE = new THREE.Color("#ffffff"), C_ORLO = new THREE.Color("#f5dcc2"), C_DORATO = new THREE.Color("#d9a764");
function pezzoFior(k) {
  const NA = 48, NR = 10, pos = [0, 0, 0], col = [C_LATTE.r, C_LATTE.g, C_LATTE.b], idx = [], c = new THREE.Color();
  const f1 = rnd() * 6.28, f2 = rnd() * 6.28, f3 = rnd() * 6.28, sx = 1 + rnd() * .3, sz = .85 + rnd() * .25, h = (.19 + rnd() * .08) * k;
  // due o tre bollicine dorate, dove il forno l'ha baciata
  const bolle = [...Array(2 + (rnd() * 2 | 0))].map(() => { const a = rnd() * 6.28, r = rnd() * .55; return [Math.cos(a) * r * k, Math.sin(a) * r * k, (.12 + rnd() * .1) * k]; });
  pos[1] = h;
  for (let i = 1; i <= NR; i++) {
    const r = i / NR;
    for (let j = 0; j < NA; j++) {
      const a = j / NA * Math.PI * 2;
      const R = (1 + Math.sin(a * 3 + f1) * .1 + Math.sin(a * 5 + f2) * .06 + Math.sin(a * 9 + f3) * .03) * k;
      const x = Math.cos(a) * r * R * sx, z = Math.sin(a) * r * R * sz;
      pos.push(x, h * (1 - r * r) * (1 + Math.sin(a * 6 + f2 + r * 4) * .08 * r), z);
      c.copy(C_LATTE).lerp(C_ORLO, cl((r - .72) / .28) * .7);
      let d = 0; for (const [bx, bz, br] of bolle) d = Math.max(d, Math.exp(-((x - bx) ** 2 + (z - bz) ** 2) / (br * br)));
      c.lerp(C_DORATO, d * .5); col.push(c.r, c.g, c.b);
    }
  }
  for (let j = 0; j < NA; j++) idx.push(0, 1 + (j + 1) % NA, 1 + j);
  for (let i = 1; i < NR; i++) for (let j = 0; j < NA; j++) {
    const a = 1 + (i - 1) * NA + j, b = 1 + (i - 1) * NA + (j + 1) % NA, d = 1 + i * NA + j, e = 1 + i * NA + (j + 1) % NA;
    idx.push(a, b, d, b, e, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx); geo.computeVertexNormals(); return geo;
}
// basilico: la foglia è disegnata (forma, nervature, lucido d'olio), poi piegata in 3D
const T_BASILICO = tela2d(256, 512, (g, w, h) => {
  const forma = () => { g.beginPath(); g.moveTo(128, 500); g.bezierCurveTo(196, 474, 246, 392, 236, 300); g.bezierCurveTo(226, 190, 172, 86, 128, 10); g.bezierCurveTo(84, 86, 30, 190, 20, 300); g.bezierCurveTo(10, 392, 60, 474, 128, 500); g.closePath(); };
  forma(); const lg = g.createLinearGradient(0, 0, w, 0);
  lg.addColorStop(0, "#1f5a19"); lg.addColorStop(.32, "#3c8a2e"); lg.addColorStop(.5, "#4f9e3a"); lg.addColorStop(.68, "#3c8a2e"); lg.addColorStop(1, "#1d5517");
  g.fillStyle = lg; g.fill();
  g.save(); forma(); g.clip();
  const rg = g.createRadialGradient(90, 300, 10, 90, 300, 190); rg.addColorStop(0, "rgba(190,240,150,.22)"); rg.addColorStop(1, "rgba(190,240,150,0)"); g.fillStyle = rg; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(150,205,110,.55)"; g.lineCap = "round";
  for (let k = 0; k < 7; k++) {
    const y0 = 455 - k * 60, L = 1 - k / 9;
    for (const sg of [-1, 1]) { g.lineWidth = 3.2 - k * .25; g.beginPath(); g.moveTo(128, y0); g.quadraticCurveTo(128 + sg * 55 * L, y0 - 22, 128 + sg * 98 * L, y0 - 78); g.stroke(); }
  }
  g.strokeStyle = "rgba(170,220,130,.75)"; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 500); g.lineTo(128, 26); g.stroke();
  g.restore();
  g.strokeStyle = "rgba(20,50,15,.6)"; g.lineWidth = 3; forma(); g.stroke();
});
const MAT_BASILICO = new THREE.MeshStandardMaterial({ map: T_BASILICO, alphaTest: .5, roughness: .5, metalness: 0, side: THREE.DoubleSide });
function fogliaBasilico(L) {
  const geo = new THREE.PlaneGeometry(1, 1, 8, 16), p = geo.attributes.position, arco = .05 + rnd() * .04;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2, v = p.getY(i) + .5;
    p.setXYZ(i, u * .32 * L, v * L, Math.sin(Math.PI * v) * arco * L - u * u * .07 * L + Math.abs(u) * .025 * L);
  }
  geo.rotateX(-Math.PI / 2); geo.computeVertexNormals(); return geo;
}
function farciMargherita(g) {
  // fior di latte: pezzi sparsi che non si accavallano, lontani dal centro dove va il basilico
  const pezzi = [], posti = [];
  for (let t = 0; t < 600 && posti.length < 10; t++) {
    const a = rnd() * 6.28, r = 1.45 + Math.sqrt(rnd()) * 2.2, x = Math.cos(a) * r, z = Math.sin(a) * r, k = .66 + rnd() * .32;
    if (posti.every(([px, pz, pk]) => Math.hypot(px - x, pz - z) > (pk + k) * 1.08)) posti.push([x, z, k]);
  }
  posti.forEach(([x, z, k]) => { const geo = pezzoFior(k); geo.rotateY(rnd() * 6.28); geo.translate(x, .265, z); pezzi.push(geo); });
  g.add(new THREE.Mesh(mergeGeometries(pezzi), MAT_FIOR));
  // basilico: un mazzetto al centro e qualche foglia tra la mozzarella
  const foglie = [];
  const metti = (x, z, ang, L, y) => { const geo = fogliaBasilico(L); geo.rotateY(ang); geo.translate(x, y, z); foglie.push(geo); };
  for (let i = 0; i < 3; i++) { const a = i / 3 * 6.28 + .4; metti(Math.cos(a) * .12, Math.sin(a) * .12, -a - Math.PI / 2 + (rnd() - .5) * .3, 1.45 + rnd() * .3, .27 + i * .02); }
  let messe = 0;
  for (let t = 0; t < 300 && messe < 4; t++) {
    const a = rnd() * 6.28, r = 2 + rnd() * 1.6, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (posti.every(([px, pz, pk]) => Math.hypot(px - x, pz - z) > pk + .45)) { metti(x, z, rnd() * 6.28, 1.2 + rnd() * .35, .275); messe++; }
  }
  g.add(new THREE.Mesh(mergeGeometries(foglie), MAT_BASILICO));
}
function farciSuperior(g) {
  // prosciutto: sei fette adagiate a raggiera
  for (let i = 0; i < 6; i++) {
    const f = fettaProsciutto(), a = i / 6 * Math.PI * 2 + rnd() * .4, r = 1.2 + rnd() * 1.2;
    const piv = new THREE.Group(); piv.position.set(Math.cos(a) * r, .3 + i * .012, Math.sin(a) * r); piv.rotation.y = -a + Math.PI / 2 + (rnd() - .5) * .8;
    piv.add(f); g.add(piv);
  }
  // crema di pistacchio: gocce lucide
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * 6.28 + rnd() * .5, r = 1.6 + rnd() * 1.9, k = .3 + rnd() * .14;
    const m = new THREE.Mesh(GEO_GOCCIA, MAT_CREMA); m.scale.set(k * 1.3, k * .12, k * (.7 + rnd() * .5)); m.rotation.y = rnd() * 3; m.position.set(Math.cos(a) * r, .42, Math.sin(a) * r); g.add(m);
  }
  // granella: tanti piccoli pezzi verdi, qualcuno con la buccia viola
  const n = 360, inst = new THREE.InstancedMesh(GEO_GRANELLA, new THREE.MeshStandardMaterial({ roughness: .75 }), n);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), colori = ["#8fae52", "#b4c96f", "#6f8f3a", "#a3bd5e", "#cfdc93", "#8a5a6a"].map(x => new THREE.Color(x));
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 3.9, k = .55 + rnd() * .9;
    e.set(rnd() * 6, rnd() * 6, rnd() * 6); q.setFromEuler(e);
    M.compose(new THREE.Vector3(Math.cos(a) * r, .33 + rnd() * .35, Math.sin(a) * r), q, new THREE.Vector3(k, k * .7, k));
    inst.setMatrixAt(i, M); inst.setColorAt(i, colori[(rnd() * colori.length) | 0]);
  }
  g.add(inst);
}
function nuovaPizza(tipo = "margherita") {
  const g = new THREE.Group();
  const disco = new THREE.Mesh(new THREE.CircleGeometry(5, 128), new THREE.MeshStandardMaterial({ map: texPizza(tipo), bumpMap: T_RILIEVO, bumpScale: 2, roughness: .7, metalness: 0 }));
  disco.rotation.x = -Math.PI / 2; disco.position.y = .25; g.add(disco);
  const toro = new THREE.TorusGeometry(4.45, .62, 18, 140); const tp = toro.attributes.position;
  for (let i = 0; i < tp.count; i++) { const a = Math.atan2(tp.getY(i), tp.getX(i)); tp.setZ(i, tp.getZ(i) * .75 + Math.sin(a * 7) * .035 + Math.sin(a * 13 + 1) * .02); }
  toro.computeVertexNormals();
  const crosta = new THREE.MeshStandardMaterial({ map: tela2d(512, 64, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#9a6330"); gr.addColorStop(.5, "#ecc184"); gr.addColorStop(1, "#9a6330"); c.fillStyle = gr; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(52,28,14,${.25 + rnd() * .35})`; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 2 + rnd() * 6, 1.5 + rnd() * 3, 0, 0, 6.28); c.fill(); } }), roughness: .7 });
  const c = new THREE.Mesh(toro, crosta); c.rotation.x = -Math.PI / 2; c.position.y = .45; g.add(c);
  if (tipo === "superior") farciSuperior(g); else farciMargherita(g);
  return g;
}
{
  const S = SET.pizza;
  const piano = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: T_FARINA, roughness: .95 }));
  piano.rotation.x = -Math.PI / 2; S.add(piano);
  const pz = nuovaPizza(); S.add(pz); S.userData.pizza = pz;
  const k = new THREE.SpotLight("#ffe2b8", 260, 60, .55, .7, 1.6); k.position.set(-6, 22, 8); k.target = pz; S.add(k);
  const r = new THREE.PointLight("#ff8a3a", 18, 40, 1.5); r.position.set(8, 4, -6); S.add(r);
  S.add(new THREE.AmbientLight("#3a2c22", 1.15));
}

/* SET 4 · il forno a legna e la tavola */
const fiamme = [];
{
  const S = SET.forno;
  const muro = new THREE.MeshStandardMaterial({ color: "#2a211b", roughness: 1 });
  const pav = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: "#1a1410", roughness: 1 })); pav.rotation.x = -Math.PI / 2; S.add(pav);
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), muro); fondo.position.set(0, 15, -14); S.add(fondo);
  // finestra sul golfo, col Vesuvio
  const fin = new THREE.Mesh(new THREE.PlaneGeometry(9, 6.75), new THREE.MeshBasicMaterial({ map: T_FINESTRA, toneMapped: false })); fin.position.set(-7, 6.2, -13.9); S.add(fin);
  const telaio = new THREE.MeshStandardMaterial({ color: "#1a120c", roughness: .8 });
  [[0, 3.45, 9.6, .3], [0, -3.45, 9.6, .3], [-4.65, 0, .3, 7.2], [4.65, 0, .3, 7.2], [0, 0, .18, 7]].forEach(([x, y, w, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .3), telaio); m.position.set(-7 + x, 6.2 + y, -13.8); S.add(m); });
  // cupola a mosaico
  const ox = 4, oz = -8;
  const cupola = new THREE.Mesh(new THREE.SphereGeometry(5.2, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: T_MOSAICO, roughness: .55, metalness: .2 }));
  cupola.position.set(ox, 2.2, oz); cupola.scale.y = .9; S.add(cupola);
  const zoccolo = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.6, 2.2, 48), new THREE.MeshStandardMaterial({ color: "#3a2c22", roughness: .9 })); zoccolo.position.set(ox, 1.1, oz); S.add(zoccolo);
  // bocca ad arco, verso la tavola
  const arco = new THREE.Shape(); arco.moveTo(-1.6, 0); arco.lineTo(-1.6, 1.1); arco.absarc(0, 1.1, 1.6, Math.PI, 0, true); arco.lineTo(1.6, 0); arco.lineTo(-1.6, 0);
  const boccaF = new THREE.Mesh(new THREE.ShapeGeometry(arco, 24), new THREE.MeshBasicMaterial({ color: "#0d0603" }));
  const dir = new THREE.Vector3(-ox, 0, -oz).normalize(); const ang = Math.atan2(dir.x, dir.z);
  boccaF.position.set(ox + dir.x * 5.15, 2.2, oz + dir.z * 5.15); boccaF.rotation.y = ang; S.add(boccaF);
  const cornice = new THREE.Mesh(new THREE.TorusGeometry(1.75, .22, 8, 32, Math.PI), new THREE.MeshStandardMaterial({ color: "#8a6a2a", roughness: .6, metalness: .3 }));
  cornice.position.copy(boccaF.position).add(new THREE.Vector3(0, 1.1, 0)).addScaledVector(dir, .05); cornice.rotation.y = ang; S.add(cornice);
  // fuoco: lingue di luce che salgono dentro la bocca (un solo oggetto a punti)
  {
    const N = 26, g = new THREE.BufferGeometry(), pp = new Float32Array(N * 3), pc = new Float32Array(N * 3), ps = new Float32Array(N);
    g.setAttribute("position", new THREE.BufferAttribute(pp, 3)); g.setAttribute("color", new THREE.BufferAttribute(pc, 3)); g.setAttribute("dim", new THREE.BufferAttribute(ps, 1));
    const m = new THREE.ShaderMaterial({
      uniforms: { map: { value: T_LUCE }, scala: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
      vertexShader: `attribute float dim; attribute vec3 color; varying vec3 vC; uniform float scala;
        void main(){ vC=color; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=dim*scala/-mv.z; gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `uniform sampler2D map; varying vec3 vC; void main(){ vec2 c=gl_PointCoord; c.y=.5+(c.y-.5)*.67; gl_FragColor=vec4(vC*texture2D(map,c).a,1.); }`
    });
    const pt = new THREE.Points(g, m); pt.frustumCulled = false; S.add(pt);
    const dati = [];
    for (let i = 0; i < N; i++) {
      const x = (rnd() - .5) * 2.4, b = boccaF.position.clone().addScaledVector(dir, -.4);
      b.x += x * Math.cos(ang); b.z -= x * Math.sin(ang); dati.push({ b, f: rnd() * 6.28, v: .8 + rnd() * 1.4 });
    }
    S.userData.fuocoPunti = (tempo) => {
      for (let i = 0; i < N; i++) {
        const d = dati[i], k = (tempo * d.v + d.f) % 1, a = (1 - k) * .7;
        pp[i * 3] = d.b.x; pp[i * 3 + 1] = d.b.y + .1 + k * 2.4; pp[i * 3 + 2] = d.b.z;
        pc[i * 3] = 1.8 * a; pc[i * 3 + 1] = .8 * a; pc[i * 3 + 2] = .28 * a;
        ps[i] = ((1 - k) * 1.3 + .25) * 1.5;
      }
      g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.dim.needsUpdate = true;
    };
    S.userData.fuocoMat = m;
  }
  const fuoco = new THREE.PointLight("#ff7a28", 45, 40, 1.4); fuoco.position.copy(boccaF.position).addScaledVector(dir, 1.5).add(new THREE.Vector3(0, 1, 0)); S.add(fuoco); S.userData.fuoco = fuoco;
  // la tavola, con la pizza
  const tavolo = new THREE.Mesh(new THREE.BoxGeometry(14, .5, 8), new THREE.MeshStandardMaterial({ map: T_LEGNO, roughness: .7 })); tavolo.position.set(0, .75, 1.5); S.add(tavolo);
  const pz = nuovaPizza(); pz.scale.setScalar(.42); pz.position.set(0, 1.02, 1.5); S.add(pz); S.userData.pizza = pz;
  const tl = new THREE.SpotLight("#ffe6c4", 90, 30, .5, .8, 1.5); tl.position.set(-3, 9, 6); tl.target = pz; S.add(tl);
  S.add(new THREE.AmbientLight("#3a2a1e", 1.2));
  const fill = new THREE.PointLight("#8aa0ff", 10, 40, 1.5); fill.position.set(-7, 6, -10); S.add(fill);
}

/* ── vapore e braci 3D, condivisi ── */
const braci = (() => {
  const N = 260, g = new THREE.BufferGeometry(), p = new Float32Array(N * 3), d = [];
  for (let i = 0; i < N; i++) d.push([rnd(), rnd(), rnd(), .5 + rnd()]);
  g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({ map: T_LUCE, color: new THREE.Color(3, 1.3, .4), size: .5, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; scena.add(pts);
  return { pts, aggiorna(centro, raggio, tempo) {
    for (let i = 0; i < N; i++) { const [a, b, c, v] = d[i]; const k = (c + tempo * .05 * v) % 1;
      p[i * 3] = centro.x + (a - .5) * raggio * 2 + Math.sin(tempo + i) * .3; p[i * 3 + 1] = centro.y + k * raggio * 1.2; p[i * 3 + 2] = centro.z + (b - .5) * raggio * 2; }
    g.attributes.position.needsUpdate = true; } };
})();

/* ── la regia della telecamera ── */
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const TAPPE = [
  // [p, set, posizione, guarda]
  [0.00, "vulcano", v3(0, 4.5, 34), v3(0, 70, -400)],
  [0.11, "vulcano", v3(0, 6, -4), v3(0, 90, -400)],
  [0.21, "vulcano", v3(0, 70, -190), v3(0, 160, -400)],
  [0.29, "vulcano", v3(10, 205, -318), v3(0, 160, -400)],
  [0.345, "vulcano", v3(0, 182, -392), v3(0, 130, -402)],
  [0.345, "cuore", v3(0, 34, 26), v3(0, 6, 0)],
  [0.45, "cuore", v3(8, 22, 18), v3(0, 6, 0)],
  [0.555, "cuore", v3(0, 18, 9), v3(0, 6, 0)],
  [0.555, "pizza", v3(0, 16, 1.5), v3(0, 0, 0)],
  [0.68, "pizza", v3(2.5, 12.5, 4.5), v3(0, 0, 0)],
  [0.79, "pizza", v3(0, 8, 8.5), v3(0, 0, -.5)],
  [0.79, "forno", v3(0, 3.6, 4.6), v3(0, 1, 1.4)],
  [0.89, "forno", v3(-1.5, 4.6, 10.5), v3(1.6, 2.6, -5)],
  [1.00, "forno", v3(-3.5, 5.6, 17), v3(.5, 3.4, -7)]
];
function regia(p) {
  let a = TAPPE[TAPPE.length - 2], b = TAPPE[TAPPE.length - 1];
  for (let j = 0; j < TAPPE.length - 1; j++) {
    if (TAPPE[j][1] !== TAPPE[j + 1][1]) continue;
    if (p <= TAPPE[j + 1][0]) { a = TAPPE[j]; b = TAPPE[j + 1]; break; }
  }
  const t = liscio(fa(p, a[0], b[0]));
  const off = SET[a[1]].position;
  return { set: a[1], pos: a[2].clone().lerp(b[2], t).add(off), guarda: a[3].clone().lerp(b[3], t).add(off) };
}

/* ── effetti: bagliore ── */
// il buffer della scena: con antialias (4 campioni, bordi lisci) e colori a 16 bit (sfumature senza scalini)
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scena, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .75, .5, .92);
composer.addPass(bloom);
composer.addPass(new OutputPass());

let W = 0, H = 0, qualita = 1;
function dimensiona() {
  W = tela.clientWidth; H = tela.clientHeight;
  const pr = Math.min(devicePixelRatio || 1, W < 760 ? 1.75 : 2) * qualita;
  renderer.setPixelRatio(pr); renderer.setSize(W, H, false);
  composer.setPixelRatio(pr); composer.setSize(W, H);
  bloom.resolution.set(W * pr / 2, H * pr / 2);
  PM.uniforms.scala.value = H * pr * .9;
  SET.forno.userData.fuocoMat.uniforms.scala.value = H * pr * (W < H ? .55 : 1);
  camera.aspect = W / H; camera.fov = W < H ? 68 : 50; camera.updateProjectionMatrix();
}
addEventListener("resize", dimensiona);

/* qualità automatica: se il telefono fatica, abbassa la risoluzione e poi il bagliore;
   se torna fluido per qualche secondo, la rialza. I primi 90 fotogrammi non contano:
   lì la scheda grafica sta ancora caricando, e un rallentamento non vuol dire niente. */
let lenti = 0, campioni = 0, veloci = 0, avvio = 0;
function controllaFluidita(dt) {
  if (avvio < 90) { avvio++; return; }
  campioni++; if (dt > 1 / 40 && dt < .2) lenti++;
  if (campioni >= 60) {
    if (lenti > 30) { veloci = 0; if (qualita > .6) { qualita = Math.max(.6, qualita - .15); dimensiona(); } else bloom.enabled = false; }
    else if (lenti < 4 && (qualita < 1 || !bloom.enabled)) {
      if (++veloci >= 3) { veloci = 0; if (!bloom.enabled) bloom.enabled = true; else { qualita = Math.min(1, qualita + .1); dimensiona(); } }
    } else veloci = 0;
    lenti = campioni = 0;
  }
}

/* ── riscaldamento: ogni scena va disegnata una volta prima di servirla.
   La prima volta la scheda grafica compila gli shader e carica texture e geometrie:
   se succede durante il cambio di scena, si vede uno scatto. Lo facciamo subito,
   una scena per fotogramma, con le luci giuste di quella scena (cambiano gli shader). */
const daScaldare = Object.keys(SET);
const INTRO_POS = v3(.8, 2.4, 60), INTRO_GUARDA = v3(0, 22, -260);
function scaldaUna(k) {
  for (const j in SET) SET[j].visible = j === k;
  const t = TAPPE.filter(x => x[1] === k), m = t[Math.floor(t.length / 2)], off = SET[k].position;
  camera.position.copy(m[2]).add(off); camera.lookAt(m[3].clone().add(off));
  const tolti = [];
  SET[k].traverse(o => { if (o.frustumCulled) { o.frustumCulled = false; tolti.push(o); } });
  composer.render();
  tolti.forEach(o => { o.frustumCulled = true; });
}

/* ── disegno di un fotogramma ── */
function disegna(p, tempo, dt) {
  if (daScaldare.length) { scaldaUna(daScaldare.shift()); dt = 0; }   // poi il fotogramma vero lo copre
  if (dt) controllaFluidita(dt);
  const r = regia(p);
  for (const k in SET) SET[k].visible = k === r.set;
  // l'apertura: le rovine in ombra, poi ci avviciniamo verso il Vesuvio
  const intro = fermo ? 1 : liscio(cl((tempo - .25) / 3.6));
  if (intro < 1 && r.set === "vulcano") {
    const k = intro * (1 - fa(p, 0, .1)) + fa(p, 0, .1);       // se scorri, si va avanti subito
    r.pos.lerpVectors(INTRO_POS, r.pos, k); r.guarda.lerpVectors(INTRO_GUARDA, r.guarda, liscio(k));
  }
  renderer.toneMappingExposure = 1.3 * (fermo ? 1 : .2 + .8 * liscio(cl(tempo / 1.6)));
  camera.position.copy(r.pos); camera.lookAt(r.guarda);
  if (!fermo) { camera.position.x += Math.sin(tempo * .5) * .15 * (r.set === "vulcano" ? 4 : 1); camera.position.y += Math.sin(tempo * .37) * .1; }
  // nei cambi di scena: un colpo di zoom e un filo di rollio, veloce
  if (!fermo) {
    let k = 0, segno = 1;
    [.345, .555, .79].forEach((c, i) => { const v = Math.exp(-Math.pow((p - c) / .018, 2)); if (v > k) { k = v; segno = i % 2 ? -1 : 1; } });
    const base = W < H ? 68 : 50;
    camera.fov = base + k * 22; camera.updateProjectionMatrix();
    camera.rotateZ(segno * k * .1);
  }

  if (r.set === "vulcano") {
    const acc = fa(p, 0, .22);
    SET.vulcano.userData.pennacchio(tempo, .6 + acc * .5 + fa(p, .2, .34) * .3);
    scena.fog.color.set("#3a3040"); scena.fog.density = .0011 + fa(p, .27, .345) * .02;
    braci.aggiorna(v3(0, 150, -400), 140, tempo);
    braci.pts.material.size = 1.4;
    // rovine in ombra all'apertura, poi la luna le scopre mentre si sale verso il vulcano
    const sc = fa(p, .04, .17), L = SET.vulcano.userData.luci;
    L.luna.intensity = .4 + sc * 1.1; L.cielo2.intensity = .6 + sc * .6;
  } else if (r.set === "cuore") {
    uCuore.tempo.value = tempo; uCuore.forza.value = .7 + fa(p, .345, .45) * .3;
    SET.cuore.userData.sfera.rotation.y = tempo * .05 + p * 3;
    SET.cuore.userData.luce.intensity = 50 + Math.sin(tempo * 2.2) * 12;
    scena.fog.color.set("#120b08"); scena.fog.density = .004 + (1 - fa(p, .345, .41)) * .03;
    braci.aggiorna(v3(2000, 0, 0), 22, tempo); braci.pts.material.size = .35;
  } else if (r.set === "pizza") {
    SET.pizza.userData.pizza.rotation.y = (fermo ? 0 : tempo * .03) + p * 2;
    scena.fog.color.set("#151212"); scena.fog.density = .002;
    braci.aggiorna(v3(4000, 0, 0), 9, tempo); braci.pts.material.size = .12;
  } else {
    SET.forno.userData.fuocoPunti(fermo ? 1.3 : tempo);
    SET.forno.userData.fuoco.intensity = 42 + Math.sin(tempo * 9) * 7 + Math.sin(tempo * 23) * 4;
    scena.fog.color.set("#1e1712"); scena.fog.density = .006;
    braci.aggiorna(v3(6000 + 1.5, 1.5, -3.5), 3.2, tempo); braci.pts.material.size = .1;
  }
  composer.render();
}

dimensiona();
window.Scena3D = { pronta: true, disegna, dimensiona, info: () => renderer.info.render };
document.documentElement.classList.add("tre-d");
