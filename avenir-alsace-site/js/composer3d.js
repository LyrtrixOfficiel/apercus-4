// Esquisser un monument, en 3D : stèle, socle et tombale en granit poli, gravure et dorure en direct.
// On tourne autour du monument à la souris ou au doigt. Chaque changement de forme, de teinte ou de finition rejoue
// la gravure. Page composer.html : tous les réglages ; accueil (#esquisse) : le monument change de modèle tout seul.
// L'esquisse reste indicative : plan et devis se font ensuite avec la marbrerie.
import * as THREE from 'three';
import { OrbitControls } from './vendor/three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from './vendor/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TEINTES, gravure, materiauGrave, materiauPierre, steleGeometrie, studio, graniteCanvas } from './pierre3d.js';

const FORMES = { cintree: 'Cintrée', droite: 'Droite', vague: 'Vague', goutte: 'Goutte', coeur: 'Cœur', livre: 'Livre ouvert', croix: 'Croix' };
const DORURES = { or: 'Feuille d’or', argent: 'Argent', blanc: 'Peinte en blanc', creux: 'Gravure creuse' };
const POLICES = { romain: 'Romaines', anglaise: 'Anglaises', baton: 'Bâton' };
const ORNEMENTS = { aucun: 'Aucun', croix: 'Croix', coeur: 'Cœur', laurier: 'Laurier', medaillon: 'Médaillon' };
const TOMBALE = { rien: 'Rien', vase: 'Un vase', jardiniere: 'Une jardinière', plaque: 'Une plaque' };
const FINITION = {
  or: { c: '#dcb46c', metal: .82, rug: .3 }, argent: { c: '#d2d6dc', metal: .9, rug: .25 },
  blanc: { c: '#efe9df', metal: 0, rug: .55 }, creux: { c: '#000000', metal: 0, rug: .5 },
};
// où commence le texte sur chaque forme (fraction de la hauteur, depuis le haut) et largeur utile
const ZONE = { cintree: [.26, .74], droite: [.16, .78], vague: [.28, .74], goutte: [.36, .72], coeur: [.32, .6], livre: [.24, .76], croix: [.5, .2] };

