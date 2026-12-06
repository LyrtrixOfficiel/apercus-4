// La vue éclatée : la scène 3D temps réel (module ES, three.js r161 en copie locale, aucune requête externe).
// Une citadine générique, sans marque, construite en code : la carrosserie est UNE surface lissée (anneaux de coupe
// le long de la voiture) que des masques découpent en capot, portes, hayon, vitres et passages de roue ; les organes
// (moteur, distribution, embrayage, freins, pneus, échappement, clim, batterie, électronique, suspensions) sont des
// primitives. Rendu technique : contours tirés de la profondeur (comme un plan d'ingénieur), gris clairs, une couleur
// d'accent. La page (eclatee.js) écrit dans window.ECL.cible la pose voulue ; ici la caméra, l'éclatement, les pièces
// sorties et allumées rejoignent ces cibles en douceur. Le rendu s'arrête quand l'onglet est caché ou la scène couverte.
import * as THREE from './js/three.module.min.js';
import { RoundedBoxGeometry } from './js/RoundedBoxGeometry.js';
import { RoomEnvironment } from './js/RoomEnvironment.js';

const S = window.ECL;
const html = document.documentElement;
const MOBILE = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 560;
const CS = getComputedStyle(html);
const coul = (v, d) => new THREE.Color((CS.getPropertyValue(v) || '').trim() || d);
const ACC = coul('--acc', '#ff4d00');
const FOND_H = coul('--sc-haut', '#f3f4f5');
const FOND_B = coul('--sc-bas', '#dfe2e5');
const ENCRE = coul('--encre', '#16191d');

/* ------------------------------------------------------------------ outils */
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lisse = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mel = (a, b, t) => a + (b - a) * t;
// courbe d'interpolation douce (Hermite, tangentes de Catmull-Rom) par points [u, v]
function courbe(t) {
  return (u) => {
    if (u <= t[0][0]) return t[0][1];
    if (u >= t[t.length - 1][0]) return t[t.length - 1][1];
    let i = 0; while (u > t[i + 1][0]) i++;
    const p0 = t[Math.max(0, i - 1)], p1 = t[i], p2 = t[i + 1], p3 = t[Math.min(t.length - 1, i + 2)];
    const h = p2[0] - p1[0], s = (u - p1[0]) / h;
    const m1 = (p2[1] - p0[1]) / (p2[0] - p0[0]) * h, m2 = (p3[1] - p1[1]) / (p3[0] - p1[0]) * h;
    const s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * p1[1] + (s3 - 2 * s2 + s) * m1 + (-2 * s3 + 3 * s2) * p2[1] + (s3 - s2) * m2;
  };
}

/* ------------------------------------------------------------------ la silhouette (mêmes nombres que le dessin de la page) */
const LONG = 4.0, XAV = 2.0;                       // la voiture va de x = +2 (avant) à x = -2 (arrière)
const P = S.profil;                                 // tableaux partagés avec eclatee.js (dessin du Bonjour et du repli)
const TOP = courbe(P.toit), BAS = courbe(P.bas), CEINT = courbe(P.ceinture), LARG = courbe(P.largeur);
const bout = (u) => Math.sqrt(1 - Math.pow(1 - borne(u / 0.028), 2)) * Math.sqrt(1 - Math.pow(1 - borne((1 - u) / 0.022), 2));
const profil = (u) => {
  const top = TOP(u), bas = BAS(u), belt = Math.min(CEINT(u), top - 0.022), w = LARG(u) * bout(u);
  const c = borne((top - belt - 0.05) / 0.25);
  const wt = mel(w * 0.86, 0.645 * bout(u), c);
  return { top, bas, belt, w, wt, c };
};
const ROUES = [[1.32, 1], [-1.30, 1], [1.32, -1], [-1.30, -1]];
const RR = 0.335, ARCHE = 0.365, VOIE = 0.755;
// découpe de la caisse (en u, de 0 à l'avant à 1 à l'arrière) : capot, pare-brise, portes, vitres, hayon
const B = { cap: [0.02, 0.262], pb: [0.272, 0.462], pav: [0.302, 0.558], par: [0.568, 0.772], hay: 0.905, vav: [0.296, 0.548], var: [0.578, 0.762], vq: [0.786, 0.885], lun: [0.915, 0.978] };
const f3 = (x) => x.toFixed(3);

/* ------------------------------------------------------------------ rendu */
const hote = document.getElementById('scene');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', alpha: false, preserveDrawingBuffer: false });
} catch (x) { S.repli && S.repli('webgl'); throw x; }
const DPR = MOBILE ? Math.min(1.5, devicePixelRatio || 1) : Math.min(2, Math.max(1.5, devicePixelRatio || 1));
renderer.setPixelRatio(DPR);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
hote.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(MOBILE ? 34 : 30, 1, 0.5, 80);

// environnement doux (reflets des métaux), éclairage d'atelier : une grande lumière du dessus, un ciel blanc
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(renderer), 0.04).texture;
const hemi = new THREE.HemisphereLight(0xffffff, 0x7d7a76, 0.75); scene.add(hemi);
const soleil = new THREE.DirectionalLight(0xffffff, 1.55);
soleil.position.set(3.5, 9, 4.5); soleil.castShadow = true;
soleil.shadow.mapSize.set(MOBILE ? 1024 : 2048, MOBILE ? 1024 : 2048);
Object.assign(soleil.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 22 });
soleil.shadow.bias = -0.0004; soleil.shadow.normalBias = 0.02; soleil.shadow.radius = 4;
scene.add(soleil); scene.add(soleil.target);
const lum2 = new THREE.DirectionalLight(0xffffff, 0.55); lum2.position.set(-5, 4, -3); scene.add(lum2);

/* ------------------------------------------------------------------ le sol de l'atelier : quadrillage et ombre de contact */
const sol = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { uEncre: { value: ENCRE.clone().convertSRGBToLinear() }, uAcc: { value: ACC.clone().convertSRGBToLinear() } },
  vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position,1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: /* glsl */`
    varying vec3 vP; uniform vec3 uEncre; uniform vec3 uAcc;
    float ligne(float x, float l){ float d = abs(fract(x - 0.5) - 0.5) / fwidth(x); return 1.0 - smoothstep(l - 0.5, l + 0.5, d); }
    void main(){
      vec2 p = vP.xz;
      float g1 = max(ligne(p.x * 2.0, 0.6), ligne(p.y * 2.0, 0.6));
      float g2 = max(ligne(p.x, 0.9), ligne(p.y, 0.9));
      float r = length(p * vec2(0.8, 1.0));
      float f = 1.0 - smoothstep(3.0, 11.0, r);
      // le marquage au sol du poste de travail : un rectangle autour de la voiture
      vec2 q = abs(p) - vec2(2.75, 1.65);
      float cadre = 1.0 - smoothstep(0.0, 0.025, abs(max(q.x, q.y)));
      float a = (g1 * 0.05 + g2 * 0.07) * f;
      vec3 c = uEncre;
      if (cadre > 0.0 && max(q.x, q.y) < 0.03) { c = mix(c, uAcc, cadre); a = max(a, cadre * 0.55 * f); }
      gl_FragColor = vec4(c, a);
    }`,
}));
sol.rotation.x = -Math.PI / 2; sol.renderOrder = -2; scene.add(sol);
const ombreSol = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.16, depthWrite: false }));
ombreSol.rotation.x = -Math.PI / 2; ombreSol.position.y = 0.001; ombreSol.receiveShadow = true; ombreSol.renderOrder = -1; scene.add(ombreSol);
// l'ombre de contact sous la caisse (une tache douce dessinée au canevas)
const tache = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(0.55, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.6), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0.85 }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.003; m.renderOrder = -1; scene.add(m); return m;
})();

