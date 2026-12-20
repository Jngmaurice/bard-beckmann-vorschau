/* Bard & Beckmann – Signature-Moment: Stahlbühne mit Treppe und Geländer als 3D-Modell.
   Eigener kleiner WebGL-Renderer (keine Bibliothek, ~10 KB): Quader für Profile, Bleche und Rohre,
   Zustände für die Scroll-Story (Hero, Aufmaß, Konstruktion, Fertigung, Montage).
   Lädt erst per import(), wenn die Bühne ins Bild kommt. Ohne WebGL bleibt das SVG-Poster stehen. */

/* ---------- kleine Mathe ---------- */
const V = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
};
function mmul(a, b) { // 4x4, spaltenweise
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  }
  return o;
}
function perspektive(fov, asp, n, f) {
  const t = 1 / Math.tan(fov / 2), o = new Float32Array(16);
  o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o;
}
function blick(auge, ziel, oben) {
  const z = V.norm(V.sub(auge, ziel)), x = V.norm(V.cross(oben, z)), y = V.cross(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, auge), -V.dot(y, auge), -V.dot(z, auge), 1]);
}

/* ---------- Modell: Stahlbühne 6,0 × 3,6 m, Oberkante 3,00 m, Treppe, Geländer ---------- */
const GRUPPE = { platte: 0, stuetze: 1, haupttraeger: 2, nebentraeger: 3, verband: 4, belag: 5, treppe: 6, gelaender: 7 };
function baueModell() {
  const teile = [];
  // Quader zwischen a und b mit Querschnitt (b = Breite quer, h = Höhe), Ausrichtung über "oben"
  const stab = (a, b, breite, hoehe, gruppe, art = "stahl", oben = [0, 1, 0], versatz = [0, 0, 0]) => {
    const d = V.sub(b, a), L = V.len(d), x = V.mul(d, 1 / L);
    let up = Math.abs(V.dot(x, oben)) > 0.99 ? [1, 0, 0] : oben;
    const z = V.norm(V.cross(x, up)), y = V.cross(z, x);
    const m = V.add(V.add(V.mul(V.add(a, b), 0.5), V.mul(y, versatz[1])), V.mul(z, versatz[2]));
    teile.push({ gruppe, art, mitte: m, m: new Float32Array([x[0] * L, x[1] * L, x[2] * L, 0, y[0] * hoehe, y[1] * hoehe, y[2] * hoehe, 0, z[0] * breite, z[1] * breite, z[2] * breite, 0, m[0], m[1], m[2], 1]) });
  };
  // Doppel-T-Profil (h = Profilhöhe, b = Flanschbreite)
  const profil = (a, b, h, w, gruppe, oben = [0, 1, 0]) => {
    const tf = 0.022, tw = 0.012;
    stab(a, b, w, tf, gruppe, "stahl", oben, [0, h / 2 - tf / 2, 0]);
    stab(a, b, w, tf, gruppe, "stahl", oben, [0, -h / 2 + tf / 2, 0]);
    stab(a, b, tw, h - 2 * tf, gruppe, "stahl", oben, [0, 0, 0]);
  };
  const X = [0, 1.5, 3, 4.5, 6], Z = [0, 3.6], OK = 3.0, HT = 0.23;
  // Fußplatten + Stützen HEB 200
  for (const x of [0, 3, 6]) for (const z of Z) {
    stab([x - 0.2, 0.015, z], [x + 0.2, 0.015, z], 0.4, 0.03, GRUPPE.platte, "stahl");
    profil([x, 0.03, z], [x, OK - HT, z], 0.2, 0.2, GRUPPE.stuetze, [0, 0, 1]);
  }
  // Hauptträger HEA 240 längs, Nebenträger HEA 200 quer
  for (const z of Z) profil([-0.12, OK - HT / 2, z], [6.12, OK - HT / 2, z], HT, 0.24, GRUPPE.haupttraeger);
  for (const x of X) profil([x, OK - HT - 0.1, 0.12], [x, OK - HT - 0.1, 3.48], 0.19, 0.2, GRUPPE.nebentraeger);
  // Verband (Flachstahl) in der Rückwand
  for (const [x0, x1] of [[0, 3], [3, 6]]) {
    stab([x0 + 0.1, 0.25, 3.6], [x1 - 0.1, OK - HT - 0.15, 3.6], 0.012, 0.08, GRUPPE.verband, "stahl", [0, 0, 1]);
    stab([x1 - 0.1, 0.25, 3.6], [x0 + 0.1, OK - HT - 0.15, 3.6], 0.012, 0.08, GRUPPE.verband, "stahl", [0, 0, 1]);
  }
  // Belag: Gitterroste
  for (let i = 0; i < 4; i++) stab([i * 1.5 + 0.01, OK + 0.02, 1.8], [i * 1.5 + 1.49, OK + 0.02, 1.8], 3.5, 0.04, GRUPPE.belag, "rost");
  // Treppe: zwei Wangen, 16 Stufen, Lauf entlang x
  const stufen = 16, steig = OK / stufen, auftritt = 0.2625, x0 = 6.12, z0 = 0.15, z1 = 1.25;
  for (const z of [z0, z1]) stab([x0, OK - 0.05, z], [x0 + stufen * auftritt, -0.05, z], 0.015, 0.26, GRUPPE.treppe, "stahl", [0, 1, 0]);
  for (let i = 0; i < stufen; i++) {
    const x = x0 + (i + 0.5) * auftritt, y = OK - (i + 1) * steig + 0.02;
    stab([x, y, z0 + 0.01], [x, y, z1 - 0.01], 0.28, 0.035, GRUPPE.treppe, "rost", [0, 1, 0]);
  }
  // Geländer Bühne: Pfosten, Handlauf, Knieleiste (vorne, links, hinten; rechts bis zur Treppe)
  const HL = OK + 1.1, KL = OK + 0.55;
  const kante = (a, b, n) => {
    for (let i = 0; i <= n; i++) { const p = V.add(a, V.mul(V.sub(b, a), i / n)); stab([p[0], OK + 0.04, p[2]], [p[0], HL, p[2]], 0.045, 0.045, GRUPPE.gelaender, "rohr", [0, 0, 1]); }
    stab([a[0], HL, a[2]], [b[0], HL, b[2]], 0.05, 0.05, GRUPPE.gelaender, "rohr");
    stab([a[0], KL, a[2]], [b[0], KL, b[2]], 0.035, 0.035, GRUPPE.gelaender, "rohr");
  };
  kante([0.05, 0, 0.05], [6.0, 0, 0.05], 4);
  kante([0.05, 0, 3.55], [6.0, 0, 3.55], 4);
  kante([0.05, 0, 0.1], [0.05, 0, 3.5], 2);
  kante([6.0, 0, 1.4], [6.0, 0, 3.5], 1);
  // Treppengeländer außen (beide Seiten)
  for (const z of [z0 - 0.03, z1 + 0.03]) {
    for (let i = 0; i <= 4; i++) {
      const x = x0 + 0.15 + i * (stufen * auftritt - 0.3) / 4, yb = OK - ((x - x0) / auftritt) * steig;
      stab([x, yb, z], [x, yb + 1.0, z], 0.045, 0.045, GRUPPE.gelaender, "rohr", [0, 0, 1]);
    }
    stab([x0, OK + 1.0, z], [x0 + stufen * auftritt, 1.0 - 0.02, z], 0.05, 0.05, GRUPPE.gelaender, "rohr");
  }
  // Reihenfolge der Montage
  teile.forEach((t, i) => { t.ord = t.gruppe + (i % 7) * 0.04; });
  return teile;
}

