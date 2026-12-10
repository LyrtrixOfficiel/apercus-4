// Famille « esthétique », DA « La matière » (archétype 3D, Kazura, 05/12/2026) : la scène, module ES chargé par matiere.js.
// three.js r161 en copie locale. Tout est construit en code : aucun modèle, aucune texture, aucune image téléchargée.
//
// La scène : le plan de soin d'une cabine, une longue dalle de pierre polie (basalte, jade, porphyre, ardoise ou albâtre)
// sous une seule grande lumière douce, celle d'une fenêtre placée derrière, en hauteur. Sur la pierre, comme une nature
// morte, la matière de chaque soin : la goutte de sérum qui tombe dans sa flaque et la crème fouettée (visage), la poudre
// pressée et ses nuances étalées (regard et maquillage), le ruban de cire tiède qui coule de la spatule (épilation), la
// flaque d'huile dorée, les pierres et le sucre du gommage (corps), le baume marqué d'un geste du doigt (mains et pieds),
// et le bon cadeau imprimé posé au bout de la dalle.
//
// Le récit suit window.MATIERE.p (la partie au centre de l'écran, calculée par matiere.js sans lecture de mise en page) :
// chaque partie du site a sa prise de vue (MATIERE.parties), la caméra tient la prise puis glisse vers la suivante.
// Glisser sur la pierre y étale la matière la plus proche (« faire l'essai »), que la pierre boit ensuite.
// Le rendu s'arrête quand l'onglet est caché ou que MATIERE.visible est faux (pied de page à l'écran).
import * as THREE from './js/three.module.min.js';

const M = window.MATIERE;
const TEL = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 620;
const hote = document.getElementById('scene');
const lin = (hex) => new THREE.Color().setStyle(hex);
const sat = (x) => Math.min(1, Math.max(0, x));
const lisse = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const amortir = (v, c, k, dt) => v + (c - v) * (1 - Math.exp(-k * dt));
const alea = (() => { let s = 1234567; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

/* ---------- le moteur ---------- */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) { M.echec && M.echec('webgl'); throw e; }
let ratioMax = TEL ? 1.5 : 2;
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, ratioMax));
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.0001;
const OMBRES = !TEL;
if (OMBRES) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
hote.appendChild(renderer.domElement);
renderer.domElement.setAttribute('aria-hidden', 'true');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 90);

/* ---------- les pierres (une par prospect) ---------- */
// kind : 0 basalte moucheté, 1 marbre veiné, 2 porphyre (cristaux), 3 ardoise en lits
const PIERRES = {
  basalte: { fond: '#151312', base: '#2b2926', v1: '#45403a', v2: '#141210', kind: 0, rough: 0.2, chaud: 1, expo: 1.05 },
  jade: { fond: '#0d1a16', base: '#1d3a31', v1: '#7fa894', v2: '#d7e2d6', kind: 1, rough: 0.16, chaud: 0, expo: 1.05 },
  porphyre: { fond: '#1a0c0f', base: '#4b1d25', v1: '#c79a97', v2: '#24090d', kind: 2, rough: 0.18, chaud: 1, expo: 1.08 },
  ardoise: { fond: '#10151b', base: '#2b3540', v1: '#3d4957', v2: '#1b222b', kind: 3, rough: 0.34, chaud: 0, expo: 1.1 },
  albatre: { fond: '#ece4dc', base: '#e6dbd0', v1: '#c7a58a', v2: '#f6efe8', kind: 1, rough: 0.14, chaud: 1, expo: 0.92 },
};
const P = PIERRES[M.pierre] || PIERRES.basalte;
const CLAIR = M.pierre === 'albatre';
scene.fog = new THREE.Fog(lin(P.fond), 14, 34);

/* ---------- la lumière : une grande fenêtre derrière, en hauteur (environnement + une directionnelle) ---------- */
function studio() {
  const s = new THREE.Scene();
  const f = CLAIR ? 0.5 : 0.03;
  const salle = new THREE.Mesh(new THREE.BoxGeometry(40, 20, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(f, f * 0.96, f * 0.92), side: THREE.BackSide }));
  salle.position.y = 6; s.add(salle);
  const t = P.chaud ? [1, 0.93, 0.84] : [0.93, 0.97, 1];
  const boite = (l, h, x, y, z, ry, rx, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(t[0] * k, t[1] * k, t[2] * k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, 0); s.add(m);
  };
  boite(13, 3.6, -3, 3.8, -13.5, 0, 0.28, 4.2);         // la fenêtre : un grand rectangle derrière, assez bas (son reflet reste au fond, jamais sous le sujet)
  boite(2.2, 8, 13, 4, -2, -Math.PI / 2, 0, 2.2);    // une bande fine à droite, pour un liseré sur les liquides
  boite(18, 10, 0, 13, 0, 0, Math.PI / 2, CLAIR ? 2.4 : 0.9); // le plafond, très doux
  boite(20, 3, 0, 1, 14, Math.PI, 0, CLAIR ? 1.6 : 0.32);     // un retour faible de face
  return s;
}
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(studio(), 0.04).texture;
pmrem.dispose();

const soleil = new THREE.DirectionalLight(P.chaud ? 0xfff0de : 0xf2f7ff, CLAIR ? 1.6 : 2.4);
soleil.position.set(-3, 4.4, -8.5); // lumière rasante : ombres longues, reflet repoussé vers le fond
scene.add(soleil); scene.add(soleil.target);
if (OMBRES) {
  soleil.castShadow = true;
  soleil.shadow.mapSize.set(2048, 2048);
  const c = soleil.shadow.camera; c.left = -12; c.right = 12; c.top = 6; c.bottom = -6; c.near = 1; c.far = 24;
  soleil.shadow.bias = -0.0004; soleil.shadow.normalBias = 0.02; soleil.shadow.radius = 4;
}

