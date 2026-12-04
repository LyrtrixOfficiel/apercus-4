// La plaque de l'accueil : une dalle de granit poli, où le nom se grave puis se dore.
// WebGL 1, sans bibliothèque. Le relief des lettres est calculé depuis un canevas 2D (texte flouté = creux en V),
// la lumière suit la souris (ou tourne doucement au téléphone), le granit est une vraie photo.
// En cas d'échec (pas de WebGL), la plaque passe en version simple (.repli).
(function () {
  const plaque = document.querySelector('.plaque');
  if (!plaque) return;
  const canvas = plaque.querySelector('canvas');
  const repli = () => { plaque.classList.add('repli', 'prete'); };
  let gl;
  try { gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false }); } catch (e) {}
  if (!gl) return repli();

  const VS = 'attribute vec2 p; varying vec2 v; void main(){ v = p*0.5+0.5; gl_Position = vec4(p,0.,1.); }';
  const FS = `
precision highp float;
varying vec2 v;
uniform sampler2D uG, uH;
uniform vec2 uRes, uL, uGS, uGO;
uniform float uT, uGrave, uDore, uDefile, uTel;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float bruit(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
// avancement de la gravure, de gauche à droite, au bord légèrement irrégulier
float avance(vec2 uv, float t){ float n = bruit(uv*vec2(14.,40.))*0.025; return smoothstep(t+0.004, t-0.02, uv.x + n - 0.02); }
// une cellule de cristal : sa luminosité est tirée au hasard (beaucoup de sombres, quelques clairs)
float cristaux(vec2 p){
  vec2 i = floor(p), f = fract(p); float dmin = 9.; vec2 id = i;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(float(x), float(y)); vec2 r = o + vec2(hash(i + o), hash(i + o + 17.)) - f;
    float d = dot(r, r); if (d < dmin) { dmin = d; id = i + o; }
  }
  float h = hash(id * 1.7 + 3.1);
  float b = h < 0.86 ? 0.025 + h * 0.035 : h < 0.965 ? 0.1 + (h - 0.86) * 1.1 : 0.36 + (h - 0.965) * 8.0;
  return b * (0.8 + 0.4 * hash(id + 9.));
}
float creux(vec2 uv){ return texture2D(uH, uv).r * avance(uv, uGrave); }
void main(){
  vec2 uv = v; vec2 px = 1.0 / uRes;
  vec2 tuv = vec2(uv.x, 1.0 - uv.y);
  float h  = creux(tuv);
  float hx = creux(tuv + vec2(px.x*1.5, 0.)) - creux(tuv - vec2(px.x*1.5, 0.));
  float hy = creux(tuv - vec2(0., px.y*1.5)) - creux(tuv + vec2(0., px.y*1.5));
  float lettre = texture2D(uH, tuv).g * avance(tuv, uGrave);
  vec3 n = normalize(vec3(hx * 9.0, hy * 9.0, 1.0));
  float asp = uRes.x / uRes.y;
  // granit noir moucheté, calculé : des cristaux (cellules) sombres, gris et quelques clairs, sur deux échelles,
  // mêlé à la vraie photo de granit pour l'irrégularité. Grain fin et sans répétition visible.
  vec2 q = vec2(uv.x * asp, uv.y + uDefile * 0.12) * uGS.x;
  vec3 g = vec3(cristaux(q * 190.) * 0.7 + cristaux(q * 420. + 7.) * 0.45);
  vec2 puv = vec2(uv.x * asp * 0.5, uv.y * 0.5 + uDefile * 0.06) * 0.62 + 0.18;
  vec3 photo = texture2D(uG, puv).rgb;
  g = mix(g, pow(photo, vec3(1.8)) * 0.55, 0.2) + vec3(0.010, 0.009, 0.008);
  g *= 0.85 + 0.3 * bruit(q * 3.);
  vec3 pos = vec3((uv.x - 0.5) * asp, uv.y - 0.5, 0.);
  vec3 lum = vec3((uL.x - 0.5) * asp, uL.y - 0.5, 0.55);
  vec3 L = normalize(lum - pos);
  vec3 V = vec3(0., 0., 1.);
  vec3 R = reflect(-L, n);
  float diff = max(dot(n, L), 0.);
  float d = length(lum.xy - pos.xy);
  // poli miroir : une tache vive et un halo large autour de la lumière
  float spec = pow(max(R.z, 0.), 70.) * 0.38 + pow(max(R.z, 0.), 12.) * 0.06;
  float halo = exp(-d * d * 2.6) * 0.10;
  // reflet d'une fenêtre lointaine qui traverse lentement la dalle
  float bande = smoothstep(0.16, 0.0, abs((uv.x * 0.8 + uv.y * 0.6) - 0.15 - fract(uT * 0.018) * 1.8)) * 0.05;
  vec3 col = g * (0.62 + 0.38 * diff) + vec3(1.0, 0.93, 0.82) * (spec + halo) + bande;
  // dans la lettre : la pierre taillée (mate et claire), puis la feuille d'or
  vec3 taille = vec3(0.52, 0.51, 0.49) * (0.35 + 0.75 * diff) + g * 0.25;
  float or_ = smoothstep(uDore + 0.03, uDore - 0.05, tuv.x + bruit(tuv * 30.) * 0.02);
  vec3 orBase = mix(vec3(0.55, 0.40, 0.18), vec3(0.93, 0.79, 0.50), 0.55 + 0.45 * diff);
  float orSpec = pow(max(R.z, 0.), 26.);
  vec3 dorure = orBase * (0.45 + 0.75 * diff) + vec3(1.0, 0.9, 0.65) * orSpec * 1.1 + vec3(0.9, 0.72, 0.4) * halo * 2.0;
  vec3 creuse = mix(taille, dorure, or_);
  col = mix(col, creuse, lettre);
  // l'étincelle du ciseau au front de gravure
  float front = exp(-pow((tuv.x - uGrave) * 140., 2.)) * texture2D(uH, tuv).g;
  float scint = step(0.86, hash(floor(tuv * uRes / 3.) + floor(uT * 24.)));
  col += vec3(1.0, 0.85, 0.55) * front * (0.6 + scint * 1.6) * step(uGrave, 1.05) * step(0.01, uGrave);
  // vignette et grain
  float vig = smoothstep(1.25, 0.25, length((uv - vec2(0.5, 0.52)) * vec2(asp * 0.75, 1.0)));
  col *= mix(0.35, 1.0, vig);
  col += (hash(uv * uRes + uT) - 0.5) * 0.018;
  gl_FragColor = vec4(col, 1.0);
}`;

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) { console.warn(e); return repli(); }
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const ap = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['uG', 'uH', 'uRes', 'uL', 'uGS', 'uGO', 'uT', 'uGrave', 'uDore', 'uDefile', 'uTel'].forEach((k) => U[k] = gl.getUniformLocation(prog, k));
  const tex = (unit) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const tG = tex(0), tH = tex(1);
  gl.uniform1i(U.uG, 0); gl.uniform1i(U.uH, 1);

  let W = 0, H = 0, imgG = null, dpr = 1;
  const tel = () => innerWidth < 760;

  // relief des lettres : G = lettre nette, R = creux (flou dans la lettre, plus profond au centre du trait)
  function relief() {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const lignes = tel() ? ["L'AVENIR", "D'ALSACE"] : ["L'AVENIR D'ALSACE"];
    const police = (t) => `500 ${t}px "Cormorant Garamond", Georgia, serif`;
    let taille = H * (tel() ? 0.13 : 0.2);
    x.font = police(taille);
    const esp = 0.08;
    const largeur = (s) => { let w = 0; for (const ch of s) w += x.measureText(ch).width + taille * esp; return w - taille * esp; };
    const maxW = W * (tel() ? 0.86 : 0.84);
    const plus = Math.max(...lignes.map(largeur));
    if (plus > maxW) { taille *= maxW / plus; x.font = police(taille); }
    const interligne = taille * 1.02;
    const centre = H * (tel() ? 0.43 : 0.45);
    const y0 = centre - (lignes.length - 1) * interligne / 2 + taille * 0.33;
    lignes.forEach((l, i) => {
      let cx = W / 2 - largeur(l) / 2;
      for (const ch of l) { const w = x.measureText(ch).width; x.textAlign = 'left'; x.fillText(ch, cx, y0 + i * interligne); cx += w + taille * esp; }
    });
    // filet sous le nom
    const fy = y0 + (lignes.length - 1) * interligne + taille * 0.36;
    x.fillRect(W / 2 - taille * 0.9, fy, taille * 1.8, Math.max(2, taille * 0.018));
    const net = x.getImageData(0, 0, W, H).data;
    const f = document.createElement('canvas'); f.width = W; f.height = H;
    const y = f.getContext('2d'); y.filter = `blur(${Math.max(1.5, taille * 0.022)}px)`; y.drawImage(c, 0, 0);
    const flou = y.getImageData(0, 0, W, H).data;
    const out = new Uint8Array(W * H * 4);
    for (let i = 0; i < W * H * 4; i += 4) { const a = net[i] / 255; out[i] = flou[i] * a; out[i + 1] = net[i]; out[i + 3] = 255; }
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tH);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, out);
  }
  function couvrir() {
    // une répétition de la photo pour environ 760 px d'écran en hauteur
    gl.uniform2f(U.uGS, 900 / (H / dpr) * 0.0 + 1.0, 0);
  }
  function taille() {
    dpr = Math.min(devicePixelRatio || 1, tel() ? 2 : 1.5);
    const r = plaque.getBoundingClientRect();
    W = Math.round(r.width * dpr); H = Math.round(r.height * dpr);
    canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H);
    gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uTel, tel() ? 1 : 0);
    relief(); couvrir();
  }

  // lumière : suit la souris avec inertie ; sinon fait le tour lentement
  const lum = { x: 0.62, y: 0.7, cx: 0.62, cy: 0.7, active: 0 };
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const r = plaque.getBoundingClientRect();
    lum.cx = (e.clientX - r.left) / r.width; lum.cy = 1 - (e.clientY - r.top) / r.height; lum.active = performance.now();
  }, { passive: true });
  plaque.addEventListener('touchmove', (e) => {
    const r = plaque.getBoundingClientRect(), t = e.touches[0];
    lum.cx = (t.clientX - r.left) / r.width; lum.cy = 1 - (t.clientY - r.top) / r.height; lum.active = performance.now();
  }, { passive: true });

  let debut = 0, visible = true, defile = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) requestAnimationFrame(image); }).observe(plaque);
  addEventListener('scroll', () => { defile = Math.min(1, scrollY / innerHeight); }, { passive: true });
  const doux = (t) => t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3);

  function image(now) {
    if (!visible) return;
    if (!debut) debut = now;
    const t = (now - debut) / 1000;
    if (now - lum.active > 2500) {
      lum.cx = 0.5 + Math.cos(t * 0.35) * 0.32;
      lum.cy = 0.58 + Math.sin(t * 0.5) * 0.18;
    }
    lum.x += (lum.cx - lum.x) * 0.06; lum.y += (lum.cy - lum.y) * 0.06;
    const grave = doux((t - 0.5) / 2.6) * 1.12 - 0.04;
    const dore = doux((t - 2.9) / 1.8) * 1.15 - 0.05;
    gl.uniform2f(U.uL, lum.x, lum.y); gl.uniform1f(U.uT, t);
    gl.uniform1f(U.uGrave, grave); gl.uniform1f(U.uDore, dore); gl.uniform1f(U.uDefile, defile);
    gl.uniform2f(U.uGO, 0.13, 0.27);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (t > 2.2) plaque.classList.add('prete');
    requestAnimationFrame(image);
  }

  // la dalle démarre tout de suite (granit calculé) ; la photo de granit s'y mêle dès qu'elle est arrivée
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tG);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 20, 20, 255]));
  const img = new Image();
  img.onload = () => {
    imgG = img;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tG);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  };
  img.src = plaque.dataset.granit;
  const police = document.fonts ? Promise.race([document.fonts.load('500 100px "Cormorant Garamond"'), new Promise((ok) => setTimeout(ok, 2500))]) : Promise.resolve();
  police.catch(() => {}).then(() => {
    try { taille(); } catch (e) { console.warn(e); return repli(); }
    let attente; addEventListener('resize', () => { clearTimeout(attente); attente = setTimeout(taille, 200); });
    requestAnimationFrame(image);
  });
  // la plaque s'éloigne doucement quand on descend
  addEventListener('scroll', () => {
    const p = Math.min(1, scrollY / innerHeight);
    canvas.style.transform = `scale(${1 + p * 0.06}) translateY(${p * 12}vh)`;
    canvas.style.opacity = String(1 - p * 0.55);
  }, { passive: true });
})();
