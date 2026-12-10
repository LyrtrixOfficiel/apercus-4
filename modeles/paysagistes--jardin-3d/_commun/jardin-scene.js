/* Le jardin vivant : la scène 3D de la famille paysagistes--jardin-3d (04/12/2026).
   Script classique (pas de module) : three.js r161 est chargé avant, en window.THREE (_commun/js/three.min.js), donc la
   page s'ouvre aussi en double-clic (file://). Aucune image, aucun modèle : tout est construit en code.
   Un jardin français derrière une maison : une pelouse d'herbe dense (brins instanciés pliés par le vent dans le nuanceur,
   couchés par la main : souris ou doigt), une haie de laurier, un arbre (branches récursives, cartes de feuilles), un massif
   le long de la clôture (graminées, lavandes, boules), une terrasse de bois, une clôture peinte, un arbre mort et sa souche,
   un coin en friche, des arroseurs. Chaque élément a un état (« à reprendre » 0, « fait » 1) que la page pilote : la haie
   hirsute se taille, la pelouse se tond en bandes, le massif se plante, la terrasse se pose, l'arbre est élagué...
   Toutes les matières sont des ShaderMaterial écrits à la main et partagent un seul éclairage : soleil de la saison, ciel,
   rebond, ombres calculées sans carte d'ombre (le rayon vers le soleil coupe-t-il la maison, la haie, la couronne ?),
   brume. La saison (0 printemps, 1 été, 2 automne, 3 hiver) colore l'herbe, les feuilles, le givre et la lumière.
   API : window.Jardin3D.creer(canvas, reglages) rend { etat(obj), vis(obj), saison(s), dore(x), camera(nom|pose, t),
   histoire(etapes, t), cadrage(dx, dy), pret(cb), actif(b), redim(), infos() } ou null si WebGL manque. */