/* ---------- petites aides de matière ---------- */
const BRUIT = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float b2(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), u.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), u.x), u.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * b2(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }
`;
function physique(o) { return new THREE.MeshPhysicalMaterial(o); }

/* ---------- la dalle de pierre ---------- */
const DALLE = { x0: -9, x1: 10.6, z0: -2.3, z1: 2.3, ep: 0.42 };
const DL = DALLE.x1 - DALLE.x0, DP = DALLE.z1 - DALLE.z0;
// la couche « essai » : ce qu'on étale sur la pierre (fixe : les nuances déjà posées ; vive : les gestes du visiteur)
const EL = TEL ? 1024 : 2048, EH = Math.round(EL * DP / DL);
function toile() { const c = document.createElement('canvas'); c.width = EL; c.height = EH; return c; }
const toileFixe = toile(), toileVive = toile();
const ctxF = toileFixe.getContext('2d'), ctxV = toileVive.getContext('2d');
const texF = new THREE.CanvasTexture(toileFixe), texV = new THREE.CanvasTexture(toileVive);
[texF, texV].forEach((t) => { t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; });
const enPx = (x, z) => [(x - DALLE.x0) / DL * EL, (z - DALLE.z0) / DP * EH];
const ECH = EL / DL; // pixels par unité

const uDalle = {
  uBase: { value: lin(P.base) }, uV1: { value: lin(P.v1) }, uV2: { value: lin(P.v2) }, uKind: { value: P.kind },
  uFixe: { value: texF }, uVive: { value: texV }, uZone: { value: new THREE.Vector4(DALLE.x0, DALLE.z0, DL, DP) },
  uTexel: { value: new THREE.Vector2(1 / EL, 1 / EH) },
};
const matDalle = physique({ color: 0xffffff, roughness: P.rough + 0.18, metalness: 0, clearcoat: CLAIR ? 0.12 : 0.14, clearcoatRoughness: 0.35, specularIntensity: 0.28, envMapIntensity: 0.4 });
matDalle.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, uDalle);
  s.vertexShader = 'varying vec3 vPosM;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vPosM = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  s.fragmentShader = 'varying vec3 vPosM;\nuniform vec3 uBase, uV1, uV2; uniform float uKind; uniform sampler2D uFixe, uVive; uniform vec4 uZone; uniform vec2 uTexel;\n' + BRUIT +
    `vec4 essai(vec2 uv){ vec4 a = texture2D(uFixe, uv), b = texture2D(uVive, uv); vec3 c = mix(a.rgb, b.rgb, b.a / max(0.001, a.a * (1.0 - b.a) + b.a)); return vec4(c, max(a.a, b.a)); }
    float hEssai(vec2 uv){ return texture2D(uFixe, uv).a + texture2D(uVive, uv).a; }\n` +
    s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 q = vPosM.xz + vec2(vPosM.y * 0.7, -vPosM.y * 0.9);
        float n = fbm(q * 0.9), n2 = fbm(q * 3.1 + 4.0), g = h21(floor(q * 260.0));
        vec3 pierre = uBase;
        if (uKind < 0.5) {            // basalte : grain serré et quelques cristaux
          pierre = mix(uBase, uV1, smoothstep(0.35, 0.8, n2) * 0.55);
          pierre = mix(pierre, uV2, smoothstep(0.55, 0.9, n) * 0.5);
          pierre += (g - 0.5) * 0.035;
        } else if (uKind < 1.5) {     // marbre : veines fines qui ondulent
          float w = fbm(q * 0.3 + vec2(n * 1.1, 0.0));
          float s1 = abs(sin((q.x * 0.7 + q.y * 1.3) + w * 4.6));
          float s2 = abs(sin((q.x * 0.35 - q.y * 1.0) + w * 3.4 + 2.0));
          float fil = smoothstep(0.3, 0.6, fbm(q * 0.45 + 3.0));
          float v = (1.0 - smoothstep(0.0, 0.03, s1)) * fil;
          float vh = (1.0 - smoothstep(0.0, 0.22, s1)) * fil;
          float v2 = 1.0 - smoothstep(0.0, 0.12, s2);
          pierre = mix(uBase, uV1, smoothstep(0.45, 0.95, n) * 0.16);
          pierre = mix(pierre, uV1, v2 * 0.2 + vh * 0.18);
          pierre = mix(pierre, uV2, v * 0.7);
          pierre += (g - 0.5) * 0.012;
        } else if (uKind < 2.5) {     // porphyre : fond profond, petits cristaux clairs
          pierre = mix(uBase, uV2, smoothstep(0.3, 0.9, n) * 0.6);
          vec2 cq = q * 42.0 + n2 * 2.0, ci = floor(cq), cf = fract(cq);
          vec2 co = vec2(h21(ci + 3.1), h21(ci + 7.7)) * 0.6 + 0.2;
          float c = (1.0 - smoothstep(0.06, 0.16, length(cf - co))) * step(0.86, h21(ci));
          vec2 dq = q * 17.0 + 9.0, di = floor(dq), df = fract(dq);
          vec2 dO = vec2(h21(di + 1.7), h21(di + 5.3)) * 0.5 + 0.25;
          float c2 = (1.0 - smoothstep(0.05, 0.13, length(df - dO))) * step(0.93, h21(di));
          pierre = mix(pierre, uV1, c * 0.6 + c2 * 0.45);
        } else {                      // ardoise : lits fins
          float l = fbm(vec2(q.x * 0.25, q.y * 9.0 + n * 3.0));
          pierre = mix(uV2, uV1, smoothstep(0.3, 0.75, l));
          pierre = mix(pierre, uBase, 0.5) + (g - 0.5) * 0.025;
        }
        vec2 uvE = vec2((vPosM.x - uZone.x) / uZone.z, (vPosM.z - uZone.y) / uZone.w);
        vec4 E = essai(uvE);
        float dessus = step(0.0, vPosM.y - 0.0 + 0.001) * step(0.0, uvE.x) * step(uvE.x, 1.0);
        E.a *= dessus;
        diffuseColor.rgb = mix(pierre, E.rgb, E.a);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor * (0.8 + 0.5 * n2), 0.5, E.a);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (dessus > 0.5) {
          float hx = hEssai(uvE + vec2(uTexel.x * 2.0, 0.0)) - hEssai(uvE - vec2(uTexel.x * 2.0, 0.0));
          float hz = hEssai(uvE + vec2(0.0, uTexel.y * 2.0)) - hEssai(uvE - vec2(0.0, uTexel.y * 2.0));
          normal = normalize(normal + (viewMatrix * vec4(-hx * 0.9, 0.0, -hz * 0.9, 0.0)).xyz);
        }`);
};
matDalle.customProgramCacheKey = () => 'dalle-matiere';

function dalleGeo() {
  const r = 0.16, l = DL, p = DP, sh = new THREE.Shape();
  sh.moveTo(-l / 2 + r, -p / 2); sh.lineTo(l / 2 - r, -p / 2); sh.quadraticCurveTo(l / 2, -p / 2, l / 2, -p / 2 + r);
  sh.lineTo(l / 2, p / 2 - r); sh.quadraticCurveTo(l / 2, p / 2, l / 2 - r, p / 2); sh.lineTo(-l / 2 + r, p / 2);
  sh.quadraticCurveTo(-l / 2, p / 2, -l / 2, p / 2 - r); sh.lineTo(-l / 2, -p / 2 + r); sh.quadraticCurveTo(-l / 2, -p / 2, -l / 2 + r, -p / 2);
  const g = new THREE.ExtrudeGeometry(sh, { depth: DALLE.ep - 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4, curveSegments: 8 });
  g.rotateX(Math.PI / 2); // l'extrusion part vers -y : le dessus est à y = 0
  g.translate((DALLE.x0 + DALLE.x1) / 2, -0.03, (DALLE.z0 + DALLE.z1) / 2);
  return g;
}
const dalle = new THREE.Mesh(dalleGeo(), matDalle);
dalle.receiveShadow = OMBRES;
scene.add(dalle);

/* ---------- ombres de contact (douces, sous chaque objet) ---------- */
const texOmbre = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.45, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
})();
function ombre(x, z, rx, rz, o = 0.55) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texOmbre, transparent: true, opacity: CLAIR ? o * 0.6 : o, depthWrite: false, color: 0x000000 }));
  m.rotation.x = -Math.PI / 2; m.scale.set(rx * 2, rz * 2, 1); m.position.set(x, 0.003, z); m.renderOrder = 1; scene.add(m); return m;
}