/* Aufmaß-Linien: Achsen, Maßketten, Höhenkoten (Weltkoordinaten) */
function aufmassLinien() {
  const l = [], s = (a, b) => l.push(...a, ...b);
  for (const x of [0, 3, 6]) s([x, 0.002, -1.4], [x, 0.002, 4.6]);
  for (const z of [0, 3.6]) s([-1.2, 0.002, z], [10.8, 0.002, z]);
  // Maßkette vorne (x) bei z = -0.9
  s([0, 0.002, -0.9], [6, 0.002, -0.9]); s([6, 0.002, -0.9], [10.32, 0.002, -0.9]);
  for (const x of [0, 3, 6, 10.32]) s([x - 0.12, 0.002, -0.78], [x + 0.12, 0.002, -1.02]);
  // Maßkette seitlich (z) bei x = -0.8
  s([-0.8, 0.002, 0], [-0.8, 0.002, 3.6]);
  for (const z of [0, 3.6]) s([-0.68, 0.002, z - 0.12], [-0.92, 0.002, z + 0.12]);
  // Höhe an der vorderen linken Stütze
  s([-0.5, 0, -0.9], [-0.5, 3.0, -0.9]); s([-0.65, 3.0, -0.9], [-0.35, 3.0, -0.9]); s([-0.65, 0, -0.9], [-0.35, 0, -0.9]);
  // Stützenpunkte als Kreuze
  for (const x of [0, 3, 6]) for (const z of [0, 3.6]) { s([x - 0.25, 0.003, z], [x + 0.25, 0.003, z]); s([x, 0.003, z - 0.25], [x, 0.003, z + 0.25]); }
  return new Float32Array(l);
}
export const MASSE = [
  { p: [3, 0, -1.25], t: "6.000" }, { p: [8.16, 0, -1.25], t: "4.200" },
  { p: [-1.3, 0, 2.2], t: "3.600" }, { p: [-0.95, 3.0, -0.9], t: "+3,00" }, { p: [-0.95, 0.2, -0.9], t: "±0,00" },
];
function bodenRaster() {
  const l = [];
  for (let x = -3; x <= 14; x += 1) l.push(x, 0, -4, x, 0, 8);
  for (let z = -4; z <= 8; z += 1) l.push(-3, 0, z, 14, 0, z);
  return new Float32Array(l);
}

