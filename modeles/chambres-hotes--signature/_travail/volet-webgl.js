  /* ---------- l'ouverture : un beau volet en gros plan, de la couleur de la maison, qui s'ouvre sur le site ----------
     C'est le chargement : les deux battants restent fermés le temps que la photo d'accueil et les polices soient prêtes,
     le loquet se lève, ils s'ouvrent, et derrière il y a le site. Rien d'autre.
     WebGL sans bibliothèque. La matière (planches de bois peint, veinage, coups de pinceau, usure légère, barres et
     écharpes, pentures et clous) est cuite une seule fois dans des textures ; à chaque image on ne calcule que la
     géométrie des battants, la lumière rasante qui glisse, le loquet, le jour entre les planches et l'ombre sur le site.
     (Le 06/12, un seul gros shader mettait 7 s à se compiler sous Windows : d'où la cuisson.) */
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var GL_BRUIT = [
    'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}',
    'float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}',
    'float fb2(vec2 p){return .67*vn(p)+.33*vn(p*2.03+7.1);}',
    'float sdBox(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}'
  ].join('\n');
  /* la cuisson, en deux programmes plus légers : 0 = hauteur (sur deux octets), ombre portée, occlusion ; 1 = couleur et fer */
  function fsCuit(mode) { return [
    'precision highp float;',
    'uniform vec2 uRes;uniform float uAsp,uNb,uHl,uHb;uniform vec3 uVol;',
    'const float BH=.07,EH=.058,PW=.019;float WL,LP,BAR;',
    GL_BRUIT,
    /* trois barres (haut, milieu, bas) et deux écharpes par battant, comme un vrai volet de maison */
    'float sdBars(vec2 q){vec2 b=vec2(WL*.5-.005,BH);return min(min(sdBox(q-vec2(WL*.5,BAR),b),sdBox(q-vec2(WL*.5,-BAR),b)),sdBox(q-vec2(WL*.5,0.),b));}',
    'vec2 EA(float k){return vec2(WL/uNb*.42,k*BAR+BH*.4);}vec2 EB(float k){return vec2(WL-WL/uNb*.42,(k+1.)*BAR-BH*.4);}',
    'float sdE1(vec2 q,float k){vec2 A=EA(k),B=EB(k);vec2 d=normalize(B-A);vec2 r=q-(A+B)*.5;float a=dot(r,d),c=dot(r,vec2(-d.y,d.x));return max(max(abs(c)-EH,abs(a)-length(B-A)*.5),abs(q.y-(k+.5)*BAR)-BAR*.5);}',
    'float sdEch(vec2 q){return min(sdE1(q,0.),sdE1(q,-1.));}',
    'float sdRaised(vec2 q){return min(sdBars(q),sdEch(q));}',
    /* les pentures : bande de fer forgé sur chaque barre, nœud de gond côté charnière, bout en disque, clous */
    'float sdIron(vec2 q){float s=1e3;for(int k=0;k<3;k++){float vb=k==0?BAR:(k==1?-BAR:0.);vec2 r=q-vec2(0.,vb);',
    ' float strap=sdBox(r-vec2(LP*.5,0.),vec2(LP*.5,PW*(1.-.22*clamp(r.x/LP,0.,1.))));float disc=length(r-vec2(LP+.01,0.))-.029;',
    ' float knuckle=sdBox(r-vec2(.01,0.),vec2(.014,.036))-.004;s=min(s,min(min(strap,disc),knuckle));}return s;}',
    'float nails(vec2 q){float m=0.;for(int k=0;k<3;k++){float vb=k==0?BAR:(k==1?-BAR:0.);for(int j=0;j<4;j++){float x=j==0?.055:(j==1?LP*.4:(j==2?LP*.74:LP+.01));',
    ' float d=length(q-vec2(x,vb));m=max(m,1.-smoothstep(.0,.0068,d));}}return m;}',
    /* le mentonnet du loquet, sur le battant gauche (coordonnées du volet fermé) */
    'float sdCatch(vec2 x){return sdBox(x-vec2(-.074,.182),vec2(.012,.03))-.003;}',
    'void main(){vec2 f=gl_FragCoord.xy/uRes;float side=f.x<.5?-1.:1.;',
    ' WL=uAsp-.0028;LP=min(WL*.72,.95);BAR=uHl*.74;float bw=WL/uNb;',
    ' vec2 q=vec2((f.x*2.-(side>0.?1.:0.))*WL,(f.y*2.-1.)*uHb);vec2 x=vec2(side*(uAsp-q.x),q.y);',
    ' float bi=floor(q.x/bw);float bu=q.x-bi*bw;float dj=bi<.5?bw-bu:min(bu,bw-bu);',
    ' float sr=sdRaised(q);float si=sdIron(q);float scc=sdCatch(x);',
  ].concat(mode ? [
    /* la couleur : la peinture de la maison, ses nuances, l'usure légère (éclats sur les arêtes et en bas) */
    '  float iron=max(1.-smoothstep(-.001,.0015,si),1.-smoothstep(-.001,.0015,scc));',
    '  vec3 vol=pow(uVol,vec3(2.2));',
    '  float mott=fbm(q*vec2(2.1,1.3)+side*4.1);float big=fb2(q*vec2(.7,.5)+side*9.);',
    '  vec3 alb=vol*1.8*(.9+.2*mott)*(.95+.1*h21(vec2(bi+(sr<0.?9.:0.),side*3.)));',
    '  alb=mix(alb,alb*vec3(1.1,1.08,1.02)+vec3(.01,.009,.007),.5*smoothstep(.45,.75,big));',
    '  float ringc=.5+.5*sin((bu+.03*fb2(vec2(q.y*1.3,bi*3.7)))*250.+bi*5.);float strk=vn(vec2(bu*80.,q.y*1.6+bi*5.));',
    '  if(sr>0.)alb*=(.97+.06*ringc)*(.95+.1*strk);',
    '  vec2 sg=sr>0.?vec2(q.x*34.,q.y*6.):vec2(q.x*9.,q.y*30.);float n1=fbm(sg+side*3.3)+.35*(vn(sg*6.)-.5);',
    '  float eR=1.-smoothstep(0.,.008,min(abs(sr),min(q.x,WL-q.x)));float eJ=1.-smoothstep(0.,.004,dj);float eB=smoothstep(-.6,-1.25,q.y);',
    '  float wn=n1-.05+.25*max(max(eR,.5*eJ),eB);',
    '  float w2=smoothstep(.775,.785,wn)*(1.-iron);float w1=smoothstep(.75,.76,wn)*(1.-w2)*(1.-iron);',
    '  vec3 under=vec3(.62,.6,.53)*vol/max(max(vol.r,vol.g),max(vol.b,.01))*.15+vec3(.5,.48,.43);vec3 wood=vec3(.3,.27,.23)*(.7+.6*fb2(vec2(bu*70.,q.y*4.)));',
    '  alb=mix(alb,under,w1*.7);alb=mix(alb,wood,w2);',
    '  alb*=.5+.5*smoothstep(0.,.005,dj+step(sr,0.));',
    '  vec3 ironC=vec3(.045,.042,.04)*(.75+.5*fb2(q*45.))+vec3(.03,.012,0.)*smoothstep(.55,.8,fb2(q*14.+2.));alb=mix(alb,ironC,iron);',
    '  gl_FragColor=vec4(pow(clamp(alb,0.,1.),vec3(1./2.2)),max(iron,.5*step(sr,0.)));'
  ] : [
    /* la hauteur : planches un peu creusées, rainures, veinage et coups de pinceau, reliefs, fer martelé */
    '  float h=-.0034*(1.-smoothstep(0.,.0055,dj));float cu=bu/bw*2.-1.;h-=.0022*cu*cu;',
    '  float pr=smoothstep(0.,.0065,-sr);h=h*(1.-pr)+.02*pr;',
    '  float ring=sin((bu+.03*fbm(vec2(q.y*1.3,bi*3.7)))*250.+bi*5.);',
    '  if(sr>0.)h+=.00017*ring+.00034*(vn(vec2(bu*300.,q.y*4.+bi*11.))-.5)+.00055*(vn(vec2(bu*80.,q.y*1.6+bi*5.))-.5)+.0001*(vn(vec2(bu*900.,q.y*14.))-.5);',
    '  else{float isB=step(sdBars(q),sdEch(q)+.0001);float k=q.y>0.?0.:-1.;vec2 A=EA(k);vec2 d=normalize(EB(k)-A);vec2 st=isB>.5?vec2(q.x,q.y-BAR*floor(q.y/BAR+.5)):vec2(dot(q-A,d),dot(q-A,vec2(-d.y,d.x)));',
    '   h+=pr*(.00034*(vn(vec2(st.x*4.+3.,st.y*300.))-.5)+.0005*(vn(vec2(st.x*1.6,st.y*80.+isB*7.))-.5)+.00016*sin((st.y+.02*fbm(vec2(st.x*1.2,isB*4.)))*250.));}',
    '  float ed=min(q.x,WL-q.x);h-=.007*(1.-smoothstep(0.,.0055,ed));',
    '  h=max(h,.02*step(si,.006)+.0055*sqrt(clamp(-si/.0035,0.,1.))+.0025*nails(q)+.0004*step(si,0.)*vn(q*420.));',
    '  h=max(h,.006*step(scc,.004)+.003*sqrt(clamp(-scc/.003,0.,1.)));',
    '  float hn=clamp((h+.012)/.045,0.,1.)*255.;',
    /* les ombres portées par les reliefs sous la lumière rasante (venue d'en haut à gauche) */
    '  vec2 Ls=vec2(side<0.?-.86:.86,.5);vec2 Lx=vec2(-.86,.5);float sh=1.;',
    '  if(sr>0.)sh*=mix(1.,.22,1.-smoothstep(-.004,.007,sdRaised(q+Ls*.04)));',
    '  if(si>0.)sh*=mix(1.,.35,1.-smoothstep(-.003,.004,sdIron(q+Ls*.011)));',
    '  if(scc>0.)sh*=mix(1.,.45,1.-smoothstep(-.003,.004,sdCatch(x+Lx*.01)));',
    '  float ao=1.;if(sr>0.)ao*=.55+.45*smoothstep(0.,.03,sr);ao*=.6+.4*smoothstep(0.,.007,dj+step(sr,0.));',
    '  gl_FragColor=vec4(floor(hn)/255.,fract(hn),sh,ao);'
  ]).concat(['}']).join(String.fromCharCode(10)); }
  /* des hauteurs aux normales (une passe légère) */
  var FS_NORM = [
    'precision highp float;',
    'uniform sampler2D uT;uniform vec2 uRes;uniform float uWL,uHb;',
    'float H(vec2 f){vec4 t=texture2D(uT,f);return (t.r+t.g/255.)*.045-.012;}',
    'void main(){vec2 f=gl_FragCoord.xy/uRes;vec2 px=1./uRes;float lo=f.x<.5?.5*px.x:.5+.5*px.x,hi=f.x<.5?.5-.5*px.x:1.-.5*px.x;',
    ' float a=H(vec2(clamp(f.x-px.x,lo,hi),f.y)),b=H(vec2(clamp(f.x+px.x,lo,hi),f.y)),c=H(vec2(f.x,max(f.y-px.y,.5*px.y))),d=H(vec2(f.x,min(f.y+px.y,1.-.5*px.y)));',
    ' float du=2.*uWL/uRes.x,dv=2.*uHb/uRes.y;vec3 n=normalize(vec3(-(b-a)/(2.*du),-(d-c)/(2.*dv),1.));',
    ' vec4 t=texture2D(uT,f);gl_FragColor=vec4(n.xy*.5+.5,t.b,t.a);}'
  ].join('\n');
  /* chaque image : les deux battants qui pivotent sur leurs gonds, la lumière, le loquet, le jour, l'ombre */
  var FS_IMG = [
    'precision highp float;',
    'uniform sampler2D uA,uN;uniform vec2 uRes;uniform float uAsp,uTan,uPhiL,uPhiR,uLatch,uO,uT,uSweep,uNb,uXeL,uXeR,uHl,uHb,uS;',
    'float WL;',
    GL_BRUIT,
    'float sdLatch(vec2 x){x/=uS;vec2 P=vec2(.09,.17);vec2 d=vec2(-cos(uLatch),sin(uLatch));vec2 r=x-P;float al=dot(r,d),ac=dot(r,vec2(-d.y,d.x));',
    ' float arm=max(abs(ac)-.0105,abs(al-.088)-.088);float knob=length(r-d*.178)-.016;float plate=length(r)-.027;return min(min(arm,knob),plate)*uS;}',
    /* un battant : charnière en x = side*asp, plan du volet fermé à z = 1/uTan ; renvoie t, u (depuis la charnière), v */
    'vec3 battant(vec3 rd,float side,float phi,out vec3 dir,out vec3 n){float Dc=1./uTan;vec3 hp=vec3(side*uAsp,0.,Dc);',
    ' dir=vec3(-side*cos(phi),0.,sin(phi));n=vec3(-side*sin(phi),0.,-cos(phi));float dn=dot(rd,n);if(abs(dn)<1e-5)return vec3(-1.);',
    ' float t=dot(hp,n)/dn;if(t<=0.)return vec3(-1.);vec3 p=rd*t;float u=dot(p-hp,dir);if(u<-.002||u>WL+.004||abs(p.y)>uHl+.05)return vec3(-1.);return vec3(t,u,p.y);}',
    'void main(){vec2 fc=gl_FragCoord.xy;vec2 sc=(fc-.5*uRes)/(.5*uRes.y);vec3 rd=normalize(vec3(sc*uTan,1.));',
    ' WL=uAsp-.0028;float bw=WL/uNb;',
    ' vec3 dL,nL,dR,nR;vec3 a=battant(rd,-1.,uPhiL,dL,nL);vec3 b=battant(rd,1.,uPhiR,dR,nR);',
    ' float side=0.;vec3 hh=vec3(-1.);vec3 dir=vec3(0.),n=vec3(0.);',
    ' if(a.x>0.){hh=a;side=-1.;dir=dL;n=nL;}if(b.x>0.&&(side==0.||b.x<hh.x)){hh=b;side=1.;dir=dR;n=nR;}',
    ' float gr=h21(fc+fract(uT*7.3)*91.)-.5;',
    /* derrière : un éclair de jour au tout début, puis une ombre légère qui suit le bord des battants */
    ' float gA=1.-smoothstep(0.,.1,uO);',
    ' float dLx=max(sc.x-uXeL,0.),dRx=max(uXeR-sc.x,0.);float sA=(.34*exp(-dLx/.15)+.34*exp(-dRx/.15))*pow(1.-uO,.6)+.12*(1.-smoothstep(.1,.8,uO));sA=clamp(sA,0.,.6);',
    ' vec4 bg=vec4(vec3(1.,.95,.86)*gA+vec3(.03,.02,.01)*sA*(1.-gA),gA+sA*(1.-gA));',
    ' if(side==0.){gl_FragColor=bg;return;}',
    ' float fp=hh.x*2.*uTan/uRes.y;',
    ' vec2 q=vec2(hh.y,hh.z);vec2 x=vec2(side*(uAsp-q.x),q.y);',
    ' float cov=clamp((WL-q.x)/max(fp,1e-5)+.5,0.,1.);',
    ' vec2 f=vec2((side<0.?0.:.5)+clamp(q.x/WL,.001,.999)*.5,clamp(q.y/uHb*.5+.5,.0005,.9995));',
    ' vec4 TA=texture2D(uA,f);vec4 TN=texture2D(uN,f);',
    ' vec3 alb=pow(TA.rgb,vec3(2.2));float iron=smoothstep(.62,.95,TA.a);float plan=1.-step(.2,TA.a);vec2 nxy=TN.xy*2.-1.;vec3 Nl=vec3(nxy,sqrt(max(1.-dot(nxy,nxy),.05)));float sh=TN.b,ao=TN.a;',
    /* le loquet, qui se lève avant l'ouverture */
    ' float sl=sdLatch(x);',
    ' if(sl<.004){float e=.0008;vec2 g=vec2(sdLatch(x+vec2(e,0.))-sl,sdLatch(x+vec2(0.,e))-sl)/e;float m=1.-smoothstep(-.001,.0015,sl);',
    '  vec3 Nk=normalize(vec3(vec2(-side*g.x,g.y)*2.4*(1.-smoothstep(0.,.0032,-sl)),1.));',
    '  alb=mix(alb,vec3(.045,.042,.04)*(.8+.4*vn(x*900.)),m);Nl=normalize(mix(Nl,Nk,m));iron=max(iron,m);}',
    ' else sh*=mix(1.,.35,1.-smoothstep(-.003,.004,sdLatch(x+vec2(-.86,.5)*.018)));',
    ' vec3 N=normalize(dir*Nl.x+vec3(0.,1.,0.)*Nl.y+n*Nl.z);if(dot(N,rd)>0.)N=-N;',
    /* la lumière rasante qui glisse, avec l'ombre d'un feuillage qui bouge à peine */
    ' vec3 L=normalize(vec3(-.86,.56-.2*uSweep,-.27));vec3 V=-rd;',
    ' float s=sc.x*.86+sc.y*.34;float c=mix(-uAsp*.35-.25,uAsp+.7,uSweep);float sun=smoothstep(c+.16,c-.16,s);',
    ' float dap=smoothstep(.42,.53,fbm(sc*vec2(3.1,2.4)+vec2(uT*.05,-uT*.03)+3.)+.05*vn(sc*14.));sun*=.7+.3*dap;',
    ' float dif=max(dot(N,L),0.);vec3 sunC=vec3(1.85,1.62,1.25);vec3 amb=vec3(.16,.175,.2)*(.85+.15*N.y);',
    ' vec3 Hh=normalize(L+V);float spP=pow(max(dot(N,Hh),0.),mix(24.,20.,iron))*mix(.09,.4,iron);',
    ' vec3 col=alb*(amb*ao+sunC*dif*sun*sh)+sunC*spP*sun*sh+amb*pow(max(dot(N,normalize(V+vec3(0.,.6,0.))),0.),30.)*mix(.04,.25,iron);',
    /* le jour qui passe entre quelques planches et au milieu, tant que c'est fermé */
    ' float closed=1.-smoothstep(0.,.2,uO);float bi=floor(q.x/bw);float bu=q.x-bi*bw;',
    ' float lk=(bi>.5&&plan>.5)?(1.-smoothstep(.0003,.0003+fp,min(bu,bw-bu)))*smoothstep(.72,.86,vn(vec2(bi*7.1+side*3.,q.y*4.5)))*step(.97,ao):0.;',
    ' col=mix(col,vec3(1.5,1.25,.9),lk*closed);',
    ' float fe=WL-q.x;col+=vec3(1.,.78,.5)*(.5*exp(-fe/.009)+.1*exp(-fe/.06))*closed*(1.-iron*.6);',
    ' col=col/(1.+.18*col);col=pow(col,vec3(1./2.2));',
    ' vec2 vg=fc/uRes-.5;col*=1.-.32*dot(vg,vg);col+=gr*.035;',
    ' gl_FragColor=vec4(col*cov+bg.rgb*(1.-cov),cov+bg.a*(1.-cov));}'
  ].join('\n');

  function couleurV() {
    var v = getComputedStyle(H).getPropertyValue('--v').trim();
    var m = /^#([0-9a-f]{6})$/i.exec(v);
    return m ? [parseInt(m[1].slice(0, 2), 16) / 255, parseInt(m[1].slice(2, 4), 16) / 255, parseInt(m[1].slice(4, 6), 16) / 255] : [.18, .35, .26];
  }
  function puiss2(n, a, b) { var p = a; while (p < n && p < b) p *= 2; return p; }
  function ouverture() {
    var ov = D.createElement('div'); ov.className = 'ouverture'; ov.setAttribute('aria-hidden', 'true');
    ov.innerHTML = '<canvas></canvas><div class="bat g"></div><div class="bat d"></div>';
    D.body.appendChild(ov);
    var cv = $('canvas', ov), batG = $('.bat.g', ov), batD = $('.bat.d', ov);
    var gl = null, ext = null, progs = null, U = {}, cuit = false, glPret = null;
    try { gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: FIGE != null }); } catch (x) {}
    function programme(fs) {
      var p = gl.createProgram(), v = gl.createShader(gl.VERTEX_SHADER), f = gl.createShader(gl.FRAGMENT_SHADER);
      gl.shaderSource(v, VS); gl.compileShader(v); gl.shaderSource(f, fs); gl.compileShader(f);
      gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p);
      return { p: p, f: f };
    }
    function verifie(o) {
      if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(o.f) || gl.getProgramInfoLog(o.p));
      return o.p;
    }
    if (gl) {
      try {
        ext = gl.getExtension('KHR_parallel_shader_compile');   /* la compilation ne bloque pas la page */
        progs = [programme(fsCuit(0)), programme(fsCuit(1)), programme(FS_NORM), programme(FS_IMG)];
        var bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      } catch (x) { gl = null; }
    }
    if (gl) ov.classList.add('gl');
    var VOL = couleurV();
    var px = 0, py = 0, asp = 1, tan = .6, nb = 3, hl = 1.1, hb = 1.1, ech = 1, phiFin = 2, tw = 1024, th = 2048;
    function taille() {
      var w = W.innerWidth, h = W.innerHeight;
      var k = Math.min(Math.min(W.devicePixelRatio || 1, w < 700 ? 2 : 1.5), Math.sqrt(1800000 / (w * h)));
      px = Math.round(w * k); py = Math.round(h * k); cv.width = px; cv.height = py;
      asp = w / h; tan = Math.min(.62, .8 / asp);
      ech = clamp(asp / 1, 1, 1.7);                          /* sur un écran large, le volet est vu de plus près */
      hl = Math.max(1.08, asp / .45); hb = Math.min(hl + .05, 1.9);
      nb = clamp(Math.round((asp / ech - .003) / .19), 3, 5);
      phiFin = Math.PI / 2 + Math.atan(asp * tan) + .3;      /* assez pour que les battants sortent entièrement du cadre */
    }
    taille();
    var tmax = gl ? Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048, 4096) : 2048;
    tw = puiss2((asp - .003) * py, 512, Math.min(2048, tmax)); th = puiss2(hb * py, 512, Math.min(2048, tmax));
    function attrib(p) { var lp = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0); }
    function tex(mip) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR : gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mip ? gl.LINEAR : gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    }
    function dans(t, p) {
      var fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.viewport(0, 0, tw, th); gl.useProgram(p); attrib(p);
      return fb;
    }
    function mipmap(t) {
      gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    }
    var TA = null, TN = null, T1 = null, fbs = [];
    /* la cuisson de la matière, une fois les programmes prêts */
    function cuire() {
      var pc = verifie(progs[0]), pk = verifie(progs[1]), pn = verifie(progs[2]), pi = verifie(progs[3]);
      var u = function (p, k) { return gl.getUniformLocation(p, k); };
      T1 = tex(false); TA = tex(true); TN = tex(true);
      fbs.push(dans(T1, pc));
      gl.uniform2f(u(pc, 'uRes'), tw, th); gl.uniform1f(u(pc, 'uAsp'), asp / ech); gl.uniform1f(u(pc, 'uNb'), nb); gl.uniform1f(u(pc, 'uHl'), hl / ech); gl.uniform1f(u(pc, 'uHb'), hb / ech);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      fbs.push(dans(TA, pk));
      gl.uniform2f(u(pk, 'uRes'), tw, th); gl.uniform1f(u(pk, 'uAsp'), asp / ech); gl.uniform1f(u(pk, 'uNb'), nb); gl.uniform1f(u(pk, 'uHl'), hl / ech); gl.uniform1f(u(pk, 'uHb'), hb / ech);
      gl.uniform3f(u(pk, 'uVol'), VOL[0], VOL[1], VOL[2]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      fbs.push(dans(TN, pn));
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T1);
      gl.uniform1i(u(pn, 'uT'), 0); gl.uniform2f(u(pn, 'uRes'), tw, th); gl.uniform1f(u(pn, 'uWL'), (asp - .0028) / ech); gl.uniform1f(u(pn, 'uHb'), hb / ech);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      mipmap(TA); mipmap(TN);
      gl.deleteTexture(T1); T1 = null;
      gl.useProgram(pi); attrib(pi);
      ['uA', 'uN', 'uRes', 'uAsp', 'uTan', 'uPhiL', 'uPhiR', 'uLatch', 'uO', 'uT', 'uSweep', 'uNb', 'uXeL', 'uXeR', 'uHl', 'uHb', 'uS'].forEach(function (k) { U[k] = u(pi, k); });
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TA); gl.uniform1i(U.uA, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TN); gl.uniform1i(U.uN, 1);
      cuit = true;
    }
    function programmesPrets() {
      if (!ext) return true;
      return progs.every(function (o) { return gl.getProgramParameter(o.p, ext.COMPLETION_STATUS_KHR); });
    }
    function sansGL(raison) {
      if (raison && W.console) console.warn('ouverture sans WebGL : ' + raison);
      gl = null; ov.classList.remove('gl'); ov.classList.add('pret');
    }
    /* le bord libre d'un battant, projeté sur l'écran (sert à l'ombre qu'il pose sur le site) */
    function bord(side, phi) {
      var Dc = 1 / tan, WL = asp - .0028;
      var fx = side * asp - side * Math.cos(phi) * WL, fz = Dc + Math.sin(phi) * WL;
      return fx / Math.max(fz, .05) * Dc;
    }
    /* le temps : au moins 0,75 s fermé (et 0,5 s de volet visible), jamais plus de 1,5 s ; puis 0,3 s de loquet et 1,2 s d'ouverture */
    var MIN = .75, MAX = 1.5, VU = .5, LEVE = .3, DUR = 1.2;
    var t0 = performance.now(), pret = false, tOuv = null, fini = false, parti = false;
    var imgA = $('.page.active .heros .h-ph img');
    Promise.all([prets, imgA && imgA.decode ? imgA.decode().catch(function () {}) : null]).then(function () { pret = true; });
    function etat(t) {
      if (FIGE != null) {
        var f = clamp(+FIGE, 0, 1);
        return { latch: f > 0 ? 1.25 : 0, eL: f, eR: f, sweep: .55, t: 2 };
      }
      var vu = glPret == null ? (gl ? 9 : 0) : glPret;
      if (tOuv == null && ((pret && t >= MIN && t >= vu + VU) || t >= MAX)) tOuv = t;
      var k = tOuv == null ? -1 : t - tOuv;
      return { latch: k < 0 ? 0 : 1.25 * doux(k / LEVE), eL: k < 0 ? 0 : doux((k - .16) / DUR), eR: k < 0 ? 0 : doux((k - .23) / DUR), sweep: clamp(.15 + (t - (glPret || 0)) * .3, 0, 1), t: t };
    }
    function dessine(t) {
      if (gl && !cuit) {
        if (programmesPrets()) { try { cuire(); glPret = t; } catch (x) { sansGL(x.message); } }
        else if (t > 1 && FIGE == null) sansGL();           /* trop lent à préparer : on ouvre en CSS */
      }
      var s = etat(t);
      var pL = s.eL * phiFin, pR = s.eR * phiFin, o = (s.eL + s.eR) / 2;
      if (gl && cuit) {
        gl.viewport(0, 0, px, py);
        gl.uniform2f(U.uRes, px, py); gl.uniform1f(U.uAsp, asp); gl.uniform1f(U.uTan, tan); gl.uniform1f(U.uNb, nb); gl.uniform1f(U.uHl, hl); gl.uniform1f(U.uHb, hb); gl.uniform1f(U.uS, ech);
        gl.uniform1f(U.uPhiL, pL); gl.uniform1f(U.uPhiR, pR); gl.uniform1f(U.uLatch, s.latch); gl.uniform1f(U.uO, o);
        gl.uniform1f(U.uT, s.t); gl.uniform1f(U.uSweep, s.sweep);
        gl.uniform1f(U.uXeL, bord(-1, pL)); gl.uniform1f(U.uXeR, bord(1, pR));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (!ov.classList.contains('pret')) ov.classList.add('pret');
      } else if (!gl) {
        /* sans WebGL : deux battants en CSS, qui pivotent sur leurs gonds */
        batG.style.transform = 'rotateY(' + (pL * 57.3).toFixed(2) + 'deg)';
        batD.style.transform = 'rotateY(' + (-pR * 57.3).toFixed(2) + 'deg)';
      }
      if (!parti && o > .16) { parti = true; depart(true); }
      return o;
    }
    if (FIGE != null) {
      (function fige() { dessine(0); if (gl && !cuit) W.requestAnimationFrame(fige); else if (gl) dessine(0); })();
      return;
    }
    function boucle(now) {
      if (fini) return;
      var o = dessine((now - t0) / 1000 / LENT);
      if (o >= 1) { termine(); return; }
      W.requestAnimationFrame(boucle);
    }
    W.requestAnimationFrame(boucle);
    /* un toucher ou une touche : on n'attend plus, les volets s'ouvrent tout de suite */
    function presse() { pret = true; VU = 0; MIN = 0; }
    ov.addEventListener('pointerdown', presse);
    W.addEventListener('keydown', function k(ev) { if (ev.key === 'Escape' || ev.key === 'Enter' || ev.key === ' ') { presse(); W.removeEventListener('keydown', k); } });
    function retaille() { var a0 = asp; taille(); if (Math.abs(asp - a0) > .02 && cuit) { sansGL(); } }
    W.addEventListener('resize', retaille);
    function termine() {
      fini = true; W.removeEventListener('resize', retaille);
      H.classList.remove('ouverture-active');
      if (!parti) depart(true);
      if (gl) {
        [TA, TN].forEach(function (t) { if (t) gl.deleteTexture(t); });
        fbs.forEach(function (f) { gl.deleteFramebuffer(f); });
        var lc = gl.getExtension('WEBGL_lose_context'); if (lc) lc.loseContext();
      }
      ov.remove();
    }
  }