/* ---------- les liquides ---------- */
function liquide(couleur, att, dist, o = {}) {
  if (TEL) return physique(Object.assign({ color: lin(couleur), roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, opacity: o.opacite || 0.78, ior: 1.4, specularIntensity: 1 }, o.tel || {}));
  return physique(Object.assign({ color: 0xffffff, roughness: 0.04, metalness: 0, transmission: 1, thickness: o.ep || 0.35, ior: o.ior || 1.4,
    attenuationColor: lin(att), attenuationDistance: dist, specularIntensity: 1, clearcoat: 0.6, clearcoatRoughness: 0.05 }, o.plus || {}));
}
// une flaque posée (profil de goutte posée) : rayon R, hauteur h
function flaqueGeo(R, h, seg) {
  const pts = [new THREE.Vector2(0, 0.001), new THREE.Vector2(R * 0.985, 0.001)];
  for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI / 2; pts.push(new THREE.Vector2(R * (0.985 - 0.06 * (1 - Math.cos(a))) , h * 0.55 * Math.sin(a))); }
  for (let i = 1; i <= 14; i++) { const t = i / 14, x = R * 0.925 * (1 - t); pts.push(new THREE.Vector2(x, h * (0.55 + 0.45 * Math.pow(1 - Math.pow(x / (R * 0.925), 2), 0.35)))); }
  return new THREE.LatheGeometry(pts, seg || (TEL ? 40 : 72));
}
// les rides d'une goutte qui tombe dans une flaque
function rides(mat, R, h, cle) {
  const u = { uT: { value: 9 }, uA: { value: 0 } };
  const avant = mat.onBeforeCompile;
  mat.onBeforeCompile = (s) => {
    avant && avant(s);
    Object.assign(s.uniforms, u);
    s.vertexShader = 'uniform float uT, uA;\n' + s.vertexShader
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        float rr = length(position.xz), dessusR = smoothstep(${(h * 0.5).toFixed(4)}, ${(h * 0.9).toFixed(4)}, position.y);
        float bordR = 1.0 - smoothstep(${(R * 0.62).toFixed(4)}, ${(R * 0.9).toFixed(4)}, rr);
        float fr = rr * 34.0 - uT * 7.0, envR = uA * exp(-uT * 1.4) * smoothstep(-0.6, 0.0, uT * 7.0 - rr * 34.0) * dessusR * bordR;
        float wR = envR * sin(fr) * 0.012;
        vec2 dirR = rr > 0.0001 ? position.xz / rr : vec2(0.0);
        objectNormal = normalize(objectNormal - vec3(dirR.x, 0.0, dirR.y) * envR * cos(fr) * 0.4);`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.y += wR;');
  };
  mat.customProgramCacheKey = () => cle;
  return u;
}
// une goutte qui tombe (forme de larme)
function larmeGeo(r) {
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI, y = -Math.cos(a) * r;
    let x = Math.sin(a) * r;
    const yy = y > 0 ? y * 1.9 : y;
    if (y > 0) x *= Math.pow(1 - y / r, 0.75) * (1 - 0.15 * (y / r));
    pts.push(new THREE.Vector2(Math.max(0, x), yy));
  }
  return new THREE.LatheGeometry(pts, 24);
}

/* ---------- 1. le visage : sérum et crème ---------- */
const ST = { visage: -6.4, regard: -3.1, cire: 0.15, huile: 3.35, baume: 6.45, cadeau: 9.1 };
const grVisage = new THREE.Group(); scene.add(grVisage);
const matSerum = liquide('#f3d9a8', '#f2c46e', 0.9, { ep: 0.12, ior: 1.38 });
const ridesSerum = rides(matSerum, 0.62, 0.05, 'flaque-serum');
const flaqueSerum = new THREE.Mesh(flaqueGeo(0.62, 0.05), matSerum);
flaqueSerum.position.set(ST.visage - 0.75, 0, 0.45); grVisage.add(flaqueSerum);
ombre(ST.visage - 0.75, 0.45, 0.7, 0.7, 0.18);
const perle = new THREE.Mesh(flaqueGeo(0.2, 0.16, 48), liquide('#f3d9a8', '#f2c46e', 0.5, { ep: 0.3, ior: 1.38 }));
perle.position.set(ST.visage - 1.45, 0, 1.05); grVisage.add(perle);
const perle2 = new THREE.Mesh(flaqueGeo(0.11, 0.09, 36), perle.material);
perle2.position.set(ST.visage - 0.15, 0, 1.25); grVisage.add(perle2);
const goutte = new THREE.Mesh(larmeGeo(0.075), liquide('#f3d9a8', '#f2c46e', 0.5, { ep: 0.15, ior: 1.38 }));
goutte.visible = false; scene.add(goutte);

// la crème fouettée : un cône strié qui s'enroule vers la pointe
function cremeGeo(R0, H) {
  const U = TEL ? 48 : 96, V = TEL ? 36 : 72, pos = [], idx = [];
  for (let j = 0; j <= V; j++) {
    const v = j / V;
    const y = H * (1 - Math.pow(1 - v, 1.25));
    let rb = R0 * Math.pow(1 - v, 0.8) * (1 + 0.22 * Math.exp(-v * 14));
    const a = 0.16 * Math.sqrt(1 - v) * lisse(0.0, 0.06, v);
    const cx = 0.22 * R0 * Math.pow(lisse(0.55, 1, v), 1.6) * Math.cos(v * 5.5), cz = 0.22 * R0 * Math.pow(lisse(0.55, 1, v), 1.6) * Math.sin(v * 5.5);
    for (let i = 0; i < U; i++) {
      const u = (i / U) * Math.PI * 2;
      const r = rb * (1 + a * Math.sin(7 * u + v * 11) + 0.035 * Math.sin(19 * u - v * 23) * (1 - v));
      pos.push(cx + Math.cos(u) * r, y + (j === 0 ? 0.0 : 0) - (1 - v) * 0.0, cz + Math.sin(u) * r);
    }
  }
  pos.push(0, H * 1.012, 0); // la pointe
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) {
    const a = j * U + i, b = j * U + (i + 1) % U, c = (j + 1) * U + i, d = (j + 1) * U + (i + 1) % U;
    idx.push(a, c, b, b, c, d);
  }
  const top = (V + 1) * U;
  for (let i = 0; i < U; i++) idx.push(V * U + i, top, V * U + (i + 1) % U);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const teinteCreme = CLAIR ? '#fbf6ef' : '#f4ece1';
const matCreme = physique({ color: lin(teinteCreme), roughness: 0.38, clearcoat: 0.45, clearcoatRoughness: 0.3, sheen: 0.6, sheenColor: lin('#fff6ea'), sheenRoughness: 0.5, specularIntensity: 0.5 });
const creme = new THREE.Mesh(cremeGeo(0.44, 0.6), matCreme);
creme.position.set(ST.visage + 0.55, 0, -0.35); creme.rotation.y = 0.6; creme.castShadow = OMBRES; grVisage.add(creme);
ombre(ST.visage + 0.55, -0.35, 0.62, 0.62, 0.6);

/* ---------- 2. le regard et le teint : la poudre pressée ---------- */
const grRegard = new THREE.Group(); scene.add(grRegard);
const matMetal = new THREE.MeshStandardMaterial({ color: lin('#c9ab7f'), metalness: 1, roughness: 0.22 });
const godet = new THREE.Mesh(new THREE.LatheGeometry([
  new THREE.Vector2(0, 0.0), new THREE.Vector2(0.42, 0.0), new THREE.Vector2(0.445, 0.012), new THREE.Vector2(0.45, 0.07), new THREE.Vector2(0.44, 0.085),
  new THREE.Vector2(0.425, 0.08), new THREE.Vector2(0.42, 0.04), new THREE.Vector2(0.0, 0.04)], TEL ? 40 : 80), matMetal);
godet.position.set(ST.regard - 0.35, 0, -0.35); godet.castShadow = OMBRES; grRegard.add(godet);
ombre(ST.regard - 0.35, -0.35, 0.6, 0.6, 0.6);
// la poudre : un disque pressé dont un quartier s'est effrité
function poudreGeo(R) {
  const NR = TEL ? 28 : 56, NA = TEL ? 72 : 144, pos = [], idx = [];
  pos.push(0, 0.075, 0);
  for (let i = 1; i <= NR; i++) {
    const r = (i / NR) * R;
    for (let k = 0; k < NA; k++) {
      const a = (k / NA) * Math.PI * 2;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      let y = 0.075 + 0.0025 * Math.sin(r * 90) * (1 - i / NR * 0.3);             // le motif pressé, en ondes
      const ang = Math.atan2(z, x), creux = lisse(0.55, 0.15, Math.abs(ang - 0.6)) * lisse(0.05, 0.25, r);
      y -= creux * (0.028 + 0.012 * Math.sin(x * 60) * Math.cos(z * 55));         // le quartier effrité
      if (i === NR) y = 0.072;
      pos.push(x, y, z);
    }
  }
  for (let k = 0; k < NA; k++) idx.push(0, 1 + (k + 1) % NA, 1 + k);
  for (let i = 0; i < NR - 1; i++) for (let k = 0; k < NA; k++) {
    const a = 1 + i * NA + k, b = 1 + i * NA + (k + 1) % NA, c = a + NA, d = b + NA;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const teintePoudre = M.poudre || '#c98b76';
const matPoudre = physique({ color: lin(teintePoudre), roughness: 0.92, sheen: 1, sheenColor: lin('#ffe9df'), sheenRoughness: 0.8, specularIntensity: 0.2 });
const poudre = new THREE.Mesh(poudreGeo(0.42), matPoudre); poudre.position.copy(godet.position); grRegard.add(poudre);
// les miettes et le petit tas de poudre libre
const miettes = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.03, 0), matPoudre, 16);
{
  const o = new THREE.Object3D();
  for (let i = 0; i < 16; i++) {
    const a = 0.2 + alea() * 0.9, r = 0.5 + alea() * 0.35;
    o.position.set(godet.position.x + Math.cos(a) * r, 0.012 + alea() * 0.01, godet.position.z + Math.sin(a) * r);
    o.rotation.set(alea() * 3, alea() * 3, alea() * 3); const s = 0.5 + alea() * 0.9; o.scale.set(s, s * 0.7, s); o.updateMatrix(); miettes.setMatrixAt(i, o.matrix);
  }
  miettes.castShadow = OMBRES; grRegard.add(miettes);
}
// un pinceau posé : manche laqué, virole, touffe
{
  const pin = new THREE.Group();
  const manche = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.022, 1.1, 24), physique({ color: lin(CLAIR ? '#2a201c' : '#1a1715'), roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 }));
  manche.rotation.z = Math.PI / 2; manche.position.x = 0.55; pin.add(manche);
  const virole = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.26, 24), matMetal); virole.rotation.z = Math.PI / 2; virole.position.x = -0.12; pin.add(virole);
  const touffe = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), physique({ color: lin('#d9c2a8'), roughness: 0.95, sheen: 1, sheenColor: lin('#fff1e4') }));
  touffe.scale.set(2.0, 0.85, 0.95); touffe.position.x = -0.36; pin.add(touffe);
  pin.position.set(ST.regard + 0.35, 0.04, -0.95); pin.rotation.set(0, 0.35, 0.04);
  pin.traverse((o) => { if (o.isMesh) o.castShadow = OMBRES; }); grRegard.add(pin);
  ombre(ST.regard + 0.35, -0.95, 0.85, 0.16, 0.5);
}

/* ---------- 3. l'épilation : la cire tiède qui coule de la spatule ---------- */
const grCire = new THREE.Group(); scene.add(grCire);
const matCire = liquide('#d99a3a', '#c98a24', 0.55, { ep: 0.5, ior: 1.46, opacite: 0.9, plus: { roughness: 0.12 }, tel: { roughness: 0.12 } });
const flaqueCire = new THREE.Mesh(flaqueGeo(0.5, 0.07), matCire);
flaqueCire.position.set(ST.cire + 0.05, 0, 0.35); grCire.add(flaqueCire);
ombre(ST.cire + 0.05, 0.35, 0.58, 0.58, 0.25);
// la spatule de bois
{
  const sh = new THREE.Shape(), L = 1.5, w = 0.1;
  sh.moveTo(-L / 2, -w); sh.lineTo(L / 2, -w); sh.absarc(L / 2, 0, w, -Math.PI / 2, Math.PI / 2, false); sh.lineTo(-L / 2, w); sh.absarc(-L / 2, 0, w, Math.PI / 2, Math.PI * 1.5, false);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 16 });
  g.translate(0, 0, -0.01); g.rotateX(Math.PI / 2);
  const bois = physique({ color: lin('#c7a27a'), roughness: 0.68, sheen: 0.3 });
  bois.onBeforeCompile = (s) => {
    s.vertexShader = 'varying vec3 vPl;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPl = position;');
    s.fragmentShader = 'varying vec3 vPl;\n' + BRUIT + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float fil = fbm(vec2(vPl.x * 2.0, vPl.z * 60.0 + fbm(vPl.xz * 3.0) * 4.0));
      diffuseColor.rgb *= 0.82 + 0.3 * fil;`);
  };
  bois.customProgramCacheKey = () => 'bois-spatule';
  const spatule = new THREE.Mesh(g, bois);
  spatule.position.set(ST.cire + 0.55, 1.12, 0.1); spatule.rotation.set(0.12, -0.35, -0.42);
  spatule.castShadow = OMBRES; grCire.add(spatule);
  spatule.updateMatrixWorld();
  // la cire qui nappe le bout de la spatule
  const nappe = new THREE.Mesh(new THREE.SphereGeometry(0.1, 32, 16), matCire); nappe.scale.set(1.6, 0.45, 1.2);
  nappe.position.set(-L / 2 + 0.05, -0.01, 0); spatule.add(nappe);
}
// le ruban : un tube qui s'amincit en tombant puis s'enroule dans la flaque
const ruban = (() => {
  const x0 = ST.cire + 0.05, z0 = 0.35, pts = [];
  const haut = new THREE.Vector3(ST.cire - 0.12, 0.82, 0.38);
  pts.push(haut, new THREE.Vector3(x0 - 0.06, 0.6, z0 + 0.03), new THREE.Vector3(x0 - 0.02, 0.36, z0 + 0.01), new THREE.Vector3(x0, 0.16, z0));
  for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2.4, r = 0.05 + 0.03 * i / 14; pts.push(new THREE.Vector3(x0 + Math.cos(a) * r, 0.1 - i * 0.0028, z0 + Math.sin(a) * r)); }
  const courbe = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const g = new THREE.TubeGeometry(courbe, TEL ? 120 : 220, 0.034, TEL ? 10 : 16, false);
  const m = matCire.clone();
  const u = { uT: { value: 0 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float sR = uv.x;
      float fin = mix(1.25, 0.42, smoothstep(0.0, 0.32, sR)) + smoothstep(0.34, 0.6, sR) * 0.75;
      float onde = 1.0 + 0.16 * sin(sR * 70.0 - uT * 5.0) * smoothstep(0.02, 0.1, sR) * (1.0 - smoothstep(0.3, 0.4, sR));
      transformed += normal * 0.034 * (fin * onde - 1.0);`);
  };
  m.customProgramCacheKey = () => 'ruban-cire';
  const t = new THREE.Mesh(g, m); grCire.add(t);
  return u;
})();

/* ---------- 4. le corps : l'huile, les pierres, le sucre ---------- */
const grHuile = new THREE.Group(); scene.add(grHuile);
const matHuile = liquide('#e2b552', '#d99a1c', 0.7, { ep: 0.06, ior: 1.47, opacite: 0.7, plus: { iridescence: 0.35, iridescenceIOR: 1.35, iridescenceThicknessRange: [200, 600] } });
const ridesHuile = rides(matHuile, 0.72, 0.04, 'flaque-huile');
const flaqueHuile = new THREE.Mesh(flaqueGeo(0.72, 0.04), matHuile);
flaqueHuile.scale.set(1.25, 1, 0.85); flaqueHuile.position.set(ST.huile - 0.55, 0, 0.55); grHuile.add(flaqueHuile);
ombre(ST.huile - 0.55, 0.55, 0.9, 0.62, 0.12);
const goutteHuile = new THREE.Mesh(larmeGeo(0.07), liquide('#e2b552', '#d99a1c', 0.5, { ep: 0.1, ior: 1.47 }));
goutteHuile.visible = false; scene.add(goutteHuile);
function galetGeo(seed) {
  const g = new THREE.SphereGeometry(0.42, TEL ? 40 : 72, TEL ? 24 : 40), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 + 0.05 * Math.sin(v.x * 7 + seed) * Math.cos(v.z * 6 - seed) + 0.03 * Math.sin(v.y * 11 + seed * 2);
    v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
}
const matGalet = physique({ color: lin('#1c1b1a'), roughness: 0.5, clearcoat: 0.7, clearcoatRoughness: 0.25, specularIntensity: 0.6 });
matGalet.onBeforeCompile = (s) => {
  s.vertexShader = 'varying vec3 vPl;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPl = position;');
  s.fragmentShader = 'varying vec3 vPl;\n' + BRUIT + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    diffuseColor.rgb *= 0.75 + 0.5 * fbm(vPl.xz * 9.0 + vPl.y * 4.0);`);
};
matGalet.customProgramCacheKey = () => 'galet';
[[ST.huile + 0.55, -0.45, 1, 0.3, 1], [ST.huile + 1.25, 0.15, 0.78, -0.5, 2], [ST.huile + 0.95, -0.95, 0.62, 1.2, 3]].forEach(([x, z, s, ry, seed]) => {
  const g = new THREE.Mesh(galetGeo(seed), matGalet); g.scale.set(s, s * 0.42, s * 0.72); g.position.set(x, 0.42 * s * 0.42 * 0.92, z); g.rotation.y = ry;
  g.castShadow = OMBRES; grHuile.add(g); ombre(x, z, 0.5 * s, 0.4 * s, 0.6);
});
// le sucre du gommage : un petit tas de grains
{
  const n = TEL ? 160 : 320;
  const sucre = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.022, 0), physique({ color: lin('#fbf8f3'), emissive: lin('#3a3632'), roughness: 0.18, clearcoat: 1, specularIntensity: 1, sheen: 0.4 }), n);
  const o = new THREE.Object3D(), cx = ST.huile - 0.35, cz = -0.75;
  for (let i = 0; i < n; i++) {
    const r = Math.pow(alea(), 0.7) * 0.42, a = alea() * Math.PI * 2;
    const y = Math.max(0.01, 0.13 * Math.pow(1 - r / 0.42, 1.6) * (0.6 + alea() * 0.6));
    o.position.set(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r * 0.8);
    o.rotation.set(alea() * 6, alea() * 6, alea() * 6); const s = 0.7 + alea() * 0.8; o.scale.setScalar(s); o.updateMatrix(); sucre.setMatrixAt(i, o.matrix);
  }
  sucre.castShadow = OMBRES; grHuile.add(sucre); ombre(cx, cz, 0.5, 0.42, 0.45);
}