/* Würfel −0,5…0,5 mit Normalen; Kanten als Linien */
function wuerfel() {
  const f = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], v = [];
  for (const n of f) {
    const u = Math.abs(n[1]) > 0 ? [1, 0, 0] : [0, 1, 0], w = V.cross(n, u);
    const p = (a, b) => [n[0] * 0.5 + u[0] * a + w[0] * b, n[1] * 0.5 + u[1] * a + w[1] * b, n[2] * 0.5 + u[2] * a + w[2] * b];
    for (const [a, b] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, -.5], [.5, .5], [-.5, .5]]) v.push(...p(a, b), ...n);
  }
  const e = [], c = [[-.5, -.5, -.5], [.5, -.5, -.5], [.5, .5, -.5], [-.5, .5, -.5], [-.5, -.5, .5], [.5, -.5, .5], [.5, .5, .5], [-.5, .5, .5]];
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) e.push(...c[a], ...c[b]);
  return { flaechen: new Float32Array(v), kanten: new Float32Array(e) };
}

const VS = `attribute vec3 p;attribute vec3 n;uniform mat4 pv;uniform mat4 m;uniform vec3 off;varying vec3 vn;varying vec3 vw;
void main(){vec4 w=m*vec4(p,1.);w.xyz+=off;vw=w.xyz;vn=normalize(mat3(m)*n);gl_Position=pv*w;}`;
const FS = `precision mediump float;varying vec3 vn;varying vec3 vw;uniform vec3 farbe;uniform float alpha;uniform vec3 auge;uniform vec3 nebel;uniform float licht;
void main(){vec3 n=normalize(vn);if(!gl_FrontFacing)n=-n;vec3 L=normalize(vec3(.45,.8,.35));float d=max(dot(n,L),0.);
float h=.5+.5*n.y;vec3 v=normalize(auge-vw);float s=pow(max(dot(reflect(-L,n),v),0.),24.)*.35;
vec3 c=farbe*(mix(.42,.6,h)+d*.62)*licht+s;float f=smoothstep(14.,34.,length(auge-vw));gl_FragColor=vec4(mix(c,nebel,f*.55),alpha);}`;
const VSL = `attribute vec3 p;uniform mat4 pv;uniform mat4 m;uniform vec3 off;void main(){vec4 w=m*vec4(p,1.);w.xyz+=off;gl_Position=pv*w;}`;
const FSL = `precision mediump float;uniform vec3 farbe;uniform float alpha;void main(){gl_FragColor=vec4(farbe,alpha);}`;

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const FARBEN = { stahl: hex("#A9B4BF"), rost: hex("#8D98A4"), rohr: hex("#C9D1D8"), grund: hex("#E2A33F"), linie: hex("#9DB9DE"), mass: hex("#E8ECEF"), boden: hex("#2A3D57"), nebel: hex("#0F1D30") };

/* Zustände der Story */
export const ZUSTAENDE = [
  { solid: 1, wire: 0.1, mass: 0, explode: 0, grund: 0, az: 38, el: 20, dist: 12.8 },  // Hero
  { solid: 0, wire: 0, mass: 1, explode: 0, grund: 0, az: 18, el: 58, dist: 16.5 },     // Aufmaß
  { solid: 0.08, wire: 1, mass: 0.35, explode: 0, grund: 0, az: 24, el: 26, dist: 15 }, // Konstruktion
  { solid: 1, wire: 0.12, mass: 0, explode: 1, grund: 1, az: 58, el: 16, dist: 17.5 },  // Fertigung
  { solid: 1, wire: 0.08, mass: 0, explode: 0, grund: 0, az: -32, el: 7, dist: 13.5 },  // Montage
];

