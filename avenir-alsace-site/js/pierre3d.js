// Moteur commun de la pierre en 3D (three.js 0.170, copie locale dans js/vendor/three).
// - graniteTexture(teinte) : une vraie texture de granit poli, dessinée cristal par cristal dans un canevas.
// - gravure(dessin, largeur, hauteur) : à partir d'un dessin blanc sur noir (texte, ornements), le masque des lettres
//   et la carte de relief (creux en V) qui donnent la gravure.
// - materiauGrave(...) : un granit poli dans lequel la gravure avance de gauche à droite (uGrave), puis la feuille
//   d'or se pose (uDore). Le reste du monument utilise materiauPierre(...), sans gravure.
// - formeStele(nom) : contours des stèles, en mètres.
import * as THREE from 'three';
import { mergeVertices } from './vendor/three/examples/jsm/utils/BufferGeometryUtils.js';

// ---------- Granit ----------
export const TEINTES = {
  noir:  { nom: 'Noir',      fond: '#070708', grains: [['#0f0f11', .4, 1.3], ['#18181b', .2, 1.1], ['#2a2a2e', .05, .9], ['#4c4c50', .008, .7], ['#9a9a9a', .0012, .5]], poli: .06, marbre: .25 },
  gris:  { nom: 'Gris',      fond: '#7d7d80', grains: [['#2a2a2c', .16, 1.3], ['#56565a', .26, 1.3], ['#a8a8aa', .28, 1.2], ['#dcdcdc', .12, 1], ['#151515', .05, .8]], poli: .12 },
  bleu:  { nom: 'Bleu nuit', fond: '#121722', grains: [['#1f2838', .38, 1.5], ['#2f4566', .16, 1.3], ['#4f78b0', .06, 1.1], ['#8fb6e8', .02, .8], ['#0a0c10', .1, 1]], poli: .08, reflets: '#5f8fd8' },
  rose:  { nom: 'Rose',      fond: '#a9776c', grains: [['#c99b8f', .3, 1.4], ['#7c4a43', .16, 1.2], ['#e6cbc2', .14, 1.1], ['#2e2220', .07, .9], ['#f3e4dd', .04, .8]], poli: .12 },
  brun:  { nom: 'Brun',      fond: '#4c3a2e', grains: [['#6e5442', .3, 1.5], ['#2a2019', .2, 1.3], ['#9a7a60', .12, 1.1], ['#c9b29a', .04, .9]], poli: .1, veines: ['#7e6450', '#2b2119', '#a68a70'] },
  vert:  { nom: 'Vert',      fond: '#16211b', grains: [['#24372c', .38, 1.4], ['#3f6450', .14, 1.2], ['#6f9a80', .05, 1], ['#0b100d', .12, 1], ['#b4c8ba', .01, .7]], poli: .1 },
  gres:  { nom: 'Grès rose', fond: '#a5584a', grains: [['#b4685a', .3, .7], ['#93493e', .3, .7], ['#c47b6c', .14, .6], ['#7d3d34', .06, .6]], poli: .82, couches: true },
};

const cache = new Map();
function hasard(graine) { let s = graine >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

export function graniteCanvas(cle, taille = 1024) {
  const t = TEINTES[cle] || TEINTES.noir;
  const c = document.createElement('canvas'); c.width = c.height = taille;
  const x = c.getContext('2d');
  const r = hasard(cle.length * 7919 + taille);
  x.fillStyle = t.fond; x.fillRect(0, 0, taille, taille);
  // marbrures lentes (nuages), puis veines pour les granits veinés, puis couches pour le grès
  for (let i = 0; i < 26; i++) {
    const g = x.createRadialGradient(r() * taille, r() * taille, 0, r() * taille, r() * taille, taille * (.15 + r() * .35));
    g.addColorStop(0, `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${(.035 + r() * .04) * (t.marbre ?? 1)})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, taille, taille);
  }
  if (t.veines) {
    x.save(); x.filter = `blur(${taille / 220}px)`;
    for (let i = 0; i < 18; i++) {
      x.strokeStyle = t.veines[i % t.veines.length]; x.globalAlpha = .25 + r() * .35; x.lineWidth = taille * (.01 + r() * .04);
      x.beginPath(); let y0 = r() * taille; x.moveTo(-20, y0);
      for (let k = 1; k <= 6; k++) x.bezierCurveTo(k * taille / 6 - taille / 9, y0 + (r() - .5) * taille * .25, k * taille / 6 - taille / 18, y0 + (r() - .5) * taille * .25, k * taille / 6, y0 += (r() - .5) * taille * .12);
      x.stroke();
    }
    x.restore(); x.globalAlpha = 1;
  }
  if (t.couches) {
    for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(${r() < .5 ? '255,220,200' : '90,30,20'},${.03 + r() * .05})`; x.fillRect(0, r() * taille, taille, taille * (.004 + r() * .02)); }
  }
  // cristaux : des polygones irréguliers, du plus nombreux au plus rare
  const base = taille / 1024;
  for (const [couleur, part, echelle] of t.grains) {
    const rayon = 2.2 * base * echelle;
    const n = Math.round(part * taille * taille / (Math.PI * rayon * rayon) * .55);
    x.fillStyle = couleur;
    for (let i = 0; i < n; i++) {
      const cx = r() * taille, cy = r() * taille, rr = rayon * (.45 + r() * 1.25), k = 5 + (r() * 3 | 0), a0 = r() * 6.28;
      x.beginPath();
      for (let j = 0; j < k; j++) { const a = a0 + j / k * 6.283, d = rr * (.55 + r() * .6); j ? x.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d * (.7 + r() * .5)) : x.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); }
      x.fill();
    }
  }
  if (t.reflets) { // éclats bleus du labrador
    x.fillStyle = t.reflets;
    for (let i = 0; i < taille * 1.2; i++) { x.globalAlpha = .3 + r() * .5; x.fillRect(r() * taille, r() * taille, 1 + r() * 3 * base, 1 + r() * 2 * base); }
    x.globalAlpha = 1;
  }
  // grain fin
  const id = x.getImageData(0, 0, taille, taille), d = id.data, fin = t.poli > .5 ? 18 : 9;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - .5) * fin; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  x.putImageData(id, 0, 0);
  return c;
}

