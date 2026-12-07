// Famille « ongles », DA « Le flacon » (Kazura, 04/12/2026) : la scène 3D, module ES chargé par flacon.js.
// three.js r161 en copie locale, tout est construit en code : aucun modèle, aucune texture téléchargée.
//
// La scène : une vitrine de parfumerie. Un socle de pierre claire sur un fond de studio (cyclorama) dont la couleur
// suit la teinte choisie ; un flacon de vernis en verre épais (section carrée arrondie, superellipse, fond de verre
// très épais) rendu par transmission (réfraction, reflets des softbox) ; à l'intérieur une laque opaque dont la surface
// reste horizontale et vacille quand le flacon tourne ou penche ; un bouchon haut, laqué, qui porte la tige et le
// pinceau ; une goutte qui perle au bout du pinceau ; une capsule (faux ongle) posée sur le socle, que le pinceau
// vernit en trois passages ; deux petits flacons d'autres teintes en arrière-plan. Le nom de l'activité est
// sérigraphié sur le verre.
//
// Le récit suit window.FLACON.p (le chapitre au centre de l'écran, calculé par flacon.js sans lecture de mise en
// page) : 0 accueil, 1 semi-permanent, 2 gel et capsules, 3 nail art, 4 mains et pieds, 5 hygiène, 6 vitrine,
// 7 salon ou domicile, 8 rendez-vous. Le rendu s'arrête quand l'onglet est caché ou que le pied de page couvre tout.
import * as THREE from './js/three.module.min.js';

const F = window.FLACON;
const TEL = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 620;
const hote = document.getElementById('scene');
const lin = (hex) => new THREE.Color().setStyle(hex);          // sRGB vers linéaire
const sat = (x) => Math.min(1, Math.max(0, x));
const lisseP = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const bosse = (a, b, x) => Math.sin(Math.PI * sat((x - a) / (b - a)));
const amortir = (v, cible, k, dt) => v + (cible - v) * (1 - Math.exp(-k * dt));

/* ---------- le moteur ---------- */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
} catch (e) { F.echec && F.echec('webgl'); throw e; }
let ratioMax = TEL ? 1.5 : 2;
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, ratioMax));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
hote.appendChild(renderer.domElement);
renderer.domElement.setAttribute('aria-hidden', 'true');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 80);

/* ---------- l'environnement qui se reflète : un studio et ses softbox ---------- */
function studio() {
  const s = new THREE.Scene();
  const salle = new THREE.Mesh(new THREE.BoxGeometry(24, 14, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.055, 0.052, 0.05), side: THREE.BackSide }));
  salle.position.y = 4; s.add(salle);
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 0.185, 0.17) }));
  sol.rotation.x = -Math.PI / 2; sol.position.y = -2.9; s.add(sol);
  const boite = (l, h, x, y, z, ry, rx, f, teinte = [1, 0.98, 0.95]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(teinte[0] * f, teinte[1] * f, teinte[2] * f), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, 0); s.add(m);
  };
  boite(1.6, 9, -7, 3, 2.5, Math.PI / 2, 0, 9);          // la grande bande à gauche : le reflet vertical sur le verre
  boite(0.7, 9, 7.5, 3, -1.5, -Math.PI / 2, 0, 7);       // la bande fine à droite
  boite(7, 7, 0, 10.5, 0, 0, Math.PI / 2, 3.2);          // le plafond
  boite(10, 2.2, 0, 1.2, 11, Math.PI, 0, 1.3, [1, 0.94, 0.86]); // une lumière chaude de face, basse
  boite(3, 6, -4, 3, -9, 0.4, 0, 2.2);                   // un contre-jour
  return s;
}
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(studio(), 0.035).texture;
pmrem.dispose();

const cle = new THREE.DirectionalLight(0xfff3e6, 1.6);
cle.position.set(-3, 5, 3.5); scene.add(cle);
const contre = new THREE.DirectionalLight(0xffffff, 0.9);
contre.position.set(2.5, 3, -4); scene.add(contre);

/* ---------- les couleurs du site (suivent la teinte) ---------- */
const U = {
  uFond: { value: new THREE.Color() }, uFondHaut: { value: new THREE.Color() }, uSpot: { value: new THREE.Color() },
  uLaque: { value: new THREE.Color() }, uOmbre: { value: new THREE.Color() }, uTemps: { value: 0 },
};