function atelier(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.environment = studio(renderer, 1.1); scene.environmentIntensity = .85;
  const camera = new THREE.PerspectiveCamera(32, 1, .05, 50);
  const controles = new OrbitControls(camera, canvas);
  controles.target.set(0, .42, .78); controles.enableDamping = true; controles.enablePan = false;
  controles.minDistance = 2.6; controles.maxDistance = 7; controles.minPolarAngle = .45; controles.maxPolarAngle = 1.42;
  if (opts.auto) { controles.enableZoom = false; }
  // tant qu'on n'y touche pas, la caméra se balance doucement devant le monument (jamais derrière la stèle)
  let touche = -1e9, dist0 = 4.6;
  controles.addEventListener('start', () => { touche = performance.now(); });
  controles.addEventListener('end', () => { touche = performance.now(); });
  const placer = (az, el, d) => { camera.position.set(controles.target.x + Math.sin(az) * Math.cos(el) * d, controles.target.y + Math.sin(el) * d, controles.target.z + Math.cos(az) * Math.cos(el) * d); camera.lookAt(controles.target); };
  placer(-.55, .38, dist0);

  const cle = new THREE.DirectionalLight(0xfff0dc, 2.4); cle.position.set(-2.2, 3.6, 2.6); cle.castShadow = true;
  cle.shadow.mapSize.set(2048, 2048); cle.shadow.camera.left = -2; cle.shadow.camera.right = 2; cle.shadow.camera.top = 2.5; cle.shadow.camera.bottom = -1.5; cle.shadow.bias = -.0004; cle.shadow.radius = 5;
  scene.add(cle);
  const contre = new THREE.DirectionalLight(0xbfd0ff, 1.1); contre.position.set(2.5, 2, -3); scene.add(contre);
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: .55 }));
  sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);
  // gravier clair autour, comme au cimetière, en disque fondu
  const gravier = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
    const g = x.createRadialGradient(256, 256, 40, 256, 256, 256); g.addColorStop(0, 'rgba(70,66,60,.9)'); g.addColorStop(1, 'rgba(70,66,60,0)');
    x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9000; i++) { const a = Math.random() * 6.28, r = Math.pow(Math.random(), .7) * 240; x.fillStyle = `rgba(${150 + Math.random() * 70 | 0},${145 + Math.random() * 60 | 0},${135 + Math.random() * 55 | 0},${.5 * (1 - r / 250)})`; x.fillRect(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 2 + Math.random() * 2.5, 2 + Math.random() * 2); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const tapis = new THREE.Mesh(new THREE.CircleGeometry(2.3, 64), new THREE.MeshStandardMaterial({ map: gravier, transparent: true, roughness: 1, depthWrite: false }));
  tapis.rotation.x = -Math.PI / 2; tapis.position.set(0, .001, .7); tapis.receiveShadow = true; scene.add(tapis);

  const monument = new THREE.Group(); scene.add(monument);
  let stele = null, matStele = null, socle = null, tombale = null, deco = new THREE.Group(); monument.add(deco);
  const mats = {};
  const pierre = (teinte, ech) => { const k = teinte + ech; return mats[k] || (mats[k] = materiauPierre(teinte, ech)); };

  let s = Object.assign({ forme: 'cintree', teinte: 'gris', nom: 'Famille Muller', lignes: 'Jean 1938 - 2024\nMarie 1941 - ', police: 'romain', dorure: 'or', ornement: 'croix', tombale: 'vase' }, opts.etat || {});

  function dessinGravure(x, l, h) {
    const [y0f, wf] = ZONE[s.forme] || ZONE.cintree;
    let y = h * y0f;
    const largeurMax = l * wf;
    const fam = s.police === 'anglaise' ? 'Pinyon Script' : s.police === 'baton' ? 'Manrope' : 'Cormorant Garamond';
    const poids = s.police === 'baton' ? 600 : s.police === 'anglaise' ? 400 : 600;
    const ecrire = (txt, taille, majus) => {
      const t0 = majus && s.police !== 'anglaise' ? txt.toUpperCase() : txt;
      let t = taille * (s.police === 'anglaise' ? 1.35 : 1);
      x.font = `${poids} ${t}px "${fam}"`;
      const esp = s.police === 'anglaise' ? 0 : t * (s.police === 'baton' ? .12 : .07);
      const larg = () => { let v = 0; for (const ch of t0) v += x.measureText(ch).width + esp; return v - esp; };
      let w = larg(); if (w > largeurMax) { t *= largeurMax / w; x.font = `${poids} ${t}px "${fam}"`; w = larg(); }
      let cx = l / 2 - w / 2; y += t;
      for (const ch of t0) { x.fillText(ch, cx, y); cx += x.measureText(ch).width + esp; }
      y += t * .35;
    };
    // ornement au-dessus du nom
    const o = s.ornement, u = l * .055;
    if (s.forme !== 'croix' && o !== 'aucun') {
      const cx = l / 2, cy = y - u * .3;
      x.save();
      if (o === 'croix') { x.fillRect(cx - u * .13, cy - u * 1.1, u * .26, u * 2); x.fillRect(cx - u * .62, cy - u * .55, u * 1.24, u * .24); }
      if (o === 'coeur') { x.beginPath(); x.moveTo(cx, cy + u * .8); x.bezierCurveTo(cx - u * 1.3, cy, cx - u * .7, cy - u * 1.1, cx, cy - u * .45); x.bezierCurveTo(cx + u * .7, cy - u * 1.1, cx + u * 1.3, cy, cx, cy + u * .8); x.fill(); }
      if (o === 'laurier') {
        x.lineWidth = u * .09;
        [-1, 1].forEach((d) => {
          x.beginPath(); x.moveTo(cx, cy + u * .7); x.quadraticCurveTo(cx + d * u * 1.4, cy + u * .3, cx + d * u * 1.7, cy - u * .9); x.stroke();
          for (let i = 0; i < 6; i++) { const t = i / 6, px = cx + d * (u * .25 + t * u * 1.45), py = cy + u * .6 - t * u * 1.45; x.save(); x.translate(px, py); x.rotate(d * (-.6 - t * .8)); x.beginPath(); x.ellipse(0, 0, u * .32, u * .12, 0, 0, 6.29); x.fill(); x.restore(); }
        });
      }
      if (o === 'medaillon') { x.lineWidth = u * .16; x.beginPath(); x.ellipse(cx, cy - u * .2, u * .8, u * 1.05, 0, 0, 6.29); x.stroke(); }
      x.restore();
      y += o === 'medaillon' ? u * 1.4 : u * 1.05;
    }
    if (s.forme === 'croix') { y = h * .52; }
    const nom = (s.nom || '').trim();
    if (nom) ecrire(nom, h * (s.forme === 'croix' ? .035 : .085), true);
    (s.lignes || '').split('\n').map((v) => v.trim()).filter(Boolean).slice(0, 5).forEach((v) => ecrire(v, h * (s.forme === 'croix' ? .026 : .05), false));
  }

  let anim = { t0: -1, rejouer: false };
  function construireStele(rejouer) {
    if (stele) { monument.remove(stele); stele.geometry.dispose(); matStele && matStele.dispose(); }
    const { geo, w, h } = steleGeometrie(s.forme, .76, .98, .11, .012);
    const g = gravure(dessinGravure, 1024, Math.round(1024 * h / w), 1.6);
    matStele = materiauGrave(s.teinte, g, 1.1, FINITION[s.dorure].c);
    const U = matStele.userData.U, f = FINITION[s.dorure];
    U.uMetal.value = f.metal; U.uRugOr.value = f.rug;
    if (s.dorure === 'creux') U.uOr.value.set('#000000');
    stele = new THREE.Mesh(geo, matStele); stele.castShadow = true; stele.receiveShadow = true;
    stele.position.set(0, .15, 0);
    monument.add(stele);
    if (rejouer) { anim.t0 = performance.now(); U.uGrave.value = -.05; U.uDore.value = -.1; }
    else { U.uGrave.value = 1.2; U.uDore.value = s.dorure === 'creux' ? -1 : 1.2; }
  }
  function construireReste() {
    [socle, tombale].forEach((m) => m && monument.remove(m));
    socle = new THREE.Mesh(new RoundedBoxGeometry(.98, .15, .36, 4, .012), pierre(s.teinte, .9)); socle.position.set(0, .075, 0);
    tombale = new THREE.Mesh(new RoundedBoxGeometry(.98, .12, 1.78, 4, .014), pierre(s.teinte, 1.4)); tombale.position.set(0, .06, 1.08);
    [socle, tombale].forEach((m) => { m.castShadow = true; m.receiveShadow = true; monument.add(m); });
    monument.remove(deco); deco = new THREE.Group(); monument.add(deco);
    const m = pierre(s.teinte, .5);
    if (s.tombale === 'vase') {
      const pts = [[0, 0], [.07, 0], [.075, .02], [.06, .05], [.055, .16], [.075, .2], [.075, .215], [0, .215]].map(([a, b]) => new THREE.Vector2(a, b));
      const v = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), m); v.position.set(.3, .12, .55); v.castShadow = true; deco.add(v);
      fleurs(deco, .3, .335, .55, 9, .07);
    }
    if (s.tombale === 'jardiniere') {
      const j = new THREE.Mesh(new RoundedBoxGeometry(.6, .1, .2, 3, .01), m); j.position.set(0, .17, .62); j.castShadow = true; deco.add(j);
      fleurs(deco, 0, .23, .62, 16, .26, .07);
    }
    if (s.tombale === 'plaque') {
      const p = new THREE.Mesh(new RoundedBoxGeometry(.3, .2, .025, 3, .006), pierre('noir', .4));
      p.position.set(-.22, .2, .7); p.rotation.x = -.75; p.castShadow = true; deco.add(p);
      const or = new THREE.Mesh(new THREE.PlaneGeometry(.2, .012), new THREE.MeshStandardMaterial({ color: 0xdcb46c, metalness: .85, roughness: .3 }));
      or.position.set(0, .02, .0135); p.add(or);
      const or2 = or.clone(); or2.position.y = -.02; or2.scale.x = .7; p.add(or2);
    }
  }
  function fleurs(g, x, y, z, n, larg, prof = .05) {
    const couleurs = [0xb8463e, 0xe3a6a0, 0xf1ece2, 0xd98c3a, 0x9c2f45];
    const feuille = new THREE.MeshStandardMaterial({ color: 0x3e5a32, roughness: .7 });
    for (let i = 0; i < n; i++) {
      const f = new THREE.Mesh(new THREE.IcosahedronGeometry(.022 + Math.random() * .012, 1), new THREE.MeshStandardMaterial({ color: couleurs[i % couleurs.length], roughness: .6 }));
      f.position.set(x + (Math.random() - .5) * larg, y + Math.random() * .05, z + (Math.random() - .5) * prof); f.castShadow = true; g.add(f);
      const fe = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 6), feuille); fe.scale.set(1.6, .5, 1); fe.position.copy(f.position).add(new THREE.Vector3((Math.random() - .5) * .05, -.02, (Math.random() - .5) * .04)); g.add(fe);
    }
  }

  function tout(rejouer = true) { construireReste(); construireStele(rejouer); }
  function regler(nouveau, rejouer = true) {
    const avant = { ...s }; Object.assign(s, nouveau);
    if (avant.teinte !== s.teinte || avant.tombale !== s.tombale) construireReste();
    construireStele(rejouer);
  }

  function taille() {
    const r = canvas.getBoundingClientRect();
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height; camera.fov = 32; camera.updateProjectionMatrix();
    // tout le monument (sphère d'environ 1,3 m) tient dans le cadre, en largeur comme en hauteur
    const vf = camera.fov * Math.PI / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
    dist0 = 1.25 / Math.sin(Math.min(vf, hf) / 2);
  }
  new ResizeObserver(taille).observe(canvas);

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) requestAnimationFrame(image); }).observe(canvas);
  const doux = (t) => t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3);
  function image(now) {
    if (!visible) return;
    if (anim.t0 > 0 && matStele) {
      const t = (now - anim.t0) / 1000, U = matStele.userData.U;
      U.uGrave.value = doux(t / 1.3) * 1.15 - .05;
      U.uDore.value = s.dorure === 'creux' ? -1 : doux((t - 1.2) / .9) * 1.2 - .1;
      U.uTemps.value = t;
      if (t > 2.4) anim.t0 = -1;
    }
    const libre = now - touche > 4000;
    if (libre) {
      const tt = now / 1000;
      const az = -.15 + Math.sin(tt * .22) * .55, el = .36 + Math.sin(tt * .17) * .06;
      const cur = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controles.target));
      const k = Math.min(1, (now - touche - 4000) / 3000) * .03;
      const d = cur.radius + (dist0 - cur.radius) * k;
      const azC = cur.theta + (az - cur.theta) * k, elC = (Math.PI / 2 - cur.phi) + (el - (Math.PI / 2 - cur.phi)) * k;
      placer(azC, elC, d);
    } else controles.update();
    renderer.render(scene, camera);
    requestAnimationFrame(image);
  }
  tout(true); taille(); placer(-.55, .38, dist0); requestAnimationFrame(image);
  return { regler, etat: () => ({ ...s }), rejouer: () => construireStele(true) };
}