export function starte(canvas, { ruhig = false, beschriftung = null, onFehler = () => {} } = {}) {
  const gl = canvas.getContext("webgl", { antialias: true, alpha: false, powerPreference: "default", preserveDrawingBuffer: false });
  if (!gl) { onFehler(); return null; }
  const prog = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(p, sh); }
    gl.linkProgram(p); return p;
  };
  const P = prog(VS, FS), PL = prog(VSL, FSL);
  const loc = (p, n) => gl.getUniformLocation(p, n);
  const U = { pv: loc(P, "pv"), m: loc(P, "m"), off: loc(P, "off"), farbe: loc(P, "farbe"), alpha: loc(P, "alpha"), auge: loc(P, "auge"), nebel: loc(P, "nebel"), licht: loc(P, "licht") };
  const UL = { pv: loc(PL, "pv"), m: loc(PL, "m"), off: loc(PL, "off"), farbe: loc(PL, "farbe"), alpha: loc(PL, "alpha") };
  const puffer = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  const w = wuerfel(), bF = puffer(w.flaechen), bK = puffer(w.kanten), bM = puffer(aufmassLinien()), bB = puffer(bodenRaster());
  const nM = aufmassLinien().length / 3, nB = bodenRaster().length / 3;
  const teile = baueModell();
  const EINS = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const zentrum = [5.1, 1.5, 1.8];

  // Explosionsvektoren für "Fertigung": Gruppen nach oben/außen, wie in der Halle ausgelegt
  teile.forEach(t => {
    const g = t.gruppe, r = V.sub(t.mitte, zentrum);
    const hoch = [0, 0, 0, 1.2, 0.6, 2.4, 0, 3.4][g];
    const aus = g === GRUPPE.treppe ? [2.2, 0, -0.6] : V.mul([r[0], 0, r[2]], g === GRUPPE.stuetze || g === GRUPPE.platte ? 0.35 : 0.18);
    t.ex = V.add(aus, [0, hoch, 0]);
  });

  const zustand = { ...ZUSTAENDE[0] }; let ziel = ZUSTAENDE[0], index = 0;
  let aufbau = ruhig ? 1 : 0; // 0…1 Montage-Intro
  let drehung = 0, drehAn = !ruhig, nutzerAz = 0, laeuft = false, sichtbar = true, letzte = 0, verloren = false;
  const maxOrd = Math.max(...teile.map(t => t.ord));

  const groesse = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5), r = canvas.getBoundingClientRect();
    const W = Math.max(1, Math.round(r.width * dpr)), H = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
  };

  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => 1 - Math.pow(1 - t, 3);
  let pv, auge;

  function kamera() {
    const asp = canvas.width / canvas.height;
    const az = (zustand.az + drehung + nutzerAz) * Math.PI / 180, el = zustand.el * Math.PI / 180;
    const dist = zustand.dist * (asp < 1 ? 1.25 + (1 - asp) * 0.6 : 1);
    auge = [zentrum[0] + Math.sin(az) * Math.cos(el) * dist, zentrum[1] + Math.sin(el) * dist, zentrum[2] - Math.cos(az) * Math.cos(el) * dist];
    pv = mmul(perspektive(asp < 1 ? 0.95 : 0.7, asp, 0.5, 80), blick(auge, zentrum, [0, 1, 0]));
  }

  function projiziere(p) {
    const x = pv[0] * p[0] + pv[4] * p[1] + pv[8] * p[2] + pv[12], y = pv[1] * p[0] + pv[5] * p[1] + pv[9] * p[2] + pv[13], w = pv[3] * p[0] + pv[7] * p[1] + pv[11] * p[2] + pv[15];
    return [(x / w * 0.5 + 0.5), (0.5 - y / w * 0.5)];
  }

  function zeichne() {
    groesse(); kamera();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(...FARBEN.nebel, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    // Bodenraster
    gl.useProgram(PL); gl.uniformMatrix4fv(UL.pv, false, pv); gl.uniformMatrix4fv(UL.m, false, EINS); gl.uniform3f(UL.off, 0, 0, 0);
    const aL = gl.getAttribLocation(PL, "p");
    gl.bindBuffer(gl.ARRAY_BUFFER, bB); gl.enableVertexAttribArray(aL); gl.vertexAttribPointer(aL, 3, gl.FLOAT, false, 0, 0);
    gl.uniform3fv(UL.farbe, FARBEN.boden); gl.uniform1f(UL.alpha, 0.9); gl.drawArrays(gl.LINES, 0, nB);
    if (zustand.mass > 0.01) {
      gl.bindBuffer(gl.ARRAY_BUFFER, bM); gl.vertexAttribPointer(aL, 3, gl.FLOAT, false, 0, 0);
      gl.uniform3fv(UL.farbe, FARBEN.mass); gl.uniform1f(UL.alpha, zustand.mass); gl.drawArrays(gl.LINES, 0, nM);
    }

    const sichtbarAb = aufbau * (maxOrd + 1.2);
    const versatz = t => {
      const k = Math.min(1, Math.max(0, (sichtbarAb - t.ord) / 1.0));
      const fall = (1 - ease(k)) * 3.2;
      return [t.ex[0] * zustand.explode, t.ex[1] * zustand.explode + fall, t.ex[2] * zustand.explode, k];
    };

    // Flächen
    if (zustand.solid > 0.01) {
      gl.useProgram(P); gl.uniformMatrix4fv(U.pv, false, pv); gl.uniform3fv(U.auge, auge); gl.uniform3fv(U.nebel, FARBEN.nebel); gl.uniform1f(U.licht, 1);
      const aP = gl.getAttribLocation(P, "p"), aN = gl.getAttribLocation(P, "n");
      gl.bindBuffer(gl.ARRAY_BUFFER, bF);
      gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(aN); gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 24, 12);
      gl.depthMask(zustand.solid > 0.6);
      for (const t of teile) {
        const [ox, oy, oz, k] = versatz(t); if (k <= 0) continue;
        const basis = FARBEN[t.art], c = t.art === "rohr" ? basis : basis.map((v, i) => lerp(v, FARBEN.grund[i], zustand.grund));
        gl.uniformMatrix4fv(U.m, false, t.m); gl.uniform3f(U.off, ox, oy, oz); gl.uniform3fv(U.farbe, c);
        gl.uniform1f(U.alpha, zustand.solid * Math.min(1, k * 1.6)); gl.drawArrays(gl.TRIANGLES, 0, 36);
      }
      gl.depthMask(true);
      gl.disableVertexAttribArray(aN);
    }
    // Kanten (Drahtmodell)
    if (zustand.wire > 0.01) {
      gl.useProgram(PL); gl.uniformMatrix4fv(UL.pv, false, pv);
      gl.bindBuffer(gl.ARRAY_BUFFER, bK); gl.enableVertexAttribArray(aL); gl.vertexAttribPointer(aL, 3, gl.FLOAT, false, 0, 0);
      gl.uniform3fv(UL.farbe, zustand.solid > 0.5 ? FARBEN.nebel : FARBEN.linie);
      for (const t of teile) {
        const [ox, oy, oz, k] = versatz(t); if (k <= 0) continue;
        gl.uniformMatrix4fv(UL.m, false, t.m); gl.uniform3f(UL.off, ox, oy, oz); gl.uniform1f(UL.alpha, zustand.wire * k);
        gl.drawArrays(gl.LINES, 0, 24);
      }
    }
    // Maßzahlen als HTML über der Bühne
    if (beschriftung) {
      beschriftung.style.opacity = String(Math.max(0, zustand.mass * 1.2 - 0.2));
      beschriftung.querySelectorAll("[data-mass]").forEach((el, i) => {
        const [x, y] = projiziere(MASSE[i].p); el.style.transform = `translate(${(x * 100).toFixed(2)}cqw, ${(y * 100).toFixed(2)}cqh) translate(-50%, -50%)`;
      });
    }
  }

  function schritt(zeit) {
    if (!laeuft) return;
    const dt = Math.min(0.05, (zeit - (letzte || zeit)) / 1000); letzte = zeit;
    let bewegt = false;
    if (aufbau < 1) { aufbau = Math.min(1, aufbau + dt / 3.6); bewegt = true; }
    const k = 1 - Math.pow(0.0035, dt); // sanftes Ausrollen (~1,2 s)
    for (const key of Object.keys(ziel)) {
      const d = ziel[key] - zustand[key];
      if (Math.abs(d) > 0.0005) { zustand[key] += d * k; bewegt = true; } else zustand[key] = ziel[key];
    }
    if (drehAn && index === 0 && aufbau >= 1) { drehung += dt * 9; bewegt = true; if (drehung >= 360) { drehung -= 360; drehAn = false; aenderung(); } }
    zeichne();
    if (bewegt) requestAnimationFrame(schritt); else { laeuft = false; letzte = 0; }
  }
  const anstossen = () => { if (verloren || !sichtbar || document.hidden) return; if (ruhig) { zeichne(); return; } if (!laeuft) { laeuft = true; requestAnimationFrame(schritt); } };

  let aenderung = () => {};
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); verloren = true; laeuft = false; onFehler(); });
  new ResizeObserver(() => { if (ruhig || !laeuft) { zeichne(); } }).observe(canvas);
  new IntersectionObserver(([e]) => { sichtbar = e.isIntersecting; if (sichtbar) anstossen(); else laeuft = false; }).observe(canvas);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) anstossen(); else laeuft = false; });

  // Drehen mit der Maus (nur Maus, damit Wischen auf dem Handy scrollt)
  let ziehen = null;
  canvas.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; ziehen = e.clientX; canvas.setPointerCapture(e.pointerId); drehAn = false; aenderung(); });
  canvas.addEventListener("pointermove", e => { if (ziehen === null) return; nutzerAz += (e.clientX - ziehen) * 0.3; ziehen = e.clientX; if (ruhig) zeichne(); else anstossen(); });
  canvas.addEventListener("pointerup", () => { ziehen = null; });

  if (ruhig) Object.assign(zustand, ziel);
  zeichne(); anstossen();

  return {
    setze(i) {
      i = Math.max(0, Math.min(ZUSTAENDE.length - 1, i)); if (i === index) return;
      index = i; ziel = ZUSTAENDE[i];
      if (ruhig) { Object.assign(zustand, ziel); zeichne(); } else anstossen();
    },
    get dreht() { return drehAn; },
    drehen(an) { drehAn = an && !ruhig; aenderung(); anstossen(); },
    beiAenderung(fn) { aenderung = fn; },
    info() { return { teile: teile.length, drawCalls: teile.length * 2 + 2, dreiecke: teile.length * 12 }; },
    projiziere: p => { kamera(); return projiziere(p); },
  };
}