/* ---------- 5. les mains et les pieds : le baume marqué d'un geste ---------- */
const grBaume = new THREE.Group(); scene.add(grBaume);
const matCoupelle = physique({ color: lin(CLAIR ? '#d9cbbd' : '#e9e1d6'), roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.12 });
const coupelle = new THREE.Mesh(new THREE.LatheGeometry([
  new THREE.Vector2(0, 0.0), new THREE.Vector2(0.5, 0.0), new THREE.Vector2(0.6, 0.03), new THREE.Vector2(0.68, 0.12), new THREE.Vector2(0.7, 0.17),
  new THREE.Vector2(0.67, 0.18), new THREE.Vector2(0.62, 0.13), new THREE.Vector2(0.55, 0.08), new THREE.Vector2(0.0, 0.07)], TEL ? 48 : 96), matCoupelle);
coupelle.position.set(ST.baume, 0, 0); coupelle.castShadow = OMBRES; coupelle.receiveShadow = OMBRES; grBaume.add(coupelle);
ombre(ST.baume, 0, 0.85, 0.85, 0.6);
function baumeGeo(R) {
  const NR = TEL ? 30 : 64, NA = TEL ? 72 : 160, pos = [], idx = [];
  const sillon = (x, z) => { // distance à la trace du doigt (un arc)
    let best = 9;
    for (let i = 0; i <= 24; i++) { const t = i / 24, px = -0.36 + 0.66 * t, pz = -0.05 + 0.18 * Math.sin(t * Math.PI) - 0.1 * t; best = Math.min(best, Math.hypot(x - px, z - pz)); }
    return best;
  };
  pos.push(0, 0.12, 0);
  for (let i = 1; i <= NR; i++) {
    const r = (i / NR) * R;
    for (let k = 0; k < NA; k++) {
      const a = (k / NA) * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r, d = sillon(x, z);
      let y = 0.12 + 0.008 * Math.sin(a * 3 + r * 9) - 0.034 * Math.exp(-(d * d) / (0.09 * 0.09)) + 0.012 * Math.exp(-Math.pow((d - 0.12) / 0.04, 2));
      y -= 0.02 * Math.pow(i / NR, 6);
      pos.push(x, y, z);
    }
  }
  for (let k = 0; k < NA; k++) idx.push(0, 1 + (k + 1) % NA, 1 + k);
  for (let i = 0; i < NR - 1; i++) for (let k = 0; k < NA; k++) { const a = 1 + i * NA + k, b = 1 + i * NA + (k + 1) % NA; idx.push(a, b, a + NA, b, b + NA, a + NA); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const baume = new THREE.Mesh(baumeGeo(0.6), physique({ color: lin('#efdcb4'), roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.2, sheen: 0.5, sheenColor: lin('#fff3d8') }));
baume.position.copy(coupelle.position); grBaume.add(baume);
// un peu de baume étalé à côté et une petite cuillère de bois
{
  const sp = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.75, 6, 16), physique({ color: lin('#b89068'), roughness: 0.7 }));
  sp.rotation.set(0, 0.5, Math.PI / 2); sp.position.set(ST.baume + 0.95, 0.035, 0.55); sp.castShadow = OMBRES; grBaume.add(sp);
  ombre(ST.baume + 0.95, 0.55, 0.5, 0.12, 0.5);
}

