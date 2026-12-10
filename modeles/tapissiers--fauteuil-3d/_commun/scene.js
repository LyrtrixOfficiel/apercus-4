// Le fauteuil : la scène 3D temps réel (module ES, three.js r161 en copie locale, aucune requête externe).
// Un cabriolet Louis XV construit en code au milieu d'un atelier de tapissier, sous une verrière. La page (fauteuil.js)
// tient le récit : elle écrit dans window.FAUTEUIL la prise de vue voulue (S.cible), le nombre de couches retirées
// (S.defait, de 0 : habillé, à 5 : carcasse nue ; S.defaitForce le tient pendant l'ouverture), la coupe (S.coupe), la garniture
// (S.garniture : crin ou mousse) et le tissu (S.tissu, S.tissuV). Ici, tout rejoint ces cibles en douceur.
// Tout est procédural : carcasse balayée le long de courbes, garnitures en coussins paramétriques, tissus écrits en shader
// (velours, lin, rayures, bouclette, cuir, toile de Jouy dessinée au canevas), crin, ressorts biconiques, sangles de jute,
// clous de tapissier. Le rendu s'arrête quand l'onglet est caché ou que la scène n'est pas visible.
import * as THREE from './js/three.module.min.js';

const S = window.FAUTEUIL;
const html = document.documentElement;
const MOBILE = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 560;
const CALME = html.classList.contains('calme');
const V3 = THREE.Vector3;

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
function fbm2(x, y, o = 3) { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * bruit2(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.2; a *= 0.5; } return s; }
const R = alea(4242);

// Le bruit vient d'une texture calculée une fois en JavaScript (texBruit) : des shaders courts, vite compilés partout
// (sous Direct3D, des boucles de bruit déroulées coûtaient plus de 15 secondes de compilation).
const GLSL = /* glsl */`
uniform sampler2D uBruit;
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float bruit(vec2 p) { return texture(uBruit, p / 16.0).r; }
float fbm(vec2 p) { return texture(uBruit, p / 8.0).g; }
float cellule(vec2 p) { return texture(uBruit, p / 32.0).b; }
float grain(vec2 p) { return texture(uBruit, p / 256.0).a; }
// relief : perturbe la normale (espace vue) avec la hauteur h, sans carte de normales
vec3 relief(vec3 n, float h, float force) {
  vec3 pos = -vViewPosition; vec3 dpx = dFdx(pos), dpy = dFdy(pos);
  float dhx = dFdx(h), dhy = dFdy(h);
  vec3 r1 = cross(dpy, n), r2 = cross(n, dpx); float det = dot(dpx, r1);
  vec3 grad = sign(det) * (dhx * r1 + dhy * r2);
  return normalize(abs(det) * n - force * grad);
}
// estompe un motif fin quand il devient plus petit que le pixel (pas de moiré)
float net(vec2 q) { return 1.0 - smoothstep(0.3, 0.85, length(fwidth(q))); }
`;
function texBruit() {
  // R : bruit de valeur (16 mailles par carreau), G : fbm (8 mailles, 5 octaves), B : cellules (32), A : grain blanc ; tout se raccorde
  const N = 256, d = new Uint8Array(N * N * 4);
  const hp = (x, y, p) => h2(((x % p) + p) % p, ((y % p) + p) % p);
  const vn = (x, y, p) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hp(ix, iy, p), b = hp(ix + 1, iy, p), c = hp(ix, iy + 1, p), e = hp(ix + 1, iy + 1, p);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + e) * ux * uy;
  };
  const C = 32, pc = (i, j) => { const ii = ((i % C) + C) % C, jj = ((j % C) + C) % C; return [h2(ii * 1.31 + 7, jj * 2.17 + 3), h2(ii * 3.7 + 1, jj * 1.9 + 11)]; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, k = (y * N + x) * 4;
    d[k] = vn(u * 16, v * 16, 16) * 255;
    let f = 0, am = 0.5, fr = 8; for (let o = 0; o < 5; o++) { f += am * vn(u * fr + o * 3, v * fr + o * 5, fr); am *= 0.5; fr *= 2; }
    d[k + 1] = Math.min(255, f / 0.97 * 255);
    const cx = u * C, cy = v * C, ix = Math.floor(cx), iy = Math.floor(cy); let m = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const [ox, oy] = pc(ix + i, iy + j); const dx = ix + i + ox - cx, dy = iy + j + oy - cy; m = Math.min(m, dx * dx + dy * dy); }
    d[k + 2] = Math.min(1, Math.sqrt(m)) * 255;
    d[k + 3] = h2(x * 1.7 + 0.3, y * 3.1 + 0.7) * 255;
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true;
  return t;
}

/* ------------------------------------------------------------------ rendu */
function webgl2() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (x) { return false; } }
if (!S || !webgl2()) { if (S && S.repli) S.repli('webgl'); }
else { try { demarrer(); } catch (x) { console.warn('scène 3D', x); if (S.repli) S.repli('erreur'); } }