export function graniteTexture(cle, taille = 1024, aniso = 8) {
  const k = cle + taille;
  if (cache.has(k)) return cache.get(k);
  const tex = new THREE.CanvasTexture(graniteCanvas(cle, taille));
  tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = aniso;
  cache.set(k, tex);
  return tex;
}

// ---------- Gravure : masque + relief ----------
// dessiner(ctx, l, h) dessine en blanc sur noir ; renvoie { masque, relief } (textures) et la place des lignes gravées.
export function gravure(dessiner, l, h, flou) {
  const c = document.createElement('canvas'); c.width = l; c.height = h;
  const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, l, h); x.fillStyle = '#fff'; x.strokeStyle = '#fff';
  dessiner(x, l, h);
  const net = x.getImageData(0, 0, l, h).data;
  const f = document.createElement('canvas'); f.width = l; f.height = h;
  const y = f.getContext('2d'); y.filter = `blur(${flou || Math.max(1.5, l / 700)}px)`; y.drawImage(c, 0, 0);
  const fl = y.getImageData(0, 0, l, h).data;
  const H = new Float32Array(l * h);
  for (let i = 0, p = 0; i < H.length; i++, p += 4) H[i] = (fl[p] / 255) * (net[p] / 255);
  const n = new Uint8Array(l * h * 4), m = new Uint8Array(l * h * 4);
  for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) {
    const k = j * l + i;
    const gx = (H[k + (i < l - 1 ? 1 : 0)] - H[k - (i > 0 ? 1 : 0)]);
    const gy = (H[k + (j < h - 1 ? l : 0)] - H[k - (j > 0 ? l : 0)]);
    // creux : la pente pousse la normale vers l'intérieur du trait ; v du canevas descend, celui de la texture monte
    let nx = gx * 6, ny = -gy * 6, nz = 1; const s = Math.hypot(nx, ny, nz); nx /= s; ny /= s; nz /= s;
    const o = ((h - 1 - j) * l + i) * 4; // retourné : la ligne 0 de la texture est en bas
    n[o] = (nx * .5 + .5) * 255; n[o + 1] = (ny * .5 + .5) * 255; n[o + 2] = (nz * .5 + .5) * 255; n[o + 3] = 255;
    m[o] = net[k * 4]; m[o + 1] = H[k] * 255; m[o + 2] = 0; m[o + 3] = 255;
  }
  const relief = new THREE.DataTexture(n, l, h, THREE.RGBAFormat); relief.needsUpdate = true;
  relief.minFilter = THREE.LinearMipmapLinearFilter; relief.magFilter = THREE.LinearFilter; relief.generateMipmaps = true;
  const masque = new THREE.DataTexture(m, l, h, THREE.RGBAFormat); masque.needsUpdate = true;
  masque.minFilter = THREE.LinearMipmapLinearFilter; masque.magFilter = THREE.LinearFilter; masque.generateMipmaps = true;
  return { masque, relief };
}

// ---------- Matériaux ----------
export function materiauPierre(cle, echelle = 1.6) {
  const t = TEINTES[cle] || TEINTES.noir;
  const map = graniteTexture(cle).clone(); map.needsUpdate = true; map.repeat.set(echelle, echelle);
  return new THREE.MeshPhysicalMaterial({ map, roughness: t.poli, metalness: 0, clearcoat: t.poli < .5 ? .6 : 0, clearcoatRoughness: .08, envMapIntensity: 1 });
}