/* ---------- 6. le bon cadeau : une carte épaisse, imprimée en direct ---------- */
const toileCarte = document.createElement('canvas'); toileCarte.width = 1400; toileCarte.height = 880;
const texCarte = new THREE.CanvasTexture(toileCarte); texCarte.colorSpace = THREE.SRGBColorSpace; texCarte.anisotropy = 8;
const papier = lin(M.papier || '#f2ebe1');
const matCarte = physique({ color: 0xffffff, map: texCarte, bumpMap: texCarte, bumpScale: -0.6, roughness: 0.82, sheen: 0.3 });
const matTranche = physique({ color: papier, roughness: 0.85 });
const carte = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.022, 1.0), [matTranche, matTranche, matCarte, matTranche, matTranche, matTranche]);
carte.position.set(ST.cadeau, 0.012, 0.1); carte.rotation.y = 0.14; carte.castShadow = OMBRES; carte.receiveShadow = OMBRES; scene.add(carte);
ombre(ST.cadeau, 0.1, 0.95, 0.65, 0.5);
// un ruban de satin posé en travers de la carte
{
  const r = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.006, 1.08), physique({ color: lin(M.ruban || '#8f3b2c'), roughness: 0.3, sheen: 1, sheenColor: lin('#ffd9c8'), sheenRoughness: 0.3 }));
  r.position.set(ST.cadeau + 0.45, 0.026, 0.1); r.rotation.y = 0.14; r.castShadow = OMBRES; scene.add(r);
}
let carteV = -1;
function dessinerCarte() {
  const c = toileCarte.getContext('2d'), W = toileCarte.width, H = toileCarte.height, D = M.carte || {};
  c.fillStyle = M.papier || '#f2ebe1'; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(60,40,30,0.55)'; c.lineWidth = 3; c.strokeRect(46, 46, W - 92, H - 92);
  c.lineWidth = 1.2; c.strokeRect(62, 62, W - 124, H - 124);
  c.fillStyle = '#3a2a22'; c.textAlign = 'center';
  const titre = M.policeTitre || 'serif', corps = M.policeCorps || 'sans-serif', mono = M.policeMono || 'monospace';
  c.font = '500 30px ' + mono; c.fillText('B O N   C A D E A U', W / 2, 150);
  const nom = D.nom || '';
  let t = 86; c.font = t + 'px ' + titre; while (c.measureText(nom).width > W - 240 && t > 40) { t -= 4; c.font = t + 'px ' + titre; }
  c.fillText(nom, W / 2, 260);
  c.font = '34px ' + corps; c.fillStyle = '#5b463b';
  const l1 = D.soin || 'Un soin de votre choix';
  c.fillText(l1, W / 2, 380);
  c.font = '40px ' + corps; c.fillStyle = '#3a2a22';
  c.fillText(D.pour ? 'Pour ' + D.pour : 'Pour une personne qui compte', W / 2, 480);
  c.font = '30px ' + corps; c.fillStyle = '#5b463b';
  c.fillText(D.de ? 'De la part de ' + D.de : 'De la part de quelqu’un qui l’aime', W / 2, 540);
  if (D.mot) {
    c.font = 'italic 30px ' + titre; const mots = String(D.mot).split(/\s+/); let ligne = '', y = 630, n = 0;
    for (const w of mots) { const essai = ligne ? ligne + ' ' + w : w; if (c.measureText(essai).width > W - 320) { c.fillText(ligne, W / 2, y); y += 40; ligne = w; n++; if (n > 2) break; } else ligne = essai; }
    if (n <= 2) c.fillText(ligne, W / 2, y);
  }
  c.font = '24px ' + mono; c.fillStyle = 'rgba(58,42,34,0.75)';
  c.fillText((D.occasion || '').toUpperCase().split('').join(' '), W / 2, H - 110);
  texCarte.needsUpdate = true;
}

