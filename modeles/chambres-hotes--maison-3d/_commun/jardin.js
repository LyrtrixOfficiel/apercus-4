// La maison du soir : le jardin, construit en code (aucun modèle, aucune texture téléchargée ni générée).
// L'herbe : des brins instanciés, pliés par le vent dans le nuanceur (des rafales qui traversent le pré, un frémissement),
// éclairés par la scène (soleil, ombres de la maison, brume) et traversés par la lumière quand on regarde vers le soleil.
// Près de la maison, un gazon tondu ; au-delà du muret, un pré fleuri. Les massifs suivent la région (data-jardin) et la
// saison (data-saison) : roses trémières contre les murs, hortensias, lavande le long de l'allée, géraniums aux fenêtres,
// rosier grimpant à la porte, buis taillés, fleurs des champs dans le pré. Les fleurs et les feuilles sont dessinées dans
// le nuanceur (pétales, fleurons, nervures), sur des cartes instanciées : quelques milliers d'objets, un seul appel chacun.

/* Les couleurs (sRGB) des fleurs, selon l'espèce */
const COUL = {
  coquelicot: ['#d8241a', '#c81d14', '#e0331c'],
  bleuet: ['#2f5fd8', '#3a52c8', '#4a6ee0'],
  chicoree: ['#7f9be8', '#8aa2ea', '#9bb0ee'],
  marguerite: ['#f4f2ea', '#f7f4ec'],
  boutondor: ['#f2c61a', '#f5cf2a'],
  carotte: ['#efeee6', '#f2efe4'],
  lavande: { printemps: ['#8e9c88', '#98a493'], ete: ['#7d6bc4', '#6e5fba', '#8d7ad0', '#6a63b8'], 'fin-ete': ['#9a92b8', '#a69ec0', '#8f86ad'] },
  hortensia: { bleu: ['#6f8fd6', '#5577cc', '#8aa4e0', '#7d86d8'], rose: ['#e58fb8', '#f1a7c6', '#d97aa8', '#eab0c8'], blanc: ['#f2f0ea', '#eef0e4', '#f4efe8'], mauve: ['#a98bd0', '#b79ad8', '#9c86c8'] },
  tremiere: [['#e07fa8', '#f0a6c2', '#b8326a'], ['#f3efe6', '#f2e39a', '#e07fa8'], ['#5e1430', '#b8326a', '#f0a6c2'], ['#f29a8a', '#f3efe6', '#e8b04a']],
  rose: [['#d2334a', '#b8283c'], ['#f2a3b4', '#ee93a8'], ['#f6efe2', '#f3e8d8'], ['#f4b183', '#f0a070']],
  geranium: [['#e0262f', '#d01c26'], ['#ef4f86', '#e83c78'], ['#f07a5a', '#e86a4c']],
  lupin: ['#6d4fc2', '#e48fbf', '#f2efe9', '#f0d46a', '#9a5fc8'],
};

/* L'herbe selon la saison : milieu du brin, pointe, pointe sèche ; part de sécheresse du pré */
const SAISONS = {
  printemps: { milieu: '#3f7a1c', pointe: '#93bb45', sec: '#c2b664', pre: 0.12, sol: '#3b5a1c', solPre: '#4f6324' },
  ete: { milieu: '#3c6c1a', pointe: '#9cae4a', sec: '#cdb469', pre: 0.32, sol: '#3a5520', solPre: '#5d6328' },
  'fin-ete': { milieu: '#4b6524', pointe: '#b0a454', sec: '#d6bb7c', pre: 0.62, sol: '#43552a', solPre: '#6f6a34' },
};

/* Les massifs selon la région */
const PROFILS = {
  ouest: { pieds: ['hortensia', 'tremiere'], bord: null, allee: 'buis', rond: 'hortensia', rondG: 'tremiere', rosier: true, jardinieres: false, pots: 'hortensia' },
  sud: { pieds: ['tremiere', 'tremiere'], bord: 'lavande', allee: 'lavande', rond: 'lavande', rondG: 'lavande', rosier: false, jardinieres: false, pots: 'lavande' },
  est: { pieds: ['hortensia', 'tremiere'], bord: null, allee: 'buis', rond: 'hortensia', rondG: 'rosier', rosier: false, jardinieres: true, pots: 'buis' },
  montagne: { pieds: ['lupin', 'hortensia'], bord: null, allee: null, rond: 'lupin', rondG: 'lupin', rosier: false, jardinieres: true, pots: 'buis' },
  centre: { pieds: ['tremiere', 'hortensia'], bord: 'lavande', allee: 'lavande', rond: 'hortensia', rondG: 'rosier', rosier: true, jardinieres: false, pots: 'buis' },
};

