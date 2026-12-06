/* Famille « bars--3d » (05/12/2026) : la scène 3D du comptoir en zinc, construite en code (three.js r161, window.THREE).
   Une salle de bar en fin d'après-midi : un long comptoir en zinc (bec de corbin roulé, façade en bois verni à panneaux,
   repose-pieds en laiton), des tabourets, l'arrière-bar carrelé avec ses étagères de bouteilles sans étiquette, des
   piles de verres sur un torchon, et une grande vitrine à croisillons par laquelle entre UN seul soleil, bas et chaud.
   Le soleil descend avec le défilement : ses carreaux de lumière glissent sur le zinc puis montent sur les bouteilles.
   Verres, liquides, glaçons, bouteilles, rayons de soleil et poussière sont des matières écrites à la main (ShaderMaterial) :
   reflets de la salle, absorption du liquide plus forte au cœur, liquide qui s'allume à contre-jour, ombre et caustique
   colorée sur le zinc. Le masque des croisillons est calculé exactement (même géométrie que la vitrine).
   Aucun modèle téléchargé, aucune image, aucune marque : géométries procédurales, textures dessinées au canevas.
   API : window.Zinc3D.init(canvas, {palette, type, mobile, nom, ville, police}) -> vrai si WebGL marche ;
   .pose({px,py,pz,tx,ty,tz,fov,ox,heure}, immediat) ; .verre(sorte) ; .carton([l1,l2,l3]) ; .pause(bool) ; .redim(). */