/* ---------- les lueurs du rendez-vous (sous les matières choisies) ---------- */
const texLueur = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.35, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
})();
const LUEURS = {};
Object.entries({ visage: [ST.visage, 0.2, 2.2], regard: [ST.regard, -0.2, 2.0], cire: [ST.cire, 0.3, 1.8], huile: [ST.huile, 0, 2.4], baume: [ST.baume, 0, 1.9] }).forEach(([k, [x, z, s]]) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: texLueur, color: lin(M.accent || '#d9a066'), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.006, z); m.renderOrder = 2; scene.add(m); LUEURS[k] = m;
});

/* ---------- la poussière dans la lumière ---------- */
const poussiere = (() => {
  const n = TEL ? 140 : 320, pos = new Float32Array(n * 3), ph = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos[i * 3] = DALLE.x0 + alea() * DL; pos[i * 3 + 1] = 0.2 + alea() * 2.6; pos[i * 3 + 2] = -2.4 + alea() * 4.4; ph[i] = alea() * 100; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
  const u = { uT: { value: 0 }, uPx: { value: 1 }, uC: { value: lin(CLAIR ? '#ffffff' : '#ffe8cc') }, uO: { value: CLAIR ? 0.0 : 0.5 } };
  const m = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float uT, uPx; attribute float ph; varying float vA;
      void main(){ vec3 p = position; p.x += sin(uT * 0.05 + ph) * 0.35; p.y += sin(uT * 0.07 + ph * 1.3) * 0.25; p.z += cos(uT * 0.04 + ph * 0.7) * 0.3;
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        vA = (0.4 + 0.6 * sin(uT * 0.3 + ph * 3.0) * 0.5 + 0.3) * smoothstep(18.0, 4.0, -mv.z);
        gl_PointSize = uPx * (2.2 + fract(ph) * 2.0) * (6.0 / -mv.z); }`,
    fragmentShader: `uniform vec3 uC; uniform float uO; varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(uC, smoothstep(0.5, 0.0, d) * vA * uO); }`,
  });
  scene.add(new THREE.Points(g, m)); return u;
})();

/* ---------- les nuances déjà posées sur la pierre (couche fixe) ---------- */
function trait(ctx, pts, l, couleur, alpha, fibres) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let f = 0; f < (fibres || 1); f++) {
    ctx.beginPath(); const dj = fibres ? (f / fibres - 0.5) * l * 0.8 : 0;
    pts.forEach(([x, z], i) => { const [px, py] = enPx(x, z); i ? ctx.lineTo(px, py + dj) : ctx.moveTo(px, py + dj); });
    ctx.strokeStyle = couleur; ctx.globalAlpha = alpha * (fibres ? 0.35 + 0.65 * Math.random() : 1); ctx.lineWidth = fibres ? l * (0.25 + Math.random() * 0.3) : l; ctx.stroke();
  }
  ctx.restore();
}
function nuancesFixes() {
  ctxF.clearRect(0, 0, EL, EH);
  const k = ECH / 105;
  // la crème étalée d'un geste
  trait(ctxF, [[ST.visage + 0.95, 0.15], [ST.visage + 1.35, 0.45], [ST.visage + 1.75, 0.62]], 30 * k, teinteCreme, 0.95);
  trait(ctxF, [[ST.visage + 1.0, 0.2], [ST.visage + 1.7, 0.6]], 18 * k, '#ffffff', 0.5);
  // trois nuances de teint côte à côte
  (M.nuances || ['#e3b9a0', '#c98b76', '#9a5b45']).forEach((c, i) => {
    const z = 0.25 + i * 0.36;
    trait(ctxF, [[ST.regard - 0.55, z], [ST.regard + 0.05, z + 0.05], [ST.regard + 0.75, z + 0.02]], 26 * k, c, 0.95, 9);
  });
  // une coulée de cire refroidie et la trace de l'huile
  trait(ctxF, [[ST.cire + 0.55, 0.8], [ST.cire + 0.95, 1.05], [ST.cire + 1.25, 1.1]], 16 * k, '#c9852b', 0.85);
  trait(ctxF, [[ST.huile - 1.4, 1.2], [ST.huile - 0.8, 1.35], [ST.huile - 0.1, 1.28]], 22 * k, '#d9ae5a', 0.16);
  trait(ctxF, [[ST.baume + 0.55, 0.85], [ST.baume + 0.95, 1.05]], 22 * k, '#efdcb4', 0.85);
  texF.needsUpdate = true;
}
nuancesFixes();

/* ---------- « faire l'essai » : glisser sur la pierre étale la matière la plus proche ---------- */
const MATIERES = [
  { x: ST.visage, c: teinteCreme, a: 0.92, l: 26, nom: 'creme' },
  { x: ST.regard, c: null, a: 0.9, l: 24, f: 8, nom: 'poudre' },
  { x: ST.cire, c: '#c9852b', a: 0.8, l: 16, nom: 'cire' },
  { x: ST.huile, c: '#e2b552', a: 0.32, l: 34, nom: 'huile' },
  { x: ST.baume, c: '#efdcb4', a: 0.88, l: 22, nom: 'baume' },
  { x: ST.cadeau, c: teinteCreme, a: 0.9, l: 22, nom: 'creme' },
];
let nuanceI = 0;
const rayon = new THREE.Raycaster(), souris = new THREE.Vector2(), plan = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), touche = new THREE.Vector3();
let geste = null, dernierGeste = -99;
function surPierre(ev) {
  const r = renderer.domElement.getBoundingClientRect();
  souris.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  rayon.setFromCamera(souris, camera);
  if (!rayon.ray.intersectPlane(plan, touche)) return null;
  if (touche.x < DALLE.x0 + 0.1 || touche.x > DALLE.x1 - 0.1 || touche.z < DALLE.z0 + 0.1 || touche.z > DALLE.z1 - 0.1) return null;
  return [touche.x, touche.z];
}
function etaler(a, b) {
  const m = MATIERES.reduce((p, q) => (Math.abs(q.x - a[0]) < Math.abs(p.x - a[0]) ? q : p));
  const k = ECH / 105, nu = M.nuances || ['#e3b9a0', '#c98b76', '#9a5b45'];
  const c = m.c || nu[nuanceI % nu.length];
  trait(ctxV, [a, b], m.l * k, c, m.a, m.f);
  if (m.nom === 'creme') trait(ctxV, [a, b], m.l * k * 0.45, '#ffffff', 0.35);
  texV.needsUpdate = true; dernierGeste = horloge; M.essai && M.essai(m.nom);
}
function libre(t) { return !(t && t.closest && t.closest('[data-solide], a, button, input, select, textarea, label, summary, .tete, .menu-tel')); }
addEventListener('pointerdown', (ev) => {
  if (!M.scenePleine || ev.button > 0 || !libre(ev.target)) return;
  const p = surPierre(ev); if (!p) return;
  geste = { id: ev.pointerId, p, x: ev.clientX, y: ev.clientY, ok: ev.pointerType !== 'touch' };
  if (geste.ok) { nuanceI++; etaler(p, [p[0] + 0.001, p[1]]); }
}, { passive: true });
addEventListener('pointermove', (ev) => {
  if (!geste || ev.pointerId !== geste.id) return;
  if (!geste.ok) { // au doigt : seulement un geste plutôt horizontal (le vertical fait défiler la page)
    const dx = Math.abs(ev.clientX - geste.x), dy = Math.abs(ev.clientY - geste.y);
    if (dy > 14 && dy > dx) { geste = null; return; }
    if (dx > 10) { geste.ok = true; nuanceI++; } else return;
  }
  const p = surPierre(ev); if (!p) return;
  etaler(geste.p, p); geste.p = p;
}, { passive: true });
const finGeste = (ev) => { if (geste && ev.pointerId === geste.id) geste = null; };
addEventListener('pointerup', finGeste, { passive: true });
addEventListener('pointercancel', finGeste, { passive: true });
// la pierre boit la matière, doucement
let boire = 0;
function boireTick(dt) {
  if (horloge - dernierGeste > 1.2 && horloge - dernierGeste < 14) {
    boire += dt;
    if (boire > 0.08) { boire = 0; ctxV.save(); ctxV.globalCompositeOperation = 'destination-out'; ctxV.fillStyle = 'rgba(0,0,0,0.05)'; ctxV.fillRect(0, 0, EL, EH); ctxV.restore(); texV.needsUpdate = true; }
  } else if (horloge - dernierGeste >= 14 && horloge - dernierGeste < 15) { ctxV.clearRect(0, 0, EL, EH); texV.needsUpdate = true; dernierGeste = -99; }
}

/* ---------- les prises de vue ---------- */
// c : position de la caméra, v : point regardé, f : champ vertical, l : largeur à garder dans le cadre
const PRISES = {
  accueil: { c: [-9.4, 1.6, 4.3], v: [-5.9, 0.3, -0.1], f: 30, l: 3.8 },
  visage: { c: [-5.7, 1.25, 3.35], v: [-6.35, 0.22, 0.2], f: 30, l: 3.2 },
  cils: { c: [-2.45, 1.75, 2.9], v: [-3.05, 0.05, -0.05], f: 30, l: 3.0 },
  mariee: { c: [-3.6, 2.6, 2.3], v: [-2.9, 0.0, 0.35], f: 30, l: 2.9 },
  epilation: { c: [0.95, 1.75, 3.25], v: [0.2, 0.4, 0.25], f: 30, l: 2.6 },
  corps: { c: [3.0, 1.55, 3.6], v: [3.55, 0.12, 0.0], f: 30, l: 3.4 },
  mains: { c: [6.95, 1.95, 2.55], v: [6.5, 0.08, 0.1], f: 30, l: 2.7 },
  lieu: { c: [-10.5, 8.5, 9.5], v: [1.2, 0, 0], f: 32, l: 12, haut: true }, // 10/12 : la dalle en diagonale, plus grande
  cadeau: { c: [9.55, 2.2, 2.35], v: [9.05, 0.0, 0.1], f: 30, l: 2.3 },
  rdv: { c: [0.8, 11.5, 7.8], v: [0.8, 0, 0.2], f: 32, l: 18.5, haut: true }, // 10/12 : un peu plus grande à côté du formulaire
};
const vC = new THREE.Vector3(), vV = new THREE.Vector3(), tmp = new THREE.Vector3();
let W = 1, H = 1, portrait = false;
function prise(cle, sortie) {
  const p = PRISES[cle] || PRISES.accueil;
  sortie.c.set(...p.c); sortie.v.set(...p.v); sortie.f = p.f;
  const aspect = W / H;
  if (portrait && p.haut) { // au téléphone, la dalle vue d'en haut se lit dans la longueur
    sortie.c.set(p.v[0] - 10.5, 10.5, p.v[2] + 1.2); sortie.v.set(p.v[0] + 0.5, 0, p.v[2]);
  }
  if (portrait && !p.haut) sortie.c.y += 0.7; // au téléphone, un peu plus haut : le reflet de la fenêtre reste hors du cadre
  // reculer si la largeur utile ne tient pas dans le cadre (texte à côté ou au-dessous)
  const utile = portrait ? 0.96 : (cle === 'lieu' ? 0.94 : p.haut ? 0.44 : 0.56);
  const hf = Math.atan(Math.tan(THREE.MathUtils.degToRad(sortie.f) / 2) * aspect * utile);
  const L = portrait && p.haut ? 8.6 : p.l; // 10/12 : au téléphone, la dalle vue dans sa longueur n'a besoin que de sa largeur
  const voulu = (L / 2) / Math.tan(hf);
  tmp.subVectors(sortie.c, sortie.v); const d = tmp.length();
  if (voulu > d) sortie.c.copy(sortie.v).addScaledVector(tmp.normalize(), voulu);
  sortie.dx = portrait ? 0 : ((cle === 'accueil' && M.dispo === 'b') || cle === 'lieu' ? 0 : (p.haut ? -0.25 : -0.19));
  sortie.dy = portrait ? (p.haut ? 0.2 : 0.22) : (cle === 'accueil' && M.dispo === 'b' ? 0.25 : cle === 'lieu' ? 0.05 : 0);
  return sortie;
}
const A = { c: new THREE.Vector3(), v: new THREE.Vector3(), f: 30, dx: 0, dy: 0 }, B = { c: new THREE.Vector3(), v: new THREE.Vector3(), f: 30, dx: 0, dy: 0 };
const cam = { c: new THREE.Vector3(), v: new THREE.Vector3(), f: 30, dx: 0, dy: 0, init: false };
function voulue() {
  const parts = M.parties || ['accueil'];
  const p = Math.max(0, Math.min(parts.length - 1, M.p || 0));
  const i = Math.floor(p), fr = p - i;
  prise(parts[i], A);
  if (i + 1 >= parts.length || fr < 0.5) return A;
  prise(parts[i + 1], B);
  const t = lisse(0.5, 1, fr), s = t * t * t * (t * (t * 6 - 15) + 10) * 0 + t;
  const out = { c: new THREE.Vector3().lerpVectors(A.c, B.c, s), v: new THREE.Vector3().lerpVectors(A.v, B.v, s), f: A.f + (B.f - A.f) * s, dx: A.dx + (B.dx - A.dx) * s, dy: A.dy + (B.dy - A.dy) * s };
  // un léger arc vers le haut pendant le voyage
  out.c.y += Math.sin(Math.PI * s) * Math.min(1.6, A.c.distanceTo(B.c) * 0.12);
  return out;
}

/* ---------- taille ---------- */
function taille() {
  W = hote.clientWidth || innerWidth; H = hote.clientHeight || innerHeight; portrait = W / H < 0.9;
  renderer.setSize(W, H, false);
  camera.aspect = W / H; camera.updateProjectionMatrix();
  poussiere.uPx.value = renderer.getPixelRatio() * (H / 800);
}
addEventListener('resize', taille);
taille();

/* ---------- les gouttes qui tombent ---------- */
const chutes = [
  { m: goutte, x: ST.visage - 0.72, z: 0.42, u: ridesSerum, prochaine: 0.9, per: 5.2, t: -1 },
  { m: goutteHuile, x: ST.huile - 0.45, z: 0.6, u: ridesHuile, prochaine: 2.6, per: 6.4, t: -1 },
];
M.goutte = () => { chutes[0].prochaine = horloge; };
function chutesTick(dt) {
  for (const c of chutes) {
    if (c.t < 0 && horloge >= c.prochaine) { c.t = 0; c.m.visible = true; }
    if (c.t >= 0) {
      c.t += dt;
      const y = 2.6 - 0.5 * 9.0 * c.t * c.t;
      if (y <= 0.04) {
        c.m.visible = false; c.t = -1; c.prochaine = horloge + c.per; c.u.uT.value = 0; c.u.uA.value = 1;
      } else {
        c.m.position.set(c.x, y, c.z);
        const v = 9.0 * c.t; c.m.scale.set(1 / (1 + v * 0.03), 1 + v * 0.05, 1 / (1 + v * 0.03));
      }
    }
    c.u.uT.value += dt;
  }
}

/* ---------- la boucle ---------- */
let horloge = 0, dernier = performance.now(), lumiere = M.ouverture ? 0 : 1, debutLumiere = -1, premier = true;
const mesures = [];
function rendre() {
  requestAnimationFrame(rendre);
  if (document.hidden || M.visible === false) { dernier = performance.now(); return; }
  const now = performance.now(), dt = Math.min(0.05, (now - dernier) / 1000); dernier = now;
  horloge += dt;
  const calme = M.calme;
  // la lumière se lève (ouverture)
  if (debutLumiere < 0) debutLumiere = horloge;
  // tant que l'ouverture charge, la pierre reste dans le noir ; puis la lumière se lève (sur son horloge, pas sur la première image)
  const tOuv = M.ouverture ? 0 : (M.lumT0 ? (now - M.lumT0) / 1000 : 9);
  lumiere = (CLAIR ? 0.3 : 0) + (CLAIR ? 0.7 : 1) * lisse(0.05, 1.6, tOuv);
  renderer.toneMappingExposure = 0.0001 + P.expo * lumiere;
  // la caméra suit la prise voulue, amortie
  const w = voulue();
  if (!cam.init) { cam.c.copy(w.c); cam.v.copy(w.v); cam.f = w.f; cam.dx = w.dx; cam.dy = w.dy; cam.init = true; }
  const k = calme ? 9 : 3.2;
  // l'ouverture : la caméra attend en retrait, puis glisse jusqu'à la prise de l'accueil (lente au départ, posée à l'arrivée)
  const gOuv = sat(tOuv / 1.9);
  if (gOuv < 1) {
    const u = 1 - (gOuv < 0.5 ? 4 * gOuv * gOuv * gOuv : 1 - Math.pow(-2 * gOuv + 2, 3) / 2);
    cam.c.copy(w.c).add(tmp.set(-1.2 * u, 0.9 * u, 1.6 * u)); cam.v.copy(w.v); cam.f = w.f; cam.dx = w.dx; cam.dy = w.dy;
  } else {
    cam.c.x = amortir(cam.c.x, w.c.x, k, dt); cam.c.y = amortir(cam.c.y, w.c.y, k, dt); cam.c.z = amortir(cam.c.z, w.c.z, k, dt);
    cam.v.x = amortir(cam.v.x, w.v.x, k * 1.1, dt); cam.v.y = amortir(cam.v.y, w.v.y, k * 1.1, dt); cam.v.z = amortir(cam.v.z, w.v.z, k * 1.1, dt);
    cam.f = amortir(cam.f, w.f, k, dt); cam.dx = amortir(cam.dx, w.dx, k, dt); cam.dy = amortir(cam.dy, w.dy, k, dt);
  }
  // un souffle très lent de la caméra (jamais lié à la souris)
  const souffle = calme ? 0 : 1;
  camera.position.set(cam.c.x + Math.sin(horloge * 0.13) * 0.05 * souffle, cam.c.y + Math.sin(horloge * 0.17) * 0.03 * souffle, cam.c.z);
  camera.lookAt(cam.v);
  const dd = cam.c.distanceTo(cam.v); scene.fog.near = dd + 3; scene.fog.far = dd + 22;
  camera.fov = cam.f;
  camera.setViewOffset(W, H, cam.dx * W, cam.dy * H, W, H);
  camera.updateProjectionMatrix();
  // la matière vit
  if (!calme) { chutesTick(dt); ruban.uT.value += dt; }
  poussiere.uT.value = horloge;
  boireTick(dt);
  if (M.carteV !== carteV) { carteV = M.carteV; dessinerCarte(); }
  const al = M.allumes || [], enRdv = (M.parties || [])[Math.round(M.p || 0)] === 'rdv';
  for (const k2 in LUEURS) { const m = LUEURS[k2], cible = enRdv && al.indexOf(k2) >= 0 ? (CLAIR ? 0.6 : 0.75) : 0; m.material.opacity = amortir(m.material.opacity, cible, 3, dt); m.visible = m.material.opacity > 0.003; }
  matDalle.envMapIntensity = portrait ? 0.16 : 0.4; matDalle.specularIntensity = portrait ? 0.1 : 0.28; matDalle.clearcoat = portrait ? 0.04 : (CLAIR ? 0.12 : 0.14); // en hauteur, le cadre montre le fond de la dalle : on y adoucit le reflet de la fenêtre
  renderer.render(scene, camera);
  if (premier) { premier = false; M.pret && M.pret(); }
  // si les premières images sont lentes, on baisse la définition
  if (mesures.length < 90) {
    mesures.push(dt);
    if (mesures.length === 90) {
      const moy = mesures.slice(30).reduce((a, b) => a + b, 0) / 60;
      if (moy > 0.024 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); taille(); }
    }
  }
}
// les polices doivent être prêtes pour imprimer la carte
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { carteV = -1; });
const partir = () => requestAnimationFrame(rendre);
if (renderer.compileAsync) renderer.compileAsync(scene, camera).then(partir, partir); else partir();