/* ---------- le fond de studio (cyclorama) : sa couleur rejoint exactement celle de la page ---------- */
function cyclorama() {
  const prof = [];
  for (let z = 14; z >= -3; z -= 1) prof.push([-0.62, z]);
  for (let i = 1; i <= 16; i++) { const a = (i / 16) * Math.PI / 2; prof.push([-0.62 + 3 * (1 - Math.cos(a)), -3 - 3 * Math.sin(a)]); }
  for (let y = 3.4; y <= 16; y += 1.2) prof.push([y, -6]);
  const X = 12, pos = [], idx = [];
  prof.forEach(([y, z]) => { for (let i = 0; i <= X; i++) pos.push(-30 + (60 * i) / X, y, z); });
  for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < X; i++) {
    const a = j * (X + 1) + i, b = a + 1, c = a + X + 1, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec3 uFond; uniform vec3 uFondHaut; uniform vec3 uSpot; varying vec3 vW;
      void main(){
        float h = smoothstep(-0.6, 7.0, vW.y);
        vec3 c = mix(uFond, uFondHaut, h);
        vec2 q = vec2(vW.x * 0.42, vW.y - 1.1 + max(0.0, -vW.z - 3.0) * 0.0);
        float spot = exp(-dot(q, q) * 0.11);
        c = mix(c, uSpot, spot * 0.75);
        float sol = smoothstep(-3.0, 6.0, vW.z) * step(vW.y, -0.5);
        c *= 1.0 - sol * 0.035;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  return new THREE.Mesh(g, m);
}
scene.add(cyclorama());

/* ---------- géométries : le tour à section de superellipse ---------- */
function profil(pts, n) {
  return new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getSpacedPoints(n).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y));
}
function tourCarre(prof, seg, expoDe) {
  const P = prof.length, pos = new Float32Array(P * seg * 3), uv = new Float32Array(P * seg * 2), idx = [];
  for (let i = 0; i < P; i++) {
    const { x: r, y } = prof[i], ex = 2 / expoDe(y, i);
    for (let j = 0; j < seg; j++) {
      const t = (j / seg) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), k = (i * seg + j);
      pos[k * 3] = r * Math.sign(c) * Math.pow(Math.abs(c), ex);
      pos[k * 3 + 1] = y;
      pos[k * 3 + 2] = r * Math.sign(s) * Math.pow(Math.abs(s), ex);
      uv[k * 2] = j / seg; uv[k * 2 + 1] = i / (P - 1);
    }
  }
  for (let i = 0; i < P - 1; i++) for (let j = 0; j < seg; j++) {
    const a = i * seg + j, b = i * seg + ((j + 1) % seg), c = a + seg, d = b + seg;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const N_CORPS = 4.2;
const expoFlacon = (y) => N_CORPS + (2 - N_CORPS) * lisseP(0.74, 0.85, y);
const SEG = TEL ? 56 : 96;
const OUT = [[0, 0], [0.3, 0], [0.37, 0.006], [0.394, 0.03], [0.4, 0.075], [0.4, 0.3], [0.4, 0.5], [0.4, 0.7], [0.396, 0.745], [0.375, 0.78], [0.32, 0.805], [0.22, 0.822], [0.16, 0.836], [0.137, 0.856], [0.13, 0.885], [0.13, 0.95], [0.13, 0.99], [0.126, 1.005], [0.118, 1.01]];
const INN = [[0.09, 1.01], [0.085, 1.0], [0.083, 0.98], [0.083, 0.92], [0.083, 0.875], [0.1, 0.838], [0.2, 0.802], [0.3, 0.783], [0.345, 0.76], [0.357, 0.72], [0.357, 0.5], [0.357, 0.28], [0.35, 0.228], [0.33, 0.203], [0.25, 0.19], [0, 0.19]];
const LAQ = [[0, 0.193], [0.25, 0.193], [0.326, 0.205], [0.346, 0.228], [0.352, 0.28], [0.352, 0.5], [0.352, 0.72], [0.34, 0.757], [0.296, 0.779], [0.2, 0.797], [0.1, 0.832], [0.079, 0.87], [0.079, 0.95]];
const geoVerre = tourCarre([...profil(OUT, TEL ? 80 : 120), ...profil(INN, TEL ? 60 : 90)], SEG, expoFlacon);
const geoLaque = tourCarre(profil(LAQ, TEL ? 60 : 90), SEG, expoFlacon);
const CAP = [[0.12, 0], [0.168, 0], [0.172, 0.008], [0.172, 0.3], [0.172, 0.58], [0.168, 0.604], [0.152, 0.619], [0.09, 0.625], [0, 0.626]];
const geoBouchon = tourCarre(profil(CAP, 50), TEL ? 40 : 64, () => 2.7);

/* ---------- les matières ---------- */
const verre = new THREE.MeshPhysicalMaterial({
  color: 0xffffff, metalness: 0, roughness: 0.03, transmission: 1, thickness: 0.32, ior: 1.5,
  attenuationColor: new THREE.Color(0.88, 0.95, 0.93), attenuationDistance: 1.4, specularIntensity: 1, envMapIntensity: 1.25,
  clearcoat: 0.25, clearcoatRoughness: 0.02,
});

const VUE_OBJET = { value: new THREE.Vector3(0, 0, 1) };
const GLSL_HASH = `
vec4 hash43(vec3 p){ vec4 q = fract(vec4(p.xyzx) * vec4(0.1031, 0.1030, 0.0973, 0.1099)); q += dot(q, q.wzxy + 33.33); return fract((q.xxyz + q.yzzw) * q.zywx); }
float bruit2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  float a = hash43(vec3(i,0.)).x, b = hash43(vec3(i+vec2(1,0),0.)).x, c = hash43(vec3(i+vec2(0,1),0.)).x, d = hash43(vec3(i+vec2(1,1),0.)).x;
  return mix(mix(a,b,f.x), mix(c,d,f.x), f.y); }`;

// La finition commune (laque du flacon, du pinceau, de la goutte, de la capsule)
const FIN = { uPaillettes: { value: 0 }, uVueObjet: VUE_OBJET };
function laque(opts = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color: 0xaa1122, roughness: 0.14, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05,
    iridescence: 0.001, iridescenceIOR: 1.6, iridescenceThicknessRange: [260, 640], sheen: 0.001, sheenColor: new THREE.Color(1, 1, 1), sheenRoughness: 0.35,
    side: opts.coupe ? THREE.DoubleSide : THREE.FrontSide,
  });
  m.userData.u = { uPlan: { value: new THREE.Vector4(0, 1, 0, 0.62) }, uNormSurf: { value: new THREE.Vector3(0, 1, 0) } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, m.userData.u, opts.fin || FIN);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoc = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vLoc; uniform vec4 uPlan; uniform vec3 uNormSurf; uniform float uPaillettes; uniform vec3 uVueObjet;
${GLSL_HASH}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
${opts.coupe ? 'if (dot(vLoc, uPlan.xyz) > uPlan.w) discard;' : ''}`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
${opts.coupe ? 'if (!gl_FrontFacing) { normal = normalize(uNormSurf); nonPerturbedNormal = normal; }' : ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{
  vec3 cel = floor(vLoc * 240.0);
  vec4 h = hash43(cel);
  vec3 g = normalize(h.xyz - 0.5);
  float eclat = step(0.8, h.w) * pow(max(dot(g, uVueObjet), 0.0), 30.0);
  float fin = step(0.7, hash43(cel + 7.1).x) * 0.05;
  totalEmissiveRadiance += (eclat * 3.2 + fin) * uPaillettes * mix(vec3(1.0, 0.93, 0.82), diffuseColor.rgb * 2.0 + 0.3, 0.35);
}`);
  };
  return m;
}
const laqueFlacon = laque({ coupe: true });
const laquePinceau = laque();
laqueFlacon.envMapIntensity = 0.7; laquePinceau.envMapIntensity = 0.8;