/* Poster-SVG (Linienzeichnung) aus demselben Modell – einmalig erzeugt und als Datei eingebaut */
export function posterSvg(breite = 1200, hoehe = 900) {
  const teile = baueModell();
  const asp = breite / hoehe, z = ZUSTAENDE[0], zentrum = [5.1, 1.5, 1.8];
  const az = z.az * Math.PI / 180, el = z.el * Math.PI / 180;
  const auge = [zentrum[0] + Math.sin(az) * Math.cos(el) * z.dist, zentrum[1] + Math.sin(el) * z.dist, zentrum[2] - Math.cos(az) * Math.cos(el) * z.dist];
  const pv = mmul(perspektive(0.7, asp, 0.5, 80), blick(auge, zentrum, [0, 1, 0]));
  const pr = p => { const x = pv[0] * p[0] + pv[4] * p[1] + pv[8] * p[2] + pv[12], y = pv[1] * p[0] + pv[5] * p[1] + pv[9] * p[2] + pv[13], w = pv[3] * p[0] + pv[7] * p[1] + pv[11] * p[2] + pv[15]; return [((x / w) * 0.5 + 0.5) * breite, (0.5 - (y / w) * 0.5) * hoehe]; };
  const c = [[-.5, -.5, -.5], [.5, -.5, -.5], [.5, .5, -.5], [-.5, .5, -.5], [-.5, -.5, .5], [.5, -.5, .5], [.5, .5, .5], [-.5, .5, .5]];
  const kanten = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  let d = "";
  for (const t of teile) {
    const m = t.m, w = c.map(([x, y, zz]) => pr([m[0] * x + m[4] * y + m[8] * zz + m[12], m[1] * x + m[5] * y + m[9] * zz + m[13], m[2] * x + m[6] * y + m[10] * zz + m[14]]));
    for (const [a, b] of kanten) d += `M${w[a][0].toFixed(1)} ${w[a][1].toFixed(1)}L${w[b][0].toFixed(1)} ${w[b][1].toFixed(1)}`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${breite} ${hoehe}"><rect width="100%" height="100%" fill="#0F1D30"/><path d="${d}" fill="none" stroke="#9DB9DE" stroke-width="1" stroke-opacity=".75"/></svg>`;
}
