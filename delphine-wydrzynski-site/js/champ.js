/* Espace ONE · le champ de pampas.
 * Des plumets et des herbes dessinés en direct sur un canvas : le vent les berce, la main (souris ou doigt) les couche.
 * Plus on bouge vite, plus tout s'agite ; dès qu'on s'arrête, tout se pose. C'est le « mode alerte » de Delphine, en vrai.
 * Les plumets sont peints une fois (des centaines de fibres), puis posés au bout de chaque tige à chaque image : c'est léger.
 * Ne lit jamais prefers-reduced-motion. Avec ?calme=1, le champ est dessiné une fois, immobile.
 *
 * Utilisation : new OneChamp(hote, { calques: [canvas] | [canvasFond, canvasDevant], profil: 'accueil' | 'bande' | 'fin', ton: 'clair' | 'sombre' })
 */
(function () {
  'use strict';
  var html = document.documentElement;
  var CALME = html.classList.contains('calme');
  var tactile = window.matchMedia('(hover: none)').matches;

  var PALETTES = {
    clair: {
      plumes: ['#fdf4e3', '#f0dcb8', '#e0c393', '#cba673', '#a9834f'],
      axe: 'rgba(150, 118, 80, .55)',
      tige: [140, 110, 76],
      herbe: [[196, 170, 128], [178, 150, 108], [160, 132, 94], [210, 188, 150]],
      fond: [233, 214, 186]
    },
    sombre: {
      plumes: ['#fff3da', '#f6dfaf', '#e3c287', '#c49d62', '#9b7646'],
      axe: 'rgba(120, 90, 56, .6)',
      tige: [120, 92, 62],
      herbe: [[112, 88, 64], [96, 76, 56], [132, 104, 74], [84, 66, 50]],
      fond: [40, 30, 24]
    }
  };

  /* Hauteur des tiges selon la position horizontale (0 à gauche, 1 à droite), en part de la hauteur du canvas. */
  var PROFILS = {
    accueil: function (x, etroit) {
      if (etroit) return 0.15 + 0.2 * lisse(0.15, 1, x);
      var droite = lisse(0.34, 0.8, x);
      return 0.11 + 0.5 * droite - 0.06 * Math.exp(-Math.pow((x - 0.97) / 0.06, 2));
    },
    bande: function (x) { return 0.55 + 0.3 * Math.sin(x * 2.4 + 0.6) * 0.5 + 0.15 * lisse(0.4, 1, x); },
    fin: function (x, etroit) { return etroit ? 0.32 : 0.22 + 0.36 * lisse(0.35, 0.95, x); },
    soir: function (x, etroit) { return etroit ? 0.16 + 0.08 * x : 0.05 + 0.27 * lisse(0.32, 0.95, x); }
  };

  function lisse(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function hasard(graine) {
    var s = graine % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }

  /* ---------- Un plumet peint une fois : des centaines de fibres fines, éclairées par la droite ---------- */
  var cachePlumes = {};
  function plumes(ton, dpr) {
    var cle = ton + dpr;
    if (cachePlumes[cle]) return cachePlumes[cle];
    var pal = PALETTES[ton], liste = [];
    for (var v = 0; v < 7; v++) liste.push(peindrePlume(pal, hasard(911 + v * 7919), 250, dpr));
    cachePlumes[cle] = liste;
    return liste;
  }
  function peindrePlume(pal, r, L, dpr) {
    var W = Math.ceil(L * 0.56), H = Math.ceil(L);
    var c = document.createElement('canvas');
    c.width = Math.ceil(W * dpr); c.height = Math.ceil(H * dpr);
    var g = c.getContext('2d');
    g.scale(dpr, dpr);
    g.lineCap = 'round';
    var cx = W / 2, courbe = (r() - 0.5) * L * 0.16, larg = W * 0.4 * (0.8 + r() * 0.25);
    var axe = function (t) { return { x: cx + courbe * t * t, y: H - t * H * 0.95 }; };
    /* un plumet : nul à la base et à la pointe, le plus large vers le tiers bas */
    var profil = function (t) { return Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.72))), 0.85); };

    /* le cœur, un halo très doux */
    for (var k = 0; k < 16; k++) {
      var t0 = 0.08 + k / 18, p0 = axe(t0), w0 = profil(t0) * larg;
      if (w0 < 2) continue;
      var gr = g.createRadialGradient(p0.x, p0.y, 0, p0.x, p0.y, w0 * 1.15);
      gr.addColorStop(0, hexA(pal.plumes[2], 0.26));
      gr.addColorStop(1, hexA(pal.plumes[2], 0));
      g.fillStyle = gr;
      g.fillRect(p0.x - w0 * 1.2, p0.y - w0 * 1.2, w0 * 2.4, w0 * 2.4);
    }
    /* les fibres soyeuses, en arc, qui montent et s'écartent */
    var n = Math.round(L * 10);
    for (var i = 0; i < n; i++) {
      var t = Math.pow(r(), 0.9);
      var p = axe(t), w = profil(t) * larg;
      if (w < 0.8) continue;
      var cote = r() < 0.5 ? -1 : 1;
      var portee = w * (0.2 + r() * 0.95);
      var monte = Math.min((0.2 + r() * 0.6) * portee * 1.7, (1 - t) * H * 0.42 + 2);
      var x1 = p.x + cote * portee, y1 = p.y - monte;
      var mx = p.x + cote * portee * 0.62, my = p.y - monte * 0.12;
      var ton = cote > 0 ? Math.floor(r() * 2.4) : 1 + Math.floor(r() * 4);
      g.strokeStyle = pal.plumes[Math.min(4, ton)];
      g.globalAlpha = 0.2 + r() * 0.42;
      g.lineWidth = 0.45 + r() * 0.8;
      g.beginPath(); g.moveTo(p.x, p.y); g.quadraticCurveTo(mx, my, x1, y1); g.stroke();
    }
    /* le duvet : de petites fibres en tous sens, pour le flou du bord */
    for (var j = 0; j < L * 7; j++) {
      var tt = r(), pp = axe(tt), ww = profil(tt) * larg * 1.08;
      if (ww < 1) continue;
      var x = pp.x + (r() * 2 - 1) * ww, y = pp.y + (r() - 0.5) * 8;
      var a2 = -Math.PI / 2 + (r() - 0.5) * 2.4, l2 = 3 + r() * 8;
      g.strokeStyle = pal.plumes[(x > pp.x ? 0 : 2) + Math.floor(r() * 2)];
      g.globalAlpha = 0.16 + r() * 0.3; g.lineWidth = 0.45 + r() * 0.55;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a2) * l2, y + Math.sin(a2) * l2); g.stroke();
    }
    /* l'axe, à peine */
    g.globalAlpha = 0.45; g.strokeStyle = pal.axe; g.lineWidth = 0.9;
    g.beginPath();
    for (var s = 0; s <= 20; s++) { var q = axe(s / 20 * 0.7); if (s) g.lineTo(q.x, q.y); else g.moveTo(q.x, q.y); }
    g.stroke();
    return { c: c, W: W, H: H };
  }
  function hexA(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  /* ---------- Le champ ---------- */
  function Champ(hote, o) {
    this.hote = hote;
    this.calques = o.calques;
    this.ton = o.ton || 'clair';
    this.pal = PALETTES[this.ton];
    this.profil = PROFILS[o.profil || 'bande'];
    this.densite = o.densite || 1;
    this.echelle = o.echelle || 1;
    this.coupure = o.coupure || 0.74;
    this.dprMax = o.dprMax || 0;
    this.agitation = 0;
    this.cibleAgit = 0;
    this.pointeur = { x: -9999, y: -9999, vx: 0, vy: 0, actif: false, t: 0 };
    this.visible = true;
    this.pousse = CALME ? 1 : 0;
    this.debut = 0;
    this.etat = 'repos';
    this.surEtat = o.surEtat || null;
    this.t = 0;
    this.dernier = 0;
    var self = this;
    this.ctx = this.calques.map(function (c) { return c.getContext('2d'); });
    (window.oneChamps = window.oneChamps || []).push(this);
    this.mesurer();
    this.semer();

    var bouger = function (x, y) {
      var r = self.rect, now = performance.now(), p = self.pointeur;
      var lx = x - r.left, ly = y - r.top;
      if (p.actif && now - p.t < 120) {
        var dt = Math.max(8, now - p.t);
        var vx = (lx - p.x) / dt * 16, vy = (ly - p.y) / dt * 16;
        p.vx = p.vx * 0.4 + vx * 0.6; p.vy = p.vy * 0.4 + vy * 0.6;
        var vitesse = Math.sqrt(vx * vx + vy * vy);
        self.cibleAgit = Math.min(1, Math.max(self.cibleAgit, vitesse / 38));
      }
      p.x = lx; p.y = ly; p.t = now; p.actif = true;
    };
    var ecoute = o.ecoute || hote;
    ecoute.addEventListener('pointermove', function (e) { self.rect = hote.getBoundingClientRect(); bouger(e.clientX, e.clientY); }, { passive: true });
    ecoute.addEventListener('pointerleave', function () { self.pointeur.actif = false; });
    ecoute.addEventListener('touchmove', function (e) {
      var t = e.touches[0]; if (!t) return;
      self.rect = hote.getBoundingClientRect(); bouger(t.clientX, t.clientY);
    }, { passive: true });
    ecoute.addEventListener('touchend', function () { self.pointeur.actif = false; }, { passive: true });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          self.visible = e.isIntersecting;
          if (self.visible && !self.boucle && !CALME) self.lancer();
        });
      }, { rootMargin: '80px 0px' }).observe(hote);
    }
    var attente;
    window.addEventListener('resize', function () {
      clearTimeout(attente);
      attente = setTimeout(function () {
        var avant = self.L;
        self.mesurer();
        if (Math.abs(self.L - avant) > 2 || self.semeW !== self.W) self.semer();
        if (CALME) self.dessiner();
      }, 140);
    });
    if (CALME) this.dessiner(); else this.lancer();
  }

  Champ.prototype.mesurer = function () {
    var r = this.hote.getBoundingClientRect();
    this.rect = r;
    this.dpr = Math.min(window.devicePixelRatio || 1, this.dprMax || (tactile ? 1.5 : 1.25));
    var c0 = this.calques[0].getBoundingClientRect();
    this.W = Math.max(1, Math.round(c0.width));
    this.H = Math.max(1, Math.round(c0.height));
    this.ox = c0.left - r.left;
    this.oy = c0.top - r.top;
    this.etroit = this.W < 760;
    this.L = Math.max(70, Math.min(this.etroit ? 140 : 240, this.H * (this.etroit ? 0.3 : 0.26) * this.echelle));
    var self = this;
    this.calques.forEach(function (c) {
      c.width = Math.round(self.W * self.dpr);
      c.height = Math.round(self.H * self.dpr);
    });
    this.sprites = plumes(this.ton, this.dpr);
  };

  Champ.prototype.semer = function () {
    var W = this.W, H = this.H, r = hasard(4242 + Math.round(W));
    this.semeW = W;
    var tiges = [], herbes = [];
    var nT = Math.round(W / (this.etroit ? 15 : 12.5) * this.densite);
    for (var i = 0; i < nT; i++) {
      var x = (i + r() * 0.9) / nT * W * 1.04 - W * 0.02;
      var z = r();
      var h = H * this.profil(x / W, this.etroit) * (0.72 + r() * 0.34) * (0.62 + 0.38 * z);
      /* au premier plan (devant la photo), les tiges restent basses : on voit toujours le visage */
      if (this.calques.length > 1 && z >= this.coupure) z = this.coupure * (0.85 + r() * 0.14);
      tiges.push({
        x: x, h: h, z: z, ph: r() * 6.28, a: 0, v: 0,
        penche: (r() - 0.5) * 0.34 + (x / W - 0.5) * 0.1,
        p: Math.floor(r() * this.sprites.length),
        s: (0.55 + 0.5 * z) * (this.L / 250) * (0.85 + r() * 0.3),
        souple: 0.75 + r() * 0.5,
        retard: (x / W) * 0.75 + r() * 0.25
      });
    }
    var nH = Math.round(W / (this.etroit ? 8 : 7) * this.densite);
    for (var k = 0; k < nH; k++) {
      var hx = r() * W, hz = r();
      var hh = H * (0.12 + r() * 0.2) * (0.6 + 0.4 * hz) * (this.etroit ? 0.85 : 1) * Math.min(1.35, 0.55 + this.profil(hx / W, this.etroit));
      if (this.calques.length > 1 && hz >= this.coupure) hh = Math.min(hh, H * (this.etroit ? 0.14 : 0.2));
      herbes.push({
        x: hx, h: hh, z: hz, ph: r() * 6.28, a: 0, v: 0,
        penche: (r() < 0.5 ? -1 : 1) * (0.18 + r() * 0.75),
        l: 1.6 + r() * 3.2 + hz * 2.2,
        c: this.pal.herbe[Math.floor(r() * this.pal.herbe.length)],
        souple: 1.1 + r() * 0.6,
        retard: (hx / W) * 0.6 + r() * 0.3
      });
    }
    var tout = tiges.map(function (t) { t.type = 0; return t; }).concat(herbes.map(function (h) { h.type = 1; return h; }));
    tout.sort(function (a, b) { return a.z - b.z; });
    this.tout = tout;
    /* tout ce qui ne bouge pas est calculé une fois : couche (4 profondeurs), couleur, épaisseur */
    var pal = this.pal;
    tout.forEach(function (e) {
      e.couche = Math.min(3, Math.floor(e.z * 4));
      if (e.type) e.coul = pal.herbe.indexOf(e.c);
    });
  };

  Champ.prototype.lancer = function () {
    var self = this;
    var pas = function (now) {
      if (!self.visible) { self.boucle = null; return; }
      self.boucle = requestAnimationFrame(pas);
      self.avancer(now);
      self.dessiner();
    };
    this.boucle = requestAnimationFrame(pas);
  };

  Champ.prototype.avancer = function (now) {
    if (!this.debut) this.debut = now;
    var dt = Math.min(0.05, Math.max(0.001, (now - (this.dernier || now)) / 1000)) || 0.016;
    this.dernier = now;
    this.t += dt;
    this.pousse = Math.min(1, (now - this.debut) / 2200);
    var p = this.pointeur;
    p.vx *= 0.86; p.vy *= 0.86;
    this.cibleAgit *= Math.pow(0.5, dt / 0.55);
    this.agitation += (this.cibleAgit - this.agitation) * (this.cibleAgit > this.agitation ? 0.14 : 0.025);
    this.suivreEtat();

    var t = this.t, ag = this.agitation, H = this.H, R = this.etroit ? 110 : 170, R2 = R * R;
    var amp = 0.045 + ag * 0.3, vite = 1.1 + ag * 3.2;
    for (var i = 0; i < this.tout.length; i++) {
      var e = this.tout[i];
      var rafale = Math.sin(t * 0.52 - e.x * 0.0042) * 0.55 + Math.sin(t * 0.21 - e.x * 0.0019 + 1.3) * 0.45;
      var cible = amp * (0.55 * rafale + 0.45 * Math.sin(t * vite * e.souple + e.ph)) + 0.05 * rafale;
      var force = 0;
      if (p.actif) {
        var hh = e.h * 0.68, ang = e.a + e.penche;
        var ex = e.x + Math.sin(ang) * hh, ey = H - Math.cos(ang) * hh;
        var dx = ex - (p.x - this.ox), dy = ey - (p.y - this.oy);
        var d2 = dx * dx + dy * dy;
        if (d2 < R2) {
          var k = 1 - Math.sqrt(d2) / R; k *= k;
          force = k * (p.vx * 0.06 + (dx > 0 ? 1 : -1) * (1.6 + Math.abs(p.vx) * 0.04)) * e.souple * (e.type ? 1.3 : 1);
        }
      }
      var raideur = e.type ? 26 : 16, amorti = e.type ? 5.5 : 3.6;
      e.v += ((cible - e.a) * raideur - e.v * amorti + force * 10) * dt;
      e.a += e.v * dt;
      if (e.a > 0.95) { e.a = 0.95; e.v *= -0.3; } else if (e.a < -0.95) { e.a = -0.95; e.v *= -0.3; }
    }
  };

  Champ.prototype.suivreEtat = function () {
    if (!this.surEtat) return;
    var e = this.etat;
    if (this.agitation > 0.42 && e !== 'agite') this.changerEtat('agite');
    else if (e === 'agite' && this.agitation < 0.12) this.changerEtat('pose');
  };
  Champ.prototype.changerEtat = function (e) { this.etat = e; this.surEtat(e); };

  Champ.prototype.dessiner = function () {
    var H = this.H, W = this.W, pal = this.pal, sp = this.sprites, dpr = this.dpr;
    var nC = this.calques.length, sombre = this.ton === 'sombre';
    for (var c = 0; c < nC; c++) {
      var g0 = this.ctx[c];
      g0.setTransform(dpr, 0, 0, dpr, 0, 0);
      g0.clearRect(0, 0, W, H);
    }
    /* On dessine par couches de profondeur : dans chaque couche, toutes les herbes d'une même couleur
       en un seul tracé, puis toutes les tiges en un seul trait, puis les plumets. Une vingtaine d'appels au lieu de cinq cents. */
    var tout = this.tout, n = tout.length, i = 0, nCoul = pal.herbe.length;
    var tc = pal.tige;
    for (var couche = 0; couche < 4; couche++) {
      var debutC = i;
      while (i < n && tout[i].couche === couche) i++;
      if (i === debutC) continue;
      var brume = 0.45 + 0.55 * ((couche + 0.5) / 4);
      var gC = this.ctx[nC > 1 && (couche + 0.5) / 4 >= this.coupure ? 1 : 0];
      /* les herbes */
      for (var k = 0; k < nCoul; k++) {
        var col = pal.herbe[k], vide = true;
        gC.beginPath();
        for (var j = debutC; j < i; j++) {
          var e = tout[j];
          if (e.type !== 1 || e.coul !== k) continue;
          var cr = CALME ? 1 : lisse(e.retard * 0.55, e.retard * 0.55 + 0.45, this.pousse);
          if (cr <= 0) continue;
          var ang = e.a + e.penche, h = e.h * (0.25 + 0.75 * cr), bx = e.x, by = H + 6;
          var tx = bx + Math.sin(ang) * h, ty = by - Math.cos(ang) * h;
          var cx = bx + Math.sin(ang * 0.35) * h * 0.45, cy = by - h * 0.62, l = e.l;
          gC.moveTo(bx - l, by);
          gC.quadraticCurveTo(cx - l * 0.55, cy, tx, ty);
          gC.quadraticCurveTo(cx + l * 0.55, cy, bx + l, by);
          gC.closePath();
          vide = false;
        }
        if (vide) continue;
        gC.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + (0.5 + 0.5 * brume).toFixed(3) + ')';
        gC.fill();
      }
      /* les tiges, d'un seul trait */
      var plumetsC = [];
      gC.beginPath();
      for (var m = debutC; m < i; m++) {
        var t = tout[m];
        if (t.type !== 0) continue;
        var crT = CALME ? 1 : lisse(t.retard * 0.55, t.retard * 0.55 + 0.45, this.pousse);
        if (crT <= 0) continue;
        var angT = t.a + t.penche, hT = t.h * (0.25 + 0.75 * crT), bxT = t.x, byT = H + 6;
        var txT = bxT + Math.sin(angT) * hT, tyT = byT - Math.cos(angT) * hT;
        var kx = bxT + Math.sin(angT * 0.42) * hT * 0.52, ky = byT - hT * 0.56;
        gC.moveTo(bxT, byT); gC.quadraticCurveTo(kx, ky, txT, tyT);
        plumetsC.push(t, txT, tyT, Math.atan2(txT - kx, ky - tyT), crT);
      }
      if (plumetsC.length) {
        gC.strokeStyle = 'rgba(' + tc[0] + ',' + tc[1] + ',' + tc[2] + ',' + (0.35 + 0.55 * brume).toFixed(3) + ')';
        gC.lineWidth = 0.8 + ((couche + 0.5) / 4) * 1.5;
        gC.stroke();
      }
      /* les plumets : une image tournée, posée au bout de chaque tige */
      gC.globalAlpha = (sombre ? 0.38 : 0.55) + 0.45 * brume;
      for (var q = 0; q < plumetsC.length; q += 5) {
        var tq = plumetsC[q], s = sprites(sp, tq.p), sc = tq.s * (0.35 + 0.65 * plumetsC[q + 4]);
        var co = Math.cos(plumetsC[q + 3]), si = Math.sin(plumetsC[q + 3]);
        gC.setTransform(dpr * co, dpr * si, -dpr * si, dpr * co, dpr * plumetsC[q + 1], dpr * plumetsC[q + 2]);
        gC.drawImage(s.c, -s.W * sc / 2, -s.H * sc * 0.9, s.W * sc, s.H * sc);
      }
      gC.setTransform(dpr, 0, 0, dpr, 0, 0);
      gC.globalAlpha = 1;
    }
    this.mesurerCadence();
  };

  /* Si la machine peine (moins de 40 images par seconde en moyenne), on baisse la finesse une fois, sans que ça se voie. */
  Champ.prototype.mesurerCadence = function () {
    if (CALME || this.allege) return;
    var now = performance.now();
    if (this.tCad) {
      var d = now - this.tCad;
      if (d < 200) { this.cad = (this.cad || 16) * 0.95 + d * 0.05; this.nCad = (this.nCad || 0) + 1; }
    }
    this.tCad = now;
    if (this.nCad > 90 && this.cad > 25 && this.dpr > 1) {
      this.allege = true;
      this.dprMax = 1;
      this.mesurer();
    }
  };
  function sprites(liste, k) { return liste[k % liste.length]; }

  window.OneChamp = Champ;
})();