const bouchonMat = new THREE.MeshPhysicalMaterial({ color: 0x0c0b0c, roughness: 0.22, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04 });
if (F.bouchon === 'or') { bouchonMat.color.set(0xc6a165); bouchonMat.metalness = 1; bouchonMat.roughness = 0.27; bouchonMat.clearcoat = 0.35; }
else if (F.bouchon === 'ivoire') { bouchonMat.color.set(0xeee6d9); bouchonMat.roughness = 0.3; }
const tigeMat = new THREE.MeshPhysicalMaterial({ color: 0xf3efe8, roughness: 0.35, metalness: 0, transmission: 0 });
const socleMat = new THREE.MeshPhysicalMaterial({ color: 0xf1ebe3, roughness: 0.42, metalness: 0, clearcoat: 0.4, clearcoatRoughness: 0.2 });

/* ---------- le socle et les ombres ---------- */
const socle = new THREE.Mesh(tourCarre(profil([[0, -0.62], [1.62, -0.62], [1.62, -0.3], [1.62, -0.03], [1.605, -0.004], [1.58, 0], [0.8, 0], [0, 0]], 40), TEL ? 64 : 120, () => 2), socleMat);
scene.add(socle);

function decal(taille, frag, additif) {
  const m = new THREE.ShaderMaterial({
    uniforms: Object.assign({ uForce: { value: 1 } }, U), transparent: true, depthWrite: false,
    blending: additif ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 uOmbre; uniform vec3 uLaque; uniform float uForce; varying vec2 vP; ${frag}`,
  });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(taille, taille), m);
  p.rotation.x = -Math.PI / 2; p.renderOrder = 1;
  return p;
}
// l'ombre du flacon : un cœur dense au contact et une ombre douce poussée à l'opposé de la lumière
const ombreFlacon = decal(2.6, `void main(){
  vec2 p = vP; vec2 q = p - vec2(0.16, 0.12);
  float coeur = exp(-pow(length(p) / 0.43, 8.0) * 1.2) * 0.42;
  float douce = exp(-dot(q * vec2(0.9, 1.2), q * vec2(0.9, 1.2)) * 4.2) * 0.3;
  float a = (coeur + douce) * uForce;
  gl_FragColor = vec4(uOmbre, a);
  #include <colorspace_fragment>
}`);
ombreFlacon.position.y = 0.0015;
// la lumière qui traverse la laque et le fond de verre : une tache colorée et un éclat (caustique)
const caustique = decal(2.6, `void main(){
  vec2 q = vP - vec2(0.42, 0.36);
  float tache = exp(-dot(q * vec2(1.0, 1.5), q * vec2(1.0, 1.5)) * 9.0);
  vec2 r = vP - vec2(0.5, 0.42);
  float eclat = exp(-dot(r * vec2(1.3, 2.4), r * vec2(1.3, 2.4)) * 55.0);
  vec3 c = uLaque * tache * 0.22 + vec3(1.0, 0.97, 0.92) * eclat * 0.08;
  gl_FragColor = vec4(c * uForce, 1.0);
  #include <colorspace_fragment>
}`, true);
caustique.position.y = 0.002;
scene.add(ombreFlacon, caustique);

/* ---------- le flacon ---------- */
// pivot : le flacon bascule sur l'arête droite de son fond (chapitre 1), puis tourne sur lui-même
const pivot = new THREE.Group();
const flacon = new THREE.Group();
pivot.add(flacon); scene.add(pivot);
const verreMesh = new THREE.Mesh(geoVerre, verre);
const laqueMesh = new THREE.Mesh(geoLaque, laqueFlacon);
laqueMesh.renderOrder = 0;
flacon.add(laqueMesh, verreMesh);

// le bouchon, la tige, le pinceau, la goutte : un groupe à part (il quitte le flacon)
const bouchon = new THREE.Group();
const bouchonMesh = new THREE.Mesh(geoBouchon, bouchonMat);
const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.012, 0.45, 14), tigeMat);
tige.position.y = -0.225;
const geoPoils = new THREE.LatheGeometry(profil([[0.012, 0], [0.024, -0.028], [0.029, -0.075], [0.026, -0.125], [0.014, -0.16], [0.0, -0.167]], 24), TEL ? 18 : 28);
geoPoils.scale(1.55, 1, 0.42); geoPoils.translate(0, -0.45, 0);
const pinceau = new THREE.Mesh(geoPoils, laquePinceau);
const geoGoutte = new THREE.LatheGeometry(profil([[0.004, 0.006], [0.007, -0.004], [0.016, -0.022], [0.024, -0.04], [0.023, -0.054], [0.013, -0.063], [0.0, -0.066]], 30), 28);
const goutte = new THREE.Mesh(geoGoutte, laquePinceau);
goutte.position.y = -0.612;
bouchon.add(bouchonMesh, tige, pinceau, goutte);
scene.add(bouchon);

/* ---------- la capsule (faux ongle) posée sur le socle ---------- */
function geoCapsule() {
  const NU = 44, NV = 22, L = 0.36, W = 0.072, E = 0.007;
  const larg = (u) => W * (0.9 + 0.1 * Math.sin(Math.min(u / 0.4, 1) * Math.PI / 2)) * (u < 0.42 ? 1 : Math.pow(Math.max(0, 1 - Math.pow((u - 0.42) / 0.58, 2)), 0.55));
  const haut = (u, v) => 0.024 * (1 - v * v) + 0.01 * Math.sin(u * Math.PI * 0.85);
  const pos = [], uv = [], idx = [];
  const sommet = (u, v, dessous) => { const w = larg(u); pos.push(u * L, haut(u, v) - (dessous ? E : 0) + 0.006, v * w); uv.push(u, v * 0.5 + 0.5); };
  for (let d = 0; d < 2; d++) for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) sommet(i / NU, -1 + (2 * j) / NV, d === 1);
  const id = (d, i, j) => d * (NU + 1) * (NV + 1) + i * (NV + 1) + j;
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
    idx.push(id(0, i, j), id(0, i, j + 1), id(0, i + 1, j), id(0, i + 1, j), id(0, i, j + 1), id(0, i + 1, j + 1));
    idx.push(id(1, i, j), id(1, i + 1, j), id(1, i, j + 1), id(1, i + 1, j), id(1, i + 1, j + 1), id(1, i, j + 1));
  }
  for (let i = 0; i < NU; i++) {               // les deux côtés
    idx.push(id(0, i, 0), id(0, i + 1, 0), id(1, i, 0), id(1, i, 0), id(0, i + 1, 0), id(1, i + 1, 0));
    idx.push(id(0, i, NV), id(1, i, NV), id(0, i + 1, NV), id(1, i, NV), id(1, i + 1, NV), id(0, i + 1, NV));
  }
  for (let j = 0; j < NV; j++) idx.push(id(0, 0, j), id(1, 0, j), id(0, 0, j + 1), id(1, 0, j), id(1, 0, j + 1), id(0, 0, j + 1));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  g.userData = { L, larg, haut };
  return g;
}
const geoCap = geoCapsule();
const capU = {
  uCouv: { value: new THREE.Vector3(0, 0, 0) }, uFrench: { value: 0 }, uOr: { value: 0 },
  uNaturel: { value: lin('#f2e4de') }, uNude: { value: lin('#ecc9bf') }, uBlanc: { value: lin('#f7f3ee') }, uRugo: { value: 0.14 },
};
const capMat = new THREE.MeshPhysicalMaterial({
  color: 0xffffff, roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide,
  iridescence: 0.001, iridescenceIOR: 1.6, iridescenceThicknessRange: [260, 640], sheen: 0.001, sheenColor: new THREE.Color(1, 1, 1), sheenRoughness: 0.35,
});
capMat.onBeforeCompile = (sh) => {
  Object.assign(sh.uniforms, capU, FIN, { uLaque: U.uLaque });
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vUvC; varying vec3 vLoc;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvUvC = uv; vLoc = position;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vUvC; varying vec3 vLoc; uniform vec3 uCouv; uniform float uFrench; uniform float uOr; uniform vec3 uNaturel; uniform vec3 uNude;
uniform vec3 uBlanc; uniform vec3 uLaque; uniform float uRugo; uniform float uPaillettes; uniform vec3 uVueObjet;
${GLSL_HASH}
float peint(){
  float u = vUvC.x, v = vUvC.y * 2.0 - 1.0;
  float a = (1.0 - smoothstep(uCouv.x - 0.02, uCouv.x, u)) * (1.0 - smoothstep(0.5, 0.62, abs(v)));
  float b = (1.0 - smoothstep(uCouv.y - 0.02, uCouv.y, u)) * (1.0 - smoothstep(-0.05, 0.08, v));
  float c = (1.0 - smoothstep(uCouv.z - 0.02, uCouv.z, u)) * smoothstep(-0.08, 0.05, v);
  return max(a, max(b, c)) * smoothstep(0.0, 0.035, u);
}
float feuilleOr(){ float n = bruit2(vUvC * vec2(6.0, 3.2) + 3.0) * 0.62 + bruit2(vUvC * vec2(34.0, 19.0)) * 0.26 + bruit2(vUvC * vec2(90.0, 50.0)) * 0.12;
  float f = n;
  float zone = smoothstep(0.5, 0.62, vUvC.x) * (1.0 - smoothstep(0.86, 0.95, vUvC.x)) * (1.0 - smoothstep(0.25, 0.7, abs(vUvC.y * 2.0 - 1.0) - (vUvC.x - 0.5)));
  return smoothstep(0.55, 0.565, f) * zone * uOr; }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
float pe = peint();
float sourire = 0.8 - 0.09 * pow(vUvC.y * 2.0 - 1.0, 2.0);
float bout = smoothstep(sourire - 0.012, sourire + 0.012, vUvC.x);
vec3 frenchC = mix(uNude, (dot(uLaque, vec3(0.3,0.59,0.11)) > 0.6 ? uBlanc : uLaque), bout);
vec3 vernis = mix(uLaque, frenchC, uFrench);
float fo = feuilleOr() * pe;
diffuseColor.rgb = mix(uNaturel, vernis, pe);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.98, 0.76, 0.42), fo);`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = mix(0.32, uRugo, pe); roughnessFactor = mix(roughnessFactor, 0.22, fo);`)
    .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
metalnessFactor = fo;`)
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ vec3 cel = floor(vLoc * 260.0); vec4 h = hash43(cel); vec3 g = normalize(h.xyz - 0.5);
  float eclat = step(0.66, h.w) * pow(max(dot(g, uVueObjet), 0.0), 22.0);
  totalEmissiveRadiance += eclat * 4.0 * uPaillettes * pe * (1.0 - fo) * vec3(1.0, 0.93, 0.84); }`);
};
const capsule = new THREE.Mesh(geoCap, capMat);
capsule.position.set(0.98, 0, 0.5);
capsule.rotation.y = Math.PI - 0.32;
scene.add(capsule);
const ombreCap = decal(0.9, `void main(){ vec2 q = (vP - vec2(0.0, 0.0)) * vec2(2.3, 7.5); float a = exp(-dot(q, q) * 1.0) * 0.28 * uForce; gl_FragColor = vec4(uOmbre, a);
  #include <colorspace_fragment>
}`);
ombreCap.position.set(0.98 - 0.18 * Math.cos(0.32), 0.0015, 0.5 - 0.18 * Math.sin(0.32));
ombreCap.rotation.z = -0.32;
scene.add(ombreCap);

/* ---------- deux petits flacons d'autres teintes, en vitrine ---------- */
const autres = [];
function petitFlacon(x, z, ry, ech) {
  const g = new THREE.Group();
  const lq = laque({ coupe: true, fin: { uPaillettes: { value: 0 }, uVueObjet: VUE_OBJET } });
  const m1 = new THREE.Mesh(geoLaque, lq), m2 = new THREE.Mesh(geoVerre, verre), m3 = new THREE.Mesh(geoBouchon, bouchonMat);
  m3.position.y = 0.86;
  g.add(m1, m2, m3); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(ech);
  scene.add(g);
  autres.push({ g, lq });
  return g;
}
petitFlacon(-1.0, -0.82, 0.5, 0.7);
petitFlacon(0.86, -0.98, -0.35, 0.62);
// leurs ombres
for (const a of autres) {
  const o = decal(2.6 * a.g.scale.x, `void main(){ vec2 p = vP / ${a.g.scale.x.toFixed(3)}; vec2 q = p - vec2(0.16, 0.12);
    float coeur = exp(-pow(length(p) / 0.43, 8.0) * 1.2) * 0.38; float douce = exp(-dot(q, q) * 4.2) * 0.26;
    gl_FragColor = vec4(uOmbre, (coeur + douce) * uForce);
    #include <colorspace_fragment>
  }`);
  o.position.set(a.g.position.x, 0.0012, a.g.position.z); scene.add(o);
}

/* ---------- le nom sérigraphié sur le verre ---------- */
let serigraphie = null;
function dessinerNom(clair) {
  const L = 1024, H = 660, c = document.createElement('canvas'); c.width = L; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = clair ? '#fbf8f2' : '#1c1517';
  const titre = F.policeTitre || 'Georgia', texte = F.policeTexte || 'sans-serif';
  const mots = (F.nom || '').toUpperCase().split(/\s+/).filter(Boolean);
  // une ou deux lignes, la taille s'ajuste à la largeur du verre
  let lignes = [mots.join(' ')];
  g.font = `400 100px "${titre}"`;
  if (g.measureText(lignes[0]).width > L * 0.86 * 1.25 && mots.length > 1) {
    let best = null;
    for (let k = 1; k < mots.length; k++) {
      const a = mots.slice(0, k).join(' '), b = mots.slice(k).join(' ');
      const w = Math.max(g.measureText(a).width, g.measureText(b).width);
      if (!best || w < best.w) best = { w, l: [a, b] };
    }
    lignes = best.l;
  }
  const esp = 0.08;
  const larg = (t, px) => { g.font = `400 ${px}px "${titre}"`; return g.measureText(t).width + t.length * px * esp; };
  let px = 150;
  for (const t of lignes) px = Math.min(px, (L * 0.84) / (larg(t, 100) / 100));
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = `400 ${px}px "${titre}"`; g.letterSpacing = `${px * esp}px`;
  const hautT = px * 1.05 * lignes.length;
  let y = H * 0.48 - hautT / 2 + px * 0.82;
  for (const t of lignes) { g.fillText(t, L / 2 + px * esp / 2, y); y += px * 1.08; }
  g.fillRect(L / 2 - 60, y - px * 0.55, 120, 3);
  const pt = 34; g.font = `500 ${pt}px "${texte}"`; g.letterSpacing = `${pt * 0.42}px`;
  g.fillText((F.ville || '').toUpperCase(), L / 2 + pt * 0.21, y + 6);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}
function poserSerigraphie() {
  const NX = 24, NY = 6, x0 = -0.31, x1 = 0.31, y0 = 0.24, y1 = 0.6, r = 0.4, n = N_CORPS;
  const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0, NX, NY);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i) + (y0 + y1) / 2;
    const z = r * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / r, n)), 1 / n) + 0.0022;
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.38, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  serigraphie = new THREE.Mesh(g, m); serigraphie.renderOrder = 3;
  flacon.add(serigraphie);
}
poserSerigraphie();
let encreClaire = null;
function majSerigraphie(clair) {
  if (encreClaire === clair && serigraphie.material.map) return;
  encreClaire = clair;
  const t = dessinerNom(clair), m = serigraphie.material;
  if (m.map) m.map.dispose();
  m.map = t; m.color.set(0xffffff);
  m.emissive.set(clair ? 0x242220 : 0x000000); m.emissiveMap = clair ? t : null; m.needsUpdate = true;
}

/* ---------- teintes et finitions : transitions douces ---------- */
const T = { laque: lin(F.teinte.hex), fond: lin(F.couleurs.fond), cible: null, fondCible: null, t: 1 };
const fin = { rugo: 0.14, cc: 1, irid: 0.001, sheen: 0.001, pail: 0, french: 0 };
const FINITIONS = {
  brillant: { rugo: 0.12, cc: 1, irid: 0.001, sheen: 0.001, pail: 0, french: 0 },
  mat: { rugo: 0.6, cc: 0.001, irid: 0.001, sheen: 0.25, pail: 0, french: 0 },
  paillete: { rugo: 0.2, cc: 1, irid: 0.001, sheen: 0.001, pail: 1, french: 0 },
  nacre: { rugo: 0.22, cc: 1, irid: 1, sheen: 0.7, pail: 0, french: 0 },
  french: { rugo: 0.12, cc: 1, irid: 0.001, sheen: 0.001, pail: 0, french: 1 },
};
function appliquerCouleurs() {
  const L = T.laque, fd = T.fond;
  for (const m of [laqueFlacon, laquePinceau]) m.color.copy(L);
  U.uLaque.value.copy(L);
  U.uFond.value.copy(fd);
  U.uFondHaut.value.copy(fd).lerp(new THREE.Color(1, 1, 1), 0.18);
  U.uSpot.value.copy(fd).lerp(new THREE.Color(1, 1, 1), 0.55);
  U.uOmbre.value.copy(fd).multiplyScalar(0.18).lerp(L, 0.18);
  socleMat.color.copy(fd).lerp(L, 0.05).lerp(new THREE.Color(1, 1, 1), 0.12);
}
function appliquerFinition() {
  for (const m of [laqueFlacon, laquePinceau, capMat]) {
    m.roughness = fin.rugo; m.clearcoat = fin.cc; m.iridescence = fin.irid; m.sheen = fin.sheen;
  }
  laqueFlacon.roughness = Math.min(fin.rugo, 0.3);   // dans le flacon, même une laque mate reste liquide et luisante
  capU.uRugo.value = fin.rugo; capU.uFrench.value = fin.french; FIN.uPaillettes.value = fin.pail;
}
appliquerCouleurs(); appliquerFinition();
// les deux petits flacons : deux autres teintes du nuancier
for (let i = 0; i < autres.length; i++) {
  const h = (F.voisines && F.voisines[i]) || '#c9a7a0';
  autres[i].lq.color.copy(lin(h));
  autres[i].lq.userData.u.uPlan.value.set(0, 1, 0, 0.6);
}

/* ---------- chorégraphie ---------- */
// poses de caméra par chapitre : cible, distance, élévation, azimut, décalage de l'image (large et portrait)
const POSES = [
  { c: [0.05, 0.7, 0], d: 4.7, el: 0.1, az: 0.0, l: [0.42, 0.02], p: [0, 0.3] },
  { c: [0, 0.95, 0], d: 3.7, el: 0.16, az: -0.3, l: [-0.42, 0], p: [0, 0.34] },
  { c: [0.62, 0.3, 0.3], d: 4.1, el: 0.5, az: 0.38, l: [0.42, 0], p: [0, 0.3] },
  { c: [0.82, 0.04, 0.45], d: 0.98, el: 0.66, az: -0.05, l: [-0.4, 0], p: [0, 0.32] },
  { c: [0.15, 0.62, 0], d: 5.3, el: 0.08, az: -0.62, l: [0.45, 0], p: [0, 0.3] },
  { c: [0.05, 0.4, 0.05], d: 4.4, el: 1.12, az: 0.85, l: [-0.45, 0], p: [0, 0.3] },
  { c: [0.0, 0.62, -0.1], d: 6.2, el: 0.14, az: 0.0, l: [0, 0.0], p: [0, 0.3] },
  { c: [0, 0.86, 0], d: 3.7, el: -0.02, az: -0.28, l: [0.45, 0], p: [0, 0.32] },
  { c: [0.42, 0.5, 0.25], d: 3.6, el: 0.26, az: 0.2, l: [0.45, 0], p: [0, 0.32] },
];
if (F.disposition === 'b') POSES[0] = { c: [0.05, 0.62, 0], d: 7.2, el: 0.1, az: 0.0, l: [0, -0.5], p: [0, 0.3] };
const cam = { cx: 0, cy: 0.7, cz: 0, d: 4.7, el: 0.1, az: 0, sx: 0.42, sy: 0, init: false };

function poseCamera(p, portrait) {
  const k = Math.max(0, Math.min(POSES.length - 1, Math.floor(p))), k2 = Math.min(POSES.length - 1, k + 1);
  const w = lisseP(0.22, 0.78, p - k), A = POSES[k], B = POSES[k2];
  const m = (a, b) => a + (b - a) * w;
  const sa = portrait ? A.p : A.l, sb = portrait ? B.p : B.l;
  return { cx: m(A.c[0], B.c[0]), cy: m(A.c[1], B.c[1]), cz: m(A.c[2], B.c[2]), d: m(A.d, B.d) * (portrait ? 1.18 : 1), el: m(A.el, B.el), az: m(A.az, B.az), sx: m(sa[0], sb[0]), sy: m(sa[1], sb[1]) };
}

// le pinceau sur la capsule : repère local de la capsule
const L_CAP = geoCap.userData.L;
const surCapsule = (u, v, lev) => {
  const w = geoCap.userData.larg(u) * v;
  const p = new THREE.Vector3(u * L_CAP, geoCap.userData.haut(u, v) + 0.006 + 0.0035 + lev, w);
  return p.applyMatrix4(capsule.matrixWorld);
};
const qPeinture = new THREE.Quaternion();
const vTmp = new THREE.Vector3(), qTmp = new THREE.Quaternion(), qTmp2 = new THREE.Quaternion(), eTmp = new THREE.Euler();
const BOUT = 0.617;                                   // de l'origine du bouchon au bout du pinceau

function etatBouchon(p, yawFlacon, pivotM) {
  // fermé : sur le col ; dévissé (0,5 à 0,85) ; sorti (0,8 à 1) ; vers la capsule (1,35 à 1,62) ; trois passages
  // (1,62 à 2,32) ; retour (2,42 à 2,8) ; revissé (2,8 à 3,1)
  const devis = lisseP(0.5, 0.85, p) - lisseP(2.8, 3.1, p);
  const sortie = lisseP(0.8, 1.0, p) - lisseP(2.62, 2.8, p);
  const posFerme = new THREE.Vector3(0, 0.86 + 0.045 * devis + 0.78 * sortie, 0).applyMatrix4(pivotM);
  const qFerme = new THREE.Quaternion().setFromRotationMatrix(pivotM).multiply(qTmp.setFromEuler(eTmp.set(0, -devis * Math.PI * 3.2, 0)));
  // direction du manche pendant la peinture : derrière et au-dessus du mouvement
  const qCap = capsule.quaternion;
  const manche = new THREE.Vector3(-0.62, 0.78, 0).normalize().applyQuaternion(qCap);
  qPeinture.setFromUnitVectors(new THREE.Vector3(0, 1, 0), manche);
  const aller = lisseP(1.35, 1.62, p) - lisseP(2.42, 2.66, p);
  if (aller <= 0.0001) return { pos: posFerme, q: qFerme, couv: null };
  // le passage en cours
  const PASS = [[1.62, 1.86, 0], [1.86, 2.09, -0.55], [2.09, 2.32, 0.55]];
  let u = 0.03, v = 0, lev = 0.06;
  const couv = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    const [a, b, vv] = PASS[i], t = sat((p - a) / (b - a));
    if (p >= a) {
      v = vv;
      const des = lisseP(0, 0.14, t), glis = lisseP(0.12, 0.86, t), rem = lisseP(0.86, 1, t);
      u = 0.03 + 0.95 * glis; lev = 0.06 * (1 - des) + 0.07 * rem;
      couv[i] = 0.03 + 0.97 * glis;
    }
  }
  if (p >= 2.32) { lev = 0.07 + 0.1 * lisseP(2.32, 2.42, p); u = 0.98; }
  const bout = surCapsule(u, v, lev);
  const posPeint = bout.clone().add(manche.clone().multiplyScalar(BOUT));
  // un arc entre le col et la capsule
  const pos = posFerme.clone().lerp(posPeint, aller); pos.y += Math.sin(aller * Math.PI) * 0.28;
  const q = qFerme.clone().slerp(qPeinture, aller);
  return { pos, q, couv };
}

/* ---------- l'interaction : tourner le flacon du doigt ---------- */
let yawUtil = 0, vitUtil = 0, tire = null;
const toile = renderer.domElement;
toile.style.touchAction = 'pan-y';
toile.addEventListener('pointerdown', (e) => { tire = { x: e.clientX, t: performance.now() }; toile.setPointerCapture(e.pointerId); });
toile.addEventListener('pointermove', (e) => {
  if (!tire) return;
  const dx = e.clientX - tire.x, now = performance.now();
  yawUtil += dx * 0.011; vitUtil = (dx * 0.011) / Math.max(0.008, (now - tire.t) / 1000);
  tire.x = e.clientX; tire.t = now;
});
const lacher = () => { tire = null; };
toile.addEventListener('pointerup', lacher); toile.addEventListener('pointercancel', lacher);

/* ---------- la boucle ---------- */
let largeur = 0, hauteur = 0, portrait = false;
function taille() {
  const l = hote.clientWidth || innerWidth, h = hote.clientHeight || innerHeight;
  if (l === largeur && h === hauteur) return;
  largeur = l; hauteur = h; portrait = l / h < 1.05;
  renderer.setSize(l, h, false);
  camera.aspect = l / h;
}
addEventListener('resize', taille); taille();

let pS = F.p || 0, tPrec = performance.now(), temps = 0, yawPrec = 0, tiltPrec = 0;
const vague = { x: 0, z: 0, vx: 0, vz: 0 };
let mesures = [], qualiteFaite = false, premier = true, actif = true;

function image(now) {
  requestAnimationFrame(image);
  if (F.abandon) { actif = false; return; }
  if (!actif || document.hidden || F.horsVue) { tPrec = now; return; }
  const dt = Math.min(0.05, (now - tPrec) / 1000); tPrec = now; temps += dt;
  if (!qualiteFaite && !premier) {
    mesures.push(dt);
    if (mesures.length > 90) {
      qualiteFaite = true;
      const moy = mesures.slice(20).reduce((a, b) => a + b, 0) / (mesures.length - 20);
      if (moy > 0.026 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); largeur = 0; taille(); }
    }
  }
  U.uTemps.value = temps;

  // le chapitre (lissé), ou l'ouverture (F.intro.t, de 0 à 1, pilotée par flacon.js) : le flacon fermé, de face,
  // exactement là où le chargement l'a dessiné, puis la caméra recule jusqu'à l'accueil
  let p = F.p || 0, intro = null;
  if (F.intro && F.intro.t != null) {
    if (F.intro.t < 1) { intro = F.intro.t; pS = p; }
    else F.intro.t = null;
  }
  if (intro === null) pS = amortir(pS, p, 4.5, dt);

  // teinte et finition
  if (F.teinte.hex !== T.hexVu) {
    T.hexVu = F.teinte.hex; T.cible = lin(F.teinte.hex); T.fondCible = lin(F.couleurs.fond); T.depart = T.laque.clone(); T.fondDepart = T.fond.clone(); T.t = 0;
    majSerigraphie(F.teinte.lum < 0.5);
  }
  if (T.t < 1) {
    T.t = Math.min(1, T.t + dt / 0.7); const e = lisseP(0, 1, T.t);
    T.laque.copy(T.depart).lerp(T.cible, e); T.fond.copy(T.fondDepart).lerp(T.fondCible, e); appliquerCouleurs();
  }
  const cf = FINITIONS[F.finition] || FINITIONS.brillant;
  let bouge = false;
  for (const k in cf) { const v = amortir(fin[k], cf[k], 6, dt); if (Math.abs(v - fin[k]) > 1e-4) { fin[k] = v; bouge = true; } else fin[k] = cf[k]; }
  if (bouge) appliquerFinition();

  // le flacon : balancement au repos, quart de tour au chapitre 1, bascule, tours plus loin
  const ferme = 1 - (lisseP(0.45, 0.6, pS) - lisseP(3.0, 3.2, pS));
  if (!tire) { vitUtil *= Math.exp(-dt * 3); yawUtil += vitUtil * dt; }
  const yaw = 0.24 * Math.sin(temps * 0.33) * ferme * (intro === null ? 1 : lisseP(0.3, 1, intro)) + (Math.PI / 2) * lisseP(0.05, 0.5, pS) - (Math.PI / 2) * lisseP(3.1, 3.9, pS)
    + 0.9 * lisseP(4.2, 4.8, pS) - 0.9 * lisseP(5.3, 5.9, pS) + 0.5 * lisseP(6.2, 6.8, pS) - 0.5 * lisseP(7.2, 7.8, pS) + yawUtil;
  const tilt = -0.27 * bosse(0.06, 0.5, pS);
  pivot.position.set(0.4, 0, 0); pivot.rotation.set(0, 0, tilt);
  flacon.position.set(-0.4, 0, 0); flacon.rotation.set(0, yaw, 0);
  pivot.updateMatrixWorld(true);
  capsule.updateMatrixWorld(true);

  // la laque reste horizontale et vacille : ressort entraîné par la rotation et la bascule
  const dYaw = (yaw - yawPrec) / Math.max(dt, 1e-3), dTilt = (tilt - tiltPrec) / Math.max(dt, 1e-3);
  yawPrec = yaw; tiltPrec = tilt;
  const kx = -dTilt * 0.1 + Math.sin(yaw * 3) * dYaw * 0.012, kz = dYaw * 0.02;
  vague.vx += (60 * (kx - vague.x) - 3.2 * vague.vx) * dt; vague.vz += (60 * (kz - vague.z) - 3.2 * vague.vz) * dt;
  vague.x = Math.max(-0.35, Math.min(0.35, vague.x + vague.vx * dt)); vague.z = Math.max(-0.35, Math.min(0.35, vague.z + vague.vz * dt));
  const nMonde = vTmp.set(vague.x, 1, vague.z).normalize();
  const inv = new THREE.Matrix4().copy(flacon.matrixWorld).invert();
  const nObj = nMonde.clone().transformDirection(inv);
  laqueFlacon.userData.u.uPlan.value.set(nObj.x, nObj.y, nObj.z, nObj.y * 0.62);
  laqueFlacon.userData.u.uNormSurf.value.copy(nMonde).transformDirection(camera.matrixWorldInverse);
  // la direction de la caméra dans le repère du flacon (éclats des paillettes)
  VUE_OBJET.value.copy(camera.position).applyMatrix4(inv).sub(vTmp.set(0, 0.5, 0)).normalize();

  // bouchon, pinceau, goutte, capsule
  const b = etatBouchon(pS, yaw, flacon.matrixWorld);
  bouchon.position.copy(b.pos); bouchon.quaternion.copy(b.q);
  const croit = lisseP(0.92, 1.12, pS) * (1 - lisseP(1.58, 1.68, pS));
  const g = croit * (1 + 0.07 * Math.sin(temps * 4.2));
  goutte.scale.set(Math.max(0.001, 0.75 + 0.25 * croit), Math.max(0.001, g * (1 + 0.25 * lisseP(1.1, 1.4, pS))), Math.max(0.001, 0.75 + 0.25 * croit));
  goutte.visible = croit > 0.01;
  const pinceauVisible = pS > 0.7 && pS < 2.95;
  tige.visible = pinceau.visible = pinceauVisible;
  if (b.couv) capU.uCouv.value.set(b.couv[0], b.couv[1], b.couv[2]);
  if (pS >= 2.32) capU.uCouv.value.set(1.02, 1.02, 1.02);
  if (pS < 1.6) capU.uCouv.value.set(0, 0, 0);
  // au rendez-vous, la capsule est toujours vernie (le visiteur y voit sa finition)
  if (pS > 2.32 || F.finitionChoisie) capU.uCouv.value.set(1.02, 1.02, 1.02);
  capU.uOr.value = lisseP(2.62, 3.05, pS) * (1 - lisseP(3.6, 4.0, pS));
  VUE_OBJET.value.normalize();

  // la lumière : plus blanche et plus haute pour l'hygiène
  const blanc = bosse(4.45, 5.55, pS);
  renderer.toneMappingExposure = 1.05 + 0.12 * blanc;
  cle.intensity = 1.6 + 0.6 * blanc;
  ombreFlacon.material.uniforms.uForce.value = 1 - 0.5 * sat(Math.abs(tilt) * 3);
  ombreFlacon.position.x = -tilt * 0.4;

  // la caméra
  let cible = poseCamera(pS, portrait);
  if (intro !== null && F.introPose) {
    // pendant l'ouverture : la caméra du dessin (de face, flacon au centre), puis elle recule et se cale sur l'accueil
    const e = lisseP(0.14, 1, intro), S = { cx: 0, cy: F.introPose.cy, cz: 0, d: F.introPose.d, el: 0, az: 0, sx: 0, sy: 0 };
    for (const c in cible) cible[c] = S[c] + (cible[c] - S[c]) * e;
  }
  const k = cam.init ? 5 : 1000;
  for (const c in cible) cam[c] = amortir(cam[c], cible[c], k, cam.init ? dt : 1);
  cam.init = true;
  const fov = portrait ? Math.min(52, 2 * Math.atan(Math.tan((30 * Math.PI) / 360) * 1.35 / camera.aspect) * 180 / Math.PI) : 30;
  if (Math.abs(camera.fov - fov) > 0.01) camera.fov = fov;
  camera.position.set(cam.cx + cam.d * Math.cos(cam.el) * Math.sin(cam.az), cam.cy + cam.d * Math.sin(cam.el), cam.cz + cam.d * Math.cos(cam.el) * Math.cos(cam.az));
  camera.lookAt(cam.cx, cam.cy, cam.cz);
  camera.updateProjectionMatrix();
  camera.projectionMatrix.elements[8] = -cam.sx;
  camera.projectionMatrix.elements[9] = -cam.sy;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

  renderer.render(scene, camera);
  if (premier) { premier = false; F.pret = true; F.surPret && F.surPret(); }
}

// la sérigraphie attend les polices (la toile dessine le nom avec la police du site)
const polices = document.fonts ? Promise.race([
  Promise.all([document.fonts.load(`400 100px "${F.policeTitre}"`), document.fonts.load(`500 30px "${F.policeTexte}"`)]),
  new Promise((ok) => setTimeout(ok, 1500)),
]) : Promise.resolve();
polices.then(() => { encreClaire = null; majSerigraphie(F.teinte.lum < 0.5); }).catch(() => majSerigraphie(F.teinte.lum < 0.5));
majSerigraphie(F.teinte.lum < 0.5);
requestAnimationFrame(image);
addEventListener('pagehide', () => { actif = false; });
