/* L'ouverture de l'accueil : le plan de la façade se trace trait par trait, le trait tremble un peu
   comme un dessin animé, puis la photo du chantier apparaît en fondu à la place du plan.
   WebGL 2, sans bibliothèque. Les traits viennent de outils/plan.py, tirés de la photo. */
(function () {
  'use strict';
  var W = 1800, H = 1350;
  var PLAN = 1.55, FONDU = .95; // secondes : le plan se trace, puis la photo apparaît
  var OUTILS = '#version 300 es\nprecision highp float;\n' +
    'float h1(float n){return fract(sin(n*127.1)*43758.5453);}' +
    'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
    'float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}' +
    'float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}\n';
  // cad : échelle et décalage, image vers toile (px) ; vue : taille de la toile (px)
  var POSE = 'uniform vec4 cad;uniform vec2 vue;vec4 pose(vec2 p){vec2 q=(p*cad.xy+cad.zw)/vue;return vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);}\n';

  var TRAIT_V = OUTILS + POSE + 'in vec4 seg;in vec4 inf;uniform float temps,image;out float bord,plume,le,force,demi;' +
    'void main(){float u=float(gl_VertexID>>1)/16.,c=float(gl_VertexID&1)*2.-1.;float t=clamp((temps-inf.z)/(.22+inf.w*.0011),0.,1.);t=1.-pow(1.-t,2.6);' +
    'float g=float(gl_InstanceID)*7.13;vec2 a=seg.xy,b=seg.zw,d=b-a;float L=length(d);d/=max(L,1.);vec2 n=vec2(-d.y,d.x);' +
    'float amp=inf.x<.5?.5:(inf.x<1.5?2.1:1.7);' + // le trait respire : à chaque image du dessin animé, la main n'est pas passée au même endroit
    'a+=(vec2(h1(g+image),h1(g+image+3.3))-.5)*amp*2.4;b+=(vec2(h1(g+image+5.1),h1(g+image+8.7))-.5)*amp*2.4;' +
    'float uu=u*t;vec2 p=mix(a,b,uu);p+=n*(n1(uu*L/64.+g+image*13.7)-.5)*amp*2.6;p+=n*sin(uu*3.1416)*(h1(g)-.5)*L*.006;' +
    'demi=(inf.x<.5?.45:(inf.x<1.5?1.15:.7))*(.72+.6*n1(uu*L/40.+g*3.+image*2.1))*max(1.,vue.y/900.);' +
    'vec4 P=pose(p);float w=demi+1.;vec2 e=vec2(n.x,-n.y)*c*w*2./vue;P.xy+=e;gl_Position=t<=0.?vec4(2.,2.,2.,1.):P;' +
    'bord=c*w;plume=(1.-smoothstep(0.,70.,(t-uu)*L))*(1.-smoothstep(.9,1.,t));le=uu*L;force=inf.y;}';
  var TRAIT_F = OUTILS + 'in float bord,plume,le,force,demi;out vec4 o;uniform float voile;' +
    'void main(){float a=smoothstep(demi+.75,demi-.55,abs(bord));a*=.8+.2*n1(le*.17+force*9.);a*=min(1.,force+plume*.6)*voile;vec3 c=mix(vec3(.93,.92,.88),vec3(.95,.74,.36),plume);o=vec4(c*a,a);}';

  // la photo, avec la teinte choisie sur l'enduit
  var PHOTO_V = OUTILS + POSE + 'out vec2 q;void main(){vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));q=c;gl_Position=pose(c*vec2(' + W + '.,' + H + '.));}';
  var PHOTO_F = OUTILS + 'in vec2 q;out vec4 o;uniform sampler2D photo,masque;uniform float net,passe;uniform vec4 avant,apres;' +
    'vec3 pose2(vec3 b,vec4 t,float m){float l=dot(b,vec3(.299,.587,.114));return mix(b,t.rgb*pow(clamp(l/.905,0.,1.12),1.15),m*t.a);}' +
    'void main(){vec3 b=texture(photo,q).rgb;float m=texture(masque,q).r;' +
    'o=vec4(mix(pose2(b,avant,m),pose2(b,apres,m),smoothstep(0.,1.,passe)),1.)*smoothstep(0.,1.,net);}';

  function Ouverture(toile, o) {
    var gl = toile.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!gl) throw new Error('pas de WebGL 2');
    this.gl = gl; this.toile = toile; this.pos = o.pos; this.images = {}; this.t = 0; this.tp = null; this.fini = false; this.coef = 1; this.lent = 0; this.passe = 1; this.avant = [0, 0, 0, 0]; this.apres = [0, 0, 0, 0]; this.o = o;
    toile.addEventListener('webglcontextlost', function (e) { e.preventDefault(); this.mort = true; o.perdu(); }.bind(this));
    this.pT = this.prog(TRAIT_V, TRAIT_F); this.pF = this.prog(PHOTO_V, PHOTO_F);
    this.vide = gl.createVertexArray();
  }
  var P = Ouverture.prototype;
  P.prog = function (v, f) {
    var gl = this.gl, p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var nom = gl.getActiveUniform(p, i).name; u[nom] = gl.getUniformLocation(p, nom); } return { p: p, u: u };
  };
  P.texture = function (img, repete) {
    var gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (w) { gl.texParameteri(gl.TEXTURE_2D, w, repete ? gl.REPEAT : gl.CLAMP_TO_EDGE); }); return t;
  };
  P.charger = function (nom, url) { var moi = this; return new Promise(function (ok, non) { var i = new Image(); i.onload = function () { if (!moi.mort) moi.images[nom] = moi.texture(i); ok(); }; i.onerror = non; i.src = url; }); };
  // les traits : le quadrillage, les lignes de construction, la structure, puis les détails
  P.plan = function (f) {
    var gl = this.gl, t = f.t, v = [], n = 0, al = function (k) { var x = Math.sin(k * 91.7) * 9758.31; return x - Math.floor(x); }, mets = function (a, b, c, d, rang, force, t0) { v.push(a, b, c, d, rang, force, t0, Math.hypot(c - a, d - b)); n++; };
    for (var x = 75; x < W; x += 150) mets(x, H, x, 0, 0, .1, .02 + x / W * .35); for (var y = 75; y < H; y += 150) mets(0, y, W, y, 0, .1, .05 + y / H * .35);
    for (var i = 0; i < t.length; i += 6) {
      var a = t[i], b = t[i + 1], c = t[i + 2], d = t[i + 3], r = t[i + 4], g = t[i + 5] / 100, L = Math.hypot(c - a, d - b) || 1, k = i / 6, e = r === 1 ? 6 + al(k) * 16 : 0, ux = (c - a) / L * e, uy = (d - b) / L * e;
      if (al(k + .5) > .5) { x = a; a = c; c = x; y = b; b = d; d = y; ux = -ux; uy = -uy; }
      mets(a - ux, b - uy, c + ux, d + uy, r, g, r === 0 ? .15 + al(k + .2) * .45 : (r === 1 ? .4 + ((a + c) / 2 / W * .55 + al(k + .3) * .45) * .85 : .85 + ((a + c) / 2 / W * .5 + al(k + .4) * .5) * .8));
    }
    this.nb = n; this.va = gl.createVertexArray(); gl.bindVertexArray(this.va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    ['seg', 'inf'].forEach(function (nom, j) { var l = gl.getAttribLocation(this.pT.p, nom); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, j * 16); gl.vertexAttribDivisor(l, 1); }, this); gl.bindVertexArray(null);
  };
  P.taille = function () {
    var l = this.toile.clientWidth, h = this.toile.clientHeight; if (!l || !h) return; var d = Math.min(window.devicePixelRatio || 1, 2), max = this.fini ? 2600 : 1700; d = Math.min(d, max / Math.max(l, h)) * (this.fini ? 1 : this.coef);
    var L = Math.round(l * d), K = Math.round(h * d); if (this.toile.width !== L || this.toile.height !== K) { this.toile.width = L; this.toile.height = K; } this.L = L; this.K = K;
  };
  // t : l'horloge du dessin ; tp : celle du fondu, qui n'avance que lorsque la photo est chargée
  P.dessiner = function () {
    var gl = this.gl, moi = this; this.taille(); var L = this.L, K = this.K; if (!L) return;
    var z = this.fini ? 1 : 1 + .04 * Math.pow(1 - Math.min(1, this.t / 2.8), 2), s = Math.max(L / W, K / H) * z, cad = [s, s, (L - W * s) * this.pos[0], (K - H * s) * this.pos[1]], im = Math.floor(this.t * 9);
    gl.viewport(0, 0, L, K); gl.clearColor(.078, .09, .102, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    var sers = function (p) { gl.useProgram(p.p); gl.uniform4fv(p.u.cad, cad); gl.uniform2f(p.u.vue, L, K); return p.u; }, tex = function (u, t, n) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, n); };
    var tp = this.tp === null ? -1 : this.tp, net = this.fini ? 1 : Math.max(0, Math.min(1, tp / FONDU)), u;
    if (net < 1 && this.va) { u = sers(this.pT); gl.uniform1f(u.temps, this.t); gl.uniform1f(u.image, im); gl.uniform1f(u.voile, 1); gl.bindVertexArray(this.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 34, this.nb); }
    gl.bindVertexArray(this.vide);
    if (net > 0 && this.images.photo) { u = sers(this.pF); tex(u.photo, this.images.photo, 0); tex(u.masque, this.images.masque || this.images.photo, 1); gl.uniform1f(u.net, net); gl.uniform1f(u.passe, this.passe); gl.uniform4fv(u.avant, this.avant); gl.uniform4fv(u.apres, this.images.masque ? this.apres : [0, 0, 0, 0]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  };
  P.lancer = function () { if (this.tourne || this.mort) return; this.tourne = true; this.quand = performance.now(); var moi = this; requestAnimationFrame(function () { moi.image(); }); };
  P.image = function () {
    if (this.mort) return; var moi = this, t = performance.now(), dt = Math.min(.05, (t - this.quand) / 1000); this.quand = t;
    if (!this.fini) {
      this.t += dt; if (this.images.photo && this.t > PLAN) this.tp = (this.tp || 0) + dt;
      if (dt > .03) { if (++this.lent > 8 && this.coef > .5) { this.coef -= .2; this.lent = 0; } } else if (this.lent) this.lent -= .5; // machine lente : on dessine un peu moins fin
      if (this.tp > FONDU) { this.fini = true; if (this.o.fini) this.o.fini(); }
    }
    if (this.passe < 1) this.passe = Math.min(1, this.passe + dt / .45);
    this.dessiner(); if (!this.fini || this.passe < 1) requestAnimationFrame(function () { moi.image(); }); else this.tourne = false;
  };
  P.finir = function () { this.fini = true; this.t = 9; this.lancer(); if (this.o.fini) this.o.fini(); };
  P.teinter = function (rgb, a) { this.avant = this.passe < .5 ? this.avant : this.apres; this.apres = rgb.concat(a); if (!this.avant[3]) this.avant = rgb.slice(0, 3).concat(0); this.passe = 0; this.lancer(); };
  window.Ouverture = Ouverture;
})();