function resume(s) {
  return [
    `Forme de stèle : ${FORMES[s.forme]}`,
    `Teinte : ${TEINTES[s.teinte].nom}`,
    `Gravure : ${s.nom ? '« ' + s.nom + ' »' : 'à définir'}${s.lignes && s.lignes.trim() ? ' + ' + s.lignes.split('\n').filter((v) => v.trim()).length + ' ligne(s)' : ''}, lettres ${POLICES[s.police].toLowerCase()}, ${DORURES[s.dorure].toLowerCase()}`,
    `Ornement : ${ORNEMENTS[s.ornement]}`,
    `Sur la tombale : ${TOMBALE[s.tombale]}`,
  ].join('\n');
}

const polices = document.fonts ? Promise.race([Promise.all([document.fonts.load('600 60px "Cormorant Garamond"'), document.fonts.load('400 60px "Pinyon Script"'), document.fonts.load('600 60px Manrope')]), new Promise((ok) => setTimeout(ok, 1500))]) : Promise.resolve();

// ---------- Page « Esquisser un monument » ----------
const page = document.querySelector('.composeur');
if (page) polices.catch(() => {}).then(() => {
  const canvas = page.querySelector('.atelier-vue canvas');
  let A;
  try { A = atelier(canvas); } catch (e) { console.warn(e); page.classList.add('sans-3d'); return; }
  const majRecap = () => { page.querySelector('.recap').textContent = resume(A.etat()); };
  const groupe = (cle, liste, rendu) => {
    const box = page.querySelector(`[data-choix="${cle}"]`);
    for (const [k, v] of Object.entries(liste)) {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.v = k; b.setAttribute('aria-pressed', A.etat()[cle] === k);
      b.innerHTML = (rendu ? rendu(k, v) : '') + `<span>${v.nom || v}</span>`;
      b.addEventListener('click', () => { A.regler({ [cle]: k }); box.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); majRecap(); });
      box.appendChild(b);
    }
  };
  groupe('forme', FORMES);
  groupe('teinte', TEINTES, (k) => { const c = graniteCanvas(k, 96); return `<i class="pastille" style="background-image:url(${c.toDataURL('image/jpeg', .8)})"></i>`; });
  groupe('police', POLICES); groupe('dorure', DORURES); groupe('ornement', ORNEMENTS); groupe('tombale', TOMBALE);
  const nom = page.querySelector('[name="nom"]'), lignes = page.querySelector('[name="lignes"]');
  nom.value = A.etat().nom; lignes.value = A.etat().lignes;
  let att;
  const saisie = () => { clearTimeout(att); att = setTimeout(() => { A.regler({ nom: nom.value.slice(0, 40), lignes: lignes.value }, false); majRecap(); }, 220); };
  nom.addEventListener('input', saisie); lignes.addEventListener('input', saisie);
  page.querySelector('.rejouer')?.addEventListener('click', () => A.rejouer());
  page.querySelector('.envoyer-esquisse').addEventListener('click', (e) => {
    e.preventDefault();
    location.href = 'contact.html?esquisse=' + encodeURIComponent(resume(A.etat())) + '#ecrire';
  });
  majRecap();
});