export function creerJardin(o) {
  const { THREE, scene, U, uLum, GLSL_BRUIT, hauteur, distChemin, MOBILE, alea, fbm2, emprises, fenetres, porte, facade, poses, murets, table, troncs } = o;
  const SAISON = SAISONS[o.saison] ? o.saison : 'ete';
  const SA = SAISONS[SAISON];
  const PR = PROFILS[o.profil] || PROFILS.centre;
  const h = alea(5000 + (o.graine || 7));
  const choisir = (l) => l[Math.floor(h() * l.length) % l.length];
  const N = (d, m) => (MOBILE ? m : d);
  const lin = (hex) => new THREE.Color(hex);
  // des variantes tirées de l'empreinte : couleur des hortensias, des roses trémières, des rosiers, des géraniums
  const hortTon = o.profil === 'ouest' ? choisir(['bleu', 'bleu', 'rose', 'mauve']) : o.profil === 'sud' ? 'rose' : choisir(['rose', 'blanc', 'bleu', 'mauve', 'rose']);
  const tremTon = choisir(COUL.tremiere), roseTon = choisir(COUL.rose), geraTon = choisir(COUL.geranium);
  const allee = PR.allee === 'lavande' && h() < 0.3 ? 'buis' : PR.allee;

  /* ---------------------------------------------------------------- uniformes du jardin */
  const uJ = {
    uLumDir: uLum.uLumDir, uLumC: uLum.uLumC,
    uHerbeM: { value: lin(SA.milieu) }, uHerbeP: { value: lin(SA.pointe) }, uHerbeS: { value: lin(SA.sec) },
    uLumPos: uLum.uLumPos, uLumI: uLum.uLumI, uNuitS: uLum.uNuitS,
  };
  const NL = uLum.uLumPos.value.length;
  const VENT = /* glsl */`
    uniform float uTemps; uniform float uVent;
    vec2 vent(vec2 xz, float souplesse) {
      vec2 dir = vec2(0.94, 0.34);
      float rafale = bruit(xz * 0.055 + vec2(-uTemps * 0.42, uTemps * 0.15));
      rafale = smoothstep(0.22, 0.9, rafale);
      float fr = sin(uTemps * (2.1 + souplesse) + xz.x * 0.9 + xz.y * 0.5) * 0.6 + sin(uTemps * 3.9 + xz.x * 1.7 - xz.y * 0.8) * 0.4;
      return uVent * (dir * (0.22 + 1.05 * rafale) + vec2(-dir.y, dir.x) * fr * 0.22 * souplesse);
    }`;
  // l'éclairage du soir : les fenêtres allumées et la guirlande posent une flaque chaude sur ce qui est tout près
  const LUMIERE_F = /* glsl */`
    uniform vec3 uLumDir; uniform vec3 uLumC; uniform vec3 uLumPos[${NL}]; uniform float uLumI[${NL}]; uniform float uNuitS;
    vec3 flaques(vec3 p) { vec3 add = vec3(0.0);
      for (int i = 0; i < ${NL}; i++) { vec2 d = p.xz - uLumPos[i].xz; float r = uLumPos[i].y; add += uLumI[i] * exp(-dot(d, d) / (r * r)); }
      return vec3(1.0, 0.58, 0.24) * add * 2.2 * uNuitS * (1.0 - smoothstep(0.5, 3.5, p.y)); }
    vec3 traverse(vec3 alb, float k) { vec3 vd = normalize(vWPos - cameraPosition); return alb * uLumC * pow(max(dot(vd, uLumDir), 0.0), 4.0) * k; }`;

  // une matière de three (ombres, brume, lumières gratuites) dont la géométrie est calculée dans le nuanceur
  function instancie(o2) {
    const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
    if (o2.a2c) mat.alphaToCoverage = true;
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { uTemps: U.uTemps, uVent: U.uVent }, uJ);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\n' + GLSL_BRUIT + VENT + 'varying vec3 vWPos;\n' + o2.vtete)
        .replace('#include <beginnormal_vertex>', o2.vcalc + '\nvec3 objectNormal = nInst;')
        .replace('#include <begin_vertex>', 'vec3 transformed = pInst;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uTemps;\nvarying vec3 vWPos;\n' + GLSL_BRUIT + LUMIERE_F + o2.ftete)
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);')
        .replace('#include <map_fragment>', '#include <map_fragment>\n' + o2.couleur)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (o2.emis || ''));
    };
    mat.customProgramCacheKey = () => 'jardin-' + o2.cle;
    return mat;
  }
  function maillage(geo, mat) {
    const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = false; scene.add(m); return m;
  }

  /* ---------------------------------------------------------------- les lieux du jardin */
  const zF = facade.zF, X0 = facade.X0, X1 = facade.X1, PX = porte.x;
  const J = { x0: Math.min(-17, X0 - 7), x1: Math.max(16.5, facade.XD + 3.5), z0: -15, z1: 11.05 };
  const auJardin = (x, z) => x > J.x0 && x < J.x1 && z > J.z0 && z < J.z1;
  function dansEmprise(x, z, m) { for (const [a, b, c, d] of emprises) if (x > a - m && x < b + m && z > c - m && z < d + m) return true; return false; }
  const parterres = []; const ronds = [];
  const dansParterre = (x, z, m = 0) => parterres.some((p) => Math.abs(x - p[0]) < p[2] + m && Math.abs(z - p[1]) < p[3] + m) || ronds.some((r) => Math.hypot(x - r[0], z - r[1]) < r[2] + m);
  const parvis = [PX, zF + 0.75, 1.55, 0.8];
  const surParvis = (x, z, m = 0) => Math.abs(x - parvis[0]) < parvis[2] + m && Math.abs(z - parvis[1]) < parvis[3] + m;
  const surMuret = (x, z, m = 0) => murets.some(([a, b, mz]) => x > a - m && x < b + m && Math.abs(z - mz) < 0.3 + m);
  const sousTable = (x, z) => Math.hypot(x - table.x, z - table.z) < table.r;
  const dansTronc = (x, z) => troncs.some(([tx, tz, r]) => Math.hypot(x - tx, z - tz) < r);
  // les caméras au ras du sol : rien n'y pousse, et l'herbe devant elles reste basse (le regard passe)
  const CAMS = poses.map((p) => ({ x: p.p.x, z: p.p.z, dx: p.v.x - p.p.x, dz: p.v.z - p.p.z, bas: p.p.y < 4, prio: !!p.prio }));
  function degage(x, z) {
    let f = 1;
    for (const c of CAMS) {
      if (!c.bas) continue;
      const rx = x - c.x, rz = z - c.z, d = Math.hypot(rx, rz);
      if (d < 1.5) return 0;
      const L = Math.hypot(c.dx, c.dz) || 1, av = (rx * c.dx + rz * c.dz) / L, lat = Math.abs(rx * c.dz - rz * c.dx) / L;
      if (av > 0 && av < 9 && lat < 1.2 + av * 0.7) f = Math.min(f, 0.35 + 0.65 * Math.min(1, av / 9));
    }
    return f;
  }

  // Les parterres : au pied de la façade, de part et d'autre de la porte
  const bas = fenetres.filter((f) => f.face === 'av' && f.bas).map((f) => f.c.x).sort((a, b) => a - b);
  for (const [a, b] of [[X0 + 0.25, PX - 1.3], [PX + 1.3, X1 - 0.25]]) if (b - a > 1.1) parterres.push([(a + b) / 2, zF + 0.5, (b - a) / 2, 0.5]);
  // les massifs ronds de la pelouse, de chaque côté de l'allée
  const rondD = [Math.min(PX + 4.6, 8.0), 7.9, 1.45], rondG = [Math.max(PX - 4.4, -6.8), 8.7, 1.05];
  ronds.push(rondD);
  if (Math.hypot(rondG[0] - table.x, rondG[1] - table.z) > 3.6) ronds.push(rondG);

  /* ---------------------------------------------------------------- tampons d'instances */
  function tampon(cap, tailles) {
    return { n: 0, cap, s: tailles, a: tailles.map((t) => new Float32Array(cap * t)),
      mettre(...v) { if (this.n >= this.cap) return false; let k = 0; for (let j = 0; j < this.s.length; j++) { const t = this.s[j], A = this.a[j], o3 = this.n * t; for (let i = 0; i < t; i++) A[o3 + i] = v[k++]; } this.n++; return true; } };
  }
  const nGazon = N(56000, 15000), nPre = N(118000, 44000);
  const B = tampon(nGazon + nPre + N(9000, 4000), [4, 4, 4]);   // brins : racine (x, y, z, hasard), forme (haut, larg, angle, courbe), teinte (sec, sorte, 0, 0)
  const F = tampon(N(26000, 9000), [4, 4, 4, 3]);                // fleurs : racine, fleur (tige, sorte, taille, angle), tige (courbe, f, largeur, épi), couleur
  const L = tampon(N(16000, 6500), [4, 4, 4]);                   // feuilles : base, orientation (cap, élévation, roulis, longueur), feuille (sorte, largeur, teinte, souplesse)
  const sombres = [];                                             // le cœur sombre des arbustes (on ne voit pas à travers)
  const cTmp = new THREE.Color();
  function fleur(x, y, z, tige, sorte, taille, angle, courbe, f, largeurTige, epi, couleur) {
    cTmp.set(couleur);
    return F.mettre(x, y, z, h(), tige, sorte, taille, angle, courbe, f, largeurTige, epi, cTmp.r, cTmp.g, cTmp.b);
  }
  function feuille(x, y, z, cap, elev, roulis, lg, sorte, larg, teinte, souple) { return L.mettre(x, y, z, h(), cap, elev, roulis, lg, sorte, larg, teinte, souple); }
  const brin = (x, z, haut, larg, angle, courbe, sec, sorte) => B.mettre(x, hauteur(x, z) - 0.02, z, h(), haut, larg, angle, courbe, sec, sorte, 0, 0);

  /* ---------------------------------------------------------------- les plantes */
  function hortensia(cx, cz, r, ton, yb = null) {
    const y0 = yb == null ? hauteur(cx, cz) : yb, hh = r * 1.25;
    sombres.push([cx, y0 + hh * 0.38, cz, r * 0.86, hh * 0.62, r * 0.86]);
    const nl = N(170, 70);
    for (let i = 0; i < nl; i++) {
      const th = h() * 6.283, ph = Math.pow(h(), 0.8) * 1.45;
      const sx = Math.sin(ph) * Math.cos(th), sy = Math.cos(ph), sz = Math.sin(ph) * Math.sin(th);
      feuille(cx + sx * r * 0.9, y0 + 0.05 + (sy * 0.85 + 0.12) * hh * 0.85, cz + sz * r * 0.9, th + (h() - 0.5) * 0.8, 0.5 - ph * 0.45 + (h() - 0.5) * 0.4, (h() - 0.5) * 1.4, 0.14 + h() * 0.06, 0, 0.62, h(), 0.5);
    }
    const nt = N(26, 15);
    const cols = COUL.hortensia[ton] || COUL.hortensia.rose;
    for (let i = 0; i < nt; i++) {
      const th = h() * 6.283, ph = Math.pow(h(), 1.3) * 1.15;
      const sx = Math.sin(ph) * Math.cos(th), sy = Math.cos(ph), sz = Math.sin(ph) * Math.sin(th);
      let c = choisir(cols);
      if (SAISON === 'printemps') c = '#' + cTmp.set(c).lerp(new THREE.Color('#b8d08e'), 0.55).getHexString();
      if (SAISON === 'fin-ete') c = '#' + cTmp.set(c).lerp(new THREE.Color('#9a8f86'), 0.35).getHexString();
      fleur(cx + sx * r * 1.0, y0 + 0.05 + (sy * 0.85 + 0.12) * hh * 0.92, cz + sz * r * 1.0, 0, 6, 0.12 + h() * 0.05, 0, 0, 1, 0, 1, c);
    }
  }
  function tremieres(cx, cz, n) {
    for (let k = 0; k < n; k++) {
      const x = cx + (h() - 0.5) * 0.7, z = cz + (h() - 0.3) * 0.25, y0 = hauteur(x, z) - 0.02;
      const H = (o.hautes ? 1.9 : 1.55) + h() * 0.55, lean = 0.04 + h() * 0.1, ang = Math.PI / 2 + (h() - 0.5) * 1.4;
      const col = choisir(tremTon);
      fleur(x, y0, z, H, 5, 0.032, ang, lean, 1, 0.014, 1, SAISON === 'printemps' ? '#7f9a52' : col);   // la hampe et son bouton
      const nf = SAISON === 'printemps' ? 3 : SAISON === 'fin-ete' ? 6 : 11 + Math.floor(h() * 4);
      const f0 = SAISON === 'fin-ete' ? 0.66 : 0.4;
      for (let i = 0; i < nf; i++) {
        const f = f0 + (0.97 - f0) * (i / Math.max(1, nf - 1)) + (h() - 0.5) * 0.02;
        const bouton = f > 0.86;
        fleur(x, y0, z, H, 5, bouton ? 0.03 + h() * 0.01 : 0.078 - (f - 0.4) * 0.05 + h() * 0.012, ang, lean, f, 0, 1, bouton ? '#' + cTmp.set(col).lerp(new THREE.Color('#5d7f36'), 0.55).getHexString() : col);
      }
      const nl = N(9, 5);
      for (let i = 0; i < nl; i++) {
        const t = Math.pow(i / nl, 1.4) * 0.5;
        feuille(x + (h() - 0.5) * 0.08, y0 + 0.05 + t * H, z, h() * 6.283, 0.15 + h() * 0.35, (h() - 0.5) * 0.8, 0.22 - t * 0.18 + h() * 0.04, 1, 1, h(), 0.6);
      }
    }
  }
  function lavande(cx, cz, r, yb = null) {
    const y0 = yb == null ? hauteur(cx, cz) : yb;
    for (let i = 0; i < N(34, 16); i++) { const a = h() * 6.283, d = h() * r * 0.5, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; B.mettre(x, y0 - 0.02, z, h(), 0.22 + h() * 0.12, 0.012, a, 0.45 + h() * 0.3, 0, 1, 0, 0); }
    const cols = COUL.lavande[SAISON];
    for (let i = 0; i < N(44, 18); i++) {
      const a = h() * 6.283, d = h() * r * 0.22;
      fleur(cx + Math.cos(a) * d, y0 - 0.02, cz + Math.sin(a) * d, 0.42 + h() * 0.2, 4, 0.016 + h() * 0.004, a, 0.12 + h() * 0.42, 1, 0.0045, 3.4, choisir(cols));
    }
  }
  function lupins(cx, cz, n) {
    for (let k = 0; k < n; k++) {
      const x = cx + (h() - 0.5) * 0.9, z = cz + (h() - 0.5) * 0.9, y0 = hauteur(x, z) - 0.02;
      fleur(x, y0, z, 0.7 + h() * 0.35, 4, 0.04 + h() * 0.01, h() * 6.28, 0.05 + h() * 0.08, 1, 0.009, 3.2, SAISON === 'fin-ete' ? '#8f8a70' : choisir(COUL.lupin));
      for (let i = 0; i < N(8, 4); i++) feuille(x, y0 + 0.08 + h() * 0.25, z, h() * 6.283, 0.1 + h() * 0.3, (h() - 0.5), 0.12 + h() * 0.05, 0, 0.3, h(), 0.5);
    }
  }
  function buis(cx, cz, r, y0 = null) {
    const y = (y0 == null ? hauteur(cx, cz) : y0) + r * 0.92;
    sombres.push([cx, y, cz, r * 0.93, r * 0.88, r * 0.93]);
    for (let i = 0; i < N(240, 95); i++) {
      const th = h() * 6.283, ph = Math.acos(1 - h() * 1.85);
      const sx = Math.sin(ph) * Math.cos(th), sy = Math.cos(ph), sz = Math.sin(ph) * Math.sin(th);
      feuille(cx + sx * r * 0.97, y + sy * r * 0.92, cz + sz * r * 0.97, th + (h() - 0.5), Math.asin(sy) * 0.6 + (h() - 0.5) * 0.5, (h() - 0.5) * 2, 0.08 + h() * 0.04, 3, 0.7, h(), 0.15);
    }
  }
  function rosier(cx, cz, r) {
    const y0 = hauteur(cx, cz), hh = r * 1.1;
    sombres.push([cx, y0 + hh * 0.42, cz, r * 0.82, hh * 0.55, r * 0.82]);
    for (let i = 0; i < N(150, 60); i++) {
      const th = h() * 6.283, ph = Math.pow(h(), 0.8) * 1.4;
      feuille(cx + Math.sin(ph) * Math.cos(th) * r * 0.9, y0 + (Math.cos(ph) * 0.85 + 0.1) * hh, cz + Math.sin(ph) * Math.sin(th) * r * 0.9, th, 0.3 - ph * 0.4, (h() - 0.5) * 1.4, 0.07 + h() * 0.03, 0, 0.55, h(), 0.5);
    }
    for (let i = 0; i < N(22, 12); i++) {
      const th = h() * 6.283, ph = Math.pow(h(), 1.2) * 1.2;
      fleur(cx + Math.sin(ph) * Math.cos(th) * r, y0 + (Math.cos(ph) * 0.85 + 0.12) * hh, cz + Math.sin(ph) * Math.sin(th) * r, 0, 7, 0.042 + h() * 0.016, 0, 0, 1, 0, 1, choisir(roseTon));
    }
  }

  // au pied de la façade : entre les fenêtres, une plante sur deux ; en bordure, la lavande
  {
    const reperes = [];
    for (const [cx, , hx] of parterres) {
      const a = cx - hx, b = cx + hx;
      const libres = [a + 0.45, b - 0.45];
      for (let i = 0; i < bas.length - 1; i++) { const m = (bas[i] + bas[i + 1]) / 2; if (m > a + 0.4 && m < b - 0.4) libres.push(m); }
      libres.sort((u, v) => u - v).forEach((x) => { if (!reperes.some((y) => Math.abs(y - x) < 0.9) && Math.abs(x - PX) > 1.2) reperes.push(x); });
    }
    reperes.forEach((x, i) => {
      const sorte = PR.pieds[i % PR.pieds.length];
      if (sorte === 'tremiere') tremieres(x, zF + 0.32, 3);
      else if (sorte === 'hortensia') hortensia(x, zF + 0.56, 0.5 + h() * 0.1, hortTon);
      else if (sorte === 'lupin') lupins(x, zF + 0.5, 3);
    });
    if (PR.bord === 'lavande') for (const [cx, , hx] of parterres) for (let x = cx - hx + 0.35; x < cx + hx - 0.2; x += 0.62) lavande(x + (h() - 0.5) * 0.1, zF + 0.86, 0.26);
  }
  // les massifs ronds
  if (ronds[0]) {
    const [cx, cz, r] = ronds[0], sorte = PR.rond;
    if (sorte === 'lavande') { for (let i = 0; i < 9; i++) { const a = i * 2.4, d = Math.sqrt(i / 9) * r * 0.8; lavande(cx + Math.cos(a) * d, cz + Math.sin(a) * d, 0.3); } }
    else if (sorte === 'lupin') lupins(cx, cz, 8);
    else { hortensia(cx - 0.45, cz - 0.2, 0.62, hortTon); hortensia(cx + 0.55, cz + 0.15, 0.55, hortTon); if (r > 1.2) tremieres(cx + 0.1, cz - 0.75, 2); }
  }
  if (ronds[1]) {
    const [cx, cz, r] = ronds[1], sorte = PR.rondG;
    if (sorte === 'lavande') { for (let i = 0; i < 6; i++) { const a = i * 2.4, d = Math.sqrt(i / 6) * r * 0.75; lavande(cx + Math.cos(a) * d, cz + Math.sin(a) * d, 0.3); } }
    else if (sorte === 'rosier') { rosier(cx - 0.3, cz, 0.55); rosier(cx + 0.4, cz + 0.2, 0.45); }
    else if (sorte === 'lupin') lupins(cx, cz, 5);
    else tremieres(cx, cz, 4);
  }
  // l'allée, de la porte au muret : bordée de lavande ou de buis taillés
  {
    const pts = o.chemin;
    let posee = 0;
    for (let i = 0; i < pts.length - 1 && posee < 60; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az, lg = Math.hypot(dx, dz);
      const nx = -dz / lg, nz = dx / lg;
      const pas = allee === 'buis' ? 1.7 : 0.62;
      for (let t = 0; t < lg; t += pas) {
        const x = ax + dx * t / lg, z = az + dz * t / lg;
        if (z > J.z1 - 0.5) break;
        if (z < zF + 1.7) continue;
        for (const s of [-1, 1]) {
          const px = x + nx * s * 1.62, pz = z + nz * s * 1.62;
          if (dansParterre(px, pz, 0.4) || surParvis(px, pz, 0.3)) continue;
          if (allee === 'buis') buis(px, pz, 0.3); else if (allee === 'lavande') lavande(px, pz, 0.27);
          posee++;
        }
      }
    }
  }
  // deux pots de part et d'autre de la porte
  const pots = [];
  for (const s of [-1, 1]) {
    const x = PX + s * 0.98, z = zF + 0.42;
    pots.push([x, z]);
    const y = hauteur(x, z) + 0.42;
    if (PR.pots === 'buis') buis(x, z, 0.24, y);
    else if (PR.pots === 'lavande') lavande(x, z, 0.24, y);
    else hortensia(x, z, 0.3, hortTon, y);
  }
  // le rosier grimpant autour de la porte
  if (PR.rosier) {
    const nl = N(380, 150);
    for (let i = 0; i < nl; i++) {
      const s = h() < 0.5 ? -1 : 1;
      let x, y;
      if (h() < 0.62) { x = PX + s * (0.72 + h() * 0.42); y = 0.2 + Math.pow(h(), 0.85) * 2.4; }
      else { x = PX + (h() - 0.5) * 2.3; y = 2.45 + h() * 0.55; }
      feuille(x, y, zF + 0.1 + h() * 0.14, Math.PI / 2 + (h() - 0.5) * 1.6, (h() - 0.5) * 1.2, (h() - 0.5) * 2, 0.075 + h() * 0.03, 0, 0.55, h(), 0.3);
    }
    for (let i = 0; i < N(26, 14); i++) {
      const s = h() < 0.5 ? -1 : 1, cote = h() < 0.6;
      const x = cote ? PX + s * (0.75 + h() * 0.35) : PX + (h() - 0.5) * 2.0, y = cote ? 0.9 + h() * 2.0 : 2.5 + h() * 0.45;
      fleur(x, y, zF + 0.24, 0, 7, 0.04 + h() * 0.015, 0, 0, 1, 0, 1, choisir(roseTon));
    }
  }
  // les jardinières de géraniums aux fenêtres (Est, montagne)
  const caisses = [];
  if (PR.jardinieres) {
    for (const f of fenetres) {
      if (f.face !== 'av' || f.petite || f.lucarne) continue;
      const w = f.w + 0.3, base = f.c.clone().addScaledVector(f.n, 0.2); base.y = f.c.y - f.h / 2 + 0.06;
      caisses.push({ c: base, w, n: f.n, t: f.t });
      const nl = Math.round(w * N(26, 12));
      for (let i = 0; i < nl; i++) {
        const u = (h() - 0.5) * w * 0.95;
        const p = base.clone().addScaledVector(f.t, u).addScaledVector(f.n, (h() - 0.3) * 0.18);
        feuille(p.x, p.y + 0.1 + h() * 0.08, p.z, Math.atan2(f.n.z, f.n.x) + (h() - 0.5) * 2.2, 0.2 + h() * 0.6, (h() - 0.5), 0.08 + h() * 0.03, 2, 1, h(), 0.4);
      }
      const nt = Math.round(w * N(6, 4));
      for (let i = 0; i < nt; i++) {
        const u = ((i + 0.5) / nt - 0.5) * w * 0.9;
        const p = base.clone().addScaledVector(f.t, u + (h() - 0.5) * 0.08).addScaledVector(f.n, 0.04 + h() * 0.08);
        fleur(p.x, p.y + 0.2 + h() * 0.08, p.z, 0, 8, 0.065 + h() * 0.02, 0, 0, 1, 0, 1, choisir(geraTon));
      }
    }
  }

  /* ---------------------------------------------------------------- l'herbe : gazon, puis pré */
  const libre = (x, z, m) => !dansEmprise(x, z, m) && !surParvis(x, z) && !surMuret(x, z, 0.05) && !sousTable(x, z) && !dansTronc(x, z) && !pots.some(([px, pz]) => Math.hypot(x - px, z - pz) < 0.3);
  {
    let essais = 0;
    while (B.n < nGazon && essais++ < nGazon * 4) {
      const x = J.x0 + h() * (J.x1 - J.x0), z = J.z0 + h() * (J.z1 - J.z0);
      if (z < 0 && h() < 0.45) continue;                       // derrière la maison, on ne regarde presque jamais
      if (!libre(x, z, 0.12) || dansParterre(x, z, 0.05)) continue;
      const dc = distChemin(x, z); if (dc < 1.25) continue;
      const g = degage(x, z); if (g === 0) continue;
      const bord = dansParterre(x, z, 0.25) || dc < 1.6 ? 1.6 : 1;      // au bord des massifs et de l'allée, la tondeuse passe moins
      const haut = (0.075 + h() * 0.07 + fbm2(x * 0.3, z * 0.3, 2) * 0.05) * bord;
      brin(x, z, haut, 0.008 + h() * 0.006, h() * 6.283, 0.08 + h() * 0.2, h() * 0.12, 0);
    }
  }
  {
    const fin = nGazon + nPre;
    let essais = 0;
    while (B.n < fin && essais++ < nPre * 4) {
      let x, z;
      const r = h();
      const cb = CAMS.filter((c) => c.bas && c.prio);
      if (r < 0.42 && cb.length) {
        // au pied des caméras basses, dans leur champ : c'est l'herbe qu'on voit de tout près, elle doit être drue
        const c = cb[Math.floor(h() * cb.length) % cb.length], L = Math.hypot(c.dx, c.dz) || 1, a = Math.atan2(c.dz, c.dx) + (h() - 0.5) * 1.9, d = 1.4 + Math.pow(h(), 1.8) * 14;
        x = c.x + Math.cos(a) * d; z = c.z + Math.sin(a) * d;
      } else if (r < 0.62) { x = -22 + h() * 62; z = 11.4 + Math.pow(h(), 1.15) * 52; }            // devant la maison, là où arrivent les caméras
      else { const a = h() * 6.283, d = 8 + Math.pow(h(), 1.25) * 64; x = Math.cos(a) * d * 1.1; z = Math.sin(a) * d + 4; }
      if (auJardin(x, z)) continue;
      if (!libre(x, z, 0.2)) continue;
      const dc = distChemin(x, z); if (dc < 1.3) continue;
      const g = degage(x, z); if (g === 0) continue;
      const pres = fbm2(x * 0.09 + 4, z * 0.09, 3);
      let haut = (0.3 + Math.pow(h(), 0.8) * 0.46) * (0.6 + 0.6 * pres) * g;
      haut *= Math.min(1, 0.55 + Math.max(0, z - J.z1) * 0.1);              // fauché le long du muret
      haut *= dc < 2.2 ? 0.75 : 1;
      const lean = dc < 2.2 ? 0.45 : 0.1 + h() * 0.4;
      const ang = dc < 2.2 ? Math.atan2(distChemin(x, z + 0.1) - distChemin(x, z - 0.1), distChemin(x + 0.1, z) - distChemin(x - 0.1, z)) + (h() - 0.5) * 0.8 : h() * 6.283;
      brin(x, z, haut, (0.0105 + h() * 0.012) * (MOBILE ? 1.5 : 1), ang, lean, Math.min(1, SA.pre * (0.4 + 1.4 * h() * pres)), 0);
    }
  }

  /* ---------------------------------------------------------------- les fleurs des champs */
  {
    const especes = {
      printemps: [['coquelicot', 0.28], ['boutondor', 0.3], ['marguerite', 0.32], ['bleuet', 0.1]],
      ete: [['coquelicot', 0.24], ['bleuet', 0.26], ['marguerite', 0.34], ['boutondor', 0.06], ['carotte', 0.1]],
      'fin-ete': [['carotte', 0.34], ['chicoree', 0.28], ['marguerite', 0.16], ['coquelicot', 0.12], ['boutondor', 0.1]],
    }[SAISON].map(([n, p]) => [n, p * (o.profil === 'sud' && n === 'coquelicot' ? 1.8 : o.profil === 'montagne' && (n === 'marguerite' || n === 'boutondor') ? 1.6 : 1)]);
    const tot = especes.reduce((s, e) => s + e[1], 0);
    const SORTE = { coquelicot: 0, bleuet: 1, chicoree: 1, marguerite: 2, boutondor: 3, carotte: 9 };
    const nF = N(15000, 5000);
    const pts = o.chemin;
    let essais = 0, k = 0;
    while (k < nF && essais++ < nF * 8) {
      let x, z;
      const r0 = h();
      if (r0 < 0.3) {
        // une bordure fleurie le long du chemin d'arrivée : c'est elle qu'on voit en premier
        const i = 1 + Math.floor(h() * 4), t = h(), [ax, az] = pts[i], [bx, bz] = pts[i + 1];
        const L = Math.hypot(bx - ax, bz - az), s2 = h() < 0.5 ? -1 : 1, d = 1.7 + Math.pow(h(), 1.6) * 2.2;
        x = ax + (bx - ax) * t + (-(bz - az) / L) * s2 * d; z = az + (bz - az) * t + ((bx - ax) / L) * s2 * d;
      } else if (r0 < 0.75) { x = -18 + h() * 52; z = 11.6 + Math.pow(h(), 1.3) * 42; } else { const a = h() * 6.283, d = 10 + Math.pow(h(), 1.2) * 52; x = Math.cos(a) * d * 1.1; z = Math.sin(a) * d + 4; }
      if (auJardin(x, z) || !libre(x, z, 0.3) || distChemin(x, z) < 1.6) continue;
      const g = degage(x, z); if (g < 0.5) continue;
      let t = h() * tot, e = especes[0][0];
      for (const [n, p] of especes) { if (t < p) { e = n; break; } t -= p; }
      const s = Object.keys(SORTE).indexOf(e);
      if (r0 >= 0.3 && fbm2(x * 0.06 + s * 13.1, z * 0.06 - s * 7.7, 3) < 0.45 + (h() < 0.15 ? -0.2 : 0)) continue;   // en taches, comme dans un vrai pré
      const tige = { coquelicot: 0.45 + h() * 0.28, bleuet: 0.4 + h() * 0.22, chicoree: 0.55 + h() * 0.3, marguerite: 0.36 + h() * 0.26, boutondor: 0.26 + h() * 0.2, carotte: 0.62 + h() * 0.3 }[e] * (0.8 + 0.25 * g);
      const taille = { coquelicot: 0.048 + h() * 0.016, bleuet: 0.033 + h() * 0.008, chicoree: 0.034 + h() * 0.008, marguerite: 0.04 + h() * 0.012, boutondor: 0.024 + h() * 0.006, carotte: 0.05 + h() * 0.014 }[e];
      fleur(x, hauteur(x, z) - 0.02, z, tige, SORTE[e], taille, h() * 6.283, 0.06 + h() * 0.12, 1, e === 'carotte' ? 0.006 : 0.0045, 1, choisir(COUL[e]));
      k++;
    }
  }

  /* ---------------------------------------------------------------- les géométries et les matières */
  // les brins
  {
    const S = MOBILE ? 3 : 4;
    const pos = [];
    for (let i = 0; i < S; i++) pos.push(-1, i / S, 0, 1, i / S, 0);
    pos.push(0, 1, 0);
    const idx = [];
    for (let i = 0; i < S - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    idx.push((S - 1) * 2, (S - 1) * 2 + 1, S * 2);
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    g.setAttribute('aRacine', new THREE.InstancedBufferAttribute(B.a[0].subarray(0, B.n * 4), 4));
    g.setAttribute('aForme', new THREE.InstancedBufferAttribute(B.a[1].subarray(0, B.n * 4), 4));
    g.setAttribute('aTeinte', new THREE.InstancedBufferAttribute(B.a[2].subarray(0, B.n * 4), 4));
    g.instanceCount = B.n;
    maillage(g, instancie({
      cle: 'brins',
      vtete: 'attribute vec4 aRacine; attribute vec4 aForme; attribute vec4 aTeinte; varying float vT; varying float vR; varying vec4 vTeinte;',
      vcalc: /* glsl */`
        float t = position.y, cote = position.x;
        float hb = aForme.x, w = aForme.y, ang = aForme.z, courbe = aForme.w;
        vec2 dir = vec2(cos(ang), sin(ang)); vec2 lat = vec2(-dir.y, dir.x);
        vec2 v = vent(aRacine.xz, 0.8 + aRacine.w) * (0.4 + aRacine.w * 0.7) * min(1.0, hb * 2.4);
        vec2 pousse = dir * courbe + v;
        float L2 = min(dot(pousse, pousse), 1.4);
        vec2 off = pousse * hb * t * t;
        float yy = hb * t * (1.0 - 0.38 * L2 * t);
        float larg = w * (1.0 - t * t * t) * (0.75 + 0.25 * sqrt(t + 0.05));
        vec3 pInst = aRacine.xyz + vec3(off.x + lat.x * cote * larg * 0.5, yy, off.y + lat.y * cote * larg * 0.5);
        vec3 tang = normalize(vec3(pousse.x * 2.0 * t, 1.0 - 0.76 * L2 * t, pousse.y * 2.0 * t));
        vec3 nInst = normalize(cross(vec3(lat.x, 0.0, lat.y), tang));
        if (nInst.y < 0.0) nInst = -nInst;
        nInst = normalize(nInst + vec3(lat.x, 0.0, lat.y) * cote * 0.35);
        nInst = normalize(mix(nInst, vec3(0.0, 1.0, 0.0), 0.4));
        vT = t; vR = aRacine.w; vTeinte = aTeinte;`,
      ftete: 'uniform vec3 uHerbeM; uniform vec3 uHerbeP; uniform vec3 uHerbeS; varying float vT; varying float vR; varying vec4 vTeinte;',
      couleur: /* glsl */`{
        float t = vT, sec = clamp(vTeinte.x, 0.0, 1.0);
        vec3 base = vec3(0.022, 0.05, 0.012);
        vec3 milieu = uHerbeM * mix(0.8, 1.15, vR);
        vec3 pointe = mix(uHerbeP * mix(0.85, 1.12, fract(vR * 7.3)), uHerbeS, sec);
        vec3 c = mix(base, milieu, smoothstep(0.0, 0.5, t));
        c = mix(c, pointe, smoothstep(0.45, 1.0, t));
        // le feuillage gris de la lavande
        c = mix(c, vec3(0.13, 0.17, 0.12) * mix(0.55, 1.2, t), step(0.5, vTeinte.y));
        c *= mix(0.32, 1.0, smoothstep(0.0, 0.55, t));
        diffuseColor.rgb = c;
      }`,
      emis: 'totalEmissiveRadiance += traverse(diffuseColor.rgb, 0.85) * smoothstep(0.2, 1.0, vT) + flaques(vWPos) * diffuseColor.rgb;',
    }));
  }
  // les fleurs : une tige (bande face à la caméra) et une tête (carte dessinée dans le nuanceur)
  {
    const S2 = 4, pos = [], part = [], uv = [], idx = [];
    for (let i = 0; i <= S2; i++) { pos.push(-1, i / S2, 0, 1, i / S2, 0); part.push(0, 0); uv.push(0, i / S2, 1, i / S2); }
    for (let i = 0; i < S2; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const t0 = pos.length / 3;
    pos.push(-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0); part.push(1, 1, 1, 1); uv.push(0, 0, 1, 0, 0, 1, 1, 1);
    idx.push(t0, t0 + 1, t0 + 2, t0 + 1, t0 + 3, t0 + 2);
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 1));
    g.setAttribute('aUvF', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    g.setAttribute('aRacine', new THREE.InstancedBufferAttribute(F.a[0].subarray(0, F.n * 4), 4));
    g.setAttribute('aFleur', new THREE.InstancedBufferAttribute(F.a[1].subarray(0, F.n * 4), 4));
    g.setAttribute('aTige', new THREE.InstancedBufferAttribute(F.a[2].subarray(0, F.n * 4), 4));
    g.setAttribute('aCoul', new THREE.InstancedBufferAttribute(F.a[3].subarray(0, F.n * 3), 3));
    g.instanceCount = F.n;
    maillage(g, instancie({
      cle: 'fleurs', a2c: !MOBILE,
      vtete: 'attribute vec4 aRacine; attribute vec4 aFleur; attribute vec4 aTige; attribute vec3 aCoul; attribute float aPart; attribute vec2 aUvF;\nvarying vec2 vUvF; varying float vPart; varying float vType; varying float vR; varying float vT; varying vec3 vCoul; varying float vF;',
      vcalc: /* glsl */`
        float hb = aFleur.x, f = aTige.y, epi = aTige.w;
        vec2 dirC = vec2(cos(aFleur.w), sin(aFleur.w));
        vec2 v = vent(aRacine.xz, 1.1) * 0.5 * min(1.0, hb * 1.4) + vent(aRacine.xz, 1.6) * 0.03 * step(hb, 0.01);
        vec2 pousse = dirC * aTige.x + v;
        float L2 = min(dot(pousse, pousse), 1.3);
        vec3 droite = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
        vec3 haut = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
        vec3 pInst; vec3 nInst;
        if (aPart < 0.5) {
          float t = position.y * f;
          vec2 off = pousse * hb * t * t;
          pInst = aRacine.xyz + vec3(off.x, hb * t * (1.0 - 0.35 * L2 * t), off.y) + droite * position.x * aTige.z;
          nInst = normalize(normalize(cameraPosition - pInst) + vec3(0.0, 0.8, 0.0));
          vT = position.y;
        } else {
          vec3 tete = aRacine.xyz + vec3(pousse.x * hb * f * f, hb * f * (1.0 - 0.35 * L2 * f), pousse.y * hb * f * f);
          if (hb < 0.01) tete += vec3(v.x, 0.0, v.y);
          vec3 versCam = normalize(cameraPosition - tete);
          vec2 q = position.xy;
          vec3 r = droite, u = haut;
          if (epi > 1.5) { u = normalize(vec3(pousse.x * 2.0 * f, 1.0 - 0.7 * L2 * f, pousse.y * 2.0 * f) * max(hb, 0.01)); r = normalize(cross(u, versCam)); }
          else { float a = aRacine.w * 6.2832; q = vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a)); }
          float ecrase = aFleur.y < 3.5 || aFleur.y > 8.5 ? mix(0.5, 1.0, abs(versCam.y)) : 1.0;
          float taille = aFleur.z;
          pInst = tete + (r * q.x + u * q.y * ecrase * max(epi, 1.0)) * taille + u * taille * (epi > 1.5 ? epi * 0.85 : 0.2);
          nInst = normalize(versCam + vec3(0.0, 0.7, 0.0));
          vT = 1.0;
        }
        vUvF = aPart < 0.5 ? vec2(0.5) : position.xy * 0.5 + 0.5; vPart = aPart; vType = aFleur.y; vR = aRacine.w; vCoul = aCoul; vF = f;`,
      ftete: 'varying vec2 vUvF; varying float vPart; varying float vType; varying float vR; varying float vT; varying vec3 vCoul; varying float vF;',
      couleur: /* glsl */`{
        vec3 c; float a = 1.0;
        if (vPart < 0.5) {
          c = mix(vec3(0.03, 0.07, 0.015), vec3(0.11, 0.2, 0.05), vT);
        } else {
          vec2 p = vUvF * 2.0 - 1.0; float r = length(p); float an = atan(p.y, p.x);
          if (vType < 0.5) {                                   // coquelicot : quatre pétales froissés, le cœur noir
            float m = 0.0, pli = 0.0;
            for (int i = 0; i < 4; i++) {
              float ag = float(i) * 1.5708 + vR * 3.0; vec2 cc = vec2(cos(ag), sin(ag)) * 0.34; float d = length(p - cc);
              float mi = 1.0 - smoothstep(0.54, 0.6 + 0.04 * sin(an * 7.0 + vR * 9.0), d);
              if (mi > 0.5) pli = max(pli, m * smoothstep(0.5, 0.58, d));
              m = max(m, mi);
            }
            c = vCoul * mix(0.5, 1.12, smoothstep(0.08, 0.62, r)) * (0.9 + 0.1 * sin(an * 34.0 + r * 12.0));
            c *= mix(1.0, 0.55, pli);
            c = mix(c, vec3(0.012, 0.008, 0.01), 1.0 - smoothstep(0.16, 0.24, r));
            c = mix(c, vec3(0.12, 0.14, 0.07), 1.0 - smoothstep(0.08, 0.11, r));
            a = m;
          } else if (vType < 1.5) {                            // bleuet, chicorée : des fleurons dentelés
            float lobe = pow(abs(cos(an * 4.5 + vR * 3.0)), 0.6);
            float rr = 0.5 + 0.42 * lobe + 0.06 * sin(an * 36.0);
            a = 1.0 - smoothstep(rr - 0.07, rr, r);
            c = mix(vCoul * vec3(0.35, 0.22, 0.6), vCoul, smoothstep(0.12, 0.5, r)) * (0.85 + 0.15 * sin(an * 36.0));
          } else if (vType < 2.5) {                            // marguerite : vingt rayons blancs, le cœur d'or
            float ag = an / 6.2832 * 21.0 + vR * 7.0; float dp = abs(fract(ag) - 0.5) * 2.0;
            float lg = 0.84 + 0.12 * h21(vec2(floor(ag), vR * 13.0));
            a = (1.0 - smoothstep(0.55, 0.9, dp)) * (1.0 - smoothstep(lg - 0.08 * (1.0 - dp), lg, r));
            c = vCoul * mix(0.72, 1.0, smoothstep(0.2, 0.7, r)) * mix(1.0, 0.82, dp);
            float coeur = 1.0 - smoothstep(0.2, 0.25, r);
            c = mix(c, vec3(0.82, 0.46, 0.02) * (0.8 + 0.2 * bruit(p * 22.0)), coeur);
            a = max(a, coeur);
          } else if (vType < 3.5) {                            // bouton d'or : cinq pétales vernis
            float ag = an / 6.2832 * 5.0 + vR * 3.0; float dp = abs(fract(ag) - 0.5) * 2.0;
            float rp = 0.62 + 0.32 * (1.0 - dp * dp);
            a = 1.0 - smoothstep(rp - 0.07, rp, r);
            c = vCoul * (0.72 + 0.36 * smoothstep(0.0, 0.7, r) * (1.0 - dp * 0.5));
            c += vec3(0.3, 0.25, 0.02) * pow(max(0.0, 1.0 - length(p - vec2(-0.25, 0.3)) * 2.2), 3.0);
            c = mix(c, vec3(0.42, 0.38, 0.05), 1.0 - smoothstep(0.12, 0.2, r));
          } else if (vType < 4.5) {                            // épi : lavande, lupin
            float y01 = vUvF.y;
            float wy = mix(0.8, 0.3, y01) * (1.0 - smoothstep(0.9, 1.0, y01));
            float ry = y01 * 10.0; float fy = fract(ry) - 0.5; float iy = floor(ry);
            float dx = p.x / max(wy, 0.05);
            float gx = fract(dx * 1.1 + mod(iy, 2.0) * 0.5) - 0.5;
            float grain = 1.0 - smoothstep(0.22, 0.5, length(vec2(gx * 1.15, fy)));
            a = (1.0 - smoothstep(0.8, 1.0, abs(dx))) * step(0.03, y01) * mix(0.3, 1.0, grain);
            c = mix(vCoul * 0.4, vCoul * 1.12, grain) * (0.82 + 0.3 * h21(vec2(iy, floor(dx * 1.1)) + vR));
          } else if (vType < 5.5) {                            // rose trémière : une coupe de cinq pétales, la gorge claire
            float ag = an / 6.2832 * 5.0 + vR * 2.0; float d5 = abs(fract(ag) - 0.5) * 2.0;
            float bord = 0.84 + 0.08 * (1.0 - d5 * d5) + 0.035 * sin(an * 40.0 + vR * 10.0);
            a = 1.0 - smoothstep(bord - 0.06, bord, r);
            c = vCoul * mix(0.55, 1.06, smoothstep(0.1, 0.72, r)) * (0.92 + 0.08 * sin(an * 60.0));
            c *= mix(0.74, 1.0, smoothstep(0.9, 0.4, d5));
            c = mix(c, vCoul * vec3(0.5, 0.3, 0.38), (1.0 - smoothstep(0.16, 0.4, r)) * 0.55);
            c = mix(c, vec3(0.72, 0.7, 0.4), 1.0 - smoothstep(0.07, 0.13, r));
            if (vF > 0.86) { a = 1.0 - smoothstep(0.42, 0.52, r); c = vCoul * (0.6 + 0.5 * smoothstep(0.5, 0.0, length(p - vec2(-0.15, 0.2)))); }
          } else if (vType < 6.5 || (vType > 7.5 && vType < 8.5)) {   // hortensia, géranium : une boule de petits fleurons
            float ger = step(7.5, vType);
            float bordH = 0.9 + 0.07 * sin(an * 9.0 + vR * 5.0);
            float disque = 1.0 - smoothstep(bordH - 0.06, bordH, r);
            vec2 g = p * mix(3.6, 3.0, ger) + vR * 7.0; vec2 id = floor(g); vec2 fq = fract(g) - 0.5;
            fq += (vec2(h21(id), h21(id + 4.1)) - 0.5) * 0.3;
            float r4 = length(fq); float a4 = atan(fq.y, fq.x) + h21(id + 2.0) * 3.0;
            float pe = 0.3 + 0.13 * abs(cos(mix(2.0, 2.5, ger) * a4));
            float fl = 1.0 - smoothstep(pe - 0.07, pe, r4);
            float sph = sqrt(max(0.0, 1.0 - r * r));
            float ombre = 0.45 + 0.55 * max(0.0, dot(normalize(vec3(p.x, p.y, sph + 0.25)), normalize(vec3(-0.25, 0.65, 0.7))));
            vec3 fc = vCoul * (0.84 + 0.32 * h21(id + 9.0));
            c = mix(vCoul * 0.25, fc, fl) * ombre;
            c = mix(c, mix(vec3(0.85, 0.85, 0.7) * fc, vec3(0.9, 0.85, 0.5), ger), (1.0 - smoothstep(0.0, 0.08, r4)) * fl * 0.5);
            a = disque * mix(0.55, 1.0, fl);
          } else if (vType < 7.5) {                            // rose : des pétales enroulés
            float bordR = 0.84 + 0.08 * sin(an * 5.0 + vR * 4.0);
            a = 1.0 - smoothstep(bordR - 0.06, bordR, r);
            float spir = fract(r * 3.6 - an / 6.2832 + vR);
            float pliR = smoothstep(0.0, 0.18, spir) * (1.0 - smoothstep(0.82, 1.0, spir));
            c = vCoul * mix(0.42, 1.05, pliR) * mix(0.6, 1.0, smoothstep(0.0, 0.6, r));
          } else {                                             // ombelle de carotte sauvage : une dentelle blanche
            float disque = 1.0 - smoothstep(0.8, 0.9, r);
            vec2 g = p * 6.5 + vR * 3.0; vec2 id = floor(g); vec2 fq = fract(g) - 0.5 + (vec2(h21(id), h21(id + 2.3)) - 0.5) * 0.4;
            float pt = 1.0 - smoothstep(0.16, 0.32, length(fq));
            a = disque * mix(0.15, 1.0, pt) * (1.0 - 0.35 * smoothstep(0.0, 0.8, r));
            c = vCoul * (0.75 + 0.25 * h21(id + 1.0));
            c = mix(c, vec3(0.3, 0.05, 0.1), (1.0 - smoothstep(0.0, 0.08, r)));
          }
          ${MOBILE ? 'if (a < 0.5) discard;' : 'if (a < 0.08) discard; diffuseColor.a = clamp((a - 0.5) / max(fwidth(a), 0.001) + 0.5, 0.0, 1.0);'}
        }
        diffuseColor.rgb = c;
        // la nuit, les couleurs s'éteignent (l'œil ne voit plus que des valeurs, un peu bleutées)
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.25, 0.55, 0.2))) * vec3(0.88, 0.92, 1.0), uNuitS * 0.75) * (1.0 - 0.5 * uNuitS);
      }`,
      emis: 'totalEmissiveRadiance += traverse(diffuseColor.rgb, vPart > 0.5 ? 0.6 : 0.3) + flaques(vWPos) * diffuseColor.rgb;',
    }));
  }
  // les feuilles des massifs, des buis et des jardinières
  {
    const pos = [], idx = [];
    for (let j = 0; j <= 2; j++) for (let i = 0; i <= 2; i++) pos.push(i - 1, j / 2, 0);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const a = j * 3 + i; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    g.setAttribute('aRacine', new THREE.InstancedBufferAttribute(L.a[0].subarray(0, L.n * 4), 4));
    g.setAttribute('aOrient', new THREE.InstancedBufferAttribute(L.a[1].subarray(0, L.n * 4), 4));
    g.setAttribute('aFeuille', new THREE.InstancedBufferAttribute(L.a[2].subarray(0, L.n * 4), 4));
    g.instanceCount = L.n;
    maillage(g, instancie({
      cle: 'feuilles', a2c: !MOBILE,
      vtete: 'attribute vec4 aRacine; attribute vec4 aOrient; attribute vec4 aFeuille; varying vec2 vUvL; varying float vTypeL; varying float vTeinteL;',
      vcalc: /* glsl */`
        float lg = aOrient.w, wr = aFeuille.y;
        float cy = cos(aOrient.x), sy = sin(aOrient.x), ce = cos(aOrient.y), se = sin(aOrient.y);
        vec3 ax = vec3(ce * cy, se, ce * sy);
        vec3 c0 = normalize(vec3(-sy, 0.0, cy)); vec3 u0 = cross(c0, ax);
        vec3 cote = c0 * cos(aOrient.z) + u0 * sin(aOrient.z);
        vec3 nrm = normalize(cross(cote, ax)); if (nrm.y < 0.0) nrm = -nrm;
        float x = position.x, y = position.y;
        float pli = -abs(x) * 0.18 * wr - y * y * 0.22;
        vec2 v = vent(aRacine.xz, 1.4) * aFeuille.w;
        vec3 pInst = aRacine.xyz + ax * y * lg + cote * x * lg * wr * 0.5 + nrm * pli * lg;
        pInst += (vec3(v.x, 0.0, v.y) * 0.05 + nrm * sin(uTemps * 6.0 + aRacine.w * 40.0) * 0.006 * uVent) * y;
        vec3 nInst = normalize(nrm + cote * sign(x) * 0.3 + vec3(0.0, 0.45, 0.0));
        vUvL = vec2(x, y); vTypeL = aFeuille.x; vTeinteL = aFeuille.z;`,
      ftete: 'varying vec2 vUvL; varying float vTypeL; varying float vTeinteL;',
      couleur: /* glsl */`{
        float x = vUvL.x, y = vUvL.y, a; vec3 base;
        if (vTypeL < 0.5) {                     // ovale denté : hortensia, rosier
          float w = pow(sin(3.14159 * clamp(y, 0.0, 1.0)), 0.75) * (1.0 - 0.22 * y) * (1.0 + 0.05 * sin(y * 46.0));
          a = 1.0 - smoothstep(w - 0.07, w, abs(x)); base = vec3(0.04, 0.1, 0.028);
        } else if (vTypeL < 1.5) {              // rond lobé : rose trémière
          vec2 q = vec2(x, y * 2.0 - 1.0); float r = length(q); float b = 0.94 + 0.07 * cos(atan(q.y, q.x) * 7.0);
          a = 1.0 - smoothstep(b - 0.07, b, r); base = vec3(0.065, 0.14, 0.035);
        } else if (vTypeL < 2.5) {              // géranium : rond festonné, l'anneau sombre
          vec2 q = vec2(x, y * 2.0 - 1.0); float r = length(q); float b = 0.92 + 0.08 * abs(sin(atan(q.y, q.x) * 6.0));
          a = 1.0 - smoothstep(b - 0.07, b, r); base = vec3(0.06, 0.13, 0.03) * mix(1.0, 0.55, smoothstep(0.35, 0.45, r) * (1.0 - smoothstep(0.55, 0.66, r)));
        } else {                                // buis : petite feuille luisante
          float w = pow(sin(3.14159 * clamp(y, 0.0, 1.0)), 0.6);
          a = 1.0 - smoothstep(w - 0.08, w, abs(x)); base = vec3(0.03, 0.075, 0.02);
        }
        vec3 c = base * (0.78 + 0.45 * vTeinteL);
        c = mix(c, c * 1.7 + vec3(0.015, 0.025, 0.0), (1.0 - smoothstep(0.0, 0.045, abs(x))) * 0.55);
        c *= 1.0 - 0.14 * smoothstep(0.82, 1.0, sin((y - abs(x) * 0.6) * 22.0));
        c *= mix(0.62, 1.05, y);
        ${MOBILE ? 'if (a < 0.5) discard;' : 'if (a < 0.05) discard; diffuseColor.a = clamp((a - 0.5) / max(fwidth(a), 0.001) + 0.5, 0.0, 1.0);'}
        diffuseColor.rgb = c;
      }`,
      emis: 'totalEmissiveRadiance += traverse(diffuseColor.rgb, 0.5) + flaques(vWPos) * diffuseColor.rgb;',
    }));
  }
  // le cœur sombre des arbustes : une boule de feuillage foncé derrière les feuilles
  if (sombres.length) {
    const g = new THREE.IcosahedronGeometry(1, MOBILE ? 1 : 2);
    const m = new THREE.MeshLambertMaterial({ color: 0x1b3313 });
    const im = new THREE.InstancedMesh(g, m, sombres.length), mm = new THREE.Matrix4();
    sombres.forEach(([x, y, z, sx, sy, sz], i) => { mm.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz)); im.setMatrixAt(i, mm); });
    im.receiveShadow = true; im.castShadow = true; scene.add(im);
  }
  // les pots de terre cuite et les jardinières
  {
    const terre = new THREE.MeshStandardMaterial({ color: 0xa65a38, roughness: 0.92 });
    const gp = new THREE.LatheGeometry([[0, 0], [0.17, 0], [0.2, 0.02], [0.25, 0.4], [0.28, 0.41], [0.28, 0.46], [0.24, 0.46], [0.22, 0.4]].map(([a, b]) => new THREE.Vector2(a, b)), 20);
    for (const [x, z] of pots) { const p = new THREE.Mesh(gp, terre); p.position.set(x, hauteur(x, z) - 0.02, z); p.castShadow = p.receiveShadow = true; scene.add(p); }
    if (caisses.length) {
      const bois = new THREE.MeshStandardMaterial({ color: 0x5a3d28, roughness: 0.85 });
      for (const c of caisses) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(c.w, 0.18, 0.22), bois);
        b.position.copy(c.c); b.rotation.y = Math.atan2(c.t.x, c.t.z) - Math.PI / 2; b.castShadow = b.receiveShadow = true; scene.add(b);
      }
    }
  }

  return {
    parterres, ronds, parvis, jardin: J,
    sol: { gazon: lin(SA.sol), pre: lin(SA.solPre) },
    compte: { brins: B.n, fleurs: F.n, feuilles: L.n },
  };
}