/* ------------------------------------------------------------------ la voiture */
const voiture = new THREE.Group(); scene.add(voiture);
const PIECES = [];          // { o, k, base, ex, st }
const GROUPES = {};         // k -> { mats: [{m, base}], f, l, ancre }
const MATS = [];
function groupe(k) { return GROUPES[k] || (GROUPES[k] = { k, mats: [], f: 0, l: 0, ancre: null, objs: [] }); }
function matiere(k, hex, o = {}) {
  const g = groupe(k); const mx = o.mix != null ? o.mix : 0.85; delete o.mix;
  const rec = { m: null, base: new THREE.Color(hex), mix: mx };
  const m = new THREE.MeshStandardMaterial(Object.assign({ color: hex, roughness: 0.55, metalness: 0.0, envMapIntensity: 0.55 }, o)); rec.m = m;
  g.mats.push(rec); MATS.push(rec); return m;
}
function piece(o, k, ex, st, parent) {
  (parent || voiture).add(o);
  o.traverse((x) => { if (x.isMesh) { x.userData.k = k; x.castShadow = x.userData.ombre !== false; } });
  const p = { o, k, base: o.position.clone(), ex: new THREE.Vector3(...(ex || [0, 0, 0])), st: st || 0, rot: o.userData.rot || null, rot0: o.rotation.clone() };
  PIECES.push(p); groupe(k).objs.push(o);
  return p;
}
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const boite = (l, h, p, r = 0.02, seg = 2) => new RoundedBoxGeometry(l, h, p, seg, Math.min(r, l / 2 - 0.001, h / 2 - 0.001, p / 2 - 0.001));
function maille(g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }
function cylZ(r1, r2, l, seg = 32) { const g = new THREE.CylinderGeometry(r1, r2, l, seg); g.rotateX(Math.PI / 2); return g; }
function cylX(r1, r2, l, seg = 24) { const g = new THREE.CylinderGeometry(r1, r2, l, seg); g.rotateZ(Math.PI / 2); return g; }
function tube(pts, r, seg = 64, ferme = false) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => v3(...p)), ferme, 'catmullrom', 0.5), seg, r, 10, ferme); }

