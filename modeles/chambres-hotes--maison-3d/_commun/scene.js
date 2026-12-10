// La maison du soir : la scène 3D temps réel (module ES, three.js en copie locale, aucune requête externe).
// Une maison de campagne française en pierre, construite en code dans son paysage. La page (soir.js) tient le récit :
// elle écrit dans window.SOIR la pose voulue (liste de noms de poses et position continue mf), l'heure voulue (h, de 0 :
// fin d'après-midi, à 1 : le lendemain matin), les chambres allumées. Ici, la caméra et l'heure rejoignent ces cibles en douceur.
// Tout est procédural : pierre appareillée, tuiles ou ardoises, volets à barres et écharpe, feuillages en cartes dessinées
// au canevas, herbe en brins, ciel (soleil, nuages, étoiles, lune à sa vraie phase), brume. Le rendu s'arrête quand l'onglet
// est caché ou que la scène n'est pas visible.
import * as THREE from './js/three.module.min.js';
import { creerJardin } from './jardin.js';

const S = window.SOIR;
const M = window.MAISON || {};
const html = document.documentElement;
const TOIT = html.dataset.toit || 'plate';
const PIERRE = html.dataset.pierre || 'calcaire';
// la silhouette : maison de maître (deux étages, cinq travées), longère (un niveau, lucarnes), mas (porte décentrée, annexe basse)
const FORME = ['maitre', 'longere', 'mas'].includes(html.dataset.forme) ? html.dataset.forme : 'maitre';
const FORMES = { maitre: { W: 13.2, D: 8, HM: 6.2, porte: 0 }, longere: { W: 18, D: 6.8, HM: 3.3, porte: -1.2 }, mas: { W: 11.6, D: 9, HM: 5.6, porte: 1.8 } };
const FO = FORMES[FORME];
const AILE = html.dataset.aile !== 'non' && FORME === 'maitre';
const VOLETS = /^#[0-9a-f]{6}$/i.test(html.dataset.volets || '') ? html.dataset.volets : '';
const SAISON = html.dataset.saison || 'ete';
const PROFIL = html.dataset.jardin || 'centre';
const PALETTE = html.dataset.palette || 'ambre';
const MOBILE = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 560;
const CALME = html.classList.contains('calme');

