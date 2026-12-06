/* Famille « pizzerias--four-3d » (04/12/2026) : la scène 3D du four, construite en code (three.js r161, window.THREE).
   Un four à bois en briques réfractaires (voûte, bouche en arc clavé, sole en terre cuite), des braises qui rougeoient,
   des flammes qui lèchent la voûte, une pelle en bois, un plan de travail fariné (marbre, bois ou pierre), la caisse des
   pâtons, et une pizza qui se fait vraiment : le pâton s'étale, la sauce tourne, les ingrédients tombent, la pelle
   l'enfourne, la croûte gonfle et dore, elle ressort sur la planche.
   Aucun modèle téléchargé, aucune image : géométries procédurales, textures dessinées au canevas, matières écrites à la main.
   API : window.Four3D.init(canvas, {palette, mobile}) -> vrai si WebGL marche ; .set(etat) ; .composer(base, [ingredients]) ;
   .pause(bool) ; .redim(). L'état est un objet de nombres (caméra, étapes de la pizza, feu, lampe), voir DEF. */
(function () {
  'use strict';
  var T = window.THREE;
  var API = { ok: false, ING: ['mozzarella', 'basilic', 'champignons', 'jambon', 'salami', 'olives', 'poivrons', 'oignons'] };
  window.Four3D = API;
  if (!T) return;

  /* ---------------- outils : hasard, bruit, canevas ---------------- */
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
    t.anisotropy = 4;
    if (rep) t.repeat.set(rep[0], rep[1]);
    return t;
  }
  function hex(c) { return new T.Color(c); }
  function rgb(c) { var o = new T.Color(c); return [o.r * 255, o.g * 255, o.b * 255]; }
  function sm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return a + (b - a) * t; }

  /* ---------------- les palettes de la scène ---------------- */
  var PAL = {
    carrare: { fond: '#1a120d', mur: '#3a2a20', voute: 'brique', banc: 'marbre', lampe: 1.0, ciel: '#fff0dc', sol: '#2a1c14' },
    suie: { fond: '#0d0907', mur: '#211812', voute: 'sombre', banc: 'pierre', lampe: 0.55, ciel: '#ffd9b0', sol: '#1a120d' },
    cobalt: { fond: '#10131c', mur: '#232a3a', voute: 'mosaique', banc: 'marbre', lampe: 0.95, ciel: '#f4efe6', sol: '#1d1a19' },
    chaux: { fond: '#17150f', mur: '#4a4434', voute: 'chaux', banc: 'bois', lampe: 1.05, ciel: '#fff4e2', sol: '#2c2418' },
    cotto: { fond: '#1b0f0a', mur: '#4a2a1c', voute: 'mosaique-rouge', banc: 'bois', lampe: 0.95, ciel: '#ffe9d2', sol: '#2c1810' }
  };

  /* ---------------- textures dessinées ---------------- */
  // Briques réfractaires en appareil, ou mosaïque, ou enduit à la chaux. Renvoie {carte, relief}.
  function texVoute(sorte, graine) {
    var N = TX, kx = N / 512, c = canevas(N, N), x = c.getContext('2d'), cr = canevas(N, N), xr = cr.getContext('2d');
    var r = alea(graine), n = bruit(graine + 3);
    var img = x.createImageData(N, N), d = img.data, ir = xr.createImageData(N, N), dr = ir.data;
    var i, j, k;
    if (sorte === 'mosaique' || sorte === 'mosaique-rouge') {
      var tes = 16 * kx, cols = sorte === 'mosaique' ? ['#c89b3c', '#b8862b', '#1f3f8f', '#2b4fa6', '#e2c272', '#16295c', '#d4a849', '#2d58b8'] : ['#9e2a1c', '#b8432a', '#c9a14a', '#7a1d14', '#d06a3a', '#e0b65c', '#8c2b18', '#a83a22'];
      var grille = [], nb = N / tes;
      for (i = 0; i < nb; i++) { grille[i] = []; for (j = 0; j < nb; j++) { var ch = r(); var bande = (j % 6 === 0) ? 0.7 : 0; grille[i][j] = rgb(cols[Math.floor((ch * 0.6 + bande * 0.4 + 0.4 * fbm(n, i * 0.15, j * 0.15, 2)) * cols.length) % cols.length]); } }
      for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
        var ti = Math.floor(i / tes), tj = Math.floor(j / tes), u = i % tes, v = j % tes, joint = (u < 2 || v < 2);
        var col = grille[ti][tj], g = 0.9 + 0.2 * n(i / kx * 0.5, j / kx * 0.5), p = (j * N + i) * 4;
        joint = (u < 2 * kx || v < 2 * kx);
        if (joint) { d[p] = 70; d[p + 1] = 62; d[p + 2] = 55; dr[p] = dr[p + 1] = dr[p + 2] = 40; }
        else { var bord = Math.min(u - 2, v - 2, tes - 1 - u, tes - 1 - v) < 2 ? 0.86 : 1; d[p] = col[0] * g * bord; d[p + 1] = col[1] * g * bord; d[p + 2] = col[2] * g * bord; dr[p] = dr[p + 1] = dr[p + 2] = 200 + 40 * n(i / kx, j / kx); }
        d[p + 3] = dr[p + 3] = 255;
      }
    } else {
      var bl = 128 * kx, bh = 42 * kx, mo = Math.max(3, 6 * kx);
      var tons = sorte === 'sombre' ? ['#7a4a30', '#6a3d27', '#8a5a3c', '#5a3220', '#94654a'] : sorte === 'chaux' ? ['#ece4d4', '#e4dac6', '#f0e9dc'] : ['#c98f5c', '#b9784a', '#d6a571', '#a8673d', '#dcb07c', '#c4854f', '#9c5c36'];
      var rangs = Math.ceil(N / bh), teinte = [];
      for (j = 0; j < rangs; j++) { teinte[j] = []; for (k = 0; k < 6; k++) teinte[j][k] = rgb(tons[Math.floor(r() * tons.length)]); }
      for (j = 0; j < N; j++) {
        var rang = Math.floor(j / bh), vy = j % bh, dec = (rang % 2) * bl / 2;
        for (i = 0; i < N; i++) {
          var xx = (i + dec) % N, col2 = Math.floor(xx / bl), ux = xx % bl, p2 = (j * N + i) * 4;
          var jo = (ux < mo || vy < mo), cc = teinte[rang][col2 % 6];
          var I = i / kx, J = j / kx, gr = 0.86 + 0.22 * fbm(n, I * 0.06, J * 0.06, 3) + 0.06 * (n(I * 0.7, J * 0.7) - 0.5);
          if (sorte === 'chaux') {
            // enduit à la chaux : mat, nuages légers, l'ombre des briques à peine devinée
            var e2 = 0.93 + 0.08 * fbm(n, I * 0.02, J * 0.02, 3) + (jo ? -0.03 : 0);
            d[p2] = 236 * e2; d[p2 + 1] = 229 * e2; d[p2 + 2] = 214 * e2;
            dr[p2] = dr[p2 + 1] = dr[p2 + 2] = 150 + 40 * n(I * 0.08, J * 0.08) - (jo ? 25 : 0);
          } else if (jo) { var m = 0.85 + 0.2 * n(I * 0.3, J * 0.3); d[p2] = 150 * m; d[p2 + 1] = 136 * m; d[p2 + 2] = 118 * m; dr[p2] = dr[p2 + 1] = dr[p2 + 2] = 50; }
          else {
            var arete = Math.min(ux - mo, vy - mo, bl - 1 - ux, bh - 1 - vy) < 3 * kx ? 0.9 : 1;
            d[p2] = cc[0] * gr * arete; d[p2 + 1] = cc[1] * gr * arete; d[p2 + 2] = cc[2] * gr * arete;
            dr[p2] = dr[p2 + 1] = dr[p2 + 2] = 185 + 50 * n(I * 0.4, J * 0.4);
          }
          d[p2 + 3] = dr[p2 + 3] = 255;
        }
      }
    }
    x.putImageData(img, 0, 0); xr.putImageData(ir, 0, 0);
    return { carte: texture(c, true), relief: texture(cr, false) };
  }
  // Plan de travail : marbre veiné, chêne en planches, ou pierre de lave sombre.
  function texBanc(sorte, graine, taille) {
    var N = taille || TX, kx = N / 512, c = canevas(N, N), x = c.getContext('2d'), img = x.createImageData(N, N), d = img.data;
    var n = bruit(graine), n2 = bruit(graine + 11), i0, j0;
    for (j0 = 0; j0 < N; j0++) for (i0 = 0; i0 < N; i0++) {
      var p = (j0 * N + i0) * 4, R, G, B, i = i0 / kx, j = j0 / kx;
      if (sorte === 'marbre') {
        var w = fbm(n, i / 90, j / 90, 4) * 7.5, v = Math.abs(Math.sin((i + j * 0.55) / 70 + w));
        var vein = Math.pow(1 - v, 18) * 0.55 + Math.pow(1 - Math.abs(Math.sin((i * 0.3 - j) / 38 + w * 1.4)), 40) * 0.25;
        var b = 0.95 + 0.05 * n2(i / 40, j / 40) - vein;
        R = 238 * b; G = 235 * b; B = 230 * b;
      } else if (sorte === 'bois') {
        var pl = Math.floor(j / 128), gy = j % 128, teinte = [[176, 132, 88], [166, 120, 78], [186, 142, 96], [158, 114, 74]][pl % 4];
        var fil = 0.5 + 0.5 * Math.sin((i / 512) * 6.28 * 3 + fbm(n, i / 140 + pl * 3, gy / 22, 3) * 9);
        var bb = 0.82 + 0.16 * fil + 0.06 * (n2(i * 0.5, j * 0.5) - 0.5) - (gy < 2 ? 0.25 : 0);
        R = teinte[0] * bb; G = teinte[1] * bb; B = teinte[2] * bb;
      } else {
        var s = 0.75 + 0.3 * fbm(n, i / 50, j / 50, 3) + 0.12 * (n2(i * 0.9, j * 0.9) - 0.5);
        R = 74 * s; G = 68 * s; B = 64 * s;
      }
      d[p] = R; d[p + 1] = G; d[p + 2] = B; d[p + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    return texture(c, true);
  }
  // La farine posée sur le plan : des nappes et des grains (canal alpha).
  function texFarine(graine) {
    var N = 256, c = canevas(N, N), x = c.getContext('2d'), img = x.createImageData(N, N), d = img.data, n = bruit(graine), r = alea(graine), i, j;
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
      var dx = (i - N / 2) / (N / 2), dy = (j - N / 2) / (N / 2), rr = Math.sqrt(dx * dx + dy * dy);
      var nappe = Math.max(0, fbm(n, i / 30, j / 30, 3) - 0.38 - rr * 0.28) * 2.6;
      var p = (j * N + i) * 4;
      d[p] = 250; d[p + 1] = 247; d[p + 2] = 240; d[p + 3] = Math.min(255, nappe * 255);
    }
    x.putImageData(img, 0, 0);
    x.fillStyle = 'rgba(252,250,244,0.85)';
    for (i = 0; i < 1400; i++) { var a = r() * 6.28, rad = Math.pow(r(), 0.7) * N * 0.48; x.fillRect(N / 2 + Math.cos(a) * rad, N / 2 + Math.sin(a) * rad, 0.6 + r() * 0.9, 0.6 + r() * 0.9); }
    var t = texture(c, true); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return t;
  }
  function texRond(teinteCentre, teinteBord, taille) {
    var c = canevas(taille, taille), x = c.getContext('2d'), g = x.createRadialGradient(taille / 2, taille / 2, 0, taille / 2, taille / 2, taille / 2);
    g.addColorStop(0, teinteCentre); g.addColorStop(1, teinteBord); x.fillStyle = g; x.fillRect(0, 0, taille, taille);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function texJambon() {
    var N = 128, c = canevas(N, N), x = c.getContext('2d'), r = alea(55);
    x.fillStyle = '#ebc3bb'; x.fillRect(0, 0, N, N);
    for (var i = 0; i < 40; i++) { var g = x.createRadialGradient(0, 0, 0, 0, 0, 1); x.save(); x.translate(r() * N, r() * N); x.scale(8 + r() * 18, 6 + r() * 14); g.addColorStop(0, r() < 0.5 ? 'rgba(244,214,206,0.5)' : 'rgba(214,150,142,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 6.3); x.fill(); x.restore(); }
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 2); return t;
  }
  function texSalami() {
    var N = 128, c = canevas(N, N), x = c.getContext('2d'), r = alea(77);
    x.fillStyle = '#8e2016'; x.fillRect(0, 0, N, N);
    for (var i = 0; i < 70; i++) { x.fillStyle = r() < 0.75 ? 'rgba(242,214,200,0.9)' : 'rgba(120,20,12,0.9)'; x.beginPath(); x.arc(r() * N, r() * N, 1.5 + r() * 3.5, 0, 6.3); x.fill(); }
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }

  /* ---------------- matières retouchées (shader standard + nos lignes) ---------------- */
  var GLSL_BRUIT = [
    'float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
    'float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), f.x), f.y); }',
    'float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + 17.1; a *= 0.5; } return s / 0.9375; }'
  ].join('\n');
  function retoucher(mat, o) {
    var decl = '';
    for (var k0 in o.u) {
      var v = o.u[k0].value;
      decl += 'uniform ' + (typeof v === 'number' ? 'float ' + k0 : Array.isArray(v) ? 'vec3 ' + k0 + '[' + v.length + ']' : 'vec3 ' + k0) + ';' + String.fromCharCode(10);
    }
    mat.onBeforeCompile = function (sh) {
      for (var k in o.u) sh.uniforms[k] = o.u[k];
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;\nvarying vec3 vL;\n' + (o.vh || ''))
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position;\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;\n' + (o.vb || ''));
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;\nvarying vec3 vL;\n' + decl + GLSL_BRUIT + '\n' + (o.fh || ''));
      if (o.couleur) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + o.couleur);
      if (o.rugo) sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + o.rugo);
      if (o.lueur) sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + o.lueur);
    };
    mat.customProgramCacheKey = function () { return o.cle; };
    return mat;
  }

  /* ---------------- la scène ---------------- */
  var TX = 512, R, scene, cam, horloge, canvas, P, mobile = false, actif = true, visible = true, pr = 1;
  var U = { t: { value: 0 }, feu: { value: 1 }, feuPos: { value: new T.Vector3(-3.2, 0.4, -11.2) } };
  var C = new T.Vector3(0, 0, -8);         // centre de la voûte
  var RI = 6.2, HI = 4.0, RO = 7.0, HO = 5.0;
  var BOUCHE = { l: 2.5, n: 1.05, f: 1.35 }; // demi-largeur, hauteur des pieds-droits, flèche de l'arc
  var FACE_Z = -0.1;                        // nu de la façade
  var P_BANC = new T.Vector3(0.6, 0, 3.6), P_FOUR = new T.Vector3(0.7, 0, -6.6), P_PLANCHE = new T.Vector3(5.4, 0, 5.6);
  var lumFeu, lumBouche, lumLampe, lumCiel, flammes = [], nappes = [], braises, buches, etincelles, vapeur = [];
  var pizza, pizzaGeo, pizzaMat, groupePizza, pelle, louche, planche, boules = [], ingr = {}, compo = { base: 'tomate', liste: ['mozzarella', 'basilic'] };
  var ETAT = {};
  var DEF = { tx: 0, ty: 1.5, tz: -3, az: 0, el: 0.18, dist: 24, fov: 34, ox: 0, oy: 0, etale: 0, sauce: 0, garni: 0, enfourne: 0, cuisson: 0, sortie: 0, levee: 0.3, feu: 1, lampe: 1, farine: 0.5, tour: 0 };
  for (var k0 in DEF) ETAT[k0] = DEF[k0];
  var vu = {}; // état affiché (lissé)
  for (k0 in DEF) vu[k0] = DEF[k0];

  function brique(mat) { return mat; }

  function construire(palette) {
    P = PAL[palette] || PAL.carrare;
    scene = new T.Scene();
    scene.background = hex(P.fond);
    scene.fog = new T.Fog(hex(P.fond), 38, 90);
    var graine = palette.length * 977 + 13;

    // environnement doux pour les reflets (une pièce sombre, la bouche du four, une lampe)
    var pm = new T.PMREMGenerator(R), envS = new T.Scene();
    var boite = new T.Mesh(new T.BoxGeometry(60, 30, 60), new T.MeshBasicMaterial({ color: hex(P.mur).multiplyScalar(0.35), side: T.BackSide }));
    envS.add(boite);
    var pan = new T.Mesh(new T.PlaneGeometry(10, 4), new T.MeshBasicMaterial({ color: new T.Color(4, 1.6, 0.5) })); pan.position.set(0, 2, -20); envS.add(pan);
    var pan2 = new T.Mesh(new T.PlaneGeometry(14, 14), new T.MeshBasicMaterial({ color: new T.Color(1.6, 1.4, 1.2) })); pan2.position.set(-8, 14, 6); pan2.lookAt(0, 0, 0); envS.add(pan2);
    scene.environment = pm.fromScene(envS, 0.04).texture;
    pm.dispose();

    /* --- le mur du fond et le socle --- */
    var tMur = (function () {
      var N = 256, c = canevas(N, N), x = c.getContext('2d'), n = bruit(23), carreaux = P.voute !== 'chaux' && P.voute !== 'sombre';
      var im = x.createImageData(N, N), d = im.data, base = rgb(P.mur);
      for (var j = 0; j < N; j++) for (var ii = 0; ii < N; ii++) {
        var p = (j * N + ii) * 4, g = 0.88 + 0.18 * fbm(n, ii / 40, j / 40, 4), jo = carreaux && ((j % 64) < 3 || ((ii + (Math.floor(j / 64) % 2) * 64) % 128) < 3);
        d[p] = base[0] * g * (jo ? 0.55 : 1); d[p + 1] = base[1] * g * (jo ? 0.55 : 1); d[p + 2] = base[2] * g * (jo ? 0.55 : 1); d[p + 3] = 255;
      }
      x.putImageData(im, 0, 0); return texture(c, true, [24, 10]);
    })();
    var mur = new T.Mesh(new T.PlaneGeometry(120, 50), new T.MeshStandardMaterial({ map: tMur, roughness: P.voute === 'chaux' || P.voute === 'sombre' ? 0.95 : 0.4, envMapIntensity: 0.3 }));
    mur.position.set(0, 12, -17); mur.receiveShadow = true; scene.add(mur);
    var lumMur = new T.PointLight(0xffc890, 60, 40, 1.4); lumMur.position.set(9, 12, -6); scene.add(lumMur);
    var lumMur2 = new T.PointLight(0xffb070, 40, 36, 1.4); lumMur2.position.set(-12, 9, -6); scene.add(lumMur2);
    var tv = texVoute(P.voute, graine);
    var socleMat = new T.MeshStandardMaterial({ color: hex(P.sol), roughness: 0.9 });
    var socle = new T.Mesh(new T.BoxGeometry(80, 2, 17), socleMat); socle.position.set(0, -1, -8.6); socle.receiveShadow = true; scene.add(socle);

    /* --- la voûte : coquille extérieure et intérieure, la bouche taillée dedans --- */
    var nbBriques = P.voute.indexOf('mosaique') === 0 ? 10 : 8;
    function voute(Rr, Hh, dedans, segA, segP) {
      var pos = [], uv = [], idx = [], prof = [], i, j, cum = 0;
      prof.push([Rr, -1.6]); prof.push([Rr, 0]);
      for (i = 1; i <= segP; i++) { var a = i / segP * Math.PI / 2; prof.push([Rr * Math.cos(a) * (1 - 0.06 * Math.sin(a * 2)), Hh * Math.sin(a)]); }
      var long = [0];
      for (i = 1; i < prof.length; i++) { cum += Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]); long.push(cum); }
      for (i = 0; i < prof.length; i++) for (j = 0; j <= segA; j++) {
        var f = -Math.PI + j / segA * Math.PI * 2, r = prof[i][0];
        pos.push(C.x + r * Math.sin(f), prof[i][1], C.z + r * Math.cos(f));
        uv.push(j / segA * nbBriques * (dedans ? 0.8 : 1), long[i] / (dedans ? 4.5 : 5.2));
      }
      var L = segA + 1;
      for (i = 0; i < prof.length - 1; i++) for (j = 0; j < segA; j++) {
        var fc = -Math.PI + (j + 0.5) / segA * Math.PI * 2, rc = (prof[i][0] + prof[i + 1][0]) / 2, yc = (prof[i][1] + prof[i + 1][1]) / 2;
        if (Math.cos(fc) > 0 && Math.abs(rc * Math.sin(fc)) < BOUCHE.l + 0.35 && yc < BOUCHE.n + BOUCHE.f + 0.45) continue;
        var a0 = i * L + j, b0 = a0 + 1, c0 = a0 + L, d0 = c0 + 1;
        if (dedans) idx.push(a0, b0, c0, b0, d0, c0); else idx.push(a0, c0, b0, b0, c0, d0);
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }
    var segA = mobile ? 72 : 120, segP = mobile ? 14 : 24;
    var matExt = retoucher(new T.MeshStandardMaterial({ map: tv.carte, bumpMap: tv.relief, bumpScale: 1.6, roughness: P.voute.indexOf('mosaique') === 0 ? 0.42 : 0.88, envMapIntensity: 0.5 }), {
      cle: 'ext', u: { uFeu: U.feu },
      couleur: 'float suie = smoothstep(2.6, 0.0, abs(vW.x)) * smoothstep(BOUCHE_Y - 0.4, BOUCHE_Y + 2.6, vW.y) * smoothstep(-3.5, -0.2, vW.z) * smoothstep(5.0, BOUCHE_Y + 1.0, vW.y);\n' +
        'diffuseColor.rgb *= 1.0 - 0.55 * suie * (0.7 + 0.3 * fb(vW.xy * 1.3));'
    });
    matExt.defines = { BOUCHE_Y: (BOUCHE.n + BOUCHE.f).toFixed(2) };
    var ext = new T.Mesh(voute(RO, HO, false, segA, segP), matExt); ext.castShadow = true; ext.receiveShadow = true; scene.add(ext);
    // dedans : la brique noircie, chauffée à blanc là où passent les flammes
    var matInt = retoucher(new T.MeshStandardMaterial({ map: tv.carte, bumpMap: tv.relief, bumpScale: 1.2, roughness: 0.95, color: P.voute === 'chaux' ? 0x8a6a50 : 0xffffff, envMapIntensity: 0.15 }), {
      cle: 'int', u: { uT: U.t, uFeu: U.feu, uF: U.feuPos },
      couleur: 'float noir = 0.55 + 0.35 * fb(vW.xz * 0.7 + vW.y);\ndiffuseColor.rgb *= mix(0.1, 0.28, noir);',
      lueur: 'float dF = length(vW - uF);\nfloat chaud = exp(-dF * 0.32) * (0.75 + 0.25 * fb(vW.xz * 0.6 + vec2(uT * 0.4, -uT * 0.3)));\n' +
        'float voile = smoothstep(1.2, 3.8, vW.y) * (0.55 + 0.45 * fb(vec2(vW.x * 0.5 - uT * 0.5, vW.z * 0.5 + uT * 0.2)));\n' +
        'totalEmissiveRadiance += uFeu * (vec3(1.0, 0.36, 0.08) * chaud * 0.9 + vec3(1.0, 0.45, 0.12) * voile * 0.35);'
    });
    var int_ = new T.Mesh(voute(RI, HI, true, segA, segP), matInt); int_.receiveShadow = true; scene.add(int_);

    // la façade : un mur épais percé de la bouche (arc surbaissé), l'arc en briques clavées
    var forme = new T.Shape();
    var Lf = 4.7, Hf = 3.7, rf = 1.6;
    forme.moveTo(-Lf, -1.6); forme.lineTo(Lf, -1.6); forme.lineTo(Lf, Hf - rf); forme.quadraticCurveTo(Lf, Hf, Lf - rf, Hf); forme.lineTo(-Lf + rf, Hf); forme.quadraticCurveTo(-Lf, Hf, -Lf, Hf - rf); forme.lineTo(-Lf, -1.6);
    var trou = new T.Path(), i;
    trou.moveTo(BOUCHE.l, 0); trou.lineTo(BOUCHE.l, BOUCHE.n);
    for (i = 1; i <= 24; i++) { var a = i / 24 * Math.PI; trou.lineTo(BOUCHE.l * Math.cos(a), BOUCHE.n + BOUCHE.f * Math.sin(a)); }
    trou.lineTo(-BOUCHE.l, 0); trou.lineTo(BOUCHE.l, 0);
    forme.holes.push(trou);
    var prof = 2.5;
    var gFace = new T.ExtrudeGeometry(forme, { depth: prof, bevelEnabled: false, curveSegments: 16 });
    var tFace = tv.carte.clone(); tFace.needsUpdate = true; tFace.repeat.set(1 / 5.2, 1 / 5.2);
    var rFace = tv.relief.clone(); rFace.needsUpdate = true; rFace.repeat.set(1 / 5.2, 1 / 5.2);
    var matFace = retoucher(new T.MeshStandardMaterial({ map: tFace, bumpMap: rFace, bumpScale: 1.6, roughness: 0.88, envMapIntensity: 0.5 }), {
      cle: 'face', u: { uFeu: U.feu, uT: U.t },
      couleur: 'float s2 = smoothstep(3.4, 0.6, length(vec2(vW.x * 0.75, (vW.y - 2.2) * 1.2))) * smoothstep(-2.0, 1.4, vW.y);\ndiffuseColor.rgb *= 1.0 - 0.6 * s2 * (0.6 + 0.4 * fb(vW.xy * 1.6));\n' +
        'float dedansT = smoothstep(FZ - 0.6, FZ - 2.4, vW.z);\ndiffuseColor.rgb *= 1.0 - 0.65 * dedansT;',
      lueur: 'float dd = smoothstep(FZ - 0.4, FZ - 2.5, vW.z) * smoothstep(3.0, 0.2, vW.y);\ntotalEmissiveRadiance += uFeu * vec3(1.0, 0.38, 0.1) * dd * 0.35 * (0.8 + 0.2 * sin(uT * 7.0));'
    });
    matFace.defines = { FZ: FACE_Z.toFixed(2) };
    var face = new T.Mesh(gFace, matFace); face.position.z = FACE_Z - prof; face.castShadow = true; face.receiveShadow = true; scene.add(face);
    // l'arc clavé : des briques posées en rayons autour de la bouche, en légère saillie
    var nbC = 23, gC = new T.BoxGeometry(0.4, 0.82, 0.46), arc = new T.InstancedMesh(gC, new T.MeshStandardMaterial({ roughness: 0.85, color: hex(P.voute === 'chaux' ? '#c9a27c' : P.voute === 'sombre' ? '#4a2a1c' : P.voute === 'mosaique' ? '#8f6a2c' : '#8a3f25') }), nbC + 2);
    var m4 = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(1, 1, 1), ps = new T.Vector3(), rd = alea(91);
    for (i = 0; i <= nbC; i++) {
      var a2 = i / nbC * Math.PI, cx = BOUCHE.l * Math.cos(a2), cy = BOUCHE.n + BOUCHE.f * Math.sin(a2);
      var nx = Math.cos(a2) / BOUCHE.l, ny = Math.sin(a2) / BOUCHE.f, nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
      ps.set(cx + nx * 0.43, cy + ny * 0.43, FACE_Z + 0.1);
      q.setFromAxisAngle(new T.Vector3(0, 0, 1), Math.atan2(ny, nx) - Math.PI / 2);
      sc.set(1, i === Math.round(nbC / 2) ? 1.25 : 1, 1 + rd() * 0.15);
      m4.compose(ps, q, sc); arc.setMatrixAt(i, m4);
      var gv = 0.75 + rd() * 0.35; arc.setColorAt(i, new T.Color(gv, gv * (0.95 + rd() * 0.08), gv * (0.92 + rd() * 0.1)));
    }
    arc.count = nbC + 1; arc.castShadow = true; arc.receiveShadow = true; scene.add(arc);

    /* --- la sole (le sol du four, en terre cuite) et le seuil --- */
    var tSole = (function () {
      var N = 256, c = canevas(N, N), x = c.getContext('2d'), n = bruit(5), r = alea(5);
      for (var j = 0; j < 4; j++) for (var ii = 0; ii < 4; ii++) { var l = 38 + r() * 12; x.fillStyle = 'hsl(' + (18 + r() * 8) + ',' + (38 + r() * 10) + '%,' + l + '%)'; x.fillRect(ii * 64, j * 64, 64, 64); }
      x.fillStyle = 'rgba(40,28,22,0.8)'; for (j = 0; j <= 4; j++) { x.fillRect(0, j * 64 - 1, N, 2); x.fillRect(j * 64 - 1, 0, 2, N); }
      var im = x.getImageData(0, 0, N, N), d = im.data;
      for (var p = 0; p < N * N; p++) { var g = 0.75 + 0.4 * fbm(n, (p % N) / 30, Math.floor(p / N) / 30, 3); d[p * 4] *= g; d[p * 4 + 1] *= g; d[p * 4 + 2] *= g; }
      x.putImageData(im, 0, 0);
      return texture(c, true, [5, 5]);
    })();
    var matSole = retoucher(new T.MeshStandardMaterial({ map: tSole, roughness: 0.92, envMapIntensity: 0.2 }), {
      cle: 'sole', u: { uT: U.t, uFeu: U.feu, uF: U.feuPos },
      couleur: 'float cendre = smoothstep(4.8, 1.0, length((vW.xz - uF.xz) * vec2(1.0, 1.3))) * (0.6 + 0.4 * fb(vW.xz * 2.0));\ndiffuseColor.rgb = mix(diffuseColor.rgb * 0.42, vec3(0.1, 0.09, 0.085), cendre * 0.85);',
      lueur: 'float dF2 = length(vW.xz - uF.xz);\ntotalEmissiveRadiance += uFeu * vec3(1.0, 0.3, 0.06) * exp(-dF2 * 0.9) * (0.7 + 0.3 * fb(vW.xz * 3.0 + uT * 0.3)) * 0.8;'
    });
    var sole = new T.Mesh(new T.CircleGeometry(RI + 0.05, 64), matSole); sole.rotation.x = -Math.PI / 2; sole.position.set(C.x, 0.005, C.z); sole.receiveShadow = true; scene.add(sole);
    var seuil = new T.Mesh(new T.PlaneGeometry(BOUCHE.l * 2 + 0.2, 3.2), matSole); seuil.rotation.x = -Math.PI / 2; seuil.position.set(0, 0.006, FACE_Z - 1.5); seuil.receiveShadow = true; scene.add(seuil);

    /* --- le feu : bûches, braises, flammes, étincelles --- */
    var matBuche = retoucher(new T.MeshStandardMaterial({ color: 0x2a1c14, roughness: 0.95 }), {
      cle: 'buche', u: { uT: U.t, uFeu: U.feu },
      couleur: 'float ec = fb(vec2(atan(vL.x, vL.z) * 2.0, vL.y * 3.0));\ndiffuseColor.rgb = mix(vec3(0.012, 0.01, 0.009), vec3(0.07, 0.045, 0.03), smoothstep(0.35, 0.75, ec));',
      lueur: 'float fis = smoothstep(0.035, 0.0, abs(fb(vec2(atan(vL.x, vL.z) * 3.0, vL.y * 2.2)) - 0.5)) * smoothstep(0.3, 0.6, fb(vL.xy * 4.0));\nfloat bout = smoothstep(1.2, 2.1, abs(vL.y));\n' +
        'totalEmissiveRadiance += uFeu * vec3(1.0, 0.32, 0.06) * (fis * 0.9 + bout * 0.35) * (0.65 + 0.35 * sin(uT * 2.3 + vL.y * 3.0 + vW.x));'
    });
    buches = new T.Group();
    var gB = new T.CylinderGeometry(0.36, 0.42, 4.2, 10, 4);
    [[-0.3, 0.42, 0.3, 0.2, 1.45], [0.4, 0.42, -0.6, -0.3, 1.6], [0.1, 1.05, 0.1, 0.9, 1.5], [-1.2, 0.4, 0.9, 0.7, 1.5], [0.9, 0.9, 0.7, -0.8, 1.35]].forEach(function (b) {
      var m = new T.Mesh(gB, matBuche); m.position.set(U.feuPos.value.x + b[0], b[1], U.feuPos.value.z + b[2]); m.rotation.set(0, b[3], b[4]); m.castShadow = true; buches.add(m);
    });
    scene.add(buches);
    var gBr = new T.DodecahedronGeometry(0.2, 0), nbBr = mobile ? 50 : 90;
    var matBr = new T.ShaderMaterial({
      uniforms: { uT: U.t, uFeu: U.feu },
      vertexShader: 'varying vec3 vW; varying float vI; void main(){ vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; vI = float(gl_InstanceID); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: GLSL_BRUIT + '\nuniform float uT; uniform float uFeu; varying vec3 vW; varying float vI;\nvoid main(){ float g = fb(vW.xz * 2.5 + vec2(uT * 0.25, vI)); float p = 0.6 + 0.4 * sin(uT * (1.2 + fract(vI * 0.37)) + vI);\n' +
        'float c = smoothstep(0.35, 0.85, g * p) * uFeu; vec3 col = mix(vec3(0.03, 0.025, 0.02), vec3(0.85, 0.12, 0.02), c); col = mix(col, vec3(1.6, 0.6, 0.15), smoothstep(0.6, 1.0, c)); gl_FragColor = vec4(col, 1.0); }'
    });
    braises = new T.InstancedMesh(gBr, matBr, nbBr);
    var rb = alea(31);
    for (i = 0; i < nbBr; i++) {
      var aa = rb() * 6.28, rr = Math.sqrt(rb()) * 2.3;
      ps.set(U.feuPos.value.x + Math.cos(aa) * rr * 1.2, 0.05 + rb() * 0.12, U.feuPos.value.z + Math.sin(aa) * rr * 0.8);
      q.setFromEuler(new T.Euler(rb() * 3, rb() * 3, rb() * 3)); var s0 = 0.6 + rb() * 0.9; sc.set(s0, s0 * 0.6, s0);
      m4.compose(ps, q, sc); braises.setMatrixAt(i, m4);
    }
    scene.add(braises);
    // langues de flamme : des plans tournés vers la caméra, au bruit qui monte
    var vsF = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
    var fsF = GLSL_BRUIT + '\nuniform float uT; uniform float uFeu; uniform float uS; varying vec2 vUv;\nvoid main(){\n' +
      ' float y = vUv.y; float n = fb(vec2(vUv.x * 2.6 + uS, y * 2.0 - uT * 1.7)); float n2 = fb(vec2(vUv.x * 5.0 - uS, y * 4.0 - uT * 2.6));\n' +
      ' float x = (vUv.x - 0.5) * 2.0 + (n - 0.5) * 0.9 * y; float w = mix(0.95, 0.12, pow(y, 0.8));\n' +
      ' float f = smoothstep(1.0, 0.15, abs(x) / w) * smoothstep(0.0, 0.1, y);\n' +
      ' f *= smoothstep(0.15, 0.6, n * 0.65 + n2 * 0.35 + (1.0 - y) * 0.55 - y * 0.25);\n' +
      ' vec3 c = mix(vec3(0.85, 0.16, 0.02), vec3(1.0, 0.55, 0.12), smoothstep(0.2, 0.7, f)); c = mix(c, vec3(1.0, 0.86, 0.55), smoothstep(0.7, 1.0, f) * (1.0 - y));\n' +
      ' gl_FragColor = vec4(c * f * uFeu * 1.25, 1.0); }';
    var nbF = mobile ? 3 : 5;
    for (i = 0; i < nbF; i++) {
      var mf = new T.ShaderMaterial({ uniforms: { uT: U.t, uFeu: U.feu, uS: { value: i * 3.7 } }, vertexShader: vsF, fragmentShader: fsF, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
      var pf = new T.Mesh(new T.PlaneGeometry(2.4 + i * 0.25, 3.6 + (i % 2) * 0.5), mf);
      pf.geometry.translate(0, (3.6 + (i % 2) * 0.5) / 2, 0);
      pf.position.set(U.feuPos.value.x + (i - nbF / 2) * 0.55, 0.15, U.feuPos.value.z + ((i * 7) % 3 - 1) * 0.45);
      pf.renderOrder = 5; flammes.push(pf); scene.add(pf);
    }
    // les flammes qui lèchent la voûte : une nappe collée sous la coupole, du feu jusqu'au-dessus de la bouche
    function nappe(graineN, decal) {
      var NA = 48, NT = 10, pos = [], uv = [], idx = [];
      var f0 = Math.atan2(U.feuPos.value.x - C.x, U.feuPos.value.z - C.z) + decal, e0 = 0.35, e1 = 0.55;
      var d0 = new T.Vector3(Math.sin(f0) * Math.cos(e0), Math.sin(e0), Math.cos(f0) * Math.cos(e0)), d1 = new T.Vector3(Math.sin(decal * 0.6) * Math.cos(e1), Math.sin(e1), Math.cos(decal * 0.6) * Math.cos(e1));
      for (var a = 0; a <= NA; a++) {
        var s = a / NA, d = new T.Vector3().copy(d0).lerp(d1, s); d.y += 0.75 * Math.sin(Math.PI * s); d.normalize();
        var dn = new T.Vector3().copy(d0).lerp(d1, Math.min(1, s + 0.02)); dn.y += 0.75 * Math.sin(Math.PI * Math.min(1, s + 0.02)); dn.normalize();
        var tg = dn.sub(d).normalize(), cote = new T.Vector3().crossVectors(d, tg).normalize(), larg = 0.55 + 0.5 * s;
        for (var b = 0; b <= NT; b++) {
          var o = (b / NT - 0.5) * larg, dd = new T.Vector3().copy(d).addScaledVector(cote, o).normalize();
          pos.push(C.x + dd.x * RI * 0.965, dd.y * HI * 0.955, C.z + dd.z * RI * 0.965); uv.push(s, b / NT);
        }
      }
      for (a = 0; a < NA; a++) for (b = 0; b < NT; b++) { var i0 = a * (NT + 1) + b; idx.push(i0, i0 + NT + 1, i0 + 1, i0 + 1, i0 + NT + 1, i0 + NT + 2); }
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
      var m = new T.ShaderMaterial({
        uniforms: { uT: U.t, uFeu: U.feu, uS: { value: graineN } }, vertexShader: vsF, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
        fragmentShader: GLSL_BRUIT + '\nuniform float uT; uniform float uFeu; uniform float uS; varying vec2 vUv;\nvoid main(){\n' +
          ' float s = vUv.x, a = vUv.y; float n = fb(vec2(s * 3.5 - uT * 1.25 + uS, a * 2.5 + uT * 0.2)); float n2 = fb(vec2(s * 7.0 - uT * 2.1, a * 5.0 - uS));\n' +
          ' float portee = 0.5 + 0.28 * uFeu + 0.08 * sin(uT * 0.9 + uS);\n' +
          ' float f = smoothstep(portee, portee - 0.3, s + (n - 0.5) * 0.45) * smoothstep(0.0, 0.1, s) * (1.0 - pow(abs(a * 2.0 - 1.0), 2.0));\n' +
          ' f *= smoothstep(0.3, 0.75, n * 0.7 + n2 * 0.3 + 0.15);\n' +
          ' vec3 c = mix(vec3(0.9, 0.2, 0.03), vec3(1.0, 0.62, 0.2), smoothstep(0.2, 0.8, f)); c = mix(c, vec3(1.0, 0.9, 0.62), smoothstep(0.75, 1.0, f) * (1.0 - s));\n' +
          ' gl_FragColor = vec4(c * f * uFeu * 1.1, 1.0); }'
      });
      var me = new T.Mesh(g, m); me.renderOrder = 6; return me;
    }
    nappes.push(nappe(1.3, 0)); nappes.push(nappe(7.1, 0.35));
    if (!mobile) nappes.push(nappe(4.2, -0.3));
    nappes.forEach(function (n) { scene.add(n); });
    // étincelles
    var nbE = mobile ? 24 : 48, gE = new T.BufferGeometry(), pE = new Float32Array(nbE * 3), vE = [];
    for (i = 0; i < nbE; i++) { vE.push({ t: Math.random() * 3, v: 0.6 + Math.random() * 1.2, x: (Math.random() - 0.5) * 2.4, z: (Math.random() - 0.5) * 1.6 }); }
    gE.setAttribute('position', new T.BufferAttribute(pE, 3));
    etincelles = new T.Points(gE, new T.PointsMaterial({ color: 0xffa040, size: 0.07, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false }));
    etincelles.userData.v = vE; scene.add(etincelles);

    /* --- les lumières --- */
    lumFeu = new T.PointLight(0xff7a2e, 60, 26, 1.6); lumFeu.position.set(U.feuPos.value.x + 0.6, 1.8, U.feuPos.value.z + 0.8); scene.add(lumFeu);
    lumBouche = new T.PointLight(0xff8a40, 16, 18, 1.5); lumBouche.position.set(0.2, 1.2, FACE_Z - 2.6); scene.add(lumBouche);
    lumLampe = new T.SpotLight(hex(P.ciel), 420, 70, 0.55, 0.85, 1.4); lumLampe.position.set(-7, 19, 11); lumLampe.target.position.set(0.5, 0, 2.5);
    lumLampe.castShadow = true; lumLampe.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048); lumLampe.shadow.bias = -0.0004; lumLampe.shadow.normalBias = 0.03; lumLampe.shadow.radius = 4;
    lumLampe.shadow.camera.near = 8; lumLampe.shadow.camera.far = 50;
    scene.add(lumLampe); scene.add(lumLampe.target);
    lumCiel = new T.HemisphereLight(hex(P.ciel), hex(P.sol), 0.55); scene.add(lumCiel);

    /* --- le plan de travail et la farine --- */
    var tBanc = texBanc(P.banc, graine + 7); tBanc.repeat.set(P.banc === 'bois' ? 2.2 : 1.6, 1);
    var banc = new T.Mesh(new T.BoxGeometry(60, 1.4, 11), [null, null, null, null, null, null].map(function (x, i) {
      return new T.MeshStandardMaterial({ map: i === 2 ? tBanc : null, color: i === 2 ? 0xffffff : hex(P.banc === 'marbre' ? '#d8d2c8' : P.banc === 'bois' ? '#8a6040' : '#3a3532'), roughness: P.banc === 'marbre' ? 0.32 : P.banc === 'bois' ? 0.72 : 0.85, envMapIntensity: P.banc === 'marbre' ? 0.8 : 0.4 });
    }));
    banc.position.set(0, -0.7, FACE_Z + 5.5); banc.receiveShadow = true; scene.add(banc);
    var farine = new T.Mesh(new T.PlaneGeometry(13, 9), new T.MeshStandardMaterial({ map: texFarine(19), transparent: true, roughness: 1, depthWrite: false }));
    farine.rotation.x = -Math.PI / 2; farine.position.set(P_BANC.x - 0.6, 0.012, P_BANC.z + 0.3); farine.receiveShadow = true; farine.renderOrder = 1; scene.add(farine);
    scene.userData.farine = farine;

    /* --- la caisse des pâtons --- */
    var tBois = texBanc('bois', 41, 256); tBois.repeat.set(0.6, 0.3);
    var matBois = new T.MeshStandardMaterial({ map: tBois, roughness: 0.75, color: 0xd8b48a });
    var caisse = new T.Group(), Lc = 6.4, Pc = 4.4, Hc = 1.0, ep = 0.16;
    [[0, -0.02, 0, Lc, 0.12, Pc], [0, Hc / 2, Pc / 2, Lc, Hc, ep], [0, Hc / 2, -Pc / 2, Lc, Hc, ep], [Lc / 2, Hc / 2, 0, ep, Hc, Pc], [-Lc / 2, Hc / 2, 0, ep, Hc, Pc]].forEach(function (b) {
      var m = new T.Mesh(new T.BoxGeometry(b[3], b[4], b[5]), matBois); m.position.set(b[0], b[1] + 0.06, b[2]); m.castShadow = true; m.receiveShadow = true; caisse.add(m);
    });
    caisse.position.set(-7.8, 0, 2.4); caisse.rotation.y = 0.12; scene.add(caisse);
    var matPate = new T.MeshStandardMaterial({ color: 0xf1e4cc, roughness: 0.72, envMapIntensity: 0.4 });
    var gBoule = new T.SphereGeometry(0.88, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2);
    for (i = 0; i < 6; i++) {
      var bo = new T.Mesh(gBoule, matPate); bo.position.set(-2.05 + (i % 3) * 2.05, 0.12, (i < 3 ? -1 : 1) * 1.05); bo.castShadow = true; bo.receiveShadow = true;
      caisse.add(bo); boules.push(bo);
    }
    // la farine en tas, deux bols (sauce, mozzarella), un pot de basilic
    var tas = new T.Mesh(new T.SphereGeometry(1.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: 0xf8f5ee, roughness: 1 }));
    tas.scale.set(0.9, 0.3, 0.75); tas.position.set(-3.6, 0, 7.4); tas.receiveShadow = true; tas.castShadow = true; scene.add(tas);
    function bol(x, z, r, teinte, contenu) {
      var pts = []; for (var k = 0; k <= 12; k++) { var a = k / 12 * Math.PI / 2; pts.push(new T.Vector2(r * Math.sin(a) * 0.98 + 0.02, r * 0.75 * (1 - Math.cos(a)))); }
      pts.push(new T.Vector2(r * 0.9, r * 0.75)); for (k = 12; k >= 0; k--) { var b = k / 12 * Math.PI / 2; pts.push(new T.Vector2(Math.max(0.01, r * 0.9 * Math.sin(b)), r * 0.75 * (1 - Math.cos(b)) + 0.08)); }
      var m = new T.Mesh(new T.LatheGeometry(pts, 40), new T.MeshStandardMaterial({ color: hex(teinte), roughness: 0.35, envMapIntensity: 0.8, side: T.DoubleSide }));
      m.position.set(x, 0, z); m.castShadow = true; m.receiveShadow = true; scene.add(m);
      var dessus = new T.Mesh(new T.CircleGeometry(r * 0.82, 32), contenu); dessus.rotation.x = -Math.PI / 2; dessus.position.set(x, r * 0.55, z); scene.add(dessus);
    }
    bol(8.4, 1.5, 1.35, P.voute === 'mosaique' ? '#2a4a9a' : '#efe9de', new T.MeshStandardMaterial({ map: texRond('#a8261a', '#6e140b', 128), roughness: 0.3, envMapIntensity: 0.7 }));
    bol(10.6, 4.4, 1.15, P.voute === 'mosaique' ? '#efe9de' : '#c9b8a0', new T.MeshStandardMaterial({ map: texRond('#fbf9f2', '#e8e3d6', 64), roughness: 0.5 }));

    /* --- la planche de service --- */
    planche = new T.Group();
    var dis = new T.Mesh(new T.CylinderGeometry(2.25, 2.25, 0.18, 48), matBois); dis.position.y = 0.09; dis.castShadow = true; dis.receiveShadow = true; planche.add(dis);
    var manche = new T.Mesh(new T.BoxGeometry(0.9, 0.18, 1.6), matBois); manche.position.set(-1.6, 0.09, 1.6); manche.rotation.y = 0.78; manche.castShadow = true; planche.add(manche);
    planche.position.copy(P_PLANCHE); scene.add(planche);

    /* --- la pelle --- */
    pelle = new T.Group();
    var fp = new T.Shape(), Lp = 1.85, Pp = 3.5, rp = 0.9;
    fp.moveTo(-Lp, -Pp / 2); fp.lineTo(Lp, -Pp / 2); fp.lineTo(Lp, Pp / 2 - rp); fp.quadraticCurveTo(Lp, Pp / 2, Lp - rp, Pp / 2); fp.lineTo(-Lp + rp, Pp / 2); fp.quadraticCurveTo(-Lp, Pp / 2, -Lp, Pp / 2 - rp); fp.lineTo(-Lp, -Pp / 2);
    var gPel = new T.ExtrudeGeometry(fp, { depth: 0.07, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.02, bevelSegments: 1 });
    gPel.rotateX(Math.PI / 2); gPel.translate(0, 0.07, 0);
    var lame = new T.Mesh(gPel, matBois); lame.castShadow = true; lame.receiveShadow = true; pelle.add(lame);
    var gM = new T.CylinderGeometry(0.13, 0.14, 13, 12); gM.rotateX(Math.PI / 2); gM.translate(0, 0.16, Pp / 2 + 6.4);
    var mancheP = new T.Mesh(gM, new T.MeshStandardMaterial({ color: 0xb08458, roughness: 0.6 })); mancheP.castShadow = true; pelle.add(mancheP);
    pelle.rotation.x = -0.03; scene.add(pelle);

    /* --- la louche de sauce --- */
    louche = new T.Group();
    var cuil = new T.Mesh(new T.SphereGeometry(0.34, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new T.MeshStandardMaterial({ color: 0xc8c4bc, metalness: 0.75, roughness: 0.28, side: T.DoubleSide }));
    cuil.position.y = 0.36; louche.add(cuil);
    var tige = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 3.4, 8), cuil.material); tige.position.set(0.3, 2.0, 0.55); tige.rotation.set(0.32, 0, -0.2); louche.add(tige);
    louche.traverse(function (o) { o.castShadow = true; });
    louche.visible = false; scene.add(louche);

    /* --- la pizza --- */
    groupePizza = new T.Group(); scene.add(groupePizza);
    pizzaMat = retoucher(new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, envMapIntensity: 0.22 }), {
      cle: 'pizza', u: PU,
      fh: 'float spirale(vec2 p){ float r = length(p) / (uR * 0.8); float a = atan(p.y, p.x) / 6.2831853 + 0.5; float k = 5.0; float u = (floor(k * r - a + 0.5) + a) / k; return u; }',
      couleur: [
        'vec2 p = vL.xz; float r = length(p); float rn = r / max(uR, 0.001);',
        'float n1 = fb(p * 3.2 + 3.0), n2 = fb(p * 8.0 + 11.0), n3 = fb(p * 15.0);',
        'float bord = smoothstep(0.74, 0.9, rn);',
        'vec3 cru = vec3(0.80, 0.66, 0.46) * (0.95 + 0.08 * n2);',
        'float dore = clamp(uCuit * (0.5 + 0.6 * bord) + (n1 - 0.5) * 0.4 * uCuit, 0.0, 1.0);',
        'vec3 pate = mix(cru, vec3(0.64, 0.33, 0.1), smoothstep(0.2, 0.9, dore));',
        'pate = mix(pate, vec3(0.38, 0.16, 0.045), smoothstep(0.82, 1.05, dore + (n2 - 0.5) * 0.3) * 0.5 * bord);',
        'float crete = smoothstep(0.8, 0.85, rn) * (1.0 - smoothstep(0.9, 0.94, rn));',
        'float amas = smoothstep(0.42, 0.68, fb(p * 3.3 + 9.0));',
        'float lep = smoothstep(0.64, 0.72, fb(p * 10.0 + 5.0) + n3 * 0.1) * (0.35 + 0.65 * amas) + smoothstep(0.74, 0.8, fb(p * 22.0 + 2.0)) * 0.7;',
        'lep *= crete * smoothstep(0.55, 0.95, uCuit);',
        'pate = mix(pate, vec3(0.03, 0.014, 0.007), clamp(lep, 0.0, 1.0) * 0.88);',
        'pate += (1.0 - uCuit) * step(0.965, h21(floor(p * 40.0))) * 0.06;',
        'float bordS = 0.79 + (n1 - 0.5) * 0.08 + (n3 - 0.5) * 0.025;',
        'float couv = (1.0 - smoothstep(bordS - 0.04, bordS + 0.01, rn)) * step(spirale(p), uSauce * 1.02) * step(0.001, uSauce);',
        'float fin = smoothstep(0.58, 0.78, fb(p * 2.4 + 7.0)) * 0.2 + smoothstep(bordS - 0.08, bordS, rn) * 0.3 + smoothstep(0.76, 0.88, n3) * 0.1;',
        'float sp = spirale(p); float stri = 0.9 + 0.1 * sin(sp * 5.0 * 6.2831853 + n2 * 3.0);',
        'vec3 sauce = mix(vec3(0.24, 0.018, 0.008), vec3(0.46, 0.07, 0.02), smoothstep(0.25, 0.8, fb(p * 4.0 + 2.0)));',
        'sauce = mix(sauce, vec3(0.16, 0.012, 0.006), smoothstep(0.7, 0.85, n2) * 0.6) * stri * mix(1.0, 0.72, uCuit);',
        'vec3 creme = mix(vec3(0.84, 0.78, 0.62), vec3(0.66, 0.42, 0.16), smoothstep(0.55, 1.0, uCuit) * n2 * n2);',
        'vec3 huile = pate * vec3(1.02, 0.97, 0.84);',
        'vec3 fond = uBase < 0.5 ? sauce : (uBase < 1.5 ? creme : huile);',
        'float fondTxt = uBase < 1.5 ? 1.0 - fin * (uBase < 0.5 ? 0.75 : 0.5) : 0.45;',
        'vec3 col = mix(pate, fond, couv * fondTxt);',
        'float moz = 0.0, mozB = 0.0; float etal = 1.0 + 0.5 * smoothstep(0.15, 0.7, uCuit);',
        'for (int i = 0; i < 12; i++) { vec3 m = uMz[i]; if (m.z > 0.0) { vec2 dv = p - m.xy; float a = atan(dv.y, dv.x); float rr = m.z * etal * (0.72 + 0.55 * fb(vec2(cos(a), sin(a)) * 1.1 + float(i) * 3.1) + 0.35 * (fb(p * 4.5 + float(i)) - 0.5)); float dn = length(dv) / rr; float c = 1.0 - smoothstep(0.82, 1.0, dn); moz = max(moz, c); mozB = max(mozB, c * smoothstep(0.45, 0.9, dn)); } }',
        'float mozOn = uMoz * smoothstep(0.12, 0.45, uCuit) * (1.0 - smoothstep(0.7, 0.8, rn));',
        'moz *= mozOn; mozB *= mozOn;',
        'vec3 fromage = mix(vec3(0.86, 0.8, 0.64), vec3(0.78, 0.66, 0.42), n2 * 0.6);',
        'fromage = mix(fromage, vec3(0.56, 0.32, 0.09), clamp(mozB * 0.8 + smoothstep(0.62, 0.8, fb(p * 7.0 + 1.0)) * 0.7, 0.0, 1.0) * smoothstep(0.55, 1.0, uCuit));',
        'fromage = mix(fromage, vec3(0.3, 0.14, 0.04), smoothstep(0.8, 0.86, fb(p * 16.0 + 4.0)) * 0.6 * smoothstep(0.7, 1.0, uCuit));',
        'col = mix(col, fromage, moz);',
        'diffuseColor.rgb = col;'
      ].join('\n'),
      rugo: 'roughnessFactor = mix(0.86, uBase < 0.5 ? 0.62 : (uBase < 1.5 ? 0.66 : 0.5), couv * fondTxt);\nroughnessFactor = mix(roughnessFactor, 0.6, moz);'
    });
    pizzaGeo = new T.BufferGeometry();
    var NR = mobile ? 22 : 30, NS = mobile ? 72 : 112, nbV = (NR + 1) * (NS + 1);
    pizzaGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(nbV * 3), 3));
    pizzaGeo.setAttribute('normal', new T.BufferAttribute(new Float32Array(nbV * 3), 3));
    var idp = [];
    for (i = 0; i < NR; i++) for (var j = 0; j < NS; j++) { var a0 = i * (NS + 1) + j; idp.push(a0, a0 + 1, a0 + NS + 1, a0 + 1, a0 + NS + 2, a0 + NS + 1); }
    pizzaGeo.setIndex(idp); pizzaGeo.userData = { NR: NR, NS: NS };
    pizza = new T.Mesh(pizzaGeo, pizzaMat); pizza.castShadow = true; pizza.receiveShadow = true;
    groupePizza.add(pizza);
    formerPizza(0, 0);
    ingredients();

    /* --- la vapeur au-dessus de la pizza servie --- */
    var tV = (function () { var c = canevas(64, 64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
    for (i = 0; i < 7; i++) { var sp = new T.Sprite(new T.SpriteMaterial({ map: tV, transparent: true, opacity: 0, depthWrite: false })); sp.userData.t = i / 7; vapeur.push(sp); scene.add(sp); }
  }

  /* ---------------- la pizza : du pâton au disque à bord gonflé ---------------- */
  var PU = { uR: { value: 0.88 }, uSauce: { value: 0 }, uCuit: { value: 0 }, uBase: { value: 0 }, uMoz: { value: 0 }, uMz: { value: [] } };
  for (var z0 = 0; z0 < 12; z0++) PU.uMz.value.push(new T.Vector3(0, 0, 0));
  var RB = 0.88, RF = 1.72, dejaForme = [-1, -1];
  function formerPizza(s, gonfle) {
    if (Math.abs(s - dejaForme[0]) < 0.002 && Math.abs(gonfle - dejaForme[1]) < 0.002) return;
    dejaForme = [s, gonfle];
    var NR = pizzaGeo.userData.NR, NS = pizzaGeo.userData.NS, pos = pizzaGeo.attributes.position.array;
    var e = s * s * (3 - 2 * s), Rm = mix(RB, RF, e), rim = 0.15 + 0.17 * gonfle, k = 0;
    for (var i = 0; i <= NR; i++) {
      var u = i / NR;
      for (var j = 0; j <= NS; j++) {
        var f = j / NS * Math.PI * 2;
        var irr = 1 + e * (0.022 * Math.sin(3 * f + 1.3) + 0.014 * Math.sin(7 * f + 0.4) + 0.008 * Math.sin(13 * f));
        var r = u * Rm * irr;
        var hb = RB * 0.62 * Math.sqrt(Math.max(0, 1 - u * u)) * (1 + 0.05 * Math.sin(2 * f));
        var bosse = u < 0.74 ? 0 : Math.pow(Math.sin(Math.PI * Math.min(1, (u - 0.74) / 0.26)), 0.75);
        var hf = (0.05 + 0.015 * gonfle) * (1 - Math.pow(u, 8)) + rim * bosse * (1 + 0.12 * Math.sin(5 * f + 2));
        if (u > 0.985) hf *= (1 - u) / 0.015;
        var h = mix(hb, hf, e);
        pos[k++] = r * Math.cos(f); pos[k++] = h; pos[k++] = r * Math.sin(f);
      }
    }
    pizzaGeo.attributes.position.needsUpdate = true;
    pizzaGeo.computeVertexNormals();
    pizzaGeo.computeBoundingSphere();
    PU.uR.value = Rm;
  }

  /* ---------------- les ingrédients (posés à la main sur la pizza) ---------------- */
  // une vraie feuille de basilic : ovale pointue, pliée le long de la nervure, un peu bombée
  function texFeuille(teinte) {
    var N = 128, c = canevas(N, N), x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, N, 0); g.addColorStop(0, teinte[0]); g.addColorStop(0.5, teinte[1]); g.addColorStop(1, teinte[0]);
    x.fillStyle = g; x.fillRect(0, 0, N, N);
    x.strokeStyle = 'rgba(190,220,150,0.55)'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(N / 2, N); x.lineTo(N / 2, 4); x.stroke();
    x.lineWidth = 1.1; x.strokeStyle = 'rgba(180,215,140,0.35)';
    for (var k = 1; k < 7; k++) { var y = N - k * N / 7.5; x.beginPath(); x.moveTo(N / 2, y); x.quadraticCurveTo(N * 0.75, y - 10, N * 0.97, y - 22); x.moveTo(N / 2, y); x.quadraticCurveTo(N * 0.25, y - 10, N * 0.03, y - 22); x.stroke(); }
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function feuilleVraie(lg, la, dents) {
    var NL = 12, NC = 6, pos = [], uv = [], idx = [];
    for (var a = 0; a <= NL; a++) {
      var t = a / NL, w = la * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.85)), 0.85) * (1 - 0.18 * t);
      for (var b = 0; b <= NC; b++) {
        var s = b / NC * 2 - 1, ww = w * (dents ? (b % 2 ? 0.92 : 1) * (a % 2 ? 0.7 : 1) : 1);
        pos.push(s * ww, 0.42 * s * s * ww + 0.06 * Math.sin(Math.PI * t) - 0.05 * (t - 0.5) * (t - 0.5) * 4 * lg * 0.25, (t - 0.5) * lg);
        uv.push(s * 0.5 + 0.5, t);
      }
    }
    for (a = 0; a < NL; a++) for (b = 0; b < NC; b++) { var i0 = a * (NC + 1) + b; idx.push(i0, i0 + 1, i0 + NC + 1, i0 + 1, i0 + NC + 2, i0 + NC + 1); }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function tache(rayon, graine, ep) {
    var r = alea(graine), s = new T.Shape(), n = 16;
    for (var i = 0; i <= n; i++) { var a = i / n * Math.PI * 2, rr = rayon * (0.7 + 0.45 * r()); if (i === 0) s.moveTo(rr, 0); else if (i === n) s.lineTo(rayon * 0.9, 0); else s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    var g = new T.ExtrudeGeometry(s, { depth: ep, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 4 }); g.rotateX(-Math.PI / 2);
    var p = g.attributes.position; for (var k = 0; k < p.count; k++) { var x = p.getX(k), z = p.getZ(k); p.setY(k, p.getY(k) + 0.05 * Math.sin(x * 4 + 1) * Math.cos(z * 3)); } g.computeVertexNormals(); return g;
  }
  function rondelle(rext, rint, graine, ep) {
    var r = alea(graine), s = new T.Shape(), n = 18, i;
    for (i = 0; i < n; i++) { var a = i / n * Math.PI * 2, rr = rext * (0.88 + 0.2 * r()); if (i === 0) s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    var h = new T.Path(), dx = (r() - 0.5) * rint * 0.6;
    for (i = 0; i < 12; i++) { var b = -i / 12 * Math.PI * 2, rh = rint * (0.85 + 0.25 * r()); if (i === 0) h.moveTo(dx + Math.cos(b) * rh, Math.sin(b) * rh); else h.lineTo(dx + Math.cos(b) * rh, Math.sin(b) * rh); }
    s.holes.push(h);
    var g = new T.ExtrudeGeometry(s, { depth: ep, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 1, curveSegments: 2 }); g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return g;
  }
  function morceauMozz() {
    // un morceau déchiré : une boule aplatie, bosselée, aux bords arrachés
    var g = new T.SphereGeometry(0.3, 22, 12), p = g.attributes.position, nz = bruit(3), nz2 = bruit(8);
    for (var i = 0; i < p.count; i++) {
      var x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x);
      var f = 0.68 + 0.45 * nz(Math.cos(a) * 1.3 + 3, Math.sin(a) * 1.3 + y * 1.5) + 0.07 * nz2(x * 7, z * 7 + y * 4);
      p.setXYZ(i, x * f, Math.max(-0.04, y * (0.42 + 0.25 * nz2(x * 4, z * 4)) * f) + 0.05, z * f * 0.85);
    }
    g.computeVertexNormals(); return g;
  }
  function arcOignon() {
    var pts = [], i, n = 18, a0 = 0.3, a1 = 2 * Math.PI * 0.78;
    for (i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n, rr = 0.22 * (1 + 0.07 * Math.sin(a * 3)); pts.push(new T.Vector3(Math.cos(a) * rr, 0.02 * Math.sin(a * 2), Math.sin(a) * rr)); }
    var g = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 0.028, 6, false); g.scale(1, 0.55, 1); return g;
  }
  function ingredients() {
    var defs = {
      mozzarella: { n: 8, g: morceauMozz(), m: { color: 0xffffff, roughness: 0.8, envMapIntensity: 0.12 }, h: 0.04, ec: [0.55, 0.85], couleurs: [0xeee8da, 0xf3eee3, 0xe8e1d0, 0xf0ebe0] },
      basilic: { n: 5, g: feuilleVraie(0.52, 0.24, false), m: { map: texFeuille(['#2f6e26', '#58a03f']), roughness: 0.62, side: T.DoubleSide, envMapIntensity: 0.15 }, h: 0.13, ec: [0.75, 1.2] },
      champignons: { n: 7, g: (function () { var s = new T.Shape(); s.moveTo(-0.07, -0.22); s.lineTo(0.08, -0.21); s.lineTo(0.07, 0.03); s.bezierCurveTo(0.36, 0.0, 0.33, 0.31, 0.02, 0.3); s.bezierCurveTo(-0.3, 0.32, -0.36, 0.04, -0.08, 0.02); s.lineTo(-0.07, -0.22); var g = new T.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.008, bevelSegments: 1, curveSegments: 8 }); var p = g.attributes.position, c = []; for (var i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i), z = p.getZ(i), dc = Math.hypot(x / 0.3, (y - 0.13) / 0.18), b = y > 0.03 ? Math.min(1, Math.max(0, (dc - 0.72) / 0.22)) : 0, cote = (z > 0.005 && z < 0.03) ? 0.25 : 0; var k = Math.max(b, cote); c.push(0.89 - 0.42 * k, 0.84 - 0.46 * k, 0.75 - 0.48 * k); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.rotateX(-Math.PI / 2); g.scale(1.15, 1, 1.15); return g; })(), m: { color: 0xffffff, vertexColors: true, roughness: 0.82, envMapIntensity: 0.1 }, h: 0.09, ec: [0.8, 1.15], couleurs: [0xd2c5ad, 0xc8b99f, 0xd8ccb6] },
      jambon: { n: 5, g: tache(0.34, 17, 0.025), m: { map: texJambon(), roughness: 0.72, envMapIntensity: 0.1 }, h: 0.1, ec: [0.8, 1.25], couleurs: [0xd98e88, 0xcf8580, 0xe0a09a] },
      salami: { n: 7, g: new T.CylinderGeometry(0.29, 0.29, 0.04, 26), m: { map: texSalami(), roughness: 0.62, envMapIntensity: 0.15 }, h: 0.1, ec: [0.85, 1.15] },
      olives: { n: 8, g: rondelle(0.125, 0.048, 23, 0.03), m: { color: 0xffffff, roughness: 0.6, envMapIntensity: 0.15 }, h: 0.12, ec: [0.7, 1.3], couleurs: [0x2a2124, 0x221b1d, 0x342829, 0x1d1719] },
      poivrons: { n: 6, g: (function () { var sh = new T.Shape(), a0 = -0.6, a1 = 0.6, ri = 0.26, re = 0.31, n = 10, k; for (k = 0; k <= n; k++) { var a = a0 + (a1 - a0) * k / n; if (k === 0) sh.moveTo(Math.cos(a) * re, Math.sin(a) * re); else sh.lineTo(Math.cos(a) * re * (1 + 0.04 * Math.sin(k * 2)), Math.sin(a) * re); } for (k = n; k >= 0; k--) { var b = a0 + (a1 - a0) * k / n; sh.lineTo(Math.cos(b) * ri, Math.sin(b) * ri); } var g = new T.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1, curveSegments: 2 }); g.translate(-0.28, 0, 0); g.rotateX(-Math.PI / 2); return g; })(), m: { color: 0xffffff, roughness: 0.6, envMapIntensity: 0.12 }, h: 0.11, ec: [0.8, 1.2], couleurs: [0xa82419, 0xc93a1c, 0xd39a20] },
      oignons: { n: 6, g: arcOignon(), m: { color: 0xffffff, roughness: 0.65, envMapIntensity: 0.12 }, h: 0.12, ec: [0.7, 1.25], couleurs: [0xd8b3cf, 0xc99abb, 0xe2c6da] },
    };
    var graine = 101, tous = [];
    API.ING.forEach(function (cle, ci) {
      var d = defs[cle], mat = new T.MeshStandardMaterial(d.m), m = new T.InstancedMesh(d.g, mat, d.n), r = alea(graine + ci * 37), places = [];
      m.castShadow = true; m.receiveShadow = true;
      // posés à la main : au hasard, jamais en grille, sans se chevaucher entre pièces du même ingrédient
      var essais = 0, Rmax = RF * 0.64, ecart = Rmax * (cle === 'mozzarella' ? 0.5 : 0.36);
      while (places.length < d.n && essais < 600) {
        essais++;
        var rr = Rmax * Math.sqrt(r()), a = r() * Math.PI * 2, x = Math.cos(a) * rr, z = Math.sin(a) * rr, ok = true;
        for (var k = 0; k < places.length && ok; k++) if (Math.hypot(places[k].x - x, places[k].z - z) < ecart * (essais > 300 ? 0.6 : 1)) ok = false;
        if (!ok) continue;
        var e = d.ec[0] + r() * (d.ec[1] - d.ec[0]);
        places.push({ x: x, z: z, rot: r() * 6.28, pen: (r() - 0.5) * 0.35, ret: r() * 0.5, sc: e, sx: 0.8 + r() * 0.45, sz: 0.8 + r() * 0.45, sy: 0.75 + r() * 0.5 });
      }
      d.n = places.length; m.count = d.n;
      if (d.couleurs) for (var i = 0; i < d.n; i++) m.setColorAt(i, new T.Color(d.couleurs[Math.floor(r() * d.couleurs.length)]));
      m.frustumCulled = false;
      groupePizza.add(m);
      ingr[cle] = { m: m, d: d, places: places, on: compo.liste.indexOf(cle) >= 0, t0: -100, dernier: -1, base: mat.color.clone() };
    });
    majMozz();
  }
  function majMozz() {
    var I = ingr.mozzarella; if (!I) return;
    for (var i = 0; i < 12; i++) {
      var pl = I.places[i];
      if (pl) PU.uMz.value[i].set(pl.x, pl.z, 0.3 * pl.sc * (pl.sx + pl.sz) / 2); else PU.uMz.value[i].set(0, 0, 0);
    }
  }
  var m4i = new T.Matrix4(), qi = new T.Quaternion(), ei = new T.Euler(), vi = new T.Vector3(), si = new T.Vector3();
  function poserIngredients(garni, cuit, maintenant) {
    API.ING.forEach(function (cle) {
      var I = ingr[cle], d = I.d;
      var anim = Math.min(1, (maintenant - I.t0) / 1.1), p = I.on ? Math.min(garni, anim) : 0;
      if (!I.on && I.t0 > 0) p = Math.max(0, 1 - (maintenant - I.t0) / 0.35) * Math.min(1, garni);
      var cle2 = (p * 1000 | 0) + '|' + (cuit * 200 | 0);
      if (cle2 === I.dernier) return;
      I.dernier = cle2;
      I.m.visible = p > 0.001;
      var fondu = cle === 'mozzarella' ? 1 - 0.75 * sm(0.15, 0.6, cuit) : 1;
      var brun = cle === 'basilic' ? 0.5 : cle === 'mozzarella' ? 0.1 : 0.28;
      I.m.material.color.copy(I.base).multiplyScalar(1 - brun * sm(0.3, 1, cuit));
      for (var i = 0; i < d.n; i++) {
        var pl = I.places[i], t = Math.max(0, Math.min(1, (p - pl.ret * 0.6) / 0.55)), chute = 1 - t;
        var y = d.h * (cle === 'mozzarella' ? fondu : 1) + 4.2 * chute * chute + 0.04;
        var rebond = t > 0.85 ? Math.sin((t - 0.85) / 0.15 * Math.PI) * 0.05 : 0;
        vi.set(pl.x, y + rebond, pl.z);
        ei.set(pl.pen + chute * 2.4, pl.rot + chute * 3.0, pl.pen * 0.5);
        qi.setFromEuler(ei);
        var fletri = (cle === 'basilic' || cle === 'roquette') ? 1 - 0.12 * sm(0.3, 1, cuit) : 1;
        var s = pl.sc * fletri * (t > 0 ? 1 : 0.0001) * (cle === 'mozzarella' ? Math.max(0.0001, 1 - sm(0.3, 0.6, cuit)) : 1);
        var etale = cle === 'mozzarella' ? 1 + 0.35 * (1 - fondu) : 1;
        si.set(s * pl.sx * etale, s * pl.sy * (cle === 'mozzarella' ? fondu : (cle === 'basilic' ? 1 - 0.4 * sm(0.3, 1, cuit) : 1)), s * pl.sz * etale);
        m4i.compose(vi, qi, si); I.m.setMatrixAt(i, m4i);
      }
      I.m.instanceMatrix.needsUpdate = true;
    });
    PU.uMoz.value = ingr.mozzarella && ingr.mozzarella.on ? Math.min(garni, Math.min(1, (maintenant - ingr.mozzarella.t0) / 1.1)) : 0;
  }
  API.composer = function (base, liste) {
    var now = horloge ? horloge.getElapsedTime() : 0;
    compo.base = base; compo.liste = liste.slice();
    PU.uBase.value = base === 'creme' ? 1 : base === 'huile' ? 2 : 0;
    API.ING.forEach(function (cle) {
      var I = ingr[cle]; if (!I) return;
      var on = liste.indexOf(cle) >= 0;
      if (on !== I.on) { I.on = on; I.t0 = now; I.dernier = -1; }
    });
  };

  /* ---------------- l'animation ---------------- */
  var vp = new T.Vector3(), cible = new T.Vector3(), larg = 1, haut = 1, dernierT = 0, lent = 0, nbIm = 0;
  function poserPizza(e, now) {
    // le chemin : banc -> pelle -> four -> pelle -> planche
    var enf = e.enfourne, sor = e.sortie, pos = new T.Vector3(), pelleP = new T.Vector3(), pelleVis = false, y0 = 0;
    var e1 = sm(0, 0.28, enf), e2 = sm(0.28, 0.74, enf), e3 = sm(0.74, 1, enf);
    var s1 = sm(0, 0.3, sor), s2 = sm(0.3, 0.78, sor), s3 = sm(0.78, 1, sor);
    var loin = new T.Vector3(0, 0, 16);
    if (sor > 0.001) {
      pos.copy(P_FOUR).lerp(new T.Vector3(P_PLANCHE.x, 0.18, P_PLANCHE.z), s2); pos.y += Math.sin(Math.PI * s2) * 0.9 + (s2 > 0 ? 0.09 * (1 - s2) + 0 : 0);
      if (s2 > 0 && s2 < 1) pos.y += 0.09;
      if (sor >= 0.78) pos.y = 0.18;
      pelleP.copy(P_FOUR).add(loin).lerp(P_FOUR, s1);
      if (s2 > 0) pelleP.copy(pos).setY(pos.y - 0.09);
      if (s3 > 0) pelleP.copy(new T.Vector3(P_PLANCHE.x, 0.09, P_PLANCHE.z)).lerp(new T.Vector3(P_PLANCHE.x, 0.09, P_PLANCHE.z).add(loin), s3);
      pelleVis = s3 < 0.99;
    } else if (enf > 0.001) {
      pos.copy(P_BANC);
      if (e1 >= 1) { pos.lerp(P_FOUR, e2); pos.y = 0.09 + Math.sin(Math.PI * e2) * 0.8; }
      if (e3 > 0) pos.y = 0.09 * (1 - sm(0, 0.3, e3));
      if (e1 < 1) pos.y = 0.09 * sm(0.75, 1, e1);
      pelleP.copy(P_BANC).add(loin).lerp(P_BANC, e1);
      if (e1 >= 1) pelleP.copy(pos).setY(pos.y - 0.09);
      if (e3 > 0) pelleP.copy(P_FOUR).lerp(new T.Vector3().copy(P_FOUR).add(loin), e3);
      pelleVis = e3 < 0.99;
    } else { pos.copy(P_BANC); }
    groupePizza.position.copy(pos);
    groupePizza.rotation.y = e.tour + e.cuisson * 2.6 + sor * 0.8;
    pelle.visible = pelleVis; pelle.position.copy(pelleP);
    if (sor > 0.001 && s2 > 0 && s2 < 1) pelle.position.y = pos.y - 0.09;
    pelle.rotation.y = sor > 0.001 ? Math.atan2(P_PLANCHE.x - P_FOUR.x, P_PLANCHE.z - P_FOUR.z) * s2 : 0;
    return pos;
  }
  function boucle() {
    if (!actif) return;
    requestAnimationFrame(boucle);
    if (!visible) return;
    var now = horloge.getElapsedTime(), dt = Math.min(0.05, now - dernierT); dernierT = now;
    // lissage de l'état (la caméra glisse, jamais de saut)
    var k = 1 - Math.exp(-dt * 5.5);
    for (var c in ETAT) vu[c] += (ETAT[c] - vu[c]) * k;
    var e = vu;
    U.t.value = now;
    var feu = Math.max(0, e.feu), flick = 0.86 + 0.08 * Math.sin(now * 7.3) + 0.06 * Math.sin(now * 12.7 + 1.1) + 0.04 * Math.sin(now * 23.1);
    U.feu.value = feu;
    lumFeu.intensity = 34 * feu * flick; lumBouche.intensity = 22 * feu * flick * (0.6 + 0.4 * sm(0.3, 1, feu));
    lumLampe.intensity = 300 * P.lampe * e.lampe; lumCiel.intensity = 0.5 * (0.4 + 0.6 * e.lampe) * P.lampe;
    var flamme = sm(0.45, 1, feu);
    flammes.forEach(function (f, i) { f.visible = flamme > 0.01; f.material.uniforms.uFeu.value = flamme; f.scale.y = 0.7 + 0.3 * flamme + 0.08 * Math.sin(now * 3 + i); f.rotation.y = Math.atan2(cam.position.x - f.position.x, cam.position.z - f.position.z); });
    nappes.forEach(function (n) { n.visible = flamme > 0.01; n.material.uniforms.uFeu.value = flamme; });
    // étincelles
    var pa = etincelles.geometry.attributes.position.array, ve = etincelles.userData.v;
    for (var i = 0; i < ve.length; i++) { var s = ve[i]; s.t += dt * s.v; if (s.t > 3) { s.t = 0; s.x = (Math.random() - 0.5) * 2.4; s.z = (Math.random() - 0.5) * 1.6; } pa[i * 3] = U.feuPos.value.x + s.x + Math.sin(s.t * 3 + i) * 0.2 + s.t * 0.4; pa[i * 3 + 1] = 0.4 + s.t * 1.2; pa[i * 3 + 2] = U.feuPos.value.z + s.z + s.t * 0.5; }
    etincelles.geometry.attributes.position.needsUpdate = true; etincelles.visible = flamme > 0.05;
    etincelles.material.opacity = 0.85 * flamme;
    // la pizza
    var gonfle = sm(0.05, 0.45, e.cuisson);
    formerPizza(e.etale, gonfle);
    PU.uSauce.value = e.sauce; PU.uCuit.value = e.cuisson;
    poserIngredients(e.garni, e.cuisson, now);
    var pz = poserPizza(e, now);
    // la louche suit la spirale pendant que la sauce tourne
    var lv = e.sauce > 0.01 && e.sauce < 0.985 && e.enfourne < 0.01;
    louche.visible = lv;
    if (lv) { var u = Math.min(1, e.sauce), ang = u * 5 * Math.PI * 2 + groupePizza.rotation.y, rr = u * PU.uR.value * 0.78; louche.position.set(pz.x + Math.cos(ang) * rr, 0.02, pz.z - Math.sin(ang) * rr); louche.rotation.y = -ang; }
    // les pâtons dans la caisse lèvent
    var lev = 0.72 + 0.42 * e.levee;
    boules.forEach(function (b, i) { var w = lev * (1 + 0.03 * Math.sin(i * 2.1)); b.scale.set(w, (0.55 + 0.35 * e.levee) * (1 + 0.04 * Math.cos(i)), w); });
    scene.userData.farine.material.opacity = 0.35 + 0.65 * e.farine;
    // vapeur sur la pizza servie
    var fum = sm(0.85, 1, e.sortie) * sm(0.6, 1, e.cuisson);
    vapeur.forEach(function (v, i) { var t = (v.userData.t + now * 0.12) % 1; v.position.set(pz.x + Math.sin(i * 2.3 + now * 0.4) * 0.6, pz.y + 0.4 + t * 3.2, pz.z + Math.cos(i * 1.7) * 0.5); var sc = 0.8 + t * 1.8; v.scale.set(sc, sc, sc); v.material.opacity = fum * 0.22 * Math.sin(Math.PI * t); v.visible = fum > 0.01; });
    // la caméra
    cible.set(e.tx, e.ty, e.tz);
    var ce = Math.cos(e.el);
    cam.position.set(cible.x + e.dist * Math.sin(e.az) * ce, cible.y + e.dist * Math.sin(e.el), cible.z + e.dist * Math.cos(e.az) * ce);
    cam.lookAt(cible);
    if (Math.abs(cam.fov - e.fov) > 0.01) { cam.fov = e.fov; cam.updateProjectionMatrix(); }
    if (Math.abs(e.ox) > 0.001 || Math.abs(e.oy) > 0.001) cam.setViewOffset(larg, haut, -e.ox * larg, -e.oy * haut, larg, haut); else if (cam.view && cam.view.enabled) cam.clearViewOffset();
    R.render(scene, cam);
    // si les images tardent, on baisse la définition (jamais sous 0,75)
    nbIm++; lent += dt > 0.026 ? 1 : 0;
    if (nbIm >= 90) { if (lent > 45 && pr > 0.8) { pr = Math.max(0.75, pr * 0.8); R.setPixelRatio(pr); API.redim(); } nbIm = 0; lent = 0; }
  }

  API.init = function (cv, o) {
    o = o || {};
    canvas = cv; mobile = !!o.mobile; TX = mobile ? 256 : 512;
    try {
      R = new T.WebGLRenderer({ canvas: cv, antialias: !mobile, alpha: false, powerPreference: 'high-performance' });
    } catch (x) { return false; }
    if (!R || !R.getContext()) return false;
    pr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
    R.setPixelRatio(pr);
    R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    cam = new T.PerspectiveCamera(34, 1, 0.3, 160);
    try { construire(o.palette || 'carrare'); } catch (x) { if (window.console) console.error(x); return false; }
    horloge = new T.Clock();
    API.redim();
    try { R.compile(scene, cam); } catch (x) {}
    window.addEventListener('resize', API.redim);
    document.addEventListener('visibilitychange', function () { if (document.hidden) { visible = false; } else { visible = API._vu !== false; dernierT = horloge.getElapsedTime(); } });
    API.ok = true;
    boucle();
    return true;
  };
  API.redim = function () {
    if (!R) return;
    var w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    larg = w; haut = h;
    R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  };
  API.set = function (e, immediat) { for (var k in e) if (k in ETAT) { ETAT[k] = e[k]; if (immediat) vu[k] = e[k]; } };
  API.pause = function (p) { API._vu = !p; visible = !p && !document.hidden; if (visible && horloge) dernierT = horloge.getElapsedTime(); };
  API.DEF = DEF;
  API.image = function () { return R ? R.domElement.toDataURL('image/jpeg', 0.8) : ''; };
})();