// ---------- Accueil : le monument change de modèle tout seul ----------
const mini = document.querySelector('.mini-composeur');
if (mini) polices.catch(() => {}).then(() => {
  const suite = [
    { forme: 'cintree', teinte: 'gris', nom: 'Famille Muller', lignes: '', police: 'romain', dorure: 'or', ornement: 'croix', tombale: 'vase' },
    { forme: 'vague', teinte: 'noir', nom: 'Klein', lignes: '', police: 'anglaise', dorure: 'or', ornement: 'laurier', tombale: 'jardiniere' },
    { forme: 'goutte', teinte: 'bleu', nom: 'Famille Weber', lignes: '', police: 'baton', dorure: 'argent', ornement: 'aucun', tombale: 'plaque' },
    { forme: 'coeur', teinte: 'rose', nom: 'Schmitt', lignes: '', police: 'anglaise', dorure: 'or', ornement: 'aucun', tombale: 'vase' },
    { forme: 'livre', teinte: 'brun', nom: 'Famille Meyer', lignes: '', police: 'romain', dorure: 'blanc', ornement: 'medaillon', tombale: 'rien' },
  ];
  let A;
  try { A = atelier(mini.querySelector('canvas'), { auto: true, etat: suite[0] }); } catch (e) { console.warn(e); mini.classList.add('sans-3d'); return; }
  let i = 0, minuteur;
  const points = mini.querySelector('.formes');
  const aller = (k, main) => {
    i = (k + suite.length) % suite.length; A.regler(suite[i]);
    points.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    clearInterval(minuteur); minuteur = setInterval(() => aller(i + 1), main ? 8000 : 5200);
  };
  suite.forEach((e, k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = FORMES[e.forme]; b.onclick = () => aller(k, true); points.appendChild(b); });
  points.querySelector('button').setAttribute('aria-pressed', 'true');
  minuteur = setInterval(() => aller(i + 1), 5200);
});
