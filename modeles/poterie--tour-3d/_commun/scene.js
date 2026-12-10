/* Famille « poterie--tour-3d » (04/12/2026) : la scène 3D temps réel, écrite à la main avec three.js r161 (copie locale).
   Une pièce de terre sur un tour : surface de révolution procédurale recalculée à chaque changement de forme, matière écrite
   en GLSL (terre mouillée brillante, stries de tournage et traces de doigts en relief, séchage, émail cru puis cuit avec sa
   coulure, incandescence du four), une seule lumière rasante de fenêtre, la poussière dans le rayon, trois décors (le tour,
   le four, l'étagère). Aucun modèle téléchargé, aucune texture : tout est calculé.
   Script classique : window.Scene3D. Le site (tour-3d.js) lui donne un état par image (caméra, forme, séchage, émail...). */
(function () {
  'use strict';
  var T = window.THREE;
  var S3 = { ok: false };
  window.Scene3D = S3;
  if (!T) return;

  /* ---------- couleurs : données en sRGB, passées en linéaire aux shaders ---------- */
  function lin(hex) {
    var n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    return new T.Vector3(Math.pow(c[0] / 255, 2.2), Math.pow(c[1] / 255, 2.2), Math.pow(c[2] / 255, 2.2));
  }
  var EMAUX = {
    celadon: { nom: 'Céladon', fin: '#b3c9b2', epais: '#5b8a78', cru: '#cddbca' },
    cobalt: { nom: 'Bleu de cobalt', fin: '#5b78b6', epais: '#1a2a6c', cru: '#b3bcd8' },
    etain: { nom: 'Blanc d’étain', fin: '#d9cdb8', epais: '#f2eee6', cru: '#f1ede6' },
    ocre: { nom: 'Ocre', fin: '#dba45a', epais: '#8a521f', cru: '#e4cba1' },
    tenmoku: { nom: 'Tenmoku', fin: '#93522a', epais: '#1c1311', cru: '#a99482' }
  };
  S3.EMAUX = EMAUX;
  var TERRES = {
    gres: { mouille: '#7d6d5f', sec: '#d4c7b5', cuit: '#b39274' },
    chamotte: { mouille: '#7a6650', sec: '#dccdb4', cuit: '#c19c72' },
    rouge: { mouille: '#6b3b27', sec: '#c48d69', cuit: '#9f5b3b' }
  };
  var AMBIANCES = {
    lin: { mur: '#e2d9cb', soleil: '#ffe0bd', ciel: '#c7d0d8', sol: '#8c7663', terre: 'gres' },
    celadon: { mur: '#dde0d6', soleil: '#fde3c4', ciel: '#c3d1cf', sol: '#7d7a68', terre: 'gres' },
    cobalt: { mur: '#e0ddd6', soleil: '#ffe6c8', ciel: '#c4cddd', sol: '#7f7568', terre: 'gres' },
    ocre: { mur: '#e7dac3', soleil: '#ffdcb2', ciel: '#cfd0cc', sol: '#94785c', terre: 'chamotte' },
    tenmoku: { mur: '#4a4038', soleil: '#ffc993', ciel: '#53596a', sol: '#3c2f26', terre: 'rouge' }
  };

  /* ---------- les formes : 8 rayons du pied à la lèvre, une hauteur, une ouverture, une épaisseur (1 unité = 5 cm) ---------- */
  var FORMES = {
    motte: { r: [1.5, 1.6, 1.6, 1.53, 1.4, 1.2, 0.95, 0.66], H: 1.8, o: 0, th: 0.3, fl: 0.4 },
    centre: { r: [1.18, 1.14, 1.05, 0.94, 0.82, 0.7, 0.58, 0.48], H: 2.9, o: 0, th: 0.3, fl: 0.4 },
    ouvert: { r: [1.42, 1.46, 1.46, 1.44, 1.42, 1.4, 1.38, 1.36], H: 1.9, o: 0.7, th: 0.62, fl: 0.36 },
    cylindre: { r: [1.06, 1.02, 0.99, 0.98, 0.97, 0.96, 0.96, 0.97], H: 3.5, o: 1, th: 0.2, fl: 0.3 },
    bol: { r: [0.72, 0.98, 1.28, 1.52, 1.7, 1.84, 1.93, 1.98], H: 1.9, o: 1, th: 0.17, fl: 0.24 },
    tasse: { r: [0.8, 0.84, 0.86, 0.88, 0.9, 0.92, 0.93, 0.95], H: 2.0, o: 1, th: 0.15, fl: 0.22 },
    vase: { r: [0.86, 1.16, 1.43, 1.52, 1.34, 0.94, 0.63, 0.8], H: 4.3, o: 1, th: 0.16, fl: 0.26 },
    pichet: { r: [1.0, 1.18, 1.3, 1.3, 1.2, 1.06, 1.0, 1.08], H: 3.6, o: 1, th: 0.16, fl: 0.26 },
    jarre: { r: [0.95, 1.4, 1.72, 1.82, 1.74, 1.45, 1.1, 1.0], H: 3.6, o: 1, th: 0.17, fl: 0.26 },
    assiette: { r: [1.2, 1.9, 2.5, 2.8, 2.95, 3.0, 3.05, 3.1], H: 0.55, o: 1, th: 0.14, fl: 0.16 },
    bouteille: { r: [0.9, 1.2, 1.32, 1.3, 1.0, 0.52, 0.36, 0.42], H: 4.6, o: 1, th: 0.13, fl: 0.26 }
  };
  S3.FORMES = FORMES;
  function copie(f) { return { r: f.r.slice(), H: f.H, o: f.o, th: f.th, fl: f.fl }; }
  function melange(a, b, w, out) {
    out = out || { r: [0, 0, 0, 0, 0, 0, 0, 0] };
    for (var k = 0; k < 8; k++) out.r[k] = a.r[k] + (b.r[k] - a.r[k]) * w;
    out.H = a.H + (b.H - a.H) * w; out.o = a.o + (b.o - a.o) * w; out.th = a.th + (b.th - a.th) * w; out.fl = a.fl + (b.fl - a.fl) * w;
    return out;
  }
  S3.copie = copie; S3.melange = melange;
  function cat(r, t) {
    var K = r.length, x = Math.max(0, Math.min(1, t)) * (K - 1), i = Math.min(K - 2, Math.floor(x)), f = x - i;
    var p0 = r[Math.max(i - 1, 0)], p1 = r[i], p2 = r[i + 1], p3 = r[Math.min(i + 2, K - 1)];
    return 0.5 * (2 * p1 + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (-p0 + 3 * p1 - 3 * p2 + p3) * f * f * f);
  }
  S3.rayon = cat;
  // Nom d'une pièce d'après son profil, et ses mesures en centimètres (crue)
  S3.nommer = function (f) {
    var mx = 0, km = 0;
    for (var k = 0; k < 8; k++) if (f.r[k] > mx) { mx = f.r[k]; km = k; }
    var D = mx * 2, H = f.H, rl = f.r[7], mn = 9;
    for (k = 3; k < 8; k++) mn = Math.min(mn, f.r[k]);
    var col = km < 6 && mn < mx * 0.72 && mn < rl * 0.95;
    var nom;
    if (H < D * 0.3) nom = 'une assiette';
    else if (H < D * 0.62 && rl >= mx * 0.85) nom = D * 5 > 26 ? 'un saladier' : 'un bol';
    else if (col && mn < mx * 0.34 && rl < mx * 0.45 && H > D * 1.3) nom = 'une bouteille';
    else if (col && H > D * 1.05) nom = 'un vase à col';
    else if (col) nom = mx > 1.55 ? 'une jarre' : 'un pot à col';
    else if (H > D * 1.6) nom = 'un vase droit';
    else if (mx > rl * 1.25 && mx > f.r[0] * 1.2) nom = H > D * 0.9 ? 'un pot pansu' : 'un bol pansu';
    else if (H * 5 < 12.5 && D * 5 < 11) nom = 'une tasse';
    else if (H > D * 1.0) nom = 'un gobelet';
    else nom = 'un pot';
    return { nom: nom, h: Math.round(H * 5), d: Math.round(D * 5), l: Math.round(rl * 10) };
  };

  /* ---------- profil (r, y, région) et surface de révolution ---------- */
  var NB = 4, NO = 44, NL = 9, NI = 36, NF = 7, NP = NB + NO + NL + NI + NF;
  function profil(f, out) {
    var H = f.H, o = Math.max(0, Math.min(1, f.o)), rl = cat(f.r, 1);
    var th = rl * 0.98 + (f.th - rl * 0.98) * o, p = 0, j, t, y;
    var rOut = function (yy) { return cat(f.r, yy / H); };
    for (j = 0; j < NB; j++) { out[p++] = f.r[0] * 0.98 * j / NB; out[p++] = 0; out[p++] = 0; }
    for (j = 0; j < NO; j++) {
      t = j / NO; y = H * t;
      var r = rOut(y);
      if (y < 0.12) r -= 0.04 * (1 - y / 0.12) * (1 - y / 0.12);
      out[p++] = r; out[p++] = y; out[p++] = 1;
    }
    var cx = rl - th / 2, rr = th / 2, bosse = 0.8 + 0.4 * (1 - o);
    for (j = 0; j < NL; j++) { var a = Math.PI * j / (NL - 1); out[p++] = cx + rr * Math.cos(a); out[p++] = H + rr * Math.sin(a) * bosse; out[p++] = 2; }
    var fond = H + (f.fl - H) * o;
    for (j = 1; j <= NI; j++) {
      y = H - (H - fond) * j / NI;
      out[p++] = Math.max(0, rOut(y) - th); out[p++] = y; out[p++] = 3;
    }
    var rf = Math.max(0, rOut(fond) - th);
    for (j = 1; j <= NF; j++) { out[p++] = rf * (1 - j / NF); out[p++] = fond + 0.03 * Math.sin(Math.PI * j / NF) * o; out[p++] = 4; }
    return { H: H, rl: rl, lipIn: Math.max(0.02, rl - th), fond: fond };
  }
  function Tournee(R) {
    this.R = R;
    var nv = NP * (R + 1);
    this.pos = new Float32Array(nv * 3); this.nor = new Float32Array(nv * 3);
    var info = new Float32Array(nv * 3), idx = [];
    this.pr = new Float32Array(NP * 3);
    this.cos = new Float32Array(R + 1); this.sin = new Float32Array(R + 1);
    for (var j = 0; j <= R; j++) { var a = j / R * Math.PI * 2; this.cos[j] = Math.cos(a); this.sin[j] = Math.sin(a); }
    for (var i = 0; i < NP - 1; i++) for (j = 0; j < R; j++) {
      var a0 = i * (R + 1) + j, b0 = a0 + R + 1;
      idx.push(a0, a0 + 1, b0, b0, a0 + 1, b0 + 1);
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new T.BufferAttribute(this.nor, 3));
    g.setAttribute('aInfo', new T.BufferAttribute(info, 3));
    g.setIndex(idx);
    this.info = info;
    this.geo = g;
    this.cle = '';
  }
  Tournee.prototype.maj = function (f) {
    var cle = f.H.toFixed(4) + f.o.toFixed(4) + f.th.toFixed(4) + f.fl.toFixed(4) + f.r.map(function (v) { return v.toFixed(4); }).join();
    if (cle === this.cle) return this.mes;
    this.cle = cle;
    var pr = this.pr, mes = profil(f, pr), R = this.R, pos = this.pos, nor = this.nor, info = this.info;
    var s = 0, px = pr[0], py = pr[1];
    for (var i = 0; i < NP; i++) {
      var i0 = Math.max(0, i - 1), i1 = Math.min(NP - 1, i + 1);
      var dr = pr[i1 * 3] - pr[i0 * 3], dy = pr[i1 * 3 + 1] - pr[i0 * 3 + 1], l = Math.hypot(dr, dy) || 1;
      var nx = dy / l, ny = -dr / l, r = pr[i * 3], y = pr[i * 3 + 1];
      s += Math.hypot(r - px, y - py); px = r; py = y;
      for (var j = 0; j <= R; j++) {
        var k = (i * (R + 1) + j) * 3, c = this.cos[j], sn = this.sin[j];
        pos[k] = r * c; pos[k + 1] = y; pos[k + 2] = r * sn;
        nor[k] = nx * c; nor[k + 1] = ny; nor[k + 2] = nx * sn;
        info[k] = s; info[k + 1] = pr[i * 3 + 2]; info[k + 2] = 0;
      }
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.normal.needsUpdate = true;
    this.geo.attributes.aInfo.needsUpdate = true;
    this.geo.computeBoundingSphere();
    // rayon moyen et rayon du pied, pour l'ombre portée
    var m = 0; for (var q = 0; q < 8; q++) m += f.r[q];
    mes.rm = m / 8; mes.r0 = f.r[0];
    this.mes = mes;
    return mes;
  };

  /* ---------- GLSL commun ---------- */
  var GL_COMMUN = [
    'uniform vec3 uL; uniform vec3 uLc; uniform vec3 uSky; uniform vec3 uGnd; uniform vec3 uWin; uniform float uExpo; uniform vec3 uCam; uniform float uTime;',
    'uniform vec4 uPc;',
    'float h13(vec3 p){ p=fract(p*0.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }',
    'float vn(vec3 p){ vec3 i=floor(p); vec3 f=fract(p); f=f*f*(3.0-2.0*f);',
    ' return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),',
    '  mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z); }',
    'float fbm(vec3 p){ float a=0.5; float s=0.0; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+vec3(1.7,9.2,3.1); a*=0.5; } return s; }',
    'vec3 tonemap(vec3 c){ c*=uExpo; c=(c*(2.51*c+0.03))/(c*(2.43*c+0.59)+0.14); return pow(clamp(c,0.0,1.0),vec3(1.0/2.2)); }',
    'float ggx(vec3 N, vec3 V, vec3 L, float r){ vec3 H=normalize(L+V); float nh=max(dot(N,H),0.0); float a=r*r; float a2=a*a; float d=nh*nh*(a2-1.0)+1.0; float lh=max(dot(L,H),0.1); return a2/(3.14159*d*d)/(4.0*lh*lh); }',
    'float fres(float c, float f0){ return f0+(1.0-f0)*pow(1.0-clamp(c,0.0,1.0),5.0); }',
    'vec3 bosse(vec3 pos, vec3 n, float h){ vec3 dpx=dFdx(pos); vec3 dpy=dFdy(pos); float dhx=dFdx(h); float dhy=dFdy(h);',
    ' vec3 r1=cross(dpy,n); vec3 r2=cross(n,dpx); float det=dot(dpx,r1); vec3 g=sign(det)*(dhx*r1+dhy*r2); return normalize(abs(det)*n-g); }',
    // ombre portée d'une pièce (pied r0, rayon moyen rm, hauteur h, centre c) sur un plan horizontal ; renvoie (lumière directe, occlusion)
    'vec2 ombre(vec3 w, vec2 c, float r0, float rm, float h){ vec2 q=w.xz-c; vec2 dir=-uL.xz/max(uL.y,0.2); vec2 b=dir*h*0.92;',
    ' float t=clamp(dot(q,b)/max(dot(b,b),1e-4),0.0,1.0); float d=length(q-b*t); float r=mix(r0,rm,t)*mix(1.0,0.8,t);',
    ' float s=1.0-smoothstep(r*0.7,r*1.05+0.45*t+0.08,d); float ct=1.0-smoothstep(r0*0.98,r0*1.0+0.55,length(q));',
    ' return vec2(1.0-s*0.78, 1.0-ct*0.42); }'
  ].join('\n');

  var V_SIMPLE = [
    'varying vec3 vObj; varying vec3 vW; varying vec3 vN;',
    'void main(){ vObj=position; vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }'
  ].join('\n');

  /* La terre */
  var V_TERRE = [
    'attribute vec3 aInfo; uniform float uLumpy; uniform float uSeed;',
    'varying vec3 vObj; varying vec3 vW; varying vec3 vN; varying vec3 vInfo;',
    'float h13(vec3 p){ p=fract(p*0.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }',
    'float vn(vec3 p){ vec3 i=floor(p); vec3 f=fract(p); f=f*f*(3.0-2.0*f);',
    ' return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),',
    '  mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z); }',
    'void main(){ vec3 p=position; vec3 n=normal;',
    ' if(uLumpy>0.001){ float d=(vn(p*1.3+uSeed)*0.65+vn(p*3.1+uSeed*2.0)*0.35-0.5)*uLumpy*smoothstep(0.0,0.35,p.y); p+=n*d; }',
    ' vObj=p; vInfo=aInfo; vec4 w=modelMatrix*vec4(p,1.0); vW=w.xyz; vN=normalize(mat3(modelMatrix)*n); gl_Position=projectionMatrix*viewMatrix*w; }'
  ].join('\n');
  var F_TERRE = [
    GL_COMMUN,
    'varying vec3 vObj; varying vec3 vW; varying vec3 vN; varying vec3 vInfo;',
    'uniform float uWet; uniform float uGlaze; uniform float uGlazeLine; uniform float uFired; uniform float uHeat; uniform float uH; uniform float uHw; uniform float uLipIn; uniform float uSeed; uniform float uDrip; uniform float uRing; uniform float uFond;',
    'uniform vec3 uClayWet; uniform vec3 uClayDry; uniform vec3 uClayFired; uniform vec3 uGlThin; uniform vec3 uGlThick; uniform vec3 uGlRaw; uniform vec4 uTouch; uniform float uSc; uniform vec2 uCtr;',
    'void main(){',
    ' vec3 p=vObj; float ang=atan(p.z,p.x); float rad=length(p.xz); float y=p.y; float reg=vInfo.y;',
    ' bool dedans=reg>2.5; bool base=reg<0.5;',
    ' float sm=fbm(vec3(cos(ang)*2.4+uSeed, y*4.0, sin(ang)*2.4));',
    ' float ph=y*uRing+0.25*sin(ang+uSeed*3.0)+sm*1.1; float aa=clamp(1.0-fwidth(ph)*1.6,0.0,1.0);',
    ' float rings=0.5+0.5*sin(ph*6.2832);',
    ' float gros=pow(0.5+0.5*sin(y*2.3+sm*2.4+uSeed+ang*0.08),3.0);',
    ' float doigt=uTouch.y*exp(-pow((y-uTouch.x*uH)*6.0,2.0));',
    ' float spi=0.0; if(reg>3.5){ spi=0.5+0.5*sin(rad*20.0-ang*1.0+sm*1.5); }',
    ' float grain=vn(p*55.0+uSeed);',
    // émail : la ligne de trempage, et la coulure (gouttes arrondies)
    ' float drip=0.0;',
    ' for(int i=0;i<10;i++){ float fi=float(i)+uSeed*7.0; float a0=fract(sin(fi*12.9898)*43758.5453)*6.2832; float wd=0.05+0.11*fract(sin(fi*78.233)*12345.678);',
    '  float l=0.12+0.6*pow(fract(sin(fi*39.425)*24634.63),1.6); float da=abs(mod(ang-a0+3.14159,6.28318)-3.14159); drip=max(drip,l*sqrt(max(0.0,1.0-(da/wd)*(da/wd)))); }',
    ' float ligne=mix(uH+0.4,uGlazeLine,uGlaze)-drip*uDrip*smoothstep(0.3,1.0,uGlaze);',
    ' if(dedans) ligne=mix(uH+0.4,-1.0,uGlaze);',
    ' float bord=fwidth(y)*1.2+0.012; float gm=base?0.0:smoothstep(ligne-bord,ligne+bord,y)*step(0.001,uGlaze);',
    ' float bain=smoothstep(0.3,0.0,y-ligne);',
    ' float ep=clamp(0.42+0.38*(1.0-rings)+0.55*bain-0.4*smoothstep(uH-0.14,uH+0.05,y)*(dedans?0.0:1.0)+0.12*(sm-0.5),0.0,1.0);',
    // couleur
    ' vec3 terre=mix(uClayDry,uClayWet,uWet)*(0.9+0.2*sm);',
    ' terre=mix(terre,uClayFired*(0.88+0.24*sm),uFired);',
    // les zones plus humides : à peine plus claires, fondues (07/12 : plus de taches franches qui se lisaient comme des reflets noirs)
    ' terre=mix(terre,uClayWet*1.22,uWet*smoothstep(0.25,0.95,sm)*0.3);',
    ' float sp=smoothstep(0.86,0.95,vn(p*34.0+uSeed*5.0)); terre*=1.0-sp*(0.08+0.35*uFired);',
    ' vec3 gF=mix(uGlThin,uGlThick,ep); vec3 gl=mix(uGlRaw*(0.94+0.1*grain),gF,uFired);',
    ' gl*=1.0-sp*0.25*uFired*(1.0-ep);',
    ' vec3 alb=mix(terre,gl,gm);',
    // relief
    ' float lisse=mix(1.0,0.4,gm*uFired);',
    ' float hgt=(rings*0.012*aa+gros*0.03+spi*0.012-doigt*0.07)*lisse+grain*0.0025*(1.0-uWet)*(1.0-gm*uFired);',
    ' vec3 n0=normalize(vN); if(!gl_FrontFacing) n0=-n0;',
    ' vec3 N=bosse(vW,n0,hgt*1.1);',
    ' vec3 V=normalize(uCam-vW);',
    // lumière : ombre du bord sur l'intérieur (rayon de la fenêtre qui passe par-dessus la lèvre)
    ' float sh=1.0; float ao=1.0;',
    ' if(dedans){ vec2 Lh=normalize(uL.xz+1e-4); float tE=uL.y/max(length(uL.xz),1e-3); vec2 q=vW.xz-uCtr; float b=dot(q,Lh); float c=dot(q,q)-uLipIn*uLipIn*uSc*uSc;',
    '  float tt=-b+sqrt(max(b*b-c,0.0)); float yr=vW.y+tt*tE; sh=smoothstep(uHw-0.05,uHw+0.08,yr);',
    '  ao=mix(0.38,1.0,pow(clamp((y-uFond)/max(uH-uFond,0.05),0.0,1.0),0.6)); }',
    ' else { ao=mix(0.55,1.0,smoothstep(0.0,0.4,y)); }',
    ' float ndl=dot(N,uL); float dif=max((ndl+0.15)/1.15,0.0);',
    ' vec3 amb=mix(uGnd,uSky,N.y*0.5+0.5);',
    ' float rTer=mix(0.9,0.56,uWet); float rGl=mix(0.88,0.17,uFired); float rough=mix(rTer,rGl,gm);',
    ' float f0=mix(mix(0.02,0.035,uWet),0.05,gm); float nv=max(dot(N,V),0.0); float F=fres(nv,f0);',
    ' float spec=ggx(N,V,uL,rough)*fres(max(dot(normalize(uL+V),V),0.0),f0)*max(ndl,0.0);',
    ' float brille=mix(mix(0.15,0.55,uWet),mix(0.2,1.0,uFired),gm);',
    ' vec3 R=reflect(-V,N); float dW=dot(R,uWin); float win=mix(smoothstep(0.78,0.995,dW),smoothstep(0.92,0.985,dW),gm);',
    // 10/12 : reflets de la fenêtre et pic spéculaire adoucis sur la terre crue (des taches crème en colonne), l'émail cuit garde les siens
    // la terre mouillée reflète surtout le jour de l'atelier, pas le sol sombre : des reflets clairs et doux
    ' float mou=uWet*(1.0-gm);',
    ' vec3 env=mix(mix(uGnd,uSky,0.65*mou),uSky,R.y*0.5+0.5)*0.5+uLc*win*mix(0.12,0.4,gm);',
    ' float gloss=(1.0-rough)*(1.0-rough);',
    ' vec3 col=alb*(uLc*dif*sh+amb*ao*mix(1.0,1.3,mou))+uLc*min(spec,mix(2.2,6.0,gm))*sh*brille*mix(0.7,0.35,gm)+env*F*gloss*ao*brille;',
    // le lustre de l'eau : une lumière douce qui glisse sur les flancs, jamais une tache
    ' col+=mix(uSky*1.6,uLc,0.35)*0.08*mou*pow(1.0-nv,2.2)*ao;',
    ' vec3 chaud=mix(vec3(0.45,0.03,0.0),vec3(1.0,0.4,0.09),uHeat)*(uHeat*uHeat*2.0);',
    ' col=col*(1.0-0.8*uHeat)+chaud*0.55*(0.82+0.3*sm)*mix(1.0,0.8,gm);',
    ' gl_FragColor=vec4(tonemap(col),1.0);',
    '}'
  ].join('\n');

  /* La girelle (le plateau du tour) */
  var F_GIRELLE = [
    GL_COMMUN,
    'varying vec3 vObj; varying vec3 vW; varying vec3 vN; uniform vec3 uSlip; uniform float uWet;',
    'void main(){ vec3 p=vObj; float r=length(p.xz); float ang=atan(p.z,p.x); vec3 n0=normalize(vN); bool dessus=n0.y>0.5;',
    ' float bar=fbm(vec3(cos(ang)*r*0.9+3.0, r*2.6, sin(ang)*r*0.9));',
    ' float voile=smoothstep(0.42,0.62,bar)*smoothstep(3.05,2.4,r); float anneaux=0.5+0.5*sin(r*95.0);',
    ' vec3 metal=vec3(0.11,0.11,0.115)*(0.9+0.1*anneaux); vec3 alb=dessus?mix(metal,uSlip,voile*0.9):vec3(0.08);',
    ' float rough=dessus?mix(0.32,mix(0.85,0.28,uWet),voile):0.45;',
    ' vec3 N=dessus?bosse(vW,n0,anneaux*0.004+voile*0.02):n0; vec3 V=normalize(uCam-vW);',
    ' vec2 o=dessus?ombre(vW,vec2(0.0),uPc.x,uPc.y,uPc.z):vec2(1.0); o=mix(vec2(1.0),o,uPc.w);',
    ' float ndl=max(dot(N,uL),0.0); vec3 amb=mix(uGnd,uSky,N.y*0.5+0.5);',
    ' float f0=mix(0.25,0.03,voile); float spec=ggx(N,V,uL,rough)*fres(max(dot(normalize(uL+V),V),0.0),f0)*ndl;',
    ' vec3 R=reflect(-V,N); float win=smoothstep(0.85,0.98,dot(R,uWin));',
    ' vec3 col=alb*(uLc*ndl*o.x+amb*o.y)+uLc*spec*o.x*mix(0.7,1.0,uWet)+(mix(uGnd,uSky,R.y*0.5+0.5)*0.4+uLc*win)*fres(max(dot(N,V),0.0),f0)*(1.0-rough)*o.y;',
    ' gl_FragColor=vec4(tonemap(col),1.0); }'
  ].join('\n');

  /* La bassine du tour (plastique mat éclaboussé de barbotine sèche) */
  var F_BASSINE = [
    GL_COMMUN,
    'varying vec3 vObj; varying vec3 vW; varying vec3 vN; uniform vec3 uCol; uniform vec3 uSlip;',
    'void main(){ vec3 p=vObj; float ang=atan(p.z,p.x); float r=length(p.xz);',
    ' float e=smoothstep(0.55,0.75,fbm(vec3(cos(ang)*2.0,p.y*1.5+r*0.5,sin(ang)*2.0))); float e2=smoothstep(0.8,0.86,vn(p*6.0));',
    ' vec3 alb=mix(uCol,uSlip,max(e*0.25,e2*0.12)); vec3 n0=normalize(vN); if(!gl_FrontFacing) n0=-n0;',
    ' vec3 V=normalize(uCam-vW); float ndl=max(dot(n0,uL),0.0); vec3 amb=mix(uGnd,uSky,n0.y*0.5+0.5);',
    ' vec2 o=ombre(vW,vec2(0.0),uPc.x,uPc.y,uPc.z); o=mix(vec2(1.0),o,uPc.w*smoothstep(-0.2,-0.8,p.y));',
    ' float spec=ggx(n0,V,uL,0.5)*0.04*ndl;',
    ' vec3 col=alb*(uLc*ndl*o.x+amb*0.9*o.y)+uLc*spec;',
    ' gl_FragColor=vec4(tonemap(col),1.0); }'
  ].join('\n');

  /* Le mur de l'atelier : enduit à la chaux, tache de soleil de la fenêtre avec ses meneaux */
  var F_MUR = [
    GL_COMMUN,
    'varying vec3 vObj; varying vec3 vW; varying vec3 vN; uniform vec3 uCol; uniform vec4 uPatch; uniform float uSun;',
    'void main(){ vec3 w=vW; float e=fbm(vec3(w.x*0.18,w.y*0.18,1.0)); float e2=fbm(vec3(w.x*1.3,w.y*1.3,4.0));',
    ' vec3 alb=uCol*(0.9+0.12*e+0.05*e2);',
    ' float u=(w.x-uPatch.x-(w.y-uPatch.y)*0.42)/uPatch.z; float v=(w.y-uPatch.y)/uPatch.w;',
    ' float m=smoothstep(0.5,0.42,abs(u))*smoothstep(0.5,0.42,abs(v));',
    ' float men=1.0-0.85*(1.0-smoothstep(0.012,0.03,abs(u)))-0.85*(1.0-smoothstep(0.012,0.03,abs(v+0.08)));',
    ' float tache=m*clamp(men,0.0,1.0)*uSun;',
    ' float bas=smoothstep(-9.0,6.0,w.y);',
    ' vec3 amb=mix(uGnd,uSky,0.62)*0.95;',
    ' vec3 col=alb*(amb*(0.55+0.45*bas)+uLc*0.17*(0.5+0.5*bas)+uLc*tache*0.62);',
    ' gl_FragColor=vec4(tonemap(col),1.0); }'
  ].join('\n');

  /* Le bois de l'étagère */
  var F_BOIS = [
    GL_COMMUN,
    'varying vec3 vObj; varying vec3 vW; varying vec3 vN; uniform vec4 uAutres[6]; uniform vec3 uCol;',
    'void main(){ vec3 w=vW; vec3 n0=normalize(vN);',
    ' float g=fbm(vec3(w.x*0.25,w.y*6.0,w.z*6.0)); float veine=0.5+0.5*sin((w.z*9.0+w.y*9.0)+g*9.0+w.x*0.15);',
    ' vec3 alb=uCol*(0.78+0.22*veine)*(0.9+0.15*g);',
    ' vec3 N=bosse(w,n0,veine*0.01); vec3 V=normalize(uCam-w);',
    ' vec2 o=vec2(1.0); if(n0.y>0.5 && abs(w.y)<0.3){ o=mix(vec2(1.0),ombre(w,vec2(0.0),uPc.x,uPc.y,uPc.z),uPc.w);',
    '  for(int i=0;i<6;i++){ vec4 a=uAutres[i]; if(a.z>0.0){ vec2 oo=ombre(w,a.xy+vec2(0.0),a.z,a.z*1.1,a.w); o*=oo; } } }',
    ' float ndl=max(dot(N,uL),0.0); vec3 amb=mix(uGnd,uSky,N.y*0.5+0.5);',
    ' float spec=ggx(N,V,uL,0.55)*fres(max(dot(normalize(uL+V),V),0.0),0.04)*ndl;',
    ' vec3 col=alb*(uLc*ndl*o.x+amb*o.y)+uLc*spec*o.x*0.6;',
    ' gl_FragColor=vec4(tonemap(col),1.0); }'
  ].join('\n');

  /* Le four : briques réfractaires claires, résistances dans leurs gorges, qui rougissent avec la chaleur */
  var F_FOUR = [
    GL_COMMUN,
    'varying vec3 vObj; varying vec3 vW; varying vec3 vN; uniform float uHeat; uniform float uRay;',
    'void main(){ vec3 p=vObj; float ang=atan(p.x,p.z); float u=ang*uRay; float v=p.y;',
    ' float rang=floor(v/0.62); float uu=u/1.25+mod(rang,2.0)*0.5; float bx=fract(uu); float by=fract(v/0.62);',
    ' float joint=(1.0-smoothstep(0.0,0.03,bx))+(1.0-smoothstep(0.97,1.0,bx))+(1.0-smoothstep(0.0,0.05,by));',
    ' float id=h13(vec3(floor(uu),rang,3.0)); float e=fbm(vec3(u*2.0,v*2.0,id*9.0));',
    ' vec3 alb=vec3(0.78,0.68,0.52)*(0.82+0.2*id)*(0.85+0.2*e); alb*=1.0-0.35*clamp(joint,0.0,1.0);',
    ' float gorge=1.0-smoothstep(0.04,0.08,abs(by-0.5)); float spire=1.0;',
    ' float res=gorge*step(2.5,mod(rang,3.0)); alb=mix(alb,vec3(0.25,0.22,0.2)*(0.6+0.4*spire),res*0.8);',
    ' vec3 n0=normalize(vN); if(!gl_FrontFacing) n0=-n0; vec3 N=bosse(vW,n0,-joint*0.006-res*0.012+e*0.006);',
    ' float ndl=max(dot(N,uL),0.0); vec3 amb=mix(uGnd,uSky,N.y*0.5+0.5);',
    ' vec3 col=alb*(uLc*ndl*0.6+amb);',
    ' vec3 chaud=mix(vec3(0.45,0.03,0.0),vec3(1.0,0.36,0.07),uHeat)*uHeat*uHeat;',
    ' col=col*(1.0-0.75*uHeat)+chaud*(0.55*alb*(0.7+0.6*e)+res*1.6+0.03);',
    ' gl_FragColor=vec4(tonemap(col),1.0); }'
  ].join('\n');

  /* La plaque d'enfournement */
  var F_PLAQUE = [
    GL_COMMUN,
    'varying vec3 vObj; varying vec3 vW; varying vec3 vN; uniform float uHeat; uniform vec4 uAutres[6];',
    'void main(){ vec3 w=vW; vec3 n0=normalize(vN); float e=fbm(w*1.6); float t=smoothstep(0.7,0.8,vn(w*7.0));',
    ' vec3 alb=vec3(0.46,0.43,0.39)*(0.85+0.2*e); alb=mix(alb,vec3(0.45,0.38,0.33),t*0.5);',
    ' vec2 o=vec2(1.0); if(n0.y>0.5){ o=mix(vec2(1.0),ombre(w,vec2(0.0),uPc.x,uPc.y,uPc.z),uPc.w);',
    '  for(int i=0;i<6;i++){ vec4 a=uAutres[i]; if(a.z>0.0){ o*=ombre(w,a.xy,a.z,a.z*1.1,a.w); } } }',
    ' float ndl=max(dot(n0,uL),0.0); vec3 amb=mix(uGnd,uSky,n0.y*0.5+0.5);',
    ' vec3 col=alb*(uLc*ndl*o.x+amb*o.y);',
    ' vec3 chaud=mix(vec3(0.45,0.03,0.0),vec3(1.0,0.36,0.07),uHeat)*uHeat*uHeat;',
    ' col=col*(1.0-0.75*uHeat)+chaud*(0.5*alb*o.y*(0.7+0.6*e)+0.03);',
    ' gl_FragColor=vec4(tonemap(col),1.0); }'
  ].join('\n');

  /* La poussière dans le rayon de soleil */
  var V_POUSSIERE = [
    'attribute vec4 aD; uniform float uTime; uniform float uEch; uniform vec3 uL; uniform vec3 uB; varying float vI;',
    'void main(){ vec3 p=position; float ph=aD.x*6.2832;',
    ' p.x+=sin(uTime*0.11+ph)*0.7+uTime*0.03*(aD.y-0.5); p.y=mod(p.y+uTime*(0.025+0.04*aD.z)+2.0,9.0)-2.0; p.z+=cos(uTime*0.09+ph*1.7)*0.5;',
    ' vec3 d=p-uB; float dist=length(cross(d,normalize(uL)));',
    ' vI=smoothstep(2.4,0.5,dist)*(0.35+0.65*aD.w)*(0.6+0.4*sin(uTime*(0.6+aD.y)+ph));',
    ' vec4 mv=modelViewMatrix*vec4(p,1.0); gl_PointSize=max(1.2,(0.018+0.03*aD.w)*uEch/-mv.z); gl_Position=projectionMatrix*mv; }'
  ].join('\n');
  var F_POUSSIERE = [
    'uniform vec3 uCoul; uniform float uDust; varying float vI;',
    'void main(){ vec2 c=gl_PointCoord-0.5; float a=smoothstep(0.5,0.1,length(c))*vI*uDust; if(a<0.004) discard; gl_FragColor=vec4(uCoul*a,a); }'
  ].join('\n');

  /* ---------- construction ---------- */
  var rnd = (function () { var s = 7; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();

  S3.init = function (canvas, opt) {
    opt = opt || {};
    var mobile = !!opt.mobile;
    var amb = AMBIANCES[opt.palette] || AMBIANCES.lin;
    var terre = TERRES[amb.terre];
    var renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas: canvas, antialias: !mobile, alpha: false, powerPreference: 'high-performance' });
    } catch (e) { return false; }
    if (!renderer || !renderer.getContext()) return false;
    var dprMax = mobile ? 1.5 : 2, dpr = Math.min(window.devicePixelRatio || 1, dprMax);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(new T.Color(amb.mur), 1);
    var scene = new T.Scene();
    var cam = new T.PerspectiveCamera(30, 1, 0.1, 140);

    var U = {
      uL: { value: new T.Vector3(-0.72, 0.52, 0.46).normalize() }, uLc: { value: lin(amb.soleil).multiplyScalar(3.0) },
      uSky: { value: lin(amb.ciel).multiplyScalar(0.55) }, uGnd: { value: lin(amb.sol).multiplyScalar(0.5) },
      uWin: { value: new T.Vector3(-0.6, 0.55, 0.58).normalize() }, uExpo: { value: 1.0 }, uCam: { value: new T.Vector3() },
      uTime: { value: 0 }, uPc: { value: new T.Vector4(1, 1, 2, 1) }
    };
    var base = { uL: U.uL, uLc: U.uLc, uSky: U.uSky, uGnd: U.uGnd, uWin: U.uWin, uExpo: U.uExpo, uCam: U.uCam, uTime: U.uTime, uPc: U.uPc };
    function mat(vs, fs, propres, cote) {
      var m = new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: Object.assign({}, base, propres || {}), side: cote || T.FrontSide });
      m.extensions = { derivatives: true };
      return m;
    }

    var slipCol = lin(terre.mouille).lerp(new T.Vector3(0.16, 0.15, 0.14), 0.35);
    function matTerre(graine) {
      return mat(V_TERRE, F_TERRE, {
        uWet: { value: 1 }, uGlaze: { value: 0 }, uGlazeLine: { value: 0.5 }, uFired: { value: 0 }, uHeat: { value: 0 }, uH: { value: 2 }, uHw: { value: 2 },
        uLipIn: { value: 0.3 }, uSeed: { value: graine }, uDrip: { value: 0.6 }, uRing: { value: 3.6 }, uFond: { value: 0.3 }, uLumpy: { value: 0 }, uSc: { value: 1 },
        uClayWet: { value: lin(terre.mouille) }, uClayDry: { value: lin(terre.sec) }, uClayFired: { value: lin(terre.cuit) },
        uGlThin: { value: lin(EMAUX.celadon.fin) }, uGlThick: { value: lin(EMAUX.celadon.epais) }, uGlRaw: { value: lin(EMAUX.celadon.cru) },
        uTouch: { value: new T.Vector4(0.5, 0, 0, 0) }, uCtr: { value: new T.Vector2(0, 0) }
      }, T.DoubleSide);
    }

    // la pièce du site
    var piece = new Tournee(mobile ? 72 : 128);
    var mTerre = matTerre(1.7);
    var mPiece = new T.Mesh(piece.geo, mTerre);
    scene.add(mPiece);

    // le mur
    var mur = new T.Mesh(new T.PlaneGeometry(160, 90), mat(V_SIMPLE, F_MUR, { uCol: { value: lin(amb.mur) }, uPatch: { value: new T.Vector4(6, 3.2, 6.5, 7.5) }, uSun: { value: 1 } }));
    mur.position.set(0, 4, -11);
    scene.add(mur);

    // décor 1 : le tour
    var tour = new T.Group(); scene.add(tour);
    var gir = new T.Mesh(new T.CylinderGeometry(3.0, 3.0, 0.34, mobile ? 64 : 112, 1), mat(V_SIMPLE, F_GIRELLE, { uSlip: { value: slipCol }, uWet: { value: 1 } }));
    gir.position.y = -0.17; tour.add(gir);
    var bas = new T.Mesh(new T.LatheGeometry([new T.Vector2(1.3, -0.95), new T.Vector2(4.45, -0.95), new T.Vector2(4.4, -0.8), new T.Vector2(4.5, 0.05), new T.Vector2(4.62, 0.14), new T.Vector2(4.72, 0.08), new T.Vector2(4.62, -1.6)], mobile ? 56 : 96),
      mat(V_SIMPLE, F_BASSINE, { uCol: { value: lin(opt.palette === 'tenmoku' ? '#4a443e' : '#8d877e') }, uSlip: { value: lin(terre.sec) } }, T.DoubleSide));
    tour.add(bas);
    var moyeu = new T.Mesh(new T.CylinderGeometry(0.7, 0.9, 1.0, 32), mat(V_SIMPLE, F_BASSINE, { uCol: { value: lin('#2c2a28') }, uSlip: { value: lin(terre.sec) } }));
    moyeu.position.y = -0.85; tour.add(moyeu);

    // décor 2 : le four électrique rond (vu de l'intérieur, couvercle ouvert)
    var four = new T.Group(); scene.add(four);
    var paroi = new T.Mesh(new T.CylinderGeometry(24, 24, 40, mobile ? 72 : 140, 1, true), mat(V_SIMPLE, F_FOUR, { uHeat: { value: 0 }, uRay: { value: 24 } }, T.BackSide));
    paroi.position.y = 12; four.add(paroi);
    var autresFour = [new T.Vector4(-4.1, -1.2, 1.25, 1.6), new T.Vector4(3.9, -1.6, 1.05, 2.6), new T.Vector4(0, 0, 0, 0), new T.Vector4(0, 0, 0, 0), new T.Vector4(0, 0, 0, 0), new T.Vector4(0, 0, 0, 0)];
    var plaque = new T.Mesh(new T.CylinderGeometry(7.6, 7.6, 0.3, 64), mat(V_SIMPLE, F_PLAQUE, { uHeat: { value: 0 }, uAutres: { value: autresFour } }));
    plaque.position.y = -0.15; four.add(plaque);
    var fond = new T.Mesh(new T.CylinderGeometry(24, 24, 0.4, 64), mat(V_SIMPLE, F_FOUR, { uHeat: { value: 0 }, uRay: { value: 2 } }));
    fond.position.y = -3.0; four.add(fond);
    var piecesFour = [];
    [['bol', -4.1, -1.2, 0.8, 'etain'], ['tasse', 3.9, -1.6, 1.25, 'ocre']].forEach(function (d, i) {
      var g = new Tournee(48), f = copie(FORMES[d[0]]); f.r = f.r.map(function (v) { return v * d[3] * (d[0] === 'bol' ? 0.82 : 1); }); f.H *= d[3];
      var mes = g.maj(f), m = matTerre(3.1 + i), e = EMAUX[d[4]];
      m.uniforms.uWet.value = 0; m.uniforms.uGlaze.value = 1; m.uniforms.uGlazeLine.value = f.H * 0.12; m.uniforms.uH.value = mes.H; m.uniforms.uHw.value = mes.H;
      m.uniforms.uLipIn.value = mes.lipIn; m.uniforms.uFond.value = mes.fond; m.uniforms.uDrip.value = 0.4;
      m.uniforms.uGlThin.value = lin(e.fin); m.uniforms.uGlThick.value = lin(e.epais); m.uniforms.uGlRaw.value = lin(e.cru);
      m.uniforms.uCtr.value.set(d[1], d[2]); var me = new T.Mesh(g.geo, m); me.position.set(d[1], 0, d[2]); me.rotation.y = i * 2.1; four.add(me); piecesFour.push(m);
    });

    // décor 3 : l'étagère de l'atelier
    var etag = new T.Group(); scene.add(etag);
    var boisCol = lin(opt.palette === 'tenmoku' ? '#5e4634' : '#8c7660');
    var autresEt = [];
    var mBois = mat(V_SIMPLE, F_BOIS, { uAutres: { value: autresEt }, uCol: { value: boisCol } });
    [0, 7.2, -7.2].forEach(function (y) {
      var pl = new T.Mesh(new T.BoxGeometry(52, 0.34, 4.6), mBois); pl.position.set(0, y - 0.17, -0.4); etag.add(pl);
    });
    [-9.5, 9.5].forEach(function (x) { [0].forEach(function (y) {
      var eq = new T.Mesh(new T.BoxGeometry(0.3, 1.4, 3.6), mBois); eq.position.set(x, y - 1.0, -0.8); etag.add(eq);
    }); });
    var surEtagere = [
      ['bol', -4.6, -0.6, 0.85, 'celadon'], ['vase', 4.4, -1.1, 0.78, 'tenmoku'], ['tasse', -7.6, 0.4, 0.95, 'cobalt'], ['jarre', 8.1, -0.3, 0.8, 'etain'],
      ['bouteille', -11.5, -0.8, 0.85, 'ocre'], ['bol', 12.2, 0.2, 0.7, 'cobalt'],
      ['vase', -3.0, -0.8, 0.9, 'etain', 7.2], ['tasse', 3.4, -0.3, 0.9, 'celadon', 7.2], ['bol', 6.6, -0.5, 0.8, 'tenmoku', 7.2], ['pichet', -6.5, -0.9, 0.85, 'ocre', 7.2],
      ['jarre', -2.8, -0.8, 0.85, 'ocre', -7.2], ['bol', 3.6, -0.5, 0.95, 'etain', -7.2]
    ];
    var piecesEt = [];
    surEtagere.forEach(function (d, i) {
      if (mobile && i > 9) return;
      var g = new Tournee(mobile ? 40 : 64), f = copie(FORMES[d[0]]);
      f.r = f.r.map(function (v) { return v * d[3]; }); f.H *= d[3] * (0.9 + 0.2 * rnd());
      var mes = g.maj(f), m = matTerre(5.3 + i * 1.37), e = EMAUX[d[4]];
      m.uniforms.uWet.value = 0; m.uniforms.uFired.value = 1; m.uniforms.uGlaze.value = 1; m.uniforms.uGlazeLine.value = f.H * (0.15 + 0.35 * rnd());
      m.uniforms.uH.value = mes.H; m.uniforms.uHw.value = mes.H + (d[5] || 0); m.uniforms.uLipIn.value = mes.lipIn; m.uniforms.uFond.value = mes.fond; m.uniforms.uDrip.value = 0.3 + 0.5 * rnd();
      m.uniforms.uGlThin.value = lin(e.fin); m.uniforms.uGlThick.value = lin(e.epais); m.uniforms.uGlRaw.value = lin(e.cru);
      m.uniforms.uCtr.value.set(d[1], d[2]); var me = new T.Mesh(g.geo, m); me.position.set(d[1], d[5] || 0, d[2]); me.rotation.y = rnd() * 6.28; etag.add(me);
      piecesEt.push(me);
      if (!d[5] && autresEt.length < 6) autresEt.push(new T.Vector4(d[1], d[2], mes.r0 * 1.0, mes.H));
    });
    while (autresEt.length < 6) autresEt.push(new T.Vector4(0, 0, 0, 0));

    // la poussière
    var nd = mobile ? 110 : 260, pp = new Float32Array(nd * 3), pd = new Float32Array(nd * 4);
    for (var i = 0; i < nd; i++) {
      pp[i * 3] = -7 + rnd() * 11; pp[i * 3 + 1] = -2 + rnd() * 9; pp[i * 3 + 2] = -4 + rnd() * 8;
      pd[i * 4] = rnd(); pd[i * 4 + 1] = rnd(); pd[i * 4 + 2] = rnd(); pd[i * 4 + 3] = rnd();
    }
    var gp = new T.BufferGeometry(); gp.setAttribute('position', new T.BufferAttribute(pp, 3)); gp.setAttribute('aD', new T.BufferAttribute(pd, 4));
    var mPous = new T.ShaderMaterial({ vertexShader: V_POUSSIERE, fragmentShader: F_POUSSIERE, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      uniforms: { uTime: U.uTime, uL: U.uL, uEch: { value: 600 }, uB: { value: new T.Vector3(-0.8, 2.6, 0.8) }, uCoul: { value: lin(amb.soleil).multiplyScalar(opt.palette === 'tenmoku' ? 0.9 : 0.55) }, uDust: { value: 1 } } });
    var pous = new T.Points(gp, mPous); pous.frustumCulled = false; scene.add(pous);

    /* ---------- état ---------- */
    var largeur = 1, hauteur = 1, foc = { x: 0.5, y: 0.5 }, cote = 1;
    var angle = 0, emailNom = 'celadon', tempsEmail = 9, forme = copie(FORMES.motte), mesures = null;
    var cible = new T.Vector3(), tmp = new T.Vector3(), dernier = performance.now(), lents = 0, horloge = 0;

    function taille(w, h) {
      largeur = w; hauteur = h;
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      appliquerFocus();
      mPous.uniforms.uEch.value = h * renderer.getPixelRatio() / (2 * Math.tan(cam.fov * Math.PI / 360));
    }
    function appliquerFocus() {
      cam.setViewOffset(largeur, hauteur, (0.5 - foc.x) * largeur, (0.5 - foc.y) * hauteur, largeur, hauteur);
      cam.updateProjectionMatrix();
    }
    function choisirEmail(nom, anim) {
      if (!EMAUX[nom]) return;
      if (nom !== emailNom || anim) tempsEmail = 0;
      emailNom = nom;
      var e = EMAUX[nom];
      mTerre.uniforms.uGlThin.value = lin(e.fin); mTerre.uniforms.uGlThick.value = lin(e.epais); mTerre.uniforms.uGlRaw.value = lin(e.cru);
    }

    /* Une image. e : az, el, dist, ty, fov, fx, fy, spin (tours/s), wet, glaze, fired, heat, lumpy, wobble, decor, dust, sun, shrink, ligne, forme */
    function image(e, dt) {
      var now = performance.now(); var vrai = now - dernier; dernier = now;
      // si la machine peine, on baisse la définition (jamais sous 1)
      if (vrai > 26 && vrai < 200) lents++; else if (lents > 0) lents -= 0.5;
      if (lents > 45 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() - 0.25)); taille(largeur, hauteur); lents = 0; }
      horloge += dt; U.uTime.value = horloge;
      if (Math.abs(e.fx - foc.x) > 1e-4 || Math.abs(e.fy - foc.y) > 1e-4) { foc.x = e.fx; foc.y = e.fy; appliquerFocus(); }
      if (cam.fov !== e.fov) { cam.fov = e.fov; appliquerFocus(); mPous.uniforms.uEch.value = hauteur * renderer.getPixelRatio() / (2 * Math.tan(cam.fov * Math.PI / 360)); }
      // caméra
      cible.set(0, e.ty, 0);
      var ce = Math.cos(e.el);
      cam.position.set(Math.sin(e.az) * ce * e.dist, e.ty + Math.sin(e.el) * e.dist, Math.cos(e.az) * ce * e.dist);
      cam.lookAt(cible);
      U.uCam.value.copy(cam.position);
      // décor
      tour.visible = e.decor === 'tour'; four.visible = e.decor === 'four'; etag.visible = e.decor === 'etagere';
      mur.visible = e.decor !== 'four';
      // lumière : le soleil tourne un peu avec l'heure (sun 0 matin, 1 fin d'après-midi) ; le four a sa propre lumière
      var s = e.sun || 0, L = U.uL.value;
      L.set(-0.78 + 0.25 * s, 0.56 - 0.2 * s, 0.42 + 0.2 * s).normalize();
      var soleil = lin(amb.soleil), h = e.heat || 0;
      U.uLc.value.copy(soleil).multiplyScalar(3.0 - 0.6 * s);
      U.uLc.value.x *= 1 + 0.12 * s; U.uLc.value.z *= 1 - 0.2 * s;
      U.uSky.value.copy(lin(amb.ciel)).multiplyScalar(0.55);
      U.uGnd.value.copy(lin(amb.sol)).multiplyScalar(0.5);
      if (e.decor === 'four') {
        var ouvert = e.ouvert || 0;
        L.set(-0.3, 0.85, 0.42).normalize();
        U.uLc.value.set(1.5, 1.22, 0.98).multiplyScalar(0.2 + 0.85 * ouvert);
        U.uSky.value.set(0.22, 0.2, 0.19).multiplyScalar(0.4 + 0.9 * ouvert);
        U.uGnd.value.set(0.16, 0.12, 0.09).multiplyScalar(0.4 + 0.8 * ouvert);
        U.uSky.value.x += h * 0.3; U.uSky.value.y += h * 0.06;
        U.uGnd.value.x += h * 0.25; U.uGnd.value.y += h * 0.05;
        renderer.setClearColor(0x120c08, 1);
      } else renderer.setClearColor(new T.Color(amb.mur), 1);
      U.uWin.value.set(L.x * 0.8, L.y * 1.1, L.z * 1.1).normalize();
      mur.material.uniforms.uPatch.value.x = 6.5 * cote; mur.material.uniforms.uPatch.value.y = 3.4 - s * 1.2;
      mur.material.uniforms.uSun.value = 1 - 0.3 * s;
      U.uExpo.value = (e.expo || 1);
      // la pièce
      angle += dt * (e.spin || 0) * Math.PI * 2;
      mPiece.rotation.y = -angle;
      gir.rotation.y = -angle;
      var wob = e.wobble || 0;
      mPiece.position.set(Math.cos(angle) * wob, 0, Math.sin(angle) * wob);
      var sc = 1 - 0.07 * (e.shrink || 0);
      mPiece.scale.setScalar(sc);
      mesures = piece.maj(e.forme);
      tempsEmail += dt;
      var anim = Math.min(1, tempsEmail / 2.2), am = anim * anim * (3 - 2 * anim);
      var u = mTerre.uniforms;
      u.uWet.value = e.wet; u.uFired.value = e.fired || 0; u.uHeat.value = h; u.uLumpy.value = e.lumpy || 0;
      u.uGlaze.value = (e.glaze || 0) * am; u.uGlazeLine.value = (e.ligne == null ? 0.18 : e.ligne) * mesures.H;
      u.uDrip.value = 0.75; u.uH.value = mesures.H; u.uHw.value = mesures.H * sc; u.uLipIn.value = mesures.lipIn; u.uFond.value = mesures.fond; u.uSc.value = sc;
      u.uTouch.value.y += ((e.touche || 0) - u.uTouch.value.y) * Math.min(1, dt * 10);
      if (e.toucheY != null) u.uTouch.value.x = e.toucheY;
      U.uPc.value.set(mesures.r0 * sc, mesures.rm * sc, mesures.H * sc, 1);
      gir.material.uniforms.uWet.value = Math.max(0.15, e.wet);
      paroi.material.uniforms.uHeat.value = h; fond.material.uniforms.uHeat.value = h; plaque.material.uniforms.uHeat.value = h;
      piecesFour.forEach(function (m) { m.uniforms.uHeat.value = h; m.uniforms.uFired.value = e.fired || 0; });
      mPous.uniforms.uDust.value = e.decor === 'four' ? 0 : (e.dust == null ? 1 : e.dust);
      mPous.uniforms.uB.value.set(foc.x < 0.5 ? 0.8 : -0.8, 2.6, 0.8);
      renderer.render(scene, cam);
    }

    /* Le doigt du visiteur : où tombe ce point de l'écran sur le profil de la pièce ? */
    function lirePoint(x, y) {
      if (!mesures) return null;
      var H = mesures.H;
      tmp.set(0, 0, 0).project(cam); var x0 = (tmp.x * 0.5 + 0.5) * largeur, y0 = (-tmp.y * 0.5 + 0.5) * hauteur;
      tmp.set(0, H, 0).project(cam); var y1 = (-tmp.y * 0.5 + 0.5) * hauteur;
      var droite = new T.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
      tmp.set(0, H * 0.5, 0).add(droite).project(cam); var x1 = (tmp.x * 0.5 + 0.5) * largeur;
      tmp.set(0, H * 0.5, 0).project(cam); var xm = (tmp.x * 0.5 + 0.5) * largeur;
      var ppu = Math.abs(x1 - xm) || 1;
      return { t: (y - y0) / (y1 - y0 || 1), r: Math.abs(x - xm) / ppu, ppu: ppu, ax: xm, haut: Math.min(y0, y1), bas: Math.max(y0, y1), H: H };
    }

    S3.taille = taille;
    S3.image = image;
    S3.lirePoint = lirePoint;
    S3.email = choisirEmail;
    S3.cote = function (c) { cote = c; };
    S3.emailNom = function () { return emailNom; };
    S3.ok = true;
    S3.renderer = renderer;
    return true;
  };
})();
