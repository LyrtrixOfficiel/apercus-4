/* Franck Lobbe · le moteur de peinture (WebGL 2).
   Une image se peint par-dessus une autre à coups de brosse : poils, épaisseur, brillant du frais, puis séchage.
   état  : R = couverture, G = frais (sèche avec le temps), B = relief des poils
   teinte: couleur posée sur l'enduit (rgb) et sa force (a) */
window.Peinture = (function () {
  'use strict';
  var SOMMET = '#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  var BRUIT = 'float h1(float n){return fract(sin(n*127.1)*43758.5453);}' +
    'float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}' +
    'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
    'float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}';
  // un segment de coup de brosse plate, posé sur l'état précédent
  var COUP = '#version 300 es\nprecision highp float;in vec2 v;layout(location=0) out vec4 etat;layout(location=1) out vec4 teinte;' +
    'uniform sampler2D e,t;uniform vec2 taille,a,b,dir;uniform float r,s0,graine,seche,plein,actif,charge;uniform vec4 couleur;' + BRUIT +
    'void main(){vec4 E=texture(e,v),T=texture(t,v);E.g=max(0.,E.g*(1.-seche)-.004*step(.0001,seche));E.r=max(E.r,plein);' +
    'if(actif>.5){vec2 q=vec2(v.x,1.-v.y)*taille;float L=dot(b-a,dir);vec2 w=q-a;float x=dot(w,dir),u=dot(w,vec2(-dir.y,dir.x))/r;' +
    'float s=s0+x;float poil=n1(u*11.+graine)*.45+n1(u*34.+graine*3.)*.35+n1(u*90.+graine*7.)*.2;' +
    'float bord=1.-smoothstep(.84,1.,abs(u)+(n2(vec2(s*.018,graine+sign(u)*9.))-.5)*.22+(poil-.5)*.12);' +
    'float av=(L+r*(.05+.42*poil)-x)/(r*.07),ar=(x+r*(.05+.3*poil))/(r*.07);' +
    'float sec=n2(vec2(s*.006+graine,u*46.+graine));float manque=smoothstep(charge,charge+.22,sec*.75+(1.-poil)*.35);' +
    'float c=clamp(bord,0.,1.)*clamp(av,0.,1.)*clamp(ar,0.,1.)*(1.-manque);' +
    'E.r=max(E.r,c);E.g=max(E.g,c*(.72+.28*poil));E.b=mix(E.b,poil*.75+n2(vec2(s*.03,u*60.+graine))*.25,c);' +
    'if(couleur.a>-.5)T=mix(T,couleur,c);}etat=E;teinte=T;}';
  var RENDU = '#version 300 es\nprecision highp float;in vec2 v;out vec4 o;' +
    'uniform sampler2D A,B,M,e,t;uniform vec4 cA,cB;uniform vec2 px;uniform float trace,masque,vernis;uniform vec3 fraiche;uniform vec2 lum;' + BRUIT +
    'float H(vec2 p){vec4 E=texture(e,p);return E.g*(.35+.9*E.b)+smoothstep(.2,.7,E.r)*.25*E.g;}' +
    'void main(){vec2 q=vec2(v.x,1.-v.y);vec2 ua=q*cA.xy+cA.zw,ub=q*cB.xy+cB.zw;vec4 E=texture(e,v),T=texture(t,v);' +
    'vec3 a=texture(A,ua).rgb;vec3 encre=vec3(.078,.09,.102);' +
    'float tr=smoothstep(0.,.22,trace*1.35-(q.x*.72+q.y*.18+n2(q*vec2(9.,14.))*.22));a=mix(encre,a,tr);' +
    'vec3 b=texture(B,ub).rgb;float m=masque*texture(M,ub).r;float l=dot(b,vec3(.299,.587,.114));' +
    'vec3 peint=T.rgb*pow(clamp(l/.905,0.,1.12),1.15);b=mix(b,peint,m*T.a);' +
    'float c=smoothstep(.22,.6,E.r);float f=E.g;float ici=mix(1.,m,vernis);' +
    'vec3 col=mix(a,b,c);' +
    'vec3 n=normalize(vec3(H(v-vec2(px.x,0.))-H(v+vec2(px.x,0.)),H(v-vec2(0.,px.y))-H(v+vec2(0.,px.y)),.16));' +
    'vec3 pate=fraiche*(.62+.5*E.b)*(.8+.34*dot(n,normalize(vec3(-.5,.6,.6))));' +
    'col=mix(col,pate,smoothstep(.5,.98,f)*.94*c*ici);' +
    'vec3 lu=normalize(vec3(lum-q*vec2(1.,1.),.55)*vec3(1.,-1.,1.));float sp=pow(max(dot(n,normalize(lu+vec3(0.,0.,1.))),0.),46.);' +
    'col+=sp*f*.42*c*ici;col*=1.-.16*f*c*(1.-E.b)*ici;o=vec4(col,1.);}';

  function Peinture(toile, o) {
    var gl = toile.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) throw new Error('webgl2');
    this.gl = gl; this.toile = toile; this.o = o || {};
    this.images = {}; this.coups = []; this.trace = 1; this.plein = 0; this.fraiche = [.91, .75, .42]; this.lum = [.3, .1];
    this.masque = 0; this.vernis = 0; this.actif = 0; this.tourne = false; this.A = this.B = null; this.cote = 0;
    this.pCoup = this.programme(COUP); this.pRendu = this.programme(RENDU);
    var q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.noir = this.texture(1, 1);
    this.taille();
    var moi = this;
    toile.addEventListener('webglcontextlost', function (e) { e.preventDefault(); moi.mort = true; if (moi.o.perdu) moi.o.perdu(); });
  }
  var P = Peinture.prototype;
  P.programme = function (frag) {
    var gl = this.gl, p = gl.createProgram();
    [[gl.VERTEX_SHADER, SOMMET], [gl.FRAGMENT_SHADER, frag]].forEach(function (x) {
      var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    });
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var nom = gl.getActiveUniform(p, i).name; u[nom] = gl.getUniformLocation(p, nom); }
    return { p: p, u: u };
  };
  P.texture = function (l, h, source) {
    var gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, l, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    if (source) { gl.generateMipmap(gl.TEXTURE_2D); }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, source ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (w) { gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); });
    return t;
  };
  P.charger = function (nom, url) {
    var moi = this;
    return new Promise(function (ok, non) {
      var i = new Image();
      i.onload = function () { if (!moi.mort) moi.images[nom] = { t: moi.texture(0, 0, i), r: i.naturalWidth / i.naturalHeight }; ok(); };
      i.onerror = non; i.src = url;
    });
  };
  P.taille = function () {
    var gl = this.gl, l = this.toile.clientWidth, h = this.toile.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2, 2000 / Math.max(l, 1));
    if (!l || (l === this.l && Math.abs(h - this.h) < 2)) return false;
    this.l = l; this.h = h; this.toile.width = Math.round(l * d); this.toile.height = Math.round(h * d);
    var k = Math.min(1, 1100 / Math.max(l, h)) * (l < 700 ? 1.5 : 1); this.el = Math.round(l * k); this.eh = Math.round(h * k);
    var moi = this;
    this.etats = [0, 1].map(function () {
      var e = moi.texture(moi.el, moi.eh), t = moi.texture(moi.el, moi.eh), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, e, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, t, 0);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return { e: e, t: t, f: f };
    });
    return true;
  };
  P.vider = function () { var gl = this.gl; this.etats.forEach(function (x) { gl.bindFramebuffer(gl.FRAMEBUFFER, x.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }); this.plein = 0; this.coups = []; };
  // cadrage « cover » : x, y = position voulue (0 à 1)
  P.cadre = function (nom, pos) {
    var i = this.images[nom], R = this.l / this.h, x = 1, y = 1; if (i.r > R) x = R / i.r; else y = i.r / R;
    var z = (pos && pos[2]) || 1; x /= z; y /= z; var p = pos || [.5, .5]; return [x, y, (1 - x) * p[0], (1 - y) * p[1]];
  };
  P.poser = function (nomA, nomB, posA, posB) { this.A = nomA; this.B = nomB; this.posA = posA; this.posB = posB || posA; };
  // un coup : points en pixels de la toile, durée et départ en secondes
  P.coup = function (c) {
    c.t0 = performance.now() / 1000 + (c.dans || 0); c.graine = c.graine || Math.random() * 50; c.fait = 0; c.s = 0; c.pt = c.points[0]; c.dir = null; this.coups.push(c); this.lancer();
  };
  function courbe(p, t) { // Catmull-Rom
    var n = p.length - 1, x = Math.min(t * n, n - 1e-5), i = Math.floor(x), f = x - i, a = p[Math.max(i - 1, 0)], b = p[i], c = p[i + 1], d = p[Math.min(i + 2, n)];
    return [0, 1].map(function (k) { return .5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f); });
  }
  P.passe = function (a, b, dir, r, s, graine, charge, couleur, seche) {
    var gl = this.gl, u = this.pCoup.u, de = this.etats[this.cote], vers = this.etats[1 - this.cote];
    gl.useProgram(this.pCoup.p); gl.bindFramebuffer(gl.FRAMEBUFFER, vers.f); gl.viewport(0, 0, this.el, this.eh);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, de.e); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, de.t);
    gl.uniform1i(u.e, 0); gl.uniform1i(u.t, 1); gl.uniform2f(u.taille, this.l, this.h); gl.uniform1f(u.seche, seche); gl.uniform1f(u.plein, this.plein); gl.uniform1f(u.actif, a ? 1 : 0);
    if (a) { gl.uniform2f(u.a, a[0], a[1]); gl.uniform2f(u.b, b[0], b[1]); gl.uniform2f(u.dir, dir[0], dir[1]); gl.uniform1f(u.r, r); gl.uniform1f(u.s0, s); gl.uniform1f(u.graine, graine); gl.uniform1f(u.charge, charge); gl.uniform4fv(u.couleur, couleur || [0, 0, 0, -1]); }
    gl.drawArrays(gl.TRIANGLES, 0, 3); this.cote = 1 - this.cote;
  };
  P.segment = function (c, pt) {
    var dx = pt[0] - c.pt[0], dy = pt[1] - c.pt[1], L = Math.hypot(dx, dy); if (L < 1.5) return;
    var n = Math.min(6, Math.ceil(L / (c.r * .5))), l = L / n, vise = [dx / L, dy / L];
    for (var i = 0; i < n; i++) {
      var q = [c.pt[0] + dx / n, c.pt[1] + dy / n], dir = vise;
      if (c.dir) { // la brosse pivote, elle ne saute pas
        var k = Math.min(1, l / (c.r * .6)), X = c.dir[0] + (vise[0] - c.dir[0]) * k, Y = c.dir[1] + (vise[1] - c.dir[1]) * k, N = Math.hypot(X, Y);
        if (N > .2) dir = [X / N, Y / N];
      }
      this.passe(c.pt, q, dir, c.r, c.s, c.graine, c.charge || .8, c.couleur, 0);
      c.s += l; c.dir = dir; c.pt = q;
    }
    this.vif = performance.now();
  };
  P.dessiner = function () {
    var gl = this.gl, u = this.pRendu.u, E = this.etats[this.cote], a = this.images[this.A], b = this.images[this.B]; if (!a || !b) return;
    gl.useProgram(this.pRendu.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.toile.width, this.toile.height);
    var m = this.images.masque;
    [a.t, b.t, m ? m.t : this.noir, E.e, E.t].forEach(function (t, i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 1); gl.uniform1i(u.M, 2); gl.uniform1i(u.e, 3); gl.uniform1i(u.t, 4);
    gl.uniform4fv(u.cA, this.cadre(this.A, this.posA)); gl.uniform4fv(u.cB, this.cadre(this.B, this.posB)); gl.uniform2f(u.px, 1.2 / this.el, 1.2 / this.eh);
    gl.uniform1f(u.trace, this.trace); gl.uniform1f(u.masque, m ? 1 : 0); gl.uniform1f(u.vernis, this.vernis); gl.uniform3fv(u.fraiche, this.fraiche); gl.uniform2f(u.lum, this.lum[0], this.lum[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  P.lancer = function () { if (this.tourne || this.mort) return; this.tourne = true; this.avant = performance.now(); this.vif = this.avant; var moi = this; requestAnimationFrame(function () { moi.image(); }); };
  P.image = function () {
    if (this.mort) return; var moi = this, t = performance.now(), ecart = (t - this.avant) / 1000, dt = Math.min(.05, ecart); this.avant = t;
    if (ecart > dt) for (var k = 0; k < this.coups.length; k++) this.coups[k].t0 += ecart - dt; // onglet en veille : les coups attendent, ils ne sautent pas
    var s = t / 1000;
    if (this.chaque) this.chaque(dt);
    this.coups = this.coups.filter(function (c) {
      if (s < c.t0) return true; var k = Math.min(1, (s - c.t0) / c.duree), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; e = .35 * k + .65 * e;
      // en morceaux courts : la courbe reste ronde même si l'image saute
      var n = Math.max(1, Math.ceil((e - c.fait) * 14)); for (var i = 1; i <= n; i++) moi.segment(c, courbe(c.points, c.fait + (e - c.fait) * i / n));
      c.fait = e; if (k >= 1) { if (c.fini) c.fini(); return false; } return true;
    });
    this.passe(null, null, null, 0, 0, 0, 0, null, 1 - Math.pow(.12, dt)); this.dessiner();
    if (this.coups.length || this.occupe || t - this.vif < 3200) requestAnimationFrame(function () { moi.image(); }); else this.tourne = false;
  };
  return Peinture;
})();