/* ----- la carrosserie : une surface lissée, découpée par masques ----- */
const NA = MOBILE ? 96 : 150, NH = 20;
function anneau(u) {
  const { top, bas, belt, w, wt, c } = profil(u);
  const ctl = [
    [0, bas], [w * 0.82, bas], [w * 0.93, bas + 0.03], [w * 0.985, bas + 0.12], [w, bas + 0.5 * (belt - bas)], [w * 0.998, belt - 0.07], [w * 0.975, belt - 0.02], [w * 0.95, belt],
    [mel(w * 0.93, wt + 0.07, c), belt + (top - belt) * 0.25], [wt, belt + (top - belt) * 0.82], [wt * 0.55, top - 0.004], [0, top],
  ].map(([z, y]) => v3(z, y, 0));
  const cr = new THREE.CatmullRomCurve3(ctl, false, 'centripetal');
  const out = [];
  for (let k = 0; k <= NH; k++) out.push(cr.getPoint(k / NH));
  return out;
}
const corps = (() => {
  const pos = [], idx = [], M = 2 * NH;
  for (let i = 0; i <= NA; i++) {
    const s = i / NA, u = 0.5 - 0.5 * Math.cos(Math.PI * s) * 0.15 + (s - 0.5) * 0.85;   // un peu plus d'anneaux aux bouts
    const x = XAV - u * LONG;
    const h = anneau(u);
    for (let k = 0; k <= NH; k++) pos.push(x, h[k].y, h[k].x);
    for (let k = NH - 1; k >= 1; k--) pos.push(x, h[k].y, -h[k].x);
  }
  for (let i = 0; i < NA; i++) for (let k = 0; k < M; k++) {
    const a = i * M + k, b = i * M + (k + 1) % M, c = (i + 1) * M + k, d = (i + 1) * M + (k + 1) % M;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
})();
// la silhouette en texture (toit, ceinture, bas, largeur) pour les masques dans le shader
const PROF = (() => {
  const n = 512, d = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const u = i / (n - 1), p = profil(u); d.set([p.top, p.belt, p.bas, p.wt], i * 4); }
  const t = new THREE.DataTexture(d, n, 1, THREE.RGBAFormat, THREE.FloatType);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();
const GLSL_MASQUE = /* glsl */`
uniform sampler2D uProf; uniform float uReg; uniform float uVitre;
varying vec3 vLoc; varying vec3 vNl;
// 0 caisse, 1 capot, 2 et 3 portes avant (gauche, droite), 4 et 5 portes arrière, 6 hayon, 7 pare-brise
float region(vec3 p, vec3 n, out float bord, out float vitre) {
  float u = (${XAV.toFixed(2)} - p.x) / ${LONG.toFixed(2)};
  vec4 pr = texture2D(uProf, vec2(u, 0.5));
  float top = pr.r, belt = pr.g, bas = pr.b, wt = pr.a; float Y = p.y; float cote = abs(n.z); float Z = abs(p.z);
  float reg = 0.0; bord = 1.0; vitre = 0.0;
  // les vitres
  if (u > ${f3(B.pb[0])} && u < ${f3(B.pb[1])} && Y > belt + 0.03 && Z < wt - 0.07 && cote < 0.6) { vitre = 1.0; reg = 7.0; }
  else if (cote > 0.74 && Y > belt + 0.03 && Y < top - 0.07 && ((u > ${f3(B.vav[0])} && u < ${f3(B.vav[1])}) || (u > ${f3(B.var[0])} && u < ${f3(B.var[1])}) || (u > ${f3(B.vq[0])} && u < ${f3(B.vq[1])}))) vitre = 1.0;
  else if (u > ${f3(B.lun[0])} && u < ${f3(B.lun[1])} && Y > belt + 0.05 && Z < wt - 0.08 && cote < 0.6) vitre = 1.0;
  if (reg > 6.5) return reg;
  // les ouvrants
  if (u > ${f3(B.cap[0])} && u < ${f3(B.cap[1])} && Y > belt - 0.03) { reg = 1.0; bord = min(min(u - ${f3(B.cap[0])}, ${f3(B.cap[1])} - u) * 4.0, Y - (belt - 0.03)); }
  else if (cote > 0.42 && Y > bas + 0.08 && Y < top - 0.05 && u > ${f3(B.pav[0])} && u < ${f3(B.pav[1])}) { reg = p.z > 0.0 ? 3.0 : 2.0; bord = min(min(u - ${f3(B.pav[0])}, ${f3(B.pav[1])} - u) * 4.0, min(Y - bas - 0.08, top - 0.05 - Y)); }
  else if (cote > 0.42 && Y > bas + 0.08 && Y < top - 0.05 && u > ${f3(B.par[0])} && u < ${f3(B.par[1])}) { reg = p.z > 0.0 ? 5.0 : 4.0; bord = min(min(u - ${f3(B.par[0])}, ${f3(B.par[1])} - u) * 4.0, min(Y - bas - 0.08, top - 0.05 - Y)); }
  else if (u > ${f3(B.hay)} && Y > bas + 0.34) { reg = 6.0; bord = min((u - ${f3(B.hay)}) * 4.0, Y - bas - 0.34); }
  return reg;
}
// 0 rien, 1 optique avant (verre), 2 sa ligne de diodes, 3 calandre, 4 feu arrière, 5 poignée, 6 bas de pare-chocs
float decor(vec3 p, vec3 n) {
  float u = (${XAV.toFixed(2)} - p.x) / ${LONG.toFixed(2)};
  vec4 pr = texture2D(uProf, vec2(u, 0.5));
  float belt = pr.g, bas = pr.b; float Y = p.y; float Z = abs(p.z); float cote = abs(n.z);
  if (u < 0.09 && Z > mix(0.34, 0.74, smoothstep(0.0, 0.09, u)) && Y > belt - 0.072 - u * 0.25 && Y < belt - 0.016) return (Y > belt - 0.03 - u * 0.1) ? 2.0 : 1.0;
  if (u < 0.035 && Z < 0.33 && Y > belt - 0.06 && Y < belt - 0.035) return 3.0;
  if (u < 0.04 && Z < 0.5 && Y > bas + 0.06 && Y < bas + 0.17) return 3.0;
  if (u > 0.955 && Z > 0.42 && Y > belt - 0.11 && Y < belt - 0.035) return 4.0;
  if (u > 0.965 && Y < bas + 0.1) return 6.0;
  if (cote > 0.8 && Y > belt - 0.085 && Y < belt - 0.06 && ((u > 0.485 && u < 0.525) || (u > 0.715 && u < 0.752))) return 5.0;
  return 0.0;
}
uniform float uFeux; uniform vec3 uAccent;
bool arche(vec3 p) {
  if (abs(p.z) < 0.47) return false;
  vec2 a = vec2(${ROUES[0][0].toFixed(2)}, ${RR.toFixed(2)}), b = vec2(${ROUES[1][0].toFixed(2)}, ${RR.toFixed(2)});
  return length(p.xy - a) < ${ARCHE.toFixed(3)} || length(p.xy - b) < ${ARCHE.toFixed(3)};
}
`;
function masque(m, reg, vitre) {
  m.side = THREE.DoubleSide;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uProf = { value: PROF }; sh.uniforms.uReg = { value: reg }; sh.uniforms.uVitre = { value: vitre }; sh.uniforms.uFeux = FEUX_U; sh.uniforms.uAccent = { value: ACC.clone().convertSRGBToLinear() };
    sh.vertexShader = 'varying vec3 vLoc; varying vec3 vNl;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoc = position; vNl = normal;');
    sh.fragmentShader = GLSL_MASQUE + sh.fragmentShader
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if (arche(vLoc)) discard;
        float bord, vt; float rg = region(vLoc, normalize(vNl), bord, vt);
        if (abs(rg - uReg) > 0.5 || abs(vt - uVitre) > 0.5) discard;
        float joint = (uReg > 0.5 && uReg < 6.5) ? 1.0 - smoothstep(0.004, 0.004 + fwidth(bord) * 1.5, bord) : 0.0;`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb = vec3(0.16, 0.17, 0.19);\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.05, 0.055, 0.06), joint);\nif (uVitre < 0.5 && gl_FrontFacing) { float dc = decor(vLoc, normalize(vNl));\n if (dc > 0.5 && dc < 1.5) diffuseColor.rgb = mix(vec3(0.07, 0.08, 0.095), uAccent, uFeux * 0.8);\n else if (dc > 1.5 && dc < 2.5) diffuseColor.rgb = mix(vec3(0.92, 0.94, 0.96), uAccent, uFeux);\n else if (dc > 2.5 && dc < 3.5) diffuseColor.rgb = vec3(0.05, 0.055, 0.065);\n else if (dc > 3.5 && dc < 4.5) diffuseColor.rgb = mix(vec3(0.16, 0.07, 0.08), uAccent, uFeux);\n else if (dc > 4.5 && dc < 5.5) diffuseColor.rgb = vec3(0.12, 0.13, 0.14);\n else if (dc > 5.5) diffuseColor.rgb = vec3(0.1, 0.11, 0.12); }');
  };
  m.customProgramCacheKey = () => 'masque';
  return m;
}
const FEUX_U = { value: 0 };
const PEINT = '#c4cad0', VITRE = '#2a333d';
const CARRO = [];
function panneau(reg, vitre, k, ex, st, rot) {
  const m = vitre
    ? matiere(k === 'pare-brise' ? 'pare-brise' : 'carrosserie', VITRE, { roughness: 0.06, metalness: 0.2, envMapIntensity: 1.3, transparent: true, opacity: 0.88, mix: 0.55 })
    : matiere('carrosserie', PEINT, { roughness: 0.42, envMapIntensity: 0.45, transparent: true, opacity: 1 });
  masque(m, reg, vitre ? 1 : 0);
  const o = new THREE.Mesh(corps, m); o.userData.ombre = false; o.userData.corps = true; o.userData.reg = reg;
  if (rot) o.userData.rot = rot;
  const p = piece(o, k, ex, st); o.castShadow = false; CARRO.push(o); return p;
}
panneau(0, 0, 'carrosserie', [0, 1.38, 0], 0.0);
panneau(0, 1, 'carrosserie', [0, 1.38, 0], 0.0);
panneau(1, 0, 'carrosserie', [0.42, 1.72, 0], 0.06, [0, 0, -0.22]);
panneau(2, 0, 'carrosserie', [0.05, 0.5, -1.05], 0.1); panneau(2, 1, 'carrosserie', [0.05, 0.5, -1.05], 0.1);
panneau(3, 0, 'carrosserie', [0.05, 0.5, 1.05], 0.1); panneau(3, 1, 'carrosserie', [0.05, 0.5, 1.05], 0.1);
panneau(4, 0, 'carrosserie', [-0.05, 0.5, -1.05], 0.12); panneau(4, 1, 'carrosserie', [-0.05, 0.5, -1.05], 0.12);
panneau(5, 0, 'carrosserie', [-0.05, 0.5, 1.05], 0.12); panneau(5, 1, 'carrosserie', [-0.05, 0.5, 1.05], 0.12);
panneau(6, 0, 'carrosserie', [-0.6, 1.55, 0], 0.08, [0, 0, 0.25]); panneau(6, 1, 'carrosserie', [-0.6, 1.55, 0], 0.08, [0, 0, 0.25]);
panneau(7, 1, 'pare-brise', [0.22, 1.62, 0], 0.04);
// passages de roue (doublures sombres) et pièces posées sur la caisse
const mDoub = matiere('carrosserie', '#3b4047', { roughness: 0.9, mix: 0 });
const mNoir = matiere('carrosserie', '#1f2328', { roughness: 0.15, metalness: 0.3, mix: 0.3 });
const caisseObj = PIECES[0].o;
for (const [x] of ROUES.slice(0, 2)) for (const s of [1, -1]) {
  const g = new THREE.CylinderGeometry(ARCHE, ARCHE, 0.42, 28, 1, true, Math.PI / 2, Math.PI); g.rotateX(Math.PI / 2);
  const o = new THREE.Mesh(g, mDoub); o.material.side = THREE.BackSide; o.position.set(x, RR, s * 0.69); caisseObj.add(o); o.userData.k = 'carrosserie';
}
// rétroviseurs fins (coque en ellipsoïde aplatie, sur un bras), portés par les portes avant
groupe('feux');
for (const [i, s] of [[2, -1], [3, 1]]) {
  const mR = matiere('carrosserie', PEINT, { roughness: 0.4 });
  const g = new THREE.Group();
  const coque = maille(new THREE.SphereGeometry(1, 28, 16), mR); coque.scale.set(0.115, 0.058, 0.1); coque.position.set(0, 0, s * 0.085); g.add(coque);
  const glace = maille(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI), mNoir); glace.scale.set(0.02, 0.05, 0.085); glace.rotation.y = -Math.PI / 2; glace.position.set(-0.1, 0, s * 0.085); g.add(glace);
  g.add(maille(boite(0.06, 0.022, 0.09, 0.008), mR, 0.01, -0.02, s * 0.02));
  g.position.set(2.0 - 0.318 * 4, 1.0, s * 0.84); PIECES[i * 2 - 1].o.add(g);
}
GROUPES.carrosserie.ancre = { o: caisseObj, p: v3(0.2, 1.2, 0) };
GROUPES['pare-brise'].ancre = { o: PIECES[PIECES.length - 1].o, p: v3(0.85, 1.15, 0) };
GROUPES.feux.ancre = { o: caisseObj, p: v3(1.93, 0.66, 0.6) };

/* ----- la structure : plancher, sièges, planche de bord, berceau ----- */
const mStruct = matiere('structure', '#c3c8cd', { roughness: 0.7, mix: 0 });
const mSiege = matiere('structure', '#d2d5d8', { roughness: 0.9, mix: 0 });
const mFonce = matiere('structure', '#5b636b', { roughness: 0.5, metalness: 0.4, mix: 0 });
piece(maille(boite(3.3, 0.06, 1.46, 0.03), mStruct, -0.08, 0.235, 0), 'structure');
for (const s of [-1, 1]) {
  const g = new THREE.Group();
  g.add(maille(boite(0.5, 0.12, 0.48, 0.05), mSiege, 0, 0.36, 0));
  const dos = maille(boite(0.13, 0.62, 0.48, 0.05), mSiege, -0.25, 0.68, 0); dos.rotation.z = 0.2; g.add(dos);
  g.add(maille(boite(0.1, 0.16, 0.28, 0.04), mSiege, -0.32, 1.06, 0));
  g.position.set(-0.15, 0, s * 0.37); piece(g, 'structure', [0, 0.35, s * 0.12], 0.3);
}
{ const g = new THREE.Group(); g.add(maille(boite(0.5, 0.12, 1.25, 0.05), mSiege, 0, 0.36, 0));
  const dos = maille(boite(0.13, 0.58, 1.25, 0.05), mSiege, -0.25, 0.66, 0); dos.rotation.z = 0.18; g.add(dos);
  g.position.set(-1.0, 0, 0); piece(g, 'structure', [0, 0.35, 0], 0.32); }
// planche de bord avec le combiné d'instruments (le voyant : diagnostic) et le volant (conduite à gauche, côté -z)
const planche = new THREE.Group();
planche.add(maille(boite(0.42, 0.24, 1.42, 0.08), mStruct, 0, 0, 0));
const mComb = matiere('diagnostic', '#3a4148', { roughness: 0.3, mix: 0.9 });
const comb = maille(boite(0.1, 0.12, 0.34, 0.03), mComb, -0.18, 0.1, -0.37); planche.add(comb);
const volant = maille(new THREE.TorusGeometry(0.18, 0.022, 10, 36), mFonce, -0.32, -0.02, -0.37); volant.rotation.y = Math.PI / 2; volant.rotation.x = 0.35; planche.add(volant);
planche.position.set(0.5, 0.82, 0); piece(planche, 'structure', [0.1, 0.55, 0], 0.28);
GROUPES.diagnostic = groupe('diagnostic');
// berceau et traverse arrière
piece(maille(boite(0.18, 0.08, 1.3, 0.02), mFonce, 1.2, 0.27, 0), 'structure');
piece(maille(boite(0.16, 0.1, 1.36, 0.03), mFonce, -1.2, 0.3, 0), 'structure');

/* ----- les roues : pneus (pneus), jantes, freins (freins), suspensions (amortisseurs), direction (géométrie) ----- */
const mPneu = matiere('pneus', '#2c2f34', { roughness: 0.92, mix: 0.75 });
const mJante = matiere('pneus', '#a9afb5', { roughness: 0.28, metalness: 0.85, mix: 0.4 });
const mDisque = matiere('freins', '#8e959c', { roughness: 0.35, metalness: 0.9, mix: 0.75 });
const mEtrier = matiere('freins', '#6d747b', { roughness: 0.45, metalness: 0.5 });
const mPlaq = matiere('freins', '#4a5056', { roughness: 0.8 });
const mRessort = matiere('amortisseurs', '#7e868e', { roughness: 0.4, metalness: 0.7 });
const mAmort = matiere('amortisseurs', '#596068', { roughness: 0.35, metalness: 0.6 });
const mDir = matiere('geometrie', '#7a8188', { roughness: 0.4, metalness: 0.6 });
const gPneu = (() => {
  const pts = [], W = 0.108, R = RR, ri = 0.228;
  for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + Math.PI * i / 16; pts.push(new THREE.Vector2(R - 0.045 + Math.cos(a) * 0.045, Math.sin(a) * W)); }
  pts.unshift(new THREE.Vector2(ri, -W * 0.85)); pts.push(new THREE.Vector2(ri, W * 0.85));
  const g = new THREE.LatheGeometry(pts, MOBILE ? 40 : 64); g.rotateX(Math.PI / 2); return g;
})();
const gJante = (() => {
  const pts = [[0.02, 0.06], [0.06, 0.07], [0.1, 0.064], [0.212, 0.036], [0.228, 0.026], [0.232, -0.085], [0.222, -0.09]].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(pts, 48); g.rotateX(Math.PI / 2); return g;
})();
const gDisque = cylZ(0.165, 0.165, 0.026, 44);
const gEtrier = boite(0.13, 0.15, 0.07, 0.025);
const gRessort = (() => { const pts = []; for (let i = 0; i <= 120; i++) { const t = i / 120, a = t * Math.PI * 2 * 5.5; pts.push([Math.cos(a) * 0.075, t * 0.32, Math.sin(a) * 0.075]); } return tube(pts, 0.011, 200); })();
for (const [x, s] of ROUES) {
  const av = x > 0;
  const roue = new THREE.Group();
  roue.add(new THREE.Mesh(gPneu, mPneu));
  const j = new THREE.Mesh(gJante, mJante); j.scale.z = s; roue.add(j);
  for (let b = 0; b < 5; b++) { const r = maille(boite(0.175, 0.036, 0.024, 0.01), mJante, 0, 0, s * 0.065); r.geometry.translate(0.1, 0, 0); r.rotation.z = b * Math.PI * 2 / 5; roue.add(r); }
  roue.add(maille(cylZ(0.035, 0.035, 0.03, 16), mFonce, 0, 0, s * 0.075));
  roue.position.set(x, RR, s * VOIE); piece(roue, 'pneus', [0, 0, s * 1.0], 0.18);
  const d = maille(gDisque, mDisque, x, RR, s * 0.6); piece(d, 'freins', [0, 0, s * 0.5], 0.24);
  const e = maille(gEtrier, mEtrier, x - 0.1 * (av ? 1 : -1) * 0, RR + 0.12, s * 0.6); e.position.y = RR + 0.135; e.position.x = x + (av ? -0.1 : 0.1); e.rotation.z = av ? 0.6 : -0.6; piece(e, 'freins', [0, 0.14, s * 0.72], 0.27);
  for (const k of [-1, 1]) { const pl = maille(boite(0.09, 0.11, 0.012, 0.004), mPlaq, e.position.x, e.position.y, s * 0.6 + k * 0.022); pl.rotation.z = e.rotation.z; piece(pl, 'freins', [0, 0.1, s * (0.6 + k * 0.05)], 0.26); }
  piece(maille(cylZ(0.06, 0.06, 0.1, 18), mFonce, x, RR, s * 0.53), 'structure', [0, 0, s * 0.2], 0.22);
  // suspension : jambe de force à l'avant, ressort et amortisseur séparés à l'arrière
  const g = new THREE.Group();
  const r = new THREE.Mesh(gRessort, mRessort); g.add(r);
  g.add(maille(new THREE.CylinderGeometry(0.028, 0.028, av ? 0.5 : 0.36, 14), mAmort, 0, av ? 0.18 : 0.14, 0));
  g.add(maille(new THREE.CylinderGeometry(0.085, 0.085, 0.015, 24), mAmort, 0, av ? 0.34 : 0.33, 0));
  g.position.set(av ? x : x + 0.05, av ? 0.38 : 0.33, s * (av ? 0.56 : 0.5));
  piece(g, 'amortisseurs', [0, 0.42, s * 0.18], 0.3);
}
{ const g = new THREE.Group();
  g.add(maille(cylZ(0.032, 0.032, 0.86, 16), mDir, 0, 0, 0));
  for (const s of [1, -1]) g.add(maille(cylZ(0.014, 0.014, 0.3, 10), mDir, 0.02, 0, s * 0.56));
  g.position.set(1.1, 0.34, 0); piece(g, 'geometrie', [-0.15, -0.12, 0], 0.3); }
GROUPES.pneus.ancre = { o: GROUPES.pneus.objs[0], p: v3(0, 0.22, 0.05) };
GROUPES.freins.ancre = { o: GROUPES.freins.objs[0], p: v3(0, 0.1, 0) };

/* ----- le moteur (transversal) et tout ce qui l'entoure ----- */
const mBloc = matiere('moteur', '#9aa1a8', { roughness: 0.5, metalness: 0.6, mix: 0.7 });
const mCulasse = matiere('moteur', '#b7bcc1', { roughness: 0.45, metalness: 0.55, mix: 0.7 });
const mCache = matiere('moteur', '#4e555d', { roughness: 0.4, metalness: 0.2, mix: 0.7 });
const mHuile = matiere('entretien', '#6f777f', { roughness: 0.5, metalness: 0.5 });
const mFiltre = matiere('entretien', '#c9ced2', { roughness: 0.4, metalness: 0.2 });
const mCourroie = matiere('distribution', '#2e3237', { roughness: 0.8 });
const mPoulie = matiere('distribution', '#9aa1a8', { roughness: 0.3, metalness: 0.85 });
const mCarter = matiere('distribution', '#5d656d', { roughness: 0.55, metalness: 0.3 });
const mBoite = matiere('embrayage', '#a2a8ae', { roughness: 0.45, metalness: 0.7 });
const mDisqueE = matiere('embrayage', '#6a7279', { roughness: 0.6, metalness: 0.4 });
const mMeca = matiere('embrayage', '#8b9299', { roughness: 0.35, metalness: 0.85 });
const MX = 1.3, MY = 0.44;
{ const g = new THREE.Group();
  g.add(maille(boite(0.42, 0.3, 0.6, 0.03), mBloc, 0, 0, 0));
  for (let i = 0; i < 4; i++) g.add(maille(boite(0.44, 0.03, 0.04, 0.01), mBloc, 0, -0.08 + 0 * i, -0.22 + i * 0.147));
  g.add(maille(boite(0.36, 0.12, 0.6, 0.03), mCulasse, -0.01, 0.21, 0));
  g.add(maille(boite(0.3, 0.06, 0.56, 0.025), mCache, -0.01, 0.3, 0));
  for (let i = 0; i < 4; i++) g.add(maille(new THREE.TorusGeometry(0.1, 0.022, 8, 18, Math.PI * 0.9), mCulasse, 0.2, 0.17, -0.21 + i * 0.14));
  g.add(maille(cylZ(0.055, 0.055, 0.58, 20), mCulasse, 0.28, 0.2, 0));
  g.position.set(MX, MY, -0.02); piece(g, 'moteur', [0, 0.75, 0], 0.3);
}
piece(maille(boite(0.4, 0.1, 0.52, 0.03), mHuile, MX, 0.24, -0.02), 'entretien', [0, -0.32, 0], 0.32);
piece(maille(new THREE.CylinderGeometry(0.048, 0.048, 0.12, 20), mFiltre, MX - 0.26, 0.36, 0.18), 'entretien', [-0.42, 0.25, 0.1], 0.34);
{ const b = maille(boite(0.24, 0.1, 0.3, 0.03), mFiltre, 1.02, 0.68, 0.4); piece(b, 'entretien', [0.15, 1.05, 0.2], 0.36); }
GROUPES.entretien.ancre = { o: GROUPES.entretien.objs[0], p: v3(0, 0, 0) };
GROUPES.moteur.ancre = { o: GROUPES.moteur.objs[0], p: v3(0, 0.35, 0) };
// la distribution, côté gauche du moteur (-z)
{ const zc = -0.36, pts = [];
  const P1 = [MX - 0.02, MY - 0.08, 0.09], P2 = [MX - 0.1, MY + 0.2, 0.065], P3 = [MX + 0.1, MY + 0.2, 0.065], P4 = [MX + 0.15, MY + 0.03, 0.042];
  const pou = [P1, P2, P3, P4];
  for (const [x, y, r] of pou) piece(maille(cylZ(r, r, 0.035, 28), mPoulie, x, y, zc), 'distribution', [0, 0.75, -0.62], 0.4);
  // la courroie : l'enveloppe des poulies, échantillonnée puis lissée
  const c = [[P1[0], P1[1] - P1[2] - 0.008], [P4[0] + 0.03, P4[1] - P4[2] - 0.01], [P4[0] + P4[2] + 0.008, P4[1]], [P3[0] + P3[2] + 0.008, P3[1]], [P3[0], P3[1] + P3[2] + 0.008], [P2[0], P2[1] + P2[2] + 0.008], [P2[0] - P2[2] - 0.008, P2[1]], [P1[0] - P1[2] - 0.008, P1[1]]];
  for (const [x, y] of c) pts.push([x, y, zc]);
  piece(new THREE.Mesh(tube(pts, 0.012, 120, true), mCourroie), 'distribution', [0, 0.75, -0.82], 0.42);
  piece(maille(boite(0.44, 0.48, 0.04, 0.05), mCarter, MX + 0.02, MY + 0.05, -0.42), 'distribution', [0, 0.75, -0.46], 0.38);
  GROUPES.distribution.ancre = { o: GROUPES.distribution.objs[4], p: v3(0, 0.1, 0) };
}
// la boîte de vitesses et l'embrayage, côté droit (+z)
{ const zb = 0.3;
  piece(maille(cylZ(0.19, 0.19, 0.025, 36), mDisqueE, MX - 0.02, MY - 0.08, zb + 0.03), 'embrayage', [0, 0.1, 0.42], 0.4);
  piece(maille(cylZ(0.2, 0.2, 0.045, 36), mMeca, MX - 0.02, MY - 0.08, zb + 0.07), 'embrayage', [0, 0.1, 0.55], 0.42);
  const g = new THREE.Group();
  g.add(maille(cylZ(0.23, 0.17, 0.2, 32), mBoite, 0, 0, 0.1));
  g.add(maille(boite(0.34, 0.3, 0.22, 0.05), mBoite, 0.02, -0.02, 0.3));
  g.position.set(MX - 0.02, MY - 0.08, zb + 0.1); piece(g, 'embrayage', [0, 0.1, 0.85], 0.44);
  GROUPES.embrayage.ancre = { o: GROUPES.embrayage.objs[0], p: v3(0, 0.12, 0) };
}
// le refroidissement et la climatisation (condenseur devant le radiateur, compresseur sur le moteur)
const gaufre = (() => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#9097a0';
  for (let i = 0; i < 64; i += 4) x.fillRect(i, 0, 1.4, 64); for (let i = 0; i < 64; i += 16) x.fillRect(0, i, 64, 2);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 4); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const mRad = matiere('structure', '#c9ced2', { roughness: 0.6, metalness: 0.3, map: gaufre, mix: 0 });
const mCond = matiere('climatisation', '#b9bfc5', { roughness: 0.5, metalness: 0.4, map: gaufre });
const mComp = matiere('climatisation', '#8f969d', { roughness: 0.35, metalness: 0.8 });
piece(maille(boite(0.05, 0.38, 1.1, 0.015), mRad, 1.73, 0.47, 0), 'structure', [0.32, 0.2, 0], 0.32);
piece(maille(boite(0.035, 0.34, 1.0, 0.012), mCond, 1.8, 0.46, 0), 'climatisation', [0.85, 0.35, 0], 0.36);
piece(maille(cylZ(0.06, 0.06, 0.16, 24), mComp, MX + 0.26, 0.36, 0.14), 'climatisation', [0.45, 0.62, 0.1], 0.38);
piece(new THREE.Mesh(tube([[MX + 0.28, 0.38, 0.2], [1.6, 0.44, 0.36], [1.77, 0.55, 0.44]], 0.014, 30), mComp), 'climatisation', [0.6, 0.45, 0.05], 0.38);
piece(maille(boite(0.22, 0.2, 0.42, 0.04), mCond, 0.68, 0.66, 0.2), 'climatisation', [-0.05, 0.75, 0.15], 0.4);
GROUPES.climatisation.ancre = { o: GROUPES.climatisation.objs[0], p: v3(0, 0.12, 0.3) };
// la batterie
const mBatt = matiere('batterie', '#3d444b', { roughness: 0.6 });
const mBorne = matiere('batterie', '#c2a24a', { roughness: 0.3, metalness: 0.9, mix: 0.4 });
{ const g = new THREE.Group();
  g.add(maille(boite(0.24, 0.18, 0.17, 0.02), mBatt, 0, 0, 0));
  g.add(maille(boite(0.25, 0.025, 0.18, 0.01), matiere('batterie', '#59616a', { roughness: 0.5 }), 0, 0.1, 0));
  for (const s of [-1, 1]) g.add(maille(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 12), mBorne, s * 0.08, 0.125, 0.05));
  g.position.set(1.5, 0.62, 0.5); piece(g, 'batterie', [0.05, 1.15, 0.12], 0.4); }
GROUPES.batterie.ancre = { o: GROUPES.batterie.objs[0], p: v3(0, 0.1, 0) };
// l'électronique : le calculateur et son faisceau, la prise de diagnostic sous la planche
const mCalc = matiere('diagnostic', '#7b838b', { roughness: 0.4, metalness: 0.6 });
const mFil = matiere('diagnostic', '#2f3439', { roughness: 0.7 });
piece(maille(boite(0.2, 0.05, 0.16, 0.012), mCalc, 0.9, 0.74, -0.56), 'diagnostic', [0, 0.95, -0.15], 0.42);
piece(new THREE.Mesh(tube([[0.9, 0.74, -0.48], [1.05, 0.76, -0.35], [1.2, 0.78, -0.15], [1.35, 0.77, 0.1], [1.45, 0.72, 0.3]], 0.012, 50), mFil), 'diagnostic', [0, 0.92, 0], 0.42);
piece(maille(boite(0.06, 0.04, 0.08, 0.01), mCalc, 0.42, 0.55, -0.35), 'diagnostic', [0, 0.35, -0.2], 0.42);
GROUPES.diagnostic.ancre = { o: GROUPES.diagnostic.objs[0], p: v3(0, 0.05, 0) };
// l'échappement
const mEch = matiere('echappement', '#8a9198', { roughness: 0.45, metalness: 0.8 });
{ const g = new THREE.Group();
  g.add(new THREE.Mesh(tube([[MX + 0.18, 0.5, -0.05], [MX + 0.05, 0.3, 0.02], [0.95, 0.17, 0.08], [0.2, 0.15, 0.08], [-0.6, 0.15, 0.12], [-1.3, 0.2, 0.3], [-1.75, 0.2, 0.42], [-2.05, 0.21, 0.45]], 0.026, 90), mEch));
  const cat = maille(new THREE.CapsuleGeometry(0.07, 0.24, 6, 18), mEch, 0.85, 0.165, 0.08); cat.rotation.z = Math.PI / 2; g.add(cat);
  const mil = maille(new THREE.CapsuleGeometry(0.075, 0.3, 6, 18), mEch, -0.25, 0.15, 0.09); mil.rotation.z = Math.PI / 2; g.add(mil);
  const ar = maille(new THREE.CapsuleGeometry(0.11, 0.32, 6, 20), mEch, -1.6, 0.2, 0.15); ar.rotation.x = Math.PI / 2; ar.scale.set(1, 1, 0.75); g.add(ar);
  piece(g, 'echappement', [-0.12, -0.36, 0], 0.36); }
GROUPES.echappement.ancre = { o: GROUPES.echappement.objs[0], p: v3(-1.6, 0.2, 0.15) };
GROUPES.amortisseurs.ancre = { o: GROUPES.amortisseurs.objs[0], p: v3(0, 0.36, 0) };
GROUPES.geometrie.ancre = { o: GROUPES.geometrie.objs[0], p: v3(0, 0, 0.45) };
// arbres de transmission (structure)
for (const s of [1, -1]) {
  const a = v3(MX - 0.02, MY - 0.08, s > 0 ? 0.42 : -0.25), b = v3(ROUES[0][0], RR, s * 0.52), d = b.clone().sub(a);
  const o = maille(new THREE.CylinderGeometry(0.022, 0.022, d.length(), 10), mFonce); o.position.copy(a).add(b).multiplyScalar(0.5);
  o.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); piece(o, 'structure', [0, 0.1, s * 0.3], 0.3);
}
for (const g of Object.values(GROUPES)) if (!g.ancre && g.objs[0]) g.ancre = { o: g.objs[0], p: v3(0, 0, 0) };

/* ------------------------------------------------------------------ contours : détection sur la profondeur */
const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: true });
rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.FloatType);
const compo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: {
    tCol: { value: rt.texture }, tDep: { value: rt.depthTexture }, uPx: { value: new THREE.Vector2(1, 1) },
    uH: { value: FOND_H.clone().convertSRGBToLinear() }, uB: { value: FOND_B.clone().convertSRGBToLinear() }, uEncre: { value: ENCRE.clone().convertSRGBToLinear() },
    uTrait: { value: 1.0 },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: /* glsl */`
    varying vec2 vUv; uniform sampler2D tCol; uniform sampler2D tDep; uniform vec2 uPx; uniform vec3 uH; uniform vec3 uB; uniform vec3 uEncre; uniform float uTrait;
    vec3 versSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
    void main(){
      vec4 c = texture2D(tCol, vUv);
      float d0 = texture2D(tDep, vUv).r;
      float dl = texture2D(tDep, vUv - vec2(uPx.x, 0.)).r, dr = texture2D(tDep, vUv + vec2(uPx.x, 0.)).r;
      float du = texture2D(tDep, vUv + vec2(0., uPx.y)).r, dd = texture2D(tDep, vUv - vec2(0., uPx.y)).r;
      float w0 = max(1e-6, 1.0 - d0);
      float lap = abs(dl + dr + du + dd - 4.0 * d0) / w0;
      float sil = (d0 < 0.99999) ? smoothstep(0.05, 0.2, lap) : 0.0;
      float pli = (d0 < 0.99999) ? smoothstep(0.0012, 0.004, lap) : 0.0;
      float e = max(sil * 0.95, pli * 0.55) * uTrait;
      vec3 fond = mix(uB, uH, smoothstep(0.05, 0.95, vUv.y));
      vec2 q = vUv - vec2(0.55, 0.45); fond *= 1.0 - dot(q, q) * 0.12;
      vec3 col = c.rgb * 0.86;
      col = col / (1.0 + max(vec3(0.0), col - 0.8) * 0.6);
      vec3 l = fond * (1.0 - c.a) + col;
      l = mix(l, uEncre, e);
      gl_FragColor = vec4(versSRGB(l), 1.0);
    }`,
}));
const sceneCompo = new THREE.Scene(); sceneCompo.add(compo);
const camCompo = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
renderer.setClearColor(0x000000, 0);

/* ------------------------------------------------------------------ les repères (étiquettes) et les cotes, en DOM */
const couche = S.couche;            // <div class="reperes">, ses enfants .rep[data-k] ; <svg class="cotes"> avec ses lignes
const REPS = {};
if (couche) couche.querySelectorAll('.rep').forEach((el) => { REPS[el.dataset.k] = { el, on: false, a: 0 }; });
const COTES = S.cotes;
const COTES_G = COTES ? Array.from(COTES.querySelectorAll('g.cote')) : [];
const COTE_DEF = [
  // [point a, point b, décalage de la ligne de cote, texte] en coordonnées voiture
  { a: v3(XAV, 0.0, 1.3), b: v3(-XAV, 0.0, 1.3), t: '4 000' },
  { a: v3(1.32, 0.0, 1.85), b: v3(-1.30, 0.0, 1.85), t: '2 620' },
  { a: v3(-2.35, 0.0, 0.0), b: v3(-2.35, 1.41, 0.0), t: '1 410' },
];

/* ------------------------------------------------------------------ la pose : cible écrite par la page, état lissé ici */
const cur = { az: 30, el: 14, z: 1, ty: 0.62, E: 0, dx: 0.18, dy: 0, fw: 0.6, fh: 0.88, fant: 0, cotes: 0, sway: 0, lift: 0 };
let premierCadre = true;
let premier = true, t0 = performance.now(), dernier = t0, tAcc = 0;
let largeur = 1, hauteur = 1, visible = true, survol = null, besoin = 3;
function cible() { return S.cible || {}; }
function redim() {
  const r = hote.getBoundingClientRect();
  const w = Math.max(2, Math.round(r.width)), h = Math.max(2, Math.round(r.height));
  if (w === largeur && h === hauteur) return;
  largeur = w; hauteur = h;
  renderer.setSize(w, h, false);
  const bw = Math.round(w * DPR), bh = Math.round(h * DPR);
  rt.setSize(bw, bh); rt.depthTexture.image.width = bw; rt.depthTexture.image.height = bh;
  compo.material.uniforms.uPx.value.set(1 / bw, 1 / bh);
  camera.aspect = w / h; besoin = 3;
}
new ResizeObserver(redim).observe(hote); redim();
document.addEventListener('visibilitychange', () => { dernier = performance.now(); besoin = 3; });
if ('IntersectionObserver' in window) new IntersectionObserver((e) => { visible = e[0].isIntersecting; besoin = 3; }).observe(hote);

const DEGAGE = { freins: ['pneus'], amortisseurs: ['pneus'], embrayage: ['moteur', 'pneus'], entretien: ['moteur', 'carrosserie'], geometrie: ['pneus'], batterie: ['carrosserie'], climatisation: ['carrosserie'], diagnostic: ['carrosserie'], distribution: ['carrosserie'] };
const visee = new THREE.Vector3(0, 0.62, 0), viseeC = new THREE.Vector3();
const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), tq = new THREE.Quaternion(), te = new THREE.Euler();
function poser(dt) {
  const c = cible();
  const k = premier ? 1 : 1 - Math.exp(-dt / 0.42);
  const kE = premier ? 1 : 1 - Math.exp(-dt / 0.55);
  let bouge = 0;
  for (const n of ['az', 'el', 'z', 'ty', 'dx', 'dy', 'fw', 'fh', 'fant', 'cotes', 'sway']) {
    const v = c[n] != null ? c[n] : cur[n]; const d = v - cur[n]; cur[n] += d * (n === 'fant' || n === 'cotes' ? kE : k); bouge = Math.max(bouge, Math.abs(d));
  }
  const vE = c.E != null ? c.E : 0; const dE = vE - cur.E; cur.E += dE * kE; bouge = Math.max(bouge, Math.abs(dE) * 10);
  // les groupes : sortis (f) et allumés (l)
  const lit = c.lit || [], foc = c.foc || null, deg = DEGAGE[foc] || [];
  for (const g of Object.values(GROUPES)) {
    const ft = foc === g.k ? 1 : (deg.indexOf(g.k) >= 0 ? (g.k === 'carrosserie' ? 0.45 : 0.9) : 0), lt = (lit.indexOf(g.k) >= 0 || survol === g.k) ? 1 : 0;
    const df = ft - g.f, dl = lt - g.l; g.f += df * kE; g.l += dl * (1 - Math.exp(-dt / 0.25));
    bouge = Math.max(bouge, Math.abs(df) * 5, Math.abs(dl) * 5);
  }
  premier = false;
  return bouge;
}
function eclater() {
  const E = cur.E, lift = 0.42 * lisse(0, 0.5, E);
  voiture.position.y = lift; tache.material.opacity = 0.85 * (1 - lisse(0.05, 0.6, E)) + 0.25;
  for (const p of PIECES) {
    const g = GROUPES[p.k];
    const e = lisse(p.st, p.st + 0.55, E);
    const sortie = e + g.f * (0.75 + 0.6 * (1 - E));
    p.o.position.copy(p.base).addScaledVector(p.ex, sortie);
    if (p.rot) { p.o.rotation.set(p.rot0.x + p.rot[0] * sortie, p.rot0.y + p.rot[1] * sortie, p.rot0.z + p.rot[2] * sortie); }
  }
}
const GRIS = new THREE.Color('#eceef0'), tc = new THREE.Color(), accL = ACC.clone();
function teinter() {
  const lit = (cible().lit || []).length > 0 || survol;
  for (const g of Object.values(GROUPES)) {
    for (const r of g.mats) {
      tc.copy(r.base);
      if (lit && g.l < 0.5 && g.k !== 'carrosserie' && g.k !== 'structure') tc.lerp(GRIS, 0.35 * (1 - g.l));
      if (g.l > 0) tc.lerp(accL, r.mix * g.l);
      r.m.color.copy(tc);
      r.m.emissive.copy(accL).multiplyScalar(0.18 * g.l * r.mix);
    }
  }
  FEUX_U.value = GROUPES.feux.l;
  // la carrosserie en fantôme quand on regarde l'intérieur voiture fermée
  const op = 1 - 0.78 * cur.fant;
  for (const o of CARRO) { const m = o.material; const base = m.userData.op0 != null ? m.userData.op0 : (m.userData.op0 = m.opacity); m.opacity = base * op; m.depthWrite = op > 0.97; }
}
function cadrer(tps) {
  const az = (cur.az + cur.sway * Math.sin(tps * 0.22)) * Math.PI / 180, el = cur.el * Math.PI / 180;
  const R = (2.1 + 1.2 * lisse(0, 1, cur.E)) / Math.max(0.2, cur.z);
  const vf = camera.fov * Math.PI / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
  const ang = Math.min(vf * cur.fh, hf * cur.fw);
  const dist = R / Math.sin(ang / 2);
  const ty = cur.ty + voiture.position.y;
  const foc = cible().foc, g = foc && GROUPES[foc];
  viseeC.set(0, ty, 0);
  if (g && g.ancre) { tmp.copy(g.ancre.p); g.ancre.o.localToWorld(tmp); viseeC.lerp(tmp, MOBILE ? 0.2 : 0.4); }
  visee.lerp(viseeC, premierCadre ? 1 : 0.08); premierCadre = false;
  camera.position.set(visee.x + Math.cos(el) * Math.cos(az) * dist, visee.y + Math.sin(el) * dist, visee.z + Math.cos(el) * Math.sin(az) * dist);
  camera.lookAt(visee);
  camera.near = Math.max(0.3, dist - 9); camera.far = dist + 30;
  camera.setViewOffset(largeur, hauteur, -cur.dx * largeur, -cur.dy * hauteur, largeur, hauteur);
  camera.updateProjectionMatrix();
}
function projeter(v) { tmp2.copy(v).project(camera); return [(tmp2.x * 0.5 + 0.5) * largeur, (-tmp2.y * 0.5 + 0.5) * hauteur, tmp2.z]; }
const VUS = [];
function reperes() {
  const tags = cible().tags || [];
  VUS.length = 0;
  for (const k in REPS) {
    const R = REPS[k], g = GROUPES[k], on = tags.indexOf(k) >= 0 && g && g.ancre;
    if (on !== R.on) { R.on = on; R.el.classList.toggle('on', on); }
    if (!on) continue;
    tmp.copy(g.ancre.p); g.ancre.o.localToWorld(tmp);
    const [x, y, z] = projeter(tmp);
    R.el.classList.toggle('lit', g.l > 0.5);
    R.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
    R.el.style.visibility = z < 1 ? '' : 'hidden';
    VUS.push([x, y, R]);
  }
  // plusieurs repères : on les écarte (en haut, en bas, à gauche) pour qu'ils ne se chevauchent pas
  VUS.sort((a, b) => a[0] - b[0]);
  VUS.forEach((v, i) => {
    if (!v[2].w) v[2].w = v[2].el.querySelector('span').offsetWidth || 120;
    const n = VUS.length, bas = n > 1 && i % 2 === 1, gauche = (v[0] + 60 + v[2].w > largeur - 8) || (n > 2 && i < n / 2 - 0.5 && v[0] > v[2].w + 70);
    if (v[2].bas !== bas) { v[2].bas = bas; v[2].el.classList.toggle('bas', bas); }
    if (v[2].gauche !== gauche) { v[2].gauche = gauche; v[2].el.classList.toggle('gauche', gauche); }
  });
  if (COTES) {
    const o = cur.cotes;
    COTES.style.opacity = o.toFixed(3);
    if (o > 0.01) COTES_G.forEach((gr, i) => {
      const d = COTE_DEF[i]; if (!d) return;
      if (MOBILE && i === 1) { gr.style.display = 'none'; return; }
      const a = d.a.clone(), b = d.b.clone(); if (camera.position.z < 0) { a.z = -a.z; b.z = -b.z; } if (i === 2 && camera.position.x < 0) { a.x = -a.x; b.x = -b.x; } voiture.localToWorld(a); voiture.localToWorld(b);
      const pa = projeter(a), pb = projeter(b);
      const l = gr.querySelectorAll('line');
      l[0].setAttribute('x1', pa[0]); l[0].setAttribute('y1', pa[1]); l[0].setAttribute('x2', pb[0]); l[0].setAttribute('y2', pb[1]);
      const dx = pb[0] - pa[0], dy = pb[1] - pa[1], n = Math.hypot(dx, dy) || 1, nx = -dy / n * 7, ny = dx / n * 7;
      l[1].setAttribute('x1', pa[0] - nx); l[1].setAttribute('y1', pa[1] - ny); l[1].setAttribute('x2', pa[0] + nx); l[1].setAttribute('y2', pa[1] + ny);
      l[2].setAttribute('x1', pb[0] - nx); l[2].setAttribute('y1', pb[1] - ny); l[2].setAttribute('x2', pb[0] + nx); l[2].setAttribute('y2', pb[1] + ny);
      const t = gr.querySelector('text'); const ang = Math.atan2(dy, dx) * 180 / Math.PI; const r = (ang > 90 || ang < -90) ? ang + 180 : ang;
      t.setAttribute('transform', 'translate(' + ((pa[0] + pb[0]) / 2 - nx * 1.6).toFixed(1) + ',' + ((pa[1] + pb[1]) / 2 - ny * 1.6).toFixed(1) + ') rotate(' + r.toFixed(1) + ')');
    });
  }
}

/* ------------------------------------------------------------------ toucher la voiture */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
const CIBLABLES = [];
voiture.traverse((o) => { if (o.isMesh && o.userData.k && o.userData.k !== 'structure') CIBLABLES.push(o); });
// la même découpe que le shader, en JS, pour que le doigt ne touche pas une partie de caisse invisible
function regionJS(p, n) {
  const u = (XAV - p.x) / LONG, pr = profil(borne(u)), Y = p.y, cote = Math.abs(n.z), Z = Math.abs(p.z);
  const top = pr.top, belt = pr.belt, bas = pr.bas;
  if (u > B.pb[0] && u < B.pb[1] && Y > belt + 0.03 && Z < pr.wt - 0.07 && cote < 0.6) return 7;
  if (u > B.cap[0] && u < B.cap[1] && Y > belt - 0.03) return 1;
  if (cote > 0.42 && Y > bas + 0.08 && Y < top - 0.05 && u > B.pav[0] && u < B.pav[1]) return p.z > 0 ? 3 : 2;
  if (cote > 0.42 && Y > bas + 0.08 && Y < top - 0.05 && u > B.par[0] && u < B.par[1]) return p.z > 0 ? 5 : 4;
  if (u > B.hay && Y > bas + 0.34) return 6;
  return 0;
}
function viser(ev) {
  const r = renderer.domElement.getBoundingClientRect();
  ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const hits = ray.intersectObjects(CIBLABLES, false);
  for (const h of hits) {
    if (h.object.userData.corps) {
      const p = h.object.worldToLocal(h.point.clone());
      if (Math.abs(p.z) > 0.47 && (Math.hypot(p.x - ROUES[0][0], p.y - RR) < ARCHE || Math.hypot(p.x - ROUES[1][0], p.y - RR) < ARCHE)) continue;
      if (h.face && regionJS(p, h.face.normal) !== h.object.userData.reg) continue;
    }
    return h.object.userData.k;
  }
  return null;
}
let bas0 = null;
renderer.domElement.addEventListener('pointerdown', (ev) => { bas0 = [ev.clientX, ev.clientY]; });
renderer.domElement.addEventListener('pointerup', (ev) => {
  if (!cible().pick || !bas0 || Math.hypot(ev.clientX - bas0[0], ev.clientY - bas0[1]) > 8) return;
  const k = viser(ev); if (k && S.pick) S.pick(k);
});
if (!MOBILE) renderer.domElement.addEventListener('pointermove', (ev) => {
  if (!cible().pick) { if (survol) { survol = null; renderer.domElement.style.cursor = ''; } return; }
  const k = viser(ev); const s = k && S.ciblable && S.ciblable(k) ? k : null;
  if (s !== survol) { survol = s; renderer.domElement.style.cursor = s ? 'pointer' : ''; if (S.survol) S.survol(s); besoin = 3; }
});
renderer.domElement.addEventListener('pointerleave', () => { if (survol) { survol = null; if (S.survol) S.survol(null); besoin = 3; } });

/* ------------------------------------------------------------------ la boucle */
function image(now) {
  requestAnimationFrame(image);
  const dt = Math.min(0.05, (now - dernier) / 1000); dernier = now;
  if (document.hidden || !visible || S.pause) return;
  tAcc += dt;
  const b = poser(dt);
  const c = cible();
  if (b < 0.0004 && !(cur.sway > 0.05) && besoin <= 0 && !S.force) return;   // rien ne bouge : on ne redessine pas
  besoin = Math.max(0, besoin - 1);
  eclater(); teinter(); cadrer(tAcc); reperes();
  soleil.target.position.set(0, 0.5, 0);
  renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, camera);
  renderer.setRenderTarget(null); renderer.render(sceneCompo, camCompo);
  if (!S.pret3d) { S.pret3d = true; if (S.surPret) S.surPret(); }
}
const go = () => requestAnimationFrame(image);
if (renderer.compileAsync) renderer.compileAsync(scene, camera).then(go, go); else go();
S.reveil = () => { besoin = 3; };
