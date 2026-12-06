/* La table dressée : la scène 3D temps réel (script classique, three.js r161 en copie locale dans window.THREE).
   Une table ronde nappée de lin, ses couverts (faïence, verres à pied, argenterie, serviette), une bougie, une carafe,
   dans une salle dont la fenêtre fait entrer le soleil de midi. Le soir tombe : la fenêtre bleuit, la bougie s'allume.
   Tout est construit en code : aucun modèle, aucune image. La page (table3d.js) écrit dans window.TABLE ce qu'elle veut :
   la prise de vue (cible), l'heure (0 midi, 1 soir), le nombre de couverts (1 à 8), le vin versé (0 à 1), le décalage de
   cadrage (decal) ; ici, tout rejoint ces valeurs en douceur. Le rendu s'arrête quand la scène n'est pas à l'écran
   (S.visible faux) ou que l'onglet est caché. */
(function () {
  'use strict';
  var S = window.TABLE;
  var THREE = window.THREE;
  if (!S) return;
  function webgl() { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (x) { return false; } }
  if (!THREE || !webgl() || /[?&]sans3d/.test(location.search)) { if (S.repli) S.repli('webgl'); return; }
  function go() { try { demarrer(); } catch (x) { if (window.console) console.warn('scène 3D', x); if (S.repli) S.repli('erreur'); } }
  // Pendant le Bonjour, les gros morceaux de travail (construction, compilation des shaders, première image) ne
  // tombent jamais autour de la chute du lin : passé 1,5 s, ils attendent que le lin soit tombé et l'accueil affiché.
  // Ainsi le Bonjour part toujours à l'heure ; si la scène n'est pas prête, la table arrive après l'accueil.
  function quand(f) {
    var n = performance.now();
    if (S.depart !== 'bonjour') return f();
    if (!S.bonjourFini) { if (n < 1500) return f(); (S.apresBonjour = S.apresBonjour || []).push(f); return; }
    var reste = S.bonjourFini + 1700 - n;
    if (reste > 0) setTimeout(f, reste); else f();
  }
  S.quand = quand;
  quand(go);

  function demarrer() {
    var html = document.documentElement;
    var TEL = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 560;
    var CALME = html.classList.contains('calme');
    var V3 = THREE.Vector3;
    var PI = Math.PI;
    function borne(x, a, b) { return x < a ? a : x > b ? b : x; }
    function lisse(a, b, x) { var t = borne((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
    function mel(a, b, t) { return a + (b - a) * t; }
    function alea(g) { var s = (g >>> 0) % 2147483647 || 1; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
    var A = S.ambiance || {};
    function C(h) { return new THREE.Color(h); }

    /* ---------------------------------------------------------------- rendu */
    var hote = document.getElementById('scene');
    var renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: false });
    var DPR = Math.min(window.devicePixelRatio || 1, TEL ? 1.5 : 2);
    renderer.setPixelRatio(DPR);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    hote.appendChild(renderer.domElement);
    var scene = new THREE.Scene();
    var fondJour = C(A.fond || '#e9e2d6'), fondSoir = C(A.fondSoir || '#1a1a22');
    scene.background = fondJour.clone();
    scene.fog = new THREE.Fog(fondJour.clone(), 5.5, 13);
    var camera = new THREE.PerspectiveCamera(34, 1, 0.03, 40);

    var H = 0.75, R = 0.72, CHUTE = 0.69;            // hauteur de la table, rayon, tombée de la nappe
    var SEG = TEL ? 0.6 : 1;                          // allègement au téléphone
    var U = { uTemps: { value: 0 }, uSoir: { value: 0 } };

    /* -------- le bruit et les petits outils GLSL, partagés par les matières -------- */
    var GLSL = [
      'float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
      'float bruit(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);',
      '  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y); }',
      'float fbm(vec2 p){ return bruit(p) * 0.6 + bruit(p * 2.07 + 7.3) * 0.28 + bruit(p * 4.3 + 3.1) * 0.12; }',
      // estompe un motif plus fin que le pixel (pas de moiré)
      'float net(vec2 q){ return 1.0 - smoothstep(0.25, 0.8, length(fwidth(q))); }',
      'vec3 relief(vec3 n, float h, float force){',
      '  vec3 pos = -vViewPosition; vec3 dpx = dFdx(pos), dpy = dFdy(pos);',
      '  float dhx = dFdx(h), dhy = dFdy(h);',
      '  vec3 r1 = cross(dpy, n), r2 = cross(n, dpx); float det = dot(dpx, r1);',
      '  vec3 grad = sign(det) * (dhx * r1 + dhy * r2);',
      '  return normalize(abs(det) * n - force * grad); }'
    ].join('\n');

    // o : cle, uniforms, ftete (déclarations), couleur (après map_fragment), rugo, normale, emis, vtete, vdebut
    function matiere(mat, o) {
      mat.onBeforeCompile = function (sh) {
        Object.assign(sh.uniforms, U, o.uniforms || {});
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\nuniform float uTemps;\nvarying vec3 vPosL;\nvarying vec3 vPosM;\n' + (o.vtete || ''))
          .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vdebut || '') + '\nvPosL = transformed;')
          .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvPosM = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        if (sh.vertexShader.indexOf('vPosM = ') < 0) sh.vertexShader = sh.vertexShader.replace('#include <fog_vertex>', 'vPosM = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#include <fog_vertex>');
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform float uTemps;\nuniform float uSoir;\nvarying vec3 vPosL;\nvarying vec3 vPosM;\nfloat gH = 0.0;\n' + GLSL + '\n' + (o.ftete || ''))
          .replace('#include <map_fragment>', '#include <map_fragment>\n' + (o.couleur || ''))
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (o.rugo || ''))
          .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.normale || ''))
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (o.emis || ''));
        if (o.sortie) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', o.sortie + '\n#include <opaque_fragment>');
      };
      mat.customProgramCacheKey = function () { return o.cle; };
      return mat;
    }
    function vec3u(h) { var c = C(h); return { value: new V3(c.r, c.g, c.b) }; }

    /* ================================================================ la lumière */
    var DIR_SOLEIL = new V3(0.16, 0.62, -1).normalize();
    var soleil = new THREE.DirectionalLight(C('#fff1dc'), 3.2);
    soleil.position.copy(DIR_SOLEIL).multiplyScalar(7).add(new V3(0, H, 0));
    soleil.target.position.set(0, H, 0.15);
    soleil.castShadow = true;
    soleil.shadow.mapSize.set(TEL ? 1024 : 2048, TEL ? 1024 : 2048);
    var oc = soleil.shadow.camera; oc.left = -2.3; oc.right = 2.3; oc.top = 2.4; oc.bottom = -2.4; oc.near = 1; oc.far = 14;
    soleil.shadow.bias = -0.0004; soleil.shadow.normalBias = 0.012; soleil.shadow.radius = 2.5;
    scene.add(soleil, soleil.target);
    var ciel = new THREE.HemisphereLight(C('#cbd8ec'), C('#6e5a46'), 0.24);
    scene.add(ciel);
    var bougieL = new THREE.PointLight(C('#ffb46b'), 0, 4.5, 1.6);
    bougieL.castShadow = !TEL;
    if (!TEL) { bougieL.shadow.mapSize.set(1024, 1024); bougieL.shadow.bias = -0.002; bougieL.shadow.radius = 6; bougieL.shadow.camera.near = 0.03; }
    scene.add(bougieL);

    /* ================================================================ la salle */
    // le plancher : lames de chêne, une teinte par lame, le fil du bois
    var sol = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), matiere(new THREE.MeshStandardMaterial({ color: C(A.sol || '#86694f'), roughness: 0.62 }), {
      cle: 'sol', uniforms: { uSolC: vec3u(A.sol || '#86694f') },
      ftete: 'uniform vec3 uSolC;',
      couleur: [
        'vec2 q = vPosM.xz; float lame = floor(q.x / 0.14); float lg = floor((q.y + h21(vec2(lame, 3.0)) * 3.0) / 1.6);',
        'float v = h21(vec2(lame, lg));',
        'float fil = fbm(vec2(q.x * 60.0, q.y * 3.0 + lame * 7.0));',
        'vec3 c = uSolC * (0.78 + v * 0.36) * (0.86 + fil * 0.26);',
        'float dj = abs(fract(q.x / 0.14) - 0.5) * 0.14;',
        'float joint = 1.0 - smoothstep(0.0685, 0.0698, dj);',
        'float yb = fract((q.y + h21(vec2(lame, 3.0)) * 3.0) / 1.6) * 1.6;',
        'float bout = smoothstep(0.0, 0.0015, yb) * (1.0 - smoothstep(1.5985, 1.6, yb));',
        'c *= mix(0.55, 1.0, joint * mix(1.0, bout, 1.0));',
        'diffuseColor.rgb = c; gH = fil;'
      ].join('\n'),
      rugo: 'roughnessFactor = 0.5 + gH * 0.25;'
    }));
    sol.rotation.x = -PI / 2; sol.receiveShadow = true;
    scene.add(sol);

    // le mur du fond, percé de la fenêtre (le mur porte l'ombre : le soleil n'entre que par la baie)
    var MZ = -1.9, FX = 1.05, FY0 = 0.78, FY1 = 2.75;
    var murForme = new THREE.Shape();
    murForme.moveTo(-6, 0); murForme.lineTo(6, 0); murForme.lineTo(6, 4.2); murForme.lineTo(-6, 4.2); murForme.lineTo(-6, 0);
    var trou = new THREE.Path(); trou.moveTo(-FX, FY0); trou.lineTo(-FX, FY1); trou.lineTo(FX, FY1); trou.lineTo(FX, FY0); trou.lineTo(-FX, FY0);
    murForme.holes.push(trou);
    var matMur = matiere(new THREE.MeshStandardMaterial({ color: C(A.mur || '#efe7da'), roughness: 0.95 }), {
      cle: 'mur', uniforms: { uMurC: vec3u(A.mur || '#efe7da'), uLambris: vec3u(A.lambris || A.mur || '#d9cdb8') },
      ftete: 'uniform vec3 uMurC; uniform vec3 uLambris;',
      couleur: [
        'vec2 q = vPosM.xy + vec2(vPosM.z, 0.0);',
        'float n = fbm(q * 3.0) * 0.6 + fbm(q * 23.0) * 0.4;',
        'vec3 c = uMurC * (0.93 + n * 0.1);',
        'float bas = 1.0 - smoothstep(0.92, 0.925, vPosM.y);',
        'float cimaise = smoothstep(0.92, 0.925, vPosM.y) * (1.0 - smoothstep(0.955, 0.96, vPosM.y));',
        'c = mix(c, uLambris * (0.95 + n * 0.06), bas);',
        'c = mix(c, uLambris * 0.82, cimaise);',
        'diffuseColor.rgb = c;'
      ].join('\n')
    });
    matMur.shadowSide = THREE.DoubleSide;
    var mur = new THREE.Mesh(new THREE.ShapeGeometry(murForme), matMur);
    mur.position.z = MZ; mur.castShadow = true; mur.receiveShadow = true;
    scene.add(mur);
    // l'épaisseur de la baie et la fenêtre à petits carreaux (dormant, battants, croisillons)
    var matBois = matiere(new THREE.MeshStandardMaterial({ color: C(A.menuiserie || '#f3efe7'), roughness: 0.55 }), { cle: 'menuiserie' });
    function boite(l, h, p, x, y, z, m) { var b = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), m || matBois); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; scene.add(b); return b; }
    var EP = 0.32;
    boite(0.02, FY1 - FY0, EP, -FX - 0.01, (FY0 + FY1) / 2, MZ - EP / 2, matMur); boite(0.02, FY1 - FY0, EP, FX + 0.01, (FY0 + FY1) / 2, MZ - EP / 2, matMur);
    boite(2 * FX + 0.04, 0.02, EP, 0, FY1 + 0.01, MZ - EP / 2, matMur);
    boite(2 * FX + 0.14, 0.05, EP + 0.08, 0, FY0 - 0.02, MZ - EP / 2 + 0.03, matBois);   // l'appui
    var zF = MZ - EP + 0.05;
    boite(2 * FX, 0.06, 0.06, 0, FY1 - 0.03, zF); boite(2 * FX, 0.07, 0.06, 0, FY0 + 0.035, zF);
    boite(0.06, FY1 - FY0, 0.06, -FX + 0.03, (FY0 + FY1) / 2, zF); boite(0.06, FY1 - FY0, 0.06, FX - 0.03, (FY0 + FY1) / 2, zF);
    boite(0.08, FY1 - FY0, 0.065, 0, (FY0 + FY1) / 2, zF);                                   // le battement central
    [1, 2, 3].forEach(function (k) { boite(2 * FX - 0.1, 0.026, 0.04, 0, FY0 + (FY1 - FY0) * k / 4, zF); });
    [-1, 1].forEach(function (s) { boite(0.026, FY1 - FY0 - 0.1, 0.04, s * FX / 2, (FY0 + FY1) / 2, zF); });
    // dehors : le ciel, qui passe du blanc de midi au bleu du soir (ne reçoit pas de lumière)
    var dehors = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), new THREE.ShaderMaterial({
      uniforms: { uSoir: U.uSoir },
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: [
        'uniform float uSoir; varying vec2 vU;',
        'void main(){',
        '  vec3 jour = mix(vec3(1.25, 1.22, 1.16), vec3(0.98, 1.08, 1.2), vU.y);',
        '  vec3 soir = mix(vec3(0.16, 0.13, 0.22), vec3(0.03, 0.06, 0.16), smoothstep(0.2, 0.9, vU.y));',
        '  soir += vec3(0.5, 0.22, 0.1) * (1.0 - smoothstep(0.0, 0.42, vU.y)) * 0.35;',
        '  vec3 c = mix(jour, soir, uSoir);',
        '  float arbres = smoothstep(0.32, 0.3, vU.y - 0.06 * sin(vU.x * 23.0) * sin(vU.x * 7.0 + 1.0) - 0.03 * sin(vU.x * 61.0));',
        '  c = mix(c, c * mix(vec3(0.78, 0.84, 0.74), vec3(0.4), uSoir), arbres * 0.55);',
        '  gl_FragColor = vec4(c, 1.0);',
        '  #include <tonemapping_fragment>',
        '  #include <colorspace_fragment>',
        '}'].join('\n'),
      fog: false
    }));
    dehors.position.set(0, 1.8, MZ - 1.6);
    scene.add(dehors);

    /* ================================================================ la nappe */
    // un disque de lin posé sur la table ronde : le dessus, l'arrondi du bord, puis la tombée qui forme des plis
    // (des plis en cône qui naissent au bord et s'ouvrent vers l'ourlet). Elle peut aussi tomber du ciel (le Bonjour) :
    // aPlat est la nappe encore tenue à plat au-dessus de la table, mélangée à la nappe posée par uChute.
    var NA = Math.round(240 * SEG), NS = Math.round(70 * SEG);
    var rn = alea(77);
    var PLIS = []; for (var k = 0; k < 9; k++) PLIS.push([3 + Math.floor(rn() * 14), rn() * 6.28, 0.3 + rn() * 0.7]);
    var nPlis = 15, phPlis = rn() * 6.28;
    function plis(t) {
      var s = 0, w = 0;
      for (var i = 0; i < PLIS.length; i++) { s += Math.sin(t * PLIS[i][0] + PLIS[i][1]) * PLIS[i][2] * 0.25; w += PLIS[i][2] * 0.25; }
      var base = Math.sin(t * nPlis + phPlis + 0.4 * Math.sin(t * 3 + 1.3));
      return (Math.sign(base) * Math.pow(Math.abs(base), 0.7) * 0.75 + s / w * 0.35);
    }
    var LT = R + 0.03 + CHUTE;  // longueur de nappe du centre à l'ourlet (elle descend jusqu'au parquet, à 2 cm du sol)
    var nappeG = (function () {
      var pos = [], plat = [], uvs = [], idx = [];
      for (var j = 0; j <= NS; j++) {
        // échantillonnage plus serré près du bord de la table
        var tt = j / NS, s = tt < 0.5 ? (tt / 0.5) * (R - 0.06) : (R - 0.06) + (LT - R + 0.06) * Math.pow((tt - 0.5) / 0.5, 1.15);
        for (var i = 0; i <= NA; i++) {
          var a = (i / NA) * PI * 2, sa = Math.sin(a), ca = Math.cos(a);
          var r, y;
          if (s <= R - 0.02) { r = s; y = H + 0.004; }
          else {
            var d = s - (R - 0.02);                       // longueur au-delà du plat
            var arc = 0.035;                              // l'arrondi du bord
            if (d < arc) { var ang = (d / arc) * PI / 2; r = R - 0.02 + Math.sin(ang) * 0.024; y = H + 0.004 - (1 - Math.cos(ang)) * 0.024; }
            else {
              var dd = d - arc, f = dd / (LT - (R - 0.02) - arc);
              var amp = 0.105 * Math.pow(f, 0.8);
              var p = plis(a);
              r = R + 0.004 + dd * 0.12 + amp * (0.35 + 0.65 * p) + 0.012 * f;
              y = H + 0.004 - 0.024 - dd * (1 - 0.02 * p);
              // l'ourlet se relève un peu dans les creux, et la nappe tourne légèrement autour des plis
              a += amp * 0.18 * Math.cos(a * nPlis + phPlis);
              sa = Math.sin(a); ca = Math.cos(a);
            }
          }
          pos.push(r * sa, y, r * ca);
          var ondule = 0.03 * Math.sin(s * 9 + i * 0.05) * (s / LT);
          plat.push(s * Math.sin((i / NA) * PI * 2), H + 0.85 + ondule + s * 0.05, s * Math.cos((i / NA) * PI * 2));
          uvs.push(s * Math.sin((i / NA) * PI * 2), s * Math.cos((i / NA) * PI * 2));
        }
      }
      for (j = 0; j < NS; j++) for (i = 0; i < NA; i++) {
        var a0 = j * (NA + 1) + i, b0 = a0 + 1, c0 = a0 + NA + 1, d0 = c0 + 1;
        idx.push(a0, c0, b0, b0, c0, d0);
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('aPlat', new THREE.Float32BufferAttribute(plat, 3));
      g.setAttribute('aUv', new THREE.Float32BufferAttribute(uvs, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    })();
    // les plats sous les assiettes, pour assombrir doucement le lin autour (une occlusion à bon marché)
    var uOcc = { value: [] }; for (k = 0; k < 8; k++) uOcc.value.push(new THREE.Vector4(0, 0, 0, 0));
    var uChute = { value: 1 };
    var matNappe = matiere(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, side: THREE.DoubleSide }), {
      cle: 'nappe-' + (A.motif || 'lin'),
      uniforms: { uLin: vec3u(A.nappe || '#f2eee6'), uCarreau: vec3u(A.carreau || '#b8322c'), uOcc: uOcc, uChute: uChute },
      vtete: 'attribute vec3 aPlat; attribute vec2 aUv; uniform float uChute; varying vec2 vUvN;',
      vdebut: [
        'float ch = clamp(uChute, 0.0, 1.0);',
        // la nappe tombe : le centre se pose d'abord, les bords suivent en ondulant
        'float loin = length(aUv) / 1.15;',
        'float t = clamp((ch - loin * 0.35) / 0.65, 0.0, 1.0); t = t * t * (3.0 - 2.0 * t);',
        'vec3 enl = aPlat; enl.y += sin(uTemps * 3.0 + loin * 9.0) * 0.03 * (1.0 - ch);',
        'transformed = mix(enl, transformed, t);',
        'vUvN = aUv;'
      ].join('\n'),
      ftete: 'uniform vec3 uLin; uniform vec3 uCarreau; uniform vec4 uOcc[8]; varying vec2 vUvN;',
      couleur: [
        'vec2 q = vUvN;',
        // le tissage du lin : chaîne et trame, des fils flammés (irréguliers), estompé au loin
        'float w1 = sin(q.x * 1900.0) * 0.5 + 0.5, w2 = sin(q.y * 1900.0) * 0.5 + 0.5;',
        'float tis = mix(0.5, (w1 + w2) * 0.5, net(q * 300.0));',
        'float flamme = bruit(vec2(q.x * 520.0, q.y * 9.0)) * 0.55 + bruit(vec2(q.y * 520.0, q.x * 9.0)) * 0.45;',
        'flamme = mix(0.5, flamme, net(q * 80.0));',
        'vec3 c = uLin * (0.95 + tis * 0.035 + (flamme - 0.5) * 0.06);',
        'c *= 0.97 + fbm(q * 6.0) * 0.05;',
        A.motif === 'vichy' ? [
          // le vichy : bandes de 2,5 cm dans les deux sens ; là où elles se croisent, la couleur pleine
          'float lx = smoothstep(0.24, 0.26, abs(fract(q.x / 0.05) - 0.5)) ;',
          'float ly = smoothstep(0.24, 0.26, abs(fract(q.y / 0.05) - 0.5)) ;',
          'float aa = net(q * 22.0);',
          'lx = mix(0.5, lx, aa); ly = mix(0.5, ly, aa);',
          'vec3 demi = mix(uLin, uCarreau, 0.5);',
          'vec3 cc = mix(mix(uLin, demi, lx), mix(demi, uCarreau, lx), ly);',
          'c = cc * (0.93 + tis * 0.06 + (flamme - 0.5) * 0.06);'].join('\n') : '',
        // les plis du repassage : une croix et ses quarts, marqués sur le dessus
        'float r = length(q);',
        'float pli = exp(-abs(q.x) / 0.003) + exp(-abs(q.y) / 0.003) + 0.6 * exp(-abs(q.x - q.y) * 0.707 / 0.003) + 0.6 * exp(-abs(q.x + q.y) * 0.707 / 0.003);',
        'pli *= 1.0 - smoothstep(0.62, 0.72, r);',
        'gH = pli;',
        // ombre douce au pied des assiettes et des verres
        'float occ = 0.0;',
        'for (int i = 0; i < 8; i++) { vec4 o = uOcc[i]; if (o.w > 0.001) { float d = length(vPosM.xz - o.xy); occ += o.w * (1.0 - smoothstep(o.z * 0.82, o.z * 1.22, d)) * 0.5; } }',
        'c *= 1.0 - clamp(occ, 0.0, 0.55) * 0.35;',
        'diffuseColor.rgb = c;'
      ].join('\n'),
      normale: 'normal = relief(normal, -gH * 0.0009, 1.0);',
      emis: 'totalEmissiveRadiance += diffuseColor.rgb * 0.012 * (1.0 - uSoir);'
    });
    var AUTRES = [];
    var nappe = new THREE.Mesh(nappeG, matNappe);
    nappe.castShadow = true; nappe.receiveShadow = true;
    scene.add(nappe);
    // le pied de la table (fonte), qui dépasse sous la nappe
    var matFonte = new THREE.MeshStandardMaterial({ color: C('#1f1c1a'), roughness: 0.6, metalness: 0.3, envMapIntensity: 0.4 });
    var pied = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0.001, 0), new THREE.Vector2(0.23, 0.0), new THREE.Vector2(0.23, 0.018), new THREE.Vector2(0.1, 0.05),
      new THREE.Vector2(0.045, 0.12), new THREE.Vector2(0.035, 0.3), new THREE.Vector2(0.035, H - 0.02), new THREE.Vector2(0.001, H - 0.02)], Math.round(40 * SEG)), matFonte);
    pied.castShadow = true; pied.receiveShadow = true; scene.add(pied);
    // deux autres tables de la salle, plus loin, déjà dressées pour le service
    [[-2.9, -0.95, 0.6], [2.45, -0.35, 2.1]].forEach(function (t) {
      var g = new THREE.Group();
      var n2 = new THREE.Mesh(nappeG, matNappe); n2.castShadow = true; n2.receiveShadow = true;
      var p2 = new THREE.Mesh(pied.geometry, matFonte);
      g.add(n2, p2); g.position.set(t[0], 0, t[1]); g.rotation.y = t[2];
      scene.add(g);
      AUTRES.push(g);
    });

    /* ================================================================ le couvert */
    function tour(pts, n) { return new THREE.LatheGeometry(pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), Math.round(n * SEG)); }
    // un profil lissé (Catmull-Rom) pour les tours
    function profil(pts, pas) {
      var c = new THREE.SplineCurve(pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }));
      return c.getPoints(pas).map(function (v) { return [Math.max(0.0005, v.x), v.y]; });
    }
    // l'assiette de faïence : bassin, marli, bord roulé, talon dessous
    var assietteG = tour(profil([[0.0005, 0.0062], [0.06, 0.0062], [0.078, 0.0085], [0.092, 0.017], [0.11, 0.0225], [0.128, 0.0262], [0.1355, 0.0272], [0.1372, 0.0245],
      [0.133, 0.0222], [0.11, 0.0185], [0.092, 0.012], [0.078, 0.0045], [0.072, 0.0], [0.066, 0.0], [0.062, 0.003], [0.0005, 0.0034]], 70), 72);
    var matFaience = matiere(new THREE.MeshPhysicalMaterial({ color: C(A.faience || '#f6f3ec'), roughness: 0.16, clearcoat: 0.6, clearcoatRoughness: 0.08 }), {
      cle: 'faience-' + (A.decor || 'liseré'),
      uniforms: { uFai: vec3u(A.faience || '#f6f3ec'), uDecor: vec3u(A.decor || '#27457e') },
      ftete: 'uniform vec3 uFai; uniform vec3 uDecor;',
      couleur: [
        'float r = length(vPosL.xz);',
        'vec3 c = uFai;',
        // le grain de l'émail, quelques piqûres plus sombres (grès moucheté selon la palette)
        'float mouche = step(0.985, h21(floor(vPosL.xz * 900.0))) * ' + (A.moucheture || '0.0') + ';',
        'c *= 1.0 - mouche * 0.55;',
        'c *= 0.985 + bruit(vPosL.xz * 60.0) * 0.03;',
        // le liseré : un filet au bord du marli, un second plus fin à l'intérieur
        'float f1 = smoothstep(0.1205, 0.1215, r) * (1.0 - smoothstep(0.1275, 0.1285, r));',
        'float f2 = smoothstep(0.0905, 0.091, r) * (1.0 - smoothstep(0.0925, 0.093, r));',
        'float bord = ' + (A.bordPlein ? 'smoothstep(0.132, 0.1335, r)' : '0.0') + ';',
        'c = mix(c, uDecor, clamp((f1 + f2 * 0.8) * ' + (A.liseré === false ? '0.0' : '1.0') + ' + bord, 0.0, 1.0) * step(0.004, vPosL.y));',
        'diffuseColor.rgb = c;'
      ].join('\n'),
      rugo: 'roughnessFactor = ' + (A.faienceMate ? '0.55' : '0.16') + ';'
    });
    // la serviette pliée en rectangle, posée sur l'assiette
    function serviette() {
      // un coussin de lin plié en quatre : le dessus bombé, les bords qui retombent jusqu'à la nappe (aucune face de boîte)
      var nx = Math.round(40 * SEG), nz = Math.round(28 * SEG), pos = [], idx = [], hw = 0.075, hd = 0.05;
      for (var j = 0; j <= nz; j++) for (var i = 0; i <= nx; i++) {
        var u = i / nx * 2 - 1, v = j / nz * 2 - 1;
        var e = Math.max(Math.pow(Math.abs(u), 6) + Math.pow(Math.abs(v), 6) * 0.0, 0);
        var bx = 1 - Math.pow(Math.abs(u), 7), bz = 1 - Math.pow(Math.abs(v), 7);
        var y = 0.011 * Math.sqrt(Math.max(0, bx * bz)) + 0.0012 * Math.sin(u * 3.1) * (1 - Math.abs(v)) - 0.0008 * Math.abs(v);
        // le pli du milieu, à peine creusé, et le côté plié plus rond (u > 0)
        y -= 0.0012 * Math.exp(-Math.abs(v) * 18) * (1 - Math.abs(u));
        if (u > 0.85) y += 0.0015 * (1 - Math.abs(v));
        pos.push(u * hw * (1 + 0.012 * Math.sin(v * 5)), Math.max(0.0004, y), v * hd);
      }
      for (j = 0; j < nz; j++) for (i = 0; i < nx; i++) { var a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      return g;
    }
    var servietteG = serviette();
    var matServiette = matiere(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }), {
      cle: 'serviette',
      uniforms: { uLin: vec3u(A.serviette || A.nappe || '#f2eee6'), uBrode: vec3u(A.decor || '#27457e') },
      ftete: 'uniform vec3 uLin; uniform vec3 uBrode;',
      couleur: [
        'vec2 q = vPosL.xz;',
        'float w1 = sin(q.x * 1900.0) * 0.5 + 0.5, w2 = sin(q.y * 1900.0) * 0.5 + 0.5;',
        'float tis = mix(0.5, (w1 + w2) * 0.5, net(q * 300.0));',
        'float flamme = mix(0.5, bruit(vec2(q.x * 520.0, q.y * 9.0)), net(q * 80.0));',
        'vec3 c = uLin * (0.92 + tis * 0.07 + (flamme - 0.5) * 0.08);',
        // l'ourlet à 8 mm du bord, et le pli du milieu
        'float o = min(0.075 - abs(q.x), 0.05 - abs(q.y));',
        'c *= 1.0 - (smoothstep(0.0075, 0.008, o) - smoothstep(0.0095, 0.01, o)) * 0.1;',
        'c *= 1.0 - exp(-abs(q.y) / 0.0015) * 0.08;',
        'diffuseColor.rgb = c; gH = smoothstep(0.0075, 0.0095, o);'
      ].join('\n'),
      normale: 'normal = relief(normal, gH * 0.0006, 1.0);'
    });
    // l'argenterie : un contour extrudé, cambré dans sa longueur
    var matArgent = new THREE.MeshStandardMaterial({ color: C(A.argent || '#d9d7d2'), metalness: 1, roughness: 0.2 });
    function couvert(contour, cambre, ep) {
      var sh = new THREE.Shape();
      contour.forEach(function (p, i) { if (i === 0) sh.moveTo(p[0], p[1]); else sh.lineTo(p[0], p[1]); });
      var g = new THREE.ExtrudeGeometry(sh, { depth: ep, bevelEnabled: true, bevelThickness: ep * 0.4, bevelSize: ep * 0.35, bevelSegments: 2, curveSegments: 4 });
      g.translate(0, 0, -ep / 2);
      var p = g.attributes.position;
      for (var i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setZ(i, z + cambre(x, y)); }
      g.rotateX(-PI / 2);   // à plat : la longueur sur x, la largeur sur z, l'épaisseur sur y
      g.computeVertexNormals();
      return g;
    }
    function lisseContour(pts, n) { return new THREE.SplineCurve(pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); })).getPoints(n).map(function (v) { return [v.x, v.y]; }); }
    // la fourchette (quatre dents), le manche s'élargit en spatule
    var fourG = (function () {
      var bas = lisseContour([[0, 0.006], [0.03, 0.009], [0.07, 0.0115], [0.1, 0.0095], [0.125, 0.0042], [0.14, 0.0035], [0.16, 0.0075], [0.17, 0.0115]], 30);
      var c = bas.slice();
      // les dents
      var xd = 0.17, L = 0.205, larg = 0.0115, n = 4;
      for (var i = 0; i < n; i++) {
        var y0 = larg - (2 * larg / n) * i, y1 = y0 - (2 * larg / n);
        c.push([L, y0 - 0.0006], [L + 0.001, (y0 + y1) / 2 + 0.0012], [L, y1 + 0.0006]);
        if (i < n - 1) c.push([xd + 0.006, y1 + 0.0005], [xd + 0.006, y1 - 0.0005]);
      }
      var haut = bas.slice().reverse().map(function (p) { return [p[0], -p[1]]; });
      c = c.concat(haut);
      return couvert(c, function (x) { return (x < 0.11 ? Math.pow((0.11 - x) / 0.11, 2) * 0.012 : 0) + (x > 0.14 ? Math.pow((x - 0.14) / 0.065, 2) * 0.008 : 0) - 0.002; }, 0.0028);
    })();
    // le couteau : manche plein, lame qui s'affine
    var couteauG = (function () {
      var c = lisseContour([[0, 0.0075], [0.04, 0.0095], [0.1, 0.0085], [0.115, 0.0062], [0.125, 0.0085], [0.19, 0.0095], [0.225, 0.006], [0.235, 0.0]], 40);
      var d = lisseContour([[0.235, 0.0], [0.2, -0.004], [0.125, -0.0062], [0.115, -0.0062], [0.1, -0.0085], [0.04, -0.0095], [0, -0.0075]], 30);
      return couvert(c.concat(d.slice(1)), function (x) { return x < 0.1 ? Math.pow((0.1 - x) / 0.1, 2) * 0.008 : 0; }, 0.0035);
    })();
    // la cuillère à dessert : un cuilleron creusé
    var cuillereG = (function () {
      var c = lisseContour([[0, 0.005], [0.05, 0.006], [0.085, 0.003], [0.1, 0.004], [0.12, 0.013], [0.14, 0.0155], [0.16, 0.012], [0.168, 0.0]], 40);
      var d = c.slice(0, -1).reverse().map(function (p) { return [p[0], -p[1]]; });
      return couvert(c.concat(d), function (x, y) {
        var u = (x - 0.137) / 0.031, v = y / 0.0155, rr = u * u + v * v;
        return (rr < 1 ? -(1 - rr) * 0.007 : 0) + (x < 0.08 ? Math.pow((0.08 - x) / 0.08, 2) * 0.007 : 0);
      }, 0.0018);
    })();

    // le verre : une surface fine, transparente, plus visible sur la tranche (Fresnel) et là où elle reflète la fenêtre
    function matVerre(cle, teinte) {
      return matiere(new THREE.MeshPhysicalMaterial({ color: C(teinte || '#ffffff'), metalness: 0, roughness: 0.04, transparent: true, side: THREE.DoubleSide, depthWrite: false,
        specularIntensity: 1, envMapIntensity: 1.6 }), {
        cle: cle,
        sortie: [
          'float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.6);',
          'float lum = dot(outgoingLight, vec3(0.3, 0.55, 0.15));',
          'diffuseColor.a = clamp(0.035 + fr * 0.75 + lum * 0.22, 0.0, 0.95);',
          'outgoingLight += vec3(0.02) * fr;'
        ].join('\n')
      });
    }
    var matVerreA = matVerre('verre');
    var verreG = tour(profil([[0.036, 0.0], [0.037, 0.002], [0.02, 0.005], [0.006, 0.012], [0.0042, 0.03], [0.0042, 0.075], [0.008, 0.09], [0.03, 0.105], [0.042, 0.13], [0.0415, 0.16], [0.037, 0.19], [0.0335, 0.205]], 50), 48);
    var gobeletG = tour([[0.0005, 0.0], [0.03, 0.0], [0.0305, 0.002], [0.034, 0.095], [0.0345, 0.0975], [0.0335, 0.0975], [0.0295, 0.008], [0.0005, 0.008]], 44);
    // le vin dans le verre, recalculé quand on le verse
    var matVin = new THREE.MeshPhysicalMaterial({ color: C('#5b0d18'), roughness: 0.06, transparent: true, opacity: 0.9, clearcoat: 1, clearcoatRoughness: 0.05, depthWrite: true });
    function rayonVerre(y) {   // rayon intérieur du calice à la hauteur y (mêmes points que le profil)
      var pts = [[0.09, 0.0], [0.1, 0.016], [0.105, 0.024], [0.115, 0.033], [0.13, 0.039], [0.16, 0.0385], [0.19, 0.034], [0.205, 0.031]];
      for (var i = 1; i < pts.length; i++) if (y <= pts[i][0]) return mel(pts[i - 1][1], pts[i][1], (y - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]));
      return 0.031;
    }
    function vinG(niv) {
      var y1 = 0.093 + niv * 0.065, pts = [[0.0005, 0.093]];
      for (var i = 1; i <= 10; i++) { var y = mel(0.093, y1, i / 10); pts.push([Math.max(0.001, rayonVerre(y) - 0.0016), y]); }
      pts.push([0.0005, y1]);
      return tour(pts, 36);
    }

    // le photophore et la bougie : bougeoir en laiton tourné, chandelle blanche, mèche, flamme
    var matLaiton = new THREE.MeshStandardMaterial({ color: C(A.laiton || '#c9a25a'), metalness: 1, roughness: 0.28 });
    var uFlamme = { value: 0 };
    var matCire = matiere(new THREE.MeshStandardMaterial({ color: C('#f4efe2'), roughness: 0.5 }), {
      cle: 'cire', ftete: 'uniform float uFlamme;', uniforms: { uFlamme: uFlamme },
      emis: 'totalEmissiveRadiance += vec3(1.0, 0.62, 0.3) * uFlamme * (0.18 + smoothstep(0.0, 0.075, vPosL.y) * 0.75);'
    });
    var bougie = new THREE.Group();
    var bougeoir = new THREE.Mesh(tour(profil([[0.045, 0.0], [0.046, 0.006], [0.03, 0.012], [0.012, 0.02], [0.009, 0.05], [0.012, 0.07], [0.008, 0.09], [0.009, 0.115], [0.02, 0.122], [0.022, 0.13], [0.012, 0.132], [0.0005, 0.132]], 40), 40), matLaiton);
    var cierge = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.011, 0.15, Math.round(28 * SEG)), matCire);
    cierge.geometry.translate(0, 0, 0);
    cierge.position.y = 0.128 + 0.075;
    var meche = new THREE.Mesh(new THREE.CylinderGeometry(0.0008, 0.0008, 0.012, 6), new THREE.MeshBasicMaterial({ color: 0x1a1410 }));
    meche.position.y = 0.128 + 0.15 + 0.005;
    var flamme = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.06), new THREE.ShaderMaterial({
      uniforms: { uTemps: U.uTemps, uF: uFlamme },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: [
        'uniform float uTemps; varying vec2 vU;',
        'void main(){ vU = uv; vec3 p = position;',
        '  p.x += sin(uTemps * 7.0 + p.y * 40.0) * 0.0015 * (p.y + 0.03) * 25.0 + sin(uTemps * 2.3) * 0.001;',
        '  vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); mv.xy += p.xy;',
        '  gl_Position = projectionMatrix * mv; }'].join('\n'),
      fragmentShader: [
        'uniform float uF; uniform float uTemps; varying vec2 vU;',
        'void main(){',
        '  vec2 q = vU - vec2(0.5, 0.28); q.x *= 2.3;',
        '  float h = q.y > 0.0 ? q.y * 1.15 : q.y * 2.4;',
        '  float d = length(vec2(q.x * (1.0 + max(q.y, 0.0) * 2.8), h));',
        '  float coeur = 1.0 - smoothstep(0.05, 0.2, d);',
        '  float voile = 1.0 - smoothstep(0.08, 0.42, d);',
        '  float bleu = (1.0 - smoothstep(0.0, 0.08, abs(q.y + 0.06))) * (1.0 - smoothstep(0.02, 0.1, abs(q.x))) * 0.5;',
        '  vec3 c = vec3(1.0, 0.62, 0.25) * voile * 1.2 + vec3(1.0, 0.92, 0.75) * coeur * 1.6 + vec3(0.2, 0.3, 0.9) * bleu * 0.4;',
        '  gl_FragColor = vec4(c * uF, 1.0);',
        '}'].join('\n')
    }));
    flamme.position.y = 0.128 + 0.15 + 0.022;
    flamme.frustumCulled = false;
    // le halo autour de la flamme, très doux
    var halo = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.ShaderMaterial({
      uniforms: { uF: uFlamme }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); mv.xy += position.xy; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform float uF; varying vec2 vU; void main(){ float d = length(vU - 0.5) * 2.0; float a = exp(-d * d * 7.0) * 0.16 + exp(-d * 18.0) * 0.12; gl_FragColor = vec4(vec3(1.0, 0.6, 0.3) * a * uF, 1.0); }'
    }));
    halo.position.y = flamme.position.y; halo.frustumCulled = false;
    bougie.add(bougeoir, cierge, meche, flamme, halo);
    [bougeoir, cierge].forEach(function (m) { m.castShadow = false; m.receiveShadow = true; });
    bougie.position.set(0.05, H + 0.005, -0.06);
    scene.add(bougie);
    bougieL.position.set(bougie.position.x, H + 0.31, bougie.position.z);

    // la carafe d'eau
    var carafe = new THREE.Group();
    var carafeV = new THREE.Mesh(tour(profil([[0.0005, 0.0], [0.05, 0.0], [0.056, 0.03], [0.058, 0.09], [0.05, 0.15], [0.026, 0.2], [0.021, 0.23], [0.024, 0.25]], 40), 48), matVerre('carafe'));
    var eau = new THREE.Mesh(tour(profil([[0.0005, 0.004], [0.048, 0.004], [0.0535, 0.03], [0.0555, 0.09], [0.052, 0.13], [0.0005, 0.13]], 20), 40),
      new THREE.MeshPhysicalMaterial({ color: C('#dfeaf0'), roughness: 0.02, transparent: true, opacity: 0.22, depthWrite: false, clearcoat: 1 }));
    carafe.add(eau, carafeV);
    carafe.position.set(-0.13, H + 0.005, 0.05);
    scene.add(carafe);
    // le sel et le poivre, deux petites salières de verre à bouchon d'argent
    var salieres = new THREE.Group();
    [[-0.016, '#f5f5f2'], [0.016, '#3b352f']].forEach(function (s) {
      var gr = new THREE.Group();
      var v = new THREE.Mesh(tour([[0.0005, 0], [0.013, 0], [0.014, 0.004], [0.013, 0.05], [0.0005, 0.05]], 24), matVerre('saliere'));
      var dedans = new THREE.Mesh(new THREE.CylinderGeometry(0.0115, 0.0118, 0.032, 18), new THREE.MeshStandardMaterial({ color: C(s[1]), roughness: 0.9 }));
      dedans.position.y = 0.019;
      var bouchon = new THREE.Mesh(tour(profil([[0.0135, 0.048], [0.0138, 0.056], [0.01, 0.064], [0.0005, 0.066]], 10), 24), matArgent);
      gr.add(dedans, v, bouchon); gr.position.x = s[0];
      bouchon.castShadow = true; dedans.castShadow = true;
      salieres.add(gr);
    });
    salieres.position.set(0.12, H + 0.005, 0.1);
    scene.add(salieres);

    /* -------- les huit couverts possibles : chacun sa place autour de la table, sa présence (0 à 1) -------- */
    var PLACES = [];
    for (k = 0; k < 8; k++) {
      var g = new THREE.Group();
      var as = new THREE.Mesh(assietteG, matFaience); as.castShadow = true; as.receiveShadow = true;
      var sv = new THREE.Mesh(servietteG, matServiette); sv.position.set(0, 0.0064, 0.008); sv.rotation.y = 0.04; sv.castShadow = true; sv.receiveShadow = true;
      var fo = new THREE.Mesh(fourG, matArgent); fo.rotation.y = PI / 2; fo.position.set(-0.165, 0.0035, 0.1);
      var co = new THREE.Mesh(couteauG, matArgent); co.rotation.y = PI / 2; co.position.set(0.165, 0.004, 0.105);
      var cu = new THREE.Mesh(cuillereG, matArgent); cu.rotation.y = PI; cu.position.set(0.085, 0.003, -0.165);
      [fo, co, cu].forEach(function (m) { m.castShadow = true; m.receiveShadow = true; });
      var ve = new THREE.Mesh(verreG, matVerreA); ve.position.set(0.105, 0, -0.215); ve.renderOrder = 3;
      var vi = new THREE.Mesh(vinG(0.0001), matVin); vi.position.copy(ve.position); vi.visible = false; vi.renderOrder = 2;
      var go = new THREE.Mesh(gobeletG, matVerreA); go.position.set(0.03, 0, -0.245); go.renderOrder = 3;
      ve.castShadow = true; go.castShadow = true;
      // chaque pièce arrive à son tour (assiette, couverts, serviette, verres) : [objet, retard]
      var pieces = [[as, 0], [fo, 0.12], [co, 0.18], [cu, 0.24], [sv, 0.3], [ve, 0.38], [vi, 0.38], [go, 0.44]];
      pieces.forEach(function (p) { p.push(p[0].position.y); g.add(p[0]); });
      g.visible = false;
      scene.add(g);
      PLACES.push({ g: g, pieces: pieces, vin: vi, verre: ve, a: 0, aCible: 0, p: 0, pCible: 0, niv: -1 });
    }
    AUTRES.forEach(function (t) {
      for (var i = 0; i < 4; i++) {
        var a = i * PI / 2 + 0.4, x = Math.sin(a), z = Math.cos(a);
        var as2 = new THREE.Mesh(assietteG, matFaience); as2.position.set(x * 0.47, H + 0.005, z * 0.47); as2.castShadow = true;
        var v2 = new THREE.Mesh(verreG, matVerreA); v2.position.set(x * 0.3 + z * 0.1, H + 0.005, z * 0.3 - x * 0.1); v2.renderOrder = 3;
        t.add(as2, v2);
      }
    });
    var RP = 0.47;   // rayon où se posent les assiettes
    function placer(pl) {
      var a = pl.a;
      pl.g.position.set(Math.sin(a) * RP, H + 0.005, Math.cos(a) * RP);
      pl.g.rotation.y = a;
      var e = pl.p;
      pl.pieces.forEach(function (x) {
        var t = borne((e - x[1]) / 0.56, 0, 1); t = 1 - Math.pow(1 - t, 3);
        x[0].position.y = x[2] + (1 - t) * 0.55;
        x[0].visible = t > 0.001 && (x[0] !== pl.vin || pl.niv > 0.01);
      });
      pl.g.visible = e > 0.001;
    }

    /* ================================================================ le reflet (carte d'environnement) */
    // une petite salle peinte : murs chauds, la fenêtre lumineuse, et le soir la lueur de la bougie
    var pmrem = new THREE.PMREMGenerator(renderer);
    var envScene = new THREE.Scene();
    var envMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, uniforms: { uSoir: { value: 0 }, uMur: vec3u(A.mur || '#efe7da') },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: [
        'uniform float uSoir; uniform vec3 uMur; varying vec3 vD;',
        'void main(){',
        '  vec3 mur = uMur * mix(0.55, 0.05, uSoir);',
        '  vec3 c = mix(mur * 0.6, mur, smoothstep(-0.6, 0.4, vD.y));',
        '  vec2 f = vec2(vD.x, vD.y - 0.25) / max(0.001, -vD.z);',
        '  float fen = step(vD.z, -0.2) * (1.0 - smoothstep(0.42, 0.46, abs(f.x))) * (1.0 - smoothstep(0.4, 0.44, abs(f.y)));',
        '  float crois = (1.0 - smoothstep(0.008, 0.016, abs(f.x))) + (1.0 - smoothstep(0.008, 0.016, abs(f.y)));',
        '  vec3 ciel = mix(vec3(9.0, 8.6, 8.0), vec3(0.08, 0.12, 0.3), uSoir);',
        '  c = mix(c, ciel, fen * (1.0 - clamp(crois, 0.0, 1.0) * 0.8));',
        '  float lueur = exp(-pow(length(vD - normalize(vec3(0.0, 0.25, -0.2))), 2.0) * 9.0) * uSoir;',
        '  c += vec3(1.6, 0.8, 0.35) * lueur * 0.6;',
        '  c += vec3(0.25, 0.18, 0.12) * (1.0 - uSoir) * smoothstep(0.3, 1.0, vD.y);',
        '  gl_FragColor = vec4(c, 1.0);',
        '}'].join('\n')
    });
    envScene.add(new THREE.Mesh(new THREE.SphereGeometry(5, 32, 16), envMat));
    var envRT = null, envSoir = -1;
    function majReflets(soir) {
      if (Math.abs(soir - envSoir) < 0.04 && envRT) return;
      envSoir = soir; envMat.uniforms.uSoir.value = soir;
      var n = pmrem.fromScene(envScene, 0.02);
      scene.environment = n.texture;
      if (envRT) envRT.dispose();
      envRT = n;
    }
    majReflets(0);

    /* ================================================================ l'heure : midi (0) à soir (1) */
    var jourCouleurs = { soleil: C('#fff0d8'), ciel: C('#cbd8ec'), solC: C(A.reflet || '#6e5a46') };
    var soirCouleurs = { ciel: C('#2a3550'), solC: C('#1b1512') };
    var etat = { heure: 0, n: 0, vin: 0, chute: 1 };
    var SOLEIL_BAS = C('#ffb56e'), DIR_T = new V3();
    function appliquerHeure(h, t) {
      var s = lisse(0, 1, h);
      U.uSoir.value = s;
      soleil.intensity = 4.4 * (1 - lisse(0.1, 0.75, h));
      soleil.color.copy(jourCouleurs.soleil).lerp(SOLEIL_BAS, lisse(0.2, 0.7, h));
      // le soleil baisse et tourne : l'ombre de la fenêtre s'allonge sur la nappe
      DIR_T.copy(DIR_SOLEIL); DIR_T.x += 0.25 * lisse(0, 0.7, h); DIR_T.y -= 0.2 * lisse(0, 0.7, h); DIR_T.normalize();
      soleil.position.copy(DIR_T).multiplyScalar(7); soleil.position.y += H;
      ciel.intensity = mel(0.24, 0.07, s);
      ciel.color.copy(jourCouleurs.ciel).lerp(soirCouleurs.ciel, s);
      ciel.groundColor.copy(jourCouleurs.solC).lerp(soirCouleurs.solC, s);
      var f = lisse(0.45, 0.85, h);
      var vac = 1 + (Math.sin(t * 13.1) * 0.5 + Math.sin(t * 7.3 + 1.0) * 0.3 + Math.sin(t * 23.0) * 0.2) * 0.07;
      uFlamme.value = f * vac;
      bougieL.intensity = f * 1.9 * vac;
      scene.background.copy(fondJour).lerp(fondSoir, s);
      scene.fog.color.copy(scene.background);
      renderer.toneMappingExposure = mel(0.86, 1.3, s);
      majReflets(Math.round(s * 12) / 12);
    }

    /* ================================================================ la caméra */
    // pose : a (degrés autour de la table, 0 = côté +z), d (distance à plat), h (hauteur), c (point visé), f (champ)
    function pose(o) { return { a: o.a * PI / 180, d: o.d, h: o.h, c: new V3(o.c[0], o.c[1], o.c[2]), f: o.f || 34 }; }
    var cam = pose(S.cible || { a: 0, d: 3.4, h: 2.6, c: [0, H, 0], f: 34 });
    var camVoulue = pose(S.cible || { a: 0, d: 3.4, h: 2.6, c: [0, H, 0], f: 34 });
    var decal = { x: 0, y: 0 };
    function lireCible() {
      if (S.cible && S.cible !== lireCible.der) { lireCible.der = S.cible; camVoulue = pose(S.cible); }
    }
    function amortir(cur, voulu, k) {
      var da = voulu.a - cur.a; while (da > PI) da -= 2 * PI; while (da < -PI) da += 2 * PI;
      cur.a += da * k; cur.d += (voulu.d - cur.d) * k; cur.h += (voulu.h - cur.h) * k; cur.c.lerp(voulu.c, k); cur.f += (voulu.f - cur.f) * k;
    }
    var largeur = 1, hauteur = 1;
    function taille() {
      var r = hote.getBoundingClientRect();
      largeur = Math.max(1, r.width); hauteur = Math.max(1, r.height);
      renderer.setSize(largeur, hauteur, false);
      camera.aspect = largeur / hauteur;
      camera.updateProjectionMatrix();
    }
    taille();
    window.addEventListener('resize', taille);
    function placerCamera() {
      camera.position.set(Math.sin(cam.a) * cam.d, cam.h, Math.cos(cam.a) * cam.d);
      camera.lookAt(cam.c);
      // champ donné pour un écran en largeur ; en hauteur, on l'ouvre pour garder la table dans le cadre
      var asp = largeur / hauteur;
      var f = cam.f * (asp < 1 ? mel(1.0, 1.55, lisse(1, 0.45, asp)) : 1);
      if (Math.abs(camera.fov - f) > 0.01) { camera.fov = f; camera.updateProjectionMatrix(); }
      var dx = (S.decal && S.decal.x) || 0, dy = (S.decal && S.decal.y) || 0;
      decal.x += (dx - decal.x) * 0.08; decal.y += (dy - decal.y) * 0.08;
      if (Math.abs(decal.x) > 0.0005 || Math.abs(decal.y) > 0.0005) camera.setViewOffset(largeur, hauteur, -decal.x * largeur, -decal.y * hauteur, largeur, hauteur);
      else if (camera.view) camera.clearViewOffset();
    }

    /* ================================================================ la boucle */
    var visible = true, cache = document.hidden, horloge = new THREE.Clock(), t0 = 0;
    document.addEventListener('visibilitychange', function () { cache = document.hidden; if (!cache) horloge.getDelta(); });
    var ombresAJour = 2;
    // départ : le Bonjour peut demander que la nappe tombe et que la table se dresse ; sinon tout est déjà en place
    var debut = S.depart === 'bonjour' ? 0 : 1;
    uChute.value = debut;
    etat.chute = debut;
    etat.heure = S.heure || 0;
    var dressage = debut;   // 0 : la nappe n'est pas posée ; quand S.dresser passe à vrai, elle tombe puis les couverts arrivent
    PLACES.forEach(function (pl, i) {
      var n = S.couverts || 2;
      if (i < n) { pl.a = pl.aCible = (i / n) * 2 * PI; pl.p = pl.pCible = debut ? 1 : -i * 0.22; }
      placer(pl);
    });
    etat.n = S.couverts || 2;

    function majCouverts(dt) {
      var n = borne(Math.round(S.couverts || 2), 1, 8), bouge = false;
      if (n !== etat.n) { etat.n = n; S.ombre = true; }
      PLACES.forEach(function (pl, i) {
        if (i < n) { pl.aCible = (i / n) * 2 * PI; pl.pCible = 1; }
        else pl.pCible = 0;
        if (etat.chute < 0.98) return;
        var da = pl.aCible - pl.a; while (da > PI) da -= 2 * PI; while (da < -PI) da += 2 * PI;
        if (Math.abs(da) > 0.0005) { pl.a += da * Math.min(1, dt * 4.5); bouge = true; }
        var dp = pl.pCible - pl.p;
        if (Math.abs(dp) > 0.0005) {
          var v = (pl.pCible > pl.p ? 0.85 : 1.6) * dt;
          pl.p = pl.p + Math.sign(dp) * Math.min(Math.abs(dp), v);
          bouge = true;
        }
        if (bouge) placer(pl);
      });
      // l'ombre douce sous les assiettes suit leur place
      PLACES.forEach(function (pl, i) {
        var o = uOcc.value[i];
        o.set(Math.sin(pl.a) * RP, Math.cos(pl.a) * RP, 0.14, lisse(0.2, 0.7, pl.p));
      });
      return bouge;
    }
    function majVin(dt) {
      var v = borne(S.vin || 0, 0, 1);
      etat.vin += (v - etat.vin) * Math.min(1, dt * 2.2);
      var niv = Math.round(etat.vin * 60) / 60;
      PLACES.forEach(function (pl) {
        if (niv !== pl.niv) {
          pl.niv = niv;
          if (niv > 0.01) { pl.vin.geometry.dispose(); pl.vin.geometry = vinG(niv); }
          pl.vin.visible = niv > 0.01 && pl.p > 0.5;
        }
      });
    }

    function image() {
      requestAnimationFrame(image);
      var dt = Math.min(0.05, horloge.getDelta());
      if (cache || S.visible === false) return;
      t0 += dt;
      U.uTemps.value = t0;
      lireCible();
      // la nappe tombe (Bonjour), puis la table se dresse
      if (S.dresser && etat.chute < 1) { etat.chute = Math.min(1, etat.chute + dt / 1.1); uChute.value = etat.chute; ombresAJour = 2; }
      var bougeC = majCouverts(dt);
      majVin(dt);
      var hv = borne(S.heure || 0, 0, 1);
      etat.heure += (hv - etat.heure) * Math.min(1, dt * (CALME ? 8 : 2.4));
      appliquerHeure(etat.heure, t0);
      amortir(cam, camVoulue, CALME ? 1 : Math.min(1, dt * 2.6));
      placerCamera();
      if (bougeC || S.ombre || Math.abs(hv - etat.heure) > 0.002) { ombresAJour = 2; S.ombre = false; }
      if (ombresAJour > 0) { renderer.shadowMap.needsUpdate = true; ombresAJour--; }
      renderer.render(scene, camera);
      if (!S.pret) { S.pret = true; if (S.surPret) S.surPret(); html.classList.add('scene-prete'); }
    }
    // Les shaders se compilent une matière à la fois, en rendant la main au navigateur entre deux (puis en tâche de
    // fond avec KHR_parallel_shader_compile) : la page ne gèle jamais longtemps, le Bonjour part à l'heure et la table
    // apparaît dès qu'elle est prête.
    var lance = false;
    function lancer() { if (lance) return; lance = true; S.chrono = performance.now(); image(); }
    var parMat = new Map(), tous = [];
    scene.traverse(function (o) {
      if (!o.isMesh && !o.isPoints && !o.isLine) return;
      tous.push(o);
      (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { if (m && !parMat.has(m)) parMat.set(m, o); });
    });
    var lots = Array.from(parMat.values());
    function etape(i) {
      if (i >= lots.length) {
        var fin = function () { quand(lancer); };
        if (renderer.compileAsync) renderer.compileAsync(scene, camera).then(fin, fin);
        else { renderer.compile(scene, camera); fin(); }
        return;
      }
      var vis = tous.map(function (o) { return o.visible; }), chaine = [];
      tous.forEach(function (x) { x.visible = false; });
      for (var p = lots[i]; p; p = p.parent) { chaine.push([p, p.visible]); p.visible = true; }
      try { renderer.compile(scene, camera); } catch (x) {}
      chaine.forEach(function (c) { c[0].visible = c[1]; });
      tous.forEach(function (x, k) { x.visible = vis[k]; });
      setTimeout(function () { quand(function () { etape(i + 1); }); }, 0);
    }
    setTimeout(function () { quand(function () { etape(0); }); }, 60);   // la carte graphique finit d'abord le reflet
  }
})();
