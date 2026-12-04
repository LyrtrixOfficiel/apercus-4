// L'ouverture de l'accueil : une dalle de granit noir poli, dans la pénombre d'un atelier, sous une lumière chaude.
// Le nom s'y grave lettre après lettre (étincelles au ciseau), puis la feuille d'or s'y pose. La lumière suit la souris
// (au téléphone, elle tourne doucement), des poussières flottent dans le faisceau. En descendant, la caméra tourne
// autour de la pierre. Sans WebGL : une image fixe de la même scène (.repli).
import * as THREE from 'three';
import { RoundedBoxGeometry } from './vendor/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from './vendor/three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from './vendor/three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from './vendor/three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from './vendor/three/examples/jsm/postprocessing/OutputPass.js';
import { gravure, materiauGrave, materiauPierre, steleGeometrie, studio } from './pierre3d.js';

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
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const tel = () => innerWidth < 760;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070708);
  scene.fog = new THREE.FogExp2(0x070708, .085);
  scene.environment = studio(renderer, 1);
  scene.environmentIntensity = .5;

  const camera = new THREE.PerspectiveCamera(30, 1, .05, 60);
  const monde = new THREE.Group(); scene.add(monde);

  // sol, socle
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x0d0d0e, roughness: .9 }));
  sol.rotation.x = -Math.PI / 2; sol.position.y = -.17; sol.receiveShadow = true; scene.add(sol);

  // lumières
  const spot = new THREE.SpotLight(0xffd7a3, 70, 14, .48, .85, 1.6);
  spot.position.set(-1.3, 2.8, 3.4); spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -.0004; spot.shadow.radius = 6;
  scene.add(spot, spot.target);
  const contre = new THREE.DirectionalLight(0x9db2ff, .9); contre.position.set(-3, 2.5, -3.5); scene.add(contre);
  const bas = new THREE.PointLight(0xffb070, 1.2, 4, 2); bas.position.set(1.4, .1, 1.2); scene.add(bas);

  // faisceau de lumière visible (cône additif très léger)
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(.03, 1.6, 5.2, 48, 1, true), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uT: { value: 0 } },
    vertexShader: 'varying vec2 vU; varying vec3 vN, vV; void main(){ vU = uv; vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position,1.); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform float uT; varying vec2 vU; varying vec3 vN, vV; void main(){ float bord = pow(abs(dot(vN, vV)), 2.2); float h = smoothstep(0., .9, vU.y) * smoothstep(1., .55, vU.y); gl_FragColor = vec4(vec3(1., .82, .58) * bord * h * .07, 1.); }',
  }));
  scene.add(cone);

  // poussières dans l'air
  const N = 900, pos = new Float32Array(N * 3), vit = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 6; pos[i * 3 + 1] = Math.random() * 3.2 - .1; pos[i * 3 + 2] = (Math.random() - .3) * 4; vit[i] = .02 + Math.random() * .05; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const sprite = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,240,215,.5)'); g.addColorStop(1, 'rgba(255,230,200,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; })();
  const poussieres = new THREE.Points(pg, new THREE.PointsMaterial({ size: .022, map: sprite, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe2bd }));
  scene.add(poussieres);

  // étincelles du ciseau
  const NE = 220, ep = new Float32Array(NE * 3), ev = new Float32Array(NE * 3), evie = new Float32Array(NE);
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(ep, 3));
  const etincelles = new THREE.Points(eg, new THREE.PointsMaterial({ size: .018, map: sprite, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffc77a }));
  scene.add(etincelles);
  let prochaine = 0;

  let dalle = null, socle = null, mat = null, dims = null, mode = '', bandes = [];

  // le dessin gravé : renvoie aussi les bandes verticales (en v) où se trouvent les lettres, pour placer les étincelles
  function construire() {
    mode = tel() ? 'tel' : 'ordi';
    if (dalle) { monde.remove(dalle, socle); dalle.geometry.dispose(); mat.dispose(); }
    const L = mode === 'tel' ? 1.12 : 1.95, H = mode === 'tel' ? 1.5 : 1.12;
    const { geo, w, h } = steleGeometrie('plaque', L, H, .17, .022);
    const lc = 2048, hc = Math.round(lc * h / w);
    bandes = [];
    const g = gravure((x, l, hh) => {
      const lignes = mode === 'tel' ? ["L'AVENIR", "D'ALSACE"] : ["L'AVENIR D'ALSACE"];
      const esp = .085, police = (t) => `500 ${t}px "Cormorant Garamond", Georgia, serif`;
      let t = hh * (mode === 'tel' ? .16 : .19);
      x.font = police(t);
      const larg = (s) => { let v = 0; for (const ch of s) v += x.measureText(ch).width + t * esp; return v - t * esp; };
      const max = l * .8, plus = Math.max(...lignes.map(larg));
      if (plus > max) { t *= max / plus; x.font = police(t); }
      const inter = t * 1.04, y0 = hh * (mode === 'tel' ? .36 : .45) - (lignes.length - 1) * inter / 2;
      lignes.forEach((s, i) => { let cx = l / 2 - larg(s) / 2; const y = y0 + i * inter; for (const ch of s) { x.fillText(ch, cx, y); cx += x.measureText(ch).width + t * esp; } bandes.push([1 - y / hh, 1 - (y - t * .72) / hh]); });
      const yf = y0 + (lignes.length - 1) * inter + t * .38;
      x.fillRect(l / 2 - t * 1.1, yf, t * 2.2, Math.max(3, t * .02));
      const ts = t * (mode === 'tel' ? .26 : .19);
      x.font = `600 ${ts}px Manrope, sans-serif`;
      const sous = mode === 'tel' ? ['MARBRERIE FUNÉRAIRE', 'DEPUIS 1957'] : ['MARBRERIE FUNÉRAIRE  ·  DEPUIS 1957'];
      sous.forEach((s, i) => {
        const e2 = ts * .32; let wv = 0; for (const ch of s) wv += x.measureText(ch).width + e2;
        let cx = l / 2 - (wv - e2) / 2; const y = yf + ts * 2.1 + i * ts * 1.6;
        for (const ch of s) { x.fillText(ch, cx, y); cx += x.measureText(ch).width + e2; }
      });
    }, lc, hc);
    mat = materiauGrave('noir', g, mode === 'tel' ? 1.3 : 2.1);
    dalle = new THREE.Mesh(geo, mat); dalle.castShadow = true; dalle.receiveShadow = true;
    socle = new THREE.Mesh(new RoundedBoxGeometry(L + .3, .17, .5, 5, .025), materiauPierre('noir', 1.4));
    socle.position.y = -.085; socle.castShadow = true; socle.receiveShadow = true;
    monde.add(dalle, socle);
    dims = { L, H, w, h, xmin: -w / 2, ymin: geo.boundingBox.min.y, zf: geo.boundingBox.max.z };
    cadrer();
  }

  let dist = 5, cible = new THREE.Vector3();
  function cadrer() {
    const r = plaque.getBoundingClientRect();
    const W = r.width, Hh = r.height;
    const dpr = Math.min(devicePixelRatio || 1, tel() ? 2 : 1.6);
    renderer.setPixelRatio(dpr); renderer.setSize(W, Hh, false);
    camera.aspect = W / Hh; camera.fov = mode === 'tel' ? 36 : 28; camera.updateProjectionMatrix();
    const vf = camera.fov * Math.PI / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
    const parL = (dims.L * (mode === 'tel' ? 1.5 : 1.9) / 2) / Math.tan(hf / 2), parH = (dims.H * (mode === 'tel' ? 2.3 : 2.35) / 2) / Math.tan(vf / 2);
    dist = Math.max(parL, parH);
    cible.set(0, dims.H * (mode === 'tel' ? .2 : .3), 0);
    if (composer) { composer.setSize(W, Hh); composer.setPixelRatio(dpr); }
  }

  let composer = null;
  if (!tel()) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(512, 512), .38, .5, .93));
    composer.addPass(new OutputPass());
  }

  // souris, doigt, défilement
  const souris = { x: 0, y: 0, cx: 0, cy: 0, t: -1e9 };
  addEventListener('pointermove', (e) => { souris.cx = e.clientX / innerWidth * 2 - 1; souris.cy = e.clientY / innerHeight * 2 - 1; souris.t = performance.now(); }, { passive: true });
  let defile = 0; addEventListener('scroll', () => { defile = Math.min(1.2, scrollY / innerHeight); }, { passive: true });
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) requestAnimationFrame(image); }).observe(plaque);
  let attente; addEventListener('resize', () => { clearTimeout(attente); attente = setTimeout(() => { if ((tel() ? 'tel' : 'ordi') !== mode) construire(); else cadrer(); }, 180); });

  const doux = (t) => t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3);
  let debut = 0, avant = 0;
  function image(now) {
    if (!visible) return;
    if (!debut) { debut = now; avant = now; }
    const t = (now - debut) / 1000, dt = Math.min(.05, (now - avant) / 1000); avant = now;
    // souris, ou rotation lente quand elle ne bouge pas
    if (now - souris.t > 2500) { souris.cx = Math.sin(t * .35) * .7; souris.cy = Math.cos(t * .27) * .35 - .1; }
    souris.x += (souris.cx - souris.x) * .05; souris.y += (souris.cy - souris.y) * .05;
    // caméra : arrive en reculant doucement, suit un peu la souris, tourne autour de la pierre en descendant
    const arrivee = doux(t / 5.5);
    const d = dist * (.74 + .26 * arrivee) * (1 + defile * .15);
    const ang = -.22 + .22 * arrivee + souris.x * .07 + defile * .75;
    camera.position.set(Math.sin(ang) * d, cible.y + .05 - souris.y * .08 + defile * .9 - (1 - arrivee) * .12, Math.cos(ang) * d);
    camera.lookAt(cible.x, cible.y + defile * .25, cible.z);
    // la lumière
    spot.position.set(-1.3 + souris.x * 2.4, 2.8 - souris.y * .9, 3.4);
    spot.target.position.set(souris.x * .35, dims.H * .45, 0);
    cone.position.copy(spot.position).lerp(spot.target.position, .5);
    cone.lookAt(spot.target.position); cone.rotateX(Math.PI / 2);
    // gravure puis dorure
    const grave = doux((t - .9) / 2.9) * 1.12 - .04, dore = doux((t - 3.9) / 1.9) * 1.16 - .06;
    const U = mat.userData.U; U.uGrave.value = grave; U.uDore.value = dore; U.uTemps.value = t;
    if (t > 3.4) plaque.classList.add('prete');
    // étincelles au front de gravure
    if (grave > 0 && grave < 1.02 && now > prochaine) {
      prochaine = now + 12;
      for (let k = 0; k < 3; k++) {
        const i = (Math.random() * NE) | 0, b = bandes[(Math.random() * bandes.length) | 0];
        if (!b) break;
        ep[i * 3] = dims.xmin + grave * dims.w; ep[i * 3 + 1] = dims.ymin + (b[0] + Math.random() * (b[1] - b[0])) * dims.h; ep[i * 3 + 2] = dims.zf + .004;
        ev[i * 3] = (Math.random() - .3) * .6; ev[i * 3 + 1] = Math.random() * .9; ev[i * 3 + 2] = .3 + Math.random() * .8; evie[i] = .5 + Math.random() * .5;
      }
    }
    for (let i = 0; i < NE; i++) {
      if (evie[i] <= 0) { ep[i * 3 + 1] = -99; continue; }
      evie[i] -= dt; ev[i * 3 + 1] -= 2.2 * dt;
      ep[i * 3] += ev[i * 3] * dt; ep[i * 3 + 1] += ev[i * 3 + 1] * dt; ep[i * 3 + 2] += ev[i * 3 + 2] * dt;
    }
    eg.attributes.position.needsUpdate = true;
    // poussières qui montent lentement
    for (let i = 0; i < N; i++) { pos[i * 3 + 1] += vit[i] * dt; pos[i * 3] += Math.sin(t * .3 + i) * .0006; if (pos[i * 3 + 1] > 3.1) pos[i * 3 + 1] = -.1; }
    pg.attributes.position.needsUpdate = true;
    composer ? composer.render() : renderer.render(scene, camera);
    requestAnimationFrame(image);
  }

  const police = document.fonts ? Promise.race([document.fonts.load('500 100px "Cormorant Garamond"'), document.fonts.load('600 40px Manrope'), new Promise((ok) => setTimeout(ok, 1200))]) : Promise.resolve();
  police.catch(() => {}).then(() => {
    try { construire(); canvas.dataset.pret = '1'; requestAnimationFrame((n) => { image(n); plaque.classList.add('gl-pret'); }); } catch (e) { console.warn(e); repli(); }
  });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); repli(); });
}