(function () {
  'use strict';
  var T = window.THREE;
  var API = { ok: false };
  window.Zinc3D = API;
  if (!T) return;

  /* ---------------- outils ---------------- */
  function alea(g) { g = g % 2147483647; if (g <= 0) g += 2147483646; return function () { g = g * 16807 % 2147483647; return (g - 1) / 2147483646; }; }
  function bruit(graine) {
    var r = alea(graine), P = new Float32Array(512);
    for (var i = 0; i < 512; i++) P[i] = r();
    function h(x, y) { return P[((x & 255) + ((y & 255) * 57 & 255)) & 511]; }
    return function (x, y) {
      var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      var a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
  }
  function fbm(n, x, y, o) { var s = 0, a = 0.5, f = 1, t = 0; for (var i = 0; i < (o || 4); i++) { s += a * n(x * f, y * f); t += a; a *= 0.5; f *= 2.03; } return s / t; }
  function canevas(l, h) { var c = document.createElement('canvas'); c.width = l; c.height = h; return c; }
  function texture(c, srgb, rep) {
    var t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    if (srgb) t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    if (rep) t.repeat.set(rep[0], rep[1]);
    return t;
  }
  function col(c) { return new T.Color(c); }
  function rgb(c) { var o = new T.Color(c); o.convertLinearToSRGB(); return [o.r * 255, o.g * 255, o.b * 255]; }
  function sm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return a + (b - a) * t; }

  /* ---------------- la salle (mètres) ---------------- */
  var SALLE = { x0: -4.7, x1: 4.7, zf: -1.5, zv: 2.7, ev: 0.12, h: 3.3 };
  var COMPTOIR = { x0: -3.3, x1: 3.3, y: 1.1, zAv: 0.27, zAr: -0.36 };
  // la vitrine : trois baies, un meneau et une traverse chacune ; le masque du soleil (GLSL et JS) suit ces chiffres
  var BAIES = { x: [-2.3, 0, 2.3], l: 1.9, yb: 0.8, yh: 2.75, ym: 2.15, cadre: 0.06, men: 0.055 };
  var ZM = SALLE.zv + SALLE.ev * 0.5; // plan du masque

  /* ---------------- les palettes de la scène ---------------- */
  var PAL = {
    citron: { carreau: '#f2eee5', joint: '#cfc7b6', bois: 'chene', mur: '#efe6d3', sol: 'cabochon', accent: '#e9b41e', encre: '#1e2b25', torchon: '#b8342b', assise: '#7a4b2a' },
    menthe: { carreau: '#cfe2d4', joint: '#a9bfb0', bois: 'noyer', mur: '#e8ecdf', sol: 'cabochon', accent: '#2e8a68', encre: '#15302a', torchon: '#2e6f9e', assise: '#5b3a22' },
    campari: { carreau: '#f5ede2', joint: '#d3c4b0', bois: 'acajou', mur: '#e7c39b', sol: 'tomette', accent: '#cf2f25', encre: '#2a1512', torchon: '#cf2f25', assise: '#3b2418' },
    azur: { carreau: '#3d68b3', joint: '#d9dde3', bois: 'clair', mur: '#ece7dc', sol: 'cabochon', accent: '#2a56c8', encre: '#14233c', torchon: '#2a56c8', assise: '#8a5a33' },
    abricot: { carreau: '#e2b48a', joint: '#f0e4d2', bois: 'noyer', mur: '#f1dcc4', sol: 'tomette', accent: '#e8742a', encre: '#3a1f12', torchon: '#e8742a', assise: '#5b3a22' }
  };
  var BOIS = { chene: ['#a8743f', '#b9844c', '#9a6735'], noyer: ['#5e3b22', '#6d462a', '#53331d'], acajou: ['#6e2a18', '#7c3420', '#61241a'], clair: ['#c19463', '#cfa372', '#b4865a'] };
  var LIQ = {
    vin: { c: '#4a0614', a: 0.99, g: '#b01a2c', t: '#b8182a', ak: 0.75 }, biere: { c: '#9a5606', a: 1.0, g: '#ffa41c', t: '#f29a1e', ak: 0.42 }, ambree: { c: '#9a4a12', a: 0.9, g: '#e07a2a' },
    negroni: { c: '#7e0c08', a: 0.9, g: '#ff3a1a', t: '#ff4a26', ak: 0.62 }, spritz: { c: '#d8480e', a: 0.86, g: '#ff8a26', t: '#ff9a40', ak: 0.5 }, eau: { c: '#dfe9ea', a: 0.14, g: '#ffffff' },
    citronnade: { c: '#e8e0a2', a: 0.42, g: '#fff2a0', t: '#fff4c4', ak: 0.8 }, whisky: { c: '#a85a14', a: 0.8, g: '#f0a040' }, gin: { c: '#e8eee6', a: 0.12, g: '#ffffff' },
    vert: { c: '#4f7a1c', a: 0.88, g: '#a6d04a' }, rouge: { c: '#8a1616', a: 0.9, g: '#e0402a' }, cafe: { c: '#2a160c', a: 1, g: '#6a3a18' }, blanc: { c: '#e6d68a', a: 0.5, g: '#fff0a0' }
  };

  var R, scene, cam, canvas, mobile = false, P, larg = 1, haut = 1, pr = 1, horloge, visible = true, dernierT = 0;
  var U; // uniformes partagés (soleil, salle)
  var S = new T.Vector3(); // direction du soleil (vers lui)
  var soleil, hemi, maj = []; // maj : fonctions appelées à chaque image
  var hero = null, carton = null, sousBock = null, aiguilles = null, decals = [];

  /* ---------------- GLSL commun : soleil, masque de la vitrine, salle réfléchie ---------------- */
  var GLSL = [
    'uniform vec3 uSoleil; uniform vec3 uSoleilC; uniform vec3 uMur; uniform vec3 uSol; uniform vec3 uFen; uniform float uT;',
    'float rectDoux(vec2 q, vec2 a, vec2 b, float f){ vec2 s = smoothstep(a - f, a + f, q) * (1.0 - smoothstep(b - f, b + f, q)); return s.x * s.y; }',
    'float ensoleille(vec3 p){',
    '  if (uSoleil.z < 0.02) return 0.0;',
    '  float t = (' + ZM.toFixed(3) + ' - p.z) / uSoleil.z; if (t < 0.0) return 1.0;',
    '  vec3 q = p + uSoleil * t; float f = 0.004 + t * 0.006; float s = 0.0;',
    '  for (int i = 0; i < 3; i++) {',
    '    float bx = (i == 0) ? ' + BAIES.x[0].toFixed(2) + ' : ((i == 1) ? ' + BAIES.x[1].toFixed(2) + ' : ' + BAIES.x[2].toFixed(2) + ');',
    '    float h = ' + (BAIES.l / 2 - BAIES.cadre).toFixed(3) + ';',
    '    float o = rectDoux(q.xy, vec2(bx - h, ' + (BAIES.yb + BAIES.cadre).toFixed(3) + '), vec2(bx + h, ' + (BAIES.yh - BAIES.cadre).toFixed(3) + '), f);',
    '    o *= smoothstep(' + (BAIES.men / 2).toFixed(4) + ' - f, ' + (BAIES.men / 2).toFixed(4) + ' + f, abs(q.x - bx));',
    '    o *= smoothstep(' + (BAIES.men / 2).toFixed(4) + ' - f, ' + (BAIES.men / 2).toFixed(4) + ' + f, abs(q.y - ' + BAIES.ym.toFixed(3) + '));',
    '    s += o;',
    '  }',
    '  return s;',
    '}',
    // la salle vue en reflet : sol, murs, plafond clair, la vitrine très lumineuse côté +z, le soleil
    'vec3 salle(vec3 d){',
    '  vec3 c = mix(uSol * 0.3, uMur * 0.42, smoothstep(-0.35, 0.15, d.y));',
    '  c = mix(c, vec3(1.0, 0.95, 0.88) * 0.6, smoothstep(0.55, 0.95, d.y));',
    '  float fen = smoothstep(0.15, 0.55, d.z) * smoothstep(-0.25, 0.0, d.y) * (1.0 - smoothstep(0.42, 0.62, d.y));',
    '  fen *= 0.65 + 0.35 * step(0.04, abs(fract(d.x * 2.2 + 0.5) - 0.5));',
    '  c = mix(c, uFen * 3.2, fen);',
    '  c += uSoleilC * pow(max(dot(d, uSoleil), 0.0), 900.0) * 30.0;',
    '  return c;',
    '}'
  ].join('\n');

  /* ---------------- matières écrites à la main ---------------- */
  // Le verre : il ne fait qu'ajouter des reflets (salle, soleil) et assombrir un peu ce qu'il y a derrière.
  function matVerre(teinte, absorbe) {
    return new T.ShaderMaterial({
      uniforms: uni({ uTeinte: { value: col(teinte || '#eef3ef') }, uAbs: { value: absorbe || 0.05 } }),
      vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: GLSL + '\nuniform vec3 uTeinte; uniform float uAbs; varying vec3 vN; varying vec3 vP;\n' +
        'void main(){ vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vP); if (!gl_FrontFacing) n = -n;\n' +
        ' float nv = abs(dot(n, v)); float fr = 0.04 + 0.96 * pow(1.0 - nv, 5.0);\n' +
        ' vec3 r = reflect(-v, n); float sun = ensoleille(vP);\n' +
        ' vec3 c = salle(r) * fr * 0.55;\n' +
        ' vec3 h = normalize(uSoleil + v); c += uSoleilC * pow(max(dot(n, h), 0.0), 700.0) * 14.0 * sun;\n' +
        ' float bord = pow(1.0 - nv, 3.2);\n' +
        ' c += uTeinte * uSoleilC * sun * pow(max(dot(-v, uSoleil), 0.0), 6.0) * 0.22 * (0.08 + bord);\n' +
        ' float ligne = smoothstep(0.3, 0.1, nv); float a = clamp(uAbs + bord * 0.4 + fr * 0.1 + ligne * 0.3, 0.0, 0.92);\n' +
        ' gl_FragColor = vec4(c + uTeinte * a * 0.06 * (0.4 + 0.6 * sun), a);\n' +
        ' #include <tonemapping_fragment>\n #include <colorspace_fragment>\n}',
      transparent: true, depthWrite: false, side: T.DoubleSide,
      blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor
    });
  }
  // Le liquide : absorption plus forte au cœur (le chemin y est plus long), lumière diffuse, et il s'allume à contre-jour.
  function matLiquide(sorte) {
    var L = LIQ[sorte] || LIQ.vin;
    var m = new T.ShaderMaterial({
      uniforms: uni({ uC: { value: col(L.c) }, uG: { value: col(L.g) }, uA: { value: L.a }, uAk: { value: 1 } }),
      vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: GLSL + '\nuniform vec3 uC; uniform vec3 uG; uniform float uA; uniform float uAk; varying vec3 vN; varying vec3 vP;\n' +
        'void main(){ vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vP);\n' +
        ' float nv = clamp(dot(n, v), 0.0, 1.0); float fr = 0.02 + 0.98 * pow(1.0 - nv, 5.0);\n' +
        ' float sun = ensoleille(vP);\n' +
        ' float coeur = mix(0.55, 1.0, nv);\n' +
        ' float a = clamp(uA * uAk * (0.74 + 0.4 * coeur), 0.0, 1.0);\n' +
        ' vec3 amb = mix(uSol, uMur, 0.6) * 0.42 + vec3(0.06);\n' +
        ' float dif = max(dot(n, uSoleil) * 0.5 + 0.5, 0.0);\n' +
        ' vec3 c = uC * (amb + uSoleilC * dif * sun * 0.55);\n' +
        ' float contre = pow(max(dot(-v, uSoleil), 0.0), 2.5);\n' +
        ' vec3 gs = mix(uG, uG * uG / max(max(uG.r, uG.g), max(uG.b, 0.001)), 0.15);\n' +
        ' c += gs * uSoleilC * sun * (0.1 + contre * 0.8) * (1.1 - coeur * 0.55);\n' +
        ' c += gs * uSoleilC * sun * pow(max(dot(-v, uSoleil), 0.0), 14.0) * 0.55 * coeur;\n' +
        ' c = c * a + salle(reflect(-v, n)) * fr * 0.6;\n' +
        ' vec3 h = normalize(uSoleil + v); c += uSoleilC * pow(max(dot(n, h), 0.0), 500.0) * 8.0 * sun;\n' +
        ' gl_FragColor = vec4(c, a);\n' +
        ' #include <tonemapping_fragment>\n #include <colorspace_fragment>\n}',
      transparent: true, depthWrite: false,
      blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor
    });
    m.userData.sorte = sorte;
    return m;
  }
  function matFiltre(sorte) {
    var L = LIQ[sorte] || LIQ.vin;
    return new T.ShaderMaterial({
      uniforms: { uT: { value: col(L.t || L.g) } },
      vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'uniform vec3 uT; varying vec3 vN; varying vec3 vP;\n' +
        'void main(){ vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vP); float nv = clamp(dot(n, v), 0.0, 1.0);\n' +
        ' float ep = mix(0.75, 1.5, nv); gl_FragColor = vec4(pow(max(uT, vec3(0.0005)), vec3(ep)), 1.0); }',
      transparent: true, depthWrite: false, toneMapped: false,
      blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor
    });
  }
  function changerLiquide(m, sorte) { var L = LIQ[sorte] || LIQ.vin; m.uniforms.uC.value.set(L.c); m.uniforms.uG.value.set(L.g); m.uniforms.uA.value = L.a; }
  // La glace : claire, des bulles et des fêlures dessinées par le bruit, bords plus blancs.
  function matGlace(liq) {
    return new T.ShaderMaterial({
      uniforms: uni({ uC: { value: col('#e9f2f4') }, uNiv: { value: -10 }, uLiqC: { value: col(liq ? (LIQ[liq] || LIQ.vin).g : '#ffffff') } }),
      vertexShader: 'varying vec3 vN; varying vec3 vP; varying vec3 vL; void main(){ vL = position; vec4 w = modelMatrix * vec4(position,1.0); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: GLSL + '\nuniform vec3 uC; uniform float uNiv; uniform vec3 uLiqC; varying vec3 vN; varying vec3 vP; varying vec3 vL;\n' +
        'float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }\n' +
        'float n3(vec3 p){ vec3 i = floor(p); vec3 f = fract(p); f = f*f*(3.0-2.0*f);\n' +
        ' return mix(mix(mix(h3(i), h3(i+vec3(1,0,0)), f.x), mix(h3(i+vec3(0,1,0)), h3(i+vec3(1,1,0)), f.x), f.y), mix(mix(h3(i+vec3(0,0,1)), h3(i+vec3(1,0,1)), f.x), mix(h3(i+vec3(0,1,1)), h3(i+vec3(1,1,1)), f.x), f.y), f.z); }\n' +
        'void main(){ vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vP);\n' +
        ' float nv = abs(dot(n, v)); float fr = 0.03 + 0.97 * pow(1.0 - nv, 4.0); float sun = ensoleille(vP);\n' +
        ' float fel = smoothstep(0.62, 0.7, n3(vL * 90.0)) * 0.6 + smoothstep(0.55, 0.9, n3(vL * 260.0)) * 0.25;\n' +
        ' float a = clamp(0.06 + fr * 0.35 + fel * 0.22 + pow(1.0 - nv, 2.0) * 0.16, 0.0, 0.8);\n' +
        ' vec3 c = uC * a * (0.22 + 0.3 * sun * uSoleilC) + salle(reflect(-v, n)) * fr * 0.6;\n' +
        ' vec3 h = normalize(uSoleil + v); c += uSoleilC * pow(max(dot(n, h), 0.0), 300.0) * 5.0 * sun;\n' +
        ' c += uSoleilC * sun * pow(max(dot(-v, uSoleil), 0.0), 4.0) * 0.25 * (0.3 + fel);\n' +
        ' float sous = 1.0 - smoothstep(uNiv - 0.002, uNiv + 0.002, vP.y); c = mix(c, c * uLiqC * 1.6, sous); a *= mix(1.0, 0.4, sous);\n' +
        ' gl_FragColor = vec4(c, a);\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n}',
      transparent: true, depthWrite: false,
      blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor
    });
  }

  // des uniformes propres à une matière, plus ceux de la salle PARTAGÉS (merge les copierait)
  function uni(extra) { var o = T.UniformsUtils.clone(extra); for (var k in U) o[k] = U[k]; return o; }

  /* ---------------- géométries ---------------- */
  // un profil (z, y) tiré le long de x : le bec de corbin du zinc, les moulures
  function profilTire(pts, x0, x1, ech) {
    var n = pts.length, pos = [], nor = [], uv = [], idx = [], lon = [0], i;
    for (i = 1; i < n; i++) lon[i] = lon[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    for (var k = 0; k < 2; k++) {
      var x = k ? x1 : x0;
      for (i = 0; i < n; i++) {
        var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
        var tz = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tz, ty) || 1;
        pos.push(x, pts[i][1], pts[i][0]);
        nor.push(0, tz / l, -ty / l);
        uv.push(x * (ech || 1), lon[i] * (ech || 1));
      }
    }
    for (i = 0; i < n - 1; i++) idx.push(i, i + 1, n + i, i + 1, n + i + 1, n + i);
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }
  // tour : profil [r, y] fermé (extérieur puis intérieur) ; seg segments
  function tour(pts, seg) {
    return new T.LatheGeometry(pts.map(function (p) { return new T.Vector2(Math.max(0.00001, p[0]), p[1]); }), seg || (mobile ? 28 : 56));
  }
  // un profil lisse à partir de quelques points (Catmull-Rom)
  function lisse(pts, nb) {
    var c = new T.SplineCurve(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }));
    return c.getPoints(nb || 24).map(function (p) { return [p.x, p.y]; });
  }
  // la paroi d'un verre : profil extérieur (du pied à la lèvre), épaisseur
  function paroi(ext, ep, fond) {
    var res = ext.slice(), n = ext.length, i;
    var top = ext[n - 1];
    res.push([top[0] - ep * 0.5, top[1] + ep * 0.35]);
    for (i = n - 1; i >= 0; i--) {
      var y = ext[i][1];
      if (y < fond) break;
      res.push([Math.max(0.0005, ext[i][0] - ep), y]);
    }
    res.push([0, fond]);
    return res;
  }
  // rayon intérieur d'un profil à la hauteur y
  function rayonA(ext, ep, y) {
    for (var i = 1; i < ext.length; i++) if (ext[i][1] >= y) { var a = ext[i - 1], b = ext[i], t = (y - a[1]) / ((b[1] - a[1]) || 1); return Math.max(0.001, mix(a[0], b[0], t) - ep); }
    return ext[ext.length - 1][0] - ep;
  }
  // le liquide d'un verre jusqu'à la hauteur h (avec un ménisque à peine relevé)
  function geoLiquide(ext, ep, fond, h) {
    var pts = [[0, fond + 0.0005]], N = 10, i;
    var y0 = fond + 0.0005;
    for (i = 0; i <= N; i++) { var y = mix(y0, h, i / N); pts.push([rayonA(ext, ep, y) - 0.0004, y]); }
    var rh = rayonA(ext, ep, h) - 0.0004;
    pts.push([rh * 0.97, h + 0.0012]);
    pts.push([rh * 0.6, h + 0.0004]);
    pts.push([0, h + 0.0003]);
    return tour(pts, mobile ? 28 : 48);
  }
  // un glaçon : cube aux arêtes arrondies, un peu irrégulier
  function geoGlacon(cote, r, graine) {
    var g = new T.BoxGeometry(1, 1, 1, 5, 5, 5), p = g.attributes.position, v = new T.Vector3(), q = new T.Vector3(), al = alea(graine || 7);
    var dx = 0.9 + al() * 0.2, dy = 0.85 + al() * 0.2, dz = 0.9 + al() * 0.2;
    for (var i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      q.set(Math.max(-0.5 + r, Math.min(0.5 - r, v.x)), Math.max(-0.5 + r, Math.min(0.5 - r, v.y)), Math.max(-0.5 + r, Math.min(0.5 - r, v.z)));
      v.sub(q).normalize().multiplyScalar(r).add(q);
      p.setXYZ(i, v.x * cote * dx, v.y * cote * dy, v.z * cote * dz);
    }
    g.computeVertexNormals();
    return g;
  }

  /* ---------------- textures dessinées ---------------- */
  var TX = 1024;
  // le zinc : gris doux, voiles d'essuyage, cernes de verres, petites rayures ; carte de couleur et de rugosité
  function texZinc() {
    var N = mobile ? 512 : 1024, c = canevas(N, N), x = c.getContext('2d'), cr = canevas(N, N), xr = cr.getContext('2d');
    var n = bruit(41), n2 = bruit(77), r = alea(5), i, j;
    var im = x.createImageData(N, N), d = im.data, ir = xr.createImageData(N, N), dr = ir.data, k = 1024 / N;
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
      var I = i * k, J = j * k, p = (j * N + i) * 4;
      var voile = fbm(n, I / 260, J / 90, 4), essuie = Math.sin(I / 37 + fbm(n2, I / 200, J / 200, 3) * 9) * 0.5 + 0.5;
      var g = 0.84 + 0.12 * voile + 0.03 * (n2(I * 0.6, J * 0.6) - 0.5);
      d[p] = 188 * g; d[p + 1] = 192 * g; d[p + 2] = 192 * g; d[p + 3] = 255;
      dr[p] = dr[p + 1] = dr[p + 2] = 255 * (0.26 + 0.16 * voile + 0.1 * essuie * fbm(n, I / 60, J / 400, 2)); dr[p + 3] = 255;
    }
    x.putImageData(im, 0, 0); xr.putImageData(ir, 0, 0);
    // cernes laissés par les verres
    for (i = 0; i < 26; i++) {
      var cx = r() * N, cy = r() * N, rr = (18 + r() * 22) / k;
      x.strokeStyle = 'rgba(90,96,98,' + (0.06 + r() * 0.08) + ')'; x.lineWidth = (1.5 + r() * 2) / k;
      x.beginPath(); x.arc(cx, cy, rr, r() * 6, r() * 6 + 3 + r() * 3); x.stroke();
      xr.strokeStyle = 'rgba(40,40,40,0.35)'; xr.lineWidth = 3 / k; xr.beginPath(); xr.arc(cx, cy, rr, 0, 6.3); xr.stroke();
    }
    // rayures fines dans le sens de la longueur
    for (i = 0; i < 260; i++) {
      var sx = r() * N, sy = r() * N, l = (20 + r() * 160) / k;
      x.strokeStyle = 'rgba(' + (r() < 0.5 ? '230,232,232' : '120,124,126') + ',' + (0.05 + r() * 0.09) + ')'; x.lineWidth = 0.7;
      x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + l, sy + (r() - 0.5) * 6); x.stroke();
    }
    return { carte: texture(c, true), rug: texture(cr, false) };
  }
  // le bois : planches et fil, verni
  function texBois(sorte, graine, vertical) {
    var N = mobile ? 256 : 512, c = canevas(N, N), x = c.getContext('2d'), im = x.createImageData(N, N), d = im.data;
    var n = bruit(graine), n2 = bruit(graine + 9), tons = (BOIS[sorte] || BOIS.chene).map(rgb), k = 512 / N;
    for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) {
      var I = (vertical ? j : i) * k, J = (vertical ? i : j) * k, p = (j * N + i) * 4;
      var pl = Math.floor(J / 128), t = tons[pl % 3];
      var fil = 0.5 + 0.5 * Math.sin(J / 5.5 + fbm(n, I / 180 + pl * 2, J / 30, 4) * 7);
      var noeud = Math.pow(fbm(n2, I / 90, J / 40, 3), 3) * 0.6;
      var b = 0.8 + 0.16 * fil + 0.06 * (n2(I * 0.7, J * 0.7) - 0.5) - noeud * 0.4 - ((J % 128) < 1.5 ? 0.3 : 0);
      d[p] = t[0] * b; d[p + 1] = t[1] * b; d[p + 2] = t[2] * b; d[p + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    return texture(c, true);
  }
  // le carrelage métro de l'arrière-bar (biseauté, émaillé) : couleur et relief
  function texCarreaux() {
    var N = mobile ? 512 : 1024, c = canevas(N, N), x = c.getContext('2d'), cb = canevas(N, N), xb = cb.getContext('2d');
    var cw = N / 4, ch = N / 8, r = alea(17), base = col(P.carreau), jo = P.joint;
    x.fillStyle = jo; x.fillRect(0, 0, N, N); xb.fillStyle = '#000'; xb.fillRect(0, 0, N, N);
    for (var j = 0; j < 8; j++) for (var i = -1; i < 5; i++) {
      var X = i * cw + (j % 2) * cw / 2, Y = j * ch, m = 0.92 + r() * 0.12;
      var cc = base.clone().multiplyScalar(m); cc.convertLinearToSRGB();
      var g = x.createLinearGradient(X, Y, X, Y + ch);
      g.addColorStop(0, 'rgb(' + Math.min(255, cc.r * 270) + ',' + Math.min(255, cc.g * 270) + ',' + Math.min(255, cc.b * 270) + ')');
      g.addColorStop(0.5, 'rgb(' + cc.r * 255 + ',' + cc.g * 255 + ',' + cc.b * 255 + ')');
      g.addColorStop(1, 'rgb(' + cc.r * 235 + ',' + cc.g * 235 + ',' + cc.b * 235 + ')');
      x.fillStyle = g; x.fillRect(X + 3, Y + 3, cw - 6, ch - 6);
      var gb = xb.createLinearGradient(X, Y, X, Y + ch); gb.addColorStop(0, '#888'); gb.addColorStop(0.12, '#fff'); gb.addColorStop(0.88, '#fff'); gb.addColorStop(1, '#888');
      xb.fillStyle = gb; xb.fillRect(X + 3, Y + 3, cw - 6, ch - 6);
    }
    return { carte: texture(c, true), relief: texture(cb, false) };
  }
  // le sol : cabochons (octogones clairs et petits carrés sombres) ou tomettes hexagonales
  function texSol(sorte) {
    var N = mobile ? 512 : 1024, c = canevas(N, N), x = c.getContext('2d'), r = alea(31), i, j;
    if (sorte === 'tomette') {
      x.fillStyle = '#7a3a22'; x.fillRect(0, 0, N, N);
      var s = N / 8, h = s * Math.sqrt(3) / 2;
      for (j = -1; j < 11; j++) for (i = -1; i < 10; i++) {
        var cx = i * s * 1.5, cy = j * h * 2 + (i % 2 ? h : 0), m = 0.85 + r() * 0.25;
        x.fillStyle = 'rgb(' + 178 * m + ',' + 92 * m + ',' + 58 * m + ')';
        x.beginPath(); for (var k = 0; k < 6; k++) { var a = k * Math.PI / 3; x.lineTo(cx + Math.cos(a) * (s - 3), cy + Math.sin(a) * (s - 3)); } x.closePath(); x.fill();
      }
    } else {
      x.fillStyle = '#d9d3c6'; x.fillRect(0, 0, N, N);
      var t = N / 8, b = t * 0.29;
      for (j = 0; j < 9; j++) for (i = 0; i < 9; i++) {
        var X = i * t, Y = j * t, m2 = 0.93 + r() * 0.08;
        x.fillStyle = 'rgb(' + 238 * m2 + ',' + 233 * m2 + ',' + 222 * m2 + ')';
        x.beginPath(); x.moveTo(X + b, Y + 2); x.lineTo(X + t - b, Y + 2); x.lineTo(X + t - 2, Y + b); x.lineTo(X + t - 2, Y + t - b); x.lineTo(X + t - b, Y + t - 2); x.lineTo(X + b, Y + t - 2); x.lineTo(X + 2, Y + t - b); x.lineTo(X + 2, Y + b); x.closePath(); x.fill();
        x.fillStyle = '#26302c'; x.save(); x.translate(X, Y); x.rotate(Math.PI / 4); x.fillRect(-b * 0.62, -b * 0.62, b * 1.24, b * 1.24); x.restore();
      }
    }
    var tex = texture(c, true, [7, 7]);
    return tex;
  }
  // le torchon rayé
  function texTorchon() {
    var c = canevas(256, 256), x = c.getContext('2d'), n = bruit(3);
    x.fillStyle = '#f3efe6'; x.fillRect(0, 0, 256, 256);
    x.fillStyle = P.torchon; x.fillRect(0, 30, 256, 14); x.fillRect(0, 52, 256, 5); x.fillRect(0, 200, 256, 14); x.fillRect(0, 222, 256, 5);
    var im = x.getImageData(0, 0, 256, 256), d = im.data;
    for (var j = 0; j < 256; j++) for (var i = 0; i < 256; i++) { var p = (j * 256 + i) * 4, g = 0.9 + 0.1 * ((i + j) % 3 ? 1 : 0.7) * (0.8 + 0.2 * n(i * 0.2, j * 0.2)); d[p] *= g; d[p + 1] *= g; d[p + 2] *= g; }
    x.putImageData(im, 0, 0);
    return texture(c, true);
  }

  /* ---------------- textes dessinés : sous-bock et carton « Réservé » ---------------- */
  var POLICE = { titre: 'Gloock, Georgia, serif', texte: 'Inter, Arial, sans-serif' };
  function dessinerSousBock(cv, nom, ville) {
    var x = cv.getContext('2d'), N = cv.width, m = N / 2;
    x.clearRect(0, 0, N, N);
    x.fillStyle = '#f4ecdc'; x.beginPath(); x.arc(m, m, m - 2, 0, 6.3); x.fill();
    x.fillStyle = P.accent; x.beginPath(); x.arc(m, m, m * 0.86, 0, 6.3); x.fill();
    x.fillStyle = '#f4ecdc'; x.beginPath(); x.arc(m, m, m * 0.8, 0, 6.3); x.fill();
    x.fillStyle = P.encre; x.textAlign = 'center'; x.textBaseline = 'middle';
    var mots = String(nom || '').split(' '), lignes = [], l = '';
    mots.forEach(function (w) { var essai = l ? l + ' ' + w : w; if (essai.length > 13 && l) { lignes.push(l); l = w; } else l = essai; });
    if (l) lignes.push(l);
    lignes = lignes.slice(0, 3);
    var taille = N * (lignes.length > 2 ? 0.1 : 0.125);
    x.font = taille + 'px ' + POLICE.titre;
    var h0 = m - (lignes.length - 1) * taille * 0.55 - N * 0.03;
    lignes.forEach(function (t, i) {
      var w = x.measureText(t).width, s = Math.min(1, N * 0.62 / w);
      x.save(); x.translate(m, h0 + i * taille * 1.1); x.scale(s, 1); x.fillText(t, 0, 0); x.restore();
    });
    x.font = '600 ' + N * 0.042 + 'px ' + POLICE.texte;
    x.fillStyle = P.accent;
    x.fillText(String(ville || '').toUpperCase().split('').join(String.fromCharCode(8202)), m, m + N * 0.27);
  }
  function dessinerCarton(cv, lignes) {
    var x = cv.getContext('2d'), W = cv.width, H = cv.height;
    x.fillStyle = '#f7f1e4'; x.fillRect(0, 0, W, H);
    x.strokeStyle = P.accent; x.lineWidth = 6; x.strokeRect(16, 16, W - 32, H - 32);
    x.fillStyle = P.encre; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = H * 0.3 + 'px ' + POLICE.titre;
    x.fillText(lignes[0] || 'Réservé', W / 2, H * 0.36);
    x.font = '600 ' + H * 0.105 + 'px ' + POLICE.texte;
    x.fillStyle = P.encre;
    var l2 = lignes[1] || '', l3 = lignes[2] || '';
    function ajuste(t, y, f) { x.font = f; var w = x.measureText(t).width, s = Math.min(1, (W - 70) / (w || 1)); x.save(); x.translate(W / 2, y); x.scale(s, 1); x.fillText(t, 0, 0); x.restore(); }
    ajuste(l2, H * 0.64, '600 ' + H * 0.105 + 'px ' + POLICE.texte);
    x.fillStyle = P.encre; x.globalAlpha = 0.72;
    ajuste(l3, H * 0.8, '500 ' + H * 0.09 + 'px ' + POLICE.texte); x.globalAlpha = 1;
  }
  function dessinerCadran(cv) {
    var x = cv.getContext('2d'), N = cv.width, m = N / 2;
    x.fillStyle = '#f6f1e6'; x.beginPath(); x.arc(m, m, m - 4, 0, 6.3); x.fill();
    x.fillStyle = P.encre; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = N * 0.1 + 'px ' + POLICE.titre;
    for (var h = 1; h <= 12; h++) { var a = h / 12 * Math.PI * 2; x.fillText(String(h), m + Math.sin(a) * m * 0.74, m - Math.cos(a) * m * 0.74); }
    for (var k = 0; k < 60; k++) { var b = k / 60 * Math.PI * 2, r0 = k % 5 ? 0.9 : 0.86; x.lineWidth = k % 5 ? 2 : 5; x.strokeStyle = P.encre; x.beginPath(); x.moveTo(m + Math.sin(b) * m * r0, m - Math.cos(b) * m * r0); x.lineTo(m + Math.sin(b) * m * 0.95, m - Math.cos(b) * m * 0.95); x.stroke(); }
  }

  /* ---------------- les verres du comptoir ---------------- */
  var PROFILS = {
    tumbler: { ext: [[0, 0], [0.038, 0], [0.0405, 0.003], [0.041, 0.02], [0.0425, 0.088]], ep: 0.0024, fond: 0.013, plein: 0.058 },
    pinte: { ext: [[0, 0]].concat(lisse([[0.029, 0], [0.03, 0.01], [0.033, 0.06], [0.037, 0.11], [0.042, 0.135], [0.0405, 0.158]], 18)), ep: 0.0022, fond: 0.01, plein: 0.142 },
    vin: { ext: [[0, 0], [0.036, 0], [0.036, 0.003], [0.012, 0.006], [0.0045, 0.012], [0.004, 0.07], [0.006, 0.078]].concat(lisse([[0.012, 0.081], [0.03, 0.092], [0.042, 0.118], [0.041, 0.15], [0.034, 0.19], [0.032, 0.205]], 20)), ep: 0.0013, fond: 0.083, plein: 0.128 },
    coupe: { ext: [[0, 0], [0.034, 0], [0.034, 0.003], [0.01, 0.007], [0.004, 0.014], [0.0035, 0.095], [0.006, 0.1]].concat(lisse([[0.015, 0.104], [0.04, 0.115], [0.055, 0.135], [0.057, 0.142]], 14)), ep: 0.0014, fond: 0.101, plein: 0.133 },
    highball: { ext: [[0, 0], [0.028, 0], [0.0295, 0.003], [0.03, 0.02], [0.0315, 0.15]], ep: 0.0022, fond: 0.012, plein: 0.128 },
    tasse: null
  };
  function construireVerre(sorte, liquide, opts) {
    opts = opts || {};
    var g = new T.Group(), pr0 = PROFILS[sorte];
    var verre = new T.Mesh(tour(paroi(pr0.ext, pr0.ep, pr0.fond)), matVerre('#f0f6f2', 0.035));
    verre.renderOrder = 3; g.add(verre); g.add(profondeur(verre.geometry));
    var res = { groupe: g, profil: pr0, verre: verre, niveau: opts.niveau == null ? pr0.plein : opts.niveau, liq: null, sorte: sorte };
    if (liquide) {
      var m = matLiquide(liquide), Lq = LIQ[liquide] || LIQ.vin;
      var lq = new T.Mesh(geoLiquide(pr0.ext, pr0.ep, pr0.fond, res.niveau), m);
      lq.renderOrder = 1; g.add(lq); res.liq = lq;
      if (Lq.t) {
        m.uniforms.uAk.value = Lq.ak == null ? 1 : Lq.ak;
        var lf = new T.Mesh(lq.geometry, matFiltre(liquide)); lf.renderOrder = 0; g.add(lf); res.liqF = lf;
      }
    }
    return res;
  }
  var matProf = null;
  function profondeur(geo) { if (!matProf) matProf = new T.MeshBasicMaterial({ colorWrite: false, transparent: true, opacity: 0, depthWrite: true }); var m = new T.Mesh(geo, matProf); m.renderOrder = 50; m.userData.partage = true; return m; }
  function niveauVerre(v, h) {
    if (!v.liq) return;
    var hh = Math.max(v.profil.fond + 0.002, h);
    if (Math.abs(hh - (v._h || 0)) < 0.0004) return;
    v._h = hh;
    v.liq.geometry.dispose();
    v.liq.geometry = geoLiquide(v.profil.ext, v.profil.ep, v.profil.fond, hh);
    v.liq.visible = h > v.profil.fond + 0.003;
    if (v.liqF) { v.liqF.geometry = v.liq.geometry; v.liqF.visible = v.liq.visible; }
  }

  /* ---------------- l'ombre et la caustique d'un verre sur le zinc ---------------- */
  var matOmbre, matCaus;
  function decal(x, z, rayon, haut, teinte, force) {
    var d = { x: x, z: z, r: rayon, h: haut, f: force == null ? 1 : force };
    var geo = new T.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
    var mo = new T.Mesh(geo, matOmbre.clone()); mo.material.uniforms = T.UniformsUtils.clone(matOmbre.uniforms); mo.material.uniforms.uSoleil = U.uSoleil;
    var mc = new T.Mesh(geo, matCaus.clone()); mc.material.uniforms = T.UniformsUtils.clone(matCaus.uniforms); mc.material.uniforms.uSoleil = U.uSoleil; mc.material.uniforms.uSoleilC = U.uSoleilC;
    mc.material.uniforms.uTeinte.value.set(teinte || '#fff3d6');
    mo.renderOrder = 0; mc.renderOrder = 0;
    d.ombre = mo; d.caus = mc;
    scene.add(mo); scene.add(mc);
    decals.push(d);
    return d;
  }
  function majDecals() {
    var sx = -S.x, sz = -S.z, l = Math.hypot(sx, sz) || 1; sx /= l; sz /= l;
    var tg = Math.max(0.06, S.y / Math.max(0.05, Math.hypot(S.x, S.z)));
    for (var i = 0; i < decals.length; i++) {
      var d = decals[i], L = Math.min(0.9, d.h / tg);
      var sun = ensoleilleJS(d.x, COMPTOIR.y + d.h * 0.5, d.z) * d.f;
      [d.ombre, d.caus].forEach(function (m) {
        m.position.set(d.x + sx * L * 0.5, COMPTOIR.y + 0.0009, d.z + sz * L * 0.5);
        m.rotation.y = Math.atan2(-sz, sx);
        m.scale.set(L + d.r * 2.4, 1, d.r * 2.6);
        m.material.uniforms.uL.value = L / (L + d.r * 2.4);
        m.material.uniforms.uSun.value = sun;
      });
      d.ombre.visible = sun > 0.01; d.caus.visible = sun > 0.01;
    }
  }
  function ensoleilleJS(x, y, z) {
    if (S.z < 0.02) return 0;
    var t = (ZM - z) / S.z; if (t < 0) return 1;
    var qx = x + S.x * t, qy = y + S.y * t, h = BAIES.l / 2 - BAIES.cadre;
    for (var i = 0; i < 3; i++) {
      var bx = BAIES.x[i];
      if (qx > bx - h && qx < bx + h && qy > BAIES.yb + BAIES.cadre && qy < BAIES.yh - BAIES.cadre && Math.abs(qx - bx) > BAIES.men / 2 && Math.abs(qy - BAIES.ym) > BAIES.men / 2) return 1;
    }
    return 0;
  }

  /* ---------------- la construction ---------------- */
  function construire(o) {
    P = PAL[o.palette] || PAL.citron;
    var TYPE = o.type || 'quartier';
    scene = new T.Scene();
    scene.background = col('#f3e7d2');
    var al = alea(11);

    U = {
      uSoleil: { value: S }, uSoleilC: { value: new T.Color(1, 0.85, 0.65) }, uMur: { value: col(P.mur) }, uSol: { value: col('#8a7a66') },
      uFen: { value: new T.Color(1.0, 0.9, 0.75) }, uT: { value: 0 }
    };

    // l'environnement pour le zinc, le laiton, le carrelage émaillé : la salle et sa vitrine lumineuse
    var pm = new T.PMREMGenerator(R), env = new T.Scene();
    env.add(new T.Mesh(new T.BoxGeometry(12, 4, 8), new T.MeshBasicMaterial({ color: col(P.mur).multiplyScalar(0.55), side: T.BackSide })));
    var sol0 = new T.Mesh(new T.PlaneGeometry(12, 8), new T.MeshBasicMaterial({ color: col('#6a5a48').multiplyScalar(0.5) })); sol0.rotation.x = -Math.PI / 2; sol0.position.y = -1.6; env.add(sol0);
    [-3, 0, 3].forEach(function (bx) { var f = new T.Mesh(new T.PlaneGeometry(2.2, 2.2), new T.MeshBasicMaterial({ color: new T.Color(3.2, 2.6, 1.9), side: T.DoubleSide })); f.position.set(bx, 0.3, 3.9); env.add(f); });
    var plaf = new T.Mesh(new T.PlaneGeometry(12, 8), new T.MeshBasicMaterial({ color: new T.Color(1.1, 1.0, 0.9) })); plaf.rotation.x = Math.PI / 2; plaf.position.y = 1.9; env.add(plaf);
    scene.environment = pm.fromScene(env, 0.035).texture;
    pm.dispose();

    // le soleil : le seul éclairage
    soleil = new T.DirectionalLight(0xfff0dc, 3.2);
    soleil.castShadow = true;
    soleil.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
    var sc = soleil.shadow.camera; sc.left = -5.5; sc.right = 5.5; sc.top = 4.2; sc.bottom = -4.2; sc.near = 1; sc.far = 30;
    soleil.shadow.bias = -0.0005; soleil.shadow.normalBias = 0.012; soleil.shadow.radius = 3;
    scene.add(soleil); scene.add(soleil.target); soleil.target.position.set(0, 1, 0.2);
    // le jour qui revient de la salle (rebond), sans direction
    hemi = new T.HemisphereLight(0xfff1df, 0xb08a64, 0.34); scene.add(hemi);

    var bois = texBois(P.bois, 12), boisV = texBois(P.bois, 18, true);
    var matBois = new T.MeshPhysicalMaterial({ map: bois, roughness: 0.48, clearcoat: 0.7, clearcoatRoughness: 0.22, envMapIntensity: 0.6 });
    var matBoisV = new T.MeshPhysicalMaterial({ map: boisV, roughness: 0.5, clearcoat: 0.7, clearcoatRoughness: 0.25, envMapIntensity: 0.6 });
    var matLaiton = new T.MeshStandardMaterial({ color: col('#d6ad62'), metalness: 1, roughness: 0.27, envMapIntensity: 1.2 });
    var matChrome = new T.MeshStandardMaterial({ color: col('#e6e8ea'), metalness: 1, roughness: 0.12, envMapIntensity: 1.3 });
    var matInox = new T.MeshStandardMaterial({ color: col('#d4d7d8'), metalness: 1, roughness: 0.34, envMapIntensity: 1.1 });
    function boite(lx, ly, lz, mat, x, y, z, ombre) {
      var m = new T.Mesh(new T.BoxGeometry(lx, ly, lz), mat); m.position.set(x, y, z);
      m.castShadow = ombre !== false; m.receiveShadow = true; scene.add(m); return m;
    }

    /* --- la salle : sol, murs, plafond --- */
    var sol = new T.Mesh(new T.PlaneGeometry(SALLE.x1 - SALLE.x0, SALLE.zv - SALLE.zf), new T.MeshStandardMaterial({ map: texSol(P.sol), roughness: 0.42, envMapIntensity: 0.5 }));
    sol.rotation.x = -Math.PI / 2; sol.position.set(0, 0, (SALLE.zv + SALLE.zf) / 2); sol.receiveShadow = true; scene.add(sol);
    var tc = texCarreaux();
    tc.carte.repeat.set(9.4 / 0.6, 2.4 / 0.6); tc.relief.repeat.copy(tc.carte.repeat);
    var mur = new T.Mesh(new T.PlaneGeometry(9.4, 2.4), new T.MeshPhysicalMaterial({ map: tc.carte, bumpMap: tc.relief, bumpScale: 1.2, roughness: 0.16, clearcoat: 0.5, clearcoatRoughness: 0.1, envMapIntensity: 0.7 }));
    mur.position.set(0, 1.2, SALLE.zf); mur.receiveShadow = true; scene.add(mur);
    var matPlatre = new T.MeshStandardMaterial({ color: col(P.mur), roughness: 0.92 });
    var haut0 = new T.Mesh(new T.PlaneGeometry(9.4, 0.9), matPlatre); haut0.position.set(0, 2.85, SALLE.zf); haut0.receiveShadow = true; scene.add(haut0);
    boite(9.4, 0.05, 0.05, matBois, 0, 2.42, SALLE.zf + 0.025); // la cimaise
    [SALLE.x0, SALLE.x1].forEach(function (xm, k) {
      var m = new T.Mesh(new T.PlaneGeometry(SALLE.zv - SALLE.zf + 0.2, SALLE.h), matPlatre);
      m.position.set(xm, SALLE.h / 2, (SALLE.zv + SALLE.zf) / 2); m.rotation.y = k ? -Math.PI / 2 : Math.PI / 2; m.receiveShadow = true; scene.add(m);
      var lambris = new T.Mesh(new T.PlaneGeometry(SALLE.zv - SALLE.zf, 1.0), matBoisV); lambris.position.set(xm + (k ? -0.01 : 0.01), 0.5, (SALLE.zv + SALLE.zf) / 2); lambris.rotation.y = m.rotation.y; lambris.receiveShadow = true; scene.add(lambris);
    });
    var plafond = new T.Mesh(new T.PlaneGeometry(9.4, SALLE.zv - SALLE.zf + 0.2), new T.MeshStandardMaterial({ color: col('#f4efe6'), roughness: 0.95, emissive: col('#b9a184'), emissiveIntensity: 0.55 }));
    plafond.rotation.x = Math.PI / 2; plafond.position.set(0, SALLE.h, (SALLE.zv + SALLE.zf) / 2); scene.add(plafond);

    /* --- la vitrine : allège, imposte, trumeaux, cadres, meneaux, traverses, vitres --- */
    var matFac = new T.MeshStandardMaterial({ color: col(P.mur).multiplyScalar(0.95), roughness: 0.9 });
    var matMen = new T.MeshStandardMaterial({ color: col(P.encre), roughness: 0.55, metalness: 0.1 });
    var zc = SALLE.zv + SALLE.ev / 2, W = SALLE.x1 - SALLE.x0;
    boite(W, BAIES.yb, SALLE.ev, matFac, 0, BAIES.yb / 2, zc);
    boite(W, SALLE.h - BAIES.yh, SALLE.ev, matFac, 0, (SALLE.h + BAIES.yh) / 2, zc);
    var bords = [SALLE.x0].concat(BAIES.x.reduce(function (a, bx) { a.push(bx - BAIES.l / 2, bx + BAIES.l / 2); return a; }, [])).concat([SALLE.x1]);
    for (var i = 0; i < bords.length; i += 2) boite(bords[i + 1] - bords[i], BAIES.yh - BAIES.yb, SALLE.ev, matFac, (bords[i] + bords[i + 1]) / 2, (BAIES.yb + BAIES.yh) / 2, zc);
    var matVitre = matVerre('#e8f0ee', 0.015);
    BAIES.x.forEach(function (bx) {
      var l = BAIES.l, hh = BAIES.yh - BAIES.yb, cy = (BAIES.yb + BAIES.yh) / 2, c = BAIES.cadre, zm = ZM;
      boite(l, c, 0.07, matMen, bx, BAIES.yb + c / 2, zm); boite(l, c, 0.07, matMen, bx, BAIES.yh - c / 2, zm);
      boite(c, hh, 0.07, matMen, bx - l / 2 + c / 2, cy, zm); boite(c, hh, 0.07, matMen, bx + l / 2 - c / 2, cy, zm);
      boite(BAIES.men, hh, 0.06, matMen, bx, cy, zm); boite(l, BAIES.men, 0.06, matMen, bx, BAIES.ym, zm);
      var vit = new T.Mesh(new T.PlaneGeometry(l, hh), matVitre); vit.position.set(bx, cy, zm + 0.01); vit.renderOrder = 4; scene.add(vit);
      // le rebord intérieur
      boite(l + 0.1, 0.035, 0.22, matBois, bx, BAIES.yb - 0.017, SALLE.zv - 0.05);
    });

    /* --- dehors : le trottoir, la terrasse à contre-jour, le ciel et la ville au loin --- */
    var trottoir = new T.Mesh(new T.PlaneGeometry(40, 30), new T.MeshStandardMaterial({ color: col('#b9ab98'), roughness: 0.85 }));
    trottoir.rotation.x = -Math.PI / 2; trottoir.position.set(0, -0.02, SALLE.zv + 15); trottoir.receiveShadow = true; scene.add(trottoir);
    var matFonte = new T.MeshStandardMaterial({ color: col('#2a2a28'), roughness: 0.5, metalness: 0.6 });
    var matMarbre = new T.MeshStandardMaterial({ color: col('#f1ede6'), roughness: 0.3 });
    var matRotin = new T.MeshStandardMaterial({ color: col('#b48a52'), roughness: 0.8 });
    [[-2.6, 4.3], [0.1, 4.9], [2.7, 4.2]].forEach(function (t, k) {
      var tb = new T.Group(); tb.position.set(t[0], 0, t[1]);
      var plateau = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 0.025, 32), matMarbre); plateau.position.y = 0.74; plateau.castShadow = true; tb.add(plateau);
      var pied = new T.Mesh(new T.CylinderGeometry(0.025, 0.03, 0.72, 10), matFonte); pied.position.y = 0.37; pied.castShadow = true; tb.add(pied);
      var base = new T.Mesh(new T.CylinderGeometry(0.22, 0.24, 0.03, 20), matFonte); base.position.y = 0.015; tb.add(base);
      [-1, 1].forEach(function (s) {
        var ch = new T.Group(); ch.position.set(s * 0.52, 0, (k % 2 ? 0.1 : -0.1)); ch.rotation.y = s * Math.PI / 2 + (k - 1) * 0.3;
        var assise = new T.Mesh(new T.CylinderGeometry(0.21, 0.2, 0.04, 20), matRotin); assise.position.y = 0.46; assise.castShadow = true; ch.add(assise);
        var dos = new T.Mesh(new T.TorusGeometry(0.2, 0.018, 8, 24, Math.PI), matRotin); dos.position.set(0, 0.74, -0.16); dos.rotation.x = -0.25; dos.castShadow = true; ch.add(dos);
        [[-0.14, -0.13], [0.14, -0.13], [-0.13, 0.14], [0.13, 0.14]].forEach(function (p) { var pi = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.46, 6), matRotin); pi.position.set(p[0], 0.23, p[1]); ch.add(pi); });
        tb.add(ch);
      });
      scene.add(tb);
    });
    var ciel = new T.Mesh(new T.PlaneGeometry(160, 60), new T.ShaderMaterial({
      uniforms: uni({ uH: { value: 0 }, uNet: { value: 0 } }),
      vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: GLSL + '\nuniform float uH; uniform float uNet; varying vec3 vP;\n' +
        'float h1(float x){ return fract(sin(x * 91.7) * 43758.5); }\n' +
        'void main(){ vec3 d = normalize(vP - cameraPosition); float y = vP.y;\n' +
        ' vec3 haut = mix(vec3(0.62, 0.78, 0.95), vec3(0.95, 0.62, 0.55), uH);\n' +
        ' vec3 bas = mix(vec3(1.25, 1.1, 0.9), vec3(1.6, 0.85, 0.45), uH);\n' +
        ' haut = mix(haut, mix(vec3(0.3, 0.52, 0.88), vec3(0.78, 0.48, 0.5), uH), uNet);\n' +
        ' bas = mix(bas, mix(vec3(0.92, 0.76, 0.58), vec3(1.1, 0.6, 0.34), uH), uNet);\n' +
        ' vec3 c = mix(bas, haut, smoothstep(0.0, mix(26.0, 14.0, uNet), y));\n' +
        ' float s = max(dot(d, uSoleil), 0.0); c += uSoleilC * (pow(s, 12.0) * 1.4 + pow(s, 400.0) * 12.0) * mix(1.0, 0.55, uNet);\n' +
        // les toits de la ville au loin, dans la brume : cheminées et faîtages
        ' float xx = vP.x * 0.6; float i0 = floor(xx); float f = fract(xx);\n' +
        ' float toit = 2.0 + h1(i0) * 3.5 + step(0.82, h1(i0 + 7.0)) * step(0.4, f) * step(f, 0.55) * 1.6 - abs(f - 0.5) * 1.2 * step(0.5, h1(i0 + 3.0));\n' +
        ' float ville = 1.0 - smoothstep(toit - 0.08, toit + 0.08, y);\n' +
        ' vec3 cv = mix(mix(bas, vec3(0.9, 0.7, 0.55), 0.35 + uH * 0.3) * 0.82, vec3(0.4, 0.34, 0.33) * mix(1.0, 0.75, uH), uNet);\n' +
        ' c = mix(c, cv, ville * mix(0.75, 0.94, uNet));\n' +
        ' gl_FragColor = vec4(c, 1.0);\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n}'
    }));
    ciel.position.set(0, 8, 42); ciel.rotation.y = Math.PI; scene.add(ciel);
    // les vues « dehors » (contraste > 0) voient un ciel plus net : bleu en haut, toits sombres, moins d'éblouissement
    maj.push(function (vu) { ciel.material.uniforms.uNet.value = Math.max(0, Math.min(1, (vu.contraste || 0) * 3.5)); });
    maj.push(function (e) { ciel.material.uniforms.uH.value = e.heure; });

    /* --- le comptoir : façade à panneaux, plinthe, bandeau, bec de corbin en zinc, repose-pieds --- */
    var cx0 = COMPTOIR.x0, cx1 = COMPTOIR.x1, CL = cx1 - cx0, zF = 0.205;
    boite(CL, 0.12, 0.05, new T.MeshStandardMaterial({ color: col(BOIS[P.bois][2]).multiplyScalar(0.5), roughness: 0.6 }), 0, 0.06, zF + 0.02);
    boite(CL, 0.96, 0.03, matBoisV, 0, 0.6, zF - 0.015);
    var npan = Math.round(CL / 0.82), lp = CL / npan;
    for (i = 0; i <= npan; i++) boite(0.07, 0.84, 0.03, matBois, cx0 + i * lp, 0.58, zF + 0.012);
    boite(CL, 0.07, 0.03, matBois, 0, 0.19, zF + 0.012);
    boite(CL, 0.07, 0.03, matBois, 0, 0.965, zF + 0.012);
    for (i = 0; i < npan; i++) {
      var pan = new T.Mesh(new T.BoxGeometry(lp - 0.16, 0.6, 0.012), matBoisV); pan.position.set(cx0 + (i + 0.5) * lp, 0.58, zF + 0.012); pan.castShadow = true; pan.receiveShadow = true; scene.add(pan);
      var mou = new T.Mesh(new T.BoxGeometry(lp - 0.2, 0.56, 0.01), matBois); mou.position.set(pan.position.x, 0.58, zF + 0.02); mou.receiveShadow = true; scene.add(mou);
    }
    // le bandeau sous le zinc
    boite(CL, 0.07, 0.06, matBois, 0, 1.03, zF + 0.025);
    // le zinc : dessus, bec de corbin roulé, retour dessous
    var tz = texZinc();
    var matZinc = new T.MeshPhysicalMaterial({ map: tz.carte, roughnessMap: tz.rug, color: col('#c6caca'), metalness: 0.32, roughness: 1.0, envMapIntensity: 0.55, clearcoat: 0.0 });
    tz.carte.repeat.set(1 / 1.6, 1 / 0.7); tz.rug.repeat.copy(tz.carte.repeat);
    var yT = COMPTOIR.y, rb = 0.036, zA = COMPTOIR.zAv, prof = [[COMPTOIR.zAr, yT - 0.035], [COMPTOIR.zAr, yT]];
    for (i = 0; i <= 8; i++) prof.push([mix(COMPTOIR.zAr + 0.02, zA - 0.01, i / 8), yT + 0.0006 * Math.sin(i)]);
    for (i = 0; i <= 18; i++) { var an = Math.PI / 2 - i / 18 * Math.PI * 1.25; prof.push([zA - 0.01 + Math.cos(an) * rb, yT - rb + Math.sin(an) * rb]); }
    prof.push([zA - 0.045, yT - rb * 1.95]); prof.push([zF + 0.06, yT - rb * 1.95]);
    var zinc = new T.Mesh(profilTire(prof, cx0 - 0.04, cx1 + 0.04, 1), matZinc);
    zinc.castShadow = true; zinc.receiveShadow = true; scene.add(zinc);
    [cx0 - 0.04, cx1 + 0.04].forEach(function (xx, k) {
      var s = new T.Shape(); prof.forEach(function (p, j) { if (j) s.lineTo(p[0], p[1]); else s.moveTo(p[0], p[1]); });
      var m = new T.Mesh(new T.ShapeGeometry(s), matZinc); m.position.x = xx; m.rotation.y = k ? Math.PI / 2 : -Math.PI / 2;
      // la forme est dans le plan (z, y) : on la tourne pour qu'elle bouche le bout
      m.geometry.applyMatrix4(new T.Matrix4().makeRotationY(0));
      var g = m.geometry, p2 = g.attributes.position; for (var q = 0; q < p2.count; q++) { var zz = p2.getX(q), yy = p2.getY(q); p2.setXYZ(q, 0, yy, zz); }
      g.computeVertexNormals(); m.rotation.y = 0; m.material = matZinc; if (!k) { g.index && g.index.array.reverse(); }
      m.material.side = T.DoubleSide; scene.add(m);
    });
    // les bouts du comptoir en bois
    [cx0 - 0.02, cx1 + 0.02].forEach(function (xx) { boite(0.04, 1.03, 0.62, matBois, xx, 0.515, -0.08); });
    // le repose-pieds en laiton et ses consoles
    var barre = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, CL - 0.2, mobile ? 12 : 24), matLaiton);
    barre.rotation.z = Math.PI / 2; barre.position.set(0, 0.21, 0.4); barre.castShadow = true; scene.add(barre);
    for (i = 0; i < 6; i++) {
      var xb = cx0 + 0.3 + i * (CL - 0.6) / 5;
      var cons = new T.Mesh(new T.CylinderGeometry(0.012, 0.016, 0.2, 10), matLaiton); cons.rotation.x = Math.PI / 2; cons.position.set(xb, 0.21, 0.3); cons.castShadow = true; scene.add(cons);
      var bou = new T.Mesh(new T.SphereGeometry(0.03, 14, 10), matLaiton); bou.position.set(xb, 0.21, 0.4); scene.add(bou);
    }

    /* --- les tabourets --- */
    var matAssise = new T.MeshPhysicalMaterial({ color: col(P.assise), roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3 });
    var matPieds = new T.MeshStandardMaterial({ color: col('#2b2b29'), roughness: 0.45, metalness: 0.7 });
    [-2.55, -1.35, 0.45, 1.65, 2.75].forEach(function (xt, k) {
      var tb = new T.Group(); tb.position.set(xt, 0, 0.82 + (k % 2) * 0.04); tb.rotation.y = k * 0.7;
      var as = new T.Mesh(tour(lisse([[0.001, 0.0], [0.17, 0.0], [0.185, 0.02], [0.18, 0.045], [0.12, 0.055], [0.001, 0.05]], 14), 32), matAssise);
      as.position.y = 0.74; as.castShadow = true; as.receiveShadow = true; tb.add(as);
      for (var p = 0; p < 4; p++) {
        var a = p / 4 * Math.PI * 2 + 0.785, pied = new T.Mesh(new T.CylinderGeometry(0.012, 0.014, 0.76, 8), matPieds);
        pied.position.set(Math.cos(a) * 0.15, 0.37, Math.sin(a) * 0.15); pied.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12); pied.castShadow = true; tb.add(pied);
      }
      var cer = new T.Mesh(new T.TorusGeometry(0.17, 0.009, 8, 32), matPieds); cer.rotation.x = Math.PI / 2; cer.position.y = 0.26; tb.add(cer);
      scene.add(tb);
    });

    /* --- l'arrière-bar : meuble bas, torchon et verres retournés, étagères, bouteilles sans étiquette --- */
    boite(6.4, 0.9, 0.5, matBoisV, 0, 0.45, SALLE.zf + 0.25);
    boite(6.5, 0.04, 0.55, matZinc, 0, 0.92, SALLE.zf + 0.27);
    var torchon = new T.Mesh(new T.PlaneGeometry(0.9, 0.4), new T.MeshStandardMaterial({ map: texTorchon(), roughness: 0.95 }));
    torchon.rotation.x = -Math.PI / 2; torchon.position.set(-1.6, 0.943, SALLE.zf + 0.3); torchon.receiveShadow = true; scene.add(torchon);
    var gRet = tour(paroi(PROFILS.tumbler.ext, PROFILS.tumbler.ep, PROFILS.tumbler.fond), 32), mRet = matVerre('#eef4f0', 0.04);
    for (var rr = 0; rr < 3; rr++) for (var cc = 0; cc < 8; cc++) {
      var vr = new T.Mesh(gRet, mRet); vr.rotation.x = Math.PI; vr.position.set(-1.95 + cc * 0.1, 0.945 + 0.09, SALLE.zf + 0.18 + rr * 0.1); vr.renderOrder = 3; scene.add(vr);
    }
    var etag = [1.36, 1.76, 2.14];
    etag.forEach(function (ye) {
      boite(6.0, 0.03, 0.24, matBois, 0, ye, SALLE.zf + 0.12);
      boite(6.0, 0.008, 0.008, matLaiton, 0, ye + 0.03, SALLE.zf + 0.235, false);
      for (var k = 0; k < 5; k++) { boite(0.008, 0.09, 0.012, matMen, -2.8 + k * 1.4, ye - 0.06, SALLE.zf + 0.012); var eq = boite(0.008, 0.012, 0.19, matMen, -2.8 + k * 1.4, ye - 0.021, SALLE.zf + 0.1); eq.castShadow = true; }
    });
    // les bouteilles : profils de bordelaise, bourguignonne, liqueur, gin, apéritif ; verre teinté, liquide, bouchon
    var FORMES = {
      bord: [[0.037, 0], [0.037, 0.2], [0.03, 0.232], [0.0145, 0.25], [0.0145, 0.3], [0.016, 0.302]],
      bourg: [[0.04, 0], [0.04, 0.16], [0.03, 0.22], [0.016, 0.25], [0.0145, 0.29], [0.016, 0.295]],
      liq: [[0.046, 0], [0.047, 0.14], [0.04, 0.165], [0.016, 0.18], [0.014, 0.215], [0.016, 0.218]],
      gin: [[0.042, 0], [0.042, 0.2], [0.036, 0.222], [0.017, 0.235], [0.016, 0.26], [0.018, 0.263]],
      ape: [[0.036, 0], [0.036, 0.17], [0.028, 0.2], [0.0135, 0.235], [0.0125, 0.29], [0.0145, 0.293]]
    };
    var TEINTES = [['#1f4a22', 'vin', 0.42], ['#6a3a0c', 'whisky', 0.3], ['#e2ebe6', 'gin', 0.05], ['#e2ebe6', 'whisky', 0.05], ['#e2ebe6', 'whisky', 0.05], ['#3a3a30', 'ambree', 0.34],
      ['#e2ebe6', 'rouge', 0.05], ['#2a5226', 'vert', 0.4], ['#e2ebe6', 'spritz', 0.05], ['#5a2e10', 'whisky', 0.32], ['#1d3a6a', 'gin', 0.36], ['#e2ebe6', 'blanc', 0.05]];
    var geos = {}, mats = {}, liqs = {};
    function geoB(f) { if (!geos[f]) { var e = [[0, 0]].concat(FORMES[f]); geos[f] = { v: tour(paroi(e, 0.003, 0.012), mobile ? 18 : 32), e: e }; } return geos[f]; }
    var bouchonM = new T.MeshStandardMaterial({ color: col('#b88a5a'), roughness: 0.8 });
    var capM = new T.MeshStandardMaterial({ color: col('#2a2a2a'), roughness: 0.35, metalness: 0.8 });
    var capO = new T.MeshStandardMaterial({ color: col('#c9a35b'), roughness: 0.3, metalness: 1 });
    var verseur = new T.MeshStandardMaterial({ color: col('#d8dadb'), roughness: 0.2, metalness: 1 });
    var formes = Object.keys(FORMES), pas = mobile ? 1.7 : 1;
    var geoOmbre = new T.CylinderGeometry(1, 1, 1, 10), matOm = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    etag.forEach(function (ye, k) {
      var x = -2.92 + al() * 0.05;
      while (x < 2.9) {
        var f = formes[Math.floor(al() * formes.length)], g = geoB(f), te = TEINTES[Math.floor(al() * TEINTES.length)];
        var r0 = g.e[1][0], sc2 = 0.88 + al() * 0.22;
        x += r0 * sc2;
        var key = te[0] + te[2];
        if (!mats[key]) mats[key] = matVerre(te[0], te[2]);
        if (!liqs[te[1]]) liqs[te[1]] = matLiquide(te[1]);
        var gr = new T.Group(); gr.position.set(x, ye + 0.015, SALLE.zf + 0.13 + (al() - 0.5) * 0.06);
        gr.scale.setScalar(sc2 * (k === 2 ? 0.94 : 1));
        var vb = new T.Mesh(g.v, mats[key]); vb.renderOrder = 3; gr.add(vb); gr.add(profondeur(g.v));
        var niv = 0.06 + al() * 0.16;
        var lq = new T.Mesh(geoLiquide(g.e, 0.003, 0.012, Math.min(niv, g.e[2][1] - 0.01)), liqs[te[1]]); lq.renderOrder = 1; gr.add(lq);
        var top = g.e[g.e.length - 1], bo, de = al();
        if (de < 0.4) { bo = new T.Mesh(new T.CylinderGeometry(top[0] * 0.95, top[0] * 0.92, 0.022, 12), bouchonM); bo.position.y = top[1] + 0.008; }
        else if (de < 0.75) { bo = new T.Mesh(new T.CylinderGeometry(top[0] * 1.08, top[0] * 1.08, 0.03, 14), de < 0.6 ? capM : capO); bo.position.y = top[1] - 0.008; }
        else { bo = new T.Mesh(new T.CylinderGeometry(0.003, 0.009, 0.05, 8), verseur); bo.position.y = top[1] + 0.02; bo.rotation.z = 0.5; }
        gr.add(bo);
        // une ombre portée simple (les bouteilles en verre n'écrivent pas dans la carte d'ombres)
        var om = new T.Mesh(geoOmbre, matOm); om.scale.set(r0 * 0.8, top[1] * 0.9, r0 * 0.8); om.position.y = top[1] * 0.45; om.castShadow = true; gr.add(om);
        scene.add(gr);
        x += r0 * sc2 + (0.008 + al() * 0.03) * pas + (al() < 0.07 ? 0.18 : 0);
      }
    });

    /* --- les suspensions en verre opalin (éteintes : seul le soleil éclaire) --- */
    var opalin = new T.MeshPhysicalMaterial({ color: col('#f7f2ea'), roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08, emissive: col('#4a3a2a'), emissiveIntensity: 0.25 });
    [-2.5, -0.85, 0.85, 2.5].forEach(function (xs) {
      var gp = new T.Group(); gp.position.set(xs, 0, -0.05);
      var globe = new T.Mesh(new T.SphereGeometry(0.13, 40, 24), opalin); globe.position.y = 2.42; globe.scale.y = 0.92; gp.add(globe);
      var col2 = new T.Mesh(tour([[0.001, 0], [0.045, 0], [0.05, 0.03], [0.022, 0.06], [0.001, 0.062]], 28), matLaiton); col2.position.y = 2.52; gp.add(col2);
      var fil = new T.Mesh(new T.CylinderGeometry(0.003, 0.003, SALLE.h - 2.58, 6), matMen); fil.position.y = (SALLE.h + 2.58) / 2; gp.add(fil);
      var rosace = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.02, 20), matLaiton); rosace.position.y = SALLE.h - 0.01; gp.add(rosace);
      gp.traverse(function (m) { if (m.isMesh) m.castShadow = true; });
      scene.add(gp);
    });

    /* --- le grand miroir de bistrot sur le mur de gauche, et ses deux appliques --- */
    var cadreM = new T.Group(); cadreM.position.set(SALLE.x0 + 0.03, 1.85, 0.55); cadreM.rotation.y = Math.PI / 2;
    var glace = new T.Mesh(new T.PlaneGeometry(1.7, 1.05), new T.MeshStandardMaterial({ color: col('#d0d6d2'), metalness: 1, roughness: 0.05, envMapIntensity: 1.3 }));
    glace.position.z = 0.025; cadreM.add(glace);
    [[0, 0.56, 1.86, 0.07], [0, -0.56, 1.86, 0.07], [-0.9, 0, 0.07, 1.19], [0.9, 0, 0.07, 1.19]].forEach(function (b) { var m = new T.Mesh(new T.BoxGeometry(b[2], b[3], 0.05), matBois); m.position.set(b[0], b[1], 0.025); m.castShadow = true; cadreM.add(m); });
    scene.add(cadreM);
    [-0.55, 1.65].forEach(function (zz) {
      var ap = new T.Group(); ap.position.set(SALLE.x0 + 0.02, 1.95, zz); ap.rotation.y = Math.PI / 2;
      var bras = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.16, 8), matLaiton); bras.rotation.x = Math.PI / 2; bras.position.z = 0.08; ap.add(bras);
      var tul = new T.Mesh(tour(lisse([[0.001, 0], [0.03, 0.005], [0.06, 0.05], [0.075, 0.1], [0.07, 0.1], [0.055, 0.052], [0.026, 0.01], [0.001, 0.006]], 14), 28), opalin);
      tul.position.set(0, 0.0, 0.16); ap.add(tul);
      scene.add(ap);
    });

    /* --- les brise-bise : rideaux de lin au bas des vitres, que le soleil traverse --- */
    var lin = new T.MeshStandardMaterial({ color: col('#efe7d8'), roughness: 0.95, side: T.DoubleSide, emissive: col('#ffcf96'), emissiveIntensity: 0.4 });
    BAIES.x.forEach(function (bx) {
      var l = BAIES.l - 2 * BAIES.cadre, g = new T.PlaneGeometry(l, 0.5, 90, 1), p = g.attributes.position;
      for (var q = 0; q < p.count; q++) { var xx = p.getX(q); p.setZ(q, Math.sin(xx * 62) * 0.009 + Math.sin(xx * 23) * 0.005); }
      g.computeVertexNormals();
      var ri = new T.Mesh(g, lin); ri.position.set(bx, BAIES.yb + BAIES.cadre + 0.25, ZM - 0.06); ri.renderOrder = 0; scene.add(ri);
      var tr = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, l + 0.04, 8), matLaiton); tr.rotation.z = Math.PI / 2; tr.position.set(bx, BAIES.yb + BAIES.cadre + 0.505, ZM - 0.06); scene.add(tr);
    });
    maj.push(function (vu) { lin.emissive.copy(U.uSoleilC.value).multiplyScalar(0.55 * (1 - 0.45 * Math.max(0, Math.min(1, (vu.contraste || 0) * 3.5)))); });
    /* --- l'horloge de bistrot sur le mur de droite : elle donne l'heure de la scène --- */
    var cvCad = canevas(512, 512); dessinerCadran(cvCad);
    var tCad = texture(cvCad, true); tCad.wrapS = tCad.wrapT = T.ClampToEdgeWrapping;
    var horl = new T.Group(); horl.position.set(SALLE.x1 - 0.03, 2.3, 0.1); horl.rotation.y = -Math.PI / 2;
    var cad = new T.Mesh(new T.CircleGeometry(0.3, 48), new T.MeshStandardMaterial({ map: tCad, roughness: 0.6 })); cad.position.z = 0.03; horl.add(cad);
    var lun = new T.Mesh(new T.TorusGeometry(0.31, 0.022, 12, 64), matLaiton); lun.position.z = 0.035; horl.add(lun);
    var dosH = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 0.05, 40), matMen); dosH.rotation.x = Math.PI / 2; dosH.position.z = 0.005; horl.add(dosH);
    var ah = new T.Mesh(new T.BoxGeometry(0.022, 0.16, 0.006), matMen); ah.geometry.translate(0, 0.06, 0);
    var am = new T.Mesh(new T.BoxGeometry(0.014, 0.24, 0.006), matMen); am.geometry.translate(0, 0.095, 0);
    ah.position.z = 0.04; am.position.z = 0.046; horl.add(ah); horl.add(am);
    horl.traverse(function (m) { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    scene.add(horl);
    aiguilles = { h: ah, m: am };

    /* --- sur le zinc --- */
    matOmbre = new T.ShaderMaterial({
      uniforms: { uSoleil: { value: S }, uL: { value: 0.5 }, uSun: { value: 1 } },
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform float uL; uniform float uSun; varying vec2 vU;\n' +
        'void main(){ float u = vU.x; float v = (vU.y - 0.5) * 2.0; float pied = 1.0 - uL;\n' +
        ' float le = smoothstep(0.0, 0.12, u) * (1.0 - smoothstep(1.0 - 0.18, 1.0, u));\n' +
        ' float la = 1.0 - smoothstep(0.55, 1.0, abs(v));\n' +
        ' float a = le * la * 0.42 * uSun; gl_FragColor = vec4(0.0, 0.0, 0.0, a); }',
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2
    });
    matCaus = new T.ShaderMaterial({
      uniforms: { uSoleil: { value: S }, uSoleilC: U.uSoleilC, uL: { value: 0.5 }, uSun: { value: 1 }, uTeinte: { value: new T.Color('#fff3d6') } },
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform float uL; uniform float uSun; uniform vec3 uTeinte; uniform vec3 uSoleilC; varying vec2 vU;\n' +
        'void main(){ float u = vU.x; float v = (vU.y - 0.5) * 2.0;\n' +
        ' float c = exp(-pow((u - 0.62) / 0.13, 2.0)) * exp(-pow(v / 0.22, 2.0));\n' +
        ' float arc = exp(-pow((sqrt(pow((u - 0.45) * 1.6, 2.0) + v * v) - 0.38) / 0.05, 2.0)) * smoothstep(0.3, 0.6, u);\n' +
        ' vec3 col = uTeinte * uSoleilC * (c * 1.2 + arc * 0.35) * uSun;\n' +
        ' gl_FragColor = vec4(col, 1.0);\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n}',
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2
    });

    var yC = COMPTOIR.y + 0.0015;
    function poser(obj, x, z) { obj.groupe.position.set(x, yC, z); scene.add(obj.groupe); return obj; }
    function glacons(groupe, n, cote, y0, rmax, graine) {
      var m = matGlace(), r = alea(graine || 3);
      for (var k = 0; k < n; k++) {
        var gl = new T.Mesh(geoGlacon(cote, cote * 0.18, k + (graine || 1)), m);
        var a = r() * 6.28, d = (k ? rmax * (0.4 + 0.4 * r()) : 0);
        gl.position.set(Math.cos(a) * d, y0 + cote * 0.5 + k * cote * 0.55, Math.sin(a) * d);
        gl.rotation.set(r() * 0.6, r() * 6.28, r() * 0.6); gl.renderOrder = 2; groupe.add(gl);
      }
    }

    // le sous-bock au nom du bar, sous le verre principal
    var cvSB = canevas(512, 512); dessinerSousBock(cvSB, o.nom, o.ville);
    var tSB = texture(cvSB, true); tSB.wrapS = tSB.wrapT = T.ClampToEdgeWrapping;
    var gSB = new T.CylinderGeometry(0.052, 0.052, 0.003, 48);
    var sb = new T.Mesh(gSB, [new T.MeshStandardMaterial({ color: col('#e8dcc4'), roughness: 0.9 }), new T.MeshStandardMaterial({ map: tSB, roughness: 0.85 }), new T.MeshStandardMaterial({ color: col('#e8dcc4'), roughness: 0.9 })]);
    sb.position.set(-0.62, COMPTOIR.y + 0.0015, 0.02); sb.rotation.y = -0.5; sb.receiveShadow = true; scene.add(sb);
    sousBock = { cv: cvSB, tex: tSB, nom: o.nom, ville: o.ville };

    // le verre principal (il change avec « Votre verre »)
    hero = { groupe: new T.Group(), sorte: null, v: null, t: 1, extras: null, decal: null };
    hero.groupe.position.set(-0.62, COMPTOIR.y + 0.003, 0.02); scene.add(hero.groupe);
    hero.decal = decal(-0.62, 0.02, 0.04, 0.12, '#ffd9a0');
    var defaut = { cocktails: 'cocktail', vins: 'vin', bieres: 'biere', quartier: 'biere', concerts: 'biere' }[TYPE] || 'biere';
    API.verre(defaut, true);

    // à côté : un verre d'eau, la carafe, un bol d'olives, un citron sur sa planche
    var eau = poser(construireVerre('tumbler', 'eau', { niveau: 0.07 }), -1.55, 0.05); decal(-1.55, 0.05, 0.042, 0.09, '#ffffff', 0.8);
    glacons(eau.groupe, 2, 0.026, 0.014, 0.012, 21);
    var carafeExt = lisse([[0.045, 0], [0.05, 0.02], [0.052, 0.08], [0.04, 0.15], [0.024, 0.2], [0.022, 0.245], [0.027, 0.255]], 22);
    carafeExt.unshift([0, 0]);
    var car = new T.Group(); car.position.set(-1.78, yC, -0.06);
    var vc = new T.Mesh(tour(paroi(carafeExt, 0.003, 0.01)), matVerre('#eef5f2', 0.03)); vc.renderOrder = 3; car.add(vc);
    var lc = new T.Mesh(geoLiquide(carafeExt, 0.003, 0.01, 0.17), matLiquide('eau')); lc.renderOrder = 1; car.add(lc);
    scene.add(car); decal(-1.78, -0.06, 0.05, 0.25, '#ffffff', 0.9);
    // le bol d'olives
    var bol = new T.Mesh(tour(lisse([[0.001, 0], [0.04, 0.0], [0.06, 0.02], [0.068, 0.04], [0.064, 0.042], [0.054, 0.022], [0.001, 0.008]], 16), 40),
      new T.MeshPhysicalMaterial({ color: col(P.accent), roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }));
    bol.position.set(-2.55, yC, 0.0); bol.castShadow = true; bol.receiveShadow = true; scene.add(bol);
    var matOlive = new T.MeshPhysicalMaterial({ color: col('#6e7a2a'), roughness: 0.32, clearcoat: 0.6 });
    var gOl = new T.SphereGeometry(0.011, 14, 10); gOl.scale(1, 0.8, 1.35);
    for (i = 0; i < 14; i++) { var ol = new T.Mesh(gOl, matOlive), a2 = al() * 6.28, d2 = al() * 0.04; ol.position.set(-2.55 + Math.cos(a2) * d2, yC + 0.02 + al() * 0.016, Math.sin(a2) * d2); ol.rotation.set(al() * 3, al() * 3, al() * 3); ol.castShadow = true; scene.add(ol); }
    // la planche, le demi-citron et les rondelles
    var planche = boite(0.26, 0.018, 0.16, matBois, 0.25, yC + 0.009, -0.02); planche.rotation.y = 0.35;
    var cvAg = canevas(256, 256), xa = cvAg.getContext('2d');
    xa.fillStyle = '#f3e7a0'; xa.fillRect(0, 0, 256, 256);
    xa.fillStyle = '#f7e9b6'; xa.beginPath(); xa.arc(128, 128, 122, 0, 6.3); xa.fill();
    for (var s2 = 0; s2 < 10; s2++) { xa.fillStyle = 'rgba(236,206,70,0.95)'; xa.beginPath(); xa.moveTo(128, 128); var a0 = s2 / 10 * 6.283 + 0.06, a1 = (s2 + 1) / 10 * 6.283 - 0.06; xa.arc(128, 128, 104, a0, a1); xa.closePath(); xa.fill(); }
    xa.fillStyle = '#fbf4d6'; xa.beginPath(); xa.arc(128, 128, 12, 0, 6.3); xa.fill();
    xa.strokeStyle = '#e8c21c'; xa.lineWidth = 10; xa.beginPath(); xa.arc(128, 128, 124, 0, 6.3); xa.stroke();
    var tAg = texture(cvAg, true); tAg.wrapS = tAg.wrapT = T.ClampToEdgeWrapping;
    var matPulpe = new T.MeshPhysicalMaterial({ map: tAg, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15 });
    var matZeste = new T.MeshPhysicalMaterial({ color: col('#efc51c'), roughness: 0.45, clearcoat: 0.3 });
    var demi = new T.Mesh(new T.SphereGeometry(0.03, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), matZeste); demi.scale.set(1, 1.3, 1); demi.rotation.x = Math.PI / 2 + 0.05;
    demi.position.set(0.21, yC + 0.048, -0.04); demi.rotation.z = 0.3; demi.castShadow = true; scene.add(demi);
    var face = new T.Mesh(new T.CircleGeometry(0.0298, 32), matPulpe); face.position.set(0.21, yC + 0.048, -0.04 + 0.0005); face.rotation.z = 0.3; scene.add(face);
    face.rotation.x = 0.05;
    for (i = 0; i < 3; i++) {
      var rd = new T.Mesh(new T.CylinderGeometry(0.027, 0.027, 0.005, 32), [matZeste, matPulpe, matPulpe]);
      rd.position.set(0.3 + i * 0.022, yC + 0.021 + i * 0.002, 0.0 + i * 0.012); rd.rotation.set(0.04 * i, 0, 0.06); rd.castShadow = true; scene.add(rd);
    }

    // le moment propre au type : tireuse et demis (bières, quartier), shaker et doseur (cocktails), bouteille et verres (vins)
    if (TYPE === 'bieres' || TYPE === 'quartier' || TYPE === 'concerts') {
      var tir = new T.Group(); tir.position.set(1.25, yC, -0.12);
      var col0 = new T.Mesh(new T.CylinderGeometry(0.04, 0.05, 0.42, 32), matChrome); col0.position.y = 0.21; tir.add(col0);
      var trav = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.46, 32), matChrome); trav.rotation.z = Math.PI / 2; trav.position.y = 0.44; tir.add(trav);
      [-0.15, 0, 0.15].forEach(function (xx, k) {
        var bec = new T.Mesh(new T.CylinderGeometry(0.011, 0.014, 0.07, 12), matChrome); bec.rotation.x = Math.PI / 2; bec.position.set(xx, 0.43, 0.05); tir.add(bec);
        var cou = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.06, 10), matChrome); cou.position.set(xx, 0.395, 0.082); tir.add(cou);
        var man = new T.Mesh(tour(lisse([[0.001, 0], [0.012, 0.0], [0.016, 0.06], [0.02, 0.14], [0.016, 0.17], [0.001, 0.172]], 12), 20), k === 1 ? matAssise : matBois);
        man.position.set(xx, 0.47, 0.05); man.rotation.x = -0.15; tir.add(man);
      });
      var egout = new T.Mesh(new T.BoxGeometry(0.5, 0.02, 0.14), matInox); egout.position.set(0, 0.01, 0.1); tir.add(egout);
      tir.traverse(function (m) { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
      scene.add(tir);
      var d1 = poser(construireVerre('pinte', 'biere', { niveau: 0.126 }), 1.75, 0.08); mousse(d1, 0.126); decal(1.75, 0.08, 0.04, 0.16, '#ffc65a');
      var d2 = poser(construireVerre('pinte', 'ambree', { niveau: 0.12 }), 1.92, -0.04); mousse(d2, 0.12); decal(1.92, -0.04, 0.04, 0.16, '#f08a3a');
    } else if (TYPE === 'cocktails') {
      var shaker = new T.Mesh(tour(lisse([[0.001, 0], [0.031, 0], [0.033, 0.01], [0.043, 0.17], [0.0445, 0.178], [0.041, 0.18]], 16).concat([[0.039, 0.18], [0.029, 0.012], [0.001, 0.012]])), matInox);
      shaker.position.set(1.3, yC, -0.06); shaker.castShadow = true; shaker.receiveShadow = true; scene.add(shaker);
      var dos2 = new T.Mesh(tour([[0.001, 0], [0.021, 0], [0.012, 0.028], [0.011, 0.031], [0.02, 0.062], [0.0185, 0.062], [0.01, 0.031], [0.0175, 0.003], [0.001, 0.003]], 32), matInox);
      dos2.position.set(1.45, yC, 0.06); dos2.castShadow = true; scene.add(dos2);
      var cuil = new T.Mesh(new T.CylinderGeometry(0.0025, 0.0025, 0.3, 8), matInox); cuil.rotation.z = Math.PI / 2; cuil.rotation.y = 0.4; cuil.position.set(1.62, yC + 0.003, 0.08); cuil.castShadow = true; scene.add(cuil);
      var c2 = poser(construireVerre('coupe', 'spritz', { niveau: 0.13 }), 1.82, -0.02); decal(1.82, -0.02, 0.045, 0.14, '#ffb060');
      var c3 = poser(construireVerre('highball', 'citronnade', { niveau: 0.12 }), 1.98, 0.1); glacons(c3.groupe, 4, 0.024, 0.012, 0.01, 51); decal(1.98, 0.1, 0.03, 0.15, '#fff2a0');
    } else {
      var bt = new T.Group(); bt.position.set(1.4, yC, -0.08);
      var eB = FORMES.bourg, vB = new T.Mesh(tour(paroi(eB, 0.003, 0.012)), matVerre('#284a24', 0.3)); vB.renderOrder = 3; bt.add(vB);
      var lB = new T.Mesh(geoLiquide(eB, 0.003, 0.012, 0.15), matLiquide('vin')); lB.renderOrder = 1; bt.add(lB);
      var bcB = new T.Mesh(new T.CylinderGeometry(0.0155, 0.0155, 0.05, 14), new T.MeshStandardMaterial({ color: col(P.accent), roughness: 0.5, metalness: 0.4 })); bcB.position.y = 0.272; bt.add(bcB);
      scene.add(bt); decal(1.4, -0.08, 0.045, 0.3, '#c03040', 0.8);
      poser(construireVerre('vin', 'vin', { niveau: 0.112 }), 1.66, 0.06); decal(1.66, 0.06, 0.04, 0.2, '#e04050');
      poser(construireVerre('vin', 'blanc', { niveau: 0.11 }), 1.86, -0.02); decal(1.86, -0.02, 0.04, 0.2, '#ffe9a0');
    }

    // le carton « Réservé » plié en chevalet
    var cvCa = canevas(512, 320); dessinerCarton(cvCa, ['Réservé', '', '']);
    var tCa = texture(cvCa, true); tCa.wrapS = tCa.wrapT = T.ClampToEdgeWrapping;
    var matCa = new T.MeshStandardMaterial({ map: tCa, roughness: 0.85 });
    var matCaDos = new T.MeshStandardMaterial({ color: col('#efe7d6'), roughness: 0.9 });
    var cg = new T.Group(); cg.position.set(2.45, yC, 0.0); cg.rotation.y = -0.38;
    var fa = new T.Mesh(new T.PlaneGeometry(0.13, 0.081), matCa); fa.position.set(0, 0.038, 0.017); fa.rotation.x = -0.42; fa.castShadow = true; fa.receiveShadow = true; cg.add(fa);
    var fd = new T.Mesh(new T.PlaneGeometry(0.13, 0.081), matCaDos); fd.position.set(0, 0.038, -0.017); fd.rotation.x = 0.42; fd.rotation.y = Math.PI; fd.castShadow = true; cg.add(fd);
    matCaDos.side = T.DoubleSide; matCa.side = T.DoubleSide;
    scene.add(cg);
    carton = { cv: cvCa, tex: tCa, lignes: ['Réservé', '', ''] };

    /* --- la lumière dans l'air : rayons au travers des carreaux, poussière qui danse dedans --- */
    construireRayons();
    construirePoussiere();
  }

  // la mousse d'une bière : une carte de bulles (couleur et relief)
  var _matMousse = null;
  function matMousse() {
    if (_matMousse) return _matMousse;
    var cv = canevas(256, 256), x = cv.getContext('2d');
    x.fillStyle = '#fcf8ef'; x.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 900; i++) {
      var r = 1 + Math.pow(Math.random(), 3) * 7, px = Math.random() * 256, py = Math.random() * 256;
      x.fillStyle = 'rgba(226,212,184,' + (0.2 + Math.random() * 0.3) + ')'; x.beginPath(); x.arc(px, py, r, 0, 6.3); x.fill();
      x.fillStyle = 'rgba(255,255,252,0.9)'; x.beginPath(); x.arc(px - r * 0.25, py - r * 0.25, r * 0.55, 0, 6.3); x.fill();
    }
    var t = texture(cv, true); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 1);
    _matMousse = new T.MeshStandardMaterial({ color: col('#fffaf0'), map: t, roughness: 0.7, emissive: col('#fff6ea'), emissiveMap: t, emissiveIntensity: 1.0 });
    return _matMousse;
  }
  // la mousse d'une bière
  function mousse(v, h) {
    var r = rayonA(v.profil.ext, v.profil.ep, h) - 0.0005;
    var m = new T.Mesh(tour(lisse([[0.001, h + 0.016], [r * 0.6, h + 0.0145], [r * 0.97, h + 0.009], [r, h - 0.006], [0.001, h - 0.006]], 14), 40),
      matMousse());
    m.castShadow = false; m.receiveShadow = true; v.groupe.add(m);
    return m;
  }

  // Les rayons : un volume par carreau, poussé à l'opposé du soleil ; la densité est intégrée dans le volume (8 pas).
  var rayons = [];
  function construireRayons() {
    var mat = new T.ShaderMaterial({
      uniforms: uni({ uInv: { value: new T.Matrix4() }, uForce: { value: 0.08 } }),
      vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: GLSL + '\nuniform mat4 uInv; uniform float uForce; varying vec3 vP;\n' +
        'float prof(float s){ return smoothstep(0.0, 0.08, s) * (1.0 - smoothstep(0.92, 1.0, s)); }\n' +
        'void main(){ vec3 o = (uInv * vec4(cameraPosition, 1.0)).xyz; vec3 b = (uInv * vec4(vP, 1.0)).xyz; vec3 d = b - o; float L = length(vP - cameraPosition);\n' +
        ' vec3 id = 1.0 / (d + vec3(1e-6)); vec3 t0 = (vec3(0.0) - o) * id; vec3 t1 = (vec3(1.0) - o) * id;\n' +
        ' vec3 tn = min(t0, t1); vec3 tf = max(t0, t1); float te = max(max(tn.x, tn.y), max(tn.z, 0.0)); float ts = min(min(tf.x, tf.y), tf.z);\n' +
        ' if (!gl_FrontFacing) { if (te > 0.0005) discard; ts = 1.0; }\n' +
        ' if (ts <= te) discard; float acc = 0.0;\n' +
        ' for (int i = 0; i < 8; i++) { float t = mix(te, ts, (float(i) + 0.5) / 8.0); vec3 q = o + d * t; acc += prof(q.x) * prof(q.y) * pow(1.0 - q.z, 1.6) * smoothstep(0.0, 0.05, q.z); }\n' +
        ' acc *= (ts - te) * L / 8.0;\n' +
        ' vec3 vd = normalize(vP - cameraPosition); float avant = 0.35 + 1.6 * pow(max(dot(vd, -uSoleil), 0.0), 6.0);\n' +
        ' vec3 c = uSoleilC * acc * uForce * avant; gl_FragColor = vec4(c, 1.0);\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n}',
      transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending
    });
    var geo = new T.BoxGeometry(1, 1, 1); geo.translate(0.5, 0.5, 0.5);
    BAIES.x.forEach(function (bx) {
      var h = BAIES.l / 2 - BAIES.cadre, x0 = bx - h, x1 = bx + h, y0 = BAIES.yb + BAIES.cadre, y1 = BAIES.yh - BAIES.cadre;
      [[x0, bx - BAIES.men / 2, y0, BAIES.ym - BAIES.men / 2], [bx + BAIES.men / 2, x1, y0, BAIES.ym - BAIES.men / 2], [x0, bx - BAIES.men / 2, BAIES.ym + BAIES.men / 2, y1], [bx + BAIES.men / 2, x1, BAIES.ym + BAIES.men / 2, y1]].forEach(function (c) {
        var mm = mat.clone(); mm.uniforms = uni({ uInv: { value: new T.Matrix4() }, uForce: { value: 0.011 } }); var m = new T.Mesh(geo, mm);
        m.userData.c = c; m.matrixAutoUpdate = false; m.frustumCulled = false; m.renderOrder = 6;
        scene.add(m); rayons.push(m);
      });
    });
  }
  function majRayons() {
    var lon = 7.5, mx = new T.Matrix4();
    for (var i = 0; i < rayons.length; i++) {
      var m = rayons[i], c = m.userData.c;
      // repère : X le long du carreau, Y en hauteur, Z le long du rayon (à l'opposé du soleil)
      mx.set(c[1] - c[0], 0, -S.x * lon, c[0],
        0, c[3] - c[2], -S.y * lon, c[2],
        0, 0, -S.z * lon, ZM,
        0, 0, 0, 1);
      m.matrix.copy(mx); m.matrixWorld.copy(mx);
      m.material.uniforms.uForce.value = 0.011 * Math.max(0, Math.min(1, VU.halo == null ? 1 : VU.halo));
      m.material.uniforms.uInv.value.copy(mx).invert();
    }
  }
  var poussiere;
  function construirePoussiere() {
    var n = mobile ? 260 : 700, pos = new Float32Array(n * 3), gr = new Float32Array(n), r = alea(99);
    for (var i = 0; i < n; i++) { pos[i * 3] = mix(-4.2, 4.2, r()); pos[i * 3 + 1] = mix(0.9, 2.7, r()); pos[i * 3 + 2] = mix(-1.3, 2.5, r()); gr[i] = r(); }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aG', new T.BufferAttribute(gr, 1));
    poussiere = new T.Points(g, new T.ShaderMaterial({
      uniforms: uni({ uPx: { value: 1 } }),
      vertexShader: GLSL + '\nattribute float aG; uniform float uPx; varying float vA;\n' +
        'void main(){ vec3 p = position; float t = uT * (0.05 + aG * 0.06);\n' +
        ' p += vec3(sin(t * 3.1 + aG * 40.0) * 0.08, sin(t * 2.3 + aG * 17.0) * 0.06 + fract(t * 0.2 + aG) * 0.0, cos(t * 2.7 + aG * 29.0) * 0.08);\n' +
        ' vA = ensoleille(p) * (0.4 + 0.6 * fract(aG * 7.13));\n' +
        ' vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uPx * (1.2 + aG * 1.6) * (2.2 / max(0.4, -mv.z)); }',
      fragmentShader: GLSL + '\nvarying float vA; void main(){ vec2 q = gl_PointCoord - 0.5; float d = 1.0 - smoothstep(0.1, 0.5, length(q)); if (vA < 0.01) discard;\n' +
        ' gl_FragColor = vec4(uSoleilC * d * vA * 0.9, 1.0);\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n}',
      transparent: true, depthWrite: false, blending: T.AdditiveBlending
    }));
    poussiere.frustumCulled = false; poussiere.renderOrder = 7; scene.add(poussiere);
  }

  /* ---------------- le verre principal ---------------- */
  // sorte : cocktail (tumbler, negroni, gros glaçon, zeste), vin, biere (pinte et mousse), sans (highball, citronnade, glaçons, menthe), cafe (tasse)
  var VERRES = {
    cocktail: { p: 'tumbler', l: 'negroni', n: 0.06, glace: 'gros', zeste: true, t: '#ff5a30' },
    vin: { p: 'vin', l: 'vin', n: 0.118, t: '#e0405a' },
    biere: { p: 'pinte', l: 'biere', n: 0.128, mousse: true, bulles: true, t: '#ffc65a' },
    sans: { p: 'highball', l: 'citronnade', n: 0.122, glace: 'cubes', menthe: true, bulles: true, t: '#fff1a0' },
    spritz: { p: 'vin', l: 'spritz', n: 0.13, glace: 'cubes', zeste: true, bulles: true, t: '#ffa050' },
    cafe: { tasse: true, t: '#ffe2b0' }
  };
  API.verre = function (sorte, immediat) {
    if (!hero) return;
    var d = VERRES[sorte] || VERRES.biere;
    if (immediat) GRAND = (sorte === 'biere' || sorte === 'vin' || sorte === 'spritz') ? 1 : 0;
    while (hero.groupe.children.length) { var c = hero.groupe.children.pop(); c.traverse(function (m) { if (m.geometry && !m.userData.partage) m.geometry.dispose(); }); }
    hero.sorte = sorte; hero.d = d; hero.v = null; hero.extras = []; hero.mousse = null; hero.bulles = null;
    if (d.tasse) {
      var porc = new T.MeshPhysicalMaterial({ color: col('#f8f5ee'), roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 });
      var tasse = new T.Mesh(tour(lisse([[0.001, 0.003], [0.02, 0.003], [0.022, 0.0], [0.026, 0.006], [0.031, 0.035], [0.033, 0.058]], 16).concat([[0.0305, 0.058], [0.028, 0.035], [0.022, 0.01], [0.001, 0.009]]), 48), porc);
      tasse.position.y = 0.0065; tasse.castShadow = true; tasse.receiveShadow = true;
      var anse = new T.Mesh(new T.TorusGeometry(0.013, 0.0035, 10, 24, Math.PI * 1.25), porc); anse.position.set(0.035, 0.04, 0); anse.rotation.z = -Math.PI * 0.62; anse.castShadow = true;
      var soucoupe = new T.Mesh(tour(lisse([[0.001, 0.0], [0.03, 0.0], [0.045, 0.004], [0.06, 0.009], [0.061, 0.011], [0.044, 0.0075], [0.03, 0.0065], [0.001, 0.0065]], 16), 48), porc);
      soucoupe.castShadow = true; soucoupe.receiveShadow = true;
      var cafe = new T.Mesh(new T.CircleGeometry(0.0285, 40), new T.MeshPhysicalMaterial({ color: col('#9a5a2a'), roughness: 0.4, clearcoat: 0.5, emissive: col('#2a1206'), emissiveIntensity: 0.3 }));
      cafe.rotation.x = -Math.PI / 2; cafe.position.y = 0.0065 + 0.048;
      var cvC = canevas(128, 128), xc = cvC.getContext('2d'), gC = xc.createRadialGradient(64, 64, 4, 64, 64, 64);
      gC.addColorStop(0, '#d9a066'); gC.addColorStop(0.6, '#b0703a'); gC.addColorStop(0.92, '#6a3a1a'); gC.addColorStop(1, '#3a1e0c'); xc.fillStyle = gC; xc.fillRect(0, 0, 128, 128);
      cafe.material.map = texture(cvC, true); cafe.material.map.wrapS = cafe.material.map.wrapT = T.ClampToEdgeWrapping; cafe.material.color.set('#ffffff');
      var cuil = new T.Mesh(new T.BoxGeometry(0.085, 0.0015, 0.008), new T.MeshStandardMaterial({ color: col('#dfe1e2'), metalness: 1, roughness: 0.2 }));
      cuil.position.set(0.005, 0.0085, 0.042); cuil.rotation.y = 0.25;
      var sucre = new T.Mesh(new T.BoxGeometry(0.012, 0.009, 0.018), new T.MeshStandardMaterial({ color: col('#fbf8f0'), roughness: 0.95 })); sucre.position.set(-0.04, 0.011, 0.012); sucre.rotation.y = 0.3;
      [tasse, anse, soucoupe, cafe, cuil, sucre].forEach(function (m) { hero.groupe.add(m); });
      hero.cafe = cafe; hero.t = immediat ? 1 : 0;
      if (hero.decal) { hero.decal.r = 0.06; hero.decal.h = 0.06; hero.decal.caus.material.uniforms.uTeinte.value.set('#000000'); }
      return;
    }
    var v = construireVerre(d.p, d.l, { niveau: d.n });
    v.groupe.children.slice().forEach(function (m) { hero.groupe.add(m); });
    v.groupe = hero.groupe; hero.v = v; v._h = 0;
    if (d.mousse) { hero.mousse = mousse(v, d.n); }
    if (d.glace === 'gros') {
      var gl = new T.Mesh(geoGlacon(0.042, 0.006, 4), matGlace(d.l)); gl.position.set(0, v.profil.fond + 0.028, 0); gl.rotation.y = 0.4; gl.renderOrder = 2; hero.groupe.add(gl); hero.extras.push(gl);
    } else if (d.glace === 'cubes') {
      var mg = matGlace(d.l);
      for (var k = 0; k < 4; k++) { var g2 = new T.Mesh(geoGlacon(0.024, 0.005, 9 + k), mg), a = k * 2.1; g2.position.set(Math.cos(a) * 0.006, (d.p === 'vin' ? 0.095 : v.profil.fond + 0.015) + k * 0.022, Math.sin(a) * 0.006); g2.rotation.set(k, k * 2, k * 0.5); g2.renderOrder = 2; hero.groupe.add(g2); hero.extras.push(g2); }
    }
    if (d.zeste) {
      var top = v.profil.ext[v.profil.ext.length - 1], rz = 0.026;
      var cvO = canevas(256, 256), xo = cvO.getContext('2d');
      xo.fillStyle = '#d9690f'; xo.beginPath(); xo.arc(128, 128, 127, 0, 6.3); xo.fill();
      xo.fillStyle = '#f3dcb4'; xo.beginPath(); xo.arc(128, 128, 116, 0, 6.3); xo.fill();
      var gO = xo.createRadialGradient(128, 128, 6, 128, 128, 108); gO.addColorStop(0, '#f9b562'); gO.addColorStop(0.6, '#f0902e'); gO.addColorStop(1, '#e27618');
      for (var s3 = 0; s3 < 10; s3++) {
        var a0 = s3 / 10 * 6.283 + 0.035, a1 = (s3 + 1) / 10 * 6.283 - 0.035;
        xo.fillStyle = gO; xo.beginPath(); xo.moveTo(128 + Math.cos((a0 + a1) / 2) * 9, 128 + Math.sin((a0 + a1) / 2) * 9); xo.arc(128, 128, 108, a0, a1); xo.closePath(); xo.fill();
        for (var v3 = 0; v3 < 14; v3++) { var av = mix(a0, a1, Math.random()), rv = 20 + Math.random() * 80; xo.fillStyle = 'rgba(255,214,150,0.35)'; xo.beginPath(); xo.ellipse(128 + Math.cos(av) * rv, 128 + Math.sin(av) * rv, 7, 2, av, 0, 6.3); xo.fill(); }
      }
      var tO = texture(cvO, true); tO.wrapS = tO.wrapT = T.ClampToEdgeWrapping;
      var mO = new T.MeshPhysicalMaterial({ map: tO, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15, emissiveMap: tO, emissive: col('#ffffff'), emissiveIntensity: 0.22 });
      rz = 0.023; var z = new T.Mesh(new T.CylinderGeometry(rz, rz, 0.0045, 40), [new T.MeshPhysicalMaterial({ color: col('#d9690f'), roughness: 0.45 }), mO, mO]);
      var thz = -0.9, rrz = top[0] - 0.003; z.rotation.order = 'YXZ'; z.rotation.set(Math.PI / 2, -thz, 0.12); z.position.set(Math.cos(thz) * rrz, top[1] - rz * 0.3, Math.sin(thz) * rrz);
      z.castShadow = true; hero.groupe.add(z); hero.extras.push(z);
    }
    if (d.menthe) {
      var mf = new T.MeshPhysicalMaterial({ color: col('#3f8a2e'), roughness: 0.55, side: T.DoubleSide, clearcoat: 0.3 });
      for (var f = 0; f < 4; f++) {
        var fs = new T.Shape(); fs.moveTo(0, 0); fs.bezierCurveTo(0.012, 0.006, 0.012, 0.022, 0, 0.032); fs.bezierCurveTo(-0.012, 0.022, -0.012, 0.006, 0, 0);
        var fe = new T.Mesh(new T.ShapeGeometry(fs, 6), mf); fe.position.set((f - 1.5) * 0.008, v.profil.ext[v.profil.ext.length - 1][1] - 0.012 + f * 0.003, (f % 2) * 0.008); fe.rotation.set(-0.5 + f * 0.3, f * 1.3, (f - 1.5) * 0.4);
        hero.groupe.add(fe); hero.extras.push(fe);
      }
    }
    if (d.bulles && !mobile) {
      var nb = 40, bg = new T.InstancedMesh(new T.SphereGeometry(0.0009, 6, 4), new T.MeshBasicMaterial({ color: col('#fff3d8'), transparent: true, opacity: 0.32, depthWrite: false }), nb);
      bg.userData.graines = []; for (var b = 0; b < nb; b++) bg.userData.graines.push([Math.random(), Math.random(), Math.random()]);
      bg.renderOrder = 2; hero.groupe.add(bg); hero.bulles = bg;
    }
    if (hero.decal) { hero.decal.r = d.p === 'highball' ? 0.03 : 0.04; hero.decal.h = v.profil.plein; hero.decal.caus.material.uniforms.uTeinte.value.set(d.t); }
    hero.t = immediat ? 1 : 0;
    niveauVerre(v, immediat ? d.n : v.profil.fond);
  };
  var _m4 = new T.Matrix4(), _q = new T.Quaternion(), _s = new T.Vector3(), _p = new T.Vector3();
  function animerHero(dt, now) {
    if (!hero) return;
    if (hero.t < 1) hero.t = Math.min(1, hero.t + dt / 1.6);
    var e = hero.t * hero.t * (3 - 2 * hero.t), d = hero.d;
    if (hero.v) {
      var niv = mix(hero.v.profil.fond, d.n, e); niveauVerre(hero.v, niv);
      hero.groupe.getWorldPosition(_p); var nw = _p.y + niv;
      hero.extras.forEach(function (m) { if (m.material && m.material.uniforms && m.material.uniforms.uNiv) m.material.uniforms.uNiv.value = nw; });
      if (hero.mousse) { var k = sm(0.55, 1, hero.t); hero.mousse.scale.set(1, 1, 1); hero.mousse.visible = k > 0.02; hero.mousse.position.y = (1 - k) * -0.02; }
      hero.extras.forEach(function (m, i) { if (m.userData.y0 == null) m.userData.y0 = m.position.y; var a = sm(0.0 + i * 0.08, 0.5 + i * 0.08, hero.t); m.position.y = m.userData.y0 + (1 - a) * 0.12; m.visible = a > 0.01; });
      if (hero.bulles) {
        var pf = hero.v.profil, hmax = mix(pf.fond, d.n, e) - 0.004;
        for (var i = 0; i < hero.bulles.count; i++) {
          var g = hero.bulles.userData.graines[i], u = (g[0] + now * (0.08 + g[1] * 0.1)) % 1, y = mix(pf.fond + 0.003, hmax, u);
          var rr = (rayonA(pf.ext, pf.ep, y) - 0.004) * Math.sqrt(g[2]), a2 = g[1] * 40;
          _p.set(Math.cos(a2) * rr, y, Math.sin(a2) * rr); _s.setScalar(0.6 + g[2] * 0.8 * (0.5 + u));
          _m4.compose(_p, _q, _s); hero.bulles.setMatrixAt(i, _m4);
        }
        hero.bulles.instanceMatrix.needsUpdate = true; hero.bulles.visible = hero.t > 0.2;
      }
    } else if (hero.cafe) {
      hero.cafe.position.y = 0.0065 + mix(0.012, 0.048, e); hero.cafe.scale.setScalar(mix(0.75, 1, e));
    }
  }

  API.carton = function (l) {
    if (!carton) return;
    carton.lignes = l; dessinerCarton(carton.cv, l); carton.tex.needsUpdate = true;
  };
  API.retexte = function () {
    if (sousBock) { dessinerSousBock(sousBock.cv, sousBock.nom, sousBock.ville); sousBock.tex.needsUpdate = true; }
    if (carton) API.carton(carton.lignes);
  };

  /* ---------------- l'heure : soleil, couleur, exposition ---------------- */
  var BASEH = 17 * 60; // l'heure (en minutes) que marque l'horloge quand heure = 0 : l'ouverture du bar
  API.base = function (m) { if (m > 0) BASEH = m; };
  var cSoleil = [[0, [1.0, 0.9, 0.76], 4.2], [0.45, [1.0, 0.79, 0.56], 4.0], [0.8, [1.0, 0.64, 0.38], 3.6], [1, [1.0, 0.5, 0.28], 3.0]];
  function heure(h) {
    var el = mix(0.30, 0.07, Math.pow(h, 0.9)), az = mix(-0.3, -0.6, h);
    S.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize();
    var a = cSoleil[0], b = cSoleil[cSoleil.length - 1];
    for (var i = 1; i < cSoleil.length; i++) if (h <= cSoleil[i][0]) { a = cSoleil[i - 1]; b = cSoleil[i]; break; }
    var t = (h - a[0]) / ((b[0] - a[0]) || 1), c = [mix(a[1][0], b[1][0], t), mix(a[1][1], b[1][1], t), mix(a[1][2], b[1][2], t)], I = mix(a[2], b[2], t);
    soleil.color.setRGB(c[0], c[1], c[2]); soleil.intensity = I;
    U.uSoleilC.value.setRGB(c[0] * I / 3, c[1] * I / 3, c[2] * I / 3);
    soleil.position.set(0 + S.x * 12, 1 + S.y * 12, 0.2 + S.z * 12);
    hemi.intensity = mix(0.34, 0.24, h); hemi.color.setRGB(1, mix(0.93, 0.8, h), mix(0.84, 0.66, h));
    U.uFen.value.setRGB(1, mix(0.9, 0.72, h), mix(0.76, 0.5, h));
    EXPO = mix(1.0, 1.18, h);
    if (aiguilles) {
      var min = BASEH + h * 210, hh = (min / 60) % 12, mm = min % 60;
      aiguilles.h.rotation.z = -hh / 12 * Math.PI * 2; aiguilles.m.rotation.z = -mm / 60 * Math.PI * 2;
    }
  }

  /* ---------------- le rendu photographique : profondeur de champ, lumière qui bave, grain, vignettage ---------------- */
  // La scène est calculée dans une image en virgule flottante (avec sa profondeur), puis développée :
  // le flou suit la distance au point de mise au point (comme un objectif ouvert), les hautes lumières bavent un peu,
  // et la tonalité (ACES) est appliquée à la fin, avec un léger grain et un vignettage.
  var EXPO = 1, rtScene = null, rtQ = null, rtE = null, quad = null, scQuad = null, camQuad = null, matDev = null, matSeuil = null, matFlou = null;
  var VSQ = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  function preparerPost() {
    var nbE = mobile ? 0 : 4;
    rtScene = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: nbE, depthTexture: new T.DepthTexture(4, 4, T.UnsignedIntType) });
    rtQ = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType });
    rtE = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType });
    scQuad = new T.Scene(); camQuad = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    quad = new T.Mesh(new T.PlaneGeometry(2, 2), null); quad.frustumCulled = false; scQuad.add(quad);
    matSeuil = new T.ShaderMaterial({
      uniforms: { tC: { value: null }, uPas: { value: new T.Vector2() } }, vertexShader: VSQ, depthTest: false, depthWrite: false, toneMapped: false,
      fragmentShader: 'uniform sampler2D tC; uniform vec2 uPas; varying vec2 vU;\n' +
        'vec3 s(vec2 o){ vec3 c = texture2D(tC, vU + o * uPas).rgb; float l = max(c.r, max(c.g, c.b)); return c * smoothstep(1.6, 4.0, l); }\n' +
        'void main(){ vec3 c = s(vec2(-1.5,-1.5)) + s(vec2(1.5,-1.5)) + s(vec2(-1.5,1.5)) + s(vec2(1.5,1.5)) + s(vec2(0.0)) * 2.0; gl_FragColor = vec4(c / 6.0, 1.0); }'
    });
    matFlou = new T.ShaderMaterial({
      uniforms: { tC: { value: null }, uPas: { value: new T.Vector2() } }, vertexShader: VSQ, depthTest: false, depthWrite: false, toneMapped: false,
      fragmentShader: 'uniform sampler2D tC; uniform vec2 uPas; varying vec2 vU;\n' +
        'void main(){ vec3 c = vec3(0.0); for (int i = -3; i <= 3; i++) for (int j = -3; j <= 3; j++) { float w = exp(-float(i*i + j*j) / 6.0); c += texture2D(tC, vU + vec2(float(i), float(j)) * uPas * 1.6).rgb * w; } gl_FragColor = vec4(c / 16.6, 1.0); }'
    });
    matDev = new T.ShaderMaterial({
      uniforms: {
        tC: { value: null }, tP: { value: null }, tQ: { value: null }, tE: { value: null }, uPas: { value: new T.Vector2() }, uRes: { value: new T.Vector2() },
        uFocus: { value: 1 }, uOuv: { value: 0 }, uNear: { value: 0.02 }, uFar: { value: 120 }, uExpo: { value: 1 }, uHalo: { value: 1 }, uContraste: { value: 0 }, uT: { value: 0 }, uTaps: { value: mobile ? 0 : 1 }
      },
      vertexShader: VSQ, depthTest: false, depthWrite: false,
      fragmentShader: 'uniform sampler2D tC; uniform sampler2D tP; uniform sampler2D tQ; uniform sampler2D tE; uniform vec2 uPas; uniform vec2 uRes;\n' +
        'uniform float uFocus; uniform float uOuv; uniform float uNear; uniform float uFar; uniform float uExpo; uniform float uHalo; uniform float uContraste; uniform float uT; uniform float uTaps; varying vec2 vU;\n' +
        'float dist(vec2 uv){ float d = texture2D(tP, uv).x; float z = d * 2.0 - 1.0; return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear)); }\n' +
        'float coc(float d){ return clamp(abs(d - uFocus) / max(d, 0.001) * uOuv * uRes.y * 0.012, 0.0, 22.0); }\n' +
        'void main(){ vec3 c0 = texture2D(tC, vU).rgb; vec3 c = c0;\n' +
        ' if (uTaps > 0.5 && uOuv > 0.01) {\n' +
        '  float d0 = dist(vU); float r0 = coc(d0); vec3 acc = c0; float w = 1.0;\n' +
        '  if (r0 > 0.6) { for (int i = 1; i < 40; i++) { float k = float(i); float r = sqrt(k / 40.0) * r0; float a = k * 2.39996;\n' +
        '   vec2 uv = vU + vec2(cos(a), sin(a)) * r * uPas; float di = dist(uv); float ri = coc(di);\n' +
        '   float wi = (di < d0) ? smoothstep(r - 1.0, r + 1.0, ri) : 1.0; vec3 ci = texture2D(tC, uv).rgb; acc += ci * wi; w += wi; }\n' +
        '   c = acc / w; }\n' +
        ' }\n' +
        ' c += (texture2D(tQ, vU).rgb * 0.22 + texture2D(tE, vU).rgb * 0.3) * uHalo;\n' +
        ' c *= uExpo;\n' +
        ' c = 0.2 * pow(max(c, vec3(0.0)) / 0.2, vec3(1.0 + uContraste));\n' +
        ' vec2 q = vU - 0.5; c *= 1.0 - dot(q, q) * 0.55;\n' +
        ' gl_FragColor = vec4(c, 1.0);\n' +
        ' #include <tonemapping_fragment>\n #include <colorspace_fragment>\n' +
        ' float g = fract(sin(dot(vU * uRes + uT * 61.0, vec2(12.9898, 78.233))) * 43758.5453);\n' +
        ' gl_FragColor.rgb += (g - 0.5) * 0.022;\n' +
        ' gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(1.03, 1.0, 0.95) + vec3(0.012, 0.006, 0.0), 0.8);\n' +
        '}'
    });
  }
  function taillesPost() {
    var W = Math.max(4, Math.round(larg * pr)), H = Math.max(4, Math.round(haut * pr));
    rtScene.setSize(W, H); rtScene.depthTexture.image.width = W; rtScene.depthTexture.image.height = H;
    rtQ.setSize(Math.max(2, W >> 2), Math.max(2, H >> 2)); rtE.setSize(Math.max(2, W >> 3), Math.max(2, H >> 3));
    matDev.uniforms.uPas.value.set(1 / W, 1 / H); matDev.uniforms.uRes.value.set(W, H);
  }
  function passe(mat, cible) { quad.material = mat; R.setRenderTarget(cible); R.render(scQuad, camQuad); }
  function rendre(now) {
    R.setRenderTarget(rtScene); R.render(scene, cam);
    matSeuil.uniforms.tC.value = rtScene.texture; matSeuil.uniforms.uPas.value.set(1 / rtScene.width, 1 / rtScene.height); passe(matSeuil, rtQ);
    matFlou.uniforms.tC.value = rtQ.texture; matFlou.uniforms.uPas.value.set(1 / rtQ.width, 1 / rtQ.height); passe(matFlou, rtE);
    var u = matDev.uniforms;
    u.tC.value = rtScene.texture; u.tP.value = rtScene.depthTexture; u.tQ.value = rtQ.texture; u.tE.value = rtE.texture;
    u.uFocus.value = Math.max(0.1, VU.focus * RECUL); u.uOuv.value = Math.max(0, VU.ouv); u.uNear.value = cam.near; u.uFar.value = cam.far; u.uExpo.value = EXPO * Math.max(0.3, VU.clair); u.uHalo.value = Math.max(0, VU.halo); u.uContraste.value = VU.contraste; u.uT.value = now % 10;
    passe(matDev, null);
  }

  /* ---------------- la caméra : un ressort amorti pour chaque valeur ---------------- */  var CLES = ['px', 'py', 'pz', 'tx', 'ty', 'tz', 'fov', 'ox', 'heure', 'focus', 'ouv', 'clair', 'halo', 'contraste'];
  var BUT = { px: -3.9, py: 1.33, pz: 1.05, tx: 0.4, ty: 1.06, tz: -0.05, fov: 36, ox: 0, heure: 0.05, focus: 2.5, ouv: 0.4, clair: 1, halo: 1, contraste: 0 };
  var VU = {}, VIT = {}, GRAND = 0, RECUL = 1;
  CLES.forEach(function (k) { VU[k] = BUT[k]; VIT[k] = 0; });
  API.pose = function (p, immediat) { for (var k in p) if (k in BUT) { BUT[k] = p[k]; if (immediat) { VU[k] = p[k]; VIT[k] = 0; } } };
  var cible = new T.Vector3();
  function boucle() {
    requestAnimationFrame(boucle);
    if (!visible) return;
    var now = horloge.getElapsedTime(), dt = Math.min(0.05, now - dernierT); dernierT = now;
    var w = 3.0;
    for (var i = 0; i < CLES.length; i++) {
      var k = CLES[i], x = VU[k] - BUT[k], v = VIT[k];
      var acc = -w * w * x - 2 * w * v; v += acc * dt; VU[k] += v * dt; VIT[k] = v;
    }
    U.uT.value = now;
    heure(Math.max(0, Math.min(1, VU.heure)));
    majDecals(); majRayons(); animerHero(dt, now);
    for (i = 0; i < maj.length; i++) maj[i](VU, now);
    // un souffle à peine perceptible, comme une caméra tenue à la main (jamais lié à la souris)
    var sx = Math.sin(now * 0.31) * 0.006, sy = Math.sin(now * 0.23 + 1) * 0.004;
    // un verre haut (pinte, verre à pied) : la caméra recule un peu quand elle le cadre de près
    var grandBut = (hero && (hero.sorte === 'biere' || hero.sorte === 'vin' || hero.sorte === 'spritz')) ? 1 : 0;
    GRAND += (grandBut - GRAND) * Math.min(1, dt * 3);
    var dh = Math.hypot(VU.tx + 0.62, VU.tz - 0.02), pres = GRAND * (1 - sm(0.12, 0.4, dh));
    var large = sm(1.8, 2.8, larg / Math.max(1, haut)); // écran très large : le champ vertical est court, on recule plus
    RECUL = 1 + pres * (0.34 + 0.16 * large);
    cible.set(VU.tx + sx * 0.4, VU.ty + 0.028 * pres, VU.tz);
    cam.position.set(cible.x + (VU.px + sx - cible.x) * RECUL, cible.y + (VU.py + sy - cible.y) * RECUL, cible.z + (VU.pz - cible.z) * RECUL);
    cam.lookAt(cible);
    var asp = larg / Math.max(1, haut), fov = VU.fov * (asp < 1.25 ? mix(1, 1.55, sm(1.25, 0.45, asp)) : 1);
    if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }
    // au téléphone, la scène ne se voit que dans le haut de l'écran (au-dessus du feuillet) : le sujet y remonte
    var ox = asp > 1.1 ? VU.ox : 0, oy = asp < 1.1 ? 0.12 : 0;
    if (Math.abs(ox) > 0.002 || oy) cam.setViewOffset(larg, haut, -ox * larg, oy * haut, larg, haut); else if (cam.view && cam.view.enabled) cam.clearViewOffset();
    if (poussiere) poussiere.material.uniforms.uPx.value = pr * (haut / 800) * 0.8;
    rendre(now);
    nbIm++; lent += dt > 0.028 ? 1 : 0;
    if (nbIm >= 90) { if (lent > 45 && pr > 1.05 && !document.documentElement.classList.contains('fixe')) { pr = Math.max(1, pr * 0.8); R.setPixelRatio(pr); API.redim(); } nbIm = 0; lent = 0; }
  }
  var nbIm = 0, lent = 0;

  API.init = function (cv, o) {
    o = o || {};
    canvas = cv; mobile = !!o.mobile; TX = mobile ? 512 : 1024;
    if (o.police) POLICE = o.police;
    try { R = new T.WebGLRenderer({ canvas: cv, antialias: !mobile, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.capture }); } catch (x) { return false; }
    if (!R || !R.getContext()) return false;
    pr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
    R.setPixelRatio(pr);
    R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    cam = new T.PerspectiveCamera(36, 1, 0.02, 120);
    try { construire(o); } catch (x) { if (window.console) console.error(x); return false; }
    horloge = new T.Clock();
    preparerPost();
    API.redim();
    heure(VU.heure); majRayons();
    try { R.compile(scene, cam); } catch (x) {}
    window.addEventListener('resize', API.redim);
    document.addEventListener('visibilitychange', function () { if (document.hidden) visible = false; else { visible = API._vu !== false; dernierT = horloge.getElapsedTime(); } });
    API.ok = true; API._scene = scene; API._S = S; API._ens = ensoleilleJS;
    boucle();
    return true;
  };
  API.redim = function () {
    if (!R) return;
    var w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    larg = w; haut = h;
    R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    if (rtScene) taillesPost();
  };
  API.pause = function (p) { API._vu = !p; visible = !p && !document.hidden; if (visible && horloge) dernierT = horloge.getElapsedTime(); };
  API.image = function () { return R ? R.domElement.toDataURL('image/jpeg', 0.85) : ''; };
})();