/* ------------------------------------------------------------------ outils */
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lisse = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mel = (a, b, t) => a + (b - a) * t;
function alea(g) { let s = (g >>> 0) % 2147483647 || 1; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
function h2(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function bruit2(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = h2(ix, iy), b = h2(ix + 1, iy), c = h2(ix, iy + 1), d = h2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
function fbm2(x, y, o = 4) { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * bruit2(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.2; a *= 0.5; } return s; }
const R = alea(1000 + (M.graine || 7));

const GLSL_BRUIT = /* glsl */`
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float h11(float x) { return fract(sin(x * 91.3458) * 47453.5453); }
float bruit(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y); }
float fbm(vec2 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * bruit(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; } return s; }
`;

/* ------------------------------------------------------------------ le terrain (fonction partagée JS) */
// Le chemin : de la porte jusqu'au loin, en courbe douce (une allée dans le jardin, puis un chemin de terre).
const CHEMIN = [[FO.porte, FO.D / 2 + 0.9], [FO.porte * 0.35 + 0.6, 10], [1.5, 14], [5, 24], [10, 34], [15, 46], [19, 60], [21, 80], [19, 110], [12, 150], [4, 200], [-6, 260]];
function distChemin(x, z) {
  let d = 1e9;
  for (let i = 0; i < CHEMIN.length - 1; i++) {
    const [ax, az] = CHEMIN[i], [bx, bz] = CHEMIN[i + 1];
    const vx = bx - ax, vz = bz - az, wx = x - ax, wz = z - az;
    const t = borne((wx * vx + wz * vz) / (vx * vx + vz * vz));
    const dx = wx - vx * t, dz = wz - vz * t;
    d = Math.min(d, Math.hypot(dx, dz));
  }
  return d;
}
function hauteur(x, z) {
  const d = Math.hypot(x, z - 6);
  const doux = lisse(28, 75, d);
  let y = (fbm2(x * 0.011 + 3.1, z * 0.011 - 1.7, 4) - 0.5) * 14 * doux;
  const loin = lisse(110, 340, d);
  y += loin * (18 + fbm2(x * 0.004 + 9, z * 0.004 + 4, 4) * 70);
  // le chemin creuse à peine son lit
  y -= 0.25 * (1 - lisse(1.2, 3.5, distChemin(x, z))) * lisse(10, 20, d);
  // derrière la maison, le terrain monte un peu (la maison est adossée)
  y += lisse(-20, -90, z) * 6 * (1 - loin);
  return y;
}

/* ------------------------------------------------------------------ l'heure */
// h : 0 fin d'après-midi, 0,25 coucher, 0,38 heure bleue, 0,62 nuit, 0,80 aube, 0,92 matin, 1 plein jour.
const CLES = [
  { h: 0, az: -28, el: 26, lum: ['#ffe3bd', 3.4], ciel: ['#b9d0ef', 1.15], sol: '#6d5c3c', haut: '#4a82c8', horizon: '#f0dcc4', brume: '#d5d2c8', dens: 0.0036, expo: 0.95, etoiles: 0, voile: 0.06, nuages: 0.42, nuageC: '#fff6ea', nuageO: '#9aa6bd' },
  { h: 0.25, az: -78, el: 3.5, lum: ['#ff9a52', 2.7], ciel: ['#8a9cc8', 0.8], sol: '#4a3524', haut: '#365a9c', horizon: '#ffb27a', brume: '#d9a786', dens: 0.0044, expo: 1.05, etoiles: 0, voile: 0.18, nuages: 0.38, nuageC: '#ffc690', nuageO: '#7c6d8e' },
  { h: 0.38, az: -92, el: -5, lum: ['#ff8f86', 0.32], ciel: ['#5f6fae', 0.62], sol: '#2a2236', haut: '#1b2a5e', horizon: '#e28d7c', brume: '#4b4f82', dens: 0.0052, expo: 1.35, etoiles: 0.3, voile: 0.24, nuages: 0.32, nuageC: '#f0a08e', nuageO: '#30315e' },
  { h: 0.62, az: 160, el: 36, lum: ['#9fb6ff', 0.5], ciel: ['#3a4682', 0.42], sol: '#0e1020', haut: '#050a22', horizon: '#1c2b5c', brume: '#141c3e', dens: 0.0058, expo: 1.75, etoiles: 1, voile: 0.3, nuages: 0.26, nuageC: '#5d6ca8', nuageO: '#0b1030' },
  { h: 0.8, az: 96, el: -3, lum: ['#ffb4a2', 0.35], ciel: ['#8c88ba', 0.62], sol: '#3a3040', haut: '#3c4e8e', horizon: '#f2b49c', brume: '#b6a6ba', dens: 0.0085, expo: 1.3, etoiles: 0.12, voile: 0.9, nuages: 0.3, nuageC: '#ffc4b0', nuageO: '#6c6890' },
  { h: 0.92, az: 102, el: 11, lum: ['#ffd8a8', 2.5], ciel: ['#b2c6e6', 1.0], sol: '#5f6a44', haut: '#5a8cd0', horizon: '#f5e2cc', brume: '#e6dfd6', dens: 0.0068, expo: 1.0, etoiles: 0, voile: 0.55, nuages: 0.36, nuageC: '#fff4e6', nuageO: '#a2aac0' },
  { h: 1, az: 122, el: 26, lum: ['#fff2dc', 3.3], ciel: ['#bcd4f2', 1.15], sol: '#66703f', haut: '#4a86d2', horizon: '#dde8ee', brume: '#d4dee6', dens: 0.0034, expo: 0.95, etoiles: 0, voile: 0.12, nuages: 0.4, nuageC: '#ffffff', nuageO: '#9eaac2' },
];
const KC = CLES.map((k) => ({
  h: k.h, az: k.az, el: k.el, lum: new THREE.Color(k.lum[0]).multiplyScalar(k.lum[1]), ciel: new THREE.Color(k.ciel[0]).multiplyScalar(k.ciel[1]),
  sol: new THREE.Color(k.sol), haut: new THREE.Color(k.haut), horizon: new THREE.Color(k.horizon), brume: new THREE.Color(k.brume),
  dens: k.dens, expo: k.expo, etoiles: k.etoiles, voile: k.voile, nuages: k.nuages, nuageC: new THREE.Color(k.nuageC), nuageO: new THREE.Color(k.nuageO),
}));
const H = { lum: new THREE.Color(), ciel: new THREE.Color(), sol: new THREE.Color(), haut: new THREE.Color(), horizon: new THREE.Color(), brume: new THREE.Color(),
  nuageC: new THREE.Color(), nuageO: new THREE.Color(), az: 0, el: 0, dens: 0, expo: 1, etoiles: 0, voile: 0, nuages: 0, nuit: 0, soleil: new THREE.Vector3() };
function dirDe(az, el, v) { const a = az * Math.PI / 180, e = el * Math.PI / 180; return v.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).normalize(); }
function heure(h) {
  h = borne(h);
  let i = 0; while (i < KC.length - 2 && h > KC[i + 1].h) i++;
  const a = KC[i], b = KC[i + 1], t = lisse(0, 1, (h - a.h) / (b.h - a.h));
  for (const n of ['lum', 'ciel', 'sol', 'haut', 'horizon', 'brume', 'nuageC', 'nuageO']) H[n].copy(a[n]).lerp(b[n], t);
  for (const n of ['az', 'el', 'dens', 'expo', 'etoiles', 'voile', 'nuages']) H[n] = mel(a[n], b[n], t);
  H.h = h;
  H.nuit = lisse(0.3, 0.42, h) * (1 - lisse(0.78, 0.88, h));
  dirDe(H.az, H.el, H.soleil);
  return H;
}

/* ------------------------------------------------------------------ rendu */
function webgl2() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (x) { return false; } }
if (!S || !webgl2()) {
  if (S && S.repli) S.repli('webgl');
} else {
  try { demarrer(); } catch (x) { console.warn('scène 3D', x); if (S.repli) S.repli('erreur'); }
}

function demarrer() {
  const hote = document.getElementById('scene');
  const renderer = new THREE.WebGLRenderer({ antialias: !MOBILE, powerPreference: 'high-performance', alpha: false });
  const DPR = Math.min(window.devicePixelRatio || 1, MOBILE ? 1.5 : 2);
  renderer.setPixelRatio(DPR);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  hote.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xd5d2c8, 0.004);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.3, 3000);
  camera.filmGauge = 35;

  const U = { uTemps: { value: 0 }, uVent: { value: 0.7 } };

  /* -------- injection dans les matières de three (ombres, brume et lumière gratuites) -------- */
  function injecter(mat, o) {
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U, o.uniforms || {});
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTemps;\nuniform float uVent;\nvarying vec3 vWPos;\nvarying vec3 vWNor;\n' + (o.vtete || ''))
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vdebut || ''))
        .replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 wp4 = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nwp4 = instanceMatrix * wp4;\n#endif\nwp4 = modelMatrix * wp4; vWPos = wp4.xyz;\nvec3 n0 = objectNormal;\n#ifdef USE_INSTANCING\nn0 = mat3(instanceMatrix) * n0;\n#endif\nvWNor = normalize(mat3(modelMatrix) * n0); }');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uTemps;\nvarying vec3 vWPos;\nvarying vec3 vWNor;\n' + GLSL_BRUIT + (o.ftete || ''))
        .replace('#include <map_fragment>', '#include <map_fragment>\n' + (o.couleur || ''))
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (o.rugo || ''))
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (o.emis || ''));
    };
    mat.customProgramCacheKey = () => o.cle;
    return mat;
  }

  /* -------- la lumière -------- */
  const soleil = new THREE.DirectionalLight(0xffffff, 3);
  soleil.castShadow = true;
  soleil.shadow.mapSize.set(MOBILE ? 1024 : 2048, MOBILE ? 1024 : 2048);
  const sc = soleil.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 160;
  soleil.shadow.bias = -0.0004; soleil.shadow.normalBias = 0.035;
  soleil.target.position.set(-2, 0, 3);
  scene.add(soleil, soleil.target);
  const hemi = new THREE.HemisphereLight(0xb9d0ef, 0x6d5c3c, 1.1);
  scene.add(hemi);
  const lanterne = new THREE.PointLight(0xffb060, 0, 11, 2); lanterne.position.set(1.05, 2.55, 4.45); scene.add(lanterne);
  const lampeTable = new THREE.PointLight(0xffb468, 0, 13, 2); lampeTable.position.set(-10.4, 2.6, 8.2); scene.add(lampeTable);

  /* ================================================================== le ciel */
  const uCiel = {
    uTemps: U.uTemps, uSoleil: { value: new THREE.Vector3() }, uLune: { value: dirDe(196, 27, new THREE.Vector3()) },
    uHaut: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() }, uBrume: { value: new THREE.Color() }, uLum: { value: new THREE.Color() },
    uNuages: { value: 0.4 }, uNuageC: { value: new THREE.Color() }, uNuageO: { value: new THREE.Color() }, uEtoiles: { value: 0 }, uNuit: { value: 0 },
    uPhase: { value: 0.5 },
  };
  const ciel = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), new THREE.ShaderMaterial({
    uniforms: uCiel, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: /* glsl */`varying vec3 vDir; void main() { vDir = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */`
      uniform float uTemps; uniform vec3 uSoleil; uniform vec3 uLune; uniform vec3 uHaut; uniform vec3 uHorizon; uniform vec3 uBrume; uniform vec3 uLum;
      uniform float uNuages; uniform vec3 uNuageC; uniform vec3 uNuageO; uniform float uEtoiles; uniform float uNuit; uniform float uPhase;
      varying vec3 vDir;
      ${GLSL_BRUIT}
      void main() {
        vec3 d = normalize(vDir); float el = d.y;
        vec3 c = mix(uHorizon, uHaut, pow(smoothstep(-0.02, 0.62, el), 0.55));
        float s = max(dot(d, uSoleil), 0.0);
        float jour = smoothstep(-0.12, 0.05, uSoleil.y);
        // la lueur du soleil, large et basse quand il se couche
        c += uLum * (pow(s, 6.0) * 0.16 + pow(s, 40.0) * 0.35) * jour;
        c += uLum * smoothstep(0.9993, 0.9997, s) * 14.0 * smoothstep(-0.02, 0.02, uSoleil.y);
        float bande = exp(-abs(el) * 9.0) * pow(max(dot(normalize(vec3(d.x, 0.0, d.z)), normalize(vec3(uSoleil.x, 0.0, uSoleil.z))), 0.0), 3.0);
        c += uLum * bande * 0.22 * (1.0 - smoothstep(0.1, 0.4, uSoleil.y));
        // nuages : une couche haute, étirée, éclairée côté soleil
        float na = 0.0;
        if (el > 0.0) {
          vec2 p = d.xz / (el + 0.12) * 0.55 + vec2(uTemps * 0.004, uTemps * 0.0015);
          vec2 q = p + vec2(fbm(p * 0.6 + 3.1), fbm(p * 0.6 + 7.7)) * 1.2;
          float den = fbm(q * vec2(0.9, 2.2));
          float seuil = 1.0 - uNuages;
          float couv = smoothstep(seuil - 0.04, seuil + 0.25, den);
          float den2 = fbm((q + normalize(uSoleil.xz + 1e-4) * 0.2) * vec2(0.9, 2.2));
          float clair = clamp(0.55 + (den - den2) * 3.0, 0.0, 1.0);
          vec3 nc = mix(uNuageO, uNuageC, clair) + uLum * pow(s, 4.0) * 0.25 * jour;
          na = couv * smoothstep(0.0, 0.18, el) * 0.92;
          c = mix(c, nc, na);
        }
        // étoiles et voie lactée
        if (uEtoiles > 0.01 && el > 0.0) {
          vec2 sp = vec2(atan(d.x, d.z), asin(clamp(el, -1.0, 1.0)));
          vec2 g = sp * 180.0; vec2 id = floor(g); vec2 f = fract(g) - 0.5;
          float r = h21(id); vec2 off = vec2(h21(id + 3.1), h21(id + 7.3)) - 0.5;
          float dd = length(f - off * 0.7);
          float tw = 0.6 + 0.4 * sin(uTemps * (1.0 + r * 2.5) + r * 40.0);
          float st = smoothstep(0.14, 0.0, dd) * step(0.88, r) * (r - 0.86) * 9.0 * tw;
          float lac = exp(-pow(dot(d, normalize(vec3(0.62, 0.48, -0.62))) * 3.2, 2.0)) * (0.5 + 0.8 * fbm(sp * 9.0));
          float vis = uEtoiles * (1.0 - na) * smoothstep(0.02, 0.22, el);
          c += (vec3(0.86, 0.9, 1.0) * st + vec3(0.42, 0.46, 0.62) * lac * 0.07) * vis;
        }
        // la lune, à sa vraie phase
        float l = dot(d, uLune);
        if (uNuit > 0.01) {
          float disque = smoothstep(0.99955, 0.99967, l);
          vec3 t1 = normalize(cross(uLune, vec3(0.0, 1.0, 0.0))); vec3 t2 = cross(t1, uLune);
          vec2 lp = vec2(dot(d, t1), dot(d, t2)) / 0.0255;
          float x = lp.x; float z2 = sqrt(max(0.0, 1.0 - dot(lp, lp)));
          float ph = uPhase * 6.2831853;
          float eclaire = smoothstep(-0.06, 0.06, x * sin(ph) - z2 * cos(ph));
          float mers = 0.78 + 0.22 * fbm(lp * 2.2 + 4.0);
          c = mix(c, c * 0.6, disque * (1.0 - na));
          c += vec3(1.0, 0.97, 0.88) * disque * eclaire * mers * 3.2 * uNuit * (1.0 - na * 0.8);
          c += vec3(0.55, 0.62, 0.85) * (pow(max(l, 0.0), 600.0) * 0.5 + pow(max(l, 0.0), 60.0) * 0.08) * uNuit * (0.3 + 0.7 * abs(cos(ph * 0.5)));
        }
        // vers l'horizon, le ciel se fond dans la brume du paysage
        c = mix(c, uBrume, (1.0 - smoothstep(-0.02, 0.16, el)) * 0.85);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  ciel.frustumCulled = false; ciel.renderOrder = -10;
  scene.add(ciel);

  /* ================================================================== le sol */
  const T = MOBILE ? 150 : 230;
  const gSol = new THREE.PlaneGeometry(1000, 1000, T, T);
  gSol.rotateX(-Math.PI / 2);
  {
    // resserre les sommets près de la maison (plus de détail là où l'on regarde)
    const p = gSol.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), z = p.getZ(i);
      const r = Math.hypot(x, z), k = r > 0 ? Math.pow(r / 707, 1.7) * 707 / r : 0;
      x *= k; z *= k; z += 6;
      p.setXYZ(i, x, hauteur(x, z), z);
    }
    gSol.computeVertexNormals();
  }
  const chPts = CHEMIN.map((c) => new THREE.Vector2(c[0], c[1]));
  const LUMS = 8;
  const uSol = { uSolGazon: { value: new THREE.Color(0x3a5520) }, uSolPre: { value: new THREE.Color(0x5d6328) }, uJardin: { value: new THREE.Vector4(0, 0, 0, 0) },
    uParterres: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) }, uRonds: { value: Array.from({ length: 3 }, () => new THREE.Vector3()) },
    uParvis: { value: new THREE.Vector4() }, uEmprises: { value: Array.from({ length: 3 }, () => new THREE.Vector4()) },
    uChemin: { value: chPts }, uLumPos: { value: Array.from({ length: LUMS }, () => new THREE.Vector3()) }, uLumI: { value: new Array(LUMS).fill(0) }, uNuitS: { value: 0 } };
  const matSol = injecter(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 }), {
    cle: 'sol', uniforms: uSol,
    ftete: /* glsl */`
      uniform vec3 uSolGazon; uniform vec3 uSolPre; uniform vec4 uJardin; uniform vec4 uParterres[4]; uniform vec3 uRonds[3]; uniform vec4 uParvis; uniform vec4 uEmprises[3];
      float boite(vec2 p, vec4 b) { vec2 q = abs(p - b.xy) - b.zw; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }
      uniform vec2 uChemin[${CHEMIN.length}]; uniform vec3 uLumPos[${LUMS}]; uniform float uLumI[${LUMS}]; uniform float uNuitS;
      float dChemin(vec2 p) { float d = 1e9; for (int i = 0; i < ${CHEMIN.length - 1}; i++) { vec2 a = uChemin[i], b = uChemin[i + 1];
        vec2 v = b - a, w = p - a; float t = clamp(dot(w, v) / dot(v, v), 0.0, 1.0); d = min(d, length(w - v * t)); } return d; }
      float champs(vec2 p, out float haie) {
        vec2 q = p * 0.012 + vec2(fbm(p * 0.004) * 1.4, fbm(p * 0.004 + 5.0) * 1.4);
        mat2 m = mat2(0.86, -0.5, 0.5, 0.86); q = m * q;
        vec2 id = floor(q); vec2 f = fract(q);
        float b = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
        haie = 1.0 - smoothstep(0.0, 0.035, b);
        return h21(id);
      }`,
    couleur: /* glsl */`{
      vec2 p = vWPos.xz;
      float dm = length(p - vec2(0.0, 4.0));
      float n = fbm(p * 0.35), n2 = fbm(p * 0.05 + 3.0), n3 = bruit(p * 3.1);
      vec3 herbe = mix(vec3(0.20, 0.28, 0.09), vec3(0.34, 0.37, 0.13), n2);
      herbe = mix(herbe, vec3(0.42, 0.40, 0.19), smoothstep(0.55, 0.8, n) * 0.6);
      // près de la maison, le pré prend la couleur de la saison
      herbe = mix(herbe, uSolPre * (0.8 + 0.4 * n2), (1.0 - smoothstep(25.0, 55.0, dm)) * 0.75);
      herbe *= 0.86 + 0.28 * n3;
      // de près, le sol du pré est fait de brins : une trame fine et sombre entre les touffes
      herbe *= mix(0.72 + 0.4 * bruit(p * vec2(31.0, 37.0)) * bruit(p * vec2(9.0, 7.0) + 3.0), 1.0, smoothstep(6.0, 30.0, length(vWPos - cameraPosition)));
      // au loin, les champs et les haies du bocage
      float haie; float idc = champs(p, haie);
      vec3 champ = idc < 0.3 ? vec3(0.42, 0.40, 0.17) : idc < 0.55 ? vec3(0.23, 0.31, 0.10) : idc < 0.72 ? vec3(0.36, 0.27, 0.15) : idc < 0.86 ? vec3(0.5, 0.45, 0.22) : vec3(0.19, 0.25, 0.09);
      champ *= 0.9 + 0.2 * fbm(p * 0.08);
      champ = mix(champ, vec3(0.08, 0.12, 0.05), haie * 0.85);
      vec3 c = mix(herbe, champ, smoothstep(38.0, 75.0, dm));
      // la pelouse du jardin, tondue en bandes
      float pel = 1.0 - smoothstep(-0.6, 0.6, boite(p, uJardin) + (n - 0.5) * 1.6);
      vec3 gazon = uSolGazon * (0.86 + 0.22 * n3) * (0.92 + 0.16 * n2);
      gazon *= 0.94 + 0.08 * step(0.5, fract((p.x + p.y * 0.12) * 0.42));
      c = mix(c, gazon, pel);
      // la terre des massifs
      float terre = 0.0;
      for (int i = 0; i < 4; i++) { vec4 b = uParterres[i]; if (b.z > 0.0) terre = max(terre, 1.0 - smoothstep(-0.05, 0.25, boite(p, b) + (n3 - 0.5) * 0.2)); }
      for (int i = 0; i < 3; i++) { vec3 r = uRonds[i]; if (r.z > 0.0) terre = max(terre, 1.0 - smoothstep(-0.05, 0.25, length(p - r.xy) - r.z + (n3 - 0.5) * 0.2)); }
      vec3 humus = vec3(0.13, 0.085, 0.05) * (0.75 + 0.5 * bruit(p * 9.0));
      c = mix(c, humus, terre);
      // le gravier du parvis et de l'allée, puis le chemin de terre
      float dc = dChemin(p);
      float large = mix(0.85, 1.4, smoothstep(9.0, 14.0, p.y));
      vec3 gravier = vec3(0.56, 0.5, 0.42) * (0.82 + 0.3 * bruit(p * 22.0)) * (0.9 + 0.15 * n);
      float g = 1.0 - smoothstep(-0.25, 0.25 + n * 0.5, min(boite(p, uParvis), dc - large));
      vec3 ornieres = gravier * (0.86 + 0.14 * smoothstep(0.2, 0.6, abs(fract(dc * 0.55) - 0.5)));
      c = mix(c, mix(gravier, ornieres, smoothstep(12.0, 16.0, p.y) * 0.5), g);
      // au pied des murs, la terre est plus sombre
      float mur = 1e3;
      for (int i = 0; i < 3; i++) { vec4 e = uEmprises[i]; if (e.z > 0.0) mur = min(mur, boite(p, e)); }
      c *= mix(0.6, 1.0, smoothstep(0.0, 1.2, mur));
      diffuseColor.rgb = c;
    }`,
    emis: /* glsl */`{
      vec3 add = vec3(0.0);
      for (int i = 0; i < ${LUMS}; i++) { vec2 d = vWPos.xz - uLumPos[i].xz; float r = uLumPos[i].y; add += uLumI[i] * exp(-dot(d, d) / (r * r)); }
      totalEmissiveRadiance += vec3(1.0, 0.58, 0.24) * add * diffuseColor.rgb * 2.4 * uNuitS;
    }`,
  });
  const sol = new THREE.Mesh(gSol, matSol);
  sol.receiveShadow = true;
  scene.add(sol);

  /* ================================================================== la maison */
  const PAL_VOLETS = { ambre: '#6d8b77', rose: '#8797b4', lune: '#d9d3c5', braise: '#7d2f27' };
  const PAL_PORTE = { ambre: '#4f6a5b', rose: '#5d6c8c', lune: '#7f8b8f', braise: '#5c2420' };
  const PIERRES = {
    calcaire: ['#cdbfa6', '#a89a83', '#d9d0c0', 0.29],
    blonde: ['#d6b47e', '#b48e5a', '#e2cfaa', 0.27],
    granit: ['#9c9a94', '#77736d', '#b9b3a8', 0.36],
    gres: ['#b8826c', '#946454', '#d0b09c', 0.31],
    brique: ['#9d4c36', '#7a3a2a', '#d3c7b4', 0.2], // 10/12 : la brique (Sologne, Nord), joints clairs
  };
  const PI_ = PIERRES[PIERRE] || PIERRES.calcaire;
  // chaque maison a sa pierre : une nuance tirée de l'empreinte autour de la teinte de la région
  const RP = alea(3000 + (M.graine || 7)), dT = (RP() - 0.5) * 0.03, dS = (RP() - 0.5) * 0.08, dL = (RP() - 0.5) * 0.07;
  const nuance = (hex) => new THREE.Color(hex).offsetHSL(dT, dS, dL);
  const uMur = { uPierreA: { value: nuance(PI_[0]) }, uPierreB: { value: nuance(PI_[1]) }, uMortier: { value: nuance(PI_[2]) }, uRang: { value: PI_[3] * (0.9 + RP() * 0.2) } };
  const PIERRE_GLSL = /* glsl */`
    uniform vec3 uPierreA; uniform vec3 uPierreB; uniform vec3 uMortier; uniform float uRang;
    vec3 pierre(vec2 uv) {
      // moellons : des pierres irrégulières, plus larges que hautes, posées en lits à peu près réguliers
      vec2 p = uv * vec2(2.0, 3.3) / (uRang / 0.29);
      p += vec2(fbm(uv * 1.1), fbm(uv * 1.1 + 5.0)) * 0.35;
      vec2 ip = floor(p), fp = fract(p);
      float d1 = 8.0, d2 = 8.0; vec2 id1 = ip;
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j));
        vec2 o = 0.5 + 0.42 * (vec2(h21(ip + g), h21(ip + g + 17.3)) - 0.5);
        vec2 r = g + o - fp; r.y *= 1.15;
        float d = dot(r, r);
        if (d < d1) { d2 = d1; d1 = d; id1 = ip + g; } else if (d < d2) d2 = d;
      }
      float e = sqrt(d2) - sqrt(d1);
      float aa = (fwidth(p.x) + fwidth(p.y)) * 0.9;
      float rugueux = bruit(uv * 26.0) * 0.06;
      float joint = 1.0 - smoothstep(0.05 + rugueux, 0.11 + rugueux + aa, e);
      float r = h21(id1);
      vec3 c = mix(uPierreA, uPierreB, r * r * 0.9);
      c = mix(c, uMortier, step(0.86, h21(id1 + 3.7)) * 0.45);
      c *= 0.84 + 0.3 * fbm(uv * 4.0 + r * 13.0);
      c *= 1.0 - 0.12 * smoothstep(0.55, 0.8, bruit(uv * 11.0 + r * 7.0));
      c *= mix(0.72, 1.04, smoothstep(0.0, 0.32, e));
      vec3 mort = uMortier * (0.8 + 0.22 * bruit(uv * 34.0));
      c = mix(c, mort * 0.82, joint);
      // humidité au pied, lichens par endroits
      c *= mix(0.72, 1.0, smoothstep(0.0, 0.9, vWPos.y + fbm(uv * 2.0) * 0.4));
      c = mix(c, c * vec3(0.84, 0.9, 0.72), smoothstep(0.62, 0.82, fbm(uv * 0.8 + 11.0)) * 0.6);
      return c;
    }`;
  const matMur = injecter(new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0 }), {
    cle: 'mur', uniforms: uMur, ftete: PIERRE_GLSL,
    couleur: /* glsl */`{ vec3 N = normalize(vWNor); vec2 uv = abs(N.x) > 0.5 ? vec2(vWPos.z, vWPos.y) : vec2(vWPos.x, vWPos.y); if (abs(N.y) > 0.6) uv = vWPos.xz; diffuseColor.rgb = pierre(uv); }`,
  });
  // la pierre de taille : encadrements, appuis, chaînes d'angle (plus lisse et plus claire)
  const matTaille = injecter(new THREE.MeshStandardMaterial({ roughness: 0.85 }), {
    cle: 'taille', uniforms: uMur,
    ftete: 'uniform vec3 uPierreA; uniform vec3 uPierreB; uniform vec3 uMortier;',
    couleur: /* glsl */`{ vec3 c = mix(uMortier, uPierreA, 0.35) * (0.9 + 0.14 * fbm(vWPos.xy * 2.5 + vWPos.zz * 2.5));
      c *= mix(0.8, 1.0, smoothstep(0.0, 0.8, vWPos.y + 0.3)); diffuseColor.rgb = c; }`,
  });
  // le bois peint des volets et des portes : planches, barres et écharpe
  function matBois(couleur, echarpe, cle) {
    return injecter(new THREE.MeshStandardMaterial({ roughness: 0.75 }), {
      cle, uniforms: { uPeinture: { value: new THREE.Color(couleur) } },
      ftete: 'uniform vec3 uPeinture; varying vec2 vUv2;', vtete: 'varying vec2 vUv2;', vdebut: 'vUv2 = uv;',
      couleur: /* glsl */`{
        vec2 uv = vUv2; float pl = fract(uv.x * 5.0);
        float rainure = 1.0 - smoothstep(0.0, 0.06, min(pl, 1.0 - pl));
        float grain = bruit(vec2(uv.x * 60.0, uv.y * 4.0));
        vec3 c = uPeinture * (0.86 + 0.18 * grain);
        c *= 1.0 - 0.5 * rainure;
        ${echarpe ? `float b1 = step(0.1, uv.y) * step(uv.y, 0.19) + step(0.81, uv.y) * step(uv.y, 0.9);
        float dz = abs((uv.y - 0.19) - (uv.x * 0.62)); float ech = (1.0 - smoothstep(0.035, 0.05, dz)) * step(0.19, uv.y) * step(uv.y, 0.81);
        float bar = max(b1, ech); c = mix(c, uPeinture * 1.08, bar); c *= 1.0 - 0.35 * (1.0 - smoothstep(0.0, 0.012, abs(uv.y - 0.1))) ;` : `
        float cad = step(0.12, uv.x) * step(uv.x, 0.88) * step(0.08, uv.y) * step(uv.y, 0.9);
        float pan = step(0.2, uv.x) * step(uv.x, 0.8) * (step(0.14, uv.y) * step(uv.y, 0.44) + step(0.52, uv.y) * step(uv.y, 0.84));
        c *= 1.0 - 0.18 * pan;`}
        c *= 0.9 + 0.12 * fbm(uv * vec2(3.0, 12.0));
        diffuseColor.rgb = c; }`,
    });
  }
  const cVolet = VOLETS || PAL_VOLETS[PALETTE] || PAL_VOLETS.ambre;
  const matVolet = matBois(cVolet, true, 'volet');
  const matPorte = matBois(VOLETS ? new THREE.Color(VOLETS).offsetHSL(0, -0.05, -0.1) : PAL_PORTE[PALETTE] || PAL_PORTE.ambre, false, 'porte');
  const matGrange = matBois('#6b4a33', true, 'grange');
  const matSombre = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.9 });

  // le toit
  const TOITS = { canal: { pente: 0.47, couleurA: '#b5603c', couleurB: '#8f4a30' }, ardoise: { pente: 0.92, couleurA: '#48525e', couleurB: '#343b45' }, plate: { pente: 0.9, couleurA: '#8c4e36', couleurB: '#6a3a29' } };
  const TT = TOITS[TOIT] || TOITS.plate;
  const matToit = injecter(new THREE.MeshStandardMaterial({ roughness: TOIT === 'ardoise' ? 0.55 : 0.85, side: THREE.DoubleSide }), {
    cle: 'toit-' + TOIT, uniforms: { uTA: { value: new THREE.Color(TT.couleurA) }, uTB: { value: new THREE.Color(TT.couleurB) } },
    ftete: 'uniform vec3 uTA; uniform vec3 uTB; varying vec2 vUv2;', vtete: 'varying vec2 vUv2;', vdebut: 'vUv2 = uv;',
    couleur: TOIT === 'canal' ? /* glsl */`{
      vec2 uv = vUv2; float col = uv.x / 0.2; float ci = floor(col); float fx = fract(col);
      float row = uv.y / 0.4 + h11(ci) * 0.35; float ri = floor(row); float fy = fract(row);
      float cou = mod(ci, 2.0);
      float bombe = sin(fx * 3.14159);
      float sh = cou > 0.5 ? mix(0.55, 1.08, bombe) : mix(0.92, 0.5, bombe * 0.8);
      float r = h21(vec2(ci, ri));
      vec3 c = mix(uTA, uTB, r) * (0.86 + 0.2 * bruit(uv * vec2(8.0, 3.0) + r * 9.0));
      c *= sh; c *= mix(0.62, 1.0, smoothstep(0.0, 0.16, fy));
      c = mix(c, c * vec3(0.78, 0.84, 0.66), smoothstep(0.58, 0.82, fbm(uv * 0.9 + 7.0)) * 0.55);
      diffuseColor.rgb = c; }` : TOIT === 'ardoise' ? /* glsl */`{
      vec2 uv = vUv2; float row = uv.y / 0.19; float ri = floor(row); float fy = fract(row);
      float x = uv.x / 0.3 + h11(ri) * 0.5 + mod(ri, 2.0) * 0.5; float ci = floor(x); float fx = fract(x);
      float r = h21(vec2(ci, ri));
      vec3 c = mix(uTA, uTB, r) * (0.9 + 0.18 * bruit(uv * 14.0));
      c *= mix(0.55, 1.0, smoothstep(0.0, 0.14, fy)); c *= 1.0 - 0.4 * (1.0 - smoothstep(0.0, 0.03, min(fx, 1.0 - fx)));
      c = mix(c, vec3(0.5, 0.52, 0.42), smoothstep(0.66, 0.86, fbm(uv * 0.7 + 3.0)) * 0.35);
      diffuseColor.rgb = c; }` : /* glsl */`{
      vec2 uv = vUv2; float row = uv.y / 0.13; float ri = floor(row); float fy = fract(row);
      float x = uv.x / 0.17 + mod(ri, 2.0) * 0.5; float ci = floor(x); float fx = fract(x);
      float r = h21(vec2(ci, ri));
      vec3 c = mix(uTA, uTB, r) * (0.84 + 0.24 * bruit(uv * 18.0 + r * 5.0));
      c *= mix(0.58, 1.0, smoothstep(0.0, 0.2, fy)); c *= 1.0 - 0.35 * (1.0 - smoothstep(0.0, 0.05, min(fx, 1.0 - fx)));
      c = mix(c, c * vec3(0.8, 0.86, 0.7), smoothstep(0.6, 0.85, fbm(uv * 0.8 + 5.0)) * 0.5);
      diffuseColor.rgb = c; }`,
  });

  const maison = new THREE.Group(); scene.add(maison);
  const { W, D, HM } = FO, X0 = -W / 2, X1 = W / 2, PX = FO.porte;
  const montee = (D / 2 + 0.45) * TT.pente;

  // des volumes de pierre : boîte + pignons
  function corps(x0, x1, z0, z1, h, pente, deb, parent = maison) {
    const g = new THREE.BoxGeometry(x1 - x0, h, z1 - z0); g.translate((x0 + x1) / 2, h / 2, (z0 + z1) / 2);
    const m = new THREE.Mesh(g, matMur); m.castShadow = m.receiveShadow = true; parent.add(m);
    const ri = (z1 - z0) / 2 * pente; const zc = (z0 + z1) / 2;
    const pos = [];
    for (const x of [x0, x1]) { const s = x === x0 ? -1 : 1; pos.push(x, h, z0, x, h + ri, zc, x, h, z1); if (s < 0) { const n = pos.length; [pos[n - 6], pos[n - 3]] = [pos[n - 3], pos[n - 6]]; [pos[n - 5], pos[n - 2]] = [pos[n - 2], pos[n - 5]]; [pos[n - 4], pos[n - 1]] = [pos[n - 1], pos[n - 4]]; } }
    const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gp.computeVertexNormals();
    const mp = new THREE.Mesh(gp, matMur); mp.castShadow = mp.receiveShadow = true; parent.add(mp);
    // les deux pans du toit (uv en mètres) et la planche de rive
    const deb2 = deb || 0.45, ex = 0.32;
    const yb = h - deb2 * pente, yh = h + ri + 0.03;
    for (const s of [-1, 1]) {
      const zb = s < 0 ? z0 - deb2 : z1 + deb2;
      const lp = Math.hypot((z1 - z0) / 2 + deb2, ri + deb2 * pente);
      const g2 = new THREE.PlaneGeometry(x1 - x0 + ex * 2, lp, 1, 1);
      const uv = g2.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0 + ex * 2), (1 - uv.getY(i)) * lp);
      const m2 = new THREE.Mesh(g2, matToit);
      const ang = Math.atan2(yh - yb, Math.abs(zc - zb));
      m2.position.set((x0 + x1) / 2, (yb + yh) / 2 + 0.06, (zb + zc) / 2);
      m2.rotation.set(s < 0 ? -(Math.PI / 2 - ang) : (Math.PI / 2 - ang), s < 0 ? Math.PI : 0, 0);
      if (s < 0) m2.rotation.set(Math.PI / 2 - ang, Math.PI, 0); else m2.rotation.set(-(Math.PI / 2 - ang), 0, 0);
      m2.castShadow = m2.receiveShadow = true; parent.add(m2);
      // épaisseur visible au bas du pan
      const bord = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + ex * 2, 0.12, 0.2), matSombre);
      bord.position.set((x0 + x1) / 2, yb - 0.02, zb - s * 0.04); parent.add(bord);
    }
    // le faîtage
    const faite = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, x1 - x0 + ex * 2, 10, 1), matToit);
    faite.rotation.z = Math.PI / 2; faite.position.set((x0 + x1) / 2, yh + 0.06, zc); faite.castShadow = true; parent.add(faite);
    return { yh, ri };
  }
  const pMain = corps(X0, X1, -D / 2, D / 2, HM, TT.pente);
  const AX0 = X1, AX1 = X1 + 6.6, AZ0 = -3.4, AZ1 = 2.9, AH = 4.1;
  if (AILE) corps(AX0 - 0.2, AX1, AZ0, AZ1, AH, TT.pente);
  // le mas : une annexe basse accolée à gauche (l'ancienne remise devenue chambres)
  const NX0 = X0 - 6.2, NX1 = X0 + 0.2, NZ0 = -3.2, NZ1 = 3.4, NH = 3.7;
  if (FORME === 'mas') corps(NX0, NX1, NZ0, NZ1, NH, TT.pente);
  const fz = D / 2, fxg = X0;
  // la longère : des lucarnes passantes dans le plan de la façade, coiffées de leur petit toit
  const LUC = FORME === 'longere' ? [-6.8, PX, 4.4] : [];
  for (const cx of LUC) {
    const g = new THREE.Group(); g.position.set(cx, HM - 0.4, 0); g.rotation.y = Math.PI / 2; maison.add(g);
    corps(-(fz + 0.02), -(fz - 2.6), -0.78, 0.78, 1.95, 1.0, 0.15, g);
  }

  // cheminées
  const CHEM = FORME === 'longere' ? [X0 + 0.55, X1 - 0.55] : FORME === 'mas' ? [X0 + 1.3, X1 - 2.2] : [X0 + 1.1, 3.6];
  for (const cx of CHEM) {
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.0, 0.6), matMur); ch.position.set(cx, HM + montee + 0.2, -0.2); ch.castShadow = true; maison.add(ch);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 0.75), matTaille); cap.position.set(cx, HM + montee + 1.25, -0.2); cap.castShadow = true; maison.add(cap);
  }

  /* -------- fenêtres, volets, encadrements -------- */
  // f : x ou z le long du mur, face : 'av' (z+), 'ar' (z-), 'g' (x-), 'd' (x+)
  const FEN = [];
  const ajout = (o) => { FEN.push(o); return FEN.length - 1; };
  const BAS = FORME === 'mas' ? 1.5 : 1.55, HAUT = FORME === 'mas' ? 4.15 : 4.6;
  let CHAMBRES, CUISINE, SEJOUR;
  const basAv = (x) => FEN.findIndex((f) => f.face === 'av' && f.bas && f.x === x);
  if (FORME === 'longere') {
    const xsB = [-6.8, -4.0, 1.6, 4.4, 7.2];
    xsB.forEach((x) => ajout({ face: 'av', x, y: BAS, z: fz, w: 1.0, h: 1.36, bas: true }));
    const iL = LUC.map((x) => ajout({ face: 'av', x, y: HM + 0.5, z: fz + 0.02, w: 0.8, h: 0.95, lucarne: true }));
    const iG = ajout({ face: 'g', x: X0, y: HM + 0.95, z: 0, w: 0.8, h: 1.0 });
    ajout({ face: 'g', x: X0, y: BAS, z: -1.0, w: 0.95, h: 1.3, bas: true });
    const iD = ajout({ face: 'd', x: X1, y: HM + 0.95, z: 0, w: 0.8, h: 1.0 });
    for (const x of [-5, 0, 5]) ajout({ face: 'ar', x, y: BAS, z: -fz, w: 0.95, h: 1.3, bas: true });
    CHAMBRES = [iL[0], iL[1], iL[2], iG, iD, basAv(7.2)];
    CUISINE = basAv(-4.0); SEJOUR = basAv(1.6);
  } else if (FORME === 'mas') {
    const iH = [-3.8, -1.0, PX, 4.4].map((x) => ajout({ face: 'av', x, y: HAUT, z: fz, w: 0.86, h: 1.12 }));
    for (const x of [-3.8, -1.0, 4.4]) ajout({ face: 'av', x, y: BAS, z: fz, w: 0.96, h: 1.36, bas: true });
    const iN = [NX0 + 1.9, NX0 + 4.4].map((x) => ajout({ face: 'av', x, y: 1.6, z: NZ1, w: 0.9, h: 1.2, bas: true, annexe: true }));
    ajout({ face: 'g', x: NX0, y: 2.0, z: 0.1, w: 0.8, h: 1.0 });
    const iD = ajout({ face: 'd', x: X1, y: HAUT, z: 0, w: 0.86, h: 1.12 });
    ajout({ face: 'd', x: X1, y: BAS, z: -1.5, w: 0.96, h: 1.3, bas: true });
    for (const x of [-3, 1, 3.5]) { ajout({ face: 'ar', x, y: HAUT, z: -fz, w: 0.86, h: 1.12 }); ajout({ face: 'ar', x, y: BAS, z: -fz, w: 0.96, h: 1.3, bas: true }); }
    CHAMBRES = [iH[0], iH[2], iH[3], iN[0], iD, iH[1]];
    CUISINE = basAv(-1.0); SEJOUR = basAv(4.4);
  } else {
    // façade avant : cinq travées
    const xs = [-4.6, -2.3, 0, 2.3, 4.6];
    const iHaut = xs.map((x) => ajout({ face: 'av', x, y: HAUT, z: fz, w: 0.98, h: 1.32 }));
    xs.forEach((x) => { if (x !== 0) ajout({ face: 'av', x, y: BAS, z: fz, w: 1.06, h: 1.46, bas: true }); });
    const iG = ajout({ face: 'g', x: fxg, y: HAUT, z: 0.2, w: 0.95, h: 1.28 });
    ajout({ face: 'g', x: fxg, y: BAS, z: -1.4, w: 1.0, h: 1.4, bas: true });
    ajout({ face: 'g', x: fxg, y: HM + montee * 0.45, z: 0, w: 0.62, h: 0.78, petite: true });
    for (const x of [-3.5, 0, 3.5]) { ajout({ face: 'ar', x, y: HAUT, z: -fz, w: 0.95, h: 1.28 }); ajout({ face: 'ar', x, y: BAS, z: -fz, w: 1.0, h: 1.4, bas: true }); }
    let iAile = -1;
    if (AILE) {
      iAile = ajout({ face: 'av', x: AX0 + 4.9, y: 2.85, z: AZ1, w: 0.82, h: 0.95 });
      ajout({ face: 'd', x: AX1, y: 2.6, z: -0.2, w: 0.85, h: 1.0 });
    } else ajout({ face: 'd', x: X1, y: HAUT, z: 0.2, w: 0.95, h: 1.28 });
    // l'ordre des chambres : on tourne autour de la maison
    CHAMBRES = [iHaut[0], iHaut[2], iHaut[4], iG, AILE ? iAile : FEN.length - 1, iHaut[1]];
    CUISINE = basAv(-2.3); SEJOUR = basAv(2.3);
  }

  function repere(f) {
    // centre de la fenêtre (sur le mur), normale, axe horizontal le long du mur
    const n = f.face === 'av' ? [0, 0, 1] : f.face === 'ar' ? [0, 0, -1] : f.face === 'g' ? [-1, 0, 0] : [1, 0, 0];
    const t = [n[2], 0, -n[0]];
    const c = f.face === 'av' || f.face === 'ar' ? [f.x, f.y, f.z] : [f.x, f.y, f.z];
    if (f.face === 'g' || f.face === 'd') { c[2] = f.z; }
    return { c: new THREE.Vector3(c[0], c[1], c[2]), n: new THREE.Vector3(...n), t: new THREE.Vector3(...t) };
  }
  FEN.forEach((f) => { const r = repere(f); f.c = r.c; f.n = r.n; f.t = r.t; });

  const morceaux = [], volets = [];
  const mBox = new THREE.Matrix4(), q = new THREE.Quaternion(), sv = new THREE.Vector3(), pv = new THREE.Vector3();
  function poser(liste, c, n, t, lx, ly, lz, ox, oy, oz) {
    // une boîte posée dans le repère du mur : lx le long, ly en hauteur, lz en profondeur ; o : décalage
    const m = new THREE.Matrix4().makeBasis(t, new THREE.Vector3(0, 1, 0), n);
    q.setFromRotationMatrix(m);
    pv.copy(c).addScaledVector(t, ox).addScaledVector(n, oz); pv.y += oy;
    liste.push(new THREE.Matrix4().compose(pv.clone(), q.clone(), sv.set(lx, ly, lz).clone()));
  }
  FEN.forEach((f) => {
    const { c, n, t } = f, w = f.w, h = f.h, e = 0.16;
    poser(morceaux, c, n, t, w + e * 2, 0.2, 0.14, 0, h / 2 + 0.1, 0.02);          // linteau
    poser(morceaux, c, n, t, w + e * 2 + 0.1, 0.1, 0.2, 0, -h / 2 - 0.05, 0.06);    // appui
    poser(morceaux, c, n, t, e, h, 0.12, -(w / 2 + e / 2), 0, 0.02);
    poser(morceaux, c, n, t, e, h, 0.12, (w / 2 + e / 2), 0, 0.02);
    if (!f.petite && !f.lucarne) {
      const ang = (f.bas ? 0.15 : 0.05);
      for (const s of [-1, 1]) {
        // volets ouverts, rabattus contre le mur
        poser(volets, c, n, t, w / 2, h + 0.02, 0.045, s * (w / 2 + e + w / 4 + 0.02), 0, 0.06 + ang * 0.2);
      }
    }
  });
  // chaînes d'angle de la maison
  const coins = [[X0, D / 2], [X1, D / 2], [X0, -D / 2], [X1, -D / 2]];
  if (FORME === 'mas') coins.push([NX0, NZ1], [NX0, NZ0]);
  coins.forEach(([cx, cz], k) => {
    const hc = cx === NX0 ? NH : HM;
    for (let y = 0.15, i = 0; y < hc - 0.2; y += 0.42, i++) {
      const long = i % 2 === 0 ? 0.62 : 0.36, court = i % 2 === 0 ? 0.36 : 0.62;
      const sx = Math.sign(cx), sz = Math.sign(cz);
      morceaux.push(new THREE.Matrix4().compose(new THREE.Vector3(cx - sx * long / 2 + sx * 0.03, y + 0.2, cz + sz * 0.03), new THREE.Quaternion(), new THREE.Vector3(long, 0.38, 0.08)));
      morceaux.push(new THREE.Matrix4().compose(new THREE.Vector3(cx + sx * 0.03, y + 0.2, cz - sz * court / 2 + sz * 0.03), new THREE.Quaternion(), new THREE.Vector3(0.08, 0.38, court)));
    }
  });
  // la porte d'entrée et son encadrement, la porte de grange
  const porteC = new THREE.Vector3(PX, 1.18, fz);
  poser(morceaux, porteC, new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), 1.6, 0.28, 0.16, 0, 1.3, 0.02);
  poser(morceaux, porteC, new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), 0.2, 2.4, 0.14, -0.72, 0, 0.02);
  poser(morceaux, porteC, new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), 0.2, 2.4, 0.14, 0.72, 0, 0.02);
  poser(morceaux, new THREE.Vector3(PX, 0.06, fz + 0.45), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), 2.0, 0.14, 0.9, 0, 0, 0);
  // bandeau entre les étages (la maison de maître seulement)
  if (FORME === 'maitre') poser(morceaux, new THREE.Vector3(0, 3.35, fz), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), W, 0.14, 0.08, 0, 0, 0.02);
  poser(morceaux, new THREE.Vector3(0, HM - 0.2, fz), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), W + 0.1, 0.24, 0.14, 0, 0, 0.04);
  poser(morceaux, new THREE.Vector3(0, HM - 0.2, -fz), new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), W + 0.1, 0.24, 0.14, 0, 0, 0.04);
  const unite = new THREE.BoxGeometry(1, 1, 1);
  const imTaille = new THREE.InstancedMesh(unite, matTaille, morceaux.length);
  morceaux.forEach((m, i) => imTaille.setMatrixAt(i, m)); imTaille.castShadow = imTaille.receiveShadow = true; maison.add(imTaille);
  const imVolets = new THREE.InstancedMesh(unite, matVolet, volets.length);
  volets.forEach((m, i) => imVolets.setMatrixAt(i, m)); imVolets.castShadow = imVolets.receiveShadow = true; maison.add(imVolets);
  const porte = new THREE.Mesh(new THREE.BoxGeometry(1.22, 2.32, 0.08), matPorte); porte.position.set(PX, 1.17, fz + 0.02); porte.receiveShadow = true; maison.add(porte);
  if (AILE) {
    const pg = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.9, 0.1), matGrange); pg.position.set(AX0 + 2.2, 1.45, AZ1 + 0.03); pg.receiveShadow = true; maison.add(pg);
    poser(morceaux, new THREE.Vector3(AX0 + 2.2, 3.0, AZ1), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), 3.2, 0.3, 0.16, 0, 0, 0.03);
  }
  // la lanterne de l'entrée
  const matLampe = new THREE.MeshStandardMaterial({ color: 0x1d1a18, emissive: 0xffb060, emissiveIntensity: 0, roughness: 0.6 });
  const lampe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 0.2), matLampe); lampe.position.set(PX + 1.05, Math.min(2.55, HM - 0.5), fz + 0.18); maison.add(lampe);

  /* -------- le verre des fenêtres : reflets le jour, chambres allumées le soir -------- */
  const nF = FEN.length;
  const gVitre = new THREE.PlaneGeometry(1, 1);
  const aLum = new THREE.InstancedBufferAttribute(new Float32Array(nF), 1);
  const aGraine = new THREE.InstancedBufferAttribute(new Float32Array(FEN.map((f, i) => (i * 0.618) % 1)), 1);
  gVitre.setAttribute('aLum', aLum); gVitre.setAttribute('aGraine', aGraine);
  const uVitre = { uHaut: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() }, uAmb: { value: new THREE.Color() }, uFogC: { value: new THREE.Color() }, uFogD: { value: 0.004 }, uTemps: U.uTemps };
  const matVitre = new THREE.ShaderMaterial({
    uniforms: uVitre,
    vertexShader: /* glsl */`
      attribute float aLum; attribute float aGraine; varying float vLum; varying float vG; varying vec2 vUv; varying vec3 vW; varying vec3 vN;
      void main() { vLum = aLum; vG = aGraine; vUv = uv; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz;
        vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * vec3(0.0, 0.0, 1.0)); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */`
      uniform vec3 uHaut; uniform vec3 uHorizon; uniform vec3 uAmb; uniform vec3 uFogC; uniform float uFogD; uniform float uTemps;
      varying float vLum; varying float vG; varying vec2 vUv; varying vec3 vW; varying vec3 vN;
      ${GLSL_BRUIT}
      void main() {
        vec2 uv = vUv;
        vec3 V = normalize(vW - cameraPosition);
        vec3 Rf = reflect(V, normalize(vN));
        vec3 refl = mix(uHorizon * 0.8, uHaut, smoothstep(-0.05, 0.45, Rf.y)) * 0.32;
        float fres = 0.3 + 0.7 * pow(1.0 - abs(dot(V, vN)), 4.0);
        // l'intérieur : un fond sombre, un rideau de chaque côté
        float rideau = smoothstep(0.30, 0.18, uv.x) + smoothstep(0.70, 0.82, uv.x);
        float plis = 0.75 + 0.25 * sin(uv.x * 90.0 + vG * 10.0);
        vec3 lampe = vec3(1.0, 0.62, 0.28) * 3.2;
        float centre = 1.0 - smoothstep(0.0, 0.9, length((uv - vec2(0.5, 0.42 + vG * 0.2)) * vec2(1.3, 1.0)));
        vec3 dedans = lampe * (0.35 + 0.9 * centre);
        dedans = mix(dedans, lampe * vec3(1.0, 0.72, 0.5) * 0.55 * plis, rideau * 0.8);
        vec3 eteint = vec3(0.012, 0.013, 0.016) + vec3(0.03, 0.026, 0.022) * rideau * plis;
        vec3 c = mix(eteint * 0.6 + refl * fres, dedans + refl * 0.06, vLum);
        // les petits bois : deux battants, trois carreaux chacun
        float e = 0.016;
        float bx = 1.0 - smoothstep(e, e + 0.008, abs(uv.x - 0.5));
        float cadre = 1.0 - smoothstep(0.022, 0.03, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y)));
        float by = (1.0 - smoothstep(0.008, 0.014, min(abs(uv.y - 0.34), abs(uv.y - 0.67)))) * step(0.04, abs(uv.x - 0.5));
        // la profondeur de l'embrasure : une ombre en haut et sur un côté
        c *= mix(0.45, 1.0, smoothstep(0.0, 0.18, 1.0 - uv.y)) * mix(0.7, 1.0, smoothstep(0.0, 0.12, uv.x));
        float bois = max(max(bx, cadre), by);
        vec3 peint = uAmb * vec3(0.7, 0.68, 0.62);
        c = mix(c, mix(peint, peint * 0.25, vLum * 0.7), bois);
        float d = length(vW - cameraPosition);
        float f = 1.0 - exp(-uFogD * uFogD * d * d);
        c = mix(c, uFogC, f);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const vitres = new THREE.InstancedMesh(gVitre, matVitre, nF);
  FEN.forEach((f, i) => {
    const m = new THREE.Matrix4().makeBasis(f.t, new THREE.Vector3(0, 1, 0), f.n);
    q.setFromRotationMatrix(m);
    vitres.setMatrixAt(i, new THREE.Matrix4().compose(f.c.clone().addScaledVector(f.n, 0.012), q.clone(), new THREE.Vector3(f.w, f.h, 1)));
  });
  maison.add(vitres);

  // halos devant les fenêtres allumées (une lueur douce, pas de post-traitement)
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  { const g = cv.getContext('2d'); const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    rg.addColorStop(0, 'rgba(255,190,120,0.9)'); rg.addColorStop(0.25, 'rgba(255,160,80,0.35)'); rg.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); }
  const texHalo = new THREE.CanvasTexture(cv); texHalo.colorSpace = THREE.SRGBColorSpace;
  const halos = FEN.map((f) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }));
    sp.position.copy(f.c).addScaledVector(f.n, 0.35); sp.scale.setScalar(Math.max(f.w, f.h) * 2.6); maison.add(sp); return sp;
  });
  const haloLampe = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }));
  haloLampe.position.set(PX + 1.05, Math.min(2.55, HM - 0.5), fz + 0.4); lanterne.position.set(PX + 1.05, Math.min(2.55, HM - 0.5), fz + 0.45); haloLampe.scale.setScalar(1.6); maison.add(haloLampe);

  /* ================================================================== les arbres (feuillages en cartes) */
  function texFeuilles(teintes, n, graine) {
    // une touffe de feuilles ronde et irrégulière : les bords de la carte ne se voient pas
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const r = alea(graine);
    g.strokeStyle = 'rgba(40,32,20,0.9)'; g.lineWidth = 2;
    for (let i = 0; i < 7; i++) { const a = r() * 6.28; g.beginPath(); g.moveTo(128, 128); g.quadraticCurveTo(128 + Math.cos(a + 0.4) * 50, 128 + Math.sin(a + 0.4) * 50, 128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); g.stroke(); }
    for (let i = 0; i < n; i++) {
      const a = r() * 6.28, d = Math.pow(r(), 0.65) * 112 * (0.8 + 0.25 * Math.sin(a * 5 + graine));
      const x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, s = 6 + r() * 8, ang = a + (r() - 0.5) * 1.6;
      const t = teintes[Math.floor(r() * teintes.length)];
      const l = t[2] + (r() - 0.5) * 14 - (y - 128) / 18 + (d / 112) * 5;
      g.fillStyle = `hsl(${t[0] + (r() - 0.5) * 12},${t[1]}%,${l}%)`;
      g.save(); g.translate(x, y); g.rotate(ang); g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.55, s, 0); g.quadraticCurveTo(0, s * 0.55, -s, 0); g.fill(); g.restore();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  const texVert = texFeuilles([[88, 36, 26], [98, 32, 32], [80, 38, 38], [106, 26, 21]], 1100, 3);
  const texSombre = texFeuilles([[108, 28, 19], [116, 24, 23], [98, 28, 27]], 1100, 5);
  function matFeuillage(tex, cle) {
    const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.85, vertexColors: true });
    return injecter(m, {
      cle,
      vdebut: /* glsl */`{ vec3 wp0 = (modelMatrix * vec4(position, 1.0)).xyz; float hh = max(position.y, 0.0);
        float s = sin(uTemps * 1.3 + wp0.x * 0.35 + wp0.z * 0.2) * 0.5 + sin(uTemps * 2.7 + wp0.y * 1.1) * 0.25;
        transformed.x += s * 0.06 * uVent * hh * 0.12; transformed.z += cos(uTemps * 1.1 + wp0.x * 0.4) * 0.04 * uVent * hh * 0.12; }`,
    });
  }
  const matF = matFeuillage(texVert, 'feuilles'), matFS = matFeuillage(texSombre, 'feuilles-sombres');
  const matEcorce = injecter(new THREE.MeshStandardMaterial({ roughness: 1 }), {
    cle: 'ecorce', couleur: /* glsl */`{ float b = bruit(vec2(atan(vWNor.x, vWNor.z) * 6.0, vWPos.y * 2.0)); diffuseColor.rgb = vec3(0.24, 0.2, 0.16) * (0.65 + 0.5 * b) * (0.8 + 0.3 * fbm(vWPos.xy * 3.0)); }`,
  });
  function couronne(o, r) {
    // les cartes de feuillage, dans un volume, normales tournées vers l'extérieur (lumière douce et ronde)
    const n = Math.round(o.cartes * (MOBILE ? 0.6 : 1));
    const pos = [], nor = [], uv = [], col = [], idx = [];
    const cy = (o.fut || 0) + o.ry * 0.75;
    const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), nn = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      let px, py, pz; do { px = r() * 2 - 1; py = r() * 2 - 1; pz = r() * 2 - 1; } while (px * px + py * py + pz * pz > 1);
      const rr = Math.sqrt(px * px + py * py + pz * pz);
      const ax = px * o.rx, ay = py * o.ry + cy, az = pz * o.rx;
      const s = o.carte * (0.75 + r() * 0.5);
      e1.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); e2.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); e2.cross(e1).normalize();
      nn.set(px, py * 0.8 + 0.25, pz).normalize();
      const ao = 0.5 + 0.5 * rr * (0.7 + 0.3 * (py * 0.5 + 0.5));
      const b = pos.length / 3;
      for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        pos.push(ax + (u - 0.5) * s * e1.x + (v - 0.5) * s * e2.x, ay + (u - 0.5) * s * e1.y + (v - 0.5) * s * e2.y, az + (u - 0.5) * s * e1.z + (v - 0.5) * s * e2.z);
        nor.push(nn.x, nn.y, nn.z); uv.push(u, v); col.push(ao * o.teinte[0], ao * o.teinte[1], ao * o.teinte[2]);
      }
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    const gf = new THREE.BufferGeometry();
    gf.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gf.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    gf.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gf.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gf.setIndex(idx);
    return gf;
  }
  const TRONCS = [];
  function arbre(x, z, o) {
    if (Math.hypot(x, z - 4) < 32) TRONCS.push([x, z, Math.max(0.6, o.tronc * 2.2)]);
    const g = new THREE.Group(); const y0 = hauteur(x, z); g.position.set(x, y0, z); g.rotation.y = R() * 6.28;
    const r = alea(Math.floor(x * 13 + z * 7 + 99));
    const tronc = new THREE.Mesh(new THREE.CylinderGeometry(o.tronc * 0.55, o.tronc, o.fut + 0.6, 9, 3), matEcorce);
    tronc.position.y = (o.fut + 0.6) / 2 - 0.3; tronc.castShadow = true; g.add(tronc);
    // branches maîtresses
    for (let i = 0; i < (o.branches || 0); i++) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(o.tronc * 0.18, o.tronc * 0.42, o.ry * 1.1, 6), matEcorce);
      const a = (i / o.branches) * 6.28 + r(); b.position.set(Math.cos(a) * o.rx * 0.25, o.fut + o.ry * 0.35, Math.sin(a) * o.rx * 0.25);
      b.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); b.castShadow = true; g.add(b);
    }
    const gf = couronne(o, r);
    const f = new THREE.Mesh(gf, o.sombre ? matFS : matF); f.castShadow = true; f.receiveShadow = !MOBILE; g.add(f);
    scene.add(g); return g;
  }
  const VERT = [1, 1, 1], JAUNI = [1.08, 1.04, 0.86];
  const noyer = arbre(-13.2, 10.6, { tronc: 0.42, fut: 2.6, rx: 5.2, ry: 3.4, cartes: 1500, carte: 1.15, branches: 4, teinte: VERT });
  arbre(-11, -11, { tronc: 0.5, fut: 3.2, rx: 5.6, ry: 4.4, cartes: 1400, carte: 1.25, branches: 4, teinte: [0.92, 0.96, 0.9], sombre: true });
  arbre(13, -12, { tronc: 0.45, fut: 3.0, rx: 4.8, ry: 4.0, cartes: 1100, carte: 1.25, branches: 3, teinte: VERT });
  arbre(-24, 2, { tronc: 0.3, fut: 1.6, rx: 2.8, ry: 2.2, cartes: 300, carte: 1.2, branches: 2, teinte: JAUNI });
  arbre(-21, 14, { tronc: 0.28, fut: 1.5, rx: 2.5, ry: 2.0, cartes: 260, carte: 1.2, branches: 2, teinte: JAUNI });
  arbre(24, 9, { tronc: 0.32, fut: 1.8, rx: 3.0, ry: 2.4, cartes: 320, carte: 1.3, branches: 2, teinte: VERT });
  if (TOIT === 'canal') {
    for (const [x, z] of [[9.5, 8.5], [11.2, 9.4], [-6.6, 17.8]]) arbre(x, z, { tronc: 0.18, fut: 0.6, rx: 0.9, ry: 4.2, cartes: 220, carte: 0.9, teinte: [0.8, 0.85, 0.78], sombre: true });
  }
  // une haie d'arbres au fond, le long d'un ruisseau
  for (let i = 0; i < (MOBILE ? 8 : 13); i++) {
    const x = -72 + i * 8.5 + (R() - 0.5) * 4, z = -60 - i * 1.4 + (R() - 0.5) * 5, k = 0.8 + R() * 0.6;
    arbre(x, z, { tronc: 0.3 * k, fut: 1.8 * k, rx: 2.6 * k, ry: 2.4 * k, cartes: 380, carte: 1.05, branches: 2, teinte: R() > 0.5 ? [0.95, 1.0, 0.88] : [0.88, 0.94, 0.84], sombre: R() > 0.6 });
  }
  // un hameau au loin, avec son clocher : de petites maisons de la même pierre et du même toit
  {
    const gm = new THREE.BoxGeometry(1, 1, 1); gm.translate(0, 0.5, 0);
    const gt = new THREE.CylinderGeometry(0, 0.75, 1, 4, 1); gt.rotateY(Math.PI / 4); gt.translate(0, 0.5, 0); gt.scale(1, 1, 0.55);
    const nH = 16, imM = new THREE.InstancedMesh(gm, matMur, nH + 1), imT = new THREE.InstancedMesh(gt, matToit, nH + 1), mm = new THREE.Matrix4();
    const cx = -70, cz = -150;
    for (let i = 0; i < nH; i++) {
      const a = R() * 6.28, d = 4 + R() * 26, x = cx + Math.cos(a) * d * 1.4, z = cz + Math.sin(a) * d, w = 6 + R() * 6, h = 4 + R() * 3, p = 6 + R() * 3, ry = R() * 0.5 - 0.25 + (R() > 0.5 ? 1.57 : 0);
      const y = hauteur(x, z) - 0.3, q2 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0));
      mm.compose(new THREE.Vector3(x, y, z), q2, new THREE.Vector3(w, h, p)); imM.setMatrixAt(i, mm);
      mm.compose(new THREE.Vector3(x, y + h, z), q2, new THREE.Vector3(w, p * 0.42, p * 1.8)); imT.setMatrixAt(i, mm);
    }
    const yc = hauteur(cx, cz);
    mm.compose(new THREE.Vector3(cx, yc - 0.3, cz), new THREE.Quaternion(), new THREE.Vector3(4, 16, 4)); imM.setMatrixAt(nH, mm);
    mm.compose(new THREE.Vector3(cx, yc + 15.6, cz), new THREE.Quaternion(), new THREE.Vector3(4.1, 9, 7.6)); imT.setMatrixAt(nH, mm);
    imM.castShadow = imT.castShadow = false; scene.add(imM, imT);
  }
  // les bois lointains : des houppiers en cartes de feuillage, posés en bosquets sur les collines
  {
    const variantes = [0, 1, 2].map((k) => couronne({ rx: 3.2, ry: 2.6, cartes: MOBILE ? 140 : 120, carte: 1.9, teinte: k === 1 ? [0.86, 0.92, 0.82] : k === 2 ? [1.02, 1.0, 0.86] : [0.95, 1, 0.92] }, alea(70 + k)));
    const nb = MOBILE ? 300 : 650, mm = new THREE.Matrix4();
    const ims = variantes.map((g, k) => { const im = new THREE.InstancedMesh(g, k === 1 ? matFS : matF, nb); im.count = 0; scene.add(im); return im; });
    let k = 0;
    for (let t = 0; t < 12000 && k < nb * 3; t++) {
      const a = R() * 6.28, d = 60 + Math.pow(R(), 0.8) * 380;
      const x = Math.cos(a) * d, z = Math.sin(a) * d + 6;
      if (z > 20 && Math.abs(Math.atan2(x - 8, z)) < 0.55 && d < 170) continue; // garder la vue d'arrivée dégagée
      const bois = fbm2(x * 0.012 + 40, z * 0.012, 3);
      if (bois < 0.5 && R() > 0.1) continue;
      const s = 1 + R() * 0.9 + d * 0.003;
      const im = ims[k % 3]; if (im.count >= nb) { k++; continue; }
      mm.compose(new THREE.Vector3(x, hauteur(x, z) - 1.2 * s, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, R() * 6, 0)), new THREE.Vector3(s, s * (0.8 + R() * 0.5), s));
      im.setMatrixAt(im.count++, mm); k++;
    }
  }

  /* ================================================================== la table dehors, sous le noyer */
  const table = new THREE.Group(); table.position.set(-10.4, hauteur(-10.4, 8.2), 8.2); table.rotation.y = 0.22; scene.add(table);
  const matNappe = injecter(new THREE.MeshStandardMaterial({ color: 0xf2eee6, roughness: 0.9 }), {
    cle: 'nappe', couleur: 'diffuseColor.rgb *= 0.94 + 0.06 * bruit(vWPos.xz * 40.0);',
  });
  const matBoisT = new THREE.MeshStandardMaterial({ color: 0x6a4c34, roughness: 0.8 });
  const ajT = (g, m, x, y, z, ombre = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = ombre; o.receiveShadow = true; table.add(o); return o; };
  ajT(new THREE.BoxGeometry(3.6, 0.05, 1.12), matNappe, 0, 0.78, 0);
  ajT(new THREE.BoxGeometry(3.62, 0.3, 0.012), matNappe, 0, 0.64, 0.565);
  ajT(new THREE.BoxGeometry(3.62, 0.3, 0.012), matNappe, 0, 0.64, -0.565);
  for (const [x, z] of [[-1.6, -0.42], [1.6, -0.42], [-1.6, 0.42], [1.6, 0.42]]) ajT(new THREE.BoxGeometry(0.08, 0.76, 0.08), matBoisT, x, 0.38, z);
  // deux bancs
  for (const s of [-1, 1]) { ajT(new THREE.BoxGeometry(3.3, 0.06, 0.34), matBoisT, 0, 0.45, s * 0.95); for (const x of [-1.4, 1.4]) ajT(new THREE.BoxGeometry(0.06, 0.45, 0.3), matBoisT, x, 0.22, s * 0.95); }
  const diner = new THREE.Group(), matin = new THREE.Group(); table.add(diner, matin);
  const matAssiette = new THREE.MeshStandardMaterial({ color: 0xf8f6f0, roughness: 0.35 });
  const matVerre = new THREE.MeshStandardMaterial({ color: 0xdfe8ea, roughness: 0.08, transparent: true, opacity: 0.45 });
  const matVin = new THREE.MeshStandardMaterial({ color: 0x5a1020, roughness: 0.2 });
  const matFlamme = new THREE.MeshBasicMaterial({ color: 0xffc070 });
  const flammes = [];
  for (let i = 0; i < 6; i++) {
    const x = -1.25 + (i % 3) * 1.25, z = i < 3 ? -0.3 : 0.3;
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.015, 24), matAssiette); a.position.set(x, 0.81, z); a.receiveShadow = true; diner.add(a);
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.14, 12), matVerre); v.position.set(x + 0.18, 0.88, z * 0.7); diner.add(v);
  }
  for (const x of [-0.65, 0.65]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.3, 12), matVin); b.position.set(x, 0.95, 0); b.castShadow = true; diner.add(b);
  }
  for (const x of [-1.5, 0, 1.5]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.2, 10), matAssiette); c.position.set(x, 0.9, 0); diner.add(c);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), matFlamme); f.scale.y = 1.8; f.position.set(x, 1.02, 0); diner.add(f); flammes.push(f);
    const hs = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }));
    hs.position.set(x, 1.03, 0); hs.scale.setScalar(0.55); diner.add(hs); flammes.push(hs);
  }
  // le petit-déjeuner : bols, cafetière, corbeille de pain, pots de confiture
  const matBol = new THREE.MeshStandardMaterial({ color: 0xe9e2d3, roughness: 0.45 });
  const matPain = new THREE.MeshStandardMaterial({ color: 0xb98a50, roughness: 0.8 });
  const matPot = new THREE.MeshStandardMaterial({ color: 0x9b2c2a, roughness: 0.3 });
  const matJus = new THREE.MeshStandardMaterial({ color: 0xf0a030, roughness: 0.2 });
  const bol = new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.04, 0), new THREE.Vector2(0.07, 0.04), new THREE.Vector2(0.075, 0.075), new THREE.Vector2(0.07, 0.075), new THREE.Vector2(0.065, 0.045), new THREE.Vector2(0, 0.012)], 18);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(bol, matBol); b.position.set(-1.1 + i * 0.75, 0.805, i % 2 ? 0.32 : -0.32); b.castShadow = true; matin.add(b); }
  const cafet = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.08, 0), new THREE.Vector2(0.09, 0.12), new THREE.Vector2(0.06, 0.22), new THREE.Vector2(0.03, 0.24), new THREE.Vector2(0, 0.25)], 18), matBol);
  cafet.position.set(0.2, 0.805, 0.05); cafet.castShadow = true; matin.add(cafet);
  const corb = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.1, 20), matBoisT); corb.position.set(-0.4, 0.85, 0); matin.add(corb);
  for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.18, 4, 8), matPain); p.rotation.set(Math.PI / 2, 0, i * 0.5); p.position.set(-0.4 + (R() - 0.5) * 0.14, 0.92, (R() - 0.5) * 0.14); matin.add(p); }
  for (const [x, m] of [[0.75, matPot], [0.9, matJus], [1.05, matPot]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.1, 14), m); p.position.set(x, 0.86, -0.1); p.castShadow = true; matin.add(p); }

  // la guirlande d'ampoules, du noyer à l'angle de la maison
  const matAmpoule = new THREE.MeshStandardMaterial({ color: 0x6a5a40, emissive: 0xff9a40, emissiveIntensity: 0, roughness: 0.3 });
  const ampoules = [], halosA = [];
  {
    const coinG = FORME === 'longere' ? new THREE.Vector3(X0 + 0.3, HM - 0.4, fz + 0.1) : FORME === 'mas' ? new THREE.Vector3(NX1 - 1.6, NH - 0.4, NZ1 + 0.1) : new THREE.Vector3(-6.7, 3.6, 3.9);
    const fils = [[new THREE.Vector3(-12.2, 3.5, 9.6), coinG], [new THREE.Vector3(-12.6, 3.4, 9.2), new THREE.Vector3(-15.8, 2.9, 12.4)]];
    const matFil = new THREE.LineBasicMaterial({ color: 0x1a1612 });
    const gA = new THREE.SphereGeometry(0.035, 10, 8);
    for (const [a, b] of fils) {
      const pts = [];
      for (let i = 0; i <= 24; i++) { const t = i / 24; const p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * 0.75; pts.push(p); }
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), matFil));
      for (let i = 2; i < 24; i += 2) {
        const am = new THREE.Mesh(gA, matAmpoule); am.position.copy(pts[i]); am.position.y -= 0.08; scene.add(am); ampoules.push(am);
        const hs = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }));
        hs.position.copy(am.position); hs.scale.setScalar(0.42); scene.add(hs); halosA.push(hs);
      }
    }
    // poteau au bout de la seconde guirlande
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.0, 8), matBoisT); pot.position.set(-15.8, hauteur(-15.8, 12.4) + 1.45, 12.4); pot.castShadow = true; scene.add(pot);
  }

  // un muret de pierre sèche devant la cour
  for (const [x0, x1] of [[-9.5, -2.4], [2.4, 7.5]]) {
    const g = new THREE.BoxGeometry(x1 - x0, 0.75, 0.5); g.translate((x0 + x1) / 2, 0.37, 11.3);
    const m = new THREE.Mesh(g, matMur); m.castShadow = m.receiveShadow = true; scene.add(m);
    const ch = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + 0.06, 0.1, 0.58), matTaille); ch.position.set((x0 + x1) / 2, 0.79, 11.3); ch.castShadow = true; scene.add(ch);
  }

  /* ================================================================== la brume au ras du sol */
  const uBrumeSol = { uTemps: U.uTemps, uVoile: { value: 0 }, uC: { value: new THREE.Color() } };
  const matBrume = new THREE.ShaderMaterial({
    uniforms: uBrumeSol, transparent: true, depthWrite: false, fog: false,
    vertexShader: /* glsl */`varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */`uniform float uTemps; uniform float uVoile; uniform vec3 uC; varying vec3 vW; ${GLSL_BRUIT}
      void main() { vec2 p = vW.xz * 0.025 + vec2(uTemps * 0.006, uTemps * 0.002);
        float n = fbm(p + fbm(p * 1.7 + 3.0)); float a = smoothstep(0.35, 0.8, n) * uVoile;
        float d = length(vW.xz - vec2(0.0, 6.0)); a *= smoothstep(260.0, 120.0, d) * smoothstep(5.0, 14.0, length(vW - cameraPosition));
        gl_FragColor = vec4(uC, a * 0.55);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  for (const [y, s] of [[0.7, 1], [1.8, 0.7]]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), matBrume); b.rotation.x = -Math.PI / 2; b.position.set(0, y, 6); b.renderOrder = 5; scene.add(b); }

  /* ================================================================== la caméra : les poses */
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const POSES = {
    'arrivee': { p: V(15, 1.7, 42), v: V(-3, 3.4, 0), f: 36 },
    'arrivee-b': { p: V(20, 2.2, 36), v: V(-1, 3.6, 0), f: 36 },
    'arrivee-c': { p: V(9, 1.3, 50), v: V(0, 7.5, 0), f: 40 },
    'bienvenue': { p: V(5, 1.9, 22), v: V(-3, 3.8, 0), f: 40 },
    'photos': { p: V(-21, 2.8, 22), v: V(-4, 3.0, 2), f: 42 },
    'direct': { p: V(-3.5, 1.6, 15.5), v: V(-0.5, 2.6, 4), f: 42 },
    'fin': { p: V(24, 13, 36), v: V(0, 2, 0), f: 40 },
    'ch-intro': { p: V(2, 3.5, 30), v: V(1, 4.4, 0), f: 38 },
    'ch-fin': { p: V(18, 7, 24), v: V(0, 3.8, 0), f: 40 },
    'table-soir': { p: V(-3.5, 2.1, 16.5), v: V(-10.5, 1.3, 8.2), f: 42 },
    'table-nuit': { p: V(-1, 1.3, 21), v: V(-7, 9.5, -8), f: 56 },
    'table-matin': { p: V(-5.5, 2.3, 16.8), v: V(-10.6, 1.0, 8.0), f: 40 },
    'autour-0': { p: V(16, 9, 30), v: V(-30, 2, -90), f: 44 },
    'autour-1': { p: V(-22, 22, 30), v: V(30, 0, -120), f: 46 },
    'autour-2': { p: V(22, 5, 18), v: V(-20, 3, -40), f: 44 },
    'pratique-0': { p: V(13, 2.4, 19), v: V(0, 3.2, 0), f: 40 },
    'pratique-1': { p: V(-19, 3, -8), v: V(0, 3.4, 0), f: 40 },
    'pratique-2': { p: V(17, 1.7, 50), v: V(2, 3.2, 4), f: 34 },
    'resa': { p: V(13, 2.0, 23), v: V(-3, 3.0, 3), f: 40 },
    'resa-b': { p: V(-6, 1.9, 13), v: V(-1, 2.4, 3.5), f: 42 },
  };
  CHAMBRES.forEach((iF, i) => {
    if (iF < 0) return; const f = FEN[iF];
    const side = (i % 2 ? 1 : -1) * 0.35;
    const dir = f.n.clone().addScaledVector(f.t, side).normalize();
    const p = f.c.clone().addScaledVector(dir, 13); p.y = 2.6;
    POSES['ch-' + i] = { p, v: f.c.clone().addScaledVector(f.t, -side * 2.2), f: 34 };
    POSES['resa-ch-' + i] = POSES['ch-' + i];
  });
  /* ================================================================== le jardin */
  const uLum = { uLumDir: { value: new THREE.Vector3(0, 1, 0) }, uLumC: { value: new THREE.Color() }, uLumPos: uSol.uLumPos, uLumI: uSol.uLumI, uNuitS: uSol.uNuitS };
  const vues = [];
  // les vues d'arrivée (les premières qu'on voit, et le plus longtemps) ont droit à une herbe plus drue à leurs pieds
  for (const k in POSES) { const o = POSES[k], prio = k.startsWith('arrivee'); vues.push({ p: o.p, v: o.v, prio }, { p: o.v.clone().add(o.p.clone().sub(o.v).multiplyScalar(1.28)), v: o.v, prio }); }
  const emprises = [[X0 - 0.3, X1 + 0.3, -D / 2 - 0.3, D / 2 + 0.3]];
  if (AILE) emprises.push([AX0 - 0.3, AX1 + 0.3, AZ0 - 0.3, AZ1 + 0.3]);
  if (FORME === 'mas') emprises.push([NX0 - 0.3, NX1, NZ0 - 0.3, NZ1 + 0.3]);
  let JARDIN = null;
  try {
    JARDIN = creerJardin({
      THREE, scene, U, uLum, GLSL_BRUIT, hauteur, distChemin, MOBILE, alea, fbm2, emprises, fenetres: FEN, porte: { x: PX },
      facade: { zF: fz, X0, X1, XD: AILE ? AX1 : X1 }, poses: vues, murets: [[-9.5, -2.4, 11.3], [2.4, 7.5, 11.3]],
      table: { x: -10.4, z: 8.2, r: 2.5 }, troncs: TRONCS, chemin: CHEMIN, profil: PROFIL, saison: SAISON, graine: M.graine || 7, hautes: FORME !== 'longere',
    });
    const J = JARDIN.jardin;
    uSol.uJardin.value.set((J.x0 + J.x1) / 2, (J.z0 + J.z1) / 2, (J.x1 - J.x0) / 2, (J.z1 - J.z0) / 2);
    JARDIN.parterres.slice(0, 4).forEach((p, i) => uSol.uParterres.value[i].set(p[0], p[1], p[2], p[3]));
    JARDIN.ronds.slice(0, 3).forEach((r, i) => uSol.uRonds.value[i].set(r[0], r[1], r[2]));
    uSol.uParvis.value.set(...JARDIN.parvis);
    uSol.uSolGazon.value.copy(JARDIN.sol.gazon); uSol.uSolPre.value.copy(JARDIN.sol.pre);
  } catch (x) { console.warn('jardin', x); }
  emprises.slice(0, 3).forEach((e, i) => uSol.uEmprises.value[i].set((e[0] + e[1]) / 2, (e[2] + e[3]) / 2, (e[1] - e[0]) / 2 - 0.3, (e[3] - e[2]) / 2 - 0.3));

  const cam = { p: V(15, 1.7, 42), v: V(-3, 3.4, 0), f: 36, h: S.h || 0, decal: 0, decalF: 0, leve: 0, champ: 1 };
  const cib = { p: V(), v: V(), f: 36 };
  let premier = true;
  function poseDe(nom) { return POSES[nom] || POSES.arrivee; }
  function cibler() {
    const L = S.poses || ['arrivee']; const mf = borne(S.mf || 0, 0, L.length - 1);
    const i = Math.floor(mf), t = lisse(0.12, 0.88, mf - i);
    const a = poseDe(L[i]), b = poseDe(L[Math.min(i + 1, L.length - 1)]);
    cib.p.copy(a.p).lerp(b.p, t); cib.v.copy(a.v).lerp(b.v, t); cib.f = mel(a.f, b.f, t);
    if (S.poseForcee && POSES[S.poseForcee]) { const c = POSES[S.poseForcee]; cib.p.copy(c.p); cib.v.copy(c.v); cib.f = c.f; }
  }

  /* ================================================================== interaction : toucher une fenêtre */
  const ray = new THREE.Raycaster(), souris = new THREE.Vector2();
  let appui = null;
  const can = renderer.domElement;
  function fenetreSous(ev) {
    const r = can.getBoundingClientRect();
    souris.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(souris, camera);
    const hit = ray.intersectObject(vitres, false)[0];
    if (!hit) return -1;
    return CHAMBRES.indexOf(hit.instanceId);
  }
  can.addEventListener('pointerdown', (ev) => { appui = [ev.clientX, ev.clientY]; });
  can.addEventListener('pointerup', (ev) => {
    if (!appui || Math.hypot(ev.clientX - appui[0], ev.clientY - appui[1]) > 8) return;
    const i = fenetreSous(ev); if (i >= 0 && i < (S.nbChambres || 3) && S.surFenetre) S.surFenetre(i);
  });
  can.addEventListener('pointermove', (ev) => {
    if (ev.pointerType !== 'mouse') return;
    const i = fenetreSous(ev); can.style.cursor = i >= 0 && i < (S.nbChambres || 3) && S.fenetresActives ? 'pointer' : '';
  });

  /* ================================================================== boucle */
  const lumF = new Float32Array(nF);
  let visible = true, dernier = performance.now(), largeur = 0, hauteurE = 0, t0 = performance.now();
  function taille() {
    const w = hote.clientWidth || innerWidth, h = hote.clientHeight || innerHeight;
    if (w === largeur && h === hauteurE) return;
    largeur = w; hauteurE = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  addEventListener('resize', taille);
  document.addEventListener('visibilitychange', () => { dernier = performance.now(); });
  if ('IntersectionObserver' in window) new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(hote);

  const tmp = new THREE.Vector3(), cTmp = new THREE.Color(), vise = new THREE.Vector3(), recul = new THREE.Vector3();
  // l'ouverture (07/12) : tant que la page charge, la caméra regarde le ciel au-dessus de la maison ; au signal (S.introGo),
  // elle recule, puis descend en grue et se pose sur la vue de l'accueil (1,5 s). Pas d'ouverture en mode calme.
  let intro = html.classList.contains('ouverture') && !CALME, introT0 = -1;
  const DUREE_INTRO = 1500;
  function image(now) {
    requestAnimationFrame(image);
    if (document.hidden || !visible || S.pause) { dernier = now; return; }
    const dt = Math.min(0.1, (now - dernier) / 1000); dernier = now;
    taille();
    U.uTemps.value = (now - t0) / 1000;
    cibler();
    const saut = premier || S.saut || CALME;
    const k = saut ? 1 : 1 - Math.exp(-dt * (S.vitesse || 2.6));
    cam.p.lerp(cib.p, k); cam.v.lerp(cib.v, k); cam.f = mel(cam.f, cib.f, k);
    cam.h = mel(cam.h, borne(S.h || 0), saut ? 1 : 1 - Math.exp(-dt * 2.2));
    const kd = saut ? 1 : 1 - Math.exp(-dt * 3);
    cam.decal = mel(cam.decal, S.decal || 0, kd);
    cam.decalF = mel(cam.decalF, S.decalF || 0, kd); cam.leve = mel(cam.leve, S.leve || 0, kd); cam.champ = mel(cam.champ, S.champ || 1, kd);
    S.saut = false; premier = false;
    // la caméra garde ses distances avec le sol et s'éloigne un peu en portrait
    const portrait = camera.aspect < 1;
    tmp.copy(cam.p);
    if (portrait) tmp.sub(cam.v).multiplyScalar(1.28).add(cam.v);
    // en portrait, la caméra reste au-dessus des nappes de brume (sinon, accueil « c » au téléphone : on voyait le dessous de la brume, gris)
    tmp.y = Math.max(tmp.y, portrait ? 2.4 : 0) + hauteur(tmp.x, tmp.z);
    vise.set(cam.v.x, cam.v.y + (portrait ? -0.6 : 0), cam.v.z);
    if (intro) {
      if (S.introGo && introT0 < 0) introT0 = now;
      const t = introT0 < 0 ? 0 : borne((now - introT0) / (DUREE_INTRO * (S.lent || 1)));
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const r = 1 - e;
      recul.copy(tmp).sub(vise); recul.y = 0; recul.normalize();
      tmp.addScaledVector(recul, 7 * r); tmp.y += 4.5 * r;
      vise.y += 62 * r * r * (3 - 2 * r);
      if (t >= 1) intro = false;
    }
    camera.position.copy(tmp);
    camera.lookAt(vise);
    const asp = Math.max(camera.aspect, portrait ? 0.62 : 1.2);
    camera.fov = 2 * Math.atan(Math.tan(cam.f * Math.PI / 360) * 1.6 / asp * cam.champ) * 180 / Math.PI;
    if (camera.aspect > 2.1) camera.fov *= 0.96;
    // décalage optique : en unités de récit (cam.decal) et, pour l'accueil « b », en fraction de la largeur (cam.decalF)
    camera.filmOffset = portrait ? 0 : cam.decal * 4.2 + cam.decalF * 35 * 2 * Math.tan(camera.fov * Math.PI / 360) * camera.aspect;
    camera.updateProjectionMatrix();
    // et en hauteur au téléphone : l'image monte sans pencher la caméra (les murs restent droits)
    if (Math.abs(cam.leve) > 1e-4) { camera.projectionMatrix.elements[9] -= 2 * cam.leve; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); }

    // l'heure
    const P = heure(cam.h);
    S.hVu = P.h;
    soleil.position.copy(P.soleil).multiplyScalar(60).add(soleil.target.position);
    soleil.color.copy(P.lum); soleil.intensity = 1;
    hemi.color.copy(P.ciel); hemi.groundColor.copy(P.sol); hemi.intensity = 1;
    scene.fog.color.copy(P.brume); scene.fog.density = P.dens;
    renderer.toneMappingExposure = P.expo;
    uCiel.uSoleil.value.copy(P.soleil); uCiel.uHaut.value.copy(P.haut); uCiel.uHorizon.value.copy(P.horizon); uCiel.uBrume.value.copy(P.brume);
    uCiel.uLum.value.copy(P.lum).multiplyScalar(0.45); uCiel.uNuages.value = P.nuages; uCiel.uNuageC.value.copy(P.nuageC); uCiel.uNuageO.value.copy(P.nuageO);
    uCiel.uEtoiles.value = P.etoiles; uCiel.uNuit.value = lisse(0.34, 0.5, P.h) * (1 - lisse(0.82, 0.9, P.h)); uCiel.uPhase.value = S.phase == null ? 0.38 : S.phase;
    uVitre.uHaut.value.copy(P.haut); uVitre.uHorizon.value.copy(P.horizon); uVitre.uAmb.value.copy(P.ciel).multiplyScalar(0.55).add(cTmp.copy(P.lum).multiplyScalar(0.08));
    uVitre.uFogC.value.copy(P.brume); uVitre.uFogD.value = P.dens;
    uBrumeSol.uVoile.value = P.voile; uBrumeSol.uC.value.copy(P.brume).lerp(P.horizon, 0.3);
    U.uVent.value = CALME ? 0 : 0.75 - P.nuit * 0.35;
    uLum.uLumDir.value.copy(P.soleil); uLum.uLumC.value.copy(P.lum);

    // les fenêtres : en automatique selon l'heure, ou tenues par la page
    const soir = lisse(0.3, 0.4, P.h) * (1 - lisse(0.74, 0.8, P.h));
    const aube = lisse(0.76, 0.82, P.h) * (1 - lisse(0.9, 0.96, P.h));
    const kL = saut ? 1 : 1 - Math.exp(-dt * 4);
    let change = false;
    for (let i = 0; i < nF; i++) {
      let v = 0;
      const ch = CHAMBRES.indexOf(i);
      if (ch >= 0) {
        if (ch < (S.nbChambres || 3)) v = S.fenAuto === false ? (S.fen && S.fen[ch]) || 0 : Math.max(soir * (0.6 + 0.4 * ((ch * 0.37) % 1 > 0.3 ? 1 : 0)), (S.fen && S.fen[ch]) || 0);
        else v = soir * 0.0;
      } else if (i === CUISINE) v = Math.max(soir, aube);
      else if (i === SEJOUR) v = soir * 0.9;
      else if (FEN[i].bas) v = soir * (i % 3 === 0 ? 0.8 : 0);
      const nv = mel(lumF[i], v, kL);
      if (Math.abs(nv - lumF[i]) > 0.0005) { lumF[i] = nv; aLum.array[i] = nv; change = true; }
      const nuitV = lisse(0.26, 0.4, P.h) * (1 - lisse(0.86, 0.94, P.h)) + 0.15;
      halos[i].material.opacity = lumF[i] * borne(nuitV) * 0.75;
    }
    if (change) aLum.needsUpdate = true;
    // lumières de la nuit : lanterne, guirlande, bougies, flaques de lumière au sol
    const nuitL = lisse(0.24, 0.36, P.h) * (1 - lisse(0.78, 0.84, P.h));
    lanterne.intensity = nuitL * 5; matLampe.emissiveIntensity = nuitL * 6; haloLampe.material.opacity = nuitL * 0.8;
    const guirl = nuitL * (S.page === 'table' || S.page === 'accueil' || S.page === 'autour' ? 1 : 0.85);
    lampeTable.intensity = guirl * 14; matAmpoule.emissiveIntensity = guirl * 2.6;
    halosA.forEach((h2, i) => { h2.material.opacity = guirl * (0.32 + 0.06 * Math.sin(U.uTemps.value * 3 + i)); });
    diner.visible = P.h > 0.12 && P.h < 0.78; matin.visible = P.h >= 0.78 || P.h < 0.02;
    flammes.forEach((f, i) => { if (f.isSprite) f.material.opacity = nuitL * (0.7 + 0.15 * Math.sin(U.uTemps.value * 9 + i)); else f.visible = nuitL > 0.05; });
    uSol.uNuitS.value = nuitL;
    let j = 0;
    for (const ch of CHAMBRES.concat([CUISINE, SEJOUR])) {
      if (j >= LUMS - 2 || ch < 0) continue; const f = FEN[ch];
      if (f.face !== 'av' && f.face !== 'g') continue;
      uSol.uLumPos.value[j].set(f.c.x + f.n.x * (f.bas ? 1.6 : 3.2), f.bas ? 1.5 : 2.2, f.c.z + f.n.z * (f.bas ? 1.6 : 3.2));
      uSol.uLumI.value[j] = lumF[ch] * (f.bas ? 0.9 : 0.35); j++;
    }
    uSol.uLumPos.value[LUMS - 2].set(PX + 1, 2.0, fz + 1.2); uSol.uLumI.value[LUMS - 2] = 0.8;
    uSol.uLumPos.value[LUMS - 1].set(-10.4, 2.6, 8.2); uSol.uLumI.value[LUMS - 1] = guirl * 0.7;

    renderer.render(scene, camera);
    if (!S.pret3d) { S.pret3d = true; if (S.surPret) S.surPret(); }
  }
  taille();
  cibler(); cam.p.copy(cib.p); cam.v.copy(cib.v);
  camera.position.copy(cam.p); camera.lookAt(cam.v);
  const go = () => requestAnimationFrame(image);
  if (renderer.compileAsync) renderer.compileAsync(scene, camera).then(go, go); else go();
  S.scene3d = { FEN, CHAMBRES, forme: FORME, saison: SAISON, profil: PROFIL, jardin: JARDIN && JARDIN.compte };
}
