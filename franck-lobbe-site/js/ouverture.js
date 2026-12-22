/* L'ouverture de l'accueil : le plan de la façade se trace trait par trait, il vit comme un dessin animé,
   des touches de peinture le couvrent, puis tout se fige et devient la photo du chantier.
   WebGL 2, sans bibliothèque. Les traits viennent de outils/plan.py, tirés de la photo. */
(function () {
  'use strict';
  var W = 1800, H = 1350;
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

  // une touche de peinture par exemplaire, posée au hasard dans sa case, orientée selon la matière de la photo
  var TOUCHE_V = OUTILS + POSE + 'uniform sampler2D photo,sens;uniform vec2 cases,taille,quand;uniform float temps,image,vie,seuil,niv,graine;out vec2 uv;out vec3 teint;out float gr,pousse;' +
    'void main(){float id=float(gl_InstanceID)+graine;vec2 k=vec2(mod(float(gl_InstanceID),cases.x),floor(float(gl_InstanceID)/cases.x));' +
    'vec2 q=(k+.5+(vec2(h1(id*1.7),h1(id*2.3))-.5)*1.3)/cases;vec4 S=textureLod(sens,q,0.);' +
    'float ordre=.6*q.y+.22*(1.-q.x)+.3*n2(q*vec2(4.,3.)+3.);float t0=quand.x+quand.y*ordre+h1(id*3.1)*.22;pousse=clamp((temps-t0)/.2,0.,1.);' +
    'if(pousse<=0.||S.b<seuil*(.75+.5*h1(id*4.7))){gl_Position=vec4(2.,2.,2.,1.);return;}' +
    'float f=image+floor(h1(id*5.3)*4.);float th=.5*atan(S.g*2.-1.,S.r*2.-1.)+(h1(id*6.1)-.5)*.3+(h1(id*7.9+f)-.5)*.34*vie;' +
    'vec2 d=vec2(cos(th),sin(th));if(h1(id*8.3)>.5)d=-d;vec2 n=vec2(-d.y,d.x);vec2 T=taille*(.72+.56*h1(id*9.1))*vec2(1.,1.+(h1(id+f*1.9)-.5)*.35*vie);' +
    'vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));uv=vec2(c.x,c.y*2.-1.);' +
    'vec2 p=q*vec2(' + W + '.,' + H + '.)+(vec2(h1(id*1.1+f),h1(id*1.3+f))-.5)*T.y*.62*vie+d*(c.x*pousse-.5)*T.x+n*uv.y*T.y*.5;gl_Position=pose(p);' +
    'vec3 col=textureLod(photo,q,niv).rgb;float l=dot(col,vec3(.299,.587,.114));col=mix(vec3(l),col,1.16);teint=col*(1.+(h1(id*2.9)-.5)*.2)+(h1(id*3.7)-.5)*.03;gr=h1(id*4.1);uv.x*=pousse;}';
  var TOUCHE_F = OUTILS + 'in vec2 uv;in vec3 teint;in float gr,pousse;out vec4 o;uniform sampler2D soie;' +
    'void main(){float s=texture(soie,vec2(uv.x*.32+gr*7.,uv.y*.23+gr*3.)).r,r=texture(soie,vec2(gr*5.,uv.y*.23+gr*3.)).r;' +
    'float a=smoothstep(1.,.74,abs(uv.y)+(s-.5)*.3);a*=smoothstep(0.,.1,uv.x+(r-.5)*.1);a*=smoothstep(0.,.16,pousse-uv.x-(r-.35)*.2);a*=smoothstep(.1,.34,s+(1.-uv.x)*.55);' +
    'vec3 c=teint*(.8+.4*s);c+=smoothstep(.55,.95,uv.y)*.045;c-=smoothstep(-.55,-.95,uv.y)*.05;a=clamp(a,0.,1.);o=vec4(c*a,a);}';

  // la photo, avec la teinte choisie sur l'enduit
  var PHOTO_V = OUTILS + POSE + 'out vec2 q;void main(){vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));q=c;gl_Position=pose(c*vec2(' + W + '.,' + H + '.));}';
  var PHOTO_F = OUTILS + 'in vec2 q;out vec4 o;uniform sampler2D photo,masque;uniform float net,passe;uniform vec4 avant,apres;' +
    'vec3 pose2(vec3 b,vec4 t,float m){float l=dot(b,vec3(.299,.587,.114));return mix(b,t.rgb*pow(clamp(l/.905,0.,1.12),1.15),m*t.a);}' +
    'void main(){vec3 b=texture(photo,q).rgb;float m=texture(masque,q).r;' +
    // la brosse suit les lignes de fuite de la façade, six bandes, une dans un sens, une dans l'autre
    'vec2 v=(q-vec2(.004,.545))*vec2(1.,.75);float an=(atan(v.y,v.x)+.66)/1.02*6.,ba=floor(an),d=clamp(length(v)/1.05,0.,1.);if(mod(ba,2.)>.5)d=1.-d;' +
    'float poil=n2(vec2(an*26.,d*5.))*.13+n2(vec2(an*90.,3.))*.05;float x=passe*2.05-ba*.17-d*.95+poil-.1;float c=passe>=1.?1.:smoothstep(0.,.05,x);' +
    'vec3 r=mix(pose2(b,avant,m),pose2(b,apres,m),c);float frais=passe>=1.?0.:c*(1.-smoothstep(.05,.42,x))*m;r+=frais*.07*(.4+n2(vec2(an*60.,d*9.)));' +
    'float k=net>=1.?1.:smoothstep(0.,.45,net*1.5-n2(q*vec2(7.,5.))*.7-q.y*.25);o=vec4(r*k,k);}';

  function Ouverture(toile, o) {
    var gl = toile.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!gl) throw new Error('pas de WebGL 2');
    this.gl = gl; this.toile = toile; this.pos = o.pos; this.images = {}; this.t = 0; this.tp = null; this.fini = false; this.coef = 1; this.lent = 0; this.passe = 1; this.avant = [0, 0, 0, 0]; this.apres = [0, 0, 0, 0]; this.o = o;
    toile.addEventListener('webglcontextlost', function (e) { e.preventDefault(); this.mort = true; o.perdu(); }.bind(this));
    this.pT = this.prog(TRAIT_V, TRAIT_F); this.pP = this.prog(TOUCHE_V, TOUCHE_F); this.pF = this.prog(PHOTO_V, PHOTO_F);
    this.vide = gl.createVertexArray();
    // la soie de la brosse : du bruit étiré dans le sens du poil
    var c = document.createElement('canvas'), n = 256; c.width = c.height = n; var x = c.getContext('2d'), d = x.createImageData(n, n), s = 5; var al = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
    var gros = [], fin = []; for (var j = 0; j < n; j++) { gros.push(al()); fin.push(al()); }
    for (j = 0; j < n; j++) { var base = (gros[(j >> 3) % n] * .5 + gros[(j >> 1) % n] * .3 + fin[j] * .2), v = al(), cible = al(); for (var i = 0; i < n; i++) { if (i % 32 === 0) { v = cible; cible = i === 224 ? v : al(); } var k = (base * .72 + (v + (cible - v) * (i % 32) / 32) * .28) * 255, p = (j * n + i) * 4; d.data[p] = d.data[p + 1] = d.data[p + 2] = k; d.data[p + 3] = 255; } }
    x.putImageData(d, 0, 0); this.soie = this.texture(c, true);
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
  var doux = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  // t : l'horloge du dessin ; tp : celle de la peinture, qui n'avance que lorsque la photo est chargée
  P.dessiner = function () {
    var gl = this.gl, moi = this; this.taille(); var L = this.L, K = this.K; if (!L) return;
    var z = this.fini ? 1 : 1 + .07 * Math.pow(1 - Math.min(1, this.t / 5), 2), s = Math.max(L / W, K / H) * z, cad = [s, s, (L - W * s) * this.pos[0], (K - H * s) * this.pos[1]], im = Math.floor(this.t * 9);
    gl.viewport(0, 0, L, K); gl.clearColor(.078, .09, .102, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    var sers = function (p) { gl.useProgram(p.p); gl.uniform4fv(p.u.cad, cad); gl.uniform2f(p.u.vue, L, K); return p.u; }, tex = function (u, t, n) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, n); };
    var tp = this.tp === null ? -1 : this.tp, net = this.fini ? 1 : (tp - 2.9) / 1.05, u;
    if (net < 1 && this.va) { u = sers(this.pT); gl.uniform1f(u.temps, this.t); gl.uniform1f(u.image, im); gl.uniform1f(u.voile, 1); gl.bindVertexArray(this.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 34, this.nb); }
    gl.bindVertexArray(this.vide);
    if (tp > 0 && net < 1) {
      u = sers(this.pP); tex(u.photo, this.images.photo, 0); tex(u.sens, this.images.sens, 1); tex(u.soie, this.soie, 2); gl.uniform1f(u.temps, tp); gl.uniform1f(u.image, im); gl.uniform1f(u.vie, 1 - doux((tp - 2.75) / .9));
      [[26, 19, 250, 86, 0, .95, 0, 5.2], [60, 45, 128, 42, .35, 1.05, 0, 3.8], [112, 84, 66, 21, .75, 1.1, .16, 2.6], [200, 150, 36, 10, 1.1, 1.1, .42, 1.4]].forEach(function (k, n) {
        gl.uniform2f(u.cases, k[0], k[1]); gl.uniform2f(u.taille, k[2], k[3]); gl.uniform2f(u.quand, k[4], k[5]); gl.uniform1f(u.seuil, k[6]); gl.uniform1f(u.niv, k[7]); gl.uniform1f(u.graine, n * 17.3 + 1); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, k[0] * k[1]);
      });
    }
    if (net > 0 && this.images.photo) { u = sers(this.pF); tex(u.photo, this.images.photo, 0); tex(u.masque, this.images.masque || this.images.photo, 1); gl.uniform1f(u.net, net); gl.uniform1f(u.passe, this.passe); gl.uniform4fv(u.avant, this.avant); gl.uniform4fv(u.apres, this.images.masque ? this.apres : [0, 0, 0, 0]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  };
  P.lancer = function () { if (this.tourne || this.mort) return; this.tourne = true; this.quand = performance.now(); var moi = this; requestAnimationFrame(function () { moi.image(); }); };
  P.image = function () {
    if (this.mort) return; var moi = this, t = performance.now(), dt = Math.min(.05, (t - this.quand) / 1000); this.quand = t;
    if (!this.fini) {
      this.t += dt; if (this.images.photo && this.images.sens && this.t > 1.6) this.tp = (this.tp || 0) + dt;
      if (dt > .03) { if (++this.lent > 8 && this.coef > .5) { this.coef -= .2; this.lent = 0; } } else if (this.lent) this.lent -= .5; // machine lente : on dessine un peu moins fin
      if (this.tp > 4) { this.fini = true; if (this.o.fini) this.o.fini(); }
    }
    if (this.passe < 1) this.passe = Math.min(1, this.passe + dt / 1.05);
    this.dessiner(); if (!this.fini || this.passe < 1) requestAnimationFrame(function () { moi.image(); }); else this.tourne = false;
  };
  P.finir = function () { this.fini = true; this.t = 9; this.lancer(); if (this.o.fini) this.o.fini(); };
  P.teinter = function (rgb, a) { this.avant = this.passe < .5 ? this.avant : this.apres; this.apres = rgb.concat(a); if (!this.avant[3]) this.avant = rgb.slice(0, 3).concat(0); this.passe = 0; this.lancer(); };
  window.Ouverture = Ouverture;
})();