(function () {
  'use strict';
  var T = window.THREE;
  if (!T) return;
  var V3 = T.Vector3, PI = Math.PI;

  /* ------------------------------------------------------------------ outils */
  function alea(graine) {
    var s = graine >>> 0 || 1;
    return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function borne(x, a, b) { return Math.min(b, Math.max(a, x)); }
  function lisse(a, b, x) { var t = borne((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function mel(a, b, t) { return a + (b - a) * t; }
  function eio(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function melA(a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); }

  /* ------------------------------------------------------------------ le lieu (mètres ; x à droite, z vers l'avant) */
  var L = {
    haie: { x0: -8.55, x1: -7.6, z0: -9.3, z1: 8.7, h: 1.9 },
    maisonZ: -9.5,
    terrasse: { x0: -1.6, x1: 4.6, z0: -9.45, z1: -6.4 },
    massif: { cx: 7.75, cz: 0.2, rx: 2.45, rz: 5.6 },
    arbre: { x: 3.0, z: -1.6 },
    mort: { x: -5.7, z: -4.2 },
    friche: { cx: -7.9, cz: 9.0, rx: 3.7, rz: 5.2 },
    jardin: { x0: -7.6, x1: 7.75, z0: -9.0, z1: 9.1 },
    clotX: 7.85, clotZ: 9.25,
    arroseurs: [[-4.3, -0.6], [-1.6, 4.8], [1.0, -3.9], [-3.6, 2.4], [2.2, 3.2]]
  };
  function dansMassif(x, z) { var a = (x - L.massif.cx) / L.massif.rx, b = (z - L.massif.cz) / L.massif.rz; return a * a + b * b < 1 && x < 7.7; }
  function dansFriche(x, z) { var a = (x - L.friche.cx) / L.friche.rx, b = (z - L.friche.cz) / L.friche.rz; return a * a + b * b < 1; }
  function dansTerrasse(x, z) { return x > L.terrasse.x0 && x < L.terrasse.x1 && z > L.terrasse.z0 - 0.2 && z < L.terrasse.z1; }
  function dansSouche(x, z) { return Math.hypot(x - L.mort.x, z - L.mort.z) < 0.85; }
  /* les pas japonais, de la porte du jardin à la terrasse */
  var PIERRES = (function () {
    var pts = [[0.25, 9.7], [0.65, 6.0], [-0.25, 2.2], [0.75, -1.6], [1.55, -5.2], [1.6, -6.3]];
    var out = [], h = alea(31), acc = 0, pas = 1.22;
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      while (acc <= d) { var t = acc / d; out.push([mel(a[0], b[0], t) + (h() - 0.5) * 0.12, mel(a[1], b[1], t), h() * PI, 0.92 + h() * 0.2]); acc += pas; }
      acc -= d;
    }
    return out.filter(function (p) { return p[1] > -6.2 && p[1] < 9.1; });
  })();
  function surPierre(x, z) { for (var i = 0; i < PIERRES.length; i++) { var d = Math.hypot(x - PIERRES[i][0], z - PIERRES[i][1]); if (d < 0.37 * PIERRES[i][3]) return 2; if (d < 0.5) return 1; } return 0; }

  /* ------------------------------------------------------------------ GLSL partagé */
  var GLSL_BRUIT = [
    'float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
    'float bruit(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y); }',
    'float fbm(vec2 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * bruit(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; } return s; }'
  ].join('\n');

  var GLSL_COMMUN = [
    'uniform float uTemps; uniform float uVent; uniform float uExpo;',
    'uniform vec3 uSoleil; uniform vec3 uSoleilC; uniform vec3 uCielC; uniform vec3 uSolC;',
    'uniform vec3 uBrumeC; uniform vec3 uBrumeSoleil; uniform float uBrumeD; uniform float uGivre;',
    'uniform vec4 uHaieB; uniform float uHaieH; uniform vec4 uCouronne; uniform float uCouronneD;',
    'vec2 vent(vec2 xz, float souplesse) {',
    '  vec2 dir = vec2(0.8, -0.6);',
    '  float raf = smoothstep(0.25, 0.95, bruit(xz * 0.13 + vec2(-uTemps * 0.5, uTemps * 0.22)));',
    '  float fr = sin(uTemps * (2.2 + souplesse) + xz.x * 1.1 + xz.y * 0.7) * 0.6 + sin(uTemps * 4.1 + xz.x * 2.3 - xz.y * 1.3) * 0.4;',
    '  return uVent * (dir * (0.12 + 0.85 * raf) + vec2(-dir.y, dir.x) * fr * 0.2 * souplesse);',
    '}',
    'float boite(vec3 ro, vec3 rd, vec3 bmin, vec3 bmax) {',
    '  vec3 inv = 1.0 / rd; vec3 t0 = (bmin - ro) * inv, t1 = (bmax - ro) * inv;',
    '  vec3 tn = min(t0, t1), tx = max(t0, t1);',
    '  float a = max(max(tn.x, tn.y), tn.z), b = min(min(tx.x, tx.y), tx.z);',
    '  return b > max(a, 0.0) ? 1.0 : 0.0;',
    '}',
    /* ombre portée : la maison, la haie, la couronne de l'arbre (dense ou clairsemée selon la saison) */
    'float ombre(vec3 p) {',
    '  vec3 rd = uSoleil;',
    '  float o = boite(p, rd, vec3(-14.0, -1.0, -16.0), vec3(14.0, 6.7, -9.52));',
    '  o = max(o, boite(p, rd, vec3(uHaieB.x, -1.0, uHaieB.z), vec3(uHaieB.y, uHaieH, uHaieB.w)));',
    '  vec3 oc = p - uCouronne.xyz; float tt = -dot(oc, rd);',
    '  if (tt > 0.0) { vec3 q = oc + rd * tt; q.y *= 1.2; float d = length(q) / uCouronne.w;',
    '    float f = (1.0 - smoothstep(0.5, 1.0, d)) * uCouronneD;',
    '    f *= 0.55 + 0.9 * bruit(q.xz * 2.6 + q.y * 1.7 + 3.0);',
    '    o = max(o, clamp(f, 0.0, 0.92)); }',
    '  return 1.0 - o * 0.9;',
    '}',
    'vec3 ambiant(vec3 n) { return mix(uSolC, uCielC, clamp(n.y * 0.5 + 0.5, 0.0, 1.0)); }',
    'vec3 eclairer(vec3 alb, vec3 n, vec3 v, float ao, float transl, float omb, float enveloppe) {',
    '  float d = max((dot(n, uSoleil) + enveloppe) / (1.0 + enveloppe), 0.0);',
    '  float contre = pow(max(dot(-v, uSoleil), 0.0), 3.0);',
    '  vec3 c = alb * (uSoleilC * d * omb + ambiant(n) * ao);',
    '  c += alb * uSoleilC * contre * transl * omb;',
    '  return c;',
    '}',
    'vec3 brumer(vec3 c, vec3 p) {',
    '  vec3 dv = p - cameraPosition; float dist = length(dv);',
    '  float f = 1.0 - exp(-max(dist - 24.0, 0.0) * uBrumeD * exp(-max(p.y, 0.0) * 0.06));',
    '  float s = pow(max(dot(dv / max(dist, 0.001), uSoleil), 0.0), 5.0);',
    '  return mix(c, mix(uBrumeC, uBrumeSoleil, s * 0.8), clamp(f, 0.0, 1.0));',
    '}',
    'vec3 sortie(vec3 c) { c *= uExpo; c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14); return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)); }'
  ].join('\n');

  /* la main à l'écran (souris ou doigt) : pour les feuilles, qui frémissent quand elle passe */
  var GLSL_MAIN = [
    'uniform vec4 uMain; uniform float uAspect;',
    'vec3 mainEcran(vec3 p, float rayon) {',
    '  if (uMain.z < 0.001) return vec3(0.0);',
    '  vec4 c = projectionMatrix * viewMatrix * vec4(p, 1.0);',
    '  if (c.w <= 0.05) return vec3(0.0);',
    '  vec2 d = (c.xy / c.w - uMain.xy) * vec2(uAspect, 1.0); float r = length(d);',
    '  float f = uMain.z * (1.0 - smoothstep(0.0, rayon, r));',
    '  vec3 dr = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);',
    '  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);',
    '  vec2 s = d / max(r, 1e-4);',
    '  return (dr * s.x + up * s.y) * f;',
    '}'
  ].join('\n');

  /* les états du chantier, partagés par toutes les matières (0 : à reprendre, 1 : fait) */
  var GLSL_ETATS = [
    'uniform float uTaille, uTonte, uDebrous, uAbattage, uDessouch, uElagage, uCloture, uTerrasse, uMassif, uArrosage;',
    'uniform float uVisHaie, uVisArbre, uVisMassif, uVisTerrasse, uVisCloture, uVisMort, uVieille;',
    'uniform vec4 uCoupe;',
    'vec3 tourner(vec3 v, vec3 axe, float a) { float c = cos(a), s = sin(a); return v * c + cross(axe, v) * s + axe * dot(axe, v) * (1.0 - c); }',
    /* une branche coupée (ou l'arbre mort) bascule autour de sa coupe, tombe, puis s'enfonce et disparaît */
    'vec3 tomber(vec3 p, vec3 piv, vec3 axe, float k, float angle, float chute) {',
    '  if (k <= 0.0) return p;',
    '  vec3 q = piv + tourner(p - piv, axe, angle * k * k);',
    '  q.y -= chute * k * k * k + smoothstep(0.72, 1.0, k) * 4.0;',
    '  return q;',
    '}',
    'float kCoupe(float g) { return g < 0.5 ? 0.0 : g < 1.5 ? uCoupe.x : g < 2.5 ? uCoupe.y : g < 3.5 ? uCoupe.z : g < 4.5 ? uCoupe.w : uAbattage; }'
  ].join('\n');

  /* ------------------------------------------------------------------ les dessins en code (atlas de feuilles, arbres lointains) */
  function atlasFeuilles() {
    var c = document.createElement('canvas'); c.width = 1024; c.height = 256;
    var x = c.getContext('2d'), h = alea(77);
    x.clearRect(0, 0, 1024, 256);
    function feuille(cx, cy, ang, lg, la, lum, pointe) {
      x.save(); x.translate(cx, cy); x.rotate(ang);
      var g = Math.round(h() * 255);
      x.beginPath(); x.moveTo(0, 0);
      x.bezierCurveTo(la * 0.75, lg * 0.18, la * 0.62, lg * (0.7 + pointe * 0.1), 0, lg);
      x.bezierCurveTo(-la * 0.62, lg * (0.7 + pointe * 0.1), -la * 0.75, lg * 0.18, 0, 0);
      var gr = x.createLinearGradient(-la * 0.5, 0, la * 0.5, 0);
      gr.addColorStop(0, 'rgb(' + Math.round(lum * 150) + ',' + g + ',0)');
      gr.addColorStop(0.5, 'rgb(' + Math.round(lum * 230) + ',' + g + ',0)');
      gr.addColorStop(1, 'rgb(' + Math.round(lum * 175) + ',' + g + ',0)');
      x.fillStyle = gr; x.fill();
      x.strokeStyle = 'rgb(' + Math.round(lum * 120) + ',' + g + ',0)'; x.lineWidth = Math.max(1, la * 0.07);
      x.beginPath(); x.moveTo(0, lg * 0.04); x.lineTo(0, lg * 0.92); x.stroke();
      x.restore();
    }
    // 0 : laurier de la haie (feuilles longues et brillantes)
    for (var i = 0; i < 16; i++) { var a = h() * PI * 2, r = 20 + h() * 60; feuille(128 + Math.cos(a) * r * 0.5, 128 + Math.sin(a) * r * 0.5, a + PI * 0.5 + (h() - 0.5), 70 + h() * 45, 24 + h() * 10, 0.75 + h() * 0.25, 1); }
    // 1 : grappe de feuilles d'arbre (larges, ovales)
    for (i = 0; i < 26; i++) { a = h() * PI * 2; r = 10 + h() * 80; feuille(384 + Math.cos(a) * r, 128 + Math.sin(a) * r, a + PI * 0.5 + (h() - 0.5) * 0.9, 34 + h() * 20, 22 + h() * 9, 0.62 + h() * 0.38, 0); }
    // 2 : buis (petites feuilles serrées)
    for (i = 0; i < 70; i++) { a = h() * PI * 2; r = Math.sqrt(h()) * 105; feuille(640 + Math.cos(a) * r, 128 + Math.sin(a) * r, h() * PI * 2, 17 + h() * 9, 11 + h() * 4, 0.7 + h() * 0.3, 0); }
    // 3 : une feuille seule (au sol)
    feuille(896, 30, 0, 190, 120, 1, 0);
    var t = new T.CanvasTexture(c);
    t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4;
    return t;
  }
  function atlasLointains() {
    var c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    var x = c.getContext('2d'), h = alea(5);
    /* un houppier : des centaines de petites touffes dans une enveloppe irrégulière de quelques lobes, plus claires en haut */
    function houppier(ox, larg, haut, n, rr) {
      var lobes = [];
      for (var l = 0; l < 6; l++) lobes.push([ox + 128 + (h() - 0.5) * larg * 0.55, 512 - 110 - h() * haut * 0.72, larg * (0.22 + h() * 0.16), haut * (0.18 + h() * 0.12)]);
      lobes.push([ox + 128, 512 - 70 - haut * 0.55, larg * 0.36, haut * 0.42]);
      x.strokeStyle = 'rgb(40,0,0)'; x.lineCap = 'round';
      for (var b = 0; b < 7; b++) { x.lineWidth = 3 + h() * 3; x.beginPath(); x.moveTo(ox + 128, 440); var lb = lobes[b % lobes.length]; x.quadraticCurveTo(ox + 128 + (lb[0] - ox - 128) * 0.3, 400, lb[0], lb[1]); x.stroke(); }
      for (var i = 0; i < n; i++) {
        var lb2 = lobes[Math.floor(h() * lobes.length)], a = h() * PI * 2, r = Math.sqrt(h());
        var px = lb2[0] + Math.cos(a) * r * lb2[2], py = lb2[1] + Math.sin(a) * r * lb2[3];
        var haut01 = 1 - (py - (512 - 70 - haut)) / haut, cote = (px - ox - 128) / larg;
        var lum = 0.28 + 0.5 * haut01 - cote * 0.3 + r * 0.15 + (h() - 0.5) * 0.25;
        lum = Math.max(0.12, Math.min(1, lum));
        x.fillStyle = 'rgb(' + Math.round(255 * lum) + ',' + Math.round(h() * 255) + ',0)';
        x.beginPath(); x.ellipse(px, py, rr * (0.6 + h() * 0.7), rr * (0.45 + h() * 0.5), h() * PI, 0, PI * 2); x.fill();
      }
    }
    function tronc(ox) { x.fillStyle = 'rgb(40,0,0)'; x.fillRect(ox + 124, 380, 8, 132); }
    tronc(0); houppier(0, 236, 340, 1400, 7);
    tronc(512); houppier(512, 210, 300, 1200, 7);    // cyprès, colonne
    for (var i = 0; i < 120; i++) { var v = h(), px = 256 + 128 + (h() - 0.5) * 70 * (1 - v * 0.7), py = 512 - 10 - v * 470, r = 14 + h() * 12;
      var g = x.createRadialGradient(px - 4, py - 4, 0, px, py, r); g.addColorStop(0, 'rgba(' + Math.round(170 + v * 60) + ',' + Math.round(h() * 255) + ',0,1)'); g.addColorStop(1, 'rgba(70,' + Math.round(h() * 255) + ',0,1)');
      x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, PI * 2); x.fill(); }
    // arbre nu (l'hiver), branches dessinées
    x.strokeStyle = 'rgba(150,128,0,1)'; x.lineCap = 'round';
    (function br(px, py, ang, lg, ep, n) {
      var qx = px + Math.cos(ang) * lg, qy = py + Math.sin(ang) * lg;
      x.lineWidth = ep; x.beginPath(); x.moveTo(px, py); x.lineTo(qx, qy); x.stroke();
      if (n <= 0) return;
      var k = n > 3 ? 2 : 3;
      for (var j = 0; j < k; j++) br(qx, qy, ang + (h() - 0.5) * 1.3, lg * (0.62 + h() * 0.2), ep * 0.62, n - 1);
    })(768 + 128, 512, -PI / 2, 150, 14, 6);
    var t = new T.CanvasTexture(c);
    t.colorSpace = T.NoColorSpace; t.minFilter = T.LinearMipmapLinearFilter;
    return t;
  }

  /* ------------------------------------------------------------------ paquet de géométrie fusionnée (décor) */
  function Paquet() { this.pos = []; this.nor = []; this.col = []; this.inf = []; this.piv = []; this.axe = []; this.idx = []; this.n = 0; }
  var _v = new V3(), _w = new V3(), _nm = new T.Matrix3(), _m = new T.Matrix4(), _q = new T.Quaternion(), _s = new V3();
  Paquet.prototype.geo = function (g, m, c, info, piv, axe) {
    var p = g.attributes.position, nn = g.attributes.normal, base = this.n;
    _nm.getNormalMatrix(m);
    info = info || [0, 0, 0, 0]; piv = piv || [0, 0, 0]; axe = axe || [1, 0, 0];
    for (var i = 0; i < p.count; i++) {
      _v.fromBufferAttribute(p, i).applyMatrix4(m); this.pos.push(_v.x, _v.y, _v.z);
      _w.fromBufferAttribute(nn, i).applyMatrix3(_nm).normalize(); this.nor.push(_w.x, _w.y, _w.z);
      var cc = typeof c === 'function' ? c(_v) : c;
      if (typeof cc === 'string') { var pf = parseFloat(cc.slice(1)) || 1; cc = [-pf, -1, -1]; }   // « P » : la peinture de la palette
      this.col.push(cc[0], cc[1], cc[2]); this.inf.push(info[0], info[1], info[2], info[3]);
      this.piv.push(piv[0], piv[1], piv[2]); this.axe.push(axe[0], axe[1], axe[2]);
    }
    if (g.index) for (var j = 0; j < g.index.count; j++) this.idx.push(base + g.index.getX(j));
    else for (var k = 0; k < p.count; k++) this.idx.push(base + k);
    this.n += p.count;
    g.dispose();
  };
  Paquet.prototype.boite = function (x0, y0, z0, x1, y1, z1, c, info, rotY, piv, axe) {
    var g = new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    _m.makeRotationY(rotY || 0).setPosition((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    this.geo(g, _m, c, info, piv, axe);
  };
  /* un cylindre effilé de a à b (branches, troncs) */
  Paquet.prototype.tige = function (a, b, r0, r1, cotes, c, info, piv, axe) {
    var d = new V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), lg = d.length();
    if (lg < 1e-4) return;
    var g = new T.CylinderGeometry(r1, r0, lg, cotes, 1, true);
    _q.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
    _m.compose(new V3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), _q, _s.set(1, 1, 1));
    this.geo(g, _m, c, info, piv, axe);
  };
  Paquet.prototype.fin = function () {
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('aCouleur', new T.Float32BufferAttribute(this.col, 3));
    g.setAttribute('aInfo', new T.Float32BufferAttribute(this.inf, 4));
    g.setAttribute('aPivot', new T.Float32BufferAttribute(this.piv, 3));
    g.setAttribute('aAxe', new T.Float32BufferAttribute(this.axe, 3));
    g.setIndex(this.idx);
    g.computeBoundingSphere();
    return g;
  };

  /* ------------------------------------------------------------------ les arbres (branches récursives) */
  /* rend { branches: [{a, b, r0, r1, g, mort}], grappes: [{p, g, piv, axe, taille}] } ; g = groupe de coupe (0 : on garde) */
  function genererArbre(base, graine, opts) {
    var h = alea(graine), branches = [], grappes = [];
    function axeDe(d) { var a = new V3(-d.z, 0, d.x); if (a.lengthSq() < 1e-6) a.set(1, 0, 0); return a.normalize(); }
    function pousse(a, dir, lg, r0, prof, g, piv, axe, mort) {
      // une branche légèrement courbe : deux segments
      var mid = a.clone().addScaledVector(dir, lg * 0.5).add(new V3((h() - 0.5) * lg * 0.12, (h() - 0.3) * lg * 0.08, (h() - 0.5) * lg * 0.12));
      var d2 = dir.clone().add(new V3((h() - 0.5) * 0.3, opts.monte * 0.12 * (prof < 2 ? 1 : -0.4), (h() - 0.5) * 0.3)).normalize();
      var b = mid.clone().addScaledVector(d2, lg * 0.5);
      var r1 = r0 * (prof >= opts.prof ? 0.25 : 0.68), rm = (r0 + r1) / 2;
      branches.push({ a: a.toArray(), b: mid.toArray(), r0: r0, r1: rm, g: g, piv: piv, axe: axe, mort: mort });
      branches.push({ a: mid.toArray(), b: b.toArray(), r0: rm, r1: r1, g: g, piv: piv, axe: axe, mort: mort });
      if (prof >= opts.prof) {
        if (!mort && opts.feuilles) grappes.push({ p: b.toArray(), g: g, piv: piv, axe: axe, taille: opts.grappe });
        return;
      }
      if (!mort && opts.feuilles && prof >= opts.prof - 1) grappes.push({ p: mid.toArray(), g: g, piv: piv, axe: axe, taille: opts.grappe * 0.8 });
      var n = prof === 0 ? opts.n0 : prof < 2 ? 3 : 2;
      for (var i = 0; i < n; i++) {
        var ang = (i / n) * PI * 2 + h() * 1.2 + prof;
        var ouv = (prof === 0 ? 0.62 : 0.5) + h() * 0.35;
        var nd = d2.clone().multiplyScalar(Math.cos(ouv)).add(new V3(Math.cos(ang), 0, Math.sin(ang)).multiplyScalar(Math.sin(ouv)));
        nd.y += opts.monte * (prof < 2 ? 0.35 : 0.05); nd.normalize();
        var depart = mid.clone().lerp(b, 0.3 + 0.7 * ((i + 1) / n));
        var gg = g, pv = piv, ax = axe, mm = mort;
        // l'éclaircie : quelques rameaux du bord de la couronne partent
        if (opts.eclaircie && g === 0 && prof === 2 && h() < 0.2) { gg = 4; pv = depart.toArray(); ax = axeDe(nd).toArray(); }
        // une branche morte, grise, sans feuilles
        if (opts.morte && g === 0 && prof === 1 && i === 0 && !opts._mortFaite) { opts._mortFaite = true; gg = 2; pv = depart.toArray(); ax = axeDe(nd).toArray(); mm = true; }
        pousse(depart, nd, lg * (0.66 + h() * 0.14), r0 * 0.6, prof + 1, gg, pv, ax, mm);
      }
    }
    var tronc = new V3(base[0], 0, base[2]);
    var haut = tronc.clone().add(new V3(0.15, opts.fut, -0.05));
    branches.push({ a: tronc.toArray(), b: haut.toArray(), r0: opts.r * 1.35, r1: opts.r, g: 0, piv: base, axe: [1, 0, 0], mort: false, tronc: true });
    pousse(haut, new V3(0.05, 1, 0.02).normalize(), opts.lg, opts.r * 0.85, 0, 0, base, [1, 0, 0], false);
    if (opts.basse) {
      // la branche basse qui pèse sur la pelouse (première coupe)
      var at = tronc.clone().add(new V3(0.08, opts.fut * 0.62, 0.1)), dB = new V3(-0.55, 0.22, 0.8).normalize();
      pousse(at, dB, opts.lg * 1.05, opts.r * 0.5, 1, 1, at.toArray(), axeDe(dB).toArray(), false);
    }
    if (opts.gourmands) {
      // les gourmands : des pousses droites sur le tronc
      for (var k = 0; k < 4; k++) {
        var ga = tronc.clone().add(new V3(Math.cos(k * 1.9) * opts.r * 1.1, 0.35 + k * 0.42, Math.sin(k * 1.9) * opts.r * 1.1));
        var gd = new V3(Math.cos(k * 1.9) * 0.25, 1, Math.sin(k * 1.9) * 0.25).normalize();
        var gb = ga.clone().addScaledVector(gd, 0.7 + h() * 0.4);
        branches.push({ a: ga.toArray(), b: gb.toArray(), r0: 0.018, r1: 0.006, g: 3, piv: ga.toArray(), axe: axeDe(gd).toArray(), mort: false });
        if (opts.feuilles) grappes.push({ p: gb.toArray(), g: 3, piv: ga.toArray(), axe: axeDe(gd).toArray(), taille: opts.grappe * 0.45 });
      }
    }
    return { branches: branches, grappes: grappes };
  }

  /* ================================================================== la scène */
  function creer(canvas, R) {
    R = R || {};
    var mobile = !!R.mobile;
    var renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch (x) { return null; }
    if (!renderer || !renderer.getContext()) return null;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
    renderer.outputColorSpace = T.LinearSRGBColorSpace;
    renderer.toneMapping = T.NoToneMapping;
    renderer.setClearColor(0x9fb4c8, 1);
    var A2C = !mobile;
    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(48, 1, 0.1, 400);
    camera.position.set(0.6, 1.75, 13.8);

    var PEINTURE = R.peinture || [0.07, 0.2, 0.13];
    var tFeuilles = atlasFeuilles(), tLoin = atlasLointains();

    /* la trace de la main dans l'herbe : une petite toile (direction RG, force B) qui s'efface lentement */
    var traceC = document.createElement('canvas'); traceC.width = traceC.height = 256;
    var traceX = traceC.getContext('2d');
    traceX.fillStyle = 'rgb(128,128,0)'; traceX.fillRect(0, 0, 256, 256);
    var tTrace = new T.CanvasTexture(traceC);
    tTrace.flipY = false; tTrace.colorSpace = T.NoColorSpace; tTrace.minFilter = T.LinearFilter; tTrace.generateMipmaps = false;

    /* les uniformes communs (mêmes objets partout : une seule mise à jour par image) */
    function v3(x, y, z) { return { value: new V3(x, y, z) }; }
    var U = {
      uTemps: { value: 0 }, uVent: { value: 0.55 }, uExpo: { value: 0.86 },
      uSoleil: v3(-0.8, 0.4, -0.4), uSoleilC: v3(3, 2.7, 2.3), uCielC: v3(0.3, 0.4, 0.6), uSolC: v3(0.08, 0.09, 0.05),
      uBrumeC: v3(0.7, 0.75, 0.8), uBrumeSoleil: v3(1, 0.9, 0.7), uBrumeD: { value: 0.012 }, uGivre: { value: 0 },
      uHaieB: { value: new T.Vector4(L.haie.x0, L.haie.x1, L.haie.z0, L.haie.z1) }, uHaieH: { value: 1.9 },
      uCouronne: { value: new T.Vector4(L.arbre.x, 5.4, L.arbre.z, 3.3) }, uCouronneD: { value: 0.8 },
      uMain: { value: new T.Vector4(0, 0, 0, 0) }, uAspect: { value: 1 },
      tTrace: { value: tTrace },
      uTaille: { value: 1 }, uTonte: { value: 1 }, uDebrous: { value: 1 }, uAbattage: { value: 1 }, uDessouch: { value: 1 }, uElagage: { value: 1 },
      uCloture: { value: 1 }, uTerrasse: { value: 1 }, uMassif: { value: 1 }, uArrosage: { value: 0 }, uJet: { value: 0 },
      uVisHaie: { value: 1 }, uVisArbre: { value: 1 }, uVisMassif: { value: 1 }, uVisTerrasse: { value: 1 }, uVisCloture: { value: 1 }, uVisMort: { value: 0 }, uVieille: { value: 0 },
      uCoupe: { value: new T.Vector4(1, 1, 1, 1) }, uPousse: { value: 1 },
      // la saison
      uHerbeMil: v3(0.1, 0.24, 0.04), uHerbePointe: v3(0.3, 0.45, 0.1), uFeuilles: { value: 1 }, uAutomne: { value: 0 }, uPrintemps: { value: 0 },
      uFeuillesSol: { value: 0 }, uGraminee: v3(0.15, 0.27, 0.06), uLavande: { value: 1 }, uBaies: { value: 1 },
      tFeuilles: { value: tFeuilles }, tLoin: { value: tLoin }, uA2C: { value: A2C ? 1 : 0 },
      uPeinture: v3(PEINTURE[0], PEINTURE[1], PEINTURE[2])
    };
    var ENTETE = GLSL_BRUIT + '\n' + GLSL_COMMUN + '\n' + GLSL_ETATS + '\n';

    /* ---------------- le ciel ---------------- */
    var UC = { uSoleil: U.uSoleil, uTemps: U.uTemps, uExpo: U.uExpo, uHaut: v3(0.2, 0.4, 0.8), uBas: v3(0.8, 0.85, 0.9), uHalo: v3(1, 0.8, 0.5), uNuages: { value: 0.45 }, uNuageC: v3(1, 1, 1), uNuageO: v3(0.5, 0.55, 0.65) };
    var ciel = new T.Mesh(new T.SphereGeometry(1, 32, 16), new T.ShaderMaterial({
      uniforms: UC, depthWrite: false, depthTest: false, side: T.BackSide,
      vertexShader: 'varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }',
      fragmentShader: GLSL_BRUIT + [
        'uniform vec3 uSoleil; uniform float uTemps; uniform float uExpo; uniform vec3 uHaut; uniform vec3 uBas; uniform vec3 uHalo; uniform float uNuages; uniform vec3 uNuageC; uniform vec3 uNuageO;',
        'varying vec3 vDir;',
        'vec3 sortie(vec3 c) { c *= uExpo; c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14); return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)); }',
        'void main() {',
        '  vec3 d = normalize(vDir); float el = d.y;',
        '  vec3 c = mix(uBas, uHaut, pow(smoothstep(-0.02, 0.75, el), 0.55));',
        '  float s = max(dot(d, uSoleil), 0.0);',
        '  c += uHalo * (pow(s, 6.0) * 0.35 + pow(s, 60.0) * 0.8) + vec3(1.0, 0.92, 0.75) * smoothstep(0.9996, 0.9998, s) * 30.0;',
        '  if (el > -0.02) {',
        '    vec2 p = d.xz / (max(el, 0.0) + 0.12) * 0.6 + vec2(uTemps * 0.006, uTemps * 0.002);',
        '    float n = fbm(p * 0.9 + fbm(p * 0.5) * 1.2);',
        '    float cv = smoothstep(1.0 - uNuages, 1.18 - uNuages, n) * smoothstep(-0.02, 0.2, el);',
        '    float n2 = fbm((p + normalize(uSoleil.xz + 0.001) * 0.15) * 0.9);',
        '    vec3 nc = mix(uNuageO, uNuageC, clamp(0.5 + (n - n2) * 3.0, 0.0, 1.0)) + uHalo * pow(s, 4.0) * 0.8;',
        '    c = mix(c, nc, cv * 0.9);',
        '  }',
        '  gl_FragColor = vec4(sortie(c), 1.0);',
        '}'].join('\n')
    }));
    ciel.frustumCulled = false; ciel.renderOrder = -10;
    scene.add(ciel);

    /* ---------------- le sol (une grande plaque : pelouse, terre, gravier, voisins) ---------------- */
    var sol = new T.Mesh(new T.PlaneGeometry(260, 260, 1, 1).rotateX(-PI / 2), new T.ShaderMaterial({
      uniforms: U,
      vertexShader: 'varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
      fragmentShader: ENTETE + [
        'uniform vec3 uHerbeMil; uniform vec3 uHerbePointe;',
        'varying vec3 vPos;',
        'float ell(vec2 p, vec2 c, vec2 r) { vec2 q = (p - c) / r; return length(q); }',
        'void main() {',
        '  vec2 p = vPos.xz;',
        '  float n1 = fbm(p * 1.7), n2 = bruit(p * 9.0), n3 = fbm(p * 0.12);',
        '  float jardin = step(-7.62, p.x) * step(p.x, 7.82) * step(-9.5, p.y) * step(p.y, 9.2);',
        /* la pelouse : base sombre sous les brins, bandes de tonte */
        '  vec3 herbe = mix(uHerbeMil * 0.38, uHerbeMil * 0.66, n1) * (0.85 + 0.3 * n2); herbe = mix(herbe, vec3(dot(herbe, vec3(0.33))), 0.18);',
        '  float lane = floor((p.x + 7.6) / 0.9625); float s = (p.y + 8.9) / 18.0; if (mod(lane, 2.0) > 0.5) s = 1.0 - s;',
        '  float coupe = step(s, uTonte * 16.0 - lane);',
        '  herbe *= mix(1.0, mod(lane, 2.0) > 0.5 ? 1.18 : 0.86, coupe);',
        '  vec3 voisin = mix(uHerbeMil * 0.35, uHerbeMil * 0.7, n3) * (0.8 + 0.3 * n2);',
        '  vec3 c = mix(voisin, herbe, jardin);',
        /* la terre, le paillis, le gravier */
        '  vec3 terre = mix(vec3(0.07, 0.045, 0.03), vec3(0.12, 0.08, 0.05), n1) * (0.8 + 0.4 * n2);',
        '  vec3 paillis = mix(vec3(0.12, 0.07, 0.035), vec3(0.2, 0.12, 0.06), bruit(p * 22.0)) * (0.8 + 0.3 * n1);',
        '  vec3 gravier = mix(vec3(0.36, 0.33, 0.28), vec3(0.5, 0.46, 0.4), bruit(p * 40.0)) * (0.85 + 0.2 * n1);',
        '  float mas = (1.0 - smoothstep(0.97, 1.0, ell(p, vec2(7.75, 0.2), vec2(2.45, 5.6)))) * step(p.x, 7.75) * uVisMassif;',
        '  c = mix(c, paillis, mas);',
        '  float fri = 1.0 - smoothstep(0.9, 1.02, ell(p, vec2(-7.9, 9.0), vec2(3.7, 5.2)));',
        '  vec3 friche = mix(vec3(0.14, 0.12, 0.05), vec3(0.08, 0.1, 0.03), n2) * (0.8 + 0.4 * n1);',
        '  c = mix(c, friche, fri * (1.0 - uDebrous) * jardin);',
        '  float sou = (1.0 - smoothstep(0.55, 0.9, length(p - vec2(-5.7, -4.2)))) * uVisMort;',
        '  c = mix(c, terre, sou * (1.0 - smoothstep(0.4, 1.0, uDessouch)));',
        '  float ter = step(-1.6, p.x) * step(p.x, 4.6) * step(-9.6, p.y) * step(p.y, -6.4) * uVisTerrasse;',
        '  c = mix(c, mix(gravier * 0.7, terre * 1.2, n1), ter);',
        '  float bande = step(p.y, -8.9) * step(-12.0, p.x) * step(p.x, 12.0) * (1.0 - ter);',
        '  c = mix(c, gravier, bande);',
        '  float g = uGivre * (0.55 + 0.45 * n2) * (1.0 - mas * 0.5);',
        '  c = mix(c, vec3(0.75, 0.8, 0.86), g * 0.35 * (1.0 - bande));',
        '  vec3 v = normalize(vPos - cameraPosition);',
        '  float om = ombre(vPos + vec3(0.0, 0.02, 0.0));',
        '  vec3 col = eclairer(c, vec3(0.0, 1.0, 0.0), v, 1.0, 0.0, om, 0.0);',
        '  gl_FragColor = vec4(sortie(brumer(col, vPos)), 1.0);',
        '}'].join('\n')
    }));
    sol.frustumCulled = false;
    scene.add(sol);

    /* ---------------- le décor : maison, terrasse, clôtures, pierres, arroseurs, arbres (bois) ---------------- */
    var D = new Paquet(), hd = alea(9);
    var CREPI = [0.66, 0.54, 0.37], PIERRE = [0.42, 0.39, 0.34], BLANC = [0.78, 0.77, 0.73], VITRE = [0.02, 0.03, 0.04], TUILE = [0.34, 0.13, 0.07];
    // la façade et son soubassement
    D.boite(-14, 0, -12.5, 14, 6.6, -9.5, CREPI, [0, 0, 1, 0]);
    D.boite(-14, 0, -9.5, 14, 0.42, -9.42, PIERRE, [0, 0, 3, 0]);
    D.boite(-14.2, 6.5, -9.75, 14.2, 6.72, -9.2, [0.5, 0.42, 0.33], [0, 0, 1, 0]);
    // le toit (tuiles) : l'égout au-dessus de la façade, il monte vers le faîtage à l'arrière (corrigé le 10/12 : il était à l'envers)
    (function () {
      var g = new T.BoxGeometry(28.9, 0.2, 4.9); _m.makeRotationX(0.52).setPosition(0, 7.86, -11.25); D.geo(g, _m, TUILE, [0, 0, 6, 0]);
      g = new T.BoxGeometry(28.9, 0.12, 0.22); _m.makeRotationX(0.52).setPosition(0, 6.66, -9.12); D.geo(g, _m, [0.22, 0.09, 0.05], [0, 0, 0, 0]);
      g = new T.CylinderGeometry(0.16, 0.16, 28.9, 10, 1, false); g.rotateZ(PI / 2); _m.makeTranslation(0, 9.06, -13.3); D.geo(g, _m, [0.3, 0.11, 0.06], [0, 0, 6, 0]);
      [[-6.2, -12.4], [8.6, -12.0]].forEach(function (c) {
        D.boite(c[0] - 0.42, 7.4, c[1] - 0.32, c[0] + 0.42, 10.0, c[1] + 0.32, CREPI, [0, 0, 1, 0]);
        D.boite(c[0] - 0.5, 10.0, c[1] - 0.4, c[0] + 0.5, 10.14, c[1] + 0.4, [0.42, 0.39, 0.34], [0, 0, 3, 0]);
        D.boite(c[0] - 0.12, 10.14, c[1] - 0.12, c[0] + 0.12, 10.42, c[1] + 0.12, [0.38, 0.15, 0.08], [0, 0, 0, 0]);
      });
    })();
    // fenêtres, porte-fenêtre, volets à la couleur de la palette
    function fenetre(cx, y0, l, ht, volets) {
      var z = -9.5;
      D.boite(cx - l / 2, y0, z - 0.02, cx + l / 2, y0 + ht, z + 0.012, VITRE, [0, 0, 5, 0]);
      var e = 0.07;
      D.boite(cx - l / 2 - e, y0 - e, z, cx - l / 2, y0 + ht + e, z + 0.07, BLANC, [0, 0, 0, 0]);
      D.boite(cx + l / 2, y0 - e, z, cx + l / 2 + e, y0 + ht + e, z + 0.07, BLANC, [0, 0, 0, 0]);
      D.boite(cx - l / 2, y0 + ht, z, cx + l / 2, y0 + ht + e, z + 0.07, BLANC, [0, 0, 0, 0]);
      D.boite(cx - 0.025, y0, z, cx + 0.025, y0 + ht, z + 0.05, BLANC, [0, 0, 0, 0]);
      D.boite(cx - l / 2, y0 + ht * 0.55, z, cx + l / 2, y0 + ht * 0.55 + 0.04, z + 0.045, BLANC, [0, 0, 0, 0]);
      D.boite(cx - l / 2 - 0.12, y0 - 0.1, z, cx + l / 2 + 0.12, y0 - e, z + 0.16, PIERRE, [0, 0, 3, 0]);
      if (volets) {
        var lv = l / 2 + 0.03;
        D.boite(cx - l / 2 - e - lv - 0.02, y0 - 0.02, z, cx - l / 2 - e - 0.02, y0 + ht + 0.02, z + 0.05, 'P', [0, 0, 2, 1]);
        D.boite(cx + l / 2 + e + 0.02, y0 - 0.02, z, cx + l / 2 + e + lv + 0.02, y0 + ht + 0.02, z + 0.05, 'P', [0, 0, 2, 1]);
      }
    }
    // gouttière et descentes d'eau en zinc
    (function () { var g = new T.CylinderGeometry(0.075, 0.075, 28.4, 10, 1, false); g.rotateZ(PI / 2); _m.makeTranslation(0, 6.62, -9.12); D.geo(g, _m, [0.32, 0.33, 0.34], [0, 0, 7, 0]);
      [-7.3, 4.6, 10.6].forEach(function (x) { D.tige([x, 0, -9.42], [x, 6.6, -9.42], 0.045, 0.045, 8, [0.3, 0.31, 0.32], [0, 0, 7, 0]); }); })();
    fenetre(1.5, 0.45, 1.55, 2.3, true);
    fenetre(-4.6, 1.05, 1.15, 1.45, true);
    fenetre(7.4, 1.05, 1.15, 1.45, true);
    fenetre(-4.6, 3.85, 1.05, 1.35, true);
    fenetre(1.5, 3.85, 1.05, 1.35, true);
    fenetre(7.4, 3.85, 1.05, 1.35, true);
    fenetre(-10.2, 1.05, 1.15, 1.45, true);
    fenetre(-10.2, 3.85, 1.05, 1.35, true);
    // la terrasse : lambourdes, puis lames posées une à une depuis la maison
    var T0 = L.terrasse;
    for (var i = 0; i < 6; i++) { var lx = mel(T0.x0 + 0.1, T0.x1 - 0.1, i / 5); D.boite(lx - 0.035, 0, T0.z0, lx + 0.035, 0.075, T0.z1, [0.16, 0.1, 0.06], [10, i / 6, 2, 1]); }
    var nl = Math.floor((T0.z1 - T0.z0) / 0.15);
    for (i = 0; i < nl; i++) {
      var z0 = T0.z0 + i * 0.15, tn = 0.85 + hd() * 0.3;
      D.boite(T0.x0, 0.075, z0 + 0.004, T0.x1, 0.11, z0 + 0.146, [0.36 * tn, 0.2 * tn, 0.105 * tn], [1, i / nl, 2, 0]);
    }
    D.boite(T0.x0, 0, T0.z1 - 0.02, T0.x1, 0.11, T0.z1 + 0.012, [0.28, 0.16, 0.08], [1, 0.99, 2, 0]);
    // deux grands pots de terre cuite au bord de la terrasse
    var POTS = [[-1.0, -8.9], [4.05, -8.95]];
    POTS.forEach(function (p) {
      var g = new T.CylinderGeometry(0.34, 0.25, 0.62, 18, 1, false); _m.makeTranslation(p[0], 0.11 + 0.31, p[1]); D.geo(g, _m, [0.42, 0.17, 0.08], [11, 0, 3, 0]);
    });
    // la clôture neuve : poteaux, lisses, lames peintes ; le long du côté droit puis sur l'avant (avec le portillon)
    var lamesN = [], lamesV = [];
    for (var z = -9.4; z < 9.2; z += 0.145) lamesN.push([L.clotX, z, 'z']);
    for (var x = 7.72; x > -7.6; x -= 0.145) { if (x > -0.6 && x < 1.1) continue; lamesN.push([x, L.clotZ, 'x']); }
    var nN = lamesN.length;
    lamesN.forEach(function (l, j) {
      var o = j / nN, hb = l[2] === 'z' ? 1.55 : 1.15, tint = 0.9 + hd() * 0.18;
      var c = 'P' + tint.toFixed(3);
      if (l[2] === 'z') D.boite(l[0] - 0.012, 0, l[1] - 0.058, l[0] + 0.012, hb, l[1] + 0.058, c, [2, o, 2, 1]);
      else D.boite(l[0] - 0.058, 0, l[1] - 0.012, l[0] + 0.058, hb, l[1] + 0.012, c, [2, o, 2, 1]);
    });
    for (z = -9.4; z <= 9.3; z += 2.0) D.boite(L.clotX + 0.02, 0, z - 0.045, L.clotX + 0.11, 1.62, z + 0.045, 'P0.8', [2, (z + 9.4) / 18.6 * (18.6 / (18.6 + 15.3)), 2, 1]);
    D.boite(L.clotX + 0.012, 0.3, -9.4, L.clotX + 0.05, 0.38, 9.25, 'P0.8', [2, 0.0, 2, 0]);
    D.boite(L.clotX + 0.012, 1.18, -9.4, L.clotX + 0.05, 1.26, 9.25, 'P0.8', [2, 0.0, 2, 0]);
    D.boite(-7.6, 0.3, L.clotZ + 0.012, 7.8, 0.37, L.clotZ + 0.05, 'P0.8', [2, 0.6, 2, 0]);
    D.boite(-7.6, 0.85, L.clotZ + 0.012, 7.8, 0.92, L.clotZ + 0.05, 'P0.8', [2, 0.6, 2, 0]);
    // le portillon
    for (x = -0.52; x < 1.05; x += 0.13) D.boite(x - 0.05, 0.05, L.clotZ - 0.015, x + 0.05, 1.05 + Math.sin((x + 0.52) / 1.57 * PI) * 0.12, L.clotZ + 0.015, 'P1.05', [2, 0.92, 2, 1]);
    D.boite(-0.55, 0.3, L.clotZ - 0.05, 1.08, 0.38, L.clotZ - 0.015, 'P1.05', [2, 0.92, 2, 0]);
    D.boite(-0.55, 0.78, L.clotZ - 0.05, 1.08, 0.86, L.clotZ - 0.015, 'P1.05', [2, 0.92, 2, 0]);
    D.boite(-0.72, 0, L.clotZ - 0.08, -0.56, 1.35, L.clotZ + 0.08, 'P0.85', [2, 0.9, 2, 1]);
    D.boite(1.08, 0, L.clotZ - 0.08, 1.24, 1.35, L.clotZ + 0.08, 'P0.85', [2, 0.9, 2, 1]);
    // la vieille clôture : lames grises, de travers, des trous
    var hv = alea(55);
    lamesN.forEach(function (l, j) {
      if (j % 2 || hv() < 0.3) return;
      var o = j / nN, hb = (l[2] === 'z' ? 1.4 : 1.05) * (0.75 + hv() * 0.3), g = 0.24 + hv() * 0.1, inc = (hv() - 0.5) * 0.25;
      var gg = new T.BoxGeometry(l[2] === 'z' ? 0.03 : 0.13, hb, l[2] === 'z' ? 0.13 : 0.03).translate(0, hb / 2, 0);
      if (l[2] === 'z') gg.rotateX(inc); else gg.rotateZ(inc);
      _m.makeTranslation(l[0], 0, l[1]);
      D.geo(gg, _m, [g, g * 0.95, g * 0.85], [3, o, 2, 1]);
    });
    lamesV = null;
    // les pas japonais
    PIERRES.forEach(function (p) {
      var g = new T.CylinderGeometry(0.36, 0.38, 0.07, 9, 1, false);
      g.scale(p[3], 1, p[3] * 0.78); g.rotateY(p[2]);
      _m.makeTranslation(p[0], 0.0, p[1]);
      var t = 0.85 + hd() * 0.2;
      D.geo(g, _m, [0.48 * t, 0.45 * t, 0.4 * t], [0, 0, 3, 0]);
    });
    // la bordure d'acier du massif
    for (i = 0; i < 44; i++) {
      var a0 = PI * 0.5 + i / 44 * PI, a1 = PI * 0.5 + (i + 1) / 44 * PI;
      var x0 = L.massif.cx + Math.cos(a0) * L.massif.rx, zz0 = L.massif.cz + Math.sin(a0) * L.massif.rz;
      var x1 = L.massif.cx + Math.cos(a1) * L.massif.rx, zz1 = L.massif.cz + Math.sin(a1) * L.massif.rz;
      if (x0 > 7.7 && x1 > 7.7) continue;
      var dx = x1 - x0, dz = zz1 - zz0, lg = Math.hypot(dx, dz);
      var g = new T.BoxGeometry(lg + 0.01, 0.1, 0.008); g.rotateY(-Math.atan2(dz, dx));
      _m.makeTranslation((x0 + x1) / 2, 0.03, (zz0 + zz1) / 2);
      D.geo(g, _m, [0.2, 0.065, 0.025], [8, 0, 7, 0]);
    }
    // les arroseurs escamotables
    L.arroseurs.forEach(function (p) {
      var g = new T.CylinderGeometry(0.045, 0.05, 0.16, 10, 1, false); _m.makeTranslation(p[0], -0.06, p[1]); D.geo(g, _m, [0.03, 0.04, 0.03], [7, 0, 7, 0]);
      g = new T.CylinderGeometry(0.02, 0.03, 0.05, 8, 1, false); _m.makeTranslation(p[0], 0.045, p[1]); D.geo(g, _m, [0.12, 0.12, 0.1], [7, 0, 7, 0]);
    });
    // l'arbre : tronc et branches (la couronne de feuilles est plus bas)
    var ARBRE = genererArbre([L.arbre.x, 0, L.arbre.z], 12, { fut: 2.5, lg: 2.7, r: 0.27, prof: 5, n0: 4, monte: 1, feuilles: true, grappe: 0.62, basse: true, gourmands: true, morte: true, eclaircie: true });
    ARBRE.branches.forEach(function (b) {
      var c = b.mort ? [0.2, 0.19, 0.17] : [0.1, 0.085, 0.07];
      D.tige(b.a, b.b, b.r0, b.r1, b.r0 > 0.06 ? 9 : 5, c, [4, 0, 4, b.g], b.piv, b.axe);
    });
    // l'arbre mort et sa souche
    var MORT = genererArbre([L.mort.x, 0, L.mort.z], 4, { fut: 1.6, lg: 1.5, r: 0.13, prof: 3, n0: 2, monte: 0.6, feuilles: false });
    var axeMort = new V3(0.2, 0, -1).normalize().toArray();
    MORT.branches.forEach(function (b) {
      D.tige([b.a[0], Math.max(b.a[1], 0.34), b.a[2]], b.b, b.r0, b.r1, b.r0 > 0.05 ? 8 : 5, [0.17, 0.155, 0.135], [5, 0, 4, 5], [L.mort.x, 0.34, L.mort.z], axeMort);
    });
    (function () {
      var g = new T.CylinderGeometry(0.17, 0.25, 0.36, 12, 1, false); _m.makeTranslation(L.mort.x, 0.17, L.mort.z); D.geo(g, _m, [0.15, 0.13, 0.11], [6, 0, 4, 0]);
      g = new T.CylinderGeometry(0.168, 0.168, 0.012, 16, 1, false); _m.makeTranslation(L.mort.x, 0.355, L.mort.z); D.geo(g, _m, [0.42, 0.3, 0.17], [6, 1, 8, 0]);
      for (var k = 0; k < 5; k++) { var a = k * 1.26 + 0.4; D.tige([L.mort.x + Math.cos(a) * 0.15, 0.12, L.mort.z + Math.sin(a) * 0.15], [L.mort.x + Math.cos(a) * 0.55, -0.05, L.mort.z + Math.sin(a) * 0.55], 0.07, 0.025, 6, [0.14, 0.12, 0.1], [6, 0, 4, 0]); }
    })();
    var gDecor = D.fin();
    var matDecor = new T.ShaderMaterial({
      uniforms: U,
      vertexShader: ENTETE + GLSL_MAIN + [
        'attribute vec3 aCouleur; attribute vec4 aInfo; attribute vec3 aPivot; attribute vec3 aAxe;',
        'varying vec3 vPos; varying vec3 vN; varying vec3 vCol; varying vec4 vInfo; varying vec3 vLoc;',
        'void main() {',
        '  vec3 p = position; vec3 n = normal; float g = aInfo.x, o = aInfo.y;',
        '  vLoc = position;',
        '  if (g > 0.5 && g < 1.5) {',            // lames de terrasse
        '    float k = clamp((uTerrasse * 1.35 - 0.3 - o) / 0.22, 0.0, 1.0); k = k * k * (3.0 - 2.0 * k);',
        '    p.y += (1.0 - k) * 0.9; if (k <= 0.001 || uVisTerrasse < 0.01) p.y -= 50.0;',
        '  } else if (g > 9.5 && g < 10.5) {',    // lambourdes
        '    float k = clamp((uTerrasse * 3.0 - o * 0.5) / 0.3, 0.0, 1.0); p.y -= (1.0 - k) * 0.2; if (uVisTerrasse < 0.01) p.y -= 50.0;',
        '  } else if (g > 10.5 && g < 11.5) {',   // pots
        '    float k = smoothstep(0.85, 1.0, uTerrasse); p.y -= (1.0 - k) * 1.2; if (uVisTerrasse < 0.01) p.y -= 50.0;',
        '  } else if (g > 1.5 && g < 2.5) {',     // clôture neuve
        '    float k = clamp((uCloture * 1.3 - o) / 0.3, 0.0, 1.0); k = k * k * (3.0 - 2.0 * k);',
        '    p.y -= (1.0 - k * uVisCloture) * 2.2;',
        '  } else if (g > 2.5 && g < 3.5) {',     // vieille clôture
        '    float k = clamp((uCloture * 2.0 - o * 0.9) / 0.25, 0.0, 1.0);',
        '    p.y -= (k + (1.0 - uVieille)) * 2.2;',
        '  } else if (g > 3.5 && g < 4.5) {',     // l'arbre
        '    float gc = aInfo.w; p = tomber(p, aPivot, aAxe, kCoupe(gc), gc < 3.5 ? 1.3 : 0.9, 2.0);',
        '    vec3 b = vec3(' + L.arbre.x.toFixed(2) + ', 0.0, ' + L.arbre.z.toFixed(2) + '); p = b + (p - b) * uVisArbre;',
        '    p.xz += vent(p.xz, 0.3) * 0.012 * max(p.y - 2.0, 0.0);',
        '  } else if (g > 4.5 && g < 5.5) {',     // l'arbre mort
        '    p = tomber(p, aPivot, aAxe, uAbattage, 1.5, 0.0);',
        '    if (uVisMort < 0.5) p.y -= 50.0;',
        '  } else if (g > 5.5 && g < 6.5) {',     // la souche
        '    p.y -= smoothstep(0.0, 1.0, uDessouch) * 0.8; if (uVisMort < 0.5) p.y -= 50.0;',
        '  } else if (g > 6.5 && g < 7.5) {',     // arroseurs
        '    p.y += smoothstep(0.0, 0.25, uArrosage) * 0.1;',
        '  } else if (g > 7.5 && g < 8.5) {',     // bordure du massif
        '    p.y -= (1.0 - uVisMassif) * 1.0;',
        '  }',
        '  vPos = p; vN = n; vCol = aCouleur; vInfo = aInfo;',
        '  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);',
        '}'].join('\n'),
      fragmentShader: ENTETE + [
        'uniform vec3 uPeinture;',
        'varying vec3 vPos; varying vec3 vN; varying vec3 vCol; varying vec4 vInfo; varying vec3 vLoc;',
        'void main() {',
        '  vec3 n = normalize(vN); vec3 v = normalize(vPos - cameraPosition);',
        '  vec3 alb = vCol; float m = vInfo.z; float spec = 0.0;',
        '  if (vCol.g < -0.5) alb = uPeinture * -vCol.r;',
        '  if (m > 0.5 && m < 1.5) { alb *= 0.88 + 0.16 * fbm(vPos.xy * 3.0 + vPos.z) + 0.06 * bruit(vPos.xy * 40.0); alb *= 1.0 - 0.12 * smoothstep(0.6, 0.0, vPos.y); }',
        '  else if (m > 1.5 && m < 2.5) { float gr = vInfo.w > 0.5 ? vPos.y * 1.5 + bruit(vPos.xz * 30.0) * 2.0 : vPos.x * 1.2 + vPos.z * 9.0; alb *= 0.86 + 0.18 * bruit(vec2(gr, vPos.x * 31.0 + vPos.z * 37.0)) ; spec = 0.05; }',
        '  else if (m > 2.5 && m < 3.5) { alb *= 0.8 + 0.3 * fbm(vPos.xz * 6.0 + vPos.y * 3.0); }',
        '  else if (m > 3.5 && m < 4.5) { alb *= 0.65 + 0.5 * bruit(vec2(atan(n.x, n.z) * 3.0, vPos.y * 7.0)) * bruit(vPos.xz * 20.0 + vPos.y * 2.0); }',
        '  else if (m > 4.5 && m < 5.5) { vec3 r = reflect(v, n); alb = mix(vec3(0.01, 0.012, 0.016), uCielC * 0.25, smoothstep(-0.2, 0.6, r.y)); spec = 0.5; }',
        '  else if (m > 5.5 && m < 6.5) { alb *= 0.8 + 0.25 * step(0.5, fract(vPos.x * 3.0 + step(0.5, fract(vPos.y * 4.0)) * 0.5)) + 0.1 * bruit(vPos.xz * 10.0); }',
        '  else if (m > 7.5) { float r = length(vPos.xz - vec2(' + L.mort.x.toFixed(2) + ', ' + L.mort.z.toFixed(2) + ')); alb *= 0.75 + 0.3 * sin(r * 110.0); }',
        '  if (vInfo.x > 1.5 && vInfo.x < 2.5) alb *= 0.92 + 0.12 * bruit(vPos.xz * 3.0);',
        '  if (vInfo.x > 2.5 && vInfo.x < 3.5) alb *= 0.7 + 0.5 * bruit(vec2(vPos.y * 8.0, vPos.x * 40.0 + vPos.z * 40.0));',
        '  float om = ombre(vPos + n * 0.03);',
        '  float ao = 0.55 + 0.45 * clamp(vPos.y * 1.2 + 0.3, 0.0, 1.0);',
        '  vec3 c = eclairer(alb, n, v, ao, 0.0, om, 0.1);',
        '  vec3 hh = normalize(uSoleil - v); c += uSoleilC * pow(max(dot(n, hh), 0.0), 40.0) * spec * om;',
        '  gl_FragColor = vec4(sortie(brumer(c, vPos)), 1.0);',
        '}'].join('\n')
    });
    var decor = new T.Mesh(gDecor, matDecor); decor.frustumCulled = false;
    scene.add(decor);

    /* ---------------- l'herbe : la pelouse, la friche, les graminées et les lavandes du massif ---------------- */
    var herbe = (function () {
      var h = alea(11);
      var nP = mobile ? 50000 : 118000, nF = mobile ? 2600 : 6000;
      var R4 = [], F4 = [], Y4 = [];
      function brin(x, z, haut, larg, type, o, x2, z2) { R4.push(x, 0, z, h()); F4.push(haut, larg, h() * PI * 2, 0.08 + h() * 0.45); Y4.push(type, o, x2 || 0, z2 || 0); }
      var n = 0, essais = 0;
      while (n < nP && essais < nP * 3) {
        essais++;
        var x = mel(L.jardin.x0 + 0.05, L.jardin.x1 - 0.05, h()), z = mel(L.jardin.z0, L.jardin.z1, h());
        if (dansTerrasse(x, z) && false) continue;
        var sp = surPierre(x, z);
        if (sp === 2) continue;
        var zone = 0;
        if (dansMassif(x, z)) zone = 1; else if (z < L.terrasse.z1 && x > L.terrasse.x0 - 0.05 && x < L.terrasse.x1 + 0.05) zone = 2; else if (dansFriche(x, z)) zone = 3; else if (dansSouche(x, z)) zone = 4;
        if (z < -8.9 && zone !== 2) continue;
        if (x < L.haie.x1 + 0.08) continue;
        var haut = (0.17 + Math.pow(h(), 1.3) * 0.2) * (sp ? 0.6 : 1), larg = 0.014 + h() * 0.012;
        brin(x, z, haut, larg, 0, zone);
        n++;
      }
      // devant la clôture, côté rue : une herbe courte (on la voit à l'arrivée)
      var nD = mobile ? 5000 : 11000;
      for (var dI = 0; dI < nD; dI++) { var dx = mel(-8.5, 8.5, h()), dz = mel(9.38, 13.2, h()); if (dz < 9.5 && dx > -0.7 && dx < 1.2) continue; brin(dx, dz, 0.1 + h() * 0.08, 0.011 + h() * 0.01, 0, 5); }
      // la friche : herbes hautes, folles avoine, orties (type 1) ; ordre de débroussaillage depuis le bord intérieur
      for (var i = 0; i < nF; i++) {
        var a = h() * PI * 2, r = Math.sqrt(h());
        x = L.friche.cx + Math.cos(a) * r * L.friche.rx; z = L.friche.cz + Math.sin(a) * r * L.friche.rz;
        if (x < L.haie.x1 + 0.05 || z > 9.15) continue;
        var o = 1 - r;
        brin(x, z, 0.4 + Math.pow(h(), 0.7) * 0.75, 0.012 + h() * 0.012, 1, o);
      }
      // le massif : des touffes de graminées (type 2) et de lavandes (type 3)
      var plantes = [], boules = [];
      var hp = alea(41);
      for (var gz = -5.1; gz < 5.4; gz += 0.62) for (var gx = 5.2; gx < 7.7; gx += 0.6) {
        var px = gx + (hp() - 0.5) * 0.35, pz = gz + (hp() - 0.5) * 0.35;
        if (!dansMassif(px, pz)) continue;
        var bord = (px - (L.massif.cx - L.massif.rx * Math.sqrt(Math.max(0, 1 - Math.pow((pz - L.massif.cz) / L.massif.rz, 2))))) ;
        var ordre = borne((pz + 5.2) / 10.6, 0, 1) * 0.85 + hp() * 0.15;
        var tp;
        if (px > 7.0) { var rq = hp(); tp = rq < 0.62 ? 'gram' : rq < 0.8 ? 'houx' : 'boule'; }
        else if (bord < 0.55) tp = hp() < 0.6 ? 'lav' : 'gramb';
        else tp = hp() < 0.42 ? 'lav' : hp() < 0.55 ? 'boule' : 'gram';
        plantes.push([px, pz, tp, ordre]);
      }
      var nG = mobile ? 26 : 46, nL = mobile ? 22 : 40;
      plantes.forEach(function (p) {
        if (p[2] === 'boule' || p[2] === 'houx') { boules.push(p); return; }
        if (p[2] === 'lav') {
          for (var k = 0; k < nL; k++) { var a = hp() * PI * 2, r = Math.sqrt(hp()) * 0.24; brin(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, 0.36 + hp() * 0.22, 0.006, 3, p[3], p[0], p[1]); }
        } else {
          var grand = p[2] === 'gram';
          for (k = 0; k < nG; k++) { a = hp() * PI * 2; r = Math.sqrt(hp()) * (grand ? 0.2 : 0.14); brin(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, (grand ? 0.95 : 0.45) + hp() * (grand ? 0.5 : 0.2), 0.013, 2, p[3], p[0], p[1]); }
        }
      });
      var N = R4.length / 4;
      // mélange : tout préfixe reste un tirage uniforme (rien d'autre ne dépend de l'ordre)
      var geo = new T.InstancedBufferGeometry();
      var S = mobile ? 4 : 5, pos = [], idx = [];
      for (i = 0; i < S; i++) pos.push(-1, i / S, 0, 1, i / S, 0);
      pos.push(0, 1, 0);
      for (i = 0; i < S - 1; i++) { var b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
      idx.push((S - 1) * 2, (S - 1) * 2 + 1, S * 2);
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
      geo.setAttribute('aRacine', new T.InstancedBufferAttribute(new Float32Array(R4), 4));
      geo.setAttribute('aForme', new T.InstancedBufferAttribute(new Float32Array(F4), 4));
      geo.setAttribute('aType', new T.InstancedBufferAttribute(new Float32Array(Y4), 4));
      geo.instanceCount = N;
      var mat = new T.ShaderMaterial({
        uniforms: U, side: T.DoubleSide,
        vertexShader: ENTETE + [
          'attribute vec4 aRacine; attribute vec4 aForme; attribute vec4 aType;',
          'uniform sampler2D tTrace; uniform float uPousse;',
          'varying vec3 vPos; varying vec3 vN; varying float vT; varying float vR; varying float vType; varying float vCoupe; varying float vOmbre; varying float vRaide; varying float vBande;',
          'void main() {',
          '  vBande = 0.0;',
          '  float t = position.y, cote = position.x;',
          '  float type = aType.x, hb = aForme.x, w = aForme.y, courbe = aForme.w;',
          '  vec2 dir = vec2(cos(aForme.z), sin(aForme.z));',
          '  float coupe = 0.0; vec2 penche = vec2(0.0); float souple = 1.0;',
          '  if (type < 0.5) {',
          '    float zone = aType.y;',
          '    float lane = floor((aRacine.x + 7.6) / 0.9625); float s = (aRacine.z + 8.9) / 18.0; if (mod(lane, 2.0) > 0.5) s = 1.0 - s;',
          '    coupe = zone > 4.5 ? 1.0 : step(s, uTonte * 16.0 - lane);',
          '    hb = mix(hb, 0.05 + aRacine.w * 0.035, coupe);',
          '    courbe = mix(courbe, 0.12, coupe);',
          '    penche = vec2(0.0, mod(lane, 2.0) > 0.5 ? 1.0 : -1.0) * coupe * 0.7 * step(zone, 4.5); vBande = coupe * step(zone, 4.5) * (mod(lane, 2.0) > 0.5 ? 1.0 : -1.0);',
          '    if (zone > 0.5 && zone < 1.5) hb *= 1.0 - uVisMassif;',
          '    else if (zone > 1.5 && zone < 2.5) hb *= 1.0 - uVisTerrasse;',
          '    else if (zone > 2.5 && zone < 3.5) hb *= uDebrous;',
          '    else if (zone > 3.5 && zone < 4.5) hb *= mix(1.0, smoothstep(0.5, 1.0, uDessouch), uVisMort);',
          '  } else if (type < 1.5) {',
          '    float k = clamp((uDebrous * 1.5 - aType.y) / 0.5, 0.0, 1.0); hb *= 1.0 - k; souple = 0.7;',
          '  } else {',
          '    float g = clamp((uMassif * 1.6 - 0.15 - aType.y) / 0.45, 0.0, 1.0); g = g * g * (3.0 - 2.0 * g);',
          '    hb *= g * uVisMassif; w *= mix(0.4, 1.0, g);',
          '    vec2 dc = aRacine.xz - aType.zw; float r = length(dc);',
          '    if (r > 0.001) dir = dc / r;',
          '    courbe = type < 2.5 ? 0.35 + r * 2.5 : 0.08 + r * 0.8; souple = type < 2.5 ? 1.3 : 0.5;',
          '  }',
          // l'ouverture : l'herbe pousse en vague, du premier plan vers le fond (uPousse de 0 à 1 ; à 1, rien ne change)
          '  if (uPousse < 1.0) { float gp = clamp((uPousse * 27.0 - length(aRacine.xz - vec2(0.4, 9.0)) - aRacine.w * 1.5) / 5.0, 0.0, 1.0); hb *= gp * gp * (3.0 - 2.0 * gp); }',
          // tout près de la caméra, les brins deviendraient de longs fils (« des cheveux ») : ils s'effacent
          '  hb *= smoothstep(0.8, 2.6, length(aRacine.xyz - cameraPosition));',
          '  if (hb < 0.004) { gl_Position = vec4(0.0, 0.0, -2.0, 1.0); return; }',
          '  vec2 v = vent(aRacine.xz, 0.8 + aRacine.w) * (0.4 + 0.6 * aRacine.w) * min(1.0, hb * 3.5) * souple;',
          '  vec2 uvM = (aRacine.xz - vec2(-9.0, -10.0)) / vec2(18.0, 20.0);',
          '  float ms = texture2D(tTrace, uvM).b;',
          '  vec2 md = -vec2(texture2D(tTrace, uvM + vec2(0.009, 0.0)).b - texture2D(tTrace, uvM - vec2(0.009, 0.0)).b, texture2D(tTrace, uvM + vec2(0.0, 0.009)).b - texture2D(tTrace, uvM - vec2(0.0, 0.009)).b) * 3.5;',
          '  float lm = length(md); if (lm > 1.0) md /= lm;',
          '  hb *= 1.0 - 0.45 * ms * step(type, 1.5);',
          '  vec2 pousse = dir * courbe * (1.0 - ms * 0.6) + v * (1.0 - ms * 0.5) + md * (0.6 + ms * 1.4) + penche;',
          '  float L2 = min(dot(pousse, pousse), 2.0);',
          '  vec2 off = pousse * hb * t * t * 0.9;',
          '  float y = hb * t * (1.0 - 0.36 * L2 * t);',
          '  float larg = w * (1.0 - t * t * t) * (0.75 + 0.25 * sqrt(t + 0.05));',
          '  vec2 lat = vec2(-dir.y, dir.x);',
          '  vec3 p = aRacine.xyz + vec3(off.x + lat.x * cote * larg * 0.5, y, off.y + lat.y * cote * larg * 0.5);',
          '  vec3 tang = normalize(vec3(pousse.x * 2.0 * t, 1.0 - 0.72 * L2 * t, pousse.y * 2.0 * t));',
          '  vec3 nrm = normalize(cross(vec3(lat.x, 0.0, lat.y), tang));',
          '  nrm = normalize(nrm + vec3(lat.x, 0.0, lat.y) * cote * 0.4);',
          '  vPos = p; vN = nrm; vT = t; vR = aRacine.w; vType = type; vCoupe = coupe; vRaide = hb;',
          '  vOmbre = ombre(p + vec3(0.0, 0.02, 0.0));',
          '  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);',
          '}'].join('\n'),
        fragmentShader: ENTETE + [
          'uniform vec3 uHerbeMil; uniform vec3 uHerbePointe; uniform vec3 uGraminee; uniform float uLavande;',
          'varying vec3 vPos; varying vec3 vN; varying float vT; varying float vR; varying float vType; varying float vCoupe; varying float vOmbre; varying float vRaide; varying float vBande;',
          'void main() {',
          '  vec3 v = normalize(vPos - cameraPosition); vec3 n = normalize(vN); if (dot(n, v) > 0.0) n = -n;',
          '  vec3 bas = uHerbeMil * mix(0.22, 0.55, vCoupe);',
          '  vec3 mil = uHerbeMil * mix(0.85, 1.15, vR);',
          '  vec3 pointe = uHerbePointe * mix(0.85, 1.1, vR);',
          '  float transl = 1.3;',
          '  if (vType < 0.5) { pointe = mix(pointe, pointe * vec3(1.25, 1.1, 0.7), (1.0 - vCoupe) * smoothstep(0.7, 1.0, vR)); pointe = mix(pointe, mil * 1.25, vCoupe * 0.55); float sb = 1.0 + vBande * 0.13; mil *= sb; pointe *= sb; }',
          '  else if (vType < 1.5) { mil = mix(vec3(0.12, 0.15, 0.04), vec3(0.2, 0.17, 0.06), vR); pointe = mix(vec3(0.36, 0.32, 0.14), vec3(0.22, 0.3, 0.08), vR); }',
          '  else if (vType < 2.5) { mil = mix(uHerbeMil, uGraminee, 0.7); pointe = uGraminee * mix(1.0, 1.4, vR); transl = 1.8; }',
          '  else { mil = vec3(0.12, 0.15, 0.1); pointe = vec3(0.2, 0.25, 0.18); if (vT > 0.68) pointe = mix(pointe, vec3(0.2, 0.07, 0.42) * mix(0.8, 1.2, vR), uLavande); }',
          '  vec3 alb = mix(bas, mil, smoothstep(0.0, 0.45, vT));',
          '  alb = mix(alb, pointe, smoothstep(0.35, 1.0, vT));',
          '  alb = mix(alb, vec3(0.72, 0.78, 0.85), uGivre * smoothstep(0.4, 1.0, vT) * (0.6 + 0.4 * vR) * step(vType, 2.5));',
          '  float ao = mix(0.3, 1.0, smoothstep(0.0, 0.8, vT));',
          '  vec3 c = eclairer(alb, mix(n, vec3(0.0, 1.0, 0.0), vCoupe * 0.6), v, ao, transl * (1.0 - vCoupe * 0.6), vOmbre, 0.35 + vCoupe * 0.5);',
          '  vec3 hh = normalize(uSoleil - v); c += uSoleilC * pow(max(dot(n, hh), 0.0), 20.0) * 0.06 * vT * vOmbre;',
          '  gl_FragColor = vec4(sortie(brumer(c, vPos)), 1.0);',
          '}'].join('\n')
      });
      var m = new T.Mesh(geo, mat); m.frustumCulled = false;
      return { objet: m, n: N, boules: boules };
    })();
    scene.add(herbe.objet);

    /* ---------------- les cartes de feuillage : la haie, les boules du massif, les ronces, les pots ---------------- */
    var cartes = (function () {
      var h = alea(21), A = [], B = [], C = [], Dd = [];
      var H = L.haie;
      function carte(x, y, z, taille, nx, ny, nz, wx, wy, wz, genre, ordre, cellule) {
        A.push(x, y, z, taille); B.push(nx, ny, nz, h()); C.push(wx, wy, wz, genre); Dd.push(ordre, h() * PI * 2, cellule, h());
      }
      // la haie : face intérieure, dessus, bout ; position nette + désordre de la haie qui n'a pas été taillée
      var nH = mobile ? 6000 : 15000;
      for (var i = 0; i < nH; i++) {
        var r = h(), x, y, z, nx = 0, ny = 0, nz = 0;
        z = mel(H.z0, H.z1, h());
        if (r < 0.66) { x = H.x1 - h() * 0.12; y = 0.08 + Math.pow(h(), 0.8) * (H.h - 0.1); nx = 1; }
        else if (r < 0.95) { x = mel(H.x0, H.x1, h()); y = H.h - h() * 0.1; ny = 1; }
        else { x = mel(H.x0, H.x1, h()); y = h() * H.h; z = h() < 0.5 ? H.z1 + 0.05 : H.z0 - 0.05; nz = z > 0 ? 1 : -1; }
        var fou = h() * 0.55, pousse = h() < 0.07 ? 0.25 + h() * 0.35 : 0;
        var wx = nx * (0.06 + fou * 0.55 + pousse * 0.6) + (h() - 0.5) * 0.12, wy = ny * (0.08 + fou * 0.5 + pousse * 0.7) + (h() - 0.35) * 0.18 + (nx ? fou * 0.25 : 0), wz = nz * (0.08 + fou * 0.4) + (h() - 0.5) * 0.22;
        carte(x, y, z, 0.26 + h() * 0.12, nx, ny, nz, wx, wy, wz, 0, (H.z1 - z) / (H.z1 - H.z0), 0);
      }
      // les boules du massif (buis, pittosporum)
      herbe.boules.forEach(function (p) {
        var rb = 0.3 + h() * 0.16, nb = mobile ? 70 : 150;
        for (var k = 0; k < nb; k++) {
          var u = h() * 2 - 1, a = h() * PI * 2, s = Math.sqrt(1 - u * u);
          var nx = s * Math.cos(a), ny = Math.abs(u) * 0.9 + 0.1, nz = s * Math.sin(a);
          var ln = Math.hypot(nx, ny, nz); nx /= ln; ny /= ln; nz /= ln;
          carte(p[0] + nx * rb * 0.92, rb * 0.85 + ny * rb * 0.85 - 0.05, p[1] + nz * rb * 0.92, 0.17 + h() * 0.06, nx, ny, nz, p[0], rb, p[1], p[2] === 'houx' ? 4 : 1, p[3], p[2] === 'houx' ? 0 : 2);
        }
      });
      // les pots de la terrasse
      [[-1.0, -8.9], [4.05, -8.95]].forEach(function (p) {
        var rb = 0.42;
        for (var k = 0; k < (mobile ? 70 : 140); k++) {
          var u = h() * 2 - 1, a = h() * PI * 2, s = Math.sqrt(1 - u * u);
          var nx = s * Math.cos(a), ny = u, nz = s * Math.sin(a);
          carte(p[0] + nx * rb * 0.92, 0.73 + rb + ny * rb * 0.9, p[1] + nz * rb * 0.92, 0.17 + h() * 0.06, nx, ny, nz, p[0], rb, p[1], 3, 0, 2);
        }
      });
      // les ronces de la friche
      for (var c = 0; c < 9; c++) {
        var a2 = h() * PI * 0.5 + PI * 0.5, r2 = 0.25 + h() * 0.6;
        var cx = L.friche.cx + Math.abs(Math.cos(a2)) * r2 * L.friche.rx, cz = L.friche.cz - Math.abs(Math.sin(a2)) * r2 * L.friche.rz;
        cx = Math.max(cx, L.haie.x1 + 0.4); cz = Math.min(cz, 8.7);
        var rb2 = 0.5 + h() * 0.45;
        for (var k = 0; k < (mobile ? 50 : 110); k++) {
          var u2 = h(), a3 = h() * PI * 2;
          var nx2 = Math.cos(a3) * Math.sqrt(1 - u2 * u2), nz2 = Math.sin(a3) * Math.sqrt(1 - u2 * u2);
          carte(cx + nx2 * rb2 * (0.5 + h() * 0.6), u2 * rb2 * 1.1, cz + nz2 * rb2 * (0.5 + h() * 0.6), 0.32 + h() * 0.15, nx2, u2, nz2, cx, rb2, cz, 2, 1 - r2, 1);
        }
      }
      var N = A.length / 4;
      var geo = new T.InstancedBufferGeometry();
      var quad = new T.PlaneGeometry(1, 1);
      geo.index = quad.index; geo.setAttribute('position', quad.attributes.position); geo.setAttribute('uv', quad.attributes.uv);
      geo.setAttribute('aA', new T.InstancedBufferAttribute(new Float32Array(A), 4));
      geo.setAttribute('aB', new T.InstancedBufferAttribute(new Float32Array(B), 4));
      geo.setAttribute('aC', new T.InstancedBufferAttribute(new Float32Array(C), 4));
      geo.setAttribute('aD', new T.InstancedBufferAttribute(new Float32Array(Dd), 4));
      geo.instanceCount = N;
      var mat = new T.ShaderMaterial({
        uniforms: U, side: T.DoubleSide, alphaToCoverage: A2C,
        vertexShader: ENTETE + GLSL_MAIN + [
          'attribute vec4 aA; attribute vec4 aB; attribute vec4 aC; attribute vec4 aD;',
          'varying vec2 vUv; varying vec3 vPos; varying vec3 vN; varying float vR; varying float vGenre; varying float vAo; varying vec2 vL;',
          'void main() {',
          '  vL = uv;',
          '  float genre = aC.w; vec3 c = aA.xyz; float taille = aA.w; vec3 n = aB.xyz; float ao = 1.0;',
          '  if (genre < 0.5) {',
          '    float k = clamp((uTaille * 1.25 - aD.x) / 0.12, 0.0, 1.0);',
          '    c += aC.xyz * (1.0 - k);',
          '    ao = mix(0.55, 1.0, clamp(c.y / 1.9, 0.0, 1.0));',
          '    c.y *= uVisHaie; taille *= mix(0.2, 1.0, uVisHaie); if (uVisHaie < 0.02) taille = 0.0;',
          '  } else {',
          '    float g;',
          '    if (genre < 1.5 || genre > 3.5) { g = clamp((uMassif * 1.6 - 0.15 - aD.x) / 0.45, 0.0, 1.0) * uVisMassif; }',
          '    else if (genre < 2.5) { g = 1.0 - clamp((uDebrous * 1.5 - aD.x) / 0.5, 0.0, 1.0); }',
          '    else { g = smoothstep(0.85, 1.0, uTerrasse) * uVisTerrasse; }',
          '    g = g * g * (3.0 - 2.0 * g);',
          '    vec3 ctr = vec3(aC.x, (genre > 2.5 && genre < 3.5) ? 0.73 : 0.0, aC.z);',
          '    c = ctr + (c - ctr) * g; taille *= g;',
          '    ao = mix(0.45, 1.0, n.y * 0.5 + 0.5);',
          '  }',
          '  if (taille < 0.001) { gl_Position = vec4(0.0, 0.0, -2.0, 1.0); return; }',
          '  vec2 vv = vent(c.xz, 1.0);',
          '  vec3 mn = mainEcran(c, 0.2);',
          '  float fr = sin(uTemps * 22.0 + aB.w * 40.0) * 0.5 + sin(uTemps * 31.0 + aB.w * 17.0) * 0.5;',
          '  c += vec3(vv.x, 0.0, vv.y) * 0.04 * (genre > 1.5 && genre < 2.5 ? 2.0 : 1.0) + vec3(sin(uTemps * 2.1 + aB.w * 30.0), 0.0, cos(uTemps * 1.7 + aB.w * 21.0)) * 0.01 * uVent;',
          '  c += mn * 0.14 + (vec3(fr, fr * 0.6, -fr) * 0.035 + n * 0.03) * length(mn) * (0.4 + uMain.w);',
          // une carte tournée au hasard autour de sa normale
          '  vec3 t1 = normalize(cross(abs(n.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0), n)); vec3 t2 = cross(n, t1);',
          '  float a = aD.y; vec3 e1 = t1 * cos(a) + t2 * sin(a), e2 = -t1 * sin(a) + t2 * cos(a);',
          '  vec3 e3 = normalize(e2 + n * 0.6);',
          '  vec3 p = c + (e1 * position.x + e3 * position.y) * taille;',
          '  vN = normalize(n + e1 * position.x * 0.5 + e3 * position.y * 0.3);',
          '  vUv = vec2((aD.z + uv.x) * 0.25, uv.y);',
          '  vPos = p; vR = aD.w; vGenre = genre; vAo = ao;',
          '  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);',
          '}'].join('\n'),
        fragmentShader: ENTETE + [
          'uniform sampler2D tFeuilles; uniform float uA2C; uniform float uBaies;',
          'varying vec2 vUv; varying vec3 vPos; varying vec3 vN; varying float vR; varying float vGenre; varying float vAo; varying vec2 vL;',
          'void main() {',
          '  vec4 t = texture2D(tFeuilles, vUv);',
          '  float a = t.a;',
          '  float baie = 0.0;',
          '  if (vGenre > 3.5) { vec2 q = vL * 4.0 + vR * 7.0; vec2 id = floor(q); vec2 o = vec2(h21(id), h21(id + 3.7)) * 0.5 + 0.25; float dd = length(fract(q) - o); baie = step(h21(id + 9.1), 0.5 * uBaies) * (1.0 - smoothstep(0.13, 0.17, dd)); a = max(a, baie); }',
          '  if (uA2C > 0.5) { float w = max(fwidth(a), 1e-4); a = clamp((a - 0.5) / w + 0.5, 0.0, 1.0); if (a < 0.02) discard; } else if (a < 0.5) discard;',
          '  vec3 v = normalize(vPos - cameraPosition); vec3 n = normalize(vN); if (dot(n, v) > 0.0) n = -n;',
          '  float lum = t.r, rnd = t.g;',
          '  vec3 alb;',
          '  if (vGenre < 0.5) alb = mix(vec3(0.035, 0.1, 0.03), vec3(0.09, 0.19, 0.045), rnd) * (0.55 + lum * 0.75);',
          '  else if (vGenre > 3.5) alb = mix(vec3(0.015, 0.05, 0.02), vec3(0.03, 0.08, 0.03), rnd) * (0.6 + lum * 0.7);',
          '  else if (vGenre < 1.5 || vGenre > 2.5) alb = mix(vec3(0.05, 0.13, 0.03), vec3(0.09, 0.19, 0.04), rnd) * (0.6 + lum * 0.6);',
          '  else alb = mix(vec3(0.05, 0.07, 0.02), vec3(0.12, 0.06, 0.04), rnd * rnd) * (0.6 + lum * 0.6);',
          '  if (baie > 0.5) alb = vec3(0.55, 0.015, 0.02);',
          '  alb = mix(alb, vec3(0.6, 0.66, 0.72), uGivre * 0.08 * smoothstep(0.2, 1.0, n.y));',
          '  float om = ombre(vPos + n * 0.05);',
          '  vec3 c = eclairer(alb, n, v, vAo, 0.7, om, 0.3);',
          '  vec3 hh = normalize(uSoleil - v); c += uSoleilC * pow(max(dot(n, hh), 0.0), 30.0) * (vGenre < 0.5 ? 0.22 : 0.05) * om * lum;',
          '  gl_FragColor = vec4(sortie(brumer(c, vPos)), a);',
          '}'].join('\n')
      });
      var m = new T.Mesh(geo, mat); m.frustumCulled = false;
      // le cœur de la haie : un volume sombre, pour que les trous entre les feuilles ne laissent pas voir le ciel
      var cg = new T.BoxGeometry(H.x1 - H.x0 - 0.2, H.h - 0.15, H.z1 - H.z0 - 0.1);
      var coeur = new T.Mesh(cg, new T.ShaderMaterial({
        uniforms: U,
        vertexShader: ENTETE + 'varying vec3 vPos; varying vec3 vN; void main(){ vec3 p = position; p.y = (p.y + ' + ((H.h - 0.15) / 2).toFixed(3) + ') * uVisHaie; p += vec3(' + ((H.x0 + H.x1) / 2 - 0.08).toFixed(3) + ', 0.0, ' + ((H.z0 + H.z1) / 2).toFixed(3) + '); vPos = p; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }',
        fragmentShader: ENTETE + 'varying vec3 vPos; varying vec3 vN; void main(){ vec3 alb = vec3(0.012, 0.03, 0.012) * (0.7 + 0.6 * bruit(vPos.yz * 5.0)); vec3 c = eclairer(alb, normalize(vN), normalize(vPos - cameraPosition), 0.6, 0.0, ombre(vPos), 0.2); gl_FragColor = vec4(sortie(brumer(c, vPos)), 1.0); }'
      }));
      coeur.frustumCulled = false;
      return { objet: m, coeur: coeur, n: N };
    })();
    scene.add(cartes.objet, cartes.coeur);

    /* ---------------- la couronne de l'arbre ---------------- */
    var couronne = (function () {
      var h = alea(33), A = [], B = [], C = [], P = [], X = [];
      var ctr = new V3(L.arbre.x, 5.4, L.arbre.z);
      var parG = mobile ? 15 : 30;
      ARBRE.grappes.forEach(function (g) {
        var n = Math.round(parG * (g.taille / 0.62));
        for (var k = 0; k < n; k++) {
          var d = new V3(h() - 0.5, h() - 0.4, h() - 0.5).normalize().multiplyScalar(Math.pow(h(), 0.5) * g.taille * 1.3);
          var p = new V3(g.p[0], g.p[1], g.p[2]).add(d);
          var rad = p.clone().sub(ctr).normalize();
          A.push(p.x, p.y, p.z, 0.56 + h() * 0.3); B.push(rad.x, rad.y, rad.z, h()); C.push(g.g, h(), h() * PI * 2, h() * 1.4 - 0.7);
          P.push(g.piv[0], g.piv[1], g.piv[2]); X.push(g.axe[0], g.axe[1], g.axe[2]);
        }
      });
      var N = A.length / 4;
      var geo = new T.InstancedBufferGeometry(), quad = new T.PlaneGeometry(1, 1);
      geo.index = quad.index; geo.setAttribute('position', quad.attributes.position); geo.setAttribute('uv', quad.attributes.uv);
      geo.setAttribute('aA', new T.InstancedBufferAttribute(new Float32Array(A), 4));
      geo.setAttribute('aB', new T.InstancedBufferAttribute(new Float32Array(B), 4));
      geo.setAttribute('aC', new T.InstancedBufferAttribute(new Float32Array(C), 4));
      geo.setAttribute('aPivot', new T.InstancedBufferAttribute(new Float32Array(P), 3));
      geo.setAttribute('aAxe', new T.InstancedBufferAttribute(new Float32Array(X), 3));
      geo.instanceCount = N;
      var mat = new T.ShaderMaterial({
        uniforms: U, side: T.DoubleSide, alphaToCoverage: A2C,
        vertexShader: ENTETE + GLSL_MAIN + [
          'attribute vec4 aA; attribute vec4 aB; attribute vec4 aC; attribute vec3 aPivot; attribute vec3 aAxe;',
          'uniform float uFeuilles;',
          'varying vec2 vUv; varying vec3 vPos; varying vec3 vN; varying float vR; varying float vAo;',
          'void main() {',
          '  float garde = step(aC.y, uFeuilles);',
          '  float taille = aA.w * garde * (0.75 + 0.25 * uFeuilles) * uVisArbre;',
          '  if (taille < 0.001) { gl_Position = vec4(0.0, 0.0, -2.0, 1.0); return; }',
          '  vec3 c = tomber(aA.xyz, aPivot, aAxe, kCoupe(aC.x), aC.x < 3.5 ? 1.3 : 0.9, 2.0);',
          '  vec3 b = vec3(' + L.arbre.x.toFixed(2) + ', 0.0, ' + L.arbre.z.toFixed(2) + '); c = b + (c - b) * uVisArbre;',
          '  vec2 vv = vent(c.xz, 1.0) * max(c.y - 2.0, 0.0) * 0.012;',
          '  vec3 mn = mainEcran(c, 0.18);',
          '  float fr = sin(uTemps * 24.0 + aB.w * 40.0);',
          '  c += vec3(vv.x, 0.0, vv.y) + vec3(sin(uTemps * 2.3 + aB.w * 40.0), sin(uTemps * 3.1 + aB.w * 13.0) * 0.5, cos(uTemps * 1.9 + aB.w * 30.0)) * 0.025 * uVent;',
          '  c += mn * 0.3 + vec3(fr, fr * 0.7, -fr) * 0.06 * length(mn) * (0.5 + uMain.w);',
          '  float cy = cos(aC.z), sy = sin(aC.z), cx = cos(aC.w), sx = sin(aC.w);',
          '  vec3 q = vec3(position.xy * taille, 0.0);',
          '  q = vec3(q.x, q.y * cx, q.y * sx);',
          '  q = vec3(q.x * cy + q.z * sy, q.y, -q.x * sy + q.z * cy);',
          '  vec3 p = c + q;',
          '  vN = normalize(mix(vec3(sy * cx, -sx, cy * cx), aB.xyz, 0.7));',
          '  vAo = mix(0.4, 1.0, clamp(dot(aB.xyz, vec3(0.0, 1.0, 0.0)) * 0.5 + 0.55, 0.0, 1.0));',
          '  vUv = vec2((1.0 + uv.x) * 0.25, uv.y); vPos = p; vR = aB.w;',
          '  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);',
          '}'].join('\n'),
        fragmentShader: ENTETE + [
          'uniform sampler2D tFeuilles; uniform float uA2C; uniform float uAutomne; uniform float uPrintemps;',
          'varying vec2 vUv; varying vec3 vPos; varying vec3 vN; varying float vR; varying float vAo;',
          'void main() {',
          '  vec4 t = texture2D(tFeuilles, vUv); float a = t.a;',
          '  if (uA2C > 0.5) { float w = max(fwidth(a), 1e-4); a = clamp((a - 0.5) / w + 0.5, 0.0, 1.0); if (a < 0.02) discard; } else if (a < 0.5) discard;',
          '  vec3 v = normalize(vPos - cameraPosition); vec3 n = normalize(vN); if (dot(n, v) > 0.0) n = -n;',
          '  float rnd = fract(t.g * 3.7 + vR * 5.1);',
          '  vec3 ete = mix(vec3(0.04, 0.11, 0.02), vec3(0.09, 0.17, 0.03), rnd);',
          '  vec3 prin = mix(vec3(0.12, 0.24, 0.03), vec3(0.2, 0.3, 0.04), rnd);',
          '  vec3 aut = rnd < 0.4 ? vec3(0.55, 0.28, 0.03) : rnd < 0.7 ? vec3(0.62, 0.15, 0.03) : rnd < 0.9 ? vec3(0.5, 0.42, 0.06) : vec3(0.3, 0.12, 0.04);',
          '  vec3 alb = mix(mix(ete, prin, uPrintemps), aut, clamp(uAutomne * (0.7 + 0.6 * rnd), 0.0, 1.0)) * (0.45 + t.r * 0.5);',
          '  float om = ombre(vPos + n * 0.4);',
          '  vec3 c = eclairer(alb, n, v, vAo, 0.7, mix(0.6, 1.0, om), 0.4);',
          '  gl_FragColor = vec4(sortie(brumer(c, vPos)), a);',
          '}'].join('\n')
      });
      var m = new T.Mesh(geo, mat); m.frustumCulled = false;
      return { objet: m, n: N };
    })();
    scene.add(couronne.objet);

    /* ---------------- les fleurs (10/12) : le massif en nappes de couleurs, le pied de la haie, des pâquerettes dans la pelouse ---------------- */
    var fleurs = (function () {
      var h = alea(61), A = [], B = [], C = [], K = [];
      // couleurs (linéaires) : blanc, rose vif, violet, jaune, corail, rose pâle
      var PAL = [[0.78, 0.76, 0.7], [0.66, 0.07, 0.24], [0.28, 0.09, 0.58], [0.88, 0.52, 0.03], [0.86, 0.2, 0.07], [0.86, 0.4, 0.46]];
      function fleur(x, z, haut, tete, col, ordre, genre) {
        var c = PAL[col], t = 0.9 + h() * 0.2;
        A.push(x, 0, z, haut); B.push(tete, h(), ordre, genre); C.push(h() * 6.28, 5 + Math.floor(h() * 4), h(), 0); K.push(c[0] * t, c[1] * t, c[2] * t);
      }
      var i, e, nM = mobile ? 600 : 1500;
      for (i = 0, e = 0; i < nM && e < nM * 8; e++) {
        var x = mel(L.massif.cx - L.massif.rx, 7.65, h()), z = mel(L.massif.cz - L.massif.rz, L.massif.cz + L.massif.rz, h());
        if (!dansMassif(x, z)) continue;
        var ordre = borne((z + 5.2) / 10.6, 0, 1) * 0.85 + h() * 0.15;
        // des nappes de couleur, comme on plante un massif, et quelques fleurs mêlées
        var nappe = Math.floor((z + 7 + Math.sin(x * 2.1) * 0.6) / 1.7) % 5, col = [1, 2, 5, 3, 0][nappe];
        if (h() < 0.18) col = Math.floor(h() * 6);
        fleur(x, z, 0.32 + h() * 0.48, 0.04 + h() * 0.04, col, ordre, 0); i++;
      }
      var nHf = mobile ? 300 : 700;
      for (i = 0; i < nHf; i++) {
        var z2 = mel(-8.6, 8.4, h()), x2 = L.haie.x1 + 0.14 + Math.pow(h(), 1.7) * 0.6;
        if (dansFriche(x2, z2)) continue;
        fleur(x2, z2, 0.22 + h() * 0.36, 0.032 + h() * 0.03, h() < 0.55 ? 0 : h() < 0.6 ? 5 : 2, 0, 1);
      }
      var nP = mobile ? 450 : 1100;
      for (i = 0; i < nP; i++) {
        var x3 = mel(L.jardin.x0 + 0.4, 5.6, h()), z3 = mel(-6.0, 8.8, h());
        if (dansMassif(x3, z3) || dansFriche(x3, z3) || surPierre(x3, z3) || dansSouche(x3, z3) || (z3 < L.terrasse.z1 + 0.3 && x3 > L.terrasse.x0 - 0.2 && x3 < L.terrasse.x1 + 0.2)) continue;
        fleur(x3, z3, 0.07 + h() * 0.035, 0.014 + h() * 0.008, 0, 0, 2);
      }
      var N = A.length / 4;
      var geo = new T.InstancedBufferGeometry(), quad = new T.PlaneGeometry(1, 1, 1, 4);
      geo.index = quad.index; geo.setAttribute('position', quad.attributes.position);
      geo.setAttribute('aA', new T.InstancedBufferAttribute(new Float32Array(A), 4));
      geo.setAttribute('aB', new T.InstancedBufferAttribute(new Float32Array(B), 4));
      geo.setAttribute('aC', new T.InstancedBufferAttribute(new Float32Array(C), 4));
      geo.setAttribute('aK', new T.InstancedBufferAttribute(new Float32Array(K), 3));
      geo.instanceCount = N;
      var mat = new T.ShaderMaterial({
        uniforms: U, side: T.DoubleSide,
        vertexShader: ENTETE + GLSL_MAIN + [
          'attribute vec4 aA; attribute vec4 aB; attribute vec4 aC; attribute vec3 aK;',
          'uniform float uPousse;',
          'varying vec2 vL; varying vec3 vPos; varying vec3 vCol; varying float vTete; varying float vTige; varying float vPet; varying float vGenre; varying float vR; varying float vOmbre; varying vec3 vN;',
          'void main() {',
          '  float genre = aB.w, tige = aA.w, tete = aB.x, g = 1.0;',
          '  if (genre < 0.5) { g = clamp((uMassif * 1.6 - 0.15 - aB.z) / 0.45, 0.0, 1.0) * uVisMassif; g = g * g * (3.0 - 2.0 * g); }',
          '  else if (genre < 1.5) g = uVisHaie;',
          '  if (uPousse < 1.0) { float gp = clamp((uPousse * 27.0 - length(aA.xz - vec2(0.4, 9.0)) - aB.y * 1.5) / 5.0, 0.0, 1.0); g *= gp; }',
          '  tige *= g; tete *= g;',
          '  if (tete < 0.002) { gl_Position = vec4(0.0, 0.0, -2.0, 1.0); return; }',
          '  vec3 base = aA.xyz;',
          '  vec3 vc = cameraPosition - base; vc.y = 0.0; vc = normalize(vc + vec3(1e-4, 0.0, 0.0));',
          '  vec3 dr = vec3(-vc.z, 0.0, vc.x);',
          '  float H = tige + tete * 1.15, w = tete * 2.3, t = position.y + 0.5;',
          '  vec3 p = base + dr * position.x * w + vec3(0.0, t * H, 0.0);',
          '  vec2 vv = vent(base.xz, 1.4) * 0.35;',
          '  vec3 mn = mainEcran(base + vec3(0.0, H, 0.0), 0.15);',
          '  p.xz += (vv + mn.xz * 0.6 + vec2(sin(uTemps * 1.7 + aC.x), cos(uTemps * 1.3 + aC.x)) * 0.012 * uVent) * t * t * H * 2.0;',
          '  vL = vec2(position.x * w, t * H); vTete = tete; vTige = tige; vPet = aC.y; vGenre = genre; vR = aC.z; vCol = aK;',
          '  vN = normalize(vc + vec3(0.0, 0.8, 0.0)); vPos = p; vOmbre = ombre(p + vec3(0.0, 0.02, 0.0));',
          '  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);',
          '}'].join('\n'),
        fragmentShader: ENTETE + [
          'varying vec2 vL; varying vec3 vPos; varying vec3 vCol; varying float vTete; varying float vTige; varying float vPet; varying float vGenre; varying float vR; varying float vOmbre; varying vec3 vN;',
          'void main() {',
          '  vec2 q = vL - vec2(0.0, vTige + vTete * 0.1); q.y *= 1.25;',
          '  float d = length(q), a = atan(q.y, q.x), R = vTete;',
          '  float lob = 0.55 + 0.45 * pow(abs(cos(a * vPet * 0.5 + vR * 6.28)), 0.7);',
          '  vec3 alb; float ao = 1.0;',
          '  if (d < R * 0.3) { alb = vGenre > 1.5 || vCol.r > 0.7 && vCol.b > 0.5 ? vec3(0.85, 0.55, 0.02) : vec3(0.3, 0.16, 0.03); alb *= 0.8 + 0.3 * h21(floor(q * 400.0)); }',
          '  else if (d < R * lob) { alb = vCol * (0.7 + 0.35 * d / R); ao = 0.85 + 0.15 * d / R; }',
          '  else if (abs(vL.x + sin(vL.y * 9.0 + vR * 6.0) * 0.006) < 0.0042 && vL.y < vTige + R * 0.1) { alb = vec3(0.05, 0.12, 0.03); ao = 0.6; }',
          '  else if (vGenre < 1.5 && length((vL - vec2(sign(vR - 0.5) * 0.028, vTige * 0.42)) * vec2(1.0, 0.45)) < 0.022) { alb = vec3(0.06, 0.15, 0.04); ao = 0.6; }',
          '  else discard;',
          '  vec3 v = normalize(vPos - cameraPosition);',
          '  vec3 c = eclairer(alb, vN, v, ao, 0.9, vOmbre, 0.5);',
          '  gl_FragColor = vec4(sortie(brumer(c, vPos)), 1.0);',
          '}'].join('\n')
      });
      var m = new T.Mesh(geo, mat); m.frustumCulled = false;
      return { objet: m, n: N };
    })();
    scene.add(fleurs.objet);

    /* ---------------- les feuilles tombées sur la pelouse ---------------- */
    var tombees = (function () {
      var h = alea(61), A = [];
      var n = mobile ? 900 : 2200;
      for (var i = 0; i < n; i++) {
        var x, z;
        if (h() < 0.65) { var a = h() * PI * 2, r = Math.pow(h(), 0.7) * 5.5; x = L.arbre.x + Math.cos(a) * r - 0.8; z = L.arbre.z + Math.sin(a) * r * 0.9; }
        else { x = mel(-7.4, 7.5, h()); z = mel(-6, 9, h()); }
        if (dansMassif(x, z) || dansTerrasse(x, z) || x < -7.5 || x > 7.7 || z > 9 || z < -8.8) continue;
        A.push(x, 0.015 + h() * 0.04, z, h());
      }
      var N = A.length / 4;
      var geo = new T.InstancedBufferGeometry(), quad = new T.PlaneGeometry(1, 1);
      geo.index = quad.index; geo.setAttribute('position', quad.attributes.position); geo.setAttribute('uv', quad.attributes.uv);
      geo.setAttribute('aA', new T.InstancedBufferAttribute(new Float32Array(A), 4));
      geo.instanceCount = N;
      var mat = new T.ShaderMaterial({
        uniforms: U, side: T.DoubleSide,
        vertexShader: ENTETE + [
          'attribute vec4 aA; uniform float uFeuillesSol; uniform sampler2D tTrace;',
          'varying vec2 vUv; varying vec3 vPos; varying float vR;',
          'void main() {',
          '  float ramasse = 0.0;',
          '  float lane = floor((aA.x + 7.6) / 0.9625); float s = (aA.z + 8.9) / 18.0; if (mod(lane, 2.0) > 0.5) s = 1.0 - s;',
          '  ramasse = step(s, uTonte * 16.0 - lane);',
          '  float vis = step(aA.w, uFeuillesSol) * (1.0 - ramasse * 0.92);',
          '  if (vis < 0.5) { gl_Position = vec4(0.0, 0.0, -2.0, 1.0); return; }',
          '  vec3 m = texture2D(tTrace, (aA.xz - vec2(-9.0, -10.0)) / vec2(18.0, 20.0)).rgb;',
          '  vec3 c = aA.xyz + vec3(sin(aA.w * 50.0) * m.b * 0.25, m.b * 0.04, cos(aA.w * 50.0) * m.b * 0.25);',
          '  float a = aA.w * 40.0 + m.b * 2.0; float t = 0.11 + aA.w * 0.05;',
          '  vec2 q = position.xy * t; q = vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a));',
          '  vec3 p = c + vec3(q.x, (position.y) * 0.02, q.y);',
          '  vUv = vec2((3.0 + uv.x) * 0.25, uv.y); vPos = p; vR = fract(aA.w * 13.7);',
          '  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);',
          '}'].join('\n'),
        fragmentShader: ENTETE + [
          'uniform sampler2D tFeuilles;',
          'varying vec2 vUv; varying vec3 vPos; varying float vR;',
          'void main() {',
          '  vec4 t = texture2D(tFeuilles, vUv); if (t.a < 0.5) discard;',
          '  vec3 alb = (vR < 0.35 ? vec3(0.45, 0.22, 0.04) : vR < 0.65 ? vec3(0.32, 0.12, 0.04) : vR < 0.85 ? vec3(0.4, 0.33, 0.08) : vec3(0.2, 0.1, 0.05)) * (0.6 + t.r * 0.5);',
          '  alb = mix(alb, vec3(0.7, 0.75, 0.8), uGivre * 0.35);',
          '  vec3 v = normalize(vPos - cameraPosition);',
          '  vec3 c = eclairer(alb, vec3(0.0, 1.0, 0.0), v, 0.9, 0.3, ombre(vPos), 0.2);',
          '  gl_FragColor = vec4(sortie(brumer(c, vPos)), 1.0);',
          '}'].join('\n')
      });
      var m = new T.Mesh(geo, mat); m.frustumCulled = false;
      return { objet: m };
    })();
    scene.add(tombees.objet);

    /* ---------------- l'eau des arroseurs ---------------- */
    var eau = (function () {
      var h = alea(71), A = [];
      var n = mobile ? 900 : 2400;
      for (var i = 0; i < n; i++) { var s = L.arroseurs[i % L.arroseurs.length]; A.push(s[0], s[1], h(), h()); }
      var geo = new T.InstancedBufferGeometry(), quad = new T.PlaneGeometry(1, 1);
      geo.index = quad.index; geo.setAttribute('position', quad.attributes.position);
      geo.setAttribute('aA', new T.InstancedBufferAttribute(new Float32Array(A), 4));
      geo.instanceCount = A.length / 4;
      var mat = new T.ShaderMaterial({
        uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        vertexShader: ENTETE + [
          'attribute vec4 aA; uniform float uJet;',
          'varying float vA; varying vec2 vQ; varying vec3 vPos;',
          'void main() {',
          '  if (uJet < 0.01) { gl_Position = vec4(0.0, 0.0, -2.0, 1.0); return; }',
          '  float id = floor(aA.x * 3.0 + aA.y * 7.0);',
          '  float vie = fract(uTemps * 0.75 + aA.z);',
          '  float ang = sin(uTemps * 0.55 + id) * 1.4 + id * 1.3 + (aA.w - 0.5) * 0.25;',
          '  float v0 = mix(3.6, 5.2, fract(aA.w * 7.3)) * uJet;',
          '  float elev = 0.62 + (fract(aA.w * 3.1) - 0.5) * 0.18;',
          '  float tt = vie * 1.05;',
          '  vec3 c = vec3(aA.x, 0.12, aA.y) + vec3(cos(ang), 0.0, sin(ang)) * v0 * cos(elev) * tt + vec3(0.0, v0 * sin(elev) * tt - 4.9 * tt * tt, 0.0);',
          '  c.y = max(c.y, 0.0);',
          '  vec3 dr = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);',
          '  float t = 0.011 + vie * 0.016;',
          '  vec3 p = c + (dr * position.x + up * position.y) * t;',
          '  vA = (1.0 - vie) * smoothstep(0.0, 0.05, vie) * uJet * step(0.001, c.y); vQ = position.xy * 2.0; vPos = p;',
          '  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);',
          '}'].join('\n'),
        fragmentShader: ENTETE + [
          'varying float vA; varying vec2 vQ; varying vec3 vPos;',
          'void main() {',
          '  float d = length(vQ); if (d > 1.0) discard;',
          '  vec3 v = normalize(vPos - cameraPosition);',
          '  float brille = pow(max(dot(-v, uSoleil), 0.0), 6.0);',
          '  vec3 c = (uCielC * 0.5 + uSoleilC * (0.12 + brille * 0.9)) * (1.0 - d * d) * vA * 0.32;',
          '  gl_FragColor = vec4(sortie(c), 1.0);',
          '}'].join('\n')
      });
      var m = new T.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 5;
      return { objet: m };
    })();
    scene.add(eau.objet);

    /* ---------------- les arbres des voisins (silhouettes tournées vers la caméra) ---------------- */
    var loin = (function () {
      var h = alea(3), A = [], B = [];
      function arbre(x, z, haut, cell) { A.push(x, 0, z, h()); B.push(haut * (cell === 1 ? 0.3 : 0.75), haut, cell, h()); }
      for (var i = 0; i < 40; i++) arbre(-15 - h() * 26, -40 + h() * 62, 8 + h() * 9, h() < 0.25 ? 1 : h() < 0.6 ? 2 : 0);
      for (i = 0; i < 40; i++) arbre(15 + h() * 26, -40 + h() * 62, 8 + h() * 9, h() < 0.25 ? 1 : h() < 0.6 ? 2 : 0);
      for (i = 0; i < 46; i++) arbre(-40 + h() * 80, -19 - h() * 30, 9 + h() * 10, h() < 0.2 ? 1 : h() < 0.6 ? 2 : 0);
      for (i = 0; i < 30; i++) arbre(-40 + h() * 80, 20 + h() * 22, 8 + h() * 8, h() < 0.2 ? 1 : h() < 0.6 ? 2 : 0);
      var geo = new T.InstancedBufferGeometry(), quad = new T.PlaneGeometry(1, 1).translate(0, 0.5, 0);
      geo.index = quad.index; geo.setAttribute('position', quad.attributes.position); geo.setAttribute('uv', quad.attributes.uv);
      geo.setAttribute('aA', new T.InstancedBufferAttribute(new Float32Array(A), 4));
      geo.setAttribute('aB', new T.InstancedBufferAttribute(new Float32Array(B), 4));
      geo.instanceCount = A.length / 4;
      var mat = new T.ShaderMaterial({
        uniforms: U, alphaToCoverage: A2C,
        vertexShader: ENTETE + [
          'attribute vec4 aA; attribute vec4 aB; uniform float uFeuilles;',
          'varying vec2 vUv; varying vec3 vPos; varying float vR; varying float vCell; varying vec3 vN;',
          'void main() {',
          '  vec3 dr = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]));',
          '  float cell = aB.z;',
          '  float nu = (cell > 1.5 && aB.w > uFeuilles + 0.15) ? 1.0 : 0.0;',
          '  float cc = cell > 1.5 ? (nu > 0.5 ? 2.0 : 3.0) : cell;',
          '  vec3 p = aA.xyz + dr * position.x * aB.x + vec3(0.0, position.y * aB.y, 0.0);',
          '  p.xz += vent(aA.xz, 0.5) * 0.02 * aB.y * position.y * position.y;',
          '  float u = uv.x; if (aA.w > 0.5) u = 1.0 - u;',
          '  vUv = vec2((cc + u) * 0.25, uv.y); vPos = p; vR = aB.w; vCell = cc;',
          '  vN = normalize(dr * position.x * 1.6 + vec3(0.0, position.y - 0.3, 0.0) + normalize(cameraPosition - aA.xyz) * 0.8);',
          '  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);',
          '}'].join('\n'),
        fragmentShader: ENTETE + [
          'uniform sampler2D tLoin; uniform float uA2C; uniform float uAutomne; uniform float uPrintemps;',
          'varying vec2 vUv; varying vec3 vPos; varying float vR; varying float vCell; varying vec3 vN;',
          'void main() {',
          '  vec4 t = texture2D(tLoin, vUv); float a = t.a;',
          '  if (uA2C > 0.5) { float w = max(fwidth(a), 1e-4); a = clamp((a - 0.5) / w + 0.5, 0.0, 1.0); if (a < 0.02) discard; } else if (a < 0.5) discard;',
          '  vec3 alb;',
          '  if (vCell > 0.5 && vCell < 1.5) alb = vec3(0.02, 0.05, 0.025);',
          '  else if (vCell > 1.5 && vCell < 2.5) alb = vec3(0.09, 0.075, 0.07);',
          '  else { vec3 ete = mix(vec3(0.04, 0.09, 0.025), vec3(0.07, 0.12, 0.03), vR); vec3 aut = mix(vec3(0.35, 0.18, 0.04), vec3(0.3, 0.25, 0.06), vR);',
          '    alb = mix(ete, aut, uAutomne * (vCell > 2.5 ? 1.0 : 0.6)); if (vCell < 0.5) alb = mix(alb, ete * 0.8, 0.5); }',
          '  alb *= 0.5 + t.r * 0.75;',
          '  vec3 v = normalize(vPos - cameraPosition);',
          '  vec3 c = eclairer(alb * 0.85, normalize(vN), v, 0.8, 0.4, 1.0, 0.3);',
          '  c = mix(c, uBrumeC * 0.9, 0.32);',
          '  gl_FragColor = vec4(sortie(brumer(c, vPos)), a);',
          '}'].join('\n')
      });
      var m = new T.Mesh(geo, mat); m.frustumCulled = false;
      return { objet: m };
    })();
    scene.add(loin.objet);

    /* ================================================================== la saison, la lumière */
    // clés : 0 printemps (mi-avril), 1 été (mi-juillet), 2 automne (mi-octobre), 3 hiver (mi-janvier)
    var SAISONS = [
      // (toutes les saisons gardent une lumière franche : soleil net, ciel clair, brume seulement au loin)
      { mil: [0.07, 0.18, 0.03], pointe: [0.2, 0.34, 0.07], givre: 0, feuilles: 0.9, automne: 0, printemps: 1, sol: 0, gram: [0.1, 0.26, 0.05], lav: 0.0, baies: 0.2, elev: 34, solC: [4.3, 3.95, 3.35], haut: [0.12, 0.3, 0.78], bas: [0.62, 0.74, 0.9], brume: 0.0035, nuages: 0.3, vent: 0.55 },
      { mil: [0.095, 0.18, 0.035], pointe: [0.27, 0.33, 0.09], givre: 0, feuilles: 1, automne: 0.05, printemps: 0, sol: 0, gram: [0.2, 0.3, 0.07], lav: 1, baies: 0.1, elev: 46, solC: [4.6, 4.15, 3.45], haut: [0.1, 0.3, 0.82], bas: [0.62, 0.75, 0.92], brume: 0.003, nuages: 0.22, vent: 0.45 },
      { mil: [0.1, 0.19, 0.04], pointe: [0.33, 0.37, 0.1], givre: 0, feuilles: 0.95, automne: 0.9, printemps: 0, sol: 0.55, gram: [0.55, 0.4, 0.16], lav: 0.1, baies: 0.9, elev: 26, solC: [4.6, 3.6, 2.5], haut: [0.14, 0.3, 0.7], bas: [0.75, 0.74, 0.74], brume: 0.004, nuages: 0.3, vent: 0.65 },
      { mil: [0.075, 0.16, 0.04], pointe: [0.26, 0.33, 0.11], givre: 0.16, feuilles: 0.8, automne: 1, printemps: 0, sol: 0.55, gram: [0.62, 0.45, 0.17], lav: 0, baies: 1, elev: 18, solC: [4.8, 3.6, 2.35], haut: [0.16, 0.33, 0.72], bas: [0.7, 0.76, 0.84], brume: 0.0035, nuages: 0.14, vent: 0.35 }
    ];
    var saisonCour = R.saison == null ? 3 : R.saison, saisonBut = saisonCour, dore = 0, doreBut = 0;
    function regleSaison(s, d) {
      s = ((s % 4) + 4) % 4;
      var i = Math.floor(s), f = s - i, a = SAISONS[i], b = SAISONS[(i + 1) % 4];
      f = f * f * (3 - 2 * f);
      function m(k) { return Array.isArray(a[k]) ? melA(a[k], b[k], f) : mel(a[k], b[k], f); }
      U.uHerbeMil.value.fromArray(m('mil')); U.uHerbePointe.value.fromArray(m('pointe'));
      U.uGivre.value = m('givre') * (1 - d); U.uFeuilles.value = m('feuilles'); U.uAutomne.value = m('automne'); U.uPrintemps.value = m('printemps');
      U.uFeuillesSol.value = m('sol'); U.uGraminee.value.fromArray(m('gram')); U.uLavande.value = m('lav'); U.uVent.value = m('vent');
      U.uBaies.value = m('baies');
      // le soleil vient de la gauche, un peu de face : la façade est éclairée, la haie et l'arbre portent de longues ombres sur la pelouse
      var elev = mel(m('elev'), 12, d) * PI / 180, az = 2.78 - d * 0.22;
      U.uSoleil.value.set(Math.cos(elev) * Math.cos(az), Math.sin(elev), Math.cos(elev) * Math.sin(az)).normalize();
      var sc = melA(m('solC'), [4.8, 3.1, 1.7], d);
      U.uSoleilC.value.fromArray(sc);
      var haut = melA(m('haut'), [0.16, 0.26, 0.55], d), bas = melA(m('bas'), [1.0, 0.76, 0.55], d);
      UC.uHaut.value.fromArray(haut); UC.uBas.value.fromArray(bas);
      UC.uHalo.value.fromArray(melA([1.1, 0.85, 0.55], [1.4, 0.75, 0.35], d));
      UC.uNuages.value = m('nuages'); UC.uNuageC.value.fromArray(melA([1.2, 1.16, 1.1], [1.3, 0.95, 0.7], d)); UC.uNuageO.value.fromArray(melA([0.62, 0.68, 0.8], [0.5, 0.42, 0.45], d));
      // les ombres prennent le bleu du ciel, sans griser
      U.uCielC.value.fromArray(melA(haut, bas, 0.35).map(function (v) { return v * 0.55; }));
      U.uSolC.value.fromArray(melA(m('mil'), [0.2, 0.12, 0.06], 0.3).map(function (v) { return v * 0.5; }));
      U.uBrumeC.value.fromArray(melA(bas, haut, 0.15).map(function (v) { return v * 0.9; })); U.uBrumeSoleil.value.fromArray(melA(bas, [1.4, 1.0, 0.6], 0.5));
      U.uBrumeD.value = mel(m('brume'), 0.003, d);
      U.uCouronneD.value = 0.25 + 0.65 * U.uFeuilles.value;
    }

    /* ================================================================== les états */
    var ETATS = ['taille', 'tonte', 'debrous', 'abattage', 'dessouch', 'elagage', 'cloture', 'terrasse', 'massif', 'arrosage'];
    var VIS = ['visHaie', 'visArbre', 'visMassif', 'visTerrasse', 'visCloture', 'visMort', 'vieille'];
    var UNIF = { taille: 'uTaille', tonte: 'uTonte', debrous: 'uDebrous', abattage: 'uAbattage', dessouch: 'uDessouch', elagage: 'uElagage', cloture: 'uCloture', terrasse: 'uTerrasse', massif: 'uMassif', arrosage: 'uArrosage',
      visHaie: 'uVisHaie', visArbre: 'uVisArbre', visMassif: 'uVisMassif', visTerrasse: 'uVisTerrasse', visCloture: 'uVisCloture', visMort: 'uVisMort', vieille: 'uVieille' };
    var but = {}, cour = {};
    ETATS.forEach(function (k) { but[k] = cour[k] = 1; });
    VIS.forEach(function (k) { but[k] = cour[k] = 1; });
    but.arrosage = cour.arrosage = 0; but.visMort = cour.visMort = 0; but.vieille = cour.vieille = 0;
    var vitesseEtat = 30;
    function appliquerEtats() {
      Object.keys(UNIF).forEach(function (k) { U[UNIF[k]].value = cour[k]; });
      var el = cour.elagage;
      U.uCoupe.value.set(lisse(0.0, 0.42, el), lisse(0.25, 0.65, el), lisse(0.5, 0.8, el), lisse(0.68, 1.0, el));
      U.uHaieH.value = (1.9 + (1 - cour.taille) * 0.3) * cour.visHaie;
      // les arroseurs crachent pendant l'étape, puis s'arrêtent
      U.uJet.value = lisse(0.08, 0.3, cour.arrosage) * (1 - lisse(0.97, 1.0, cour.arrosage)) + (jetForce || 0);
    }
    var jetForce = 0;

    /* ================================================================== la caméra */
    var POSES = {
      arrivee: [[0.4, 3.3, 11.2], [-0.2, 0.75, -1.5]],
      debroussaillage: [[-2.0, 1.75, 2.6], [-6.4, 0.45, 7.4]],
      abattage: [[-0.6, 1.9, 1.6], [-5.7, 1.9, -4.2]],
      dessouchage: [[-3.4, 1.15, -1.5], [-5.7, 0.15, -4.2]],
      elagage: [[-4.2, 1.7, 7.0], [3.0, 3.7, -1.6]],
      haies: [[-4.2, 1.55, 6.4], [-7.6, 1.0, -1.6]],
      cloture: [[2.0, 1.65, 6.8], [7.85, 0.85, -0.8]],
      terrasse: [[-2.8, 2.4, -2.0], [1.5, 0.1, -8.0]],
      massifs: [[2.6, 1.75, 6.4], [6.9, 0.35, 0.2]],
      tonte: [[3.4, 3.8, 10.4], [-0.8, 0.0, -1.6]],
      arrosage: [[-2.8, 2.2, 7.6], [0.6, 0.25, -1.0]],
      fin: [[-3.2, 6.4, 14.8], [0.6, 0.0, -2.2]],
      annee: [[-7.0, 4.4, 12.2], [1.0, 0.6, -2.4]],
      pratique: [[-1.0, 1.85, -8.0], [-2.2, 0.5, 6.0]],
      demande: [[-0.6, 16.5, 15.5], [0.2, 0.0, -0.3]]
    };
    var camPos = new V3().fromArray(POSES.arrivee[0]), camCible = new V3().fromArray(POSES.arrivee[1]);
    var butPos = camPos.clone(), butCible = camCible.clone();
    var vitesseCam = 6, ralentiJusqua = 0;
    var regard = { x: 0, y: 0 }, regCour = { x: 0, y: 0 }, _dirC = new V3(), _drC = new V3(), _upC = new V3(), _cibC = new V3(), _hautC = new V3(0, 1, 0);
    var cadre = { dx: 0, dy: 0 }, cadreCour = { dx: 0, dy: 0 };
    var W = 1, Hh = 1;
    function poseDe(nom) { return POSES[nom] || POSES.fin; }
    function mettre(pos, cible) { butPos.fromArray(pos); butCible.fromArray(cible); }

    /* l'histoire de l'accueil : t de 0 (arrivée) à n + 1 (le jardin fini), étapes = noms des prestations offertes */
    var histoireEtapes = [];
    function histoire(etapes, t) {
      histoireEtapes = etapes;
      var cles = ['arrivee'].concat(etapes).concat(['fin']);
      var n = cles.length - 1, tt = borne(t, 0, n + 2);
      var i = Math.min(Math.floor(tt), n), f = tt - i;
      var a = poseDe(cles[i]), b = poseDe(cles[Math.min(i + 1, n)]);
      if (i >= n) {
        // après le jardin fini : la caméra tourne lentement autour du jardin
        var ex = Math.min(tt - n, 2.5), ang = -ex * 0.16, c = new V3(0.6, 0, -2.2), p0 = new V3().fromArray(POSES.fin[0]).sub(c);
        var ca = Math.cos(ang), sa = Math.sin(ang);
        butPos.set(c.x + p0.x * ca - p0.z * sa, POSES.fin[0][1] - ex * 0.5, c.z + p0.x * sa + p0.z * ca);
        butCible.fromArray(POSES.fin[1]);
      } else {
        var e = eio(f);
        butPos.fromArray(melA(a[0], b[0], e)); butCible.fromArray(melA(a[1], b[1], e));
        // un léger arc, pour que le passage d'un coin à l'autre ne traverse ni la haie ni l'arbre
        butPos.y += Math.sin(f * PI) * 0.9;
      }
      // les états : chaque étape se fait pendant que son panneau passe
      var ordre = { debroussaillage: 'debrous', abattage: 'abattage', dessouchage: 'dessouch', elagage: 'elagage', haies: 'taille', cloture: 'cloture', terrasse: 'terrasse', massifs: 'massif', tonte: 'tonte', arrosage: 'arrosage' };
      etapes.forEach(function (nom, j) { var k = ordre[nom]; if (k) but[k] = nom === 'arrosage' ? borne((tt - j - 0.45) / 1.25, 0, 1) : lisse(j + 0.5, j + 1.38, tt); });
      vitesseEtat = 30;
    }

    /* ================================================================== la main : souris ou doigt */
    var main = { x: 0, y: 0, force: 0, vit: 0, dernier: 0, actif: false, px: null, py: null };
    var rc = new T.Raycaster(), plan = new T.Plane(new V3(0, 1, 0), -0.12), pt = new V3(), ndc = new T.Vector2();
    function toucher(cx, cy, fort) {
      var r = canvas.getBoundingClientRect();
      var x = (cx - r.left) / r.width * 2 - 1, y = -((cy - r.top) / r.height * 2 - 1);
      var dv = main.px == null ? 0 : Math.hypot(cx - main.px, cy - main.py);
      main.px = cx; main.py = cy;
      main.x = x; main.y = y; main.force = 1; main.vit = Math.min(1, main.vit + dv / 60); main.dernier = performance.now(); main.actif = true;
      ndc.set(x, y); rc.setFromCamera(ndc, camera);
      if (rc.ray.intersectPlane(plan, pt)) {
        var u = (pt.x + 9) / 18 * 256, v = (pt.z + 10) / 20 * 256;
        if (u > -20 && u < 276 && v > -20 && v < 276) {
          var dist = camera.position.distanceTo(pt), taille = (fort ? 30 : 25) * borne(dist / 8, 0.7, 2.0);
          var fa = borne(0.4 + dv / 40, 0.4, 0.95), gr = traceX.createRadialGradient(u, v, 0, u, v, taille / 2);
          gr.addColorStop(0, 'rgba(128,128,255,' + fa + ')'); gr.addColorStop(0.55, 'rgba(128,128,255,' + (fa * 0.75) + ')'); gr.addColorStop(1, 'rgba(128,128,255,0)');
          traceX.fillStyle = gr; traceX.beginPath(); traceX.arc(u, v, taille / 2, 0, PI * 2); traceX.fill();
          traceSale = 3;
        }
      }
    }
    var traceSale = 0;
    function relacher() { main.px = main.py = null; }

    /* ================================================================== rendu */
    var actif = true, raf = 0, dernier = performance.now(), temps = 0, prets = [], premiere = false, perdu = false;
    function redim() {
      W = canvas.clientWidth || window.innerWidth; Hh = canvas.clientHeight || window.innerHeight;
      renderer.setSize(W, Hh, false);
      camera.aspect = W / Hh;
      var asp = W / Hh;
      camera.fov = asp >= 1 ? 52 : Math.min(72, 2 * Math.atan(Math.tan(23 * PI / 180) * 1.25 / Math.max(asp, 0.45)) * 180 / PI);
      U.uAspect.value = asp;
      appliquerCadre();
    }
    function appliquerCadre() {
      camera.setViewOffset(W, Hh, -cadreCour.dx * W, -cadreCour.dy * Hh, W, Hh);
      camera.updateProjectionMatrix();
    }
    function image(now) {
      raf = requestAnimationFrame(image);
      if (!actif || perdu) { dernier = now; return; }
      var dt = Math.min(0.05, (now - dernier) / 1000); dernier = now; temps += dt;
      U.uTemps.value = temps;
      // la saison et la lumière dorée glissent
      var ks = 1 - Math.exp(-dt * 2.2);
      if (Math.abs(saisonBut - saisonCour) > 1e-4 || Math.abs(doreBut - dore) > 1e-4) {
        var ds = saisonBut - saisonCour; if (ds > 2) ds -= 4; if (ds < -2) ds += 4;
        saisonCour += ds * ks; dore += (doreBut - dore) * ks;
        regleSaison(saisonCour, dore);
      }
      // les états
      var ke = 1 - Math.exp(-dt * vitesseEtat);
      Object.keys(but).forEach(function (k) { cour[k] += (but[k] - cour[k]) * ke; });
      appliquerEtats();
      // la caméra
      var kc = 1 - Math.exp(-dt * (now < ralentiJusqua ? 1.6 : vitesseCam));
      camPos.lerp(butPos, kc); camCible.lerp(butCible, kc);
      var resp = Math.sin(temps * 0.21) * 0.06;
      regCour.x += (regard.x - regCour.x) * (1 - Math.exp(-dt * 2.2)); regCour.y += (regard.y - regCour.y) * (1 - Math.exp(-dt * 2.2));
      _dirC.copy(camCible).sub(camPos); var dC = _dirC.length(); _dirC.normalize();
      _drC.crossVectors(_dirC, _hautC).normalize(); _upC.crossVectors(_drC, _dirC);
      camera.position.set(camPos.x + resp, camPos.y + Math.sin(temps * 0.17) * 0.04, camPos.z).addScaledVector(_drC, -regCour.x * 0.35).addScaledVector(_upC, -regCour.y * 0.12);
      _cibC.copy(camCible).addScaledVector(_drC, regCour.x * dC * 0.16).addScaledVector(_upC, regCour.y * dC * 0.08);
      camera.lookAt(_cibC);
      cadreCour.dx += (cadre.dx - cadreCour.dx) * kc; cadreCour.dy += (cadre.dy - cadreCour.dy) * kc;
      appliquerCadre();
      // la main
      var depuis = (now - main.dernier) / 1000;
      main.force = main.actif ? Math.max(0, 1 - depuis * 1.5) : 0;
      main.vit *= Math.exp(-dt * 3);
      U.uMain.value.set(main.x, main.y, main.force, main.vit);
      if (traceSale > 0) {
        traceX.globalAlpha = 1 - Math.exp(-dt * 0.9);
        traceX.fillStyle = 'rgb(128,128,0)'; traceX.fillRect(0, 0, 256, 256); traceX.globalAlpha = 1;
        tTrace.needsUpdate = true;
        traceSale -= dt;
        if (traceSale <= 0) { traceX.fillStyle = 'rgb(128,128,0)'; traceX.fillRect(0, 0, 256, 256); tTrace.needsUpdate = true; }
      }
      renderer.render(scene, camera);
      if (!premiere) { premiere = true; prets.forEach(function (f) { try { f(); } catch (x) {} }); prets = []; }
    }
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); perdu = true; }, false);
    canvas.addEventListener('webglcontextrestored', function () { perdu = false; }, false);
    document.addEventListener('visibilitychange', function () { actif = !document.hidden; dernier = performance.now(); });

    regleSaison(saisonCour, dore);
    appliquerEtats();
    redim();
    try { renderer.compile(scene, camera); } catch (x) {}
    raf = requestAnimationFrame(image);

    return {
      etat: function (o, vite) { Object.keys(o).forEach(function (k) { if (k in but) but[k] = o[k]; }); vitesseEtat = vite || 3.5; },
      etatImmediat: function (o) { Object.keys(o).forEach(function (k) { if (k in but) { but[k] = cour[k] = o[k]; } }); appliquerEtats(); },
      jet: function (x) { jetForce = x; },
      saison: function (s, instant) { saisonBut = s; if (instant) { saisonCour = s; regleSaison(saisonCour, dore); } },
      dore: function (x, instant) { doreBut = x; if (instant) { dore = x; regleSaison(saisonCour, dore); } },
      camera: function (nom, instant, lent) {
        var p = typeof nom === 'string' ? poseDe(nom) : nom; mettre(p[0], p[1]);
        if (instant) { camPos.copy(butPos); camCible.copy(butCible); }
        if (lent) ralentiJusqua = performance.now() + 1800;
      },
      orbite: function (nom, ang, dh) {
        var p = poseDe(nom), c = new V3().fromArray(p[1]), o = new V3().fromArray(p[0]).sub(c);
        var ca = Math.cos(ang), sa = Math.sin(ang);
        butPos.set(c.x + o.x * ca - o.z * sa, p[0][1] + (dh || 0), c.z + o.x * sa + o.z * ca); butCible.copy(c);
      },
      histoire: histoire,
      lent: function () { ralentiJusqua = performance.now() + 1800; },
      cadrage: function (dx, dy) { cadre.dx = dx; cadre.dy = dy || 0; },
      toucher: toucher, relacher: relacher, trace: traceC,
      regard: function (x, y) { regard.x = borne(x, -1, 1); regard.y = borne(y, -1, 1); },
      pret: function (f) { if (premiere) f(); else prets.push(f); },
      actif: function (b) { actif = b; dernier = performance.now(); },
      redim: redim,
      pousse: function (x) { U.uPousse.value = x; },
      peinture: function (c) { U.uPeinture.value.set(c[0], c[1], c[2]); },
      infos: function () { return { herbe: herbe.n, cartes: cartes.n, couronne: couronne.n, fleurs: fleurs.n, triangles: renderer.info.render.triangles, appels: renderer.info.render.calls }; },
      detruire: function () { cancelAnimationFrame(raf); renderer.dispose(); }
    };
  }

  window.Jardin3D = { creer: creer };
})();