const GLSL_BRUIT = `
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float b21(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
uniform float uGrave, uDore, uTemps;
uniform sampler2D uMasque;
uniform vec3 uOr;
uniform float uMetal, uRugOr;
varying float vFace;
float avance(vec2 uv){ float n = b21(uv * vec2(14., 40.)) * .025; return smoothstep(uGrave + .004, uGrave - .02, uv.x + n - .02); }
float dorure(vec2 uv){ float n = b21(uv * 30.) * .02; return smoothstep(uDore + .03, uDore - .05, uv.x + n); }
`;

// Le granit gravé : le masque est lu sur les mêmes coordonnées que la carte de relief (0 à 1 sur la face avant).
export function materiauGrave(cle, g, echelle = 1.6, or = '#d9b26a') {
  const m = materiauPierre(cle, echelle);
  m.normalMap = g.relief; m.normalScale = new THREE.Vector2(1, 1);
  const U = { uGrave: { value: 1.2 }, uDore: { value: 1.2 }, uTemps: { value: 0 }, uMasque: { value: g.masque }, uOr: { value: new THREE.Color(or) }, uMetal: { value: .8 }, uRugOr: { value: .3 } };
  m.userData.U = U;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = 'varying float vFace;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vFace = step(.6, normal.z);');
    s.fragmentShader = GLSL_BRUIT + s.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec4 mq = texture2D(uMasque, vNormalMapUv);
        float lettre = mq.r / 255. * 255. * avance(vNormalMapUv) * vFace;
        float orx = dorure(vNormalMapUv) * lettre;
        vec3 taillee = vec3(.46, .45, .43) * (.75 + .25 * diffuseColor.rgb);
        diffuseColor.rgb = mix(diffuseColor.rgb, taillee, lettre);
        diffuseColor.rgb = mix(diffuseColor.rgb, uOr, orx);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, .55, lettre); roughnessFactor = mix(roughnessFactor, uRugOr, orx);`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        metalnessFactor = mix(metalnessFactor, uMetal, orx);`)
      .replace('#include <clearcoat_normal_fragment_begin>', `#include <clearcoat_normal_fragment_begin>`)
      .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;', 'mapN.xy *= normalScale * avance(vNormalMapUv) * vFace;'))
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float front = exp(-pow((vNormalMapUv.x - uGrave) * 160., 2.)) * mq.r * vFace;
        float sc = step(.82, h21(floor(vNormalMapUv * 420.) + floor(uTemps * 26.)));
        totalEmissiveRadiance += uOr * orx * .16 * uMetal;
        totalEmissiveRadiance += vec3(1., .78, .45) * front * (1.2 + sc * 5.) * step(.01, uGrave) * step(uGrave, 1.04);`);
  };
  m.customProgramCacheKey = () => 'grave';
  return m;
}

// UV planes depuis l'avant : la face avant et la face arrière couvrent 0 à 1 ; les côtés prennent la profondeur.
export function uvDeFace(geo) {
  geo.computeBoundingBox();
  const b = geo.boundingBox, w = b.max.x - b.min.x, h = b.max.y - b.min.y;
  const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    let u = (p.getX(i) - b.min.x) / w, v = (p.getY(i) - b.min.y) / h;
    if (Math.abs(n.getZ(i)) < .5) { const z = p.getZ(i); u += z / w * Math.abs(n.getY(i)); v += z / h * Math.abs(n.getX(i)); }
    uv[i * 2] = u; uv[i * 2 + 1] = v;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return { w, h };
}

// ---------- Formes de stèle (largeur 1, hauteur variable, base en y = 0) ----------
export function formeStele(nom, L = .72, H = .92) {
  const s = new THREE.Shape(), l = L / 2;
  switch (nom) {
    case 'droite': s.moveTo(-l, 0); s.lineTo(l, 0); s.lineTo(l, H); s.lineTo(-l, H); break;
    case 'vague': s.moveTo(-l, 0); s.lineTo(l, 0); s.lineTo(l, H * .9); s.bezierCurveTo(l * .5, H * 1.02, l * .1, H * .78, -l * .25, H * .86); s.bezierCurveTo(-l * .6, H * .95, -l * .85, H * 1.02, -l, H * .96); break;
    case 'goutte': s.moveTo(-l, 0); s.lineTo(l, 0); s.lineTo(l, H * 1.05); s.bezierCurveTo(l * .4, H * 1.04, -l, H * .85, -l, H * .55); break;
    case 'coeur': s.moveTo(0, 0); s.bezierCurveTo(l * .5, H * .12, l * 1.05, H * .42, l * 1.05, H * .7); s.bezierCurveTo(l * 1.05, H * .92, l * .7, H * 1.02, l * .42, H * 1.02); s.bezierCurveTo(l * .2, H * 1.02, l * .05, H * .94, 0, H * .86); s.bezierCurveTo(-l * .05, H * .94, -l * .2, H * 1.02, -l * .42, H * 1.02); s.bezierCurveTo(-l * .7, H * 1.02, -l * 1.05, H * .92, -l * 1.05, H * .7); s.bezierCurveTo(-l * 1.05, H * .42, -l * .5, H * .12, 0, 0); break;
    case 'livre': s.moveTo(-l, 0); s.quadraticCurveTo(0, H * .04, 0, -H * .01); s.quadraticCurveTo(0, H * .04, l, 0); s.lineTo(l, H * .93); s.quadraticCurveTo(l * .45, H * 1.0, 0, H * .9); s.quadraticCurveTo(-l * .45, H * 1.0, -l, H * .93); break;
    case 'croix': { const b = l * .3; s.moveTo(-b, 0); s.lineTo(b, 0); s.lineTo(b, H * .62); s.lineTo(l * .95, H * .62); s.lineTo(l * .95, H * .78); s.lineTo(b, H * .78); s.lineTo(b, H * 1.08); s.lineTo(-b, H * 1.08); s.lineTo(-b, H * .78); s.lineTo(-l * .95, H * .78); s.lineTo(-l * .95, H * .62); s.lineTo(-b, H * .62); break; }
    case 'plaque': s.moveTo(-l, 0); s.lineTo(l, 0); s.lineTo(l, H); s.lineTo(-l, H); break;
    default: s.moveTo(-l, 0); s.lineTo(l, 0); s.lineTo(l, H * .8); s.absellipse(0, H * .8, l, H * .2, 0, Math.PI, false); s.lineTo(-l, 0);
  }
  return s;
}

export function steleGeometrie(nom, L, H, P = .1, bord = .012) {
  let geo = new THREE.ExtrudeGeometry(formeStele(nom, L, H), { depth: P, bevelEnabled: true, bevelThickness: bord, bevelSize: bord, bevelSegments: 5, curveSegments: 72 });
  geo.translate(0, 0, -P / 2);
  // arêtes adoucies : on soude les sommets pour lisser les normales (sauf les angles vifs, gardés par le seuil d'angle)
  geo.deleteAttribute('normal'); geo.deleteAttribute('uv');
  geo = mergeVertices(geo, 1e-5);
  geo.computeVertexNormals();
  const dim = uvDeFace(geo);
  return { geo, ...dim };
}

// Un environnement de studio sombre : quelques boîtes à lumière, pour que le poli ait quelque chose à refléter.
export function studio(renderer, force = 1) {
  const sc = new THREE.Scene();
  sc.background = new THREE.Color(0x050505);
  const boite = (w, h, x, y, z, i, c = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m);
  };
  boite(6, 2.2, -4, 4, 4, 2.4 * force, 0xfff1dc);
  boite(3, 6, 6, 1, 1, 1.4 * force, 0xffe2b8);
  boite(8, 1.2, 0, 6, -3, 1.1 * force, 0xdfe6ff);
  boite(2, 2, -6, 0, -2, .5 * force);
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(sc, .02).texture;
  pm.dispose();
  return env;
}

// Un studio clair de photographe : murs gris perle en dégradé, deux grandes boîtes à lumière et un bandeau.
// Le poli du granit y reflète des formes douces et nettes ; en tournant cet environnement (scene.environmentRotation),
// les reflets glissent lentement sur la pierre.
export function studioClair(renderer) {
  const sc = new THREE.Scene();
  const fond = new THREE.Mesh(new THREE.SphereGeometry(20, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec3 vP; void main(){ float h = normalize(vP).y; vec3 c = mix(vec3(.025,.024,.023), vec3(.2,.195,.19), smoothstep(-.35, .8, h)); gl_FragColor = vec4(c, 1.); }',
  }));
  sc.add(fond);
  const boite = (w, h, x, y, z, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .98, .95).multiplyScalar(i), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m);
  };
  boite(7, 4, -6, 5, 6, 4.5);
  boite(4, 7, 8, 2, 3, 2.6);
  boite(14, 1.4, 0, 9, -2, 3);
  boite(3, 1.2, 2, 1.5, 9, 1.6);
  boite(12, 2.6, 0, 5.5, 11, .9);
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(sc, .01).texture;
  pm.dispose();
  return env;
}

// Ombre de contact très douce sous un objet posé (un disque en dégradé, multiplié sur le sol clair)
export function ombreDouce(largeur, profondeur, force = .5) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, `rgba(0,0,0,${force})`); g.addColorStop(.45, `rgba(0,0,0,${force * .55})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(largeur, profondeur), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = -1;
  return m;
}