function demarrer() {
  const CH = S.chrono = { debut: performance.now() };
  const hote = document.getElementById('scene');
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: false, preserveDrawingBuffer: false });
  const DPR = Math.min(window.devicePixelRatio || 1, MOBILE ? 1.5 : 2);
  renderer.setPixelRatio(DPR);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = (S.ambiance && S.ambiance.expo) || 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;
  hote.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const AMB = S.ambiance || {};
  const cMur = new THREE.Color(AMB.mur || '#e6ddcf');
  scene.background = new THREE.Color(AMB.fond || '#d8cfc0');
  scene.fog = new THREE.Fog(new THREE.Color(AMB.fond || '#d8cfc0'), 9, 22);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 60);

  // uEnvol : la distance d'envol des morceaux d'une couche (1 : l'éclaté du savoir-faire ; S.envol la réduit pendant l'ouverture)
  const U = { uTemps: { value: 0 }, uBruit: { value: texBruit() }, uEnvol: { value: 1 } };
  const ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  /* -------- injection dans les matières de three (ombres, lumière, brume, coupe) -------- */
  // o : cle, uniforms, vtete, vdebut, ftete, couleur, rugo, normale, decal (true : la couche peut s'envoler)
  function matiere(mat, o) {
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U, o.uniforms || {});
      const vdec = o.decal ? `
        float pr = clamp(uDefait * 1.45 - aRetard, 0.0, 1.0);
        float ee = pr * pr * (3.0 - 2.0 * pr);
        transformed += aDecal * ee * uEnvol;
        transformed += objectNormal * sin(position.x * 23.0 + position.z * 17.0 + position.y * 11.0 + uTemps * 2.5) * 0.012 * sin(pr * 3.14159);
        vP = pr;` : 'vP = 0.0;';
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTemps;\nuniform float uEnvol;\nuniform float uDefait;\nattribute vec2 aUv;\nattribute vec3 aDecal;\nattribute float aRetard;\nvarying vec2 vUvM;\nvarying vec3 vPosL;\nvarying float vP;\n' + (o.vtete || ''))
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvUvM = aUv; vPosL = position;\n' + vdec + (o.vdebut || ''));
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uTemps;\nuniform float uDefait;\nuniform float uCoupe;\nuniform vec3 uCoupeN;\nvarying vec2 vUvM;\nvarying vec3 vPosL;\nvarying float vP;\nfloat gH = 0.0; float gR = -1.0; float gF = 1.0;\n' + GLSL + (o.ftete || ''))
        .replace('#include <map_fragment>', '#include <map_fragment>\n' + (o.couleur || '') + (o.decal ? `
          if (vP > 0.35) { float fr = bruit(vUvM * vec2(70.0, 9.0)) * 0.6 + bruit(vUvM * 260.0) * 0.4; if (fr < (vP - 0.35) / 0.6) discard; }` : '') + `
          if (uCoupe > 0.5 && !gl_FrontFacing) diffuseColor.rgb *= 0.9;`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif (gR >= 0.0) roughnessFactor = gR;\n' + (o.rugo || ''))
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.normale || '') + '\nif (uCoupe > 0.5 && !gl_FrontFacing) normal = uCoupeN;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (uCoupe > 0.5 && !gl_FrontFacing) totalEmissiveRadiance += diffuseColor.rgb * 0.45;');
    };
    mat.customProgramCacheKey = () => o.cle;
    return mat;
  }
  // chaque couche a son propre « défait » ; la coupe est partagée par toutes les matières du fauteuil
  const COUPE = { uCoupe: { value: 0 }, uCoupeN: { value: new V3(1, 0, 0) } };
  const plan = new THREE.Plane(new V3(1, 0, 0), 3);
  const plans = [plan];
  function duFauteuil(mat, uDefait) {
    mat.side = THREE.DoubleSide; mat.clippingPlanes = plans; mat.clipShadows = true;
    return mat;
  }
  const uniDefait = () => ({ value: 0 });

  /* ================================================================== géométries */
  function geom(pos, uv, idx, extra) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aUv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    if (extra) for (const k in extra) g.setAttribute(k, new THREE.Float32BufferAttribute(extra[k].a, extra[k].n));
    g.computeVertexNormals();
    return g;
  }
  // assemble plusieurs géométries (mêmes attributs) en une seule
  function fondre(liste) {
    const noms = Object.keys(liste[0].attributes);
    const out = {}; noms.forEach((n) => { out[n] = []; });
    const idx = []; let base = 0;
    for (const g of liste) {
      noms.forEach((n) => { const a = g.attributes[n]; for (let i = 0; i < a.array.length; i++) out[n].push(a.array[i]); });
      const ix = g.index.array; for (let i = 0; i < ix.length; i++) idx.push(ix[i] + base);
      base += g.attributes.position.count;
    }
    const r = new THREE.BufferGeometry();
    noms.forEach((n) => r.setAttribute(n, new THREE.Float32BufferAttribute(out[n], liste[0].attributes[n].itemSize)));
    r.setIndex(idx);
    return r;
  }
  // ajoute les attributs d'envol (direction, retard) à une géométrie
  function envol(g, f) {
    const p = g.attributes.position, n = p.count, d = new Float32Array(n * 3), r = new Float32Array(n);
    const v = new V3(), o = new V3();
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, i); r[i] = f(v, o.set(0, 0, 0)); d[i * 3] = o.x; d[i * 3 + 1] = o.y; d[i * 3 + 2] = o.z; }
    g.setAttribute('aDecal', new THREE.BufferAttribute(d, 3)); g.setAttribute('aRetard', new THREE.BufferAttribute(r, 1));
    return g;
  }
  function sansEnvol(g) {
    const n = g.attributes.position.count;
    if (!g.attributes.aDecal) g.setAttribute('aDecal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    if (!g.attributes.aRetard) g.setAttribute('aRetard', new THREE.BufferAttribute(new Float32Array(n), 1));
    if (!g.attributes.aUv) g.setAttribute('aUv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    return g;
  }
  // coordonnées de texture « au mètre » pour une boîte ou un objet quelconque (selon la face)
  function uvMonde(g, ech = 1) {
    const p = g.attributes.position, nn = g.attributes.normal, n = p.count, uv = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ax = Math.abs(nn.getX(i)), ay = Math.abs(nn.getY(i)), az = Math.abs(nn.getZ(i));
      if (ay >= ax && ay >= az) { uv[i * 2] = x * ech; uv[i * 2 + 1] = z * ech; }
      else if (ax >= az) { uv[i * 2] = z * ech; uv[i * 2 + 1] = y * ech; }
      else { uv[i * 2] = x * ech; uv[i * 2 + 1] = y * ech; }
    }
    g.setAttribute('aUv', new THREE.BufferAttribute(uv, 2));
    return sansEnvol(g);
  }

  // balayage d'un profil (super-ellipse) le long d'une courbe : la carcasse, les ficelles, le galon
  function balayage(pts, o) {
    const ferme = !!o.ferme, n = o.n || 64, an = o.anneau || 12, pe = o.p || 4;
    const courbe = pts.getPointAt ? pts : new THREE.CatmullRomCurve3(pts.map((a) => (a.isVector3 ? a : new V3(a[0], a[1], a[2]))), ferme, 'centripetal');
    const L = courbe.getLength();
    const pos = [], uv = [], idx = [];
    const N = ferme ? n : n + 1;
    const T = new V3(), B = new V3(), Nn = new V3(), P = new V3(), q = new V3();
    let perim = 0;
    for (let i = 0; i < N; i++) {
      const t = i / n;
      courbe.getPointAt(Math.min(t, 1), P); courbe.getTangentAt(Math.min(t, 1), T);
      const ref = typeof o.ref === 'function' ? o.ref(P, t) : (o.ref || new V3(0, 1, 0));
      B.crossVectors(T, ref).normalize(); Nn.crossVectors(B, T).normalize();
      const pr = o.profil(t, P);
      perim = (pr.w + pr.h) * 1.6;
      for (let j = 0; j <= an; j++) {
        const a = (j / an) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        const ex = Math.sign(c) * Math.pow(Math.abs(c), 2 / pe), ey = Math.sign(s) * Math.pow(Math.abs(s), 2 / pe);
        q.copy(P).addScaledVector(B, ex * pr.w / 2).addScaledVector(Nn, ey * pr.h / 2 + (pr.dy || 0));
        pos.push(q.x, q.y, q.z); uv.push(t * L, (j / an) * perim);
      }
    }
    const R1 = an + 1;
    for (let i = 0; i < N - (ferme ? 0 : 1); i++) {
      const i2 = (i + 1) % N;
      for (let j = 0; j < an; j++) {
        const a = i * R1 + j, b = i2 * R1 + j, c = i2 * R1 + j + 1, d = i * R1 + j + 1;
        idx.push(a, b, d, b, c, d);
      }
    }
    if (!ferme && o.bouts !== false) {
      for (const [i, sens] of [[0, -1], [N - 1, 1]]) {
        let cx = 0, cy = 0, cz = 0;
        for (let j = 0; j < an; j++) { cx += pos[(i * R1 + j) * 3]; cy += pos[(i * R1 + j) * 3 + 1]; cz += pos[(i * R1 + j) * 3 + 2]; }
        const ci = pos.length / 3; pos.push(cx / an, cy / an, cz / an); uv.push(i === 0 ? 0 : L, 0);
        for (let j = 0; j < an; j++) { const a = i * R1 + j, b = i * R1 + j + 1; if (sens < 0) idx.push(ci, b, a); else idx.push(ci, a, b); }
      }
    }
    const g = geom(pos, uv, idx);
    // raccord de la couture de l'anneau : mêmes normales des deux côtés
    const nr = g.attributes.normal;
    for (let i = 0; i < N; i++) {
      const a = i * R1, b = i * R1 + an;
      const x = nr.getX(a) + nr.getX(b), y = nr.getY(a) + nr.getY(b), z = nr.getZ(a) + nr.getZ(b), l = Math.hypot(x, y, z) || 1;
      nr.setXYZ(a, x / l, y / l, z / l); nr.setXYZ(b, x / l, y / l, z / l);
    }
    g.userData.courbe = courbe;
    return sansEnvol(g);
  }

  // carré arrondi : (cs, ct) de [-1,1]² vers un carré aux coins adoucis
  function arrondi(cs, ct, m) {
    return [mel(cs, cs * Math.sqrt(1 - ct * ct / 2), m), mel(ct, ct * Math.sqrt(1 - cs * cs / 2), m)];
  }
  // coussin paramétrique fermé : le dessus bombé, le bord roulé, la paroi, et le fond (« le dos ») ; la grille déborde du
  // carré [-1,1]² de k de chaque côté : ce débord se replie sur le bord, comme le tissu qui passe par-dessus la ceinture.
  function coussin(o) {
    const nS = o.nS || 36, nT = o.nT || 36, k = 0.35;
    const pos = [], uv = [], idx = [];
    const Lb = (o.rayon * Math.PI / 2 + Math.max(0, o.epais - o.rayon)) / k; // longueur du repli par unité de grille
    const pt = (s, t) => {
      const cs = borne(s, -1, 1), ct = borne(t, -1, 1);
      const ds = Math.max(Math.abs(s) - 1, 0) / k, dt = Math.max(Math.abs(t) - 1, 0) / k;
      const d = Math.min(1, Math.hypot(ds, dt));
      const [a, b] = o.contour(cs, ct);
      let oa = 0, ob = 0;
      if (d > 0) {
        const e = 0.02, [ia, ib] = o.contour(cs - Math.sign(s) * e * (ds > 0), ct - Math.sign(t) * e * (dt > 0));
        oa = a - ia; ob = b - ib; const l = Math.hypot(oa, ob) || 1; oa /= l; ob /= l;
      }
      const H = o.epais + (o.haut ? o.haut(cs, ct) : 0);
      const r = Math.min(o.rayon, H * 0.9);
      let off, h;
      if (d < 0.5) { const ph = (d / 0.5) * Math.PI / 2; off = r * Math.sin(ph); h = H - r * (1 - Math.cos(ph)); }
      else { const w = (d - 0.5) / 0.5; off = r + 0.18 * r * Math.sin(Math.PI * w); h = (H - r) * (1 - w); }
      if (o.bosse) h += o.bosse(a, b, d) * (1 - d * 0.6);
      const w = o.monde(a + oa * off, b + ob * off, h);
      return [w, cs * o.ua + Math.sign(s) * ds * k * Lb * 0.5 * (o.ua / 0.25), ct * o.ub + Math.sign(t) * dt * k * Lb * 0.5 * (o.ub / 0.25)];
    };
    const W = nS + 1;
    for (let j = 0; j <= nT; j++) for (let i = 0; i <= nS; i++) {
      const s = -1 - k + (2 + 2 * k) * (i / nS), t = -1 - k + (2 + 2 * k) * (j / nT);
      const [w, u, v] = pt(s, t);
      pos.push(w.x, w.y, w.z); uv.push(u, v);
    }
    for (let j = 0; j < nT; j++) for (let i = 0; i < nS; i++) {
      const a = j * W + i, b = a + 1, c = a + W + 1, d = a + W;
      idx.push(a, d, b, b, d, c);
    }
    if (o.fond !== false) {
      // le fond : une grille plate posée sur la base du contour
      const base = pos.length / 3, m = 14;
      for (let j = 0; j <= m; j++) for (let i = 0; i <= m; i++) {
        const cs = -1 + 2 * i / m, ct = -1 + 2 * j / m;
        const [a, b] = o.contour(cs, ct);
        const w = o.monde(a, b, 0.0005);
        pos.push(w.x, w.y, w.z); uv.push(cs * o.ua, ct * o.ub);
      }
      for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) {
        const a = base + j * (m + 1) + i, b = a + 1, c = a + m + 2, d = a + m + 1;
        idx.push(a, b, d, b, c, d);
      }
    }
    return geom(pos, uv, idx);
  }
  // le pourtour d'un contour (pour les clous, la ceinture, le cadre du dossier)
  function pourtour(contour, n, decalage) {
    const pts = [];
    const e = 0.01;
    for (let i = 0; i < n; i++) {
      const u = (i / n) * 4; let cs, ct;
      if (u < 1) { cs = -1 + 2 * u; ct = 1; } else if (u < 2) { cs = 1; ct = 1 - 2 * (u - 1); } else if (u < 3) { cs = 1 - 2 * (u - 2); ct = -1; } else { cs = -1; ct = -1 + 2 * (u - 3); }
      const [a, b] = contour(cs, ct);
      const [ia, ib] = contour(cs * (1 - e), ct * (1 - e));
      let oa = a - ia, ob = b - ib; const l = Math.hypot(oa, ob) || 1; oa /= l; ob /= l;
      pts.push({ a: a + oa * decalage, b: b + ob * decalage, oa, ob, cs, ct });
    }
    return pts;
  }

  /* ================================================================== le fauteuil : sa forme */
  // L'assise : ct = -1 au fond, +1 devant. La ceinture est bombée devant.
  const contourAssise = (cs, ct) => {
    const [rs, rt] = arrondi(cs, ct, 0.34);
    const f = (rt + 1) / 2;
    return [rs * (0.205 + 0.04 * f), -0.17 + f * 0.355 + 0.035 * (1 - rs * rs) * Math.pow(Math.max(rt, 0), 1.5)];
  };
  const Y_CEINT = 0.335, H_CEINT = 0.058, Y_ASS = Y_CEINT + H_CEINT / 2 - 0.004;
  const mondeAssise = (a, b, h) => new V3(a, Y_ASS + h, b);

  // Le dossier en médaillon, incliné de 13°, creusé (les côtés viennent vers l'avant).
  const INCL = 13 * Math.PI / 180, YB0 = 0.405, ZB0 = -0.168;
  const baseDos = (a, b) => new V3(a, YB0 + b * Math.cos(INCL), ZB0 - b * Math.sin(INCL) + 0.05 * Math.pow(a / 0.21, 2));
  const _na = new V3(), _nb = new V3();
  function normaleDos(a, b) {
    _na.copy(baseDos(a + 0.001, b)).sub(baseDos(a - 0.001, b));
    _nb.copy(baseDos(a, b + 0.001)).sub(baseDos(a, b - 0.001));
    return new V3().crossVectors(_na, _nb).normalize();
  }
  const mondeDos = (a, b, h) => baseDos(a, b).addScaledVector(normaleDos(a, b), h);
  const contourDos = (cs, ct) => {
    const m = 0.3 + 0.45 * Math.max(ct, 0);
    const [rs, rt] = arrondi(cs, ct, m);
    const hw = 0.19 + 0.012 * (1 - rt * rt) - 0.03 * Math.pow(Math.max(rt, 0), 3);
    return [rs * hw, 0.04 + (rt + 1) / 2 * 0.43 + 0.035 * (1 - rs * rs) * Math.pow(Math.max(rt, 0), 2)];
  };

  // Les accotoirs : du montant du dossier jusqu'à la ceinture, en coup de fouet.
  const bordAss = pourtour(contourAssise, 240, 0.012);
  const ptAss = (cs, ct) => { const [a, b] = contourAssise(cs, ct); return new V3(a, Y_CEINT, b); };
  function accotoir(sx) {
    const dep = mondeDos(sx * 0.215, 0.2, -0.004);
    const fin = ptAss(sx, 0.55); fin.x += sx * 0.016; fin.y = Y_CEINT + 0.02;
    return [dep, new V3(sx * 0.245, 0.618, -0.08), new V3(sx * 0.262, 0.626, 0.04), new V3(sx * 0.272, 0.612, 0.14),
      new V3(sx * 0.276, 0.572, 0.178), new V3(sx * 0.27, 0.5, 0.164), new V3(fin.x * 1.01, 0.43, fin.z + 0.012), fin];
  }
  const ACC = [-1, 1].map((sx) => new THREE.CatmullRomCurve3(accotoir(sx), false, 'centripetal'));
  // la manchette : sur le dessus de l'accotoir, de z = -0,05 à 0,115
  const ACC_PTS = ACC.map((c) => c.getSpacedPoints(300).filter((p) => p.y > 0.55));
  function surAccotoir(sx, z) {
    const pts = ACC_PTS[sx < 0 ? 0 : 1]; let best = pts[0], bd = 1e9;
    for (let i = 0; i < pts.length; i++) { const d = Math.abs(pts[i].z - z); if (d < bd) { bd = d; best = pts[i]; } }
    return best;
  }
  const contourManch = (cs, ct) => { const [rs, rt] = arrondi(cs, ct, 0.6); return [rs * 0.021, 0.032 + rt * 0.082]; };
  const mondeManch = (sx) => (a, b, h) => { const p = surAccotoir(sx, b); return new V3(p.x + a, p.y + 0.012 + h, b); };

  /* ================================================================== les matières */
  // Deux shaders seulement (un standard, un physique pour les tissus), chacun avec ses « modes » : sous Direct3D chaque
  // programme coûte des centaines de millisecondes à compiler, on en garde le moins possible.
  const glUber = `
    vec2 q = vUvM;
    if (uMode < 0.5) { gR = -1.0; }
    else if (uMode < 1.5) { // bois de hêtre ciré : fil le long de la pièce (aUv.x = longueur, aUv.y = tour)
      float veine = fbm(vec2(q.x * 2.2, q.y * 38.0));
      float cerne = sin(q.y * 140.0 + fbm(q * vec2(3.0, 24.0)) * 9.0);
      float fin2 = bruit(vec2(q.x * 30.0, q.y * 400.0));
      vec3 cb = uCol * (0.74 + 0.36 * veine + 0.05 * cerne + 0.08 * fin2);
      cb = mix(cb, cb * vec3(1.06, 0.97, 0.88), smoothstep(0.4, 0.8, bruit(q * vec2(1.5, 6.0))));
      diffuseColor.rgb = cb; gR = 0.34 + 0.2 * veine; gH = veine * 0.6 + fin2 * 0.15;
    } else if (uMode < 2.5) { // toile blanche (coton écru, armure toile)
      vec2 t = q * 700.0; float kf = net(t); vec2 f = fract(t) - 0.5; float chk = mod(floor(t.x) + floor(t.y), 2.0);
      float fil = mix(0.5, chk > 0.5 ? 1.0 - abs(f.y) * 2.0 : 1.0 - abs(f.x) * 2.0, kf);
      float pli = fbm(q * vec2(6.0, 9.0));
      diffuseColor.rgb = vec3(0.86, 0.83, 0.77) * (0.92 + 0.06 * fil + 0.06 * pli); gH = fil * 0.4 + pli * 1.2; gR = 0.93;
    } else if (uMode < 3.5) { // crin : une masse de fibres frisées, noire et brune, qui brille un peu
      float w1 = fbm(q * 11.0) * 16.0, w2 = fbm(q * 9.0 + 7.0) * 16.0;
      float f1 = abs(sin(dot(q, vec2(0.8, 0.6)) * 170.0 + w1));
      float f2 = abs(sin(dot(q, vec2(-0.5, 0.86)) * 150.0 + w2));
      float kf = net(q * 170.0);
      float poil = (smoothstep(0.35, 0.0, f1) + smoothstep(0.3, 0.0, f2) * 0.7) * kf;
      float touffe = fbm(q * 5.0);
      vec3 fond = mix(vec3(0.022, 0.018, 0.015), vec3(0.06, 0.045, 0.032), touffe);
      vec3 meche = mix(vec3(0.085, 0.065, 0.05), vec3(0.13, 0.115, 0.1), smoothstep(0.55, 0.8, bruit(q * 4.0)));
      diffuseColor.rgb = mix(fond, meche, clamp(poil, 0.0, 1.0) * 0.45);
      gH = poil * 1.2 + touffe * 2.0; gR = 0.38 + 0.3 * (1.0 - poil);
    } else if (uMode < 4.5) { // mousse : polyuréthane jaune pâle, alvéolé
      float pores = cellule(q * 900.0); float t = fbm(q * 12.0);
      diffuseColor.rgb = vec3(0.86, 0.74, 0.46) * (0.9 + 0.12 * t) * (1.0 - 0.25 * smoothstep(0.35, 0.05, pores));
      gH = smoothstep(0.4, 0.0, pores) * 0.5 + t * 0.4; gR = 1.0;
    } else if (uMode < 5.5) { // ficelle de guindage
      float tor = sin(q.x * 1400.0 + q.y * 900.0) * 0.5 + 0.5;
      diffuseColor.rgb = vec3(0.62, 0.5, 0.33) * (0.85 + 0.2 * tor * net(q * 1400.0)); gR = 0.95;
    } else if (uMode < 6.5) { // sangle de jute, deux filets rouges
      float kf = net(q * 600.0); float serge = sin((q.x + q.y) * 1900.0) * 0.5 + 0.5;
      float y = fract(q.y / 0.07);
      float filet = (smoothstep(0.13, 0.15, y) - smoothstep(0.18, 0.2, y)) + (smoothstep(0.8, 0.82, y) - smoothstep(0.85, 0.87, y));
      vec3 c = vec3(0.56, 0.42, 0.24) * (0.86 + 0.14 * serge * kf + 0.12 * fbm(q * 30.0));
      diffuseColor.rgb = mix(c, vec3(0.42, 0.08, 0.06), clamp(filet, 0.0, 1.0) * 0.85); gH = serge * kf; gR = 0.95;
    } else if (uMode < 7.5) { // galon tressé
      float tr = sin(q.x * 520.0 + (q.y > 0.006 ? 1.6 : 0.0)) * 0.5 + 0.5; float kf = net(q * 520.0);
      diffuseColor.rgb = uCol * (0.75 + 0.35 * tr * kf); gH = tr * kf; gR = 0.55;
    } else if (uMode < 8.5) { // la housse (drap de coton)
      float pli = fbm(q * vec2(3.0, 5.0)); diffuseColor.rgb = vec3(0.9, 0.88, 0.84) * (0.9 + 0.1 * pli); gH = pli; gR = 0.95;
    } else if (uMode < 9.5) { // plancher : larges lames de chêne usé
      float lame = floor(q.x / 0.19); float dec = h21(vec2(lame, 3.0)) * 2.4;
      float bout = floor((q.y + dec) / 2.2); float id = h21(vec2(lame, bout));
      float fx = fract(q.x / 0.19), fy = fract((q.y + dec) / 2.2);
      float joint = smoothstep(0.0, 0.012, fx) * smoothstep(1.0, 0.988, fx) * smoothstep(0.0, 0.003, fy) * smoothstep(1.0, 0.997, fy);
      float veine = fbm(vec2(q.x * 30.0 + id * 9.0, q.y * 1.6)); float use = fbm(q * 0.6);
      vec3 c = uCol * (0.86 + 0.2 * id) * (0.82 + 0.32 * veine);
      c = mix(c, c * 1.15, smoothstep(0.45, 0.7, use) * 0.6);
      diffuseColor.rgb = c * mix(0.35, 1.0, joint); gR = 0.55 + 0.3 * veine + 0.1 * (1.0 - joint); gH = veine * 0.5 + joint * 0.6;
    } else if (uMode < 10.5) { // mur à la chaux
      float n = fbm(q * 1.3); float n2 = fbm(q * 7.0 + 3.0); float n3 = bruit(q * 40.0);
      vec3 c = uCol * (0.9 + 0.14 * n + 0.05 * n2 + 0.02 * n3);
      c *= mix(0.82, 1.0, smoothstep(0.0, 0.6, q.y));
      diffuseColor.rgb = c; gH = n2 * 0.6 + n3 * 0.1; gR = 0.95;
    } else { // vieux chêne de l'établi
      float v = fbm(vec2(q.x * 3.0, q.y * 40.0)); float u2 = fbm(q * 4.0);
      diffuseColor.rgb = vec3(0.36, 0.25, 0.15) * (0.7 + 0.5 * v) * (0.9 + 0.2 * u2); gR = 0.6 + 0.3 * v; gH = v;
    }`;
  const SANSCOUPE = () => ({ uCoupe: { value: 0 }, uCoupeN: { value: new V3() } });
  function uber(mode, o = {}) {
    const m = new THREE.MeshStandardMaterial({ color: o.couleur == null ? 0xffffff : o.couleur, roughness: o.rugo == null ? 0.85 : o.rugo, metalness: o.metal || 0, envMapIntensity: o.env == null ? 0.6 : o.env });
    matiere(m, {
      cle: 'std', decal: true,
      uniforms: Object.assign({ uDefait: o.defait || { value: 0 }, uMode: { value: mode }, uCol: o.col || { value: new THREE.Color(1, 1, 1) }, uRel: { value: o.rel == null ? 0.0012 : o.rel } }, o.fauteuil ? COUPE : SANSCOUPE()),
      ftete: 'uniform float uMode; uniform vec3 uCol; uniform float uRel;', couleur: glUber, normale: 'if (uMode > 0.5) normal = relief(normal, gH, uRel);',
    });
    if (o.fauteuil) duFauteuil(m);
    return m;
  }
  const uBoisC = { value: new THREE.Color(AMB.bois || '#6e4a2e') };
  const matBois = uber(1, { fauteuil: true, col: uBoisC, rugo: 0.4, env: 0.9, rel: 0.0025 });

  // --- les tissus : six matières écrites en shader ; un changement de robe « retapisse » le fauteuil de bas en haut
  const jouy = toileDeJouy();
  const glTissuTete = `
    uniform float uMatA; uniform vec3 uC1A; uniform vec3 uC2A; uniform float uMatB; uniform vec3 uC1B; uniform vec3 uC2B;
    uniform float uTrans; uniform sampler2D uJouy;
    float tH; float tR;
    vec3 trame(vec2 uv, float m, vec3 c1, vec3 c2) {
      vec2 q = uv * 520.0; float kf = net(q);
      vec2 f = fract(q) - 0.5; float chk = mod(floor(q.x) + floor(q.y), 2.0);
      float fil = chk > 0.5 ? 1.0 - abs(f.y) * 2.0 : 1.0 - abs(f.x) * 2.0;
      float armure = mix(0.5, fil, kf);
      vec3 c = c1; tH = 0.0; tR = 0.85;
      if (m < 0.5) { // velours : écrasé, profond
        float n = fbm(uv * vec2(7.0, 11.0)); float m2 = fbm(uv * 60.0);
        c = c1 * (0.8 + 0.3 * n + 0.08 * m2); tH = m2 * 0.4; tR = 0.9;
      } else if (m < 1.5) { // lin : armure toile et flammes du fil
        float rang = floor(uv.y * 260.0); float col = floor(uv.x * 260.0);
        float flY = smoothstep(0.62, 0.95, bruit(vec2(uv.x * 22.0, rang * 1.71))) * net(uv * 260.0);
        float flX = smoothstep(0.66, 0.96, bruit(vec2(col * 1.37, uv.y * 18.0))) * net(uv * 260.0);
        float n = fbm(uv * 9.0);
        c = c1 * (0.86 + 0.1 * armure + 0.1 * n) * (1.0 + 0.16 * flY - 0.1 * flX);
        tH = armure * 0.6 + flY * 0.6 + flX * 0.4; tR = 0.95;
      } else if (m < 2.5) { // rayures : grosse bande, filets
        float x = fract(uv.x / 0.072); float w = fwidth(uv.x / 0.072) * 1.5;
        float b1 = smoothstep(0.0, w, x) - smoothstep(0.38, 0.38 + w, x);
        float b2 = smoothstep(0.47, 0.47 + w, x) - smoothstep(0.5, 0.5 + w, x);
        float b3 = smoothstep(0.59, 0.59 + w, x) - smoothstep(0.62, 0.62 + w, x);
        float bande = clamp(b1 + b2 + b3, 0.0, 1.0);
        c = mix(c2, c1, bande) * (0.93 + 0.08 * armure + 0.05 * fbm(uv * 8.0));
        tH = armure * 0.5; tR = mix(0.62, 0.86, bande);
      } else if (m < 3.5) { // bouclette : des boucles serrées, en relief
        float cel = cellule(uv * 230.0);
        float bo = smoothstep(0.85, 0.15, cel);
        float fl = step(0.86, h21(floor(uv * 230.0) + 3.0)) * net(uv * 230.0);
        c = mix(c1 * 0.72, c1 * 1.08, bo); c = mix(c, c2, fl * 0.7);
        c *= 0.94 + 0.1 * fbm(uv * 14.0);
        tH = bo * 1.6; tR = 1.0;
      } else if (m < 4.5) { // cuir : grain, patine
        float g = cellule(uv * 520.0);
        float pa = fbm(uv * 5.0); float pa2 = fbm(uv * 23.0 + 4.0);
        c = c1 * (0.7 + 0.42 * pa + 0.08 * pa2) * (1.0 - 0.08 * smoothstep(0.1, 0.5, g));
        tH = g * 0.5 + pa2 * 0.3; tR = 0.34 + 0.22 * pa2;
      } else { // toile de Jouy : le dessin du canevas, en une couleur sur fond écru
        float enc = 1.0 - texture(uJouy, uv / 0.34).r;
        c = mix(c2, c1, enc * 0.92) * (0.94 + 0.06 * armure + 0.04 * fbm(uv * 10.0));
        tH = armure * 0.7; tR = 0.88;
      }
      return c;
    }`;
  const glTissu = `
    // pendant un changement de robe, chaque fragment prend l'ancien ou le nouveau tissu selon un front qui monte
    float k = 1.0, couture = 0.0;
    if (uTrans < 0.999) {
      float front = uTrans * 1.5 - 0.25 + (bruit(vUvM * 30.0) - 0.5) * 0.06;
      k = step(front, vPosL.y); couture = smoothstep(0.02, 0.0, abs(vPosL.y - front));
    }
    vec3 cc = k > 0.5 ? trame(vUvM, uMatA, uC1A, uC2A) : trame(vUvM, uMatB, uC1B, uC2B);
    diffuseColor.rgb = cc * (1.0 - couture * 0.35); gH = tH; gR = tR;`;
  const T0 = { m: 0, c1: '#2f4a3a', c2: '#d9cdb4' };
  const uniTissu = (m, c1, c2) => ({
    uMatA: { value: m }, uC1A: { value: new THREE.Color(c1) }, uC2A: { value: new THREE.Color(c2) },
    uMatB: { value: m }, uC1B: { value: new THREE.Color(c1) }, uC2B: { value: new THREE.Color(c2) }, uTrans: { value: 1 }, uJouy: { value: jouy } });
  const uTissu = uniTissu(T0.m, T0.c1, T0.c2);
  function matTissu(uDef, uni, fauteuil, sheen) {
    const m = new THREE.MeshPhysicalMaterial({ roughness: 0.85, metalness: 0, sheen: sheen || 0.6, sheenRoughness: 0.4, sheenColor: new THREE.Color('#888888'), envMapIntensity: 0.6, side: THREE.DoubleSide });
    matiere(m, { cle: 'phys', decal: true, uniforms: Object.assign({ uDefait: uDef }, uni, fauteuil ? COUPE : SANSCOUPE()), ftete: glTissuTete, couleur: glTissu, normale: 'normal = relief(normal, gH, 0.0011);' });
    if (fauteuil) duFauteuil(m);
    return m;
  }
  const defTissu = uniDefait(), defToile = uniDefait(), defCrin = uniDefait(), defRess = uniDefait(), defSangle = uniDefait();
  const matTissuF = matTissu(defTissu, uTissu, true);
  const matTissuD = matTissu({ value: 0 }, uTissu, false); // rideau, tête de lit (hors du fauteuil)
  const matToile = uber(2, { fauteuil: true, defait: defToile, rugo: 0.92, env: 0.5 });
  const matCrin = uber(3, { fauteuil: true, defait: defCrin, rugo: 0.6, env: 0.7, rel: 0.0016 });
  const matMousse = uber(4, { fauteuil: true, defait: defCrin, rugo: 1, env: 0.4 });
  const matRessort = uber(0, { fauteuil: true, defait: defRess, couleur: 0x2c2a27, metal: 0.85, rugo: 0.38, env: 1.2 });
  const matFicelle = uber(5, { fauteuil: true, defait: defRess, rugo: 0.95, env: 0.5 });
  const matSangle = uber(6, { fauteuil: true, defait: defSangle, rugo: 0.95, env: 0.5, rel: 0.0008 });
  const matClou = uber(0, { fauteuil: true, defait: defTissu, couleur: 0xc8a050, metal: 1, rugo: 0.28, env: 1.5 });
  const uGalC = { value: new THREE.Color('#b8964f') };
  const matGalon = uber(7, { fauteuil: true, defait: defTissu, col: uGalC, rugo: 0.7, env: 0.6, rel: 0.0008 });

  CH.matieres = performance.now();
  /* ================================================================== le fauteuil : les pièces */
  const fauteuil = new THREE.Group(); scene.add(fauteuil);
  const ajoute = (g, m, ombre = true) => { const me = new THREE.Mesh(g, m); me.castShadow = ombre; me.receiveShadow = true; fauteuil.add(me); return me; };
  const SEG = MOBILE ? 0.6 : 1;

  // --- la carcasse
  const pieces = [];
  // ceinture : boucle fermée autour de l'assise, chantournée devant (le bas descend en accolade au milieu)
  const ptsCeint = bordAss.filter((_, i) => i % 6 === 0).map((p) => new V3(p.a, Y_CEINT, p.b));
  pieces.push(balayage(ptsCeint, {
    ferme: true, n: Math.round(160 * SEG), anneau: 10, p: 5,
    profil: (t, P) => { const av = lisse(0.0, 0.18, P.z) * Math.pow(1 - Math.min(1, Math.abs(P.x) / 0.2), 2); return { w: 0.026, h: H_CEINT + av * 0.03, dy: -av * 0.015 }; },
  }));
  // pieds cambrés
  const coins = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
  const piedsHaut = [];
  coins.forEach(([sx, sz]) => {
    const [a, b] = contourAssise(sx * 0.96, sz * 0.96);
    const d = new V3(a, 0, b).normalize();
    const top = new V3(a + d.x * 0.012, Y_CEINT + 0.02, b + d.z * 0.012);
    piedsHaut.push(top);
    let pts, prof;
    if (sz > 0) {
      pts = [top, new V3(top.x + d.x * 0.006, 0.3, top.z + d.z * 0.012), new V3(top.x + d.x * 0.016, 0.24, top.z + d.z * 0.022),
        new V3(top.x + d.x * 0.002, 0.15, top.z + d.z * 0.004), new V3(top.x - d.x * 0.012, 0.065, top.z - d.z * 0.01),
        new V3(top.x - d.x * 0.006, 0.022, top.z - d.z * 0.002), new V3(top.x + d.x * 0.004, 0.0, top.z + d.z * 0.008)];
      prof = (t) => { const r = t < 0.25 ? mel(0.052, 0.056, t / 0.25) : t < 0.8 ? mel(0.056, 0.026, (t - 0.25) / 0.55) : t < 0.93 ? mel(0.026, 0.036, (t - 0.8) / 0.13) : mel(0.036, 0.03, (t - 0.93) / 0.07); return { w: r, h: r }; };
    } else {
      pts = [new V3(top.x, Y_CEINT + 0.05, top.z), top, new V3(top.x * 1.01, 0.2, top.z - 0.025), new V3(top.x * 1.03, 0.06, top.z - 0.055), new V3(top.x * 1.035, 0.0, top.z - 0.066)];
      prof = (t) => { const r = mel(0.044, 0.026, t) + (t > 0.93 ? 0.004 : 0); return { w: r, h: r * 0.92 }; };
    }
    pieces.push(balayage(pts, { n: Math.round(40 * SEG), anneau: 10, p: 3.2, ref: new V3(-d.z, 0, d.x), profil: prof }));
  });
  // dossier : cadre en médaillon, posé légèrement derrière le plan de la garniture
  const bordDos = pourtour(contourDos, 200, 0.016);
  const ptsDos = bordDos.filter((_, i) => i % 5 === 0).map((p) => mondeDos(p.a, p.b, -0.006));
  pieces.push(balayage(ptsDos, { ferme: true, n: Math.round(150 * SEG), anneau: 10, p: 4, ref: (P) => normaleDos(P.x, 0.2), profil: (t, P) => ({ w: 0.036 + 0.008 * lisse(0.85, 0.95, P.y), h: 0.03 }) }));
  // montants : du bas du dossier jusqu'aux pieds arrière
  [-1, 1].forEach((sx, i) => {
    const pb = piedsHaut[sx > 0 ? 2 : 3];
    const haut = mondeDos(sx * 0.2, 0.09, -0.008);
    pieces.push(balayage([haut, new V3(pb.x, Y_CEINT + 0.05, pb.z)], { n: 6, anneau: 10, p: 3.5, ref: new V3(1, 0, 0), profil: () => ({ w: 0.04, h: 0.036 }) }));
  });
  // accotoirs
  ACC.forEach((c, i) => {
    pieces.push(balayage(c, { n: Math.round(70 * SEG), anneau: 10, p: 3.4, ref: new V3(i ? 1 : -1, 0, 0), profil: (t) => {
      const r = t < 0.5 ? 0.03 : t < 0.65 ? mel(0.03, 0.036, (t - 0.5) / 0.15) : mel(0.036, 0.028, (t - 0.65) / 0.35);
      return { w: r * 0.95, h: r };
    } }));
  });
  // sculptures : une fleurette au sommet du dossier et au milieu de la traverse avant
  function fleurette(c, n, ech) {
    const gs = [];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      const g = new THREE.SphereGeometry(1, 10, 8); g.scale(0.011 * ech, 0.006 * ech, 0.007 * ech);
      g.rotateY(a); g.translate(Math.cos(a) * 0.011 * ech, 0, -Math.sin(a) * 0.011 * ech);
      gs.push(g);
    }
    const cg = new THREE.SphereGeometry(0.0065 * ech, 10, 8); gs.push(cg);
    for (let s = -1; s <= 1; s += 2) { const f = new THREE.SphereGeometry(1, 10, 8); f.scale(0.03 * ech, 0.005 * ech, 0.008 * ech); f.translate(s * 0.03 * ech, -0.004 * ech, 0); f.rotateZ(s * 0.15); gs.push(f); }
    const tout = fondre(gs.map((g) => { g.deleteAttribute('uv'); return uvMonde(g, 1); }));
    const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), n);
    tout.applyQuaternion(q); tout.translate(c.x, c.y, c.z);
    return tout;
  }
  const hautDos = bordDos.reduce((m, p) => (p.b > m.b ? p : m), bordDos[0]);
  pieces.push(fleurette(mondeDos(0, hautDos.b + 0.004, 0.012), normaleDos(0, hautDos.b), 1.1));
  const avant = bordAss.reduce((m, p) => (p.b > m.b ? p : m), bordAss[0]);
  pieces.push(fleurette(new V3(0, Y_CEINT - 0.012, avant.b + 0.016), new V3(0, 0, 1), 0.9));
  const gBois = fondre(pieces.map((g) => { if (!g.attributes.normal) g.computeVertexNormals(); return g; }));
  gBois.computeVertexNormals();
  const carcasse = ajoute(gBois, matBois);
  CH.carcasse = performance.now();

  // --- les couches de garniture : chaque couche est un coussin fermé, avec sa façon de s'envoler
  const couches = [[], [], [], [], []]; // 0 tissu, 1 toile, 2 crin (ou mousse), 3 ressorts, 4 sangles
  const crinOuMousse = { crin: [], mousse: [] };
  const domeAss = (cs, ct) => 0.058 * Math.pow((1 - cs * cs) * (1 - Math.pow((ct + 0.1) / 1.1, 2)), 0.9);
  const domeDos = (cs, ct) => 0.028 * Math.pow((1 - cs * cs) * (1 - ct * ct), 0.8);
  const domeMan = (cs, ct) => 0.012 * Math.pow((1 - cs * cs) * (1 - ct * ct), 0.7);
  const nAss = Math.round(44 * SEG), nDos = Math.round(40 * SEG);
  // envols : le tissu part vers le haut et l'arrière en se décollant de l'avant ; la toile vers le haut ; le crin gonfle et monte
  const envTissu = (v, o) => { o.set(0, 0.55, -0.45).addScaledVector(v.clone().setY(0), 0.4); return borne((0.25 - v.z) * 0.9 + (v.y > 0.5 ? 0.2 : 0), 0, 0.45); };
  const envToile = (v, o) => { o.set(0.18, 0.7, -0.25).addScaledVector(v.clone().setY(0), 0.3); return borne((0.25 - v.z) * 0.7, 0, 0.45); };
  const envCrin = (v, o) => { o.set(0, 0.6, 0).addScaledVector(v.clone().setY(0).normalize(), 0.25); o.y += (h2(v.x * 40, v.z * 40) - 0.5) * 0.1; return borne(0.1 + (v.y - 0.4) * 0.3, 0, 0.45); };
  const contourAssG = (g) => (cs, ct) => { const [a, b] = contourAssise(cs, ct); return [a * g, 0.01 + (b - 0.01) * g]; };
  const contourDosG = (g) => (cs, ct) => { const [a, b] = contourDos(cs, ct); return [a * g, 0.25 + (b - 0.25) * g]; };
  const contourManG = (g) => (cs, ct) => { const [a, b] = contourManch(cs, ct); return [a * g, 0.032 + (b - 0.032) * g]; };
  function garniture(epaisAss, domeK, gonfle, couche, env, mat, opts = {}) {
    const lst = [];
    const bos = opts.bosse;
    lst.push(coussin({ contour: contourAssG(gonfle),
      haut: (cs, ct) => domeAss(cs, ct) * domeK, epais: epaisAss, rayon: opts.rayon || 0.022, monde: mondeAssise, ua: 0.24, ub: 0.19, nS: nAss, nT: nAss, bosse: bos, fond: !opts.creux }));
    if (opts.creux) {
      // le crin est une coque : dessous, le vide où travaillent les ressorts (on le voit dans la coupe)
      const g = coussin({ contour: contourAssG(0.84), haut: (cs, ct) => domeAss(cs, ct) * 0.6, epais: 0.012, rayon: 0.012, monde: mondeAssise, ua: 0.2, ub: 0.16, nS: nAss, nT: nAss, fond: false });
      const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; }
      g.computeVertexNormals(); lst.push(g);
    }
    lst.push(coussin({ contour: contourDosG(gonfle),
      haut: (cs, ct) => domeDos(cs, ct) * domeK, epais: opts.epaisDos || 0.016, rayon: opts.rayonDos || 0.014, monde: mondeDos, ua: 0.2, ub: 0.24, nS: nDos, nT: nDos, bosse: bos && ((a, b, d) => bos(a, b, d) * 0.4) }));
    [-1, 1].forEach((sx) => lst.push(coussin({ contour: contourManG(gonfle),
      haut: (cs, ct) => domeMan(cs, ct) * domeK, epais: 0.008 * gonfle, rayon: 0.007, monde: mondeManch(sx), ua: 0.03, ub: 0.08, nS: 12, nT: 20, bosse: bos && ((a, b, d) => bos(a, b, d) * 0.15) })));
    const g = envol(fondre(lst), env);
    const me = ajoute(g, mat);
    couches[couche].push(me);
    return me;
  }
  CH.avantGarn = performance.now();
  const bosseCrin = (a, b) => (fbm2(a * 30 + 3, b * 30) - 0.5) * 0.011 + (fbm2(a * 90, b * 90 + 4) - 0.5) * 0.003;
  const mCrin = garniture(0.026, 0.94, 1.0, 2, envCrin, matCrin, { bosse: bosseCrin, epaisDos: 0.014, creux: true });
  const mToile = garniture(0.029, 1.02, 1.012, 1, envToile, matToile, { epaisDos: 0.019, bosse: (a, b) => (fbm2(a * 14, b * 14) - 0.5) * 0.002 });
  const mTissu = garniture(0.032, 1.05, 1.022, 0, envTissu, matTissuF, { epaisDos: 0.022, bosse: (a, b) => (fbm2(a * 9 + 5, b * 9) - 0.5) * 0.0016 });
  crinOuMousse.crin.push(mCrin);
  // la mousse : un bloc net, presque plat, à la place du crin et des ressorts
  const mMousse = garniture(0.025, 0.9, 1.0, 2, envCrin, matMousse, { rayon: 0.009, rayonDos: 0.006, epaisDos: 0.014 });
  crinOuMousse.mousse.push(mMousse); mMousse.visible = false;

  CH.garnitures = performance.now();
  // --- les ressorts biconiques, et la ficelle du guindage
  const ress = [], ficelles = [];
  const posRess = [];
  [-0.62, 0, 0.62].forEach((ct) => [-0.6, 0, 0.6].forEach((cs) => posRess.push([cs, ct])));
  const hautCrin = (cs, ct) => Y_ASS + 0.012 + domeAss(cs, ct) * 0.6 + 0.012;
  class Helice extends THREE.Curve {
    constructor(c, h0, h1) { super(); this.c = c; this.h0 = h0; this.h1 = h1; }
    getPoint(t, o = new V3()) { const tours = 5.5, a = t * tours * Math.PI * 2, r = 0.036 - 0.017 * Math.sin(Math.PI * t); return o.set(this.c.x + Math.cos(a) * r, mel(this.h0, this.h1, t), this.c.z + Math.sin(a) * r); }
  }
  posRess.forEach(([cs, ct], i) => {
    const [a, b] = contourAssise(cs, ct);
    const top = hautCrin(cs, ct) - 0.016;
    const tg = new THREE.TubeGeometry(new Helice(new V3(a, 0, b), Y_ASS + 0.008, top, 0), Math.round(150 * SEG), 0.0021, 5, false);
    tg.deleteAttribute('uv'); tg.setAttribute('aUv', new THREE.BufferAttribute(new Float32Array(tg.attributes.position.count * 2), 2));
    const dx = (R() - 0.5) * 0.4, dz = (R() - 0.5) * 0.4, ret = 0.05 + i * 0.035;
    envol(tg, (v, o) => { o.set(dx, 0.45 + R() * 0.0, dz); return ret; });
    ress.push(tg);
  });
  const gRess = fondre(ress);
  couches[3].push(ajoute(gRess, matRessort));
  crinOuMousse.crin.push(couches[3][0]);
  // cordes : une par rang et par colonne, de la ceinture aux têtes des ressorts
  const corde = (pts) => {
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), Math.round(60 * SEG), 0.0016, 4, false);
    const n = g.attributes.position.count, uv = new Float32Array(n * 2), u = g.attributes.uv;
    for (let i = 0; i < n; i++) { uv[i * 2] = u.getX(i) * 0.6; uv[i * 2 + 1] = u.getY(i) * 0.01; }
    g.deleteAttribute('uv'); g.setAttribute('aUv', new THREE.BufferAttribute(uv, 2));
    return g;
  };
  [-0.62, 0, 0.62].forEach((ct) => {
    const pts = [ptAss(-1.02, ct).setY(Y_ASS + 0.004)];
    [-0.6, 0, 0.6].forEach((cs) => { const [a, b] = contourAssise(cs, ct); pts.push(new V3(a, hautCrin(cs, ct) - 0.016, b)); });
    pts.push(ptAss(1.02, ct).setY(Y_ASS + 0.004)); ficelles.push(corde(pts));
  });
  [-0.6, 0, 0.6].forEach((cs) => {
    const pts = [ptAss(cs, -1.02).setY(Y_ASS + 0.004)];
    [-0.62, 0, 0.62].forEach((ct) => { const [a, b] = contourAssise(cs, ct); pts.push(new V3(a, hautCrin(cs, ct) - 0.015, b)); });
    pts.push(ptAss(cs, 1.02).setY(Y_ASS + 0.004)); ficelles.push(corde(pts));
  });
  const gFic = envol(fondre(ficelles), (v, o) => { o.set(0, 0.5, 0); return 0.02; });
  const mFic = ajoute(gFic, matFicelle, false);
  couches[3].push(mFic); crinOuMousse.crin.push(mFic);

  // --- les sangles : entrecroisées sur l'assise, clouées sur la ceinture ; et dans le dos
  const sangles = [];
  function sangle(p0, p1, haut, larg, sens, chemin) {
    // une bande plate de p0 à p1 (ou le long d'un chemin), ondulée pour passer dessus, dessous
    const n = 24, pos = [], uv = [], idx = [];
    const d = new V3().subVectors(p1, p0), L = d.length(); d.normalize();
    const lat = new V3().crossVectors(d, haut).normalize();
    for (let i = 0; i <= n; i++) {
      const t = i / n, ond = Math.sin(t * Math.PI * 4 + sens) * 0.0022;
      const c = chemin ? chemin(t) : new V3().copy(p0).addScaledVector(d, t * L);
      for (let j = 0; j <= 1; j++) {
        const q = c.clone().addScaledVector(lat, (j - 0.5) * larg).addScaledVector(haut, ond);
        pos.push(q.x, q.y, q.z); uv.push(t * L, j * 0.07);
      }
    }
    for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    return geom(pos, uv, idx);
  }
  const upA = new V3(0, 1, 0);
  [-0.62, 0, 0.62].forEach((cs, i) => sangles.push(envol(sangle(ptAss(cs, -1.0).setY(Y_ASS + 0.003), ptAss(cs, 1.0).setY(Y_ASS + 0.003), upA, 0.062, 0),
    (v, o) => { o.set(0, 0.04, 0.7); return 0.06 * i; })));
  [-0.62, 0, 0.62].forEach((ct, i) => sangles.push(envol(sangle(ptAss(-1.0, ct).setY(Y_ASS + 0.003), ptAss(1.0, ct).setY(Y_ASS + 0.003), upA, 0.062, 1.57),
    (v, o) => { o.set(i % 2 ? 0.7 : -0.7, 0.04, 0); return 0.2 + 0.06 * i; })));
  // dans le dossier : trois sangles debout, deux couchées
  [-0.55, 0, 0.55].forEach((cs, i) => {
    const [a0, b0] = contourDos(cs, -1.0), [a1, b1] = contourDos(cs, 1.0);
    sangles.push(envol(sangle(mondeDos(a0, b0, 0.002), mondeDos(a1, b1, 0.002), normaleDos(0, 0.2), 0.06, 0), (v, o) => { o.set(0, 0.6, 0.15); return 0.1 + 0.05 * i; }));
  });
  [-0.4, 0.35].forEach((ct, i) => {
    const [a0, b0] = contourDos(-1.0, ct), [a1, b1] = contourDos(1.0, ct);
    sangles.push(envol(sangle(mondeDos(a0, b0, 0.003), mondeDos(a1, b1, 0.003), normaleDos(0, 0.2), 0.06, 1, (t) => mondeDos(mel(a0, a1, t), mel(b0, b1, t), 0.004)), (v, o) => { o.set(i ? 0.6 : -0.6, 0.15, 0.1); return 0.25 + 0.05 * i; }));
  });
  couches[4].push(ajoute(fondre(sangles), matSangle));

  // --- les clous de tapissier : jointifs, autour de l'assise, du dossier et des manchettes
  const clouG = new THREE.SphereGeometry(0.0056, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  clouG.deleteAttribute('uv'); sansEnvol(clouG);
  const placesClous = [];
  // assise : le long du bas du tissu, sur la ceinture
  pourtour(contourAssG(1.022), 260, 0.025).forEach((p) => {
    placesClous.push({ p: new V3(p.a, Y_ASS - 0.003, p.b), n: new V3(p.oa, 0, p.ob) });
  });
  // dossier : sur la face avant, au ras du cadre
  pourtour(contourDosG(1.022), 230, 0.014).forEach((p) => {
    const n = normaleDos(p.a, p.b);
    placesClous.push({ p: mondeDos(p.a, p.b, 0.009), n: n.clone().multiplyScalar(0.8).addScaledVector(new V3(p.oa, p.ob * Math.cos(INCL), -p.ob * Math.sin(INCL)), 0.6).normalize() });
  });
  [-1, 1].forEach((sx) => pourtour(contourManG(1.022), 56, 0.006).forEach((p) => {
    const w = mondeManch(sx)(p.a, p.b, 0.002); placesClous.push({ p: w, n: new V3(p.oa, 0.5, p.ob).normalize() });
  }));
  const clous = new THREE.InstancedMesh(clouG, matClou, placesClous.length);
  clous.castShadow = false; clous.receiveShadow = true;
  {
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new V3(1, 0.85, 1);
    const dI = new Float32Array(placesClous.length * 3), rI = new Float32Array(placesClous.length);
    placesClous.forEach((c, i) => {
      q.setFromUnitVectors(new V3(0, 1, 0), c.n); m4.compose(c.p, q, sc); clous.setMatrixAt(i, m4);
      dI[i * 3 + 1] = 0.06 + R() * 0.03; rI[i] = R() * 0.3;
    });
    clouG.setAttribute('aDecal', new THREE.InstancedBufferAttribute(dI, 3));
    clouG.setAttribute('aRetard', new THREE.InstancedBufferAttribute(rI, 1));
  }
  fauteuil.add(clous); couches[0].push(clous);
  // le galon : un ruban posé à la place des clous
  function ruban(places, n0, n1) {
    const pts = places.slice(n0, n1).map((c) => c.p.clone().addScaledVector(c.n, 0.0012));
    const ns = places.slice(n0, n1).map((c) => c.n);
    const g = balayage(pts, { ferme: true, n: Math.round((n1 - n0) * 1.2), anneau: 4, p: 8, ref: (P, t) => ns[Math.min(ns.length - 1, Math.floor(t * ns.length))], profil: () => ({ w: 0.013, h: 0.003 }) });
    return g;
  }
  const nAssC = 260, nDosC = 230;
  const galon = ajoute(envol(fondre([ruban(placesClous, 0, nAssC), ruban(placesClous, nAssC, nAssC + nDosC)]), (v, o) => { o.set(0, 0.4, -0.3); return borne((0.25 - v.z) * 0.6, 0, 0.4); }), matGalon, false);
  couches[0].push(galon); galon.visible = false;

  CH.fauteuil = performance.now();
  /* ================================================================== l'atelier */
  const atelier = new THREE.Group(); scene.add(atelier);
  const posAt = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; atelier.add(m); return m; };
  // plancher : larges lames de chêne usé, joints, bouts décalés
  const matSol = uber(9, { col: { value: new THREE.Color(AMB.sol || '#9a7650') }, rugo: 0.7, env: 0.5, rel: 0.002 });

  const sol = new THREE.Mesh(uvMonde(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2)), matSol);
  sol.receiveShadow = true; atelier.add(sol);
  // murs à la chaux
  const matMur = uber(10, { col: { value: cMur }, rugo: 0.95, env: 0.4, rel: 0.0015 });

  const MUR_Z = -2.3, MUR_X = -2.6, HAUT = 3.6;
  const murFond = new THREE.Mesh(uvMonde(new THREE.PlaneGeometry(10, HAUT).translate(1.6, HAUT / 2, MUR_Z)), matMur);
  murFond.receiveShadow = true; atelier.add(murFond);
  // mur de gauche, percé d'une verrière (4 morceaux autour de l'ouverture)
  const VX0 = -1.7, VX1 = 1.3, VY0 = 0.85, VY1 = 3.15; // ouverture en z (de -1,7 à 1,3), en y
  const morceau = (z0, z1, y0, y1) => {
    const g = uvMonde(new THREE.PlaneGeometry(z1 - z0, y1 - y0).rotateY(Math.PI / 2).translate(MUR_X, (y0 + y1) / 2, (z0 + z1) / 2));
    const m = new THREE.Mesh(g, matMur); m.receiveShadow = true; m.castShadow = true; atelier.add(m);
  };
  morceau(MUR_Z, VX0, 0, HAUT); morceau(VX1, 4, 0, HAUT); morceau(VX0, VX1, 0, VY0); morceau(VX0, VX1, VY1, HAUT);
  // embrasure (épaisseur du mur)
  const matAcier = uber(0, { couleur: 0x1d1e1f, rugo: 0.5, metal: 0.6, env: 0.8 });
  const boite = (sx, sy, sz, mat, x, y, z, ombre = true) => { const g = uvMonde(new THREE.BoxGeometry(sx, sy, sz)); const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = ombre; m.receiveShadow = true; atelier.add(m); return m; };
  boite(0.32, 0.03, VX1 - VX0, matMur, MUR_X - 0.16, VY0 - 0.015, (VX0 + VX1) / 2);
  boite(0.32, 0.03, VX1 - VX0, matMur, MUR_X - 0.16, VY1 + 0.015, (VX0 + VX1) / 2);
  boite(0.32, VY1 - VY0, 0.03, matMur, MUR_X - 0.16, (VY0 + VY1) / 2, VX0 - 0.015);
  boite(0.32, VY1 - VY0, 0.03, matMur, MUR_X - 0.16, (VY0 + VY1) / 2, VX1 + 0.015);
  // la verrière : châssis d'acier noir, petits bois
  const VXm = MUR_X - 0.06;
  const nCol = 6, nRang = 5;
  for (let i = 0; i <= nCol; i++) { const z = VX0 + (VX1 - VX0) * i / nCol; boite(0.05, VY1 - VY0, i % nCol === 0 ? 0.06 : 0.032, matAcier, VXm, (VY0 + VY1) / 2, z); }
  for (let j = 0; j <= nRang; j++) { const y = VY0 + (VY1 - VY0) * j / nRang; boite(0.05, j % nRang === 0 ? 0.06 : 0.03, VX1 - VX0, matAcier, VXm, y, (VX0 + VX1) / 2); }
  // dehors : un ciel clair et des toits de zinc, flous à travers le verre (dessinés au canevas)
  const dehors = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), new THREE.MeshBasicMaterial({ map: toits(), fog: false, toneMapped: true }));
  dehors.rotation.y = Math.PI / 2; dehors.position.set(MUR_X - 2.4, 2.1, -0.2); atelier.add(dehors);
  dehors.material.color.setScalar(1.55);

  // l'établi, contre le mur du fond
  const matChene = uber(11, { rugo: 0.75, env: 0.5, rel: 0.0015 });

  const EX = 2.65, EZ = MUR_Z + 0.42;
  boite(2.1, 0.07, 0.74, matChene, EX, 0.86, EZ);
  [[-0.98, -0.3], [0.98, -0.3], [-0.98, 0.3], [0.98, 0.3]].forEach(([dx, dz]) => boite(0.08, 0.83, 0.08, matChene, EX + dx, 0.415, EZ + dz));
  boite(1.96, 0.04, 0.6, matChene, EX, 0.18, EZ);
  boite(2.3, 0.04, 0.26, matChene, EX, 1.72, MUR_Z + 0.13); // étagère
  // rouleaux de tissu (chacun sa matière : le nuancier vit aussi dans l'atelier)
  const ROULEAUX = AMB.rouleaux || [[1, '#cdbf9f', '#ece4d3'], [0, '#5b2433', '#d9cdb4'], [2, '#26344a', '#e4dccb'], [5, '#8a2f2a', '#efe6d2'], [3, '#e7dfcf', '#a99d86'], [4, '#7a4a2a', '#d9cdb4']];
  const matRouleau = ([m, c1, c2]) => { const mt = matTissu({ value: 0 }, uniTissu(m, c1, c2), false, m === 0 ? 0.9 : 0.05); mt.sheenColor.set(c1).lerp(new THREE.Color('#ffffff'), 0.35); return mt; };

  const rouleau = (r, l, mat) => {
    const g = new THREE.CylinderGeometry(r, r, l, 40, 1, false);
    const p = g.attributes.position, uv = new Float32Array(p.count * 2), u0 = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { uv[i * 2] = u0.getX(i) * Math.PI * 2 * r; uv[i * 2 + 1] = p.getY(i); }
    g.setAttribute('aUv', new THREE.BufferAttribute(uv, 2)); sansEnvol(g);
    const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; atelier.add(m); return m;
  };
  // debout dans le coin, appuyés au mur
  ROULEAUX.slice(0, 5).forEach((t, i) => {
    const l = 1.45 + (i % 3) * 0.12, r = 0.055 + (i % 2) * 0.018;
    const m = rouleau(r, l, matRouleau(t, i));
    m.position.set(-2.25 + i * 0.17, l / 2 * Math.cos(0.12) + 0.002, MUR_Z + 0.2 + (i % 2) * 0.08);
    m.rotation.set(-0.1 - (i % 2) * 0.05, 0, (i - 2) * 0.03);
  });
  // couchés sur l'établi
  const r1 = rouleau(0.07, 1.3, matRouleau(ROULEAUX[5], 5)); r1.rotation.z = Math.PI / 2; r1.position.set(EX + 0.2, 0.895 + 0.07, EZ + 0.1);
  const r2 = rouleau(0.05, 1.1, matRouleau(ROULEAUX[0], 0)); r2.rotation.z = Math.PI / 2; r2.position.set(EX + 0.3, 0.895 + 0.05, EZ - 0.18);
  // une pelote de sangle et un marteau de tapissier
  const pelote = new THREE.Mesh(sansEnvol((() => { const g = new THREE.CylinderGeometry(0.09, 0.09, 0.07, 36); const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = Math.atan2(p.getZ(i), p.getX(i)) * 0.09; uv[i * 2 + 1] = p.getY(i) + 0.035; } g.setAttribute('aUv', new THREE.BufferAttribute(uv, 2)); return g; })()), matSangle.clone());
  pelote.material = uber(6, { rugo: 0.95, env: 0.5, rel: 0.0008 });

  posAt(pelote, EX - 0.62, 0.895 + 0.035, EZ + 0.05);
  const manche = new THREE.Mesh(uvMonde(new THREE.CylinderGeometry(0.012, 0.014, 0.3, 12)), matBois); manche.rotation.set(0, 0.5, Math.PI / 2); posAt(manche, EX - 0.25, 0.912, EZ + 0.22);
  const tete = new THREE.Mesh(uvMonde(new THREE.CylinderGeometry(0.011, 0.011, 0.13, 12)), matAcier); tete.rotation.set(Math.PI / 2, 0.5, 0); posAt(tete, EX - 0.25 - 0.14 * Math.cos(0.5), 0.912, EZ + 0.22 + 0.14 * Math.sin(0.5));
  // bocaux de clous sur l'étagère
  const matVerre = uber(0, { couleur: 0x8f8a80, rugo: 0.35, metal: 0.75, env: 1.0 });
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(uvMonde(new THREE.CylinderGeometry(0.05, 0.05, 0.13 + (i % 2) * 0.04, 20)), matVerre); posAt(b, EX - 0.8 + i * 0.22, 1.74 + 0.07 + (i % 2) * 0.02, MUR_Z + 0.13); b.castShadow = false; }
  const boiteCl = boite(0.16, 0.1, 0.12, matChene, EX + 0.55, 1.79, MUR_Z + 0.13);

  // la tête de lit et le rideau : ils portent le tissu choisi (les autres travaux de l'atelier)
  const tdl = new THREE.Mesh(sansEnvol(coussin({ contour: (cs, ct) => { const m = 0.25 + 0.5 * Math.max(ct, 0); const [rs, rt] = arrondi(cs, ct, m); return [rs * 0.7, rt * 0.42 + 0.08 * (1 - rs * rs) * Math.max(rt, 0)]; },
    haut: (cs, ct) => { let h = 0.03 * (1 - cs * cs) * (1 - ct * ct); for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) { const px = i * 0.3 + (j % 2 ? 0.15 : 0), py = j * 0.42; if (Math.abs(px) > 0.75) continue; h -= 0.016 * Math.exp(-((cs - px) ** 2 + (ct - py) ** 2) / 0.012); } return h; }, epais: 0.05, rayon: 0.035, monde: (a, b, h) => new V3(0.05 + a, 0.47 + b * Math.cos(0.12) + h * Math.sin(0.12), MUR_Z + 0.1 - b * Math.sin(0.12) + h * Math.cos(0.12)), ua: 0.7, ub: 0.42, nS: 70, nT: 50 })), matTissuD);
  tdl.castShadow = true; tdl.receiveShadow = true; atelier.add(tdl);
  {
    const bs = [];
    for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) {
      const px = i * 0.3 + (j % 2 ? 0.15 : 0), py = j * 0.42; if (Math.abs(px) > 0.75) continue;
      const a2 = px * 0.7, b2 = py * 0.42; const g = new THREE.SphereGeometry(0.011, 10, 8); g.deleteAttribute('uv');
      const h0 = 0.05 + 0.03 * (1 - px * px) * (1 - py * py) - 0.016 + 0.004;
      g.translate(0.05 + a2, 0.47 + b2 * Math.cos(0.12) + h0 * Math.sin(0.12), MUR_Z + 0.1 - b2 * Math.sin(0.12) + h0 * Math.cos(0.12)); bs.push(uvMonde(g, 1));
    }
    const bt = new THREE.Mesh(fondre(bs), matTissuD); atelier.add(bt);
  }
  const douce = new THREE.PointLight(0xffe6c8, 0.9, 3.2, 1.5); douce.position.set(0.4, 1.7, -1.1); scene.add(douce);
  // rideau : un lé froncé, retenu par une embrasse, à droite de la verrière
  {
    // un rideau froncé devant une alcôve du mur du fond, retenu par une embrasse
    const n = 90, m = 60, pos = [], uv = [], idx = [], L = 1.3, Hh = 2.55, X0 = 0.92, LW = 0.62;
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
      const u = i / n, v = j / m, y = Hh - v * (Hh - 0.02);
      const serre = 1 - 0.5 * Math.exp(-Math.pow((y - 1.05) / 0.32, 2));
      const x = X0 + LW - (1 - u) * LW * serre;
      const z = MUR_Z + 0.11 + Math.sin(u * Math.PI * 12) * 0.03 * (1.25 - 0.45 * serre) + 0.012;
      pos.push(x, y, z); uv.push(u * L, y);
    }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
    const rid = new THREE.Mesh(sansEnvol(geom(pos, uv, idx)), matTissuD); rid.castShadow = true; rid.receiveShadow = true; atelier.add(rid);
    const tr = new THREE.Mesh(uvMonde(new THREE.CylinderGeometry(0.014, 0.014, LW + 0.16, 12)), matAcier); tr.rotation.z = Math.PI / 2; posAt(tr, X0 + LW / 2, Hh + 0.02, MUR_Z + 0.13);
  }
  // un tabouret de travail
  {
    const assT = new THREE.Mesh(uvMonde(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 28)), matChene); posAt(assT, 1.25, 0.55, 0.85);
    for (let i = 0; i < 3; i++) { const a = i * 2.094; const p = new THREE.Mesh(uvMonde(new THREE.CylinderGeometry(0.018, 0.022, 0.56, 10)), matChene); p.rotation.set(Math.cos(a) * 0.12, 0, -Math.sin(a) * 0.12); posAt(p, 1.25 + Math.sin(a) * 0.12, 0.27, 0.85 + Math.cos(a) * 0.12); }
    // un coupon de velours plié posé dessus
    const coupon = new THREE.Mesh(sansEnvol(coussin({ contour: (cs, ct) => { const [rs, rt] = arrondi(cs, ct, 0.2); return [rs * 0.15, rt * 0.11]; }, haut: () => 0, epais: 0.03, rayon: 0.012,
      monde: (a, b, h) => new V3(1.25 + a, 0.57 + h, 0.85 + b), ua: 0.15, ub: 0.11, nS: 14, nT: 12 })), matRouleau(ROULEAUX[1], 1));
    coupon.rotation.y = 0.3; coupon.castShadow = true; coupon.receiveShadow = true; atelier.add(coupon);
  }

  // ombre de contact sous le fauteuil
  {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 6, 64, 64, 62); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(0.6, 'rgba(0,0,0,0.2)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.85).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0.8 }));
    m.position.set(0, 0.002, -0.01); scene.add(m);
  }

  CH.atelier = performance.now();
  /* ================================================================== la lumière de la verrière */
  const jour = new THREE.DirectionalLight(new THREE.Color(AMB.lumiere || '#fff4e6'), AMB.jour || 3.2);
  jour.position.set(-6.8, 5.2, 1.6); jour.target.position.set(-0.3, 0.2, 0.1);
  jour.castShadow = true;
  jour.shadow.mapSize.set(MOBILE ? 1024 : 2048, MOBILE ? 1024 : 2048);
  { const c = jour.shadow.camera; c.left = -3.2; c.right = 3.2; c.top = 3.2; c.bottom = -3.2; c.near = 1; c.far = 16; }
  jour.shadow.bias = -0.0003; jour.shadow.normalBias = 0.02; jour.shadow.radius = 4;
  scene.add(jour, jour.target);
  const ciel = new THREE.HemisphereLight(0xe8eef4, new THREE.Color(AMB.sol || '#9a7650'), 0.55); scene.add(ciel);
  // la lumière renvoyée par le plancher et les murs (douce, sans ombre)
  const rebond = new THREE.PointLight(0xffe8cc, 0.9, 6, 1.6); rebond.position.set(0.6, 1.4, 2.0); scene.add(rebond);

  // environnement (reflets du laiton, du cuir, de la cire) : une pièce simple avec une grande fenêtre lumineuse
  {
    const env = new THREE.Scene();
    const salle = new THREE.Mesh(new THREE.BoxGeometry(10, 5, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(AMB.mur || '#e6ddcf').multiplyScalar(0.55), side: THREE.BackSide }));
    salle.position.y = 2.5; env.add(salle);
    const sol2 = new THREE.Mesh(new THREE.PlaneGeometry(10, 10).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(AMB.sol || '#9a7650').multiplyScalar(0.5) })); sol2.position.y = 0.01; env.add(sol2);
    const fen = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.3), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.98, 0.95).multiplyScalar(6) }));
    fen.rotation.y = Math.PI / 2; fen.position.set(-4.9, 2.0, -0.2); env.add(fen);
    const fen2 = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(1.4) }));
    fen2.rotation.x = Math.PI / 2; fen2.position.set(0, 4.95, 0); env.add(fen2);
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, 0.04).texture;
    pm.dispose();
  }

  /* ================================================================== les dessins au canevas */
  function toileDeJouy() {
    // une toile de Jouy stylisée : un arbre sur son tertre, une chaumière, un oiseau sur une branche, des brindilles ; en traits
    // et en hachures, une seule encre. Le carreau se répète sans couture.
    const N = 1024, c = document.createElement('canvas'); c.width = c.height = N;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, N, N);
    x.strokeStyle = '#000'; x.fillStyle = '#000'; x.lineCap = 'round'; x.lineJoin = 'round';
    const r = alea(77);
    const tout = (f) => { for (const [dx, dy] of [[0, 0], [N, 0], [-N, 0], [0, N], [0, -N], [N, N], [-N, -N], [N, -N], [-N, N]]) { x.save(); x.translate(dx, dy); f(); x.restore(); } };
    const hachures = (chemin, ang, pas, ep) => {
      x.save(); chemin(); x.clip(); x.lineWidth = ep; x.beginPath();
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let k = -N; k < N * 2; k += pas) { x.moveTo(k * ca - (-N) * sa, k * sa + (-N) * ca); x.moveTo(-N * ca + k * -sa, -N * sa + k * ca); x.lineTo(N * 2 * ca + k * -sa, N * 2 * sa + k * ca); }
      x.stroke(); x.restore();
    };
    function arbre(cx, cy, s) {
      // tertre
      x.lineWidth = 3 * s; x.beginPath(); x.moveTo(cx - 150 * s, cy + 120 * s); x.quadraticCurveTo(cx, cy + 70 * s, cx + 160 * s, cy + 122 * s); x.stroke();
      for (let i = 0; i < 26; i++) { const gx = cx - 140 * s + i * 11 * s, gy = cy + 112 * s - Math.sin(i / 26 * Math.PI) * 38 * s; x.lineWidth = 2 * s; x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx + 3 * s, gy - 10 * s - r() * 8 * s); x.stroke(); }
      // tronc
      x.lineWidth = 3.4 * s; x.beginPath(); x.moveTo(cx - 14 * s, cy + 92 * s); x.bezierCurveTo(cx - 6 * s, cy + 30 * s, cx - 20 * s, cy - 20 * s, cx - 8 * s, cy - 60 * s);
      x.moveTo(cx + 12 * s, cy + 92 * s); x.bezierCurveTo(cx + 6 * s, cy + 30 * s, cx + 16 * s, cy - 20 * s, cx + 8 * s, cy - 60 * s); x.stroke();
      hachures(() => { x.beginPath(); x.moveTo(cx - 14 * s, cy + 92 * s); x.bezierCurveTo(cx - 6 * s, cy + 30 * s, cx - 20 * s, cy - 20 * s, cx - 8 * s, cy - 60 * s); x.lineTo(cx + 8 * s, cy - 60 * s); x.bezierCurveTo(cx + 16 * s, cy - 20 * s, cx + 6 * s, cy + 30 * s, cx + 12 * s, cy + 92 * s); x.closePath(); }, 1.2, 7 * s, 1.6 * s);
      // frondaison : des masses festonnées
      const masses = [[0, -120, 95], [-80, -80, 70], [85, -75, 72], [-40, -190, 70], [50, -185, 66], [0, -240, 50]];
      for (const [mx, my, mr] of masses) {
        const fest = () => { x.beginPath(); const n = 14; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, rr = mr * s * (0.86 + 0.14 * Math.sin(i * 2.3)); const px = cx + mx * s + Math.cos(a) * rr, py = cy + my * s + Math.sin(a) * rr * 0.8; if (!i) x.moveTo(px, py); else x.quadraticCurveTo(cx + mx * s + Math.cos(a - 0.22) * rr * 1.18, cy + my * s + Math.sin(a - 0.22) * rr * 0.95, px, py); } x.closePath(); };
        x.save(); x.fillStyle = '#fff'; fest(); x.fill(); x.restore();
        x.lineWidth = 2.6 * s; fest(); x.stroke();
        hachures(() => { fest(); x.save(); x.beginPath(); x.rect(cx + mx * s - mr * s * 2, cy + my * s, mr * s * 4, mr * s * 2); x.restore(); }, -0.5, 6 * s, 1.3 * s);
      }
    }
    function chaumiere(cx, cy, s) {
      x.lineWidth = 2.6 * s;
      const mur = () => { x.beginPath(); x.rect(cx - 50 * s, cy - 30 * s, 100 * s, 60 * s); };
      const toit = () => { x.beginPath(); x.moveTo(cx - 64 * s, cy - 28 * s); x.lineTo(cx - 30 * s, cy - 82 * s); x.lineTo(cx + 34 * s, cy - 82 * s); x.lineTo(cx + 66 * s, cy - 28 * s); x.closePath(); };
      x.save(); x.fillStyle = '#fff'; mur(); x.fill(); toit(); x.fill(); x.restore();
      mur(); x.stroke(); toit(); x.stroke();
      hachures(toit, 0.25, 5 * s, 1.3 * s);
      hachures(() => { x.beginPath(); x.rect(cx + 10 * s, cy - 30 * s, 40 * s, 60 * s); }, 1.57, 6 * s, 1.1 * s);
      x.beginPath(); x.rect(cx - 30 * s, cy - 2 * s, 18 * s, 32 * s); x.stroke();
      x.beginPath(); x.rect(cx + 18 * s, cy - 18 * s, 16 * s, 14 * s); x.stroke();
      x.beginPath(); x.moveTo(cx + 14 * s, cy - 82 * s); x.lineTo(cx + 14 * s, cy - 100 * s); x.lineTo(cx + 24 * s, cy - 100 * s); x.lineTo(cx + 24 * s, cy - 82 * s); x.stroke();
      x.lineWidth = 2 * s; x.beginPath(); x.moveTo(cx - 110 * s, cy + 32 * s); x.quadraticCurveTo(cx, cy + 20 * s, cx + 120 * s, cy + 34 * s); x.stroke();
      for (let i = 0; i < 7; i++) { const px = cx - 100 * s + i * 14 * s; x.beginPath(); x.moveTo(px, cy + 30 * s); x.lineTo(px, cy + 4 * s); x.stroke(); }
      x.beginPath(); x.moveTo(cx - 104 * s, cy + 12 * s); x.lineTo(cx - 14 * s, cy + 12 * s); x.stroke();
    }
    function oiseau(cx, cy, s) {
      x.lineWidth = 2.6 * s;
      x.beginPath(); x.moveTo(cx - 120 * s, cy + 40 * s); x.bezierCurveTo(cx - 40 * s, cy + 10 * s, cx + 40 * s, cy + 30 * s, cx + 130 * s, cy - 10 * s); x.stroke();
      for (let i = 0; i < 6; i++) { const t = i / 6, px = cx - 110 * s + t * 230 * s, py = cy + 32 * s - t * 36 * s, sg = i % 2 ? 1 : -1; x.save(); x.translate(px, py); x.rotate(sg * 0.7 - 0.3); x.beginPath(); x.ellipse(0, sg * 16 * s, 8 * s, 18 * s, 0, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, sg * 30 * s); x.stroke(); x.restore(); }
      const corps = () => { x.beginPath(); x.ellipse(cx, cy - 22 * s, 34 * s, 20 * s, -0.2, 0, Math.PI * 2); };
      x.save(); x.fillStyle = '#fff'; corps(); x.fill(); x.restore(); corps(); x.stroke();
      x.beginPath(); x.arc(cx + 30 * s, cy - 40 * s, 12 * s, 0, Math.PI * 2); x.stroke();
      x.beginPath(); x.moveTo(cx + 41 * s, cy - 42 * s); x.lineTo(cx + 54 * s, cy - 38 * s); x.lineTo(cx + 41 * s, cy - 36 * s); x.stroke();
      x.beginPath(); x.arc(cx + 33 * s, cy - 43 * s, 2.2 * s, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.moveTo(cx - 30 * s, cy - 18 * s); x.lineTo(cx - 70 * s, cy - 4 * s); x.lineTo(cx - 64 * s, cy - 16 * s); x.lineTo(cx - 74 * s, cy - 22 * s); x.lineTo(cx - 28 * s, cy - 28 * s); x.stroke();
      hachures(() => { x.beginPath(); x.ellipse(cx - 6 * s, cy - 18 * s, 22 * s, 11 * s, -0.25, 0, Math.PI * 2); }, 0.6, 5 * s, 1.2 * s);
    }
    function brin(cx, cy, s, a) {
      x.save(); x.translate(cx, cy); x.rotate(a); x.lineWidth = 2.2 * s;
      x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(10 * s, -30 * s, 0, -60 * s); x.stroke();
      for (let i = 0; i < 4; i++) { const y = -12 * s - i * 13 * s, sg = i % 2 ? 1 : -1; x.beginPath(); x.ellipse(sg * 9 * s, y, 4.5 * s, 9 * s, sg * 0.7, 0, Math.PI * 2); x.stroke(); }
      x.beginPath(); x.arc(0, -64 * s, 6 * s, 0, Math.PI * 2); x.stroke();
      x.restore();
    }
    tout(() => {
      arbre(260, 380, 1.15); chaumiere(760, 330, 1.0); oiseau(770, 820, 1.0); arbre(300, 900, 0.62);
      [[520, 120, 0.3], [90, 640, -0.5], [560, 620, 0.8], [960, 560, -0.2], [140, 140, 0.4], [960, 1000, 0.2], [520, 960, -0.7]].forEach(([a, b, c]) => brin(a, b, 1.1, c));
    });
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO; t.colorSpace = THREE.NoColorSpace;
    return t;
  }
  function toits() {
    // dehors : un ciel laiteux, une rangée de toits de zinc et de cheminées, flous comme vus à travers le verre
    const c = document.createElement('canvas'); c.width = 1024; c.height = 576; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 576); g.addColorStop(0, '#c9d6e2'); g.addColorStop(0.7, '#e9edee'); g.addColorStop(1, '#f2efe8');
    x.fillStyle = g; x.fillRect(0, 0, 1024, 576);
    x.filter = 'blur(5px)';
    const rr = alea(9);
    x.fillStyle = '#9aa4ab';
    x.beginPath(); x.moveTo(0, 576); let px = 0;
    while (px < 1024) { const w = 80 + rr() * 140, h = 300 + rr() * 90; x.lineTo(px, h + 30); x.lineTo(px + 20, h); x.lineTo(px + w - 20, h); x.lineTo(px + w, h + 30); px += w; }
    x.lineTo(1024, 576); x.closePath(); x.fill();
    x.fillStyle = '#8a8f92';
    for (let i = 0; i < 9; i++) { const cx = 40 + rr() * 940, h = 260 + rr() * 60; x.fillRect(cx, h, 26, 60); x.fillStyle = '#b7836a'; x.fillRect(cx + 4, h - 14, 6, 16); x.fillRect(cx + 14, h - 12, 6, 14); x.fillStyle = '#8a8f92'; }
    x.fillStyle = '#d9d6cf'; x.fillRect(0, 470, 1024, 106);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  /* ================================================================== les tissus : appliquer un choix */
  const FIN = { laiton: [0xc8a050, 0.28], bronze: [0x6b4c2c, 0.42], argent: [0xb9b6ae, 0.3] };
  let tissuVu = -1, transT = 1;
  function appliquerTissu(immediat) {
    const t = S.tissu || {};
    const m = +t.m || 0;
    if (immediat || CALME) {
      uTissu.uMatA.value = m; uTissu.uC1A.value.set(t.c1 || '#2f4a3a'); uTissu.uC2A.value.set(t.c2 || '#d9cdb4'); uTissu.uTrans.value = 1; transT = 1;
    } else {
      // le tissu en cours devient l'ancien, le nouveau monte depuis le bas
      if (transT < 1) { uTissu.uMatA.value = uTissu.uMatB.value; uTissu.uC1A.value.copy(uTissu.uC1B.value); uTissu.uC2A.value.copy(uTissu.uC2B.value); }
      uTissu.uMatB.value = m; uTissu.uC1B.value.set(t.c1 || '#2f4a3a'); uTissu.uC2B.value.set(t.c2 || '#d9cdb4'); transT = 0; uTissu.uTrans.value = 0;
    }
    [matTissuF, matTissuD].forEach((mt) => {
      mt.sheen = m === 0 ? 0.75 : m === 3 ? 0.3 : 0.05;
      mt.sheenColor.set(t.c1 || '#2f4a3a').multiplyScalar(m === 0 ? 2.2 : 1.2).lerp(new THREE.Color('#ffffff'), m === 0 ? 0.12 : 0.2);
      mt.sheenRoughness = m === 0 ? 0.5 : 0.6;
    });
    const f = t.fin || 'laiton';
    clous.visible = f === 'laiton' || f === 'bronze' || f === 'argent';
    galon.visible = f === 'galon';
    if (FIN[f]) { matClou.color.setHex(FIN[f][0]); matClou.roughness = FIN[f][1]; }
    uGalC.value.set(t.c1 || '#2f4a3a').lerp(new THREE.Color(t.c2 || '#d9cdb4'), 0.35);
  }

  /* ================================================================== caméra et boucle */
  const cam = { az: 28, el: 12, dist: 2.3, x: 0, y: 0.48, z: 0, fov: 30, dx: 0, dy: 0 };
  const cible = {};
  let defait = 0, coupe = 0, premier = true, tourne = 0, tourneCible = 0;
  // glisser pour tourner autour du fauteuil (quand la page le permet)
  const can = renderer.domElement;
  let glisse = null;
  can.addEventListener('pointerdown', (ev) => { if (!S.glisser) return; glisse = { x: ev.clientX, t: tourneCible }; can.setPointerCapture(ev.pointerId); });
  can.addEventListener('pointermove', (ev) => { if (!glisse) return; tourneCible = glisse.t + (ev.clientX - glisse.x) * 0.35; });
  const lacher = () => { glisse = null; };
  can.addEventListener('pointerup', lacher); can.addEventListener('pointercancel', lacher);
  S.tourner = (d) => { tourneCible += d; };

  let visible = true, dernier = performance.now(), largeur = 0, hauteurE = 0;
  const t0 = performance.now();
  function taille() {
    const w = hote.clientWidth || innerWidth, h = hote.clientHeight || innerHeight;
    if (w === largeur && h === hauteurE) return;
    largeur = w; hauteurE = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  addEventListener('resize', taille);
  document.addEventListener('visibilitychange', () => { dernier = performance.now(); });
  if ('IntersectionObserver' in window) new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(hote);
  const tmpN = new V3();
  const angle = (a, b, k) => { let d = ((b - a + 540) % 360) - 180; return a + d * k; };

  function image(now) {
    requestAnimationFrame(image);
    if (document.hidden || !visible || S.pause) { dernier = now; return; }
    const dt = Math.min(0.1, (now - dernier) / 1000); dernier = now;
    taille();
    U.uTemps.value = (now - t0) / 1000;
    const c = S.cible || {};
    const saut = premier || S.saut || CALME;
    const k = saut ? 1 : 1 - Math.exp(-dt * (S.vitesse || 2.4));
    if (S.auto && !glisse && !CALME) tourneCible += dt * S.auto;
    tourne = saut ? tourneCible : mel(tourne, tourneCible, 1 - Math.exp(-dt * 5));
    cam.az = angle(cam.az, (c.az == null ? 28 : c.az) + tourne, k);
    for (const n of ['el', 'dist', 'x', 'y', 'z', 'fov', 'dx', 'dy']) { const v = c[n] == null ? { el: 12, dist: 2.3, x: 0, y: 0.48, z: 0, fov: 30, dx: 0, dy: 0 }[n] : c[n]; cam[n] = mel(cam[n], v, k); }
    S.saut = false;
    const kd = saut ? 1 : 1 - Math.exp(-dt * 2.6);
    defait = mel(defait, borne(S.defaitForce != null ? S.defaitForce : S.defait || 0, 0, 5), S.defaitForce != null ? (premier ? 1 : kd) : kd * (S.refaire ? 0.75 : 1));
    coupe = mel(coupe, S.coupe ? 1 : 0, saut ? 1 : 1 - Math.exp(-dt * 2.2));
    premier = false;

    // la caméra en orbite autour de la cible ; le cadrage décale le fauteuil (dx, dy en fraction de l'écran)
    const a = cam.az * Math.PI / 180, e = cam.el * Math.PI / 180;
    // 10/12 : la caméra ne passe jamais derrière le mur du fond (z -2,3) ni celui de la verrière (x -2,6) ; au téléphone, où
    // elle recule davantage, elle se retrouvait derrière le rideau et la tête de lit (écran bordeaux) ou dehors (savoir-faire)
    const ox = Math.sin(a) * Math.cos(e), oy = Math.sin(e), oz = Math.cos(a) * Math.cos(e);
    let dCam = cam.dist;
    if (oz < -0.01) dCam = Math.min(dCam, (cam.z - (-2.3 + 0.4)) / -oz);
    if (ox < -0.01) dCam = Math.min(dCam, (cam.x - (-2.6 + 0.15)) / -ox);
    dCam = Math.max(dCam, 0.6);
    camera.position.set(cam.x + ox * dCam, cam.y + oy * dCam, cam.z + oz * dCam);
    camera.position.y = Math.max(camera.position.y, 0.08);
    camera.lookAt(cam.x, cam.y, cam.z);
    const portrait = camera.aspect < 1;
    camera.fov = portrait ? 2 * Math.atan(Math.tan(cam.fov * Math.PI / 360) * 1.25) * 180 / Math.PI : cam.fov;
    if (cam.dx || cam.dy) camera.setViewOffset(largeur, hauteurE, -cam.dx * largeur, cam.dy * hauteurE, largeur, hauteurE); else camera.clearViewOffset();
    camera.updateProjectionMatrix();

    // les couches
    U.uEnvol.value = S.envol == null ? 1 : S.envol;
    const unis = [defTissu, defToile, defCrin, defRess, defSangle];
    for (let i = 0; i < 5; i++) {
      const v = borne(defait - i, 0, 1);
      unis[i].value = v;
      couches[i].forEach((me) => { if (me === galon) me.visible = (S.tissu || {}).fin === 'galon' && v < 0.999; else if (me === clous) me.visible = /laiton|bronze|argent/.test((S.tissu || {}).fin || 'laiton') && v < 0.999; else me.visible = v < 0.999 && (!crinOuMousse.mousse.includes(me) || S.garniture === 'mousse') && (!crinOuMousse.crin.includes(me) || S.garniture !== 'mousse'); });
    }
    // la coupe : un plan qui traverse le fauteuil par le milieu (on regarde depuis la droite)
    plan.constant = mel(0.6, 0.0, lisse(0, 1, coupe));
    COUPE.uCoupe.value = coupe > 0.02 ? 1 : 0;
    COUPE.uCoupeN.value.set(-1, 0, 0).transformDirection(camera.matrixWorldInverse);
    // le tissu
    if (S.tissuV !== tissuVu) { appliquerTissu(tissuVu < 0); tissuVu = S.tissuV; }
    if (transT < 1) {
      transT = Math.min(1, transT + dt / 1.3); uTissu.uTrans.value = transT;
      if (transT >= 1) { uTissu.uMatA.value = uTissu.uMatB.value; uTissu.uC1A.value.copy(uTissu.uC1B.value); uTissu.uC2A.value.copy(uTissu.uC2B.value); uTissu.uTrans.value = 1; }
    }
    renderer.render(scene, camera);
    if (!S.pret3d) { S.pret3d = true; CH.image = performance.now(); if (S.surPret) S.surPret(); }
  }
  taille();
  appliquerTissu(true); tissuVu = S.tissuV;
  CH.env = performance.now();
  const go = () => { CH.compile = performance.now(); requestAnimationFrame(image); };
  if (renderer.compileAsync) renderer.compileAsync(scene, camera).then(go, go); else go();
  S.scene3d = { renderer, scene, camera };
}
