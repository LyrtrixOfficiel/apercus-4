// L'ouverture de l'accueil : une salle d'exposition dans la pénombre, en vraie 3D.
// Au centre, une stèle de granit noir poli sur son socle, vue de trois quarts ; derrière, d'autres monuments
// éclairés par des douches de lumière ; un sol noir brillant reflète les pierres. La caméra arrive en glissant
// autour de la stèle, puis continue de tourner lentement (on voit l'épaisseur, les arêtes, les reflets).
// Le nom se grave lettre après lettre, puis se dore. La souris (ou le doigt) fait pivoter la vue ;
// en descendant, la caméra s'élève et s'éloigne. Sans WebGL : une image fixe (.repli).
import * as THREE from 'three';
import { RoundedBoxGeometry } from './vendor/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { gravure, materiauGrave, materiauPierre, steleGeometrie, studioClair } from './pierre3d.js';

const plaque = document.querySelector('.plaque');
const canvas = plaque && plaque.querySelector('canvas');
const repli = () => plaque.classList.add('repli', 'prete');

if (plaque) {
  try { demarrer(); } catch (e) { console.warn(e); repli(); }
}

function demarrer() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  const tel = () => innerWidth < 760;
  const FOND = 0x0c0b0b;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(FOND);
  scene.fog = new THREE.Fog(FOND, 5.5, 11);
  scene.environment = studioClair(renderer);
  scene.environmentIntensity = .9;
  const camera = new THREE.PerspectiveCamera(30, 1, .05, 60);

  // sol noir brillant : une surface sombre et un peu transparente, sous laquelle on pose le reflet des pierres
  const solTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
    const g = x.createRadialGradient(256, 256, 0, 256, 256, 256);
    g.addColorStop(0, 'rgba(255,255,255,.80)'); g.addColorStop(.5, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,1)');
    x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    return new THREE.CanvasTexture(c);
  })();
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.MeshStandardMaterial({ color: 0x050505, roughness: .72, metalness: 0, transparent: true, alphaMap: solTex, opacity: 1, envMapIntensity: .05 }));
  sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);

  // lumières : une douche chaude sur la stèle, deux plus discrètes sur les monuments du fond, un contre-jour froid
  const douche = (x, y, z, cx, cz, force, angle = .42) => {
    const s = new THREE.SpotLight(0xffe3bd, force, 16, angle, .7, 1.4);
    s.position.set(x, y, z); s.target.position.set(cx, 0, cz); scene.add(s, s.target); return s;
  };
  const cle = douche(-1.6, 5.2, 3.2, 0, 0, 120, .4);
  cle.castShadow = true; cle.shadow.mapSize.set(2048, 2048); cle.shadow.radius = 10; cle.shadow.blurSamples = 16; cle.shadow.bias = -.0004;
  douche(-2.8, 4.5, -1, -1.75, -2.1, 45, .3);
  douche(3, 4.5, -1.2, 1.85, -2.3, 45, .3);
  const contre = new THREE.DirectionalLight(0xd8dcff, .35); contre.position.set(1, 3, -6); scene.add(contre);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x222020, .12));

  const salle = new THREE.Group(); scene.add(salle);         // tout ce qui se reflète
  const reflet = new THREE.Group(); reflet.scale.y = -1; scene.add(reflet);
  let dalle = null, mat = null, dims = null, mode = '';

  // deux monuments d'exposition, sans inscription, dans la pénombre
  function monument(forme, teinte, x, z, ry, socleTeinte) {
    const g = new THREE.Group();
    const { geo } = steleGeometrie(forme, .74, .96, .12, .012);
    const st = new THREE.Mesh(geo, materiauPierre(teinte, 1.1)); st.position.y = .16; st.castShadow = true;
    const so = new THREE.Mesh(new RoundedBoxGeometry(.96, .16, .34, 5, .014), materiauPierre(socleTeinte, .9)); so.position.y = .08; so.castShadow = true; so.receiveShadow = true;
    g.add(st, so); g.position.set(x, 0, z); g.rotation.y = ry;
    return g;
  }
  const expo = [monument('cintree', 'gris', -1.75, -2.1, .45, 'gris'), monument('vague', 'bleu', 1.85, -2.3, -.4, 'noir')];

  function construire() {
    mode = tel() ? 'tel' : 'ordi';
    salle.clear(); reflet.clear();
    if (mat) mat.dispose();
    const L = mode === 'tel' ? 1.05 : 1.6, H = mode === 'tel' ? 1.36 : 1.02;
    const { geo, w, h } = steleGeometrie('plaque', L, H, .2, .022);
    const lc = 2048, hc = Math.round(lc * h / w);
    const g = gravure((x, l, hh) => {
      const lignes = mode === 'tel' ? ["L'AVENIR", "D'ALSACE"] : ["L'AVENIR D'ALSACE"];
      const esp = .09, police = (t) => `500 ${t}px "Cormorant Garamond", Georgia, serif`;
      let t = hh * (mode === 'tel' ? .15 : .17);
      x.font = police(t);
      const larg = (s) => { let v = 0; for (const ch of s) v += x.measureText(ch).width + t * esp; return v - t * esp; };
      const max = l * .76, plus = Math.max(...lignes.map(larg));
      if (plus > max) { t *= max / plus; x.font = police(t); }
      const inter = t * 1.06, y0 = hh * (mode === 'tel' ? .4 : .47) - (lignes.length - 1) * inter / 2;
      lignes.forEach((s, i) => { let cx = l / 2 - larg(s) / 2; const y = y0 + i * inter; for (const ch of s) { x.fillText(ch, cx, y); cx += x.measureText(ch).width + t * esp; } });
      const yf = y0 + (lignes.length - 1) * inter + t * .42;
      x.fillRect(l / 2 - t * .9, yf, t * 1.8, Math.max(3, t * .018));
      const ts = t * (mode === 'tel' ? .24 : .18);
      x.font = `600 ${ts}px Manrope, sans-serif`;
      const sous = mode === 'tel' ? ['MARBRERIE FUNÉRAIRE', 'DEPUIS 1957'] : ['MARBRERIE FUNÉRAIRE  ·  DEPUIS 1957'];
      sous.forEach((s, i) => {
        const e2 = ts * .34; let wv = 0; for (const ch of s) wv += x.measureText(ch).width + e2;
        let cx = l / 2 - (wv - e2) / 2; const y = yf + ts * 2.2 + i * ts * 1.7;
        for (const ch of s) { x.fillText(ch, cx, y); cx += x.measureText(ch).width + e2; }
      });
    }, lc, hc);
    mat = materiauGrave('noir', g, mode === 'tel' ? 1.2 : 1.8);
    mat.clearcoat = 1; mat.clearcoatRoughness = .03; mat.roughness = .07;
    dalle = new THREE.Mesh(geo, mat); dalle.position.y = .19; dalle.castShadow = true; dalle.receiveShadow = true;
    const socle = new THREE.Mesh(new RoundedBoxGeometry(L + .3, .19, .5, 6, .02), materiauPierre('gris', 1.6));
    socle.position.y = .095; socle.castShadow = true; socle.receiveShadow = true;
    salle.add(dalle, socle, ...expo);
    // le reflet : les mêmes objets, retournés sous le sol
    salle.children.forEach((o) => reflet.add(o.clone()));
    dims = { L, H };
    cadrer();
  }

  let dist = 5;
  const cible = new THREE.Vector3();
  function cadrer() {
    const r = plaque.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, tel() ? 2 : 1.75);
    renderer.setPixelRatio(dpr); renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
    const vf = camera.fov * Math.PI / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
    const parL = (dims.L * (mode === 'tel' ? 1.75 : 2.1) / 2) / Math.tan(hf / 2);
    const parH = (dims.H * (mode === 'tel' ? 3 : 2.5) / 2) / Math.tan(vf / 2);
    dist = Math.max(parL, parH);
    cible.set(0, .19 + dims.H * (mode === 'tel' ? .22 : .38), 0);
  }

  const souris = { x: 0, y: 0, cx: 0, cy: 0 };
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; souris.cx = e.clientX / innerWidth * 2 - 1; souris.cy = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  // au doigt : glisser horizontalement sur l'accueil fait tourner la vue
  let doigt = null;
  plaque.addEventListener('touchstart', (e) => { doigt = e.touches[0].clientX; }, { passive: true });
  plaque.addEventListener('touchmove', (e) => { if (doigt == null) return; souris.cx = Math.max(-1, Math.min(1, souris.cx + (e.touches[0].clientX - doigt) / innerWidth * 2)); doigt = e.touches[0].clientX; }, { passive: true });
  plaque.addEventListener('touchend', () => { doigt = null; }, { passive: true });
  let defile = 0; addEventListener('scroll', () => { defile = Math.min(1.2, scrollY / innerHeight); }, { passive: true });
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) requestAnimationFrame(image); }).observe(plaque);
  let attente; addEventListener('resize', () => { clearTimeout(attente); attente = setTimeout(() => { if ((tel() ? 'tel' : 'ordi') !== mode) construire(); else cadrer(); }, 180); });

  const sortie = (t) => t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4);
  const doux = (t) => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
  let debut = 0;
  function image(now) {
    if (!visible || !mat) return;
    if (!debut) debut = now;
    const t = (now - debut) / 1000;
    souris.x += (souris.cx - souris.x) * .035; souris.y += (souris.cy - souris.y) * .035;
    // la caméra arrive de haut et de côté, se pose en trois quarts, puis se balance lentement autour de la stèle
    const a = sortie(t / 3.6);
    const balance = Math.sin(t * .16) * .34;
    const az = (1.25 * (1 - a) + (-.42 + balance) * a) + souris.x * .35 + defile * .5;
    const el = .62 * (1 - a) + (.13 + souris.y * -.05) * a + defile * .35;
    const d = dist * (1.35 - .35 * a) * (1 + defile * .25);
    camera.position.set(Math.sin(az) * Math.cos(el) * d, cible.y + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d);
    camera.lookAt(cible.x, cible.y - defile * .1, 0);
    // reflets du studio qui glissent sur le poli
    scene.environmentRotation.y = t * .08;
    // gravure puis dorure, pendant que la caméra se pose
    const U = mat.userData.U;
    U.uGrave.value = doux((t - 1.8) / 2.4) * 1.12 - .04;
    U.uDore.value = doux((t - 4) / 1.6) * 1.16 - .06;
    U.uTemps.value = t;
    if (t > 2.6) plaque.classList.add('prete');
    renderer.render(scene, camera);
    requestAnimationFrame(image);
  }

  const police = document.fonts ? Promise.race([Promise.all([document.fonts.load('500 100px "Cormorant Garamond"'), document.fonts.load('600 40px Manrope')]), new Promise((ok) => setTimeout(ok, 1200))]) : Promise.resolve();
  police.catch(() => {}).then(() => {
    try { construire(); canvas.dataset.pret = '1'; requestAnimationFrame((n) => { image(n); plaque.classList.add('gl-pret'); }); }
    catch (e) { console.warn(e); repli(); }
  });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); repli(); });
}
