// L'ouverture de l'accueil, façon photo de studio : une stèle de granit noir poli posée sur un socle gris clair,
// dans un studio blanc cassé. À l'arrivée, la pierre pivote doucement face à nous et se pose, le nom se grave
// lettre après lettre puis se dore. Les reflets du studio glissent lentement sur le poli ; la pierre suit un peu
// la souris (ou le doigt). En descendant, elle tourne et s'éloigne. Sans WebGL : une image fixe (.repli).
import * as THREE from 'three';
import { RoundedBoxGeometry } from './vendor/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { gravure, materiauGrave, materiauPierre, steleGeometrie, studioClair, ombreDouce } from './pierre3d.js';

const plaque = document.querySelector('.plaque');
const canvas = plaque && plaque.querySelector('canvas');
const repli = () => plaque.classList.add('repli', 'prete');

if (plaque) {
  try { demarrer(); } catch (e) { console.warn(e); repli(); }
}

function demarrer() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  const tel = () => innerWidth < 760;

  const scene = new THREE.Scene();
  scene.environment = studioClair(renderer);
  scene.environmentIntensity = 1;
  const camera = new THREE.PerspectiveCamera(26, 1, .05, 60);

  // sol : seulement l'ombre, le fond clair est celui de la page
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: .07 }));
  sol.rotation.x = -Math.PI / 2; sol.position.y = -.17; sol.receiveShadow = true; scene.add(sol);
  const cle = new THREE.DirectionalLight(0xffffff, 1.6);
  cle.position.set(-3, 6, 4.5); cle.castShadow = true; cle.shadow.mapSize.set(2048, 2048); cle.shadow.radius = 14; cle.shadow.blurSamples = 20; cle.shadow.bias = -.0003;
  Object.assign(cle.shadow.camera, { left: -3, right: 3, top: 3, bottom: -2, near: .5, far: 20 });
  scene.add(cle, new THREE.HemisphereLight(0xffffff, 0xcfc8bd, .35));

  const groupe = new THREE.Group(); scene.add(groupe);
  let dalle = null, socle = null, ombre = null, mat = null, dims = null, mode = '';

  function construire() {
    mode = tel() ? 'tel' : 'ordi';
    if (dalle) { groupe.remove(dalle, socle, ombre); dalle.geometry.dispose(); mat.dispose(); }
    const L = mode === 'tel' ? 1.1 : 1.72, H = mode === 'tel' ? 1.42 : 1.06;
    const { geo, w, h } = steleGeometrie('plaque', L, H, .16, .02);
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
    mat = materiauGrave('noir', g, mode === 'tel' ? 1.2 : 1.9);
    mat.clearcoat = 1; mat.clearcoatRoughness = .03; mat.roughness = .08;
    dalle = new THREE.Mesh(geo, mat); dalle.castShadow = true; dalle.receiveShadow = true;
    socle = new THREE.Mesh(new RoundedBoxGeometry(L + .26, .17, .46, 6, .02), materiauPierre('gris', 1.6));
    socle.position.y = -.085; socle.castShadow = true; socle.receiveShadow = true;
    ombre = ombreDouce(L + 1.4, 1.5, .42); ombre.position.y = -.168;
    groupe.add(ombre, socle, dalle);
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
    const parL = (dims.L * (mode === 'tel' ? 1.45 : 1.75) / 2) / Math.tan(hf / 2);
    const parH = (dims.H * (mode === 'tel' ? 2.35 : 2.25) / 2) / Math.tan(vf / 2);
    dist = Math.max(parL, parH);
    cible.set(0, dims.H * (mode === 'tel' ? .16 : .3), 0);
  }

  const souris = { x: 0, y: 0, cx: 0, cy: 0 };
  addEventListener('pointermove', (e) => { souris.cx = e.clientX / innerWidth * 2 - 1; souris.cy = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  let defile = 0; addEventListener('scroll', () => { defile = Math.min(1.2, scrollY / innerHeight); }, { passive: true });
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) requestAnimationFrame(image); }).observe(plaque);
  let attente; addEventListener('resize', () => { clearTimeout(attente); attente = setTimeout(() => { if ((tel() ? 'tel' : 'ordi') !== mode) construire(); else cadrer(); }, 180); });

  const sortie = (t) => t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);   // arrivée longue et douce
  const doux = (t) => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
  let debut = 0;
  function image(now) {
    if (!visible) return;
    if (!debut) debut = now;
    const t = (now - debut) / 1000;
    souris.x += (souris.cx - souris.x) * .04; souris.y += (souris.cy - souris.y) * .04;
    // arrivée : la pierre pivote de trois quarts vers la face et monte de quelques centimètres
    const a = sortie(t / 2.6);
    groupe.rotation.y = -.85 * (1 - a) + Math.sin(t * .23) * .05 * a + souris.x * .12 * a + defile * .9;
    groupe.rotation.x = souris.y * .03 * a;
    groupe.position.y = -.12 * (1 - a) - defile * .25;
    // caméra fixe, un peu plus haute en descendant
    const d = dist * (1 + defile * .22);
    camera.position.set(0, cible.y + .12 + defile * .5, d);
    camera.lookAt(cible.x, cible.y + defile * .15, 0);
    // les reflets du studio glissent sur le poli
    scene.environmentRotation.y = t * .12 + souris.x * .25;
    // gravure puis dorure, une fois la pierre de face
    const U = mat.userData.U;
    U.uGrave.value = doux((t - 1.6) / 2.2) * 1.12 - .04;
    U.uDore.value = doux((t - 3.6) / 1.5) * 1.16 - .06;
    U.uTemps.value = t;
    if (t > 2.4) plaque.classList.add('prete');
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
