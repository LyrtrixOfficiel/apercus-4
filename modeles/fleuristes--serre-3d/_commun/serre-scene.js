/* La serre : la scène 3D de la famille fleuristes--serre-3d (04/12/2026).
   Script classique (pas de module) : three.js r161 est chargé avant, en window.THREE (_commun/js/three.min.js).
   Tout est construit en code : la serre de verre et de fer, le sol de tomettes, les seaux de zinc, les fleurs (tiges,
   feuilles, pétales en géométrie procédurale), les plantes, la lumière d'un matin d'hiver. Aucune image, aucun modèle.
   Toutes les matières sont des ShaderMaterial écrits à la main et partagent un seul éclairage : le soleil bas (ou les
   lampes avant le jour), le ciel, l'ombre de la verrière calculée sans carte d'ombre (le rayon du soleil est suivi
   jusqu'au verre et l'on regarde s'il passe sur un fer), la brume intérieure éclairée en rayons.
   API : window.Serre3D.creer(canvas, reglages) rend { page(nom, instant), progres(p), cadrage(x), bouquet(fleurs, papier),
   actif(bool), redim(), detruire() } ou null si WebGL manque. */
(function () {
  'use strict';
  var T = window.THREE;
  if (!T) return;
  var V3 = T.Vector3, M4 = T.Matrix4, Qt = T.Quaternion, Col = T.Color;
  var PI = Math.PI;

  /* ---------------------------------------------------------------- outils */
  function alea(graine) {
    var s = graine >>> 0 || 1;
    return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function lisse(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function mel(a, b, t) { return a + (b - a) * t; }
  function c3(hex) { return new Col(hex); }            // r161 : la couleur hexa (sRGB) est convertie en linéaire
  function melC(a, b, t) { return a.clone().lerp(b, t); }
  function eio(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  /* Un paquet de géométrie fusionnée : position, normale, uv, aCouleur (vec3), aAux (vec2). */
  function Paquet() { this.pos = []; this.nor = []; this.uv = []; this.col = []; this.aux = []; this.idx = []; this.n = 0; }
  var _v = new V3(), _w = new V3(), _nm = new T.Matrix3();
  Paquet.prototype.geo = function (g, m, couleur, a0, a1) {
    var p = g.attributes.position, nn = g.attributes.normal, uv = g.attributes.uv, base = this.n;
    _nm.getNormalMatrix(m);
    for (var i = 0; i < p.count; i++) {
      _v.fromBufferAttribute(p, i).applyMatrix4(m); this.pos.push(_v.x, _v.y, _v.z);
      if (nn) { _w.fromBufferAttribute(nn, i).applyMatrix3(_nm).normalize(); this.nor.push(_w.x, _w.y, _w.z); } else this.nor.push(0, 1, 0);
      if (uv) this.uv.push(uv.getX(i), uv.getY(i)); else this.uv.push(0, 0);
      var c = typeof couleur === 'function' ? couleur(_v, i) : couleur;
      this.col.push(c.r, c.g, c.b); this.aux.push(a0 || 0, a1 || 0);
    }
    if (g.index) for (var j = 0; j < g.index.count; j++) this.idx.push(base + g.index.getX(j));
    else for (var k = 0; k < p.count; k++) this.idx.push(base + k);
    this.n += p.count;
    g.dispose();
  };
  Paquet.prototype.sommet = function (x, y, z, c, u, v, a0, a1, nx, ny, nz) {
    this.pos.push(x, y, z); this.nor.push(nx || 0, ny === undefined ? 1 : ny, nz || 0); this.uv.push(u || 0, v || 0);
    this.col.push(c.r, c.g, c.b); this.aux.push(a0 || 0, a1 || 0); return this.n++;
  };
  Paquet.prototype.fin = function (normales) {
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('aCouleur', new T.Float32BufferAttribute(this.col, 3));
    g.setAttribute('aAux', new T.Float32BufferAttribute(this.aux, 2));
    g.setIndex(this.idx);
    if (normales) g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  };

  /* une poutre (boîte) entre deux points, de section l x e */
  var _haut = new V3(0, 1, 0);
  function poutre(P, a, b, l, e, couleur, mat, rot) {
    var d = new V3().subVectors(b, a), long = d.length();
    var g = new T.BoxGeometry(l, long, e);
    var q = new Qt().setFromUnitVectors(_haut, d.clone().normalize());
    if (rot) q.multiply(new Qt().setFromAxisAngle(_haut, rot));
    var m = new M4().compose(new V3().addVectors(a, b).multiplyScalar(0.5), q, new V3(1, 1, 1));
    P.geo(g, m, couleur, mat, 0);
  }
  function boite(P, cx, cy, cz, sx, sy, sz, couleur, mat, ry) {
    var m = new M4().compose(new V3(cx, cy, cz), new Qt().setFromAxisAngle(_haut, ry || 0), new V3(1, 1, 1));
    P.geo(new T.BoxGeometry(sx, sy, sz), m, couleur, mat, 0);
  }
  function tour(P, profil, segs, x, y, z, couleur, mat, ech) {
    var g = new T.LatheGeometry(profil.map(function (p) { return new T.Vector2(p[0], p[1]); }), segs);
    var e = ech || 1;
    P.geo(g, new M4().compose(new V3(x, y, z), new Qt(), new V3(e, e, e)), couleur, mat, 0);
  }

  /* ---------------------------------------------------------------- les dimensions de la serre (aussi dans le GLSL) */
  var SW = 3.6, SH = 3.0, SR = 2.3, SL = 7.0, SB = 0.6, PAS_MUR = 1.0, PAS_TRAV = 1.2, PAS_ARC = 1.4, PAS_PIG = 0.9;
  function yToit(x) { var k = 1 - (x * x) / (SW * SW); return SH + SR * Math.sqrt(Math.max(0, k)); }

  /* ---------------------------------------------------------------- GLSL partagé */
  var GLSL_COMMUN = [
    'uniform vec3 uSoleil; uniform vec3 uSoleilCol; uniform vec3 uCielCol; uniform vec3 uSolCol;',
    'uniform vec3 uBrume; uniform vec3 uBrumeSoleil; uniform float uBrumeDens; uniform float uFlou;',
    'uniform float uLampe; uniform vec3 uLampeCol; uniform vec3 uLampes[4]; uniform float uTemps; uniform float uExpo;',
    'uniform vec3 uHorizon; uniform vec3 uZenith; uniform vec3 uLueur; uniform float uDehorsDens;',
    '#define SW ' + SW.toFixed(2), '#define SH ' + SH.toFixed(2), '#define SR ' + SR.toFixed(2), '#define SL ' + SL.toFixed(2), '#define SB ' + SB.toFixed(2), '#define PI 3.14159265',
    '#define PAS_MUR ' + PAS_MUR.toFixed(2), '#define PAS_TRAV ' + PAS_TRAV.toFixed(2), '#define PAS_ARC ' + PAS_ARC.toFixed(2), '#define PAS_PIG ' + PAS_PIG.toFixed(2),
    'float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
    'float h11(float x){ return fract(sin(x * 91.3458) * 47453.5453); }',
    'float bruit(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);',
    '  return mix(mix(h21(i), h21(i+vec2(1.0,0.0)), u.x), mix(h21(i+vec2(0.0,1.0)), h21(i+vec2(1.0,1.0)), u.x), u.y); }',
    'float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * bruit(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; } return s; }',
    'float barre(float x, float pas, float demi, float flou){ float d = abs(fract(x / pas + 0.5) - 0.5) * pas; return 1.0 - smoothstep(demi - flou, demi + flou, d); }',
    /* L'ombre de la verrière : le rayon vers le soleil sort par le mur, le toit ou le pignon ; passe-t-il sur un fer ? */
    'float ombreVerriere(vec3 p){',
    '  vec3 s = uSoleil;',
    '  if (s.y < 0.02) return 0.0;',
    '  if (abs(p.x) > SW + 0.05 || abs(p.z) > SL + 0.05 || p.y > SH + SR + 0.1) {',
    '    vec3 inv = 1.0 / (s + vec3(1e-5));',
    '    vec3 t1 = (vec3(-SW, -1.0, -SL) - p) * inv, t2 = (vec3(SW, SH + SR, SL) - p) * inv;',
    '    vec3 tmn = min(t1, t2), tmx = max(t1, t2);',
    '    float te = max(max(tmn.x, tmn.y), tmn.z), ts = min(min(tmx.x, tmx.y), tmx.z);',
    '    if (te > 0.0 && te < ts) { vec3 e = p + s * te; float yt = SH + SR * sqrt(max(0.0, 1.0 - e.x * e.x / (SW * SW)));',
    '      if (e.y < SB) return 0.08; if (e.y < yt) return 0.62; }',
    '    return 1.0;',
    '  }',
    '  float tx = abs(s.x) > 1e-4 ? ((s.x > 0.0 ? SW : -SW) - p.x) / s.x : 1e9;',
    '  float tz = abs(s.z) > 1e-4 ? ((s.z > 0.0 ? SL : -SL) - p.z) / s.z : 1e9;',
    '  float ia = 1.0 / (SW * SW), ib = 1.0 / (SR * SR), dy = p.y - SH;',
    '  float a = s.x*s.x*ia + s.y*s.y*ib, b = 2.0*(p.x*s.x*ia + dy*s.y*ib), c = p.x*p.x*ia + dy*dy*ib - 1.0;',
    '  float tr = (-b + sqrt(max(b*b - 4.0*a*c, 0.0))) / (2.0 * a);',
    '  float yx = p.y + s.y * tx;',
    '  bool mur = yx <= SH;',
    '  float tm = mur ? tx : tr;',
    '  float t = min(tm, tz);',
    '  vec3 h = p + s * t;',
    '  float f = uFlou + t * (0.007 + uFlou * 0.4);',
    '  float b0;',
    '  if (tz < tm) { b0 = max(barre(h.x, PAS_PIG, 0.032, f), barre(h.y - SB, PAS_TRAV, 0.03, f)); }',
    '  else if (mur) { b0 = max(barre(h.z, PAS_MUR, 0.032, f), barre(h.y - SB, PAS_TRAV, 0.03, f)); }',
    '  else { float phi = atan((h.y - SH) / SR, h.x / SW); b0 = max(barre(h.z, PAS_ARC, 0.036, f), barre(phi, PI / 12.0, 0.012, f / 3.0)); }',
    '  float sous = smoothstep(SB - 0.02 - f * 2.0, SB + 0.02 + f * 2.0, h.y);',
    '  return sous * (1.0 - 0.88 * b0);',
    '}',
    'vec3 eclairer(vec3 alb, vec3 N, vec3 V, vec3 P, float transl, float spec, float brill){',
    '  float sh = ombreVerriere(P);',
    '  float ndl = dot(N, uSoleil);',
    '  float occ = 0.5 + 0.5 * clamp(P.y / 1.1, 0.0, 1.0);',
    '  vec3 amb = mix(uSolCol, uCielCol, N.y * 0.5 + 0.5) * occ * 0.72;',
    '  vec3 c = alb * (uSoleilCol * max(ndl, 0.0) * sh + amb);',
    '  float dos = pow(max(dot(-V, uSoleil), 0.0), 3.0);',
    '  c += alb * uSoleilCol * transl * (dos * 1.3 + max(-ndl, 0.0) * 0.55) * sh;',
    '  vec3 H = normalize(uSoleil + V);',
    '  c += uSoleilCol * spec * pow(max(dot(N, H), 0.0), brill) * sh * step(0.0, ndl);',
    '  for (int i = 0; i < 4; i++){',
    '    vec3 L = uLampes[i] - P; float d2 = dot(L, L); L *= inversesqrt(d2);',
    '    float ll = (max(dot(N, L), 0.0) * 0.85 + 0.15 + transl * 0.35) / (1.0 + d2 * 1.6);',
    '    c += alb * uLampeCol * ll * uLampe;',
    '    c += uLampeCol * uLampe * spec * 0.4 * pow(max(dot(N, normalize(L + V)), 0.0), brill) / (1.0 + d2 * 2.0);',
    '  }',
    '  return c;',
    '}',
    /* la brume intérieure, éclairée là où passe le soleil : quelques pas le long du regard, l'ombre de la verrière à chacun */
    'vec3 brumer(vec3 c, vec3 pw){',
    '  vec3 v = pw - cameraPosition; float dist = length(v); vec3 d = v / max(dist, 1e-3);',
    '  bool dedans = abs(cameraPosition.x) < SW && abs(cameraPosition.z) < SL;',
    '  float dens = dedans ? uBrumeDens : uDehorsDens;',
    '  float f = 1.0 - exp(-dist * dens);',
    '  float sd = pow(max(dot(d, uSoleil), 0.0), 6.0);',
    '  float r = 0.55;',
    '  #if RAYONS > 0',
    '  if (dedans && uSoleil.y > 0.02) {',
    '    float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));',
    '    float lm = min(dist, 12.0); float acc = 0.0;',
    '    for (int i = 0; i < RAYONS; i++){ float t = (float(i) + j) / float(RAYONS) * lm; acc += ombreVerriere(cameraPosition + d * t); }',
    '    r = acc / float(RAYONS);',
    '  }',
    '  #endif',
    '  vec3 col = uBrume + uBrumeSoleil * (0.2 + 1.5 * sd) * r;',
    '  col += uLampeCol * uLampe * 0.05;',
    '  return mix(c, col, f);',
    '}',
    'vec3 cielDir(vec3 d){',
    '  float h = d.y;',
    '  vec3 c = mix(uHorizon, uZenith, pow(smoothstep(-0.02, 0.75, h), 0.65));',
    '  vec3 s = normalize(vec3(uSoleil.x, max(uSoleil.y, 0.03), uSoleil.z));',
    '  float g = max(dot(d, s), 0.0);',
    '  c += uLueur * (pow(g, 5.0) * 0.55 + pow(g, 40.0) * 0.6) * (1.0 - smoothstep(0.0, 0.5, h) * 0.5);',
    '  c += uSoleilCol * pow(g, 900.0) * 3.0 * step(0.0, uSoleil.y);',
    '  return c;',
    '}',
    'vec3 sortie(vec3 c){',
    '  c *= uExpo;',
    '  c = clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0);',
    '  c = pow(c, vec3(1.0 / 2.2));',
    '  return c + (h21(gl_FragCoord.xy) - 0.5) / 255.0;',
    '}'
  ].join('\n');

  var VERT_COMMUN = [
    'attribute vec3 aCouleur; attribute vec2 aAux;',
    'varying vec3 vPw; varying vec3 vN; varying vec3 vCol; varying vec2 vUv; varying vec2 vAux;',
    'void main(){',
    '  vec4 pw = modelMatrix * vec4(position, 1.0);',
    '  vPw = pw.xyz; vN = normalize(mat3(modelMatrix) * normal); vCol = aCouleur; vUv = uv; vAux = aAux;',
    '  gl_Position = projectionMatrix * viewMatrix * pw;',
    '}'
  ].join('\n');

  /* le décor : une seule matière, choisie par aAux.x (0 peint, 1 bois, 2 zinc, 3 terre cuite, 4 brique, 5 pierre,
     6 papier, 7 terreau, 8 ampoule, 9 marbre, 10 fer brut) */
  var FRAG_DECOR = [
    'varying vec3 vPw; varying vec3 vN; varying vec3 vCol; varying vec2 vUv; varying vec2 vAux;',
    'void main(){',
    '  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;',
    '  vec3 V = normalize(cameraPosition - vPw);',
    '  vec3 alb = vCol; float m = floor(vAux.x + 0.5); float spec = 0.08, brill = 24.0, transl = 0.0;',
    '  vec3 p = vPw;',
    '  if (m < 0.5) { spec = 0.22; brill = 40.0; alb *= 0.92 + 0.08 * bruit(p.xz * 3.0 + p.y * 5.0); }',
    '  else if (m < 1.5) { vec3 a = abs(N); vec2 q = a.y > 0.5 ? p.xz : (a.x > 0.5 ? p.zy : p.xy);',
    '    float fil = fbm(vec2(q.x * 1.3, q.y * 34.0)) ; float fil2 = bruit(vec2(q.x * 0.6, q.y * 90.0));',
    '    alb *= 0.62 + 0.55 * fil + 0.12 * fil2; spec = 0.06; }',
    '  else if (m < 2.5) { float pail = bruit(p.xz * 9.0 + p.y * 11.0); alb *= 0.82 + 0.25 * pail; spec = 0.5; brill = 18.0; }',
    '  else if (m < 3.5) { float t = fbm(p.xz * 7.0 + p.y * 9.0); alb *= 0.84 + 0.26 * t; float sel = smoothstep(0.62, 0.8, fbm(p.xz * 3.0 + p.y * 4.0 + 7.0));',
    '    alb = mix(alb, vec3(0.62, 0.58, 0.52), sel * 0.55); }',
    '  else if (m < 4.5) { vec2 q = abs(N.x) > 0.5 ? p.zy : p.xy; float rang = floor(q.y / 0.075); float dec = mod(rang, 2.0) * 0.11;',
    '    vec2 cell = vec2((q.x + dec) / 0.22, q.y / 0.075); vec2 fc = fract(cell); float joint = step(fc.x, 0.035) + step(fc.y, 0.09);',
    '    vec3 b = vCol * (0.8 + 0.35 * h21(floor(cell))) * (0.9 + 0.15 * bruit(q * 20.0));',
    '    alb = mix(b, vec3(0.3, 0.28, 0.26), clamp(joint, 0.0, 1.0) * 0.85); }',
    '  else if (m < 5.5) { alb *= 0.88 + 0.16 * fbm(p.xz * 4.0 + p.y * 6.0); }',
    '  else if (m < 6.5) { alb *= 0.9 + 0.12 * bruit(vUv * 60.0); transl = 0.25; }',
    '  else if (m < 7.5) { alb *= 0.7 + 0.4 * bruit(p.xz * 60.0); }',
    '  else if (m < 8.5) { gl_FragColor = vec4(sortie(vCol * (0.3 + uLampe * 6.0)), 1.0); return; }',
    '  else if (m < 9.5) { float vein = smoothstep(0.02, 0.0, abs(fbm(p.xz * 3.0) - 0.5)) * 0.25; alb *= 1.0 - vein; spec = 0.35; brill = 60.0; }',
    '  else { spec = 0.12; }',
    '  vec3 c = eclairer(alb, N, V, vPw, transl, spec, brill);',
    '  c = brumer(c, vPw);',
    '  gl_FragColor = vec4(sortie(c), 1.0);',
    '}'
  ].join('\n');

  /* le végétal : pétales, feuilles, tiges ; aAux.x = translucidité, aAux.y = brillant */
  var FRAG_VEGETAL = [
    'varying vec3 vPw; varying vec3 vN; varying vec3 vCol; varying vec2 vUv; varying vec2 vAux;',
    'void main(){',
    '  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;',
    '  vec3 V = normalize(cameraPosition - vPw);',
    '  vec3 alb = vCol * (0.93 + 0.1 * bruit(vPw.xy * 180.0 + vPw.z * 90.0));',
    '  float fr = pow(1.0 - max(dot(N, V), 0.0), 3.0);',
    '  vec3 c = eclairer(alb, N, V, vPw, vAux.x, 0.05 + vAux.y, 16.0 + vAux.y * 60.0);',
    '  c += alb * uCielCol * fr * 0.25;',
    '  c = brumer(c, vPw);',
    '  gl_FragColor = vec4(sortie(c), 1.0);',
    '}'
  ].join('\n');

  /* le sol de tomettes (hexagonales), l'ombre de la verrière dessus, l'ombre douce sous les objets */
  var FRAG_SOL = [
    'varying vec3 vPw; varying vec3 vN; varying vec3 vCol; varying vec2 vUv; varying vec2 vAux;',
    'uniform vec4 uOcc[28];',
    'vec4 hexa(vec2 p){ vec2 r = vec2(1.0, 1.7320508); vec2 h = r * 0.5;',
    '  vec2 a = mod(p, r) - h; vec2 b = mod(p - h, r) - h; vec2 g = dot(a, a) < dot(b, b) ? a : b;',
    '  vec2 id = p - g; vec2 q = abs(g); float bord = 0.5 - max(dot(q, normalize(r)), q.x); return vec4(bord, id, 0.0); }',
    'void main(){',
    '  vec3 p = vPw; vec3 N = vec3(0.0, 1.0, 0.0); vec3 V = normalize(cameraPosition - p);',
    '  vec4 hx = hexa(p.xz / 0.105);',
    '  float t = h21(hx.yz * 0.37);',
    '  vec3 alb = mix(vec3(0.42, 0.13, 0.07), vec3(0.62, 0.25, 0.12), t);',
    '  alb = mix(alb, vec3(0.3, 0.1, 0.06), step(0.88, h21(hx.yz + 3.1)) * 0.6);',
    '  alb *= 0.86 + 0.2 * fbm(p.xz * 9.0);',
    '  float usure = smoothstep(0.45, 0.85, fbm(p.xz * 1.3 + 4.0)) * (1.0 - smoothstep(0.6, 1.6, abs(p.x)));',
    '  alb = mix(alb, alb * 1.25 + 0.03, usure * 0.5);',
    '  float joint = 1.0 - smoothstep(0.015, 0.045, hx.x);',
    '  alb = mix(alb, vec3(0.5, 0.46, 0.42), joint);',
    '  float occ = 1.0;',
    '  for (int i = 0; i < 28; i++){ vec4 o = uOcc[i]; if (o.z <= 0.0) continue; float d = length(p.xz - o.xy) / o.z; occ *= 1.0 - o.w * (1.0 - smoothstep(0.55, 1.35, d)); }',
    '  vec3 c = eclairer(alb, N, V, p, 0.0, 0.0, 30.0);',
    '  c *= occ;',
    '  vec3 R = reflect(-V, N); float cire = (1.0 - joint) * 0.08 * (0.6 + 0.4 * fbm(p.xz * 4.0));',
    '  c += uSoleilCol * cire * pow(max(dot(R, uSoleil), 0.0), 60.0) * ombreVerriere(p) * 3.0;',
    '  c += cielDir(R) * cire * 0.35;',
    '  c = brumer(c, p);',
    '  gl_FragColor = vec4(sortie(c), 1.0);',
    '}'
  ].join('\n');

  /* dehors : pelouse givrée, allée de gravier, brume qui monte au loin */
  var FRAG_DEHORS = [
    'varying vec3 vPw; varying vec3 vN; varying vec3 vCol; varying vec2 vUv; varying vec2 vAux;',
    'uniform float uGivre; uniform vec4 uOcc[28];',
    'void main(){',
    '  vec3 p = vPw; vec3 N = vec3(0.0, 1.0, 0.0); vec3 V = normalize(cameraPosition - p);',
    '  float n1 = fbm(p.xz * 0.7), n2 = bruit(p.xz * 26.0), n3 = bruit(p.xz * 90.0);',
    '  vec3 herbe = mix(vec3(0.07, 0.1, 0.06), vec3(0.16, 0.19, 0.11), n1) * (0.7 + 0.5 * n2);',
    '  float givre = clamp(uGivre * (0.55 + 0.6 * n1) * (0.6 + 0.5 * n3), 0.0, 1.0);',
    '  vec3 alb = mix(herbe, vec3(0.62, 0.67, 0.72), givre * 0.62);',
    '  float allee = 1.0 - smoothstep(0.95, 1.15, abs(p.x - sin(p.z * 0.12) * 0.3)) ;',
    '  allee *= step(SL - 0.2, p.z);',
    '  vec3 gravier = vec3(0.52, 0.49, 0.45) * (0.75 + 0.45 * bruit(p.xz * 70.0));',
    '  alb = mix(alb, mix(gravier, vec3(0.8, 0.83, 0.86), uGivre * 0.35), allee);',
    '  float occ = 1.0;',
    '  for (int i = 0; i < 28; i++){ vec4 o = uOcc[i]; if (o.z <= 0.0) continue; float d = length(p.xz - o.xy) / o.z; occ *= 1.0 - o.w * (1.0 - smoothstep(0.55, 1.35, d)); }',
    '  vec3 c = eclairer(alb, N, V, p, 0.0, 0.0, 30.0) * occ;',
    '  float eclat = step(0.985, h21(floor(p.xz * 90.0))) * givre * (1.0 - allee);',
    '  c += uSoleilCol * eclat * pow(max(dot(reflect(-V, N), uSoleil), 0.0), 3.0) * 2.0;',
    '  float d = length(p - cameraPosition);',
    '  float f = 1.0 - exp(-d * uDehorsDens);',
    '  vec3 brume = cielDir(normalize(vec3(p.x - cameraPosition.x, 0.02, p.z - cameraPosition.z)));',
    '  c = mix(c, brume, f);',
    '  gl_FragColor = vec4(sortie(c), 1.0);',
    '}'
  ].join('\n');

  var FRAG_CIEL = [
    'varying vec3 vPw;',
    'void main(){ vec3 d = normalize(vPw - cameraPosition); vec3 c = cielDir(d);',
    '  c += vec3(0.02) * fbm(vec2(atan(d.z, d.x) * 6.0, d.y * 18.0) + uTemps * 0.01) * smoothstep(0.0, 0.3, d.y);',
    '  gl_FragColor = vec4(sortie(c), 1.0); }'
  ].join('\n');

  /* le verre : buée, coulures, givre au pied des carreaux, reflet ; la lumière du dehors passe à travers la buée */
  var FRAG_VERRE = [
    'varying vec3 vPw; varying vec3 vN; varying vec3 vCol; varying vec2 vUv; varying vec2 vAux;',
    'uniform float uBuee; uniform float uGivre;',
    'void main(){',
    '  vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vPw); if (dot(N, V) < 0.0) N = -N;',
    '  vec3 Tg = abs(N.y) < 0.95 ? normalize(cross(vec3(0.0, 1.0, 0.0), N)) : vec3(1.0, 0.0, 0.0);',
    '  vec2 q = vec2(dot(vPw, Tg), vPw.y);',
    '  float bas = 1.0 - smoothstep(0.7, 3.4, vPw.y);',
    '  float m = fbm(q * 1.6 + 3.0) * 0.75 + fbm(q * 6.0) * 0.25;',
    '  float buee = smoothstep(0.32, 0.72, m * 0.85 + bas * 0.42) * uBuee;',
    /* coulures : quelques colonnes où une goutte a glissé et dégagé la buée */
    '  float colx = q.x * 22.0; float ci = floor(colx); float r = h11(ci * 1.7 + 0.3);',
    '  float y0 = SB + 0.3 + h11(ci * 3.1) * 2.6; float x0 = (ci + 0.5 + (h11(ci * 5.3) - 0.5) * 0.5) / 22.0;',
    '  float ondule = sin(q.y * 9.0 + ci) * 0.0025;',
    '  float larg = 0.0035 + 0.0025 * h11(ci * 7.7);',
    '  float aa = max(fwidth(q.x) * 0.8, 0.0008);',
    '  float trace = step(0.72, r) * (1.0 - smoothstep(larg - aa, larg + aa, abs(q.x - x0 - ondule))) * step(q.y, y0) * smoothstep(SB, SB + 0.4, q.y);',
    '  float goutte = step(0.72, r) * (1.0 - smoothstep(larg * 1.6 - aa, larg * 1.6 + aa, length(vec2(q.x - x0 - ondule, (q.y - y0) * 0.8))));',
    '  float proche = 1.0 - smoothstep(2.5, 7.0, length(cameraPosition - vPw));',
    '  buee *= 1.0 - (trace * 0.85) * proche;',
    /* le givre en plumes, au pied de chaque carreau et dans les coins */
    '  vec2 cel = vec2(abs(N.x) > 0.5 ? vPw.z : vPw.x, vPw.y - SB);',
    '  vec2 dp = vec2(abs(N.x) > 0.5 ? PAS_MUR : PAS_PIG, PAS_TRAV);',
    '  vec2 fc = fract(cel / dp) * dp; vec2 bord = min(fc, dp - fc);',
    '  float pied = fc.y; float coin = min(bord.x, bord.y);',
    '  float plume = 1.0 - abs(fbm(q * 14.0) * 2.0 - 1.0); plume = pow(plume, 3.0);',
    '  float givre = uGivre * smoothstep(0.0, 1.0, (0.2 - min(pied * 0.8, coin * 1.4) + plume * 0.14 - fbm(q * 3.0) * 0.08) * 7.0);',
    '  givre *= step(abs(N.y), 0.9) * step(vPw.y, SH + 0.05);',
    '  vec3 dir = -V;',
    '  vec3 dehors = cielDir(normalize(vec3(dir.x, max(dir.y, -0.05) + 0.03, dir.z)));',
    '  float lueur = pow(max(dot(dir, uSoleil), 0.0), 3.0);',
    '  vec3 lait = uCielCol * 1.15 + uSoleilCol * (0.08 + 0.85 * lueur) * step(0.0, uSoleil.y) + uLampeCol * uLampe * 0.3;',
    '  vec3 c = mix(dehors, lait, buee);',
    '  float a = mix(0.07, 0.8, buee);',
    '  vec3 blanc = vec3(0.9, 0.93, 0.97) * (uCielCol * 1.4 + uSoleilCol * (0.15 + lueur * 0.6)) + uLampeCol * uLampe * 0.1;',
    '  c = mix(c, blanc, givre); a = max(a, givre * 0.92);',
    '  float F = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);',
    '  vec3 R = reflect(-V, N);',
    '  c += cielDir(R) * F * 0.6; a = clamp(a + F * 0.35, 0.0, 0.95);',
    '  c += uSoleilCol * goutte * proche * 0.6 * lueur;',
    '  gl_FragColor = vec4(sortie(c), a);',
    '}'
  ].join('\n');

  /* les lettres dorées sur la vitre, l'ardoise : une toile dessinée en code */
  var FRAG_TOILE = [
    'varying vec3 vPw; varying vec3 vN; varying vec3 vCol; varying vec2 vUv; varying vec2 vAux;',
    'uniform sampler2D uTex; uniform float uOr;',
    'void main(){',
    '  vec4 t = texture2D(uTex, vUv); if (t.a < 0.04) discard;',
    '  vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vPw); if (dot(N, V) < 0.0) N = -N;',
    '  vec3 alb = t.rgb; vec3 c;',
    '  if (uOr > 0.5) {',
    '    vec3 R = reflect(-V, N); vec3 env = cielDir(R);',
    '    float bril = 0.6 + 0.4 * bruit(vPw.xy * 30.0);',
    '    c = alb * (env * 1.3 + uSoleilCol * 0.35 * ombreVerriere(vPw) + uLampeCol * uLampe * 0.5) * bril;',
    '    c += uSoleilCol * pow(max(dot(N, normalize(uSoleil + V)), 0.0), 30.0) * alb * 1.5;',
    '  } else { c = eclairer(alb, N, V, vPw, 0.0, 0.03, 10.0); }',
    '  c = brumer(c, vPw);',
    '  gl_FragColor = vec4(sortie(c), t.a);',
    '}'
  ].join('\n');

  /* les arbres au loin, dans la brume : silhouettes dessinées en code, toujours tournées vers nous */
  var VERT_ARBRE = [
    'attribute vec3 aCouleur; attribute vec2 aAux;',
    'varying vec3 vPw; varying vec2 vUv; varying float vSens;',
    'void main(){',
    '  vec3 c = aCouleur; vec3 dc = cameraPosition - c; vec3 dr = normalize(vec3(dc.z, 0.0, -dc.x));',
    '  vec3 pw = c + dr * position.x * aAux.x + vec3(0.0, position.y * aAux.y, 0.0);',
    '  vPw = pw; vUv = uv; vSens = sign(sin(c.x * 3.1 + c.z));',
    '  gl_Position = projectionMatrix * viewMatrix * vec4(pw, 1.0);',
    '}'
  ].join('\n');
  var FRAG_ARBRE = [
    'varying vec3 vPw; varying vec2 vUv; varying float vSens;',
    'uniform sampler2D uTex;',
    'void main(){',
    '  vec2 uv = vUv; if (vSens < 0.0) uv.x = 1.0 - uv.x;',
    '  vec4 t = texture2D(uTex, uv); if (t.a < 0.3) discard;',
    '  float d = length(vPw - cameraPosition);',
    '  vec3 brume = cielDir(normalize(vec3(vPw.x - cameraPosition.x, 0.04 + vPw.y * 0.004, vPw.z - cameraPosition.z)));',
    '  vec3 c = mix(uSolCol * 0.25 + vec3(0.02), brume, 1.0 - exp(-d * uDehorsDens * 1.25));',
    '  gl_FragColor = vec4(sortie(c), 1.0);',
    '}'
  ].join('\n');

  /* ---------------------------------------------------------------- ambiances (l'heure du matin d'hiver) */
  var AMBIANCES = {
    'avant-jour': { elev: -6, az: 2.1, soleil: [1.0, 0.7, 0.5], forceSol: 0, ciel: '#1a2640', sol: '#2a2420', horizon: '#3e4a72', zenith: '#0b1226', lueur: '#6a4f6e',
      brume: '#141c2c', brumeSoleil: '#000000', dens: 0.025, dehors: 0.014, lampe: 1.3, lampeCol: [1.0, 0.66, 0.34], fer: '#1c2126', flou: 0.02, buee: 0.8, givre: 0.9, expo: 1.45 },
    'aube': { elev: 8, az: 2.0, soleil: [1.0, 0.6, 0.4], forceSol: 3.6, ciel: '#6a7a9c', sol: '#6a4c40', horizon: '#eeb497', zenith: '#6f84ac', lueur: '#f79a72',
      brume: '#a99aa0', brumeSoleil: '#ff9566', dens: 0.022, dehors: 0.016, lampe: 0.4, lampeCol: [1.0, 0.7, 0.42], fer: '#3a5249', flou: 0.004, buee: 0.7, givre: 0.8, expo: 1.0 },
    'givre': { elev: 13, az: 2.1, soleil: [1.0, 0.9, 0.78], forceSol: 3.2, ciel: '#7d94b0', sol: '#7a6458', horizon: '#d5dee7', zenith: '#7591b4', lueur: '#fff0dc',
      brume: '#b8c4cf', brumeSoleil: '#fff1dc', dens: 0.02, dehors: 0.014, lampe: 0.15, lampeCol: [1.0, 0.78, 0.5], fer: '#e9e6de', flou: 0.004, buee: 0.65, givre: 1.0, expo: 0.95 },
    'soleil-bas': { elev: 16, az: 2.2, soleil: [1.0, 0.8, 0.56], forceSol: 3.8, ciel: '#8396aa', sol: '#7c5c46', horizon: '#ecd5ad', zenith: '#8aa2bc', lueur: '#ffcf8a',
      brume: '#c4b8a2', brumeSoleil: '#ffc87c', dens: 0.02, dehors: 0.013, lampe: 0.1, lampeCol: [1.0, 0.75, 0.45], fer: '#23272a', flou: 0.003, buee: 0.55, givre: 0.55, expo: 0.95 },
    'brume': { elev: 11, az: 2.1, soleil: [1.0, 0.94, 0.86], forceSol: 1.2, ciel: '#97a1a8', sol: '#5d524a', horizon: '#ccd1d1', zenith: '#a2acb2', lueur: '#efe6da',
      brume: '#b9bfbf', brumeSoleil: '#e8e0d4', dens: 0.032, dehors: 0.026, lampe: 0.6, lampeCol: [1.0, 0.72, 0.44], fer: '#344a40', flou: 0.05, buee: 0.85, givre: 0.7, expo: 1.15 }
  };

  /* ---------------------------------------------------------------- les fleurs */
  /* Un pétale (ou une feuille) : une bande qui part du centre le long de +X, s'élève de th0, se courbe (curl) et se
     recourbe (recourbe) ; elle se creuse en travers (creux), se plie au milieu (pli) et ondule au bord (ondule). */
  function petale(P, m, o, cBase, cPointe, a0, a1, h) {
    var nu = o.nu || 6, nv = o.nv || 4, L = o.L, W = o.W;
    var cx = [0], cy = [0], th = [], x = 0, y = 0, i, j;
    for (i = 0; i <= nu; i++) {
      var u = i / nu, t = o.th0 + (o.curl || 0) * u + (o.recourbe || 0) * u * u;
      th.push(t);
      if (i < nu) { var tm = o.th0 + (o.curl || 0) * (u + 0.5 / nu) + (o.recourbe || 0) * Math.pow(u + 0.5 / nu, 2); x += Math.cos(tm) * L / nu; y += Math.sin(tm) * L / nu; cx.push(x); cy.push(y); }
    }
    var base = P.n, cc = new Col(), sem = (h || 0) * 13.7;
    for (i = 0; i <= nu; i++) {
      var uu = i / nu, w = W * 0.5 * o.forme(uu), nx = -Math.sin(th[i]), ny = Math.cos(th[i]);
      for (j = 0; j <= nv; j++) {
        var vv = -1 + 2 * j / nv, z = vv * w;
        var off = (o.creux || 0) * vv * vv * w - (o.pli || 0) * Math.abs(vv) * w + (o.ondule || 0) * Math.sin(vv * 6.0 + uu * 9.0 + sem) * w * uu;
        _v.set(cx[i] + nx * off, cy[i] + ny * off, z).applyMatrix4(m);
        cc.copy(cBase).lerp(cPointe, lisse(0.0, o.fondu || 0.65, uu));
        if (o.bord) cc.lerp(o.bord, lisse(0.55, 1.0, Math.abs(vv)) * lisse(0.2, 0.9, uu) * 0.7);
        P.sommet(_v.x, _v.y, _v.z, cc, uu, vv, a0, a1);
      }
    }
    for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) {
      var a = base + i * (nv + 1) + j, b = a + nv + 1;
      P.idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  /* une tige : tube le long d'une courbe de Bézier quadratique */
  function tige(P, p0, p1, p2, r0, r1, c, segs, rad) {
    segs = segs || 7; rad = rad || 5;
    var base = P.n, i, j, pt = new V3(), tg = new V3(), nn = new V3(), bb = new V3(), up = new V3(0, 0, 1);
    for (i = 0; i <= segs; i++) {
      var t = i / segs, it = 1 - t;
      pt.set(it * it * p0.x + 2 * it * t * p1.x + t * t * p2.x, it * it * p0.y + 2 * it * t * p1.y + t * t * p2.y, it * it * p0.z + 2 * it * t * p1.z + t * t * p2.z);
      tg.set(2 * it * (p1.x - p0.x) + 2 * t * (p2.x - p1.x), 2 * it * (p1.y - p0.y) + 2 * t * (p2.y - p1.y), 2 * it * (p1.z - p0.z) + 2 * t * (p2.z - p1.z)).normalize();
      nn.crossVectors(tg, Math.abs(tg.z) > 0.9 ? new V3(1, 0, 0) : up).normalize(); bb.crossVectors(tg, nn);
      var r = mel(r0, r1, t);
      for (j = 0; j <= rad; j++) {
        var a = j / rad * PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        var nx = nn.x * ca + bb.x * sa, ny = nn.y * ca + bb.y * sa, nz = nn.z * ca + bb.z * sa;
        P.sommet(pt.x + nx * r, pt.y + ny * r, pt.z + nz * r, c, t, j / rad, 0.25, 0.05, nx, ny, nz);
      }
    }
    for (i = 0; i < segs; i++) for (j = 0; j < rad; j++) {
      var a0 = base + i * (rad + 1) + j, b0 = a0 + rad + 1;
      P.idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1);
    }
  }
  function boule(P, x, y, z, r, c, a0, a1, det) {
    var g = new T.IcosahedronGeometry(r, det === undefined ? 1 : det);
    P.geo(g, new M4().makeTranslation(x, y, z), c, a0, a1);
  }

  var F = {
    tulipe: function (s) { return Math.pow(Math.sin(PI * Math.min(1, s * 0.92 + 0.08)), 0.55) * (0.55 + 0.45 * s); },
    rond: function (s) { return Math.pow(s, 0.45) * Math.pow(1 - Math.pow(s, 3.2), 0.5) + 0.05; },
    lance: function (s) { return Math.pow(Math.sin(PI * s), 0.9) * (1 - 0.25 * s) + 0.02; },
    feuille: function (s) { return Math.pow(Math.sin(PI * Math.pow(s, 0.8)), 0.8); },
    disque: function (s) { return Math.sqrt(Math.max(0, Math.sin(PI * s))); }
  };

  /* Les couleurs : des teintes vraies de fleurs coupées, un peu cassées, jamais saturées comme un jouet. */
  var TEINTES = {
    tulipe: [['#f4d9d4', '#e9a3a6'], ['#8f1d2c', '#c2283a'], ['#f2efe6', '#fbf8f0'], ['#f0c46a', '#f6dc86'], ['#e07a4f', '#f19a62'], ['#5a2a4c', '#7b3a62'], ['#f1b8a6', '#f7d2c2']],
    renoncule: [['#f3d6c6', '#f7e2d4'], ['#f2c9cc', '#f8dfe0'], ['#eef0e6', '#fbfaf3'], ['#d8452f', '#e86a45'], ['#7a1f33', '#9c2c43'], ['#f0a36c', '#f6c08a']],
    rose: [['#efe7da', '#f7f2ea'], ['#e8b7b0', '#f3d2c9'], ['#9b1e2e', '#b5273a'], ['#e9c6a8', '#f4dcc4']],
    anemone: [['#f7f6f1', '#ffffff'], ['#b5172f', '#cf2a3c'], ['#5b3f8a', '#7458a6'], ['#e9a2b5', '#f3c1cf']],
    hellebore: [['#ece9d6', '#f3f1e2'], ['#7b3d55', '#94506b'], ['#d9c7cf', '#e8dade']],
    amaryllis: [['#9d1424', '#c41f30'], ['#f5f1ea', '#fdfbf6']],
    lys: [['#e8eedb', '#fbfbf6']]
  };

  function couleurTeinte(type, k) { var l = TEINTES[type] || TEINTES.lys; var t = l[k % l.length]; return [c3(t[0]), c3(t[1])]; }

  /* une tête de fleur, axe +Y, posée par la matrice m */
  function tete(P, type, m, rnd, teinte, detail) {
    var cc = couleurTeinte(type, teinte), cB = cc[0], cP = cc[1], i, n, mm, rot = new M4(), ang;
    var d = detail || 1;
    var jit = function (a) { return (rnd() - 0.5) * a; };
    function place(az, opts, cBase, cPointe, decY) {
      rot.makeRotationY(az);
      mm = new M4().copy(m).multiply(new M4().makeTranslation(0, decY || 0, 0)).multiply(rot);
      petale(P, mm, opts, cBase, cPointe, opts.tr || 0.55, opts.br || 0.02, rnd() * 10);
    }
    if (type === 'tulipe') {
      var vert = c3('#9aa86a');
      for (i = 0; i < 6; i++) {
        var int = i % 2;
        place(i * PI / 3 + jit(0.25), { L: 0.058 * (int ? 0.93 : 1), W: 0.046, nu: Math.max(3, Math.round(5 * d)), nv: 3, th0: 1.2 + jit(0.12), curl: 0.42 + jit(0.15), creux: 0.42, forme: F.tulipe, fondu: 0.45, tr: 0.6, ondule: type === 'perroquet' ? 0.2 : 0.02, bord: null },
          melC(cB, vert, 0.35), cP, 0.0);
      }
    } else if (type === 'renoncule' || type === 'rose') {
      var rose = type === 'rose';
      n = rose ? Math.round(16 * Math.min(d, 1.2)) : Math.round(20 * Math.min(d, 1.2));
      var cCoeur = rose ? melC(cP, c3('#ffffff'), 0.1) : melC(cB, c3('#6f7d3a'), 0.25);
      for (i = 0; i < n; i++) {
        var t = i / (n - 1);                       // 0 au coeur, 1 au bord
        ang = i * 2.39996 + jit(0.2);
        place(ang, {
          L: (rose ? 0.014 + 0.036 * Math.pow(t, 0.8) : 0.01 + 0.03 * Math.pow(t, 0.7)), W: (rose ? 0.024 + 0.04 * t : 0.02 + 0.034 * t),
          nu: t < 0.4 ? 2 : 4, nv: t < 0.4 ? 2 : 3,
          th0: mel(1.5, rose ? 0.55 : 0.3, Math.pow(t, 0.9)) + jit(0.1), curl: mel(1.1, rose ? 0.25 : 0.5, t), recourbe: rose ? -1.3 * lisse(0.55, 1, t) : 0,
          creux: mel(0.9, 0.5, t), forme: F.rond, fondu: 0.9, tr: 0.55, ondule: rose ? 0.04 : 0.02
        }, melC(cCoeur, cB, lisse(0, 0.5, t)), melC(cB, cP, t), -0.006 * t);
      }
    } else if (type === 'anemone' || type === 'hellebore') {
      var hel = type === 'hellebore';
      n = hel ? 5 : 7;
      for (i = 0; i < n; i++) {
        place(i * PI * 2 / n + jit(0.2), { L: hel ? 0.034 : 0.042, W: hel ? 0.036 : 0.036, nu: 5 * d, nv: 4, th0: hel ? 0.55 : 0.32 + jit(0.1), curl: hel ? -0.2 : 0.25, creux: 0.2, forme: F.rond, fondu: 0.4, tr: 0.6, ondule: 0.05 },
          hel ? melC(cB, c3('#a9b46f'), 0.4) : melC(cB, c3('#ffffff'), type === 'anemone' && teinte === 0 ? 0 : 0.0), cP, 0.0);
      }
      var coeur = hel ? c3('#c6c46a') : c3('#14101c');
      for (i = 0; i < (hel ? 9 : 11); i++) {
        ang = i * 2.39996; var rr = (hel ? 0.011 : 0.014) + rnd() * 0.004;
        _w.set(Math.cos(ang) * rr, 0.004 + rnd() * 0.004, Math.sin(ang) * rr).applyMatrix4(m);
        var g = new T.IcosahedronGeometry(hel ? 0.0018 : 0.0022, 0);
        P.geo(g, new M4().makeTranslation(_w.x, _w.y, _w.z), hel ? c3('#e4d06c') : c3('#1a1420'), 0.1, 0.1);
      }
      // le coeur suit la matrice : on le recolle au bon endroit
      _w.set(0, 0.002, 0).applyMatrix4(m);
      P.geo(new T.SphereGeometry(hel ? 0.007 : 0.01, 8, 6, 0, PI * 2, 0, PI / 2), new M4().copy(m).multiply(new M4().makeScale(1, 0.6, 1)), coeur, 0.05, 0.3);
    } else if (type === 'lys' || type === 'amaryllis') {
      var lys = type === 'lys';
      for (i = 0; i < 6; i++) {
        place(i * PI / 3 + jit(0.15), { L: lys ? 0.085 : 0.075, W: lys ? 0.034 : 0.044, nu: Math.max(4, Math.round(6 * d)), nv: 3, th0: lys ? 1.15 : 1.0, curl: lys ? -0.4 : -0.3, recourbe: lys ? -1.7 : -0.9, creux: 0.35, pli: 0.1, forme: F.lance, fondu: 0.5, tr: 0.6, ondule: lys ? 0.06 : 0.03 },
          lys ? c3('#c9d7a6') : melC(cB, c3('#5e6d2a'), 0.3), cP, 0.0);
      }
      for (i = 0; i < 6; i++) {
        ang = i * PI / 3 + 0.5;
        var bout = new V3(Math.cos(ang) * 0.03, 0.065, Math.sin(ang) * 0.03).applyMatrix4(m);
        var pied = new V3(0, 0.005, 0).applyMatrix4(m), mil = new V3(Math.cos(ang) * 0.01, 0.04, Math.sin(ang) * 0.01).applyMatrix4(m);
        tige(P, pied, mil, bout, 0.0012, 0.001, c3('#d9dcb8'), 3, 3);
        boule(P, bout.x, bout.y, bout.z, 0.004, lys ? c3('#8a4a1c') : c3('#f2e6b6'), 0.1, 0.1, 0);
      }
    } else if (type === 'bouton') {
      mm = new M4().copy(m).multiply(new M4().makeScale(1, 1.6, 1));
      P.geo(new T.SphereGeometry(0.012, 7, 5), mm, melC(cB, c3('#7d8b47'), 0.5), 0.4, 0.05);
    }
  }

  /* une tige complète de fleur coupée, de p0 (pied) à p2 (sous la tête), avec ses feuilles */
  var VERT_TIGE = c3('#56682f'), VERT_FEUILLE = c3('#4f6a33'), VERT_FEUILLE2 = c3('#6f8a45');
  function orienter(pos, dir, ech, tour) {
    var q = new Qt().setFromUnitVectors(_haut, dir.clone().normalize());
    if (tour) q.multiply(new Qt().setFromAxisAngle(_haut, tour));
    return new M4().compose(pos, q, new V3(ech, ech, ech));
  }
  function fleurCoupee(P, type, p0, p2, rnd, teinte, detail, sansFeuilles, peu) {
    var mil = new V3().lerpVectors(p0, p2, 0.55); mil.x += (rnd() - 0.5) * 0.03; mil.z += (rnd() - 0.5) * 0.03;
    var dirT = new V3().subVectors(p2, mil).normalize();
    var epais = type === 'amaryllis' ? 0.007 : (type === 'tulipe' ? 0.0045 : 0.003);
    tige(P, p0, mil, p2, epais, epais * 0.85, type === 'amaryllis' ? c3('#7d9446') : VERT_TIGE, peu ? 4 : 6, peu ? 4 : (type === 'amaryllis' ? 7 : 5));
    var ech = 1.15 + rnd() * 0.35;
    if (type === 'amaryllis') {
      for (var k = 0; k < 3; k++) {
        var a = k * 2.1 + rnd(), dd = new V3(Math.cos(a) * 0.8, 0.35, Math.sin(a) * 0.8).normalize();
        tete(P, 'amaryllis', orienter(p2.clone().addScaledVector(dd, 0.012), dd, ech, rnd() * 6), rnd, teinte, detail);
      }
    } else if (type === 'lys') {
      for (var k2 = 0; k2 < 2; k2++) {
        var a2 = k2 * PI + rnd(), d2 = new V3(Math.cos(a2) * 0.7, 0.5, Math.sin(a2) * 0.7).normalize();
        var b2 = p2.clone().addScaledVector(d2, 0.03); tige(P, p2, p2.clone().addScaledVector(d2, 0.015), b2, 0.002, 0.002, VERT_TIGE, 3, 4);
        tete(P, 'lys', orienter(b2, d2, ech, rnd() * 6), rnd, 0, detail);
      }
      tete(P, 'bouton', orienter(p2.clone().add(new V3(0, 0.03, 0)), dirT, 1, 0), rnd, 0, detail);
    } else if (type === 'hellebore') {
      var pench = dirT.clone().add(new V3((rnd() - 0.5), -0.9, (rnd() - 0.5))).normalize();
      tete(P, type, orienter(p2, pench.lerp(dirT, 0.35).normalize(), ech, rnd() * 6), rnd, teinte, detail);
    } else {
      tete(P, type, orienter(p2, dirT, ech, rnd() * 6), rnd, teinte, detail);
    }
    if (sansFeuilles) return;
    var nf = peu ? (type === 'tulipe' ? 1 : 0) : type === 'tulipe' ? 2 : (type === 'rose' ? 3 : (type === 'renoncule' || type === 'anemone' ? 2 : 0));
    for (var f = 0; f < nf; f++) {
      var t = 0.25 + f * 0.22 + rnd() * 0.1, it = 1 - t;
      var pt = new V3(it * it * p0.x + 2 * it * t * mil.x + t * t * p2.x, it * it * p0.y + 2 * it * t * mil.y + t * t * p2.y, it * it * p0.z + 2 * it * t * mil.z + t * t * p2.z);
      var az = rnd() * PI * 2;
      var mf = new M4().makeTranslation(pt.x, pt.y, pt.z).multiply(new M4().makeRotationY(az));
      if (type === 'tulipe') petale(P, mf, { L: 0.2 + rnd() * 0.06, W: 0.045, nu: 8, nv: 4, th0: 1.25, curl: -0.9, creux: -0.15, pli: 0.25, forme: F.lance, fondu: 1, ondule: 0.05 }, c3('#5c7448'), c3('#7d9466'), 0.5, 0.05, rnd() * 9);
      else if (type === 'anemone') petale(P, mf, { L: 0.05, W: 0.035, nu: 4, nv: 4, th0: 0.6, curl: -0.4, creux: 0.1, pli: 0.1, forme: F.feuille, fondu: 1, ondule: 0.3 }, VERT_FEUILLE, VERT_FEUILLE2, 0.5, 0.05, rnd() * 9);
      else petale(P, mf, { L: 0.045, W: 0.026, nu: 4, nv: 4, th0: 0.7, curl: -0.6, creux: 0.05, pli: 0.18, forme: F.feuille, fondu: 1, ondule: 0.06 }, c3('#3b5228'), c3('#4d6a33'), 0.4, 0.15, rnd() * 9);
    }
  }
  /* rameaux : eucalyptus (feuilles rondes par paires), mimosa (pompons en grappes), feuillage */
  function rameau(P, type, p0, p2, rnd, detail) {
    var mil = new V3().lerpVectors(p0, p2, 0.5); mil.x += (rnd() - 0.5) * 0.08; mil.z += (rnd() - 0.5) * 0.08; mil.y += 0.02;
    var cT = type === 'eucalyptus' ? c3('#7b6a5a') : c3('#5d6a3a');
    tige(P, p0, mil, p2, 0.0035, 0.0015, cT, 8, 4);
    var n = type === 'eucalyptus' ? 9 : 7, i, it, t, pt = new V3(), tg = new V3();
    for (i = 0; i < n; i++) {
      t = 0.42 + 0.58 * i / (n - 1); it = 1 - t;
      pt.set(it * it * p0.x + 2 * it * t * mil.x + t * t * p2.x, it * it * p0.y + 2 * it * t * mil.y + t * t * p2.y, it * it * p0.z + 2 * it * t * mil.z + t * t * p2.z);
      tg.set(2 * it * (mil.x - p0.x) + 2 * t * (p2.x - mil.x), 2 * it * (mil.y - p0.y) + 2 * t * (p2.y - mil.y), 2 * it * (mil.z - p0.z) + 2 * t * (p2.z - mil.z)).normalize();
      if (type === 'eucalyptus') {
        var taille = mel(1.0, 0.5, i / (n - 1)) * (0.9 + rnd() * 0.2);
        for (var s = 0; s < 2; s++) {
          var az = i * PI / 2 + s * PI + (rnd() - 0.5) * 0.3;
          var m = orienter(pt, tg, 1, az);
          petale(P, m, { L: 0.034 * taille, W: 0.034 * taille, nu: 4, nv: 4, th0: 0.15 + rnd() * 0.3, curl: -0.2, creux: 0.18, forme: F.disque, fondu: 1, ondule: 0.03 },
            c3('#7f978f'), c3('#9fb3aa'), 0.35, 0.06, rnd() * 9);
        }
      } else if (type === 'mimosa') {
        var cj = c3('#e9b92a'), cj2 = c3('#f6d24a');
        var nb = Math.round(3 * detail) + 2;
        for (var b = 0; b < nb; b++) {
          var a = rnd() * PI * 2, r = 0.012 + rnd() * 0.02, h = (rnd() - 0.3) * 0.03;
          var bx = pt.x + Math.cos(a) * r, by = pt.y + h, bz = pt.z + Math.sin(a) * r;
          boule(P, bx, by, bz, 0.0055 + rnd() * 0.0018, rnd() < 0.5 ? cj : cj2, 0.8, 0.0, 0);
        }
        var mf = orienter(pt, tg, 1, rnd() * 6);
        petale(P, mf, { L: 0.05, W: 0.012, nu: 4, nv: 2, th0: 0.5, curl: -0.5, creux: 0, forme: F.lance, fondu: 1 }, c3('#7d8f7c'), c3('#9aab95'), 0.3, 0.02, 1);
      } else {
        var mf2 = orienter(pt, tg, 1, i * 2.4);
        petale(P, mf2, { L: 0.06, W: 0.03, nu: 4, nv: 4, th0: 0.6, curl: -0.6, creux: 0.05, pli: 0.25, forme: F.feuille, fondu: 1, ondule: 0.05 }, c3('#2f4a26'), c3('#45643a'), 0.4, 0.2, rnd() * 9);
      }
    }
  }

  /* un seau de zinc rempli : n tiges dont les têtes forment un dôme au-dessus du bord */
  function seauDeFleurs(D, Vg, x, z, y0, opt, rnd, detail, occ) {
    var r = opt.r || 0.14, h = opt.h || 0.34;
    var zinc = c3(opt.zinc || '#9aa1a3');
    tour(D, [[0.0, 0], [r * 0.74, 0], [r * 0.76, 0.012], [r * 0.86, h * 0.35], [r * 0.88, h * 0.36], [r * 0.87, h * 0.38], [r * 0.95, h * 0.7], [r * 0.97, h * 0.71], [r * 0.96, h * 0.73], [r, h * 0.97], [r * 1.05, h], [r * 1.02, h * 1.02], [r * 0.96, h * 0.99], [r * 0.7, h * 0.95]], detail > 0.8 ? 18 : 12, x, y0, z, zinc, 2);
    if (occ) occ.push([x, z, r * 2.1, 0.55]);
    var n = Math.round((opt.n || 12) * (0.75 + 0.25 * detail));
    var haut = y0 + h + (opt.tige || 0.28);
    for (var i = 0; i < n; i++) {
      var a = i * 2.39996 + rnd() * 0.4, rr = Math.sqrt((i + 0.5) / n) * r * (opt.ouvre || 1.35);
      var dome = Math.cos(Math.min(1, rr / (r * 1.5)) * PI / 2);
      var p2 = new V3(x + Math.cos(a) * rr, haut + dome * 0.07 + (rnd() - 0.5) * 0.05, z + Math.sin(a) * rr);
      var p0 = new V3(x + Math.cos(a) * r * 0.2, y0 + 0.08, z + Math.sin(a) * r * 0.2);
      var type = opt.types[i % opt.types.length];
      if (type === 'eucalyptus' || type === 'mimosa' || type === 'feuillage') rameau(Vg, type, p0, p2.add(new V3(0, 0.08, 0)), rnd, detail);
      else fleurCoupee(Vg, type, p0, p2, rnd, opt.teintes ? opt.teintes[i % opt.teintes.length] : opt.teinte || 0, detail, false, true);
    }
  }

  /* ---------------------------------------------------------------- les plantes en pot */
  function pot(D, x, y, z, r, h, occ) {
    var tc = c3('#b5643e');
    tour(D, [[0, 0], [r * 0.72, 0], [r * 0.75, 0.01], [r * 0.93, h * 0.8], [r * 1.02, h * 0.8], [r * 1.04, h * 0.82], [r * 1.04, h], [r * 0.98, h], [r * 0.95, h * 0.9]], 16, x, y, z, tc, 3);
    P_disque(D, x, y + h * 0.88, z, r * 0.93, c3('#2c1f17'), 7);
    if (occ && y < 0.05) occ.push([x, z, r * 2.2, 0.5]);
  }
  function P_disque(D, x, y, z, r, c, mat) {
    var g = new T.CircleGeometry(r, 16); g.rotateX(-PI / 2);
    D.geo(g, new M4().makeTranslation(x, y, z), c, mat, 0);
  }
  function fougere(Vg, x, y, z, taille, rnd, detail) {
    var nF = Math.round(11 * (0.6 + 0.4 * detail));
    for (var f = 0; f < nF; f++) {
      var a = f * 2.39996 + rnd() * 0.3, inc = 0.5 + rnd() * 0.5, L = taille * (0.75 + rnd() * 0.4);
      var p0 = new V3(x, y, z), d = new V3(Math.cos(a) * Math.sin(inc), Math.cos(inc), Math.sin(a) * Math.sin(inc));
      var p1 = p0.clone().addScaledVector(d, L * 0.6), p2 = p1.clone().add(new V3(Math.cos(a) * L * 0.4, -L * 0.25 * inc, Math.sin(a) * L * 0.4));
      tige(Vg, p0, p1, p2, 0.003, 0.001, c3('#4c5f2c'), 6, 3);
      var np = Math.round(14 * (0.6 + 0.4 * detail));
      for (var k = 1; k < np; k++) {
        var t = k / np, it = 1 - t;
        var pt = new V3(it * it * p0.x + 2 * it * t * p1.x + t * t * p2.x, it * it * p0.y + 2 * it * t * p1.y + t * t * p2.y, it * it * p0.z + 2 * it * t * p1.z + t * t * p2.z);
        var tg = new V3(2 * it * (p1.x - p0.x) + 2 * t * (p2.x - p1.x), 2 * it * (p1.y - p0.y) + 2 * t * (p2.y - p1.y), 2 * it * (p1.z - p0.z) + 2 * t * (p2.z - p1.z)).normalize();
        var lp = L * 0.16 * Math.sin(PI * Math.min(1, t * 1.05 + 0.08));
        for (var s = -1; s <= 1; s += 2) {
          var side = new V3().crossVectors(tg, _haut).normalize().multiplyScalar(s);
          var dir = side.clone().addScaledVector(tg, 0.45).normalize();
          dir.y -= 0.15;
          var m = orienter(pt, new V3(0, 1, 0), 1, 0);
          var q = new Qt().setFromUnitVectors(new V3(1, 0, 0), dir.normalize());
          m = new M4().compose(pt, q, new V3(1, 1, 1));
          petale(Vg, m, { L: lp, W: lp * 0.32, nu: 3, nv: 2, th0: 0.1, curl: -0.4, creux: 0.1, forme: F.lance, fondu: 1 }, c3('#3e6a2a'), c3('#6c9a44'), 0.6, 0.05, rnd() * 9);
        }
      }
    }
  }
  function plantePalettes(Vg, x, y, z, taille, rnd, couleurs) {
    var n = 7;
    for (var i = 0; i < n; i++) {
      var a = i * 2.39996 + rnd() * 0.3, inc = 0.15 + rnd() * 0.35;
      var p0 = new V3(x, y, z), haut = taille * (0.6 + rnd() * 0.45);
      var p2 = new V3(x + Math.cos(a) * haut * Math.sin(inc), y + haut * Math.cos(inc) * 0.75, z + Math.sin(a) * haut * Math.sin(inc));
      var p1 = new V3().lerpVectors(p0, p2, 0.5); p1.y += 0.03;
      tige(Vg, p0, p1, p2, 0.004, 0.003, c3('#566f34'), 5, 4);
      var dir = new V3().subVectors(p2, p1).normalize();
      var q = new Qt().setFromUnitVectors(new V3(1, 0, 0), new V3(dir.x, dir.y * 0.4 + 0.5, dir.z).normalize());
      var m = new M4().compose(p2, q, new V3(1, 1, 1));
      petale(Vg, m, { L: taille * 0.55, W: taille * 0.2, nu: 7, nv: 4, th0: 0.15, curl: -0.6, creux: 0.05, pli: 0.12, forme: F.feuille, fondu: 1, ondule: 0.04, bord: couleurs[2] }, couleurs[0], couleurs[1], 0.45, 0.35, rnd() * 9);
    }
  }
  function cyclamen(Vg, x, y, z, rnd, teinte) {
    var i, a;
    for (i = 0; i < 12; i++) {
      a = i * 2.39996;
      var m = new M4().makeTranslation(x + Math.cos(a) * 0.02, y, z + Math.sin(a) * 0.02).multiply(new M4().makeRotationY(-a));
      petale(Vg, m, { L: 0.075, W: 0.06, nu: 4, nv: 4, th0: 0.35 + rnd() * 0.3, curl: -0.5, creux: 0.1, forme: F.disque, fondu: 0.6, ondule: 0.04, bord: c3('#8aa08a') }, c3('#24391f'), c3('#3b5a32'), 0.35, 0.25, rnd() * 9);
    }
    var cF = teinte ? [c3('#c21d4e'), c3('#e0306a')] : [c3('#efe6ea'), c3('#ffffff')];
    for (i = 0; i < 7; i++) {
      a = i * 2.39996 + rnd();
      var r = 0.02 + rnd() * 0.04;
      var top = new V3(x + Math.cos(a) * r, y + 0.13 + rnd() * 0.05, z + Math.sin(a) * r);
      tige(Vg, new V3(x, y, z), new V3(x + Math.cos(a) * r * 0.5, y + 0.09, z + Math.sin(a) * r * 0.5), top, 0.0015, 0.0015, c3('#6b4a42'), 4, 3);
      var mh = orienter(top, new V3(0, 1, 0), 1, rnd() * 6);
      for (var k = 0; k < 5; k++) {
        var mk = new M4().copy(mh).multiply(new M4().makeRotationY(k * PI * 2 / 5));
        petale(Vg, mk, { L: 0.032, W: 0.014, nu: 4, nv: 2, th0: 1.35, curl: 0.3, creux: 0.2, forme: F.lance, fondu: 0.3 }, melC(cF[0], c3('#5a1030'), 0.3), cF[1], 0.6, 0.02, rnd());
      }
    }
  }
  function citronnier(D, Vg, x, y, z, rnd, detail) {
    var tr = c3('#5e4c3a');
    tige(Vg, new V3(x, y, z), new V3(x + 0.02, y + 0.4, z), new V3(x - 0.01, y + 0.75, z + 0.01), 0.025, 0.018, tr, 5, 6);
    var n = Math.round(420 * (0.5 + 0.5 * detail)), c = new V3(x, y + 1.1, z);
    for (var i = 0; i < n; i++) {
      var u = rnd(), v = rnd(), th = u * PI * 2, ph = Math.acos(2 * v - 1);
      var d = new V3(Math.sin(ph) * Math.cos(th), Math.cos(ph) * 0.8, Math.sin(ph) * Math.sin(th));
      var p = c.clone().addScaledVector(d, 0.2 + Math.pow(rnd(), 0.4) * 0.24);
      var q = new Qt().setFromUnitVectors(new V3(1, 0, 0), new V3(d.x + (rnd() - 0.5) * 0.6, d.y * 0.5 + 0.2, d.z + (rnd() - 0.5) * 0.6).normalize());
      petale(Vg, new M4().compose(p, q, new V3(1, 1, 1)), { L: 0.085, W: 0.04, nu: 4, nv: 2, th0: 0, curl: -0.3, creux: 0.08, pli: 0.12, forme: F.feuille, fondu: 1 }, c3('#1f3a1c'), c3('#355c2b'), 0.3, 0.5, rnd() * 9);
    }
    for (var k = 0; k < 13; k++) {
      var a = rnd() * PI * 2, b = rnd() * 0.9 - 0.35;
      var p2 = c.clone().add(new V3(Math.cos(a) * 0.38 * Math.cos(b), Math.sin(b) * 0.36, Math.sin(a) * 0.38 * Math.cos(b)));
      Vg.geo(new T.SphereGeometry(0.03, 10, 8), new M4().compose(p2, new Qt().setFromAxisAngle(new V3(rnd(), rnd(), rnd()).normalize(), rnd()), new V3(1, 1.3, 1)), c3('#e8c22c'), 0.15, 0.35);
    }
  }
  function lierre(Vg, x, y, z, longueur, rnd) {
    for (var b = 0; b < 4; b++) {
      var a = b * 1.6 + rnd(), p0 = new V3(x + Math.cos(a) * 0.08, y, z + Math.sin(a) * 0.08);
      var p2 = p0.clone().add(new V3(Math.cos(a) * 0.12, -longueur * (0.6 + rnd() * 0.4), Math.sin(a) * 0.12));
      var p1 = p0.clone().add(new V3(Math.cos(a) * 0.15, 0.02, Math.sin(a) * 0.15));
      tige(Vg, p0, p1, p2, 0.0015, 0.0012, c3('#4b3d2a'), 6, 3);
      var n = 14;
      for (var i = 1; i < n; i++) {
        var t = i / n, it = 1 - t;
        var pt = new V3(it * it * p0.x + 2 * it * t * p1.x + t * t * p2.x, it * it * p0.y + 2 * it * t * p1.y + t * t * p2.y, it * it * p0.z + 2 * it * t * p1.z + t * t * p2.z);
        var q = new Qt().setFromUnitVectors(new V3(1, 0, 0), new V3(Math.cos(i * 2.3), -0.3 + rnd() * 0.4, Math.sin(i * 2.3)).normalize());
        petale(Vg, new M4().compose(pt, q, new V3(1, 1, 1)), { L: 0.03, W: 0.03, nu: 3, nv: 4, th0: 0, curl: -0.2, creux: 0.05, forme: F.disque, fondu: 1, ondule: 0.15 }, c3('#1f3a20'), c3('#3a5e33'), 0.4, 0.4, rnd() * 9);
      }
    }
  }
  function buis(Vg, x, y, z, r, rnd, givre) {
    var g = new T.SphereGeometry(r, 40, 28), p = g.attributes.position, v = new V3();
    for (var i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); var n = Math.sin(v.x * 47) * Math.sin(v.y * 51) * Math.sin(v.z * 43) * 0.035 + Math.sin(v.x * 11 + v.z * 9 + v.y * 5) * 0.03;
      v.multiplyScalar(1 + n); p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    Vg.geo(g, new M4().makeTranslation(x, y, z), function (pw) {
      var h = (pw.y - y) / r; var gl = givre * lisse(0.1, 0.9, h);
      return melC(c3('#1c3018'), c3('#b9c4c8'), gl * 0.6);
    }, 0.2, 0.1);
  }

  /* ---------------------------------------------------------------- les toiles dessinées (lettres dorées, ardoise, arbres) */
  function toileTexte(lignes, larg, haut, style) {
    var cv = document.createElement('canvas'); cv.width = larg; cv.height = haut;
    var x = cv.getContext('2d');
    style(x, cv, lignes);
    var t = new T.CanvasTexture(cv); t.anisotropy = 4; t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true;
    return t;
  }
  function ajusterTaille(ctx, txt, police, max, larg) {
    var s = max; ctx.font = police.replace('#', s);
    while (ctx.measureText(txt).width > larg && s > 10) { s -= 2; ctx.font = police.replace('#', s); }
    return s;
  }
  function toileArbre(rnd) {
    var cv = document.createElement('canvas'); cv.width = 512; cv.height = 512;
    var x = cv.getContext('2d'); x.strokeStyle = '#000'; x.lineCap = 'round';
    function br(px, py, a, l, w, n) {
      if (n === 0 || l < 3) return;
      var nx = px + Math.cos(a) * l, ny = py - Math.sin(a) * l;
      x.lineWidth = w; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a + 0.2) * l * 0.5, py - Math.sin(a + 0.2) * l * 0.5, nx, ny); x.stroke();
      var k = 2 + (rnd() < 0.4 ? 1 : 0);
      for (var i = 0; i < k; i++) br(nx, ny, a + (rnd() - 0.5) * 1.3, l * (0.62 + rnd() * 0.2), w * 0.66, n - 1);
    }
    br(256, 512, PI / 2, 120, 16, 8);
    return x;
  }

  /* ================================================================ la scène */
  function creer(canvas, R) {
    var gl;
    var mobile = !!R.mobile, detail = mobile ? 0.55 : 1;
    var renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch (e) { return null; }
    gl = renderer.getContext();
    if (!gl) return null;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
    renderer.outputColorSpace = T.LinearSRGBColorSpace;
    renderer.toneMapping = T.NoToneMapping;
    renderer.setClearColor(0x0, 1);

    var A = AMBIANCES[R.ambiance] || AMBIANCES.givre;
    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(42, 1, 0.05, 400);
    var rnd = alea(20261204);

    /* les uniformes partagés */
    var el = A.elev * PI / 180, az = A.az;
    var dirSoleil = new V3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).normalize();
    function cv3(a) { return new V3(a[0], a[1], a[2]); }
    var U = {
      uSoleil: { value: dirSoleil }, uSoleilCol: { value: cv3(A.soleil).multiplyScalar(A.forceSol) },
      uCielCol: { value: c3(A.ciel) }, uSolCol: { value: c3(A.sol) },
      uBrume: { value: c3(A.brume) }, uBrumeSoleil: { value: c3(A.brumeSoleil) }, uBrumeDens: { value: A.dens }, uFlou: { value: A.flou },
      uLampe: { value: A.lampe }, uLampeCol: { value: cv3(A.lampeCol) }, uLampes: { value: [new V3(0.55, 2.3, -1.0), new V3(-2.45, 2.3, -3.2), new V3(0, 2.5, -4.7), new V3(0, 2.5, 3.6)] },
      uTemps: { value: 0 }, uExpo: { value: A.expo },
      uHorizon: { value: c3(A.horizon) }, uZenith: { value: c3(A.zenith) }, uLueur: { value: c3(A.lueur) }, uDehorsDens: { value: A.dehors }
    };
    var occ = [];
    var rayons = mobile ? 0 : 4;
    function mat(frag, opts) {
      opts = opts || {};
      var u = Object.assign({}, U, opts.uniforms || {});
      return new T.ShaderMaterial({
        uniforms: u, vertexShader: opts.vert || VERT_COMMUN, fragmentShader: '#define RAYONS ' + rayons + '\n' + GLSL_COMMUN + '\n' + frag,
        side: opts.side === undefined ? T.FrontSide : opts.side, transparent: !!opts.transparent, depthWrite: opts.depthWrite === undefined ? true : opts.depthWrite,
        extensions: { derivatives: true }
      });
    }
    var occU = []; for (var oi = 0; oi < 28; oi++) occU.push(new T.Vector4(0, 0, 0, 0));
    var matDecor = mat(FRAG_DECOR, { side: T.DoubleSide });
    var matVeg = mat(FRAG_VEGETAL, { side: T.DoubleSide });
    var matSol = mat(FRAG_SOL, { uniforms: { uOcc: { value: occU } } });
    var matDehors = mat(FRAG_DEHORS, { uniforms: { uOcc: { value: occU }, uGivre: { value: A.givre } } });
    var matVerre = mat(FRAG_VERRE, { side: T.DoubleSide, transparent: true, depthWrite: false, uniforms: { uBuee: { value: A.buee }, uGivre: { value: A.givre } } });

    var D = new Paquet(), Vg = new Paquet(), Vr = new Paquet();
    var FER = c3(A.fer), BOIS = c3('#7a5a3e'), BOIS_G = c3('#7d7366'), BRIQUE = c3('#8a3f2c'), PIERRE = c3('#c9c1b3');

    /* --- la serre : soubassement de brique, chaperon de pierre */
    boite(D, -SW, SB / 2, 0, 0.28, SB, SL * 2 + 0.28, BRIQUE, 4);
    boite(D, SW, SB / 2, 0, 0.28, SB, SL * 2 + 0.28, BRIQUE, 4);
    boite(D, 0, SB / 2, -SL, SW * 2, SB, 0.28, BRIQUE, 4);
    boite(D, -(SW + 0.9) / 2 - 0.0, SB / 2, SL, SW - 0.9, SB, 0.28, BRIQUE, 4);
    boite(D, (SW + 0.9) / 2, SB / 2, SL, SW - 0.9, SB, 0.28, BRIQUE, 4);
    boite(D, -SW, SB + 0.025, 0, 0.36, 0.05, SL * 2 + 0.36, PIERRE, 5);
    boite(D, SW, SB + 0.025, 0, 0.36, 0.05, SL * 2 + 0.36, PIERRE, 5);
    boite(D, 0, SB + 0.025, -SL, SW * 2 + 0.36, 0.05, 0.36, PIERRE, 5);
    boite(D, -(SW + 0.9) / 2, SB + 0.025, SL, SW - 0.9 + 0.36, 0.05, 0.36, PIERRE, 5);
    boite(D, (SW + 0.9) / 2, SB + 0.025, SL, SW - 0.9 + 0.36, 0.05, 0.36, PIERRE, 5);
    boite(D, 0, 0.04, SL + 0.35, 2.2, 0.08, 0.6, PIERRE, 5);             // la marche de pierre devant la porte

    /* --- le fer : montants des murs, traverses, arcs du toit, pannes, pignons */
    var k, x, y, z, i;
    for (k = -Math.round(SL / PAS_MUR); k <= Math.round(SL / PAS_MUR); k++) for (var s = -1; s <= 1; s += 2) poutre(D, new V3(s * SW, SB + 0.05, k * PAS_MUR), new V3(s * SW, SH, k * PAS_MUR), 0.05, 0.06, FER, 0);
    [SB + 0.05, SB + PAS_TRAV, SH].forEach(function (yy, ii) {
      for (var s2 = -1; s2 <= 1; s2 += 2) poutre(D, new V3(s2 * SW, yy, -SL), new V3(s2 * SW, yy, SL), ii === 2 ? 0.1 : 0.05, ii === 2 ? 0.12 : 0.05, FER, 0, 0);
    });
    var segA = mobile ? 16 : 24;
    function ptToit(phi, ech) { ech = ech || 1; return new V3(Math.cos(phi) * SW * ech, SH + Math.sin(phi) * SR * ech, 0); }
    for (k = -Math.round(SL / PAS_ARC); k <= Math.round(SL / PAS_ARC); k++) {
      z = k * PAS_ARC;
      for (i = 0; i < segA; i++) {
        var a0 = ptToit(i / segA * PI), a1 = ptToit((i + 1) / segA * PI); a0.z = z; a1.z = z;
        poutre(D, a0, a1, 0.06, 0.05, FER, 0);
      }
    }
    for (k = 1; k < 12; k++) {
      var pp = ptToit(k * PI / 12);
      poutre(D, new V3(pp.x, pp.y, -SL), new V3(pp.x, pp.y, SL), k === 6 ? 0.08 : 0.04, k === 6 ? 0.1 : 0.04, FER, 0);
    }
    // pignons : montants tous les 0,9 m, traverses tous les 1,3 m
    [-SL, SL].forEach(function (zz) {
      for (var kx = -6; kx <= 6; kx++) {
        var xx = kx * PAS_PIG; if (Math.abs(xx) > SW - 0.01) continue;
        var bas = SB + 0.05;
        if (zz > 0 && Math.abs(xx) < 0.95) { if (Math.abs(xx) < 0.01) continue; bas = 0; }
        if (zz > 0 && Math.abs(xx) < 0.01) continue;
        poutre(D, new V3(xx, bas, zz), new V3(xx, yToit(xx) - 0.02, zz), 0.05, 0.06, FER, 0);
      }
      [SB + 0.05, SB + PAS_TRAV, SH, SH + PAS_TRAV, SH + 2 * PAS_TRAV].forEach(function (yy) {
        if (yy > SH + SR - 0.05) return;
        var xm = yy <= SH ? SW : SW * Math.sqrt(1 - Math.pow((yy - SH) / SR, 2));
        if (zz > 0 && yy < 2.55) {
          poutre(D, new V3(-xm, yy, zz), new V3(-0.92, yy, zz), 0.05, 0.05, FER, 0);
          poutre(D, new V3(0.92, yy, zz), new V3(xm, yy, zz), 0.05, 0.05, FER, 0);
        } else poutre(D, new V3(-xm, yy, zz), new V3(xm, yy, zz), 0.05, 0.05, FER, 0);
      });
      // l'arc du pignon et l'épi de faîtage
      for (i = 0; i < segA; i++) { var b0 = ptToit(i / segA * PI, 1.0), b1 = ptToit((i + 1) / segA * PI, 1.0); b0.z = b1.z = zz; poutre(D, b0, b1, 0.08, 0.08, FER, 0); }
      tour(D, [[0, 0], [0.05, 0], [0.05, 0.05], [0.03, 0.08], [0.06, 0.16], [0.02, 0.24], [0.008, 0.42], [0, 0.44]], 10, 0, SH + SR - 0.02, zz, FER, 0);
    });
    poutre(D, new V3(-0.95, 2.52, SL), new V3(0.95, 2.52, SL), 0.1, 0.1, FER, 0);      // linteau de la porte
    poutre(D, new V3(-0.95, 0, SL), new V3(-0.95, 2.52, SL), 0.08, 0.1, FER, 0);
    poutre(D, new V3(0.95, 0, SL), new V3(0.95, 2.52, SL), 0.08, 0.1, FER, 0);

    /* --- le verre : murs, toit, pignons (la porte est à part) */
    function plan(P, cx, cy, cz, sx, sy, ry) { var g = new T.PlaneGeometry(sx, sy); P.geo(g, new M4().compose(new V3(cx, cy, cz), new Qt().setFromAxisAngle(_haut, ry), new V3(1, 1, 1)), c3('#ffffff'), 0, 0); }
    plan(Vr, -SW, (SB + SH) / 2, 0, SL * 2, SH - SB, PI / 2);
    plan(Vr, SW, (SB + SH) / 2, 0, SL * 2, SH - SB, -PI / 2);
    (function () { // toit : cylindre elliptique
      var nz = 12, nphi = segA, base = Vr.n, blanc = c3('#ffffff');
      for (var a = 0; a <= nphi; a++) for (var b = 0; b <= nz; b++) {
        var phi = a / nphi * PI, p = ptToit(phi), nrm = new V3(Math.cos(phi) / SW, Math.sin(phi) / SR, 0).normalize();
        Vr.sommet(p.x, p.y, -SL + b / nz * SL * 2, blanc, 0, 0, 0, 0, nrm.x, nrm.y, nrm.z);
      }
      for (a = 0; a < nphi; a++) for (b = 0; b < nz; b++) { var i0 = base + a * (nz + 1) + b, i1 = i0 + nz + 1; Vr.idx.push(i0, i1, i0 + 1, i0 + 1, i1, i1 + 1); }
    })();
    [-SL, SL].forEach(function (zz) {
      var sh = new T.Shape(); sh.moveTo(-SW, SB); sh.lineTo(SW, SB); sh.lineTo(SW, SH);
      for (var a = 1; a < 32; a++) { var phi = a / 32 * PI; sh.lineTo(Math.cos(phi) * SW, SH + Math.sin(phi) * SR); }
      sh.lineTo(-SW, SH); sh.lineTo(-SW, SB);
      var g;
      if (zz > 0) {
        // un trou pour la porte : on découpe la forme en deux (gauche / droite) + l'imposte au-dessus
        var gauche = new T.Shape(); gauche.moveTo(-SW, SB); gauche.lineTo(-0.95, SB); gauche.lineTo(-0.95, 2.52); gauche.lineTo(0.95, 2.52); gauche.lineTo(0.95, SB); gauche.lineTo(SW, SB); gauche.lineTo(SW, SH);
        for (var a2 = 1; a2 < 32; a2++) { var ph2 = a2 / 32 * PI; gauche.lineTo(Math.cos(ph2) * SW, SH + Math.sin(ph2) * SR); }
        gauche.lineTo(-SW, SH); gauche.lineTo(-SW, SB);
        g = new T.ShapeGeometry(gauche);
      } else g = new T.ShapeGeometry(sh);
      Vr.geo(g, new M4().makeTranslation(0, 0, zz), c3('#ffffff'), 0, 0);
    });

    /* --- le sol, dedans et dehors */
    var sol = new T.Mesh(new T.PlaneGeometry(SW * 2 - 0.1, SL * 2 - 0.1).rotateX(-PI / 2), matSol); sol.position.y = 0.003;
    var dehorsG = new T.PlaneGeometry(400, 400, 1, 1).rotateX(-PI / 2);
    var dehors = new T.Mesh(dehorsG, matDehors);
    var ciel = new T.Mesh(new T.SphereGeometry(250, 32, 16), mat(FRAG_CIEL, { side: T.BackSide, depthWrite: false }));
    ciel.renderOrder = -1;
    scene.add(sol, dehors, ciel);

    /* --- devant la porte : l'étal du matin, des seaux sur des caisses de bois, deux buis givrés, l'ardoise */
    boite(D, -1.95, 0.14, SL + 0.75, 0.9, 0.28, 0.5, BOIS_G, 1, 0.08);
    boite(D, -2.05, 0.42, SL + 0.62, 0.7, 0.28, 0.42, BOIS_G, 1, -0.05);
    occ.push([-1.95, SL + 0.75, 1.1, 0.5]);
    var ETAL = [
      { x: -2.25, z: SL + 0.6, y: 0.56, r: 0.14, h: 0.3, types: ['mimosa'], n: 11, tige: 0.2 },
      { x: -1.85, z: SL + 0.66, y: 0.56, r: 0.13, h: 0.28, types: ['renoncule'], teintes: [5, 0], n: 15, tige: 0.12 },
      { x: -2.2, z: SL + 0.98, y: 0.28, r: 0.14, h: 0.3, types: ['tulipe'], teintes: [3, 3, 2], n: 18, tige: 0.12 },
      { x: -1.65, z: SL + 1.0, y: 0.28, r: 0.13, h: 0.28, types: ['anemone'], teintes: [0, 0, 1], n: 15, tige: 0.1 },
      { x: -1.3, z: SL + 1.45, y: 0, r: 0.17, h: 0.42, types: ['eucalyptus'], n: 10, tige: 0.3 },
      { x: 1.45, z: SL + 1.05, y: 0, r: 0.15, h: 0.36, types: ['tulipe'], teintes: [0, 6, 0, 6], n: 18, tige: 0.12 },
      { x: 1.88, z: SL + 1.35, y: 0, r: 0.15, h: 0.4, types: ['amaryllis'], teintes: [0], n: 5, tige: 0.34 },
      { x: 1.2, z: SL + 1.55, y: 0, r: 0.12, h: 0.3, types: ['hellebore'], teintes: [0, 1], n: 12, tige: 0.1 }
    ];
    ETAL.forEach(function (b) { seauDeFleurs(D, Vg, b.x, b.z, b.y, b, rnd, detail, b.y === 0 ? occ : null); });
    [-1.6, 1.55].forEach(function (bx) {
      var bz = SL + 0.3;
      boite(D, bx, 0.2, bz, 0.4, 0.4, 0.4, c3('#7f8789'), 2);
      buis(Vg, bx, 0.62, bz, 0.25, rnd, A.givre);
      occ.push([bx, bz, 0.55, 0.5]);
    });

    /* --- le coin des bouquets : un gradin de bois le long du mur gauche, quinze seaux serrés */
    var GZ0 = 0.55, GZ1 = 5.45, GX = [-2.15, -2.58, -3.01], GH = [0, 0.3, 0.6];
    [1, 2].forEach(function (g) { boite(D, GX[g], GH[g] / 2, (GZ0 + GZ1) / 2, 0.42, GH[g], GZ1 - GZ0, BOIS_G, 1); });
    var SEAUX = [
      ['tulipe', [0, 6]], ['renoncule', [0]], ['mimosa'], ['anemone', [0]], ['rose', [1]],
      ['tulipe', [1]], ['eucalyptus'], ['renoncule', [3, 5]], ['hellebore', [0, 1]], ['tulipe', [2]],
      ['amaryllis', [0]], ['renoncule', [1]], ['anemone', [2, 1]], ['rose', [0]], ['tulipe', [4, 3]]
    ];
    SEAUX.forEach(function (sx, ii) {
      var rang = ii % 3, col = Math.floor(ii / 3), t = sx[0];
      var zz = GZ0 + 0.45 + col * 1.0 + rang * 0.22 + (rnd() - 0.5) * 0.08;
      var touffe = t === 'mimosa' || t === 'eucalyptus';
      seauDeFleurs(D, Vg, GX[rang] + (rnd() - 0.5) * 0.04, zz, GH[rang], { r: 0.14 + rnd() * 0.025, h: 0.3 + rnd() * 0.06, types: [t], teintes: sx[1] || [0], n: t === 'amaryllis' ? 6 : (touffe ? 9 : (t === 'renoncule' || t === 'rose' ? 15 : 19)), ouvre: 1.2, tige: t === 'amaryllis' ? 0.36 : (touffe ? 0.22 : 0.09 + rnd() * 0.06), zinc: rnd() < 0.3 ? '#a3a8a6' : '#7d8486' }, rnd, detail, rang === 0 ? occ : null);
    });
    seauDeFleurs(D, Vg, -1.62, 5.95, 0, { r: 0.19, h: 0.5, types: ['eucalyptus'], n: 12, tige: 0.38 }, rnd, detail, occ);
    seauDeFleurs(D, Vg, -1.7, 0.1, 0, { r: 0.17, h: 0.46, types: ['mimosa'], n: 12, tige: 0.32 }, rnd, detail, occ);
    occ.push([-2.6, 3.0, 1.2, 0.3]);

    /* --- le coin des plantes : l'établi de bois le long du mur droit, un citronnier, des suspensions */
    var EZ0 = 0.6, EZ1 = 5.6, EX = 2.95;
    boite(D, EX, 0.84, (EZ0 + EZ1) / 2, 0.9, 0.05, EZ1 - EZ0, BOIS, 1);
    boite(D, EX, 0.3, (EZ0 + EZ1) / 2, 0.86, 0.04, EZ1 - EZ0, BOIS, 1);
    for (z = EZ0 + 0.1; z <= EZ1; z += 1.6) { boite(D, EX - 0.4, 0.42, z, 0.06, 0.84, 0.06, BOIS, 1); boite(D, EX + 0.4, 0.42, z, 0.06, 0.84, 0.06, BOIS, 1); }
    occ.push([EX, 3.1, 1.4, 0.3]);
    var plantes = [['fougere', 0.95], ['cyclamen', 1.45], ['palettes', 1.95], ['cyclamen', 2.4], ['fougere', 2.95], ['cyclamen', 3.45], ['palettes', 3.95], ['cyclamen', 4.45], ['fougere', 5.05]];
    plantes.forEach(function (pl, ii) {
      var px = EX + (ii % 2 ? 0.16 : -0.14), pz = pl[1], rp = pl[0] === 'cyclamen' ? 0.075 : 0.12;
      pot(D, px, 0.865, pz, rp, rp * 1.25);
      var yy = 0.865 + rp * 1.12;
      if (pl[0] === 'fougere') fougere(Vg, px, yy, pz, 0.44, rnd, detail);
      else if (pl[0] === 'palettes') plantePalettes(Vg, px, yy, pz, 0.4, rnd, ii % 4 === 2 ? [c3('#1f3d2a'), c3('#3f6b45'), c3('#b9c6a6')] : [c3('#22401f'), c3('#3d6a2c'), null]);
      else cyclamen(Vg, px, yy, pz, rnd, ii % 4 === 1 ? 1 : 0);
    });
    for (z = 0.9; z < 5.4; z += 0.42) pot(D, EX + (rnd() - 0.5) * 0.35, 0.32, z, 0.065 + rnd() * 0.03, 0.11);
    citronnier(D, Vg, 2.05, 0.42, 6.05, rnd, detail);
    tour(D, [[0, 0], [0.24, 0], [0.27, 0.02], [0.33, 0.38], [0.36, 0.4], [0.36, 0.44], [0.3, 0.44]], 20, 2.05, 0, 6.05, c3('#b56a44'), 3);
    P_disque(D, 2.05, 0.41, 6.05, 0.31, c3('#2c1f17'), 7);
    occ.push([2.05, 6.05, 0.8, 0.5]);
    [[1.95, 1.7], [1.85, 4.4], [-1.85, 2.6]].forEach(function (s3) {
      var yh = yToit(s3[0]) - 0.05;
      tige(D, new V3(s3[0], yh, s3[1]), new V3(s3[0], yh - 0.4, s3[1]), new V3(s3[0], 2.05, s3[1]), 0.004, 0.004, c3('#5a4a3a'), 2, 3);
      pot(D, s3[0], 1.9, s3[1], 0.1, 0.14);
      lierre(Vg, s3[0], 2.03, s3[1], 0.8, rnd);
    });

    /* --- la table du milieu (où se forme le bouquet) */
    var TZ = -0.6, TABLE_Y = 0.925;
    tour(D, [[0, 0], [0.24, 0], [0.24, 0.03], [0.05, 0.06], [0.035, 0.3], [0.035, 0.86], [0.06, 0.88], [0, 0.88]], 16, 0, 0, TZ, FER, 0);
    tour(D, [[0, 0], [0.46, 0], [0.48, 0.015], [0.48, 0.035], [0.46, 0.045], [0, 0.045]], 40, 0, 0.88, TZ, c3('#e9e5dc'), 9);
    occ.push([0, TZ, 1.0, 0.4]);
    D.geo(new T.TorusGeometry(0.045, 0.004, 6, 24).rotateX(PI / 2), new M4().makeTranslation(0, TABLE_Y + 0.12, TZ), FER, 0, 0);
    for (i = 0; i < 3; i++) { var aa = i * PI * 2 / 3; poutre(D, new V3(Math.cos(aa) * 0.09, TABLE_Y, TZ + Math.sin(aa) * 0.09), new V3(Math.cos(aa) * 0.045, TABLE_Y + 0.12, TZ + Math.sin(aa) * 0.045), 0.006, 0.006, FER, 0); }
    // sur la table : un sécateur (deux lames, deux poignées) et une pelote de raphia
    poutre(D, new V3(0.22, TABLE_Y + 0.006, TZ + 0.18), new V3(0.34, TABLE_Y + 0.006, TZ + 0.1), 0.012, 0.008, c3('#b0b4b4'), 2, 0.4);
    poutre(D, new V3(0.34, TABLE_Y + 0.008, TZ + 0.1), new V3(0.4, TABLE_Y + 0.008, TZ + 0.02), 0.02, 0.012, c3('#9e2b2b'), 0);
    boule(D, -0.25, TABLE_Y + 0.03, TZ + 0.2, 0.035, c3('#c7b27c'), 6, 0, 2);

    /* --- les lampes : abat-jour émaillés et ampoules (allumées avant le jour) */
    U.uLampes.value.forEach(function (lp) {
      var yh = yToit(lp.x) - 0.04;
      poutre(D, new V3(lp.x, yh, lp.z), new V3(lp.x, lp.y + 0.16, lp.z), 0.006, 0.006, c3('#222222'), 0);
      tour(D, [[0.0, 0.2], [0.03, 0.2], [0.035, 0.17], [0.06, 0.12], [0.16, 0.03], [0.19, 0.0], [0.185, -0.005], [0.15, 0.02], [0.05, 0.1], [0.0, 0.11]], 20, lp.x, lp.y - 0.04, lp.z, c3(R.ambiance === 'givre' ? '#3e5a50' : '#ece8de'), 0);
      boule(D, lp.x, lp.y, lp.z, 0.035, c3('#ffd9a0'), 8, 0, 2);
    });

    /* --- au fond : l'arche de fer des mariages, habillée de blanc et de vert, la sellette et le bouquet de mariée */
    var AZ = -6.15;
    (function () {
      var ra = 1.05, seg = 20;
      for (i = 0; i < seg; i++) {
        var a0 = i / seg * PI, a1 = (i + 1) / seg * PI;
        poutre(D, new V3(Math.cos(a0) * ra, 1.25 + Math.sin(a0) * ra, AZ), new V3(Math.cos(a1) * ra, 1.25 + Math.sin(a1) * ra, AZ), 0.035, 0.035, FER, 0);
      }
      poutre(D, new V3(-ra, 0, AZ), new V3(-ra, 1.25, AZ), 0.035, 0.035, FER, 0);
      poutre(D, new V3(ra, 0, AZ), new V3(ra, 1.25, AZ), 0.035, 0.035, FER, 0);
      occ.push([-ra, AZ, 0.45, 0.4]); occ.push([ra, AZ, 0.45, 0.4]);
      function surArche(t) {
        if (t < 0.6) return new V3(-ra, t / 0.6 * 1.25, AZ);
        if (t > 2.4) return new V3(ra, (3 - t) / 0.6 * 1.25, AZ);
        var a = PI - (t - 0.6) / 1.8 * PI; return new V3(Math.cos(a) * ra, 1.25 + Math.sin(a) * ra, AZ);
      }
      var n = Math.round(380 * detail + 80);
      for (i = 0; i < n; i++) {
        var t = rnd() < 0.7 ? 0.25 + rnd() * 1.3 : 2.05 + rnd() * 0.8;
        var p = surArche(t), dir = new V3((rnd() - 0.5), (rnd() - 0.2), (rnd() - 0.5) * 1.4).normalize();
        var q = new Qt().setFromUnitVectors(new V3(1, 0, 0), dir);
        var typ = rnd();
        if (typ < 0.52) petale(Vg, new M4().compose(p.clone().addScaledVector(dir, 0.03), q, new V3(1, 1, 1)), { L: 0.1 + rnd() * 0.07, W: 0.038, nu: 4, nv: 2, th0: 0, curl: -0.4, creux: 0.05, pli: 0.15, forme: F.feuille, fondu: 1 }, c3('#2c4a2a'), c3('#4d7044'), 0.45, 0.2, rnd() * 9);
        else if (typ < 0.8) petale(Vg, new M4().compose(p.clone().addScaledVector(dir, 0.03), q, new V3(1, 1, 1)), { L: 0.042, W: 0.042, nu: 3, nv: 3, th0: 0, curl: -0.2, creux: 0.15, forme: F.disque, fondu: 1 }, c3('#7f978f'), c3('#9fb3aa'), 0.35, 0.06, rnd());
        else {
          var tp = rnd() < 0.55 ? 'rose' : (rnd() < 0.6 ? 'renoncule' : 'anemone');
          var te = tp === 'rose' ? (rnd() < 0.8 ? 0 : 3) : (tp === 'renoncule' ? (rnd() < 0.7 ? 2 : 0) : 0);
          var dirf = new V3(dir.x * 0.6, Math.abs(dir.y) * 0.3 + 0.1, 0.9).normalize();
          tete(Vg, tp, orienter(p.clone().addScaledVector(dirf, 0.04), dirf, 1.45 + rnd() * 0.45, rnd() * 6), rnd, te, detail * 0.7);
        }
      }
      tour(D, [[0, 0], [0.18, 0], [0.18, 0.04], [0.06, 0.08], [0.05, 0.95], [0.16, 0.97], [0.16, 1.0], [0, 1.0]], 16, 0, 0, AZ + 0.65, c3('#ece8de'), 5);
      occ.push([0, AZ + 0.65, 0.45, 0.45]);
      var cb = new V3(0, 1.2, AZ + 0.65);
      for (i = 0; i < 30; i++) {
        var tt = (i + 0.5) / 30, ph = Math.acos(1 - tt * 1.15), th = i * 2.39996;
        var dd = new V3(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
        var pf = cb.clone().addScaledVector(dd, 0.12);
        tige(Vg, new V3(0, 1.0, AZ + 0.65), new V3(dd.x * 0.02, 1.08, AZ + 0.65 + dd.z * 0.02), pf, 0.003, 0.003, VERT_TIGE, 3, 4);
        var ty = i % 5 === 0 ? 'eucalyptus' : (i % 3 === 0 ? 'renoncule' : 'rose');
        if (ty === 'eucalyptus') rameau(Vg, 'eucalyptus', pf.clone().addScaledVector(dd, -0.05), pf.clone().addScaledVector(dd, 0.09), rnd, detail * 0.6);
        else tete(Vg, ty, orienter(pf, dd, 1.15, rnd() * 6), rnd, ty === 'rose' ? 0 : 2, detail);
      }
      // deux grandes plantes dans les coins du fond
      pot(D, -2.95, 0, -6.35, 0.26, 0.42, occ); fougere(Vg, -2.95, 0.4, -6.35, 0.85, rnd, detail);
      pot(D, 2.95, 0, -6.4, 0.24, 0.4, occ); plantePalettes(Vg, 2.95, 0.38, -6.4, 0.85, rnd, [c3('#1d3a24'), c3('#3a6a40'), null]);
    })();

    /* --- le coin du deuil : une table basse, un grand vase de pierre, des lys et des roses blanches ; un banc */
    (function () {
      var cx = 2.7, cz = -4.45;
      boite(D, cx, 0.36, cz, 0.7, 0.04, 0.7, BOIS, 1);
      for (var lx = -1; lx <= 1; lx += 2) for (var lz = -1; lz <= 1; lz += 2) boite(D, cx + lx * 0.3, 0.17, cz + lz * 0.3, 0.05, 0.34, 0.05, BOIS, 1);
      occ.push([cx, cz, 0.9, 0.4]);
      tour(D, [[0, 0], [0.12, 0], [0.13, 0.02], [0.1, 0.06], [0.16, 0.25], [0.17, 0.4], [0.13, 0.52], [0.1, 0.56], [0.12, 0.6], [0.11, 0.61], [0.09, 0.58]], 20, cx, 0.38, cz, c3('#d9d3c7'), 5);
      for (var j = 0; j < 9; j++) {
        var a = j * 2.39996, r = 0.03 + (j / 9) * 0.1;
        fleurCoupee(Vg, 'lys', new V3(cx + Math.cos(a) * 0.02, 0.9, cz + Math.sin(a) * 0.02), new V3(cx + Math.cos(a) * r * 2.2, 1.35 + rnd() * 0.25, cz + Math.sin(a) * r * 2.2), rnd, 0, detail);
      }
      for (var j2 = 0; j2 < 17; j2++) {
        var a2 = j2 * 2.39996 + 1, r2 = 0.09 + rnd() * 0.06;
        fleurCoupee(Vg, 'rose', new V3(cx, 0.9, cz), new V3(cx + Math.cos(a2) * r2 * 1.6, 1.12 + rnd() * 0.1, cz + Math.sin(a2) * r2 * 1.6), rnd, 0, detail);
      }
      for (var j3 = 0; j3 < 6; j3++) { var a3 = j3 * 1.1; rameau(Vg, 'eucalyptus', new V3(cx, 0.92, cz), new V3(cx + Math.cos(a3) * 0.34, 1.05 + rnd() * 0.15, cz + Math.sin(a3) * 0.34), rnd, detail); }
      boite(D, 3.12, 0.45, -2.6, 0.4, 0.05, 1.3, BOIS, 1);
      boite(D, 3.12, 0.22, -2.1, 0.36, 0.44, 0.06, BOIS, 1);
      boite(D, 3.12, 0.22, -3.1, 0.36, 0.44, 0.06, BOIS, 1);
      occ.push([3.12, -2.6, 1.0, 0.35]);
    })();

    /* --- la boutique : le comptoir, le rouleau de kraft, les rubans, des bouquets secs pendus, la caisse de livraison */
    (function () {
      var cx = -2.85, cz = -3.2;
      boite(D, cx, 0.45, cz, 0.7, 0.9, 2.0, BOIS, 1);
      boite(D, cx, 0.92, cz, 0.8, 0.04, 2.1, c3('#6e5038'), 1);
      occ.push([cx, cz, 1.5, 0.45]);
      var KR = c3('#b88b5a');
      D.geo(new T.CylinderGeometry(0.07, 0.07, 0.7, 20).rotateX(PI / 2), new M4().makeTranslation(cx + 0.15, 1.16, cz - 0.6), KR, 6, 0);
      boite(D, cx + 0.15, 1.04, cz - 0.97, 0.03, 0.24, 0.03, FER, 0); boite(D, cx + 0.15, 1.04, cz - 0.23, 0.03, 0.24, 0.03, FER, 0);
      var feuille = new T.PlaneGeometry(0.66, 0.5, 1, 6), fp = feuille.attributes.position;
      for (var ii = 0; ii < fp.count; ii++) { var yy = fp.getY(ii); fp.setZ(ii, Math.sin((yy + 0.25) * 4) * 0.03); }
      D.geo(feuille, new M4().compose(new V3(cx + 0.32, 1.0, cz - 0.6), new Qt().setFromAxisAngle(_haut, PI / 2), new V3(1, 1, 1)), KR, 6, 0);
      ['#b63a4a', '#e9e2d4', '#5e7a63', '#c9a46a', '#283548'].forEach(function (cr, ji) {
        D.geo(new T.CylinderGeometry(0.045, 0.045, 0.035, 16), new M4().makeTranslation(cx + 0.18, 0.96 + ji * 0.036, cz + 0.6), c3(cr), 6, 0);
      });
      for (var bq = 0; bq < 2; bq++) bouquetEmballe(D, Vg, new V3(cx + 0.05, 1.0, cz + 0.05 + bq * 0.3), new V3(0.25, 0.1, 1).normalize(), ['#b88b5a', '#efe9df'][bq], rnd, detail, ['tulipe', 'renoncule'][bq]);
      // des bouquets secs pendus à la panne au-dessus du comptoir
      var ySec = yToit(-2.55) - 0.1;
      for (var bs = 0; bs < 5; bs++) bouquetSec(D, Vg, new V3(-2.55, ySec, cz - 0.8 + bs * 0.4), ['#8b7aa8', '#d8c49a', '#c48e8e', '#a9a37a', '#d6cdb8'][bs], rnd);
      var lx = -1.75, lz = -5.1;
      boite(D, lx, 0.17, lz, 0.6, 0.34, 0.42, BOIS_G, 1);
      occ.push([lx, lz, 0.75, 0.45]);
      for (var b3 = 0; b3 < 3; b3++) bouquetEmballe(D, Vg, new V3(lx - 0.18 + b3 * 0.18, 0.25, lz), new V3((b3 - 1) * 0.12, 1, 0).normalize(), ['#b88b5a', '#e8d6d0', '#b88b5a'][b3], rnd, detail, ['renoncule', 'anemone', 'tulipe'][b3]);
    })();

    function bouquetSec(Dp, Vp, haut, couleur, r) {
      tige(Dp, haut.clone().add(new V3(0, 0.12, 0)), haut.clone().add(new V3(0, 0.06, 0)), haut, 0.002, 0.002, c3('#c2b08a'), 2, 3);
      var cc = c3(couleur);
      for (var k4 = 0; k4 < 14; k4++) {
        var a = k4 * 2.39996, rr = 0.015 + r() * 0.05;
        var bas = haut.clone().add(new V3(Math.cos(a) * rr, -0.3 - r() * 0.08, Math.sin(a) * rr));
        tige(Vp, haut, haut.clone().add(new V3(Math.cos(a) * rr * 0.3, -0.12, Math.sin(a) * rr * 0.3)), bas, 0.0016, 0.0013, c3('#8f8a5e'), 3, 3);
        for (var g4 = 0; g4 < 4; g4++) boule(Vp, bas.x + (r() - 0.5) * 0.012, bas.y - g4 * 0.012, bas.z + (r() - 0.5) * 0.012, 0.006 - g4 * 0.0008, melC(cc, c3('#000000'), r() * 0.25), 0.3, 0.0, 0);
      }
      boite(Dp, haut.x, haut.y + 0.005, haut.z, 0.02, 0.02, 0.02, c3('#c2b08a'), 6);
    }
    /* un bouquet emballé (pour le comptoir et la livraison) : un cornet de papier et des têtes */
    function bouquetEmballe(Dp, Vp, base, dir, papier, r, det, type) {
      var m = orienter(base, dir, 1, r() * 6);
      cornet(Dp, m, c3('#efe9df'), c3(papier), 0.3, 0.11, r);
      var nt = 8;
      for (var i2 = 0; i2 < nt; i2++) {
        var a = i2 * 2.39996, rr = Math.sqrt((i2 + 0.5) / nt) * 0.07;
        var loc = new V3(Math.cos(a) * rr, 0.29 + Math.cos(rr * 12) * 0.03, Math.sin(a) * rr).applyMatrix4(m);
        fleurCoupee(Vp, type, new V3(0, 0.02, 0).applyMatrix4(m), loc, r, i2 % 2 ? 0 : 1, det * 0.8, true);
      }
    }
    /* un cornet : une feuille de soie claire dedans, le papier choisi dehors, le haut un peu froissé */
    function cornet(Dp, m, cDedans, cDehors, haut, rayon, r) {
      for (var pan = 0; pan < 3; pan++) {
        var a0 = pan * PI * 0.72 + r() * 0.4, a1 = a0 + PI * 1.2, nu = 12, nv = 7, base = Dp.n;
        var dedans = pan === 0, c = dedans ? cDedans : cDehors;
        for (var i3 = 0; i3 <= nu; i3++) for (var j3 = 0; j3 <= nv; j3++) {
          var u = i3 / nu, v = j3 / nv, a = mel(a0, a1, u);
          var rr = mel(0.016, rayon * (dedans ? 0.92 : 1 + pan * 0.07), Math.pow(v, 0.8)) + Math.sin(u * 23 + pan * 3) * 0.004 * v;
          var yy = v * haut * (dedans ? 1.08 : 1) * (1 - 0.16 * Math.abs(Math.sin(u * PI * 2.2 + pan))) - (pan ? 0.015 * pan : 0);
          _v.set(Math.cos(a) * rr, yy, Math.sin(a) * rr).applyMatrix4(m);
          Dp.sommet(_v.x, _v.y, _v.z, c, u * 3, v * 3, 6, 0);
        }
        for (i3 = 0; i3 < nu; i3++) for (j3 = 0; j3 < nv; j3++) { var q0 = base + i3 * (nv + 1) + j3, q1 = q0 + nv + 1; Dp.idx.push(q0, q1, q0 + 1, q0 + 1, q1, q1 + 1); }
      }
    }

    /* --- l'ardoise dehors (stop-trottoir) et les lettres dorées sur la vitre au-dessus de la porte */
    var nom = (R.enseigne || 'Fleuriste').replace(/\s+/g, ' ').trim();
    var texOr = toileTexte([nom], 2048, 384, function (x, cv) {
      x.clearRect(0, 0, cv.width, cv.height);
      x.textAlign = 'center'; x.textBaseline = 'middle';
      var pol = R.policeOr || 'italic 300 #px "Spectral", "EB Garamond", Georgia, serif';
      var s = ajusterTaille(x, nom, pol, 230, cv.width * 0.8);
      x.font = pol.replace('#', s);
      x.lineJoin = 'round'; x.lineWidth = Math.max(6, s * 0.06); x.strokeStyle = 'rgba(30,22,10,0.85)';
      x.strokeText(nom, cv.width / 2, cv.height * 0.6);
      var gr = x.createLinearGradient(0, cv.height * 0.3, 0, cv.height * 0.9);
      gr.addColorStop(0, '#f6dc8e'); gr.addColorStop(0.5, '#c8962e'); gr.addColorStop(1, '#f0cf78');
      x.fillStyle = gr; x.fillText(nom, cv.width / 2, cv.height * 0.6);
      x.font = '600 54px "IBM Plex Mono", monospace'; x.fillStyle = '#d8b057';
      x.fillText('F L E U R I S T E', cv.width / 2, cv.height * 0.13);
    });
    var matOr = mat(FRAG_TOILE, { side: T.DoubleSide, transparent: true, depthWrite: false, uniforms: { uTex: { value: texOr }, uOr: { value: 1 } } });
    var or = new T.Mesh(new T.PlaneGeometry(2.2, 0.41), matOr);
    or.position.set(0, 2.78, SL + 0.012); or.renderOrder = 3;
    scene.add(or);
    var texArd = toileTexte([nom], 512, 700, function (x, cv) {
      x.fillStyle = '#26292a'; x.fillRect(0, 0, cv.width, cv.height);
      for (var i4 = 0; i4 < 2500; i4++) { x.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.03) + ')'; x.fillRect(Math.random() * 512, Math.random() * 700, 2, 2); }
      x.fillStyle = 'rgba(240,240,235,0.92)'; x.textAlign = 'center';
      x.font = '600 34px "IBM Plex Mono", monospace'; x.fillText('AUJOURD’HUI', 256, 110);
      var pol = 'italic 300 #px "Spectral", "EB Garamond", Georgia, serif';
      x.font = pol.replace('#', 66); x.fillText('fleurs', 256, 220); x.fillText('de saison', 256, 290);
      x.font = '400 30px "IBM Plex Mono", monospace';
      ['tulipes', 'renoncules', 'mimosa', 'anémones', 'eucalyptus'].forEach(function (l, li) { x.fillText(l, 256, 390 + li * 52); });
      x.strokeStyle = 'rgba(240,240,235,0.7)'; x.lineWidth = 3; x.beginPath(); x.moveTo(170, 340); x.lineTo(342, 340); x.stroke();
    });
    var matArd = mat(FRAG_TOILE, { side: T.DoubleSide, uniforms: { uTex: { value: texArd }, uOr: { value: 0 } } });
    var ard = new T.Group();
    var panneau = new T.Mesh(new T.PlaneGeometry(0.5, 0.68), matArd); panneau.position.set(0, 0.62, 0.02); panneau.rotation.x = -0.18;
    ard.add(panneau);
    var cadre = new Paquet();
    boite(cadre, 0, 0.62, -0.005, 0.58, 0.76, 0.03, c3('#7a5a3c'), 1);
    poutre(cadre, new V3(-0.27, 0, -0.33), new V3(-0.27, 1.0, -0.06), 0.03, 0.03, c3('#7a5a3c'), 1);
    poutre(cadre, new V3(0.27, 0, -0.33), new V3(0.27, 1.0, -0.06), 0.03, 0.03, c3('#7a5a3c'), 1);
    var cadreM = new T.Mesh(cadre.fin(false), matDecor); cadreM.rotation.x = -0.18; cadreM.position.z = 0;
    ard.add(cadreM);
    ard.position.set(2.5, 0.0, SL + 1.7); ard.rotation.y = -0.45;
    scene.add(ard);
    occ.push([2.5, SL + 1.6, 0.6, 0.5]);

    /* --- la porte : deux battants de fer et de verre, qui s'ouvrent quand on entre */
    function battant(sens) {
      var g = new T.Group(), Pb = new Paquet(), Pv = new Paquet();
      var l = 0.92;
      poutre(Pb, new V3(0, 0, 0), new V3(0, 2.5, 0), 0.06, 0.05, FER, 0);
      poutre(Pb, new V3(sens * l, 0, 0), new V3(sens * l, 2.5, 0), 0.06, 0.05, FER, 0);
      [0.03, 0.62, 1.55, 2.47].forEach(function (yy) { poutre(Pb, new V3(0, yy, 0), new V3(sens * l, yy, 0), 0.05, 0.05, FER, 0, PI / 2); });
      boite(Pb, sens * l / 2, 0.32, 0, l - 0.04, 0.58, 0.03, FER, 0);
      // la poignée
      poutre(Pb, new V3(sens * (l - 0.1), 1.0, 0.05), new V3(sens * (l - 0.1), 1.25, 0.05), 0.018, 0.018, c3('#b08d4a'), 2);
      var gv = new T.PlaneGeometry(l - 0.06, 1.85);
      Pv.geo(gv, new M4().makeTranslation(sens * l / 2, 1.57, 0), c3('#ffffff'), 0, 0);
      g.add(new T.Mesh(Pb.fin(false), matDecor));
      var mv = new T.Mesh(Pv.fin(false), matVerre); mv.renderOrder = 2; g.add(mv);
      return g;
    }
    var porteG = battant(1), porteD = battant(-1);
    porteG.position.set(-0.92, 0, SL); porteD.position.set(0.92, 0, SL);
    scene.add(porteG, porteD);

    /* --- dehors : les arbres nus dans la brume, une haie */
    var texArbre = new T.CanvasTexture(toileArbre(alea(7)).canvas);
    var matArbre = new T.ShaderMaterial({ uniforms: Object.assign({}, U, { uTex: { value: texArbre } }), vertexShader: VERT_ARBRE, fragmentShader: '#define RAYONS 0\n' + GLSL_COMMUN + '\n' + FRAG_ARBRE, side: T.DoubleSide });
    var Pa = new Paquet();
    var ra = alea(31);
    for (i = 0; i < 26; i++) {
      var ang = -PI * 0.1 + ra() * PI * 1.9, dist = 22 + ra() * 55;
      var cx = Math.sin(ang) * dist, cz = Math.cos(ang) * dist - 4;
      if (cz > 10 && Math.abs(cx) < 14) cz += 20;
      var haut = 9 + ra() * 11, larg = haut * (0.8 + ra() * 0.4);
      var base = Pa.n, cc = new Col(cx, 0, cz);
      Pa.sommet(-0.5, 0, 0, cc, 0, 0, larg, haut); Pa.sommet(0.5, 0, 0, cc, 1, 0, larg, haut); Pa.sommet(0.5, 1, 0, cc, 1, 1, larg, haut); Pa.sommet(-0.5, 1, 0, cc, 0, 1, larg, haut);
      Pa.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    var arbres = new T.Mesh(Pa.fin(false), matArbre); arbres.frustumCulled = false;
    scene.add(arbres);

    /* --- les maillages statiques */
    var decor = new T.Mesh(D.fin(true), matDecor);
    var vegetal = new T.Mesh(Vg.fin(true), matVeg);
    var verre = new T.Mesh(Vr.fin(false), matVerre); verre.renderOrder = 2;
    scene.add(decor, vegetal, verre);
    occ.slice(0, 28).forEach(function (o, ii) { occU[ii].set(o[0], o[1], o[2], o[3]); });

    /* ================================================================ le bouquet composé, sur la table du milieu */
    var bouquet = new T.Group(); bouquet.position.set(0, TABLE_Y + 0.12, TZ); scene.add(bouquet);
    var morceaux = [];   // {obj, debut, dur, de: V3}
    var horloge = 0;
    var PAPIERS = { kraft: '#b88b5a', blanc: '#f1ede4', sauge: '#9fb09a', poudre: '#e6c3bb', encre: '#2a2e36', journal: '#d9d3c4' };
    function vider() {
      morceaux.forEach(function (mo) { mo.obj.geometry.dispose(); bouquet.remove(mo.obj); });
      morceaux = [];
    }
    var cleBouquet = '';
    function composer(fleurs, papier, instant) {
      var cle = (fleurs || []).join(',') + '|' + papier;
      if (cle === cleBouquet) return;
      cleBouquet = cle;
      vider();
      if (!fleurs || !fleurs.length) return;
      var r2 = alea(fleurs.join('').length * 977 + 13);
      var nT = Math.round(24 * (mobile ? 0.75 : 1)), k2;
      var fillers = fleurs.filter(function (f) { return f === 'eucalyptus' || f === 'mimosa'; });
      var vraies = fleurs.filter(function (f) { return f !== 'eucalyptus' && f !== 'mimosa'; });
      if (!vraies.length) vraies = fleurs;
      for (k2 = 0; k2 < nT; k2++) {
        var tt = (k2 + 0.5) / nT, ph = Math.acos(1 - tt * 0.9), th = k2 * 2.39996;
        var dd = new V3(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
        var bord = tt > 0.62;
        var type = bord && fillers.length ? fillers[k2 % fillers.length] : vraies[k2 % vraies.length];
        var Pm = new Paquet();
        var tete0 = new V3(0, 0.17, 0).addScaledVector(dd, 0.15 + (bord ? 0.035 : 0));
        var pied = new V3(-dd.x * 0.05, -0.12, -dd.z * 0.05);
        var teinte = type === 'tulipe' ? [0, 6, 2][k2 % 3] : (type === 'renoncule' ? [0, 1, 5][k2 % 3] : (type === 'rose' ? [1, 0, 3][k2 % 3] : (type === 'anemone' ? [0, 1, 2][k2 % 3] : (type === 'hellebore' ? [0, 1][k2 % 2] : 0))));
        if (type === 'eucalyptus' || type === 'mimosa') rameau(Pm, type, pied, tete0.clone().addScaledVector(dd, 0.06), r2, 1);
        else fleurCoupee(Pm, type, pied, tete0, r2, teinte, 1.15, k2 % 3 !== 0);
        var o = new T.Mesh(Pm.fin(true), matVeg);
        bouquet.add(o);
        morceaux.push({ obj: o, debut: instant ? -9 : horloge + 0.08 * k2, dur: 0.9, de: new V3(dd.x * 0.6, 0.9, dd.z * 0.6) });
      }
      // le papier, puis le ruban
      var Pp = new Paquet();
      cornet(Pp, new M4().makeTranslation(0, -0.04, 0), c3(papier === 'blanc' ? '#e6dfd2' : '#f3eee6'), c3(PAPIERS[papier] || PAPIERS.kraft), 0.25, 0.19, r2);
      var op = new T.Mesh(Pp.fin(true), matDecor); bouquet.add(op);
      morceaux.push({ obj: op, debut: instant ? -9 : horloge + 0.08 * nT + 0.1, dur: 0.8, papier: true });
      var Pr = new Paquet();
      Pr.geo(new T.TorusGeometry(0.03, 0.006, 6, 20).rotateX(PI / 2), new M4().makeTranslation(0, 0.0, 0), c3(papier === 'encre' ? '#c9a46a' : '#b63a4a'), 6, 0);
      var orb = new T.Mesh(Pr.fin(false), matDecor); bouquet.add(orb);
      morceaux.push({ obj: orb, debut: instant ? -9 : horloge + 0.08 * nT + 0.6, dur: 0.5 });
    }
    function animerBouquet() {
      morceaux.forEach(function (mo) {
        var t = Math.min(1, Math.max(0, (horloge - mo.debut) / mo.dur)), e = 1 - Math.pow(1 - t, 3);
        mo.obj.visible = t > 0;
        if (mo.papier) { mo.obj.scale.set(mel(0.2, 1, e), mel(0.05, 1, e), mel(0.2, 1, e)); mo.obj.rotation.y = (1 - e) * 1.4; }
        else if (mo.de) { mo.obj.position.copy(mo.de).multiplyScalar(1 - e); mo.obj.scale.setScalar(mel(0.6, 1, e)); mo.obj.rotation.y = (1 - e) * 0.8; }
        else mo.obj.scale.setScalar(e);
      });
    }

    /* ================================================================ la caméra : un chemin par page */
    function P(x2, y2, z2) { return new V3(x2, y2, z2); }
    var CHEMINS = {
      accueil: [
        { t: 0.0, pos: P(2.7, 1.3, SL + 4.8), cible: P(-0.25, 1.55, SL - 0.5), fov: 44 },
        { t: 0.3, pos: P(0.9, 1.45, SL + 2.6), cible: P(0.0, 1.5, SL - 1.5), fov: 46 },
        { t: 0.52, pos: P(0.05, 1.55, SL + 0.3), cible: P(0.0, 1.4, SL - 4), fov: 52 },
        { t: 0.76, pos: P(0.1, 1.6, 4.2), cible: P(-1.0, 1.1, 0), fov: 54 },
        { t: 1.0, pos: P(-0.7, 1.65, 2.3), cible: P(0.5, 1.1, -3.5), fov: 54 }
      ],
      bouquets: [
        { t: 0, pos: P(-0.2, 1.55, 1.6), cible: P(-2.6, 0.75, 3.6), fov: 48 },
        { t: 0.5, pos: P(-0.8, 1.35, 2.6), cible: P(-2.7, 0.7, 4.4), fov: 44 },
        { t: 1, pos: P(-0.9, 1.25, 5.0), cible: P(-2.6, 0.65, 2.2), fov: 46 }
      ],
      composer: [
        { t: 0, pos: P(0.15, 1.6, TZ + 1.35), cible: P(0, 1.15, TZ), fov: 36 },
        { t: 1, pos: P(-0.85, 1.5, TZ + 1.0), cible: P(0, 1.12, TZ), fov: 34 }
      ],
      mariages: [
        { t: 0, pos: P(0.0, 1.55, -1.6), cible: P(0, 1.65, AZ), fov: 46 },
        { t: 0.6, pos: P(0.45, 1.45, -3.6), cible: P(0, 1.45, AZ + 0.3), fov: 42 },
        { t: 1, pos: P(-0.35, 1.3, -4.5), cible: P(0.15, 1.25, AZ + 0.65), fov: 38 }
      ],
      deuil: [
        { t: 0, pos: P(1.2, 1.42, -2.65), cible: P(2.7, 1.1, -4.45), fov: 40 },
        { t: 1, pos: P(1.75, 1.3, -3.4), cible: P(2.7, 1.12, -4.45), fov: 36 }
      ],
      plantes: [
        { t: 0, pos: P(0.6, 1.55, 1.0), cible: P(2.95, 1.0, 3.0), fov: 48 },
        { t: 0.5, pos: P(1.2, 1.4, 2.2), cible: P(2.95, 1.05, 3.9), fov: 44 },
        { t: 1, pos: P(1.1, 1.35, 5.0), cible: P(2.8, 1.05, 2.2), fov: 46 }
      ],
      boutique: [
        { t: 0, pos: P(0.2, 1.62, -0.9), cible: P(-2.8, 1.0, -3.3), fov: 46 },
        { t: 0.5, pos: P(-1.0, 1.5, -1.7), cible: P(-2.8, 0.95, -3.8), fov: 42 },
        { t: 1, pos: P(-0.6, 1.45, -3.9), cible: P(-1.75, 0.45, -5.1), fov: 44 }
      ]
    };
    function surChemin(nomP, p, out) {
      var ch = CHEMINS[nomP] || CHEMINS.accueil;
      p = Math.min(1, Math.max(0, p));
      var i2 = 0; while (i2 < ch.length - 2 && p > ch[i2 + 1].t) i2++;
      var a = ch[i2], b = ch[Math.min(i2 + 1, ch.length - 1)];
      var t = b.t > a.t ? (p - a.t) / (b.t - a.t) : 0; t = t * t * (3 - 2 * t);
      // Catmull-Rom sur les positions pour que les virages soient doux
      var a0 = ch[Math.max(0, i2 - 1)], b1 = ch[Math.min(ch.length - 1, i2 + 2)];
      out.pos.set(cr(a0.pos.x, a.pos.x, b.pos.x, b1.pos.x, t), cr(a0.pos.y, a.pos.y, b.pos.y, b1.pos.y, t), cr(a0.pos.z, a.pos.z, b.pos.z, b1.pos.z, t));
      out.cible.lerpVectors(a.cible, b.cible, t);
      out.fov = mel(a.fov, b.fov, t);
      return out;
    }
    function cr(p0, p1, p2, p3, t) { var t2 = t * t, t3 = t2 * t; return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); }

    var etat = { page: 'accueil', p: 0, decal: 0, cibleDecal: 0, decalY: 0, cibleDecalY: 0 };
    var vue = { pos: new V3(), cible: new V3(), fov: 45 }, voulu = { pos: new V3(), cible: new V3(), fov: 45 };
    var trajet = null;   // { de: {pos,cible,fov}, t0, dur }
    surChemin('accueil', 0, vue);

    function page(nomP, instant) {
      if (!CHEMINS[nomP]) nomP = 'accueil';
      if (nomP === etat.page && !instant) return;
      var de = { pos: vue.pos.clone(), cible: vue.cible.clone(), fov: vue.fov };
      etat.page = nomP; etat.p = 0;
      if (instant) { surChemin(nomP, 0, vue); trajet = null; return; }
      var vers = surChemin(nomP, 0, { pos: new V3(), cible: new V3(), fov: 45 });
      // le chemin : par la porte si l'on vient du dehors, sinon par l'allée du milieu, à hauteur d'homme
      var pts = [de.pos.clone()];
      var dehorsDe = de.pos.z > SL - 0.2, dehorsVers = vers.pos.z > SL - 0.2;
      if (dehorsDe !== dehorsVers) {
        var a1 = dehorsDe ? P(0.1, 1.6, SL + 1.4) : P(0.0, 1.6, SL - 1.6), a2 = dehorsDe ? P(0.0, 1.6, SL - 1.6) : P(0.1, 1.6, SL + 1.4);
        pts.push(a1, a2);
      } else if (!dehorsDe) {
        var mi = new V3().lerpVectors(de.pos, vers.pos, 0.5); mi.x *= 0.25; mi.y = Math.max(mi.y, 1.65); pts.push(mi);
      }
      pts.push(vers.pos.clone());
      var long = 0; for (var q = 1; q < pts.length; q++) long += pts[q].distanceTo(pts[q - 1]);
      trajet = { de: de, t0: horloge, dur: Math.min(2.8, 1.4 + long * 0.1), pts: pts };
    }
    function progres(p) { etat.p = p; }
    function cadrage(x2, y2) { etat.cibleDecal = x2 || 0; etat.cibleDecalY = y2 || 0; }

    /* la porte s'ouvre quand la caméra s'en approche */
    function porte() {
      var d = vue.pos.z - SL, prox = 1 - lisse(1.2, 4.2, d) ;
      var a = eio(Math.min(1, Math.max(0, prox))) * 1.75;
      porteG.rotation.y = -a; porteD.rotation.y = a;
    }

    /* ================================================================ la boucle */
    var largeur = 1, hauteur = 1, actif = true, dernier = performance.now(), raf = 0, perdu = false;
    function redim() {
      var w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
      if (w === largeur && h === hauteur) return;
      largeur = w; hauteur = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
    }
    var depart = performance.now();
    function image(maintenant) {
      raf = requestAnimationFrame(image);
      if (!actif || perdu) { dernier = maintenant; return; }
      var dt = Math.min(0.05, (maintenant - dernier) / 1000); dernier = maintenant;
      horloge += dt;
      U.uTemps.value = (maintenant - depart) / 1000;
      redim();
      surChemin(etat.page, etat.p, voulu);
      if (trajet) {
        var t = Math.min(1, (horloge - trajet.t0) / trajet.dur), e = eio(t);
        var pts = trajet.pts; pts[pts.length - 1].copy(voulu.pos);
        var nseg = pts.length - 1, u = e * nseg, si = Math.min(nseg - 1, Math.floor(u)), tl = u - si;
        var p0 = pts[Math.max(0, si - 1)], p1 = pts[si], p2 = pts[si + 1], p3 = pts[Math.min(nseg, si + 2)];
        vue.pos.set(cr(p0.x, p1.x, p2.x, p3.x, tl), cr(p0.y, p1.y, p2.y, p3.y, tl), cr(p0.z, p1.z, p2.z, p3.z, tl));
        vue.cible.lerpVectors(trajet.de.cible, voulu.cible, eio(Math.min(1, t * 1.15)));
        vue.fov = mel(trajet.de.fov, voulu.fov, e);
        if (t >= 1) trajet = null;
      } else {
        var k3 = 1 - Math.exp(-dt * 7);
        vue.pos.lerp(voulu.pos, k3); vue.cible.lerp(voulu.cible, k3); vue.fov = mel(vue.fov, voulu.fov, k3);
      }
      etat.decal = mel(etat.decal, etat.cibleDecal, 1 - Math.exp(-dt * 5)); etat.decalY = mel(etat.decalY, etat.cibleDecalY, 1 - Math.exp(-dt * 5));
      // le champ est donné pour un écran large ; en portrait on l'ouvre pour garder la même largeur de scène
      var asp = largeur / hauteur, fov = vue.fov;
      if (asp < 1.5) fov = 2 * Math.atan(Math.tan(fov * PI / 360) * Math.min(1.75, 1.5 / asp)) * 180 / PI;
      camera.fov = Math.min(fov, 78);
      camera.position.copy(vue.pos);
      camera.lookAt(vue.cible);
      if (Math.abs(etat.decal) > 0.001 || Math.abs(etat.decalY) > 0.001) camera.setViewOffset(largeur, hauteur, etat.decal * largeur, etat.decalY * hauteur, largeur, hauteur); else camera.clearViewOffset();
      camera.updateProjectionMatrix();
      porte();
      animerBouquet();
      renderer.render(scene, camera);
      if (++nbImages === 3) { attentes.forEach(function (cb) { setTimeout(cb, 0); }); attentes = []; }
    }
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); perdu = true; }, false);
    canvas.addEventListener('webglcontextrestored', function () { perdu = false; }, false);
    document.addEventListener('visibilitychange', function () { if (document.hidden) actif = false; else { actif = true; dernier = performance.now(); } });
    redim();
    // première image tout de suite (les shaders se compilent ici)
    surChemin('accueil', 0, voulu);
    camera.position.copy(vue.pos); camera.lookAt(vue.cible); camera.updateProjectionMatrix();
    renderer.compile(scene, camera);
    var nbImages = 0, attentes = [];
    raf = requestAnimationFrame(image);

    return {
      pret: function (cb) { if (nbImages > 2) cb(); else attentes.push(cb); },
      page: page, progres: progres, cadrage: cadrage,
      bouquet: function (fleurs, papier, instant) { composer(fleurs, papier, instant); },
      actif: function (b) { actif = !!b; dernier = performance.now(); },
      redim: function () { largeur = 0; redim(); },
      infos: function () { return { decor: decor.geometry.index.count / 3, vegetal: vegetal.geometry.index.count / 3, verre: verre.geometry.index.count / 3, triangles: renderer.info.render.triangles, appels: renderer.info.render.calls, page: etat.page, p: etat.p }; },
      detruire: function () { cancelAnimationFrame(raf); renderer.dispose(); }
    };
  }

  window.Serre3D = {
    creer: function (canvas, reglages) {
      try { return creer(canvas, reglages || {}); } catch (e) { if (window.console) console.error(e); return null; }
    },
    ambiances: Object.keys(AMBIANCES)
  };
})();
