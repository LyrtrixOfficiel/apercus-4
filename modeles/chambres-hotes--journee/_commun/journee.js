/* Chambres d'hôtes et gîtes, maquette « journée » : vingt-quatre heures à la maison (Kazura, 06/12/2026).
   Toute la page est écrite ici à partir de window.MAISON (écrit par _outils/generer.py).
   Le site est une journée et une nuit à la maison, aux vraies heures de la maison (lever et coucher du soleil de demain,
   calculés pour sa latitude et sa longitude). La page entière est le ciel : un seul dégradé posé le long de la page.
   Script classique, sans module : la page s'ouvre aussi depuis le disque (file://).
   Le réglage « mouvements réduits » du système n'est jamais lu : ?calme=1 donne la version calme.
   Réglages d'adresse : ?sansbonjour (pas de chargement), ?calme=1, ?chargement=0.9 (fige le chargement à 0,9 s, pour la planche),
   ?sansbande, ?date=2026-06-21 (le jour dont on prend le lendemain : pour regarder l'été). */
(function () {
  'use strict';
  var M = window.MAISON || {};
  var D = document, H = D.documentElement, W = window, Q = location.search;
  var CALME = H.classList.contains('calme');
  var FIGE = (Q.match(/[?&]chargement=([\d.]+)/) || [])[1];
  var SANSBANDE = /[?&]sansbande/.test(Q);
  var FIXE = /[?&]fixe=1/.test(Q);
  var DATEQ = (Q.match(/[?&]date=(\d{4})-(\d{2})-(\d{2})/) || null);

  /* ---------- outils ---------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function nettoie(s) { return String(s || '').replace(/^[>&\s]+/, '').replace(/\s+/g, ' ').trim(); }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function lisse(a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
  function sortie(x) { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 4); }
  function doux(x) { x = clamp(x, 0, 1); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var JC = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'];
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var FL = '<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h12.2l-5.6-5.6L12 4l8 8-8 8-1.4-1.4 5.6-5.6H4z" fill="currentColor"/></svg>';

  /* ---------- la maison, en mots ---------- */
  var CH = M.cat !== 'gite';
  var LOG = [];
  (function () {
    var vus = {};
    (M.logements || []).forEach(function (n) {
      n = nettoie(n); var k = n.toLowerCase();
      if (n && !vus[k]) { vus[k] = 1; LOG.push(n); }
    });
  })();
  var NCH = LOG.length || M.nbch || 0;
  var GENREC = CH ? 'Chambres d’hôtes' : 'Gîte';
  var NOM = nettoie(M.nom) || (GENREC + ' à ' + M.ville);
  var GENERIQUE = !!M.generique;
  var GRAND = GENERIQUE ? M.ville : NOM;
  var PRENOM = nettoie(M.prenom);
  var HOTE = PRENOM || (CH ? 'vos hôtes' : 'le propriétaire');
  var HOTEC = PRENOM || (CH ? 'Vos hôtes' : 'Le propriétaire');
  var A_HOTE = PRENOM ? 'à ' + PRENOM : (CH ? 'à vos hôtes' : 'au propriétaire');
  var DEP = nettoie(M.dep);
  var DANS = nettoie(M.dans);
  var VILLE = nettoie(M.ville);
  var TEL = (M.mobile || M.tel || '').replace(/\D/g, '');
  var TELTXT = TEL.replace(/(\d{2})(?=\d)/g, '$1 ').trim();
  var MOBILE = (M.mobile || '').replace(/\D/g, '');
  var MAIL = M.mail || '';
  var EQ = (M.eq || []).map(nettoie).filter(Boolean);
  var AUTOUR = (M.autour || []).slice().sort(function (a, b) { return a[2] - b[2]; });
  var VILLES = M.villes || [];
  var PRIX = +M.prix || 0;
  var CAPA = +M.capa || 0;
  var DESC = (function () {
    var out = [];
    (M.desc || []).forEach(function (p) {
      p = nettoie(p); if (!p) return;
      if (p.length < 60 && /\d+\s?km/i.test(p)) return;
      var der = out[out.length - 1];
      if (der && !/[.!?…»)]$/.test(der) && /^[a-zàâçéèêëîïôûù]/.test(p)) out[out.length - 1] = der + ' ' + p;
      else out.push(p);
    });
    return out;
  })();
  var CHAMBRES = (function () {
    if (!CH) return [{ nom: 'Le gîte', vrai: true }];
    var n = clamp(NCH || 3, 1, 6), out = [];
    for (var i = 0; i < n; i++) out.push(LOG[i] ? { nom: LOG[i], vrai: true } : { nom: 'Chambre ' + (i + 1), vrai: false });
    return out;
  })();
  var NB = ['', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];
  function nbTxt(n) { return NB[n] || String(n); }

  /* ---------- les heures de la maison ---------- */
  /* lever et coucher du soleil (en minutes depuis minuit, heure de Paris) d'après la latitude et la longitude */
  function soleil(date, lat, lon) {
    var debut = Date.UTC(date.getFullYear(), 0, 1), n = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - debut) / 864e5) + 1;
    var g = 2 * Math.PI / 365 * (n - 1);
    var eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var de = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var la = lat * Math.PI / 180;
    var c = Math.cos(90.833 * Math.PI / 180) / (Math.cos(la) * Math.cos(de)) - Math.tan(la) * Math.tan(de);
    if (c < -1 || c > 1) return null;
    var ha = Math.acos(c) * 180 / Math.PI;
    var minuit = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    function loc(m) {
      var d = new Date(minuit + m * 6e4);
      try {
        var t = d.toLocaleTimeString('fr-FR', { timeZone: 'Europe/Paris', hour: 'numeric', minute: '2-digit', hour12: false }).split(':');
        return (+t[0]) * 60 + (+t[1]);
      } catch (x) { return d.getHours() * 60 + d.getMinutes(); }
    }
    return { lever: loc(720 - 4 * (lon + ha) - eq), coucher: loc(720 - 4 * (lon - ha) - eq) };
  }
  var EXACT = M.lat != null && M.lon != null;
  var LAT = EXACT ? +M.lat : 46.6, LON = EXACT ? +M.lon : 2.4;         /* sans coordonnées : le centre de la France, et l'on écrit « vers » */
  var AUJ = DATEQ ? new Date(+DATEQ[1], +DATEQ[2] - 1, +DATEQ[3]) : new Date(); AUJ.setHours(0, 0, 0, 0);
  var DEMAIN = new Date(AUJ.getTime() + 864e5 + 3600e3);
  var SOL = soleil(DEMAIN, LAT, LON) || { lever: 7 * 60 + 30, coucher: 19 * 60 };
  var SOL0 = soleil(new Date(AUJ.getTime() + 3600e3), LAT, LON) || SOL;
  function arrondi(m, pas) { return Math.ceil(m / pas) * pas; }
  var HEURES = (function () {
    var L = EXACT ? SOL.lever : arrondi(SOL.lever, 15), C = EXACT ? SOL.coucher : arrondi(SOL.coucher, 15);
    var matin = Math.max(arrondi(L + 35, 15), 8 * 60 + 30);
    var dore = arrondi(C - 30, 5);
    var nuit = Math.max(22 * 60, arrondi(C + 80, 15));
    var autour = Math.min(15 * 60, dore - 90);
    return { lever: L, matin: matin, chambres: 11 * 60, autour: autour, arrivee: 18 * 60, dore: dore, coucher: C, nuit: nuit };
  })();
  function hTxt(m) { m = ((Math.round(m) % 1440) + 1440) % 1440; var h = Math.floor(m / 60), n = m % 60; return h + ' h' + (n ? ' ' + ('0' + n).slice(-2) : ''); }
  function hParts(m) { m = ((Math.round(m) % 1440) + 1440) % 1440; var h = Math.floor(m / 60), n = m % 60; return { h: String(h), m: n ? ('0' + n).slice(-2) : '' }; }
  /* l'heure en chiffres géants : chaque chiffre dans sa fenêtre, pour pouvoir rouler */
  function hr(m, cls) {
    var p = hParts(m);
    function ch(s) { return s.split('').map(function (c) { return '<span class="d"><span class="r">' + c + '</span></span>'; }).join(''); }
    return '<span class="hr' + (cls ? ' ' + cls : '') + '" data-min="' + Math.round(m) + '" role="img" aria-label="' + hTxt(m) + '">' + ch(p.h) + '<i>h</i>' + (p.m ? ch(p.m) : '') + '</span>';
  }
  /* fait rouler les chiffres d'une heure depuis une autre ; renvoie une fonction k (0 à 1) */
  function rouleaux(el, depuis) {
    var cible = hParts(+el.getAttribute('data-min')), de = hParts(depuis);
    var tc = (cible.h + cible.m).split(''), td = (de.h + (de.m || '00')).split('');
    if (td.length < tc.length) td = new Array(tc.length - td.length + 1).join('0').split('').concat(td);
    td = td.slice(td.length - tc.length);
    var cols = $$('.d', el);
    var rs = cols.map(function (d, i) {
      var c = +tc[i], s = +td[i], tours = i === cols.length - 1 ? 1 : 0, seq = [], k = s;
      var n = ((c - s + 10) % 10) + tours * 10;
      for (var j = 0; j <= n; j++) { seq.push(k); k = (k + 1) % 10; }
      var r = $('.r', d); r.innerHTML = seq.join('<br>'); r.style.transform = 'translate3d(0,0,0)';
      d.classList.add('roule');
      var cs = getComputedStyle(r), pas = parseFloat(cs.lineHeight) / parseFloat(cs.fontSize) || 1;   // une ligne de chiffres = line-height, pas 1em
      return { r: r, n: n, ret: i * .07, pas: pas };
    });
    var fin = rs.length ? rs[rs.length - 1].ret : 0;
    return function (k) {
      rs.forEach(function (o) {
        var q = sortie((k * (1 + fin) - o.ret) / 1);
        o.r.style.transform = 'translate3d(0,' + (-q * o.n * o.pas).toFixed(4) + 'em,0)';
      });
      if (k >= 1) cols.forEach(function (d, i) { d.classList.remove('roule'); var r = $('.r', d); r.textContent = tc[i]; r.style.transform = ''; });
    };
  }
  function roule(el, depuis, duree) {
    if (CALME || !el) return;
    var f = rouleaux(el, depuis), t0 = performance.now();
    (function b(now) { var k = Math.min(1, (now - t0) / duree); f(k); if (k < 1) W.requestAnimationFrame(b); })(t0);
  }
  /* la lune d'une nuit (0 nouvelle lune, 0,5 pleine lune) */
  function phaseLune(d) { var p = ((d.getTime() / 864e5 - (Date.UTC(2000, 0, 6, 18, 14) / 864e5)) / 29.530588853) % 1; return p < 0 ? p + 1 : p; }
  function nomLune(p) {
    var n = [[.03, 'nouvelle lune'], [.22, 'premier croissant'], [.28, 'premier quartier'], [.47, 'lune gibbeuse croissante'], [.53, 'pleine lune'], [.72, 'lune gibbeuse décroissante'], [.78, 'dernier quartier'], [.97, 'dernier croissant'], [1.01, 'nouvelle lune']];
    for (var i = 0; i < n.length; i++) if (p < n[i][0]) return n[i][1];
    return 'nouvelle lune';
  }
  function lune(p) {
    var r = 20, c = Math.cos(2 * Math.PI * p), rx = Math.abs(c) * r, droite = p < .5;
    var so = droite ? 1 : 0, st = droite ? (c > 0 ? 0 : 1) : (c > 0 ? 1 : 0);
    var lit = p < .02 || p > .98 ? '' : '<path d="M0 ' + (-r) + 'A' + r + ' ' + r + ' 0 0 ' + so + ' 0 ' + r + 'A' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + st + ' 0 ' + (-r) + 'Z" fill="currentColor"/>';
    return '<svg class="lune" viewBox="-22 -22 44 44" aria-hidden="true"><circle r="' + r + '" fill="currentColor" fill-opacity=".07" stroke="currentColor" stroke-opacity=".38" stroke-width=".9"/>' + lit + '</svg>';
  }

  /* ---------- le ciel : une couleur par moment, quatre ciels selon le pays ---------- */
  var CIELS = {
    tendre: { nuit0: '#171c29', aube: '#c4c8d4', aube2: '#ecc8b6', matin: '#f2e7d8', midi: '#f6f2ea', apres: '#efe2ca', dore: '#e9b680', dore2: '#cf8352', crep: '#363a52', nuit: '#131827' },
    perle: { nuit0: '#121b26', aube: '#c0cbd5', aube2: '#ebcfc2', matin: '#eef0ec', midi: '#f5f5f1', apres: '#e6ebe7', dore: '#ecbb92', dore2: '#d18766', crep: '#2e3d52', nuit: '#0f1925' },
    terre: { nuit0: '#18141e', aube: '#cbc2cf', aube2: '#efc6ae', matin: '#f4e8d6', midi: '#f8f0e3', apres: '#f1ddc2', dore: '#eaa96b', dore2: '#c86a40', crep: '#3d3346', nuit: '#16121c' },
    neige: { nuit0: '#10141f', aube: '#bdc9d8', aube2: '#eecbc4', matin: '#eef1f3', midi: '#f6f7f8', apres: '#e8edf0', dore: '#ecbc8a', dore2: '#d28a6c', crep: '#2b3450', nuit: '#0e1322' }
  };
  var CIEL = CIELS[M.ciel] || CIELS.tendre;
  Object.keys(CIEL).forEach(function (k) { H.style.setProperty('--c-' + k, CIEL[k]); });
  function rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function lumi(h) { var c = rgb(h).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
  var GRADE = { nuit0: 'g-nuit', aube: 'g-aube', aube2: 'g-aube', matin: 'g-matin', midi: 'g-jour', apres: 'g-apres', dore: 'g-dore', dore2: 'g-dore', crep: 'g-nuit', nuit: 'g-nuit' };

  /* ---------- les photos : celles de la maison d'abord, l'illustration seulement pour combler ---------- */
  var ILL = '../_commun/photos/';
  function illu(k) { if (!k) return null; var d = (M.pd || {})[k] || [1600, 1067, 128, 0]; return { s: ILL + k + '.webp', m: ILL + k + '-800.webp', l: d[0], h: d[1], lum: d[2], chaud: d[3], illu: true, d: (M.dv || []).indexOf(k) >= 0 ? ILL + k + '-devant.webp' : '' }; }
  var PROPRES = (M.photos || []).map(function (p, i) { return { s: p.s, m: p.m, l: p.l, h: p.h, f: p.f || '', petit: p.petit, lum: p.lum || 128, chaud: p.chaud || 0, dehors: p.dehors || 0, d: p.d || '', n: i + 1 }; });
  var NP = PROPRES.length;
  var PH = M.ph || {};
  var A = (function () {
    var reste = PROPRES.slice();
    var couv = reste.length ? reste.splice(clamp(M.couv || 0, 0, reste.length - 1), 1)[0] : illu(PH.couv);
    function prend(pref) {           /* pref : 'p' portrait, 'l' paysage, 'd' dehors */
      if (!reste.length) return null;
      var i;
      if (pref === 'd') { var b = -1, bi = -1; for (i = 0; i < reste.length; i++) if (reste[i].l > reste[i].h * 1.15 && reste[i].dehors > b) { b = reste[i].dehors; bi = i; } if (bi >= 0 && b > .12) return reste.splice(bi, 1)[0]; pref = 'l'; }
      for (i = 0; i < reste.length; i++) {
        var r = reste[i].l / reste[i].h;
        if (!pref || (pref === 'p' && r < 1.05) || (pref === 'l' && r > 1.2)) return reste.splice(i, 1)[0];
      }
      return reste.shift();
    }
    var nch = CH ? Math.min(CHAMBRES.length, 3) : 1;
    var chambres = [];
    for (var i = 0; i < nch; i++) chambres.push(prend('l') || illu((PH.chambres || [])[i]));
    var gite = [];
    if (!CH) { gite.push(prend('p') || illu((PH.maison || [])[0])); gite.push(prend('p') || illu((PH.maison || [])[2])); }
    var matin = prend('p') || illu(PH.matin);
    var matin2 = (NP >= 6 ? prend() : null) || illu(PH.matin2);
    var dore = prend('d') || illu(PH.soir);
    var nuit = (NP >= 8 ? prend() : null) || illu(PH.nuit);
    var montage = reste.slice(0, 12), illuMontage = reste.length < 3;
    if (illuMontage) montage = (PH.maison || []).slice(CH ? 0 : 3).slice(0, CH ? 5 : 3).map(illu).filter(Boolean);
    /* 09/12 : « photos_seules » : rien que ses photos pour la maison ; la nuit reprend sa première chambre, la galerie les montre toutes,
       le détail du matin s'efface plutôt que de montrer une autre maison */
    if (M.photos_seules && NP >= 3) {
      if (matin2 && matin2.illu) matin2 = null;
      if (nuit && nuit.illu) nuit = chambres.filter(function (p) { return p && !p.illu; })[0] || nuit;
      montage = PROPRES.slice(0, 12); illuMontage = false;
    }
    /* la page des chambres : chaque chambre a sa photo, le reportage montre toutes les autres */
    var pChambres = [], prises = {};
    var pool = PROPRES.slice();
    if (pool.length > 1) { var c0 = pool.splice(clamp(M.couv || 0, 0, pool.length - 1), 1)[0]; pool.push(c0); }
    for (var j = 0; j < CHAMBRES.length; j++) {
      var trouve = null;
      for (var k = 0; k < pool.length; k++) if (pool[k].l / pool[k].h > 1.2) { trouve = pool.splice(k, 1)[0]; break; }
      if (!trouve && pool.length > 3) trouve = pool.shift();
      pChambres.push(trouve || illu((PH.chambres || [])[j]) || illu((PH.chambres || [])[0]));
      if (trouve) prises[trouve.n] = 1;
    }
    var reportage = PROPRES.filter(function (p) { return !prises[p.n]; });
    return { couv: couv, chambres: chambres, gite: gite, matin: matin, matin2: matin2, dore: dore, nuit: nuit, montage: montage, illuMontage: illuMontage,
      pChambres: pChambres, reportage: reportage, pays: illu((PH.paysage || [])[0]), pays2: illu((PH.paysage || [])[1] || (PH.paysage || [])[0]) };
  })();

  var GROUPES = {};
  function photo(p, opt) {
    opt = opt || {};
    if (!p) return '';
    var src = opt.grand ? p.s : p.m;
    var srcset = p.m + ' 800w, ' + p.s + ' 1600w';
    var st = p.f ? ' style="--f:' + e(p.f) + '"' : '';
    var g = '';
    if (opt.groupe) { GROUPES[opt.groupe] = GROUPES[opt.groupe] || []; g = ' data-ouvre="' + opt.groupe + '" data-i="' + GROUPES[opt.groupe].length + '" tabindex="0" role="button" aria-label="Agrandir la photo"'; GROUPES[opt.groupe].push(p); }
    var cls = 'ph ' + (opt.g || 'g-auto') + (opt.cls ? ' ' + opt.cls : '');
    var sty = (opt.ratio ? 'aspect-ratio:' + opt.ratio + ';' : '') + (opt.style || '');
    return '<figure class="' + cls + '"' + (sty ? ' style="' + sty + '"' : '') + g + '><img src="' + src + '" srcset="' + srcset + '" sizes="' + (opt.sizes || '(min-width: 900px) 60vw, 100vw') + '" alt="' + e(opt.alt || '') + '"' + st + (opt.lazy === false ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">' +
      (p.illu && opt.eti !== false ? '<span class="eti">Illustration</span>' : '') + '</figure>';
  }

  /* ---------- les morceaux de la page ---------- */
  var PAGES = [
    { id: 'accueil', nom: 'Accueil', h: HEURES.lever, ciel: 'aube' },
    { id: 'chambres', nom: CH ? 'Les chambres' : 'Le gîte', h: HEURES.chambres, ciel: 'midi' },
    { id: 'autour', nom: 'Autour', h: HEURES.autour, ciel: 'apres' },
    { id: 'pratique', nom: 'Infos pratiques', h: HEURES.arrivee, ciel: 'dore' },
    { id: 'reserver', nom: 'Réserver', h: HEURES.nuit, ciel: 'crep' }
  ];
  function pageDe(id) { return PAGES.filter(function (p) { return p.id === id; })[0] || PAGES[0]; }
  function lien(id, txt, cls) { return '<a href="#' + id + '" data-page="' + id + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + txt + '</a>'; }
  function lignes(txt) { return '<span class="l"><span>' + txt + '</span></span>'; }
  function nomFit(txt, maxh, cls, tag, maxhd) { tag = tag || 'h1'; return '<' + tag + ' class="nomg' + (cls ? ' ' + cls : '') + '" data-fit="' + e(txt) + '" data-maxh="' + maxh + '"' + (maxhd ? ' data-maxhd="' + maxhd + '"' : '') + ' aria-label="' + e(txt) + '">' + e(txt) + '</' + tag + '>'; }
  function sect(ciel, cls, corps, attrs) { return '<section class="s ' + (cls || '') + '" data-ciel="' + ciel + '"' + (/\bnuit-s\b/.test(cls || '') ? ' data-net' : '') + (attrs || '') + '>' + corps + '</section>'; }
  /* le titre d'un moment : son heure en grand, son nom en italique ; la composition change d'un moment à l'autre */
  function moment(m, lab, titre, cls, tag) {
    tag = tag || 'h2';
    // 10/12 : plus d'heure géante sur chaque moment (retour de Mathéo : « les trucs sur les heures »)
    return '<div class="moment sans-h ' + (cls || '') + '"><p class="lab rv">' + lab + '</p><' + tag + ' class="titre rvl">' + titre + '</' + tag + '>' + '</div>';
  }

  var lieuTxt = VILLE + (DEP ? ', ' + DEP : '');
  var vers = EXACT ? '' : 'vers ';
  var faits = (function () {
    var s = [];
    if (CH) s.push((NCH ? cap(nbTxt(NCH)) + ' chambre' + (NCH > 1 ? 's' : '') : 'Des chambres') + ' et le petit-déjeuner');
    else s.push('Une maison entière' + (CAPA ? ' pour ' + CAPA + ' personnes' : ''));
    s.push(PRENOM ? 'chez ' + e(PRENOM) : (CH ? 'chez l’habitant' : 'rien que pour vous'));
    return '<b>' + s[0] + '</b>, ' + s[1] + (GENERIQUE ? '' : ' à ' + e(VILLE)) + (DANS ? ', ' + e(DANS) : '') + '.' + (PRIX ? ' À partir de ' + PRIX + ' € la nuit.' : '');
  })();

  function heros() {
    var lab = '', h = '';
    var gen = '<p class="lab genre rvh">' + GENREC + (GENERIQUE ? '' : ' à ' + e(VILLE)) + (M.classement ? ', ' + e(M.classement) : '') + '</p>';
    var txt = '<p class="faits rvh">' + faits + '</p>';
    var bts = '<div class="bts rvh">' + lien('reserver', 'Réserver une nuit ' + FL, 'bt plein') + lien('chambres', CH ? 'Voir les chambres' : 'Voir le gîte', 'bt') + '</div>';
    // 10/12 : l'idée forte. Le nom de la maison en très grand, glissé ENTRE deux calques de la même photo :
    // derrière le ciel, devant rien ; le bas de la photo (la maison, le jardin) repasse devant les lettres.
    // Au chargement, le nom se lève derrière la maison ; au défilement, il s'y enfonce.
    var voile = '<i class="voile"></i></figure>';
    var fond = photo(A.couv, { grand: true, cls: 'couv h2-fond', g: 'g-aube', sizes: '100vw', lazy: false, alt: NOM }).replace(/<\/figure>$/, voile);
    // Premier plan détouré (« d », _outils/detourer-devant.py) : une image transparente posée sur la photo, le voile du bas
    // passe alors au-dessus des deux calques. Sans détourage : la même photo, coupée par un masque en dégradé.
    var D2 = A.couv.d ? { s: A.couv.d, m: A.couv.d.replace(/\.webp$/, '-800.webp'), f: A.couv.f } : null;
    var devant = D2 ? photo(D2, { grand: true, cls: 'couv h2-devant detoure', g: 'g-aube', sizes: '100vw', lazy: false, alt: '', eti: false }).replace('<figure ', '<figure aria-hidden="true" ') + '<i class="voile voile-dessus" aria-hidden="true"></i>'
      : photo(A.couv, { grand: true, cls: 'couv h2-devant', g: 'g-aube', sizes: '100vw', lazy: false, alt: '', eti: false }).replace(/<\/figure>$/, voile).replace('<figure ', '<figure aria-hidden="true" ');
    var nom2 = nomFit(GRAND, .3, 'h2-nom', 'h1', .4);
    return sect('aube aube2', 'heros heros2', '<div class="h2-scene' + (D2 ? ' a-detoure' : '') + '">' + fond + '<div class="h2-titre">' + gen + nom2 + '</div>' + devant +
      '<div class="h2-bas">' + txt + bts + '</div></div>');
  }

  function enBref() {
    var parts = [];
    if (CH) parts.push((NCH ? nbTxt(NCH) + ' chambre' + (NCH > 1 ? 's' : '') : 'des chambres'));
    else parts.push('la maison entière' + (CAPA ? ' pour ' + CAPA : ''));
    if (CH) parts.push('le petit-déjeuner');
    var map = [[/piscine/i, 'une piscine'], [/jardin/i, 'un jardin'], [/terrasse/i, 'une terrasse'], [/chemin[ée]e|po[êe]le/i, 'une cheminée'], [/spa|jacuzzi/i, 'un spa'], [/parking/i, 'de quoi se garer'], [/wifi/i, 'le wifi'], [/animaux/i, 'les animaux bienvenus']];
    map.forEach(function (m) { if (EQ.some(function (q) { return m[0].test(q); }) && parts.length < 6) parts.push(m[1]); });
    if (parts.length === 1) return '';
    var last = parts.pop();
    return cap(parts.join(', ') + ' et ' + last) + '.';
  }

  function blocMatin() {
    var grand, suite = '', attente = '';
    if (DESC.length) {
      var tout = DESC.join(' ');
      // en grand : les premières phrases jusqu'à 210 signes environ, sinon la première phrase, sinon une coupe à un espace
      var coupe = tout.length, mi = false;
      if (tout.length > 230) {
        var i = tout.slice(0, 220).search(/[.!?](?=[^.!?]*$)/);
        if (i > 70) coupe = i + 1;
        else { var j = tout.search(/[.!?](\s|$)/); if (j > 0 && j < 300) coupe = j + 1; else { coupe = tout.lastIndexOf(' ', 200); mi = true; } }
      }
      grand = tout.slice(0, coupe).trim() + (mi ? '…' : '');
      var r = tout.slice(coupe).trim(); if (mi && r) r = '…' + r;
      if (r) suite = '<div class="suite rv">' + r.split(/(?<=[.!?])\s+(?=[A-ZÀÂÉÈÊÎÔÛÇ])/).reduce(function (acc, s) { var d = acc[acc.length - 1]; if (d && d.length < 240) acc[acc.length - 1] = d + ' ' + s; else acc.push(s); return acc; }, []).map(function (p) { return '<p>' + e(p) + '</p>'; }).join('') + '</div>';
    } else {
      grand = CH ? 'On se réveille à ' + VILLE + ', on descend prendre le petit-déjeuner, et la journée se décide autour de la table.'
        : 'On se réveille à ' + VILLE + ', le café passe dans la cuisine, et la maison est à vous pour la journée.';
      attente = '<p class="attente rv">Ici, vos mots sur la maison : son histoire, ses pièces, ce que vos voyageurs aiment le matin. Quelques lignes suffisent.</p>';
    }
    var bref = enBref();
    var titre = CH ? 'Le <em>petit-déjeuner</em>' : 'Le <em>café</em> du matin';
    return sect('aube2 matin', 'matin', moment(HEURES.matin, 'Le matin', titre, 'm-gauche') +
      '<div class="matin-grille"><div class="mots"><p class="lab rv">La maison' + (PRENOM ? ', par ' + e(PRENOM) : '') + '</p><p class="voix rv">' + e(grand) + '</p>' + attente + suite + (bref ? '<p class="bref rv">' + e(bref) + '</p>' : '') + '</div>' +
      '<div class="duo">' + photo(A.matin, { cls: 'rvp un', g: 'g-matin', ratio: '4/5', sizes: '(min-width: 900px) 30vw, 70vw', alt: CH ? 'Le petit-déjeuner' : 'La maison' }) + photo(A.matin2, { cls: 'rvp deux', g: 'g-matin', ratio: '1/1', sizes: '(min-width: 900px) 18vw, 45vw', alt: 'Un détail de la maison' }) + '</div></div>');
  }

  function chambreBloc(c, p, i, page) {
    var phrase = CH ? (c.vrai ? '' : 'Son nom, ses lits, sa vue : à vous de les raconter ici.') : 'La maison entière, ' + (CAPA ? 'pour ' + CAPA + ' personnes, ' : '') + 'avec sa cuisine et ses chambres.';
    var prec = CH ? '<p class="prec rv">Lits, salle d’eau, vue : à préciser.</p>' : '';
    var dem = '<a class="demande rv" href="#reserver" data-page="reserver" data-chambre="' + e(CH ? c.nom : '') + '">' + (CH ? 'Demander ' + e(c.nom) : 'Demander mes dates') + ' ' + FL + '</a>';
    return '<article class="chambre ch-' + (i % 3) + '">' + photo(p, { cls: 'rvp', g: 'g-jour', ratio: page ? '3/2' : (i % 3 === 1 ? '4/5' : '3/2'), sizes: '(min-width: 900px) 40vw, 100vw', alt: c.nom, groupe: page ? 'chambres' : null }) +
      '<div class="info"><h3 class="nomch rvl">' + lignes(e(c.nom)) + '</h3>' + (phrase ? '<p class="rv">' + phrase + '</p>' : '') + prec + dem + '</div></article>';
  }

  function blocChambres() {
    var intro = CH ? (NCH ? cap(nbTxt(NCH)) + ' chambre' + (NCH > 1 ? 's' : '') + ', ' : 'Des chambres, ') + 'chacune avec son nom, ses lits et sa lumière. Le linge et le petit-déjeuner sont compris.'
      : 'Toute la maison pour vous' + (CAPA ? ', jusqu’à ' + CAPA + ' personnes' : '') + (NCH ? ', ' + nbTxt(NCH) + ' chambre' + (NCH > 1 ? 's' : '') : '') + ' : on pose les sacs, et le séjour commence.';
    var corps;
    if (CH) corps = '<div class="chambres-l">' + CHAMBRES.slice(0, 3).map(function (c, i) { return chambreBloc(c, A.chambres[i], i); }).join('') + '</div>';
    else corps = '<div class="gite-trio">' + photo(A.chambres[0], { cls: 'rvp a', g: 'g-jour', ratio: '3/2', sizes: '(min-width: 900px) 50vw, 100vw' }) + photo(A.gite[0], { cls: 'rvp b', g: 'g-jour', ratio: '4/5', sizes: '(min-width: 900px) 25vw, 50vw' }) + photo(A.gite[1], { cls: 'rvp c', g: 'g-jour', ratio: '4/5', sizes: '(min-width: 900px) 25vw, 50vw' }) + '</div>' +
      '<div class="gite-info"><p class="rv">' + giteDetails() + '</p><div class="bts rv">' + lien('reserver', 'Demander mes dates ' + FL, 'bt plein') + '</div></div>';
    var plus = CH && CHAMBRES.length > 3 ? '<p class="rv plus">' + lien('chambres', 'Les ' + CHAMBRES.length + ' chambres ' + FL, 'bt') + '</p>' : '';
    return sect('midi', 'chambres-s', moment(HEURES.chambres, CH ? 'Où dormir' : 'La maison', CH ? 'Les <em>chambres</em>' : 'Le <em>gîte</em>', 'm-droite') + '<p class="intro rv">' + intro + '</p>' + corps + plus);
  }
  function giteDetails() {
    var d = [];
    if (CAPA) d.push(CAPA + ' personnes'); if (NCH) d.push(NCH + ' chambre' + (NCH > 1 ? 's' : ''));
    EQ.slice(0, 4).forEach(function (q) { d.push(q.toLowerCase()); });
    return d.length ? cap(d.join(', ')) + '.' : 'Couchages, cuisine, confort : à préciser avec vos mots.';
  }

  function comment(km) { return km <= 2 ? 'à pied' : km <= 12 ? 'à vélo' : 'en voiture'; }
  function listeLieux(n) {
    var l = AUTOUR.concat(VILLES.map(function (v) { return [v[0], 'ville', v[1]]; })).slice(0, n);
    if (!l.length) return '<p class="attente rv">Ici, les lieux à voir autour de la maison, avec leurs distances : le marché, la balade du matin, le château, la rivière.</p>';
    return '<ol class="lieux">' + l.map(function (a) { return '<li class="rv"><span class="lieu">' + e(a[0]) + '<small>' + e(cap(a[1])) + '</small></span><span class="dist">' + a[2] + '&nbsp;km<small>' + comment(a[2]) + '</small></span></li>'; }).join('') + '</ol>';
  }
  function blocAutour() {
    return sect('apres', 'autour-s', moment(HEURES.autour, 'Se promener', 'Autour de <em>' + e(VILLE) + '</em>', 'm-gauche') +
      '<div class="autour-grille">' + photo(A.pays, { cls: 'rvp para', g: 'g-apres', ratio: '4/5', sizes: '(min-width: 900px) 40vw, 100vw', alt: 'Le pays autour de ' + VILLE }) +
      '<div><p class="intro rv">Ce qu’il y a à voir, du plus proche au plus loin.</p>' + listeLieux(5) + '<p class="rv">' + lien('autour', 'Tout ce qu’il y a autour ' + FL, 'bt') + '</p></div></div>');
  }

  function blocDore() {
    var titre, sous, liste = A.montage.slice();
    /* la galerie est rangée de la plus claire à la plus sombre : elle passe du jour au soir */
    liste.sort(function (a, b) { return (b.lum - .25 * b.chaud) - (a.lum - .25 * a.chaud); });
    if (A.illuMontage) { titre = 'Une maison où l’on <em>dort bien</em>'; sous = 'Photos d’illustration, à remplacer par les vôtres : la page se met en forme toute seule, avec 3 photos comme avec 30.'; }
    else { titre = 'La maison en <em>' + (NP) + '&nbsp;photos</em>'; sous = 'Touchez une photo pour l’agrandir.'; }
    var n = liste.length;
    var planche = '<div class="planche" data-planche="montage">' + liste.map(function (p, i) { return photo(p, { groupe: 'montage', eti: A.illuMontage ? false : undefined, cls: 'rvp', g: 'g-prog', style: '--k:' + (n > 1 ? (i / (n - 1)).toFixed(2) : '0'), sizes: '(min-width: 900px) 33vw, 50vw' }); }).join('') + '</div>';
    var plus = !A.illuMontage && A.reportage.length > liste.length + 2 ? '<p class="plus rv">' + lien('chambres', 'Voir les ' + NP + ' photos ' + FL, 'bt') + '</p>' : '';
    return sect('dore dore2', 'dore-s', '<div class="dore-tete' + (A.dore && A.dore.petit ? ' petite' : '') + '">' + photo(A.dore, { cls: 'rvp large para', g: 'g-dore', sizes: '100vw', alt: 'La maison le soir' }) + '</div>' +
      '<div class="mont-tete"><h2 class="titre rvl">' + titre + '</h2><p class="rv">' + sous + '</p></div>' + planche + plus);
  }

  function blocNuit(page) {
    var p = phaseLune(new Date(AUJ.getTime() + 22 * 3600e3));
    var t = 'Cette nuit à ' + e(VILLE) + ', ' + nomLune(p) + '.';
    return sect('crep nuit', 'nuit-s', '<div class="nuit-grille">' + photo(A.nuit, { cls: 'rvp', g: 'g-nuit', ratio: '4/5', sizes: '(min-width: 900px) 34vw, 86vw', alt: 'Une chambre, le soir' }) +
      '<div class="nuit-texte">' + moment(HEURES.nuit, 'Réservation', 'Venez <em>dormir ici</em>', 'm-centre') +
      '<p class="rv">Choisissez vos dates, ' + e(HOTE) + ' vous confirme la disponibilité.</p>' +
      '<div class="bts rv">' + lien('reserver', 'Choisir mes nuits ' + FL, 'bt plein') + (TEL ? '<a class="bt" href="tel:' + TEL + '">Appeler, ' + TELTXT + '</a>' : '') + '</div></div></div>');
  }

  function tetePage(id, lab, titre, texte, ciel) {
    var pg = pageDe(id);
    return sect(ciel || pg.ciel, 'tete-page', moment(pg.h, lab, titre, 'm-page', 'h1') + (texte ? '<p class="intro rv">' + texte + '</p>' : ''));
  }

  function pageAccueil() { return heros() + blocMatin() + blocChambres() + blocAutour() + blocDore() + blocNuit(); }

  function pageChambres() {
    var t = tetePage('chambres', CH ? (NCH ? cap(nbTxt(NCH)) + ' chambre' + (NCH > 1 ? 's' : '') + ' à ' + e(VILLE) : 'Les chambres, à ' + e(VILLE)) : 'Le gîte, à ' + e(VILLE),
      CH ? 'Où l’on <em>dort</em>' : 'Toute la <em>maison</em>',
      CH ? 'Le petit-déjeuner et le linge sont compris.' : 'On arrive, on pose les sacs, le séjour commence.', 'midi');
    var ch = sect('midi', 'chambres-p', '<div class="chambres-l en-page">' + CHAMBRES.map(function (c, i) { return chambreBloc(c, A.pChambres[i], i, true); }).join('') + '</div>');
    var conf = sect('midi apres', 'confort', '<p class="lab rv">Le confort</p>' + (EQ.length ? '<p class="voix rv">' + e(cap(EQ.join(', ').toLowerCase())) + '.</p>' : '<p class="voix vide rv">Wifi, jardin, terrasse, cheminée : la liste se remplit avec vos mots.</p>'));
    var rep = '';
    if (A.reportage.length >= 4) {
      rep = sect('apres dore', 'reportage', '<div class="mont-tete"><h2 class="titre rvl">Toute la <em>maison</em></h2><p class="rv">' + A.reportage.length + ' photos de la maison. Touchez une photo pour l’agrandir.</p></div><div class="planche" data-planche="reportage">' +
        A.reportage.map(function (p) { return photo(p, { groupe: 'reportage', cls: 'rvp', g: 'g-jour', sizes: '(min-width: 900px) 33vw, 50vw' }); }).join('') + '</div>');
    }
    return t + ch + conf + rep + blocNuit(true);
  }

  function pageAutour() {
    var t = tetePage('autour', 'Autour de la maison', 'À voir près de <em>' + e(VILLE) + '</em>', 'Ce qu’il y a à voir, du plus proche au plus loin.', 'apres');
    var vue = sect('apres', 'vue', photo(A.pays2, { cls: 'rvp large para', g: 'g-apres', sizes: '100vw', alt: 'Le pays' }));
    var lieux = sect('apres', 'lieux-s', '<p class="lab rv">Du plus proche au plus loin</p>' + listeLieux(10));
    var adr = sect('apres dore', 'adresses-s', '<p class="lab rv">Les adresses ' + (PRENOM ? 'd’' + e(PRENOM) : 'de la maison') + '</p><h2 class="titre rvl">Celles qu’on ne trouve pas <em>dans les guides</em></h2>' +
      '<dl class="adresses"><div class="rv"><dt>Le marché</dt><dd>Le jour, l’endroit, ce qu’on y achète : à remplir.</dd></div><div class="rv"><dt>Une table pour le soir</dt><dd>Votre restaurant préféré, à quelques minutes.</dd></div><div class="rv"><dt>La balade du matin</dt><dd>Le chemin que vous conseillez à vos voyageurs.</dd></div></dl>');
    return t + vue + lieux + adr + blocNuit(true);
  }

  function pagePratique() {
    var t = tetePage('pratique', 'Infos pratiques', 'Avant de <em>venir</em>', 'Les prix, les horaires, ce qui est compris et le chemin.', 'dore');
    function ligne(lab, val, vide, txt) { return '<div class="ligne rv"><h3 class="lab">' + lab + '</h3><div><p class="val' + (vide ? ' vide' : '') + '">' + val + '</p>' + (txt ? '<p>' + txt + '</p>' : '') + '</div></div>'; }
    var p = sect('dore', 'prat-s', '<div class="prat">' +
      ligne('Tarifs', PRIX ? 'Dès ' + PRIX + ' €' : 'Vos tarifs ici', !PRIX, PRIX ? 'La nuit, ' + (CH ? 'petit-déjeuner compris' : 'pour la maison') + '. Le prix exact dépend des dates : ' + e(HOTE) + ' vous le confirme.' : 'Le prix de la nuit, selon la saison et le nombre de voyageurs.') +
      ligne('Horaires', 'À convenir', false, 'Donnez votre heure d’arrivée dans la demande, ' + e(HOTE) + ' s’organise.') +
      ligne('Compris', CH ? 'Petit-déjeuner et linge' : 'À préciser', !CH, CH ? 'Dans une chambre d’hôtes, le petit-déjeuner et le linge de maison sont compris dans le prix de la nuit.' : 'Draps, linge de toilette, ménage de fin de séjour : ce qui est compris, et ce qui se demande.') +
      (M.classement ? ligne('Classement', e(M.classement), false, '') : '') + '</div>');
    var faq = [
      CH ? ['Le petit-déjeuner est-il compris ?', 'Oui. Dans une chambre d’hôtes, le petit-déjeuner et le linge de maison sont compris dans le prix de la nuit.'] : ['Que faut-il apporter ?', 'Demandez-le ' + e(A_HOTE) + ' dans votre message : draps, linge, bois pour la cheminée, chacun fait à sa façon.'],
      ['Comment réserver ?', 'Sur la page Réserver : choisissez vos dates et envoyez la demande par SMS ou par mail. ' + e(HOTEC) + ' vous confirme la disponibilité.'],
      ['Les animaux sont-ils acceptés ?', EQ.some(function (q) { return /animaux/i.test(q); }) ? 'Oui, sur demande : dites-le dans votre message.' : 'Posez la question dans votre demande, ' + e(HOTE) + ' vous répondra.'],
      ['Peut-on se garer ?', EQ.some(function (q) { return /parking/i.test(q); }) ? 'Oui, la maison a un parking.' : 'Demandez-le dans votre message.'],
      ['À quelle heure arrive-t-on ?', 'Dites votre heure d’arrivée dans la demande ; ' + e(HOTE) + ' vous dira comment se passe l’accueil.']
    ].map(function (q) { return '<details class="rv"><summary>' + q[0] + '<i>+</i></summary><p>' + q[1] + '</p></details>'; }).join('');
    var f = sect('dore dore2', 'faq-s', '<p class="lab rv">Les questions des voyageurs</p><div class="faq">' + faq + '</div>');
    var gps = M.lat != null ? M.lat + ',' + M.lon : '';
    var v = sect('dore2', 'venir', '<p class="lab rv">Venir</p><h2 class="titre rvl">' + e(M.adr || VILLE) + (M.adr ? '<br><em>' + e((M.cp ? M.cp + ' ' : '') + VILLE) + '</em>' : '') + '</h2>' +
      '<p class="rv">' + (VILLES.length ? VILLES.map(function (x) { return e(x[0]) + ' à ' + x[1] + ' km'; }).join(', ') + '. ' : '') + 'Prévenez de votre heure d’arrivée.</p>' +
      (gps ? '<div class="bts rv"><a class="bt plein" href="https://www.google.com/maps/dir/?api=1&destination=' + gps + '" target="_blank" rel="noopener">Itinéraire ' + FL + '</a><a class="bt" href="https://waze.com/ul?ll=' + gps + '&navigate=yes" target="_blank" rel="noopener">Waze</a></div>' : ''));
    return t + p + f + v + blocNuit(true);
  }

  function pageReserver() {
    var puces = CH && CHAMBRES.length > 1 ? '<div class="champ"><h3 class="lab">La chambre</h3><div class="puces" data-ch><button type="button" aria-pressed="true" data-v="">Peu importe</button>' + CHAMBRES.map(function (c) { return '<button type="button" aria-pressed="false" data-v="' + e(c.nom) + '">' + e(c.nom) + '</button>'; }).join('') + '</div></div>' : '';
    var bts = (MOBILE ? '<a class="bt plein" data-envoi="sms" href="#">Envoyer par SMS ' + FL + '</a>' : '') + (MAIL ? '<a class="bt' + (MOBILE ? '' : ' plein') + '" data-envoi="mail" href="#">Par mail</a>' : '') + (TEL ? '<a class="bt" href="tel:' + TEL + '">Appeler</a>' : '');
    var t = tetePage('reserver', 'Réservation', 'Vos <em>dates</em>', 'Choisissez l’arrivée et le départ, puis envoyez la demande. ' + e(HOTEC) + ' vous confirme la disponibilité.', 'crep');
    var compo = sect('nuit', 'compo', '<div class="compo-grille"><div class="cal-zone"><div class="cal-nav"><button type="button" data-cal="-1" aria-label="Mois précédent">←</button><button type="button" data-cal="1" aria-label="Mois suivant">→</button></div><div class="cal" data-cal-zone></div><div class="nuit-info" data-nuit-info></div></div>' +
      '<div class="champs"><div class="champ"><h3 class="lab">Les voyageurs</h3><div class="pas"><span>Adultes</span><span class="ctl"><button type="button" data-pas="ad,-1" aria-label="Un adulte de moins">−</button><output data-o="ad">2</output><button type="button" data-pas="ad,1" aria-label="Un adulte de plus">+</button></span></div>' +
      '<div class="pas"><span>Enfants</span><span class="ctl"><button type="button" data-pas="en,-1" aria-label="Un enfant de moins">−</button><output data-o="en">0</output><button type="button" data-pas="en,1" aria-label="Un enfant de plus">+</button></span></div></div>' +
      puces + '<div class="champ"><label class="lab" for="f-prenom">Votre prénom</label><input id="f-prenom" autocomplete="given-name" placeholder="Camille"></div>' +
      '<div class="champ"><label class="lab" for="f-mot">Un mot</label><textarea id="f-mot" rows="3" placeholder="Nous arriverons vers 18 h, avec un chien très sage."></textarea></div></div>' +
      '<div class="lettre"><p class="lab">Votre demande</p><p class="voix" data-phrase></p><div class="bts">' + bts + '</div><small>Le message s’ouvre prêt à envoyer. Aucun paiement en ligne.</small></div></div>');
    return t + compo;
  }

  function tete() {
    return (SANSBANDE ? '' : '<div class="apercu"><p>Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>') +
      '<header class="tete"><a class="marque" href="#accueil" data-page="accueil"><b>' + e(NOM) + '</b></a>' +
      '<nav aria-label="Pages">' + PAGES.map(function (p) { return p.id === 'reserver' ? '' : lien(p.id, p.nom); }).join('') + '</nav>' +
      lien('reserver', 'Réserver', 'resa') + '<button class="btmenu" type="button" aria-expanded="false" aria-controls="menu">Menu</button></header>' +
      '<div class="menu" id="menu" role="dialog" aria-label="Menu"><div class="haut"><span class="lab">' + e(NOM) + '</span><button class="fermer" type="button">Fermer</button></div><ol>' +
      PAGES.map(function (p, i) { return '<li>' + lien(p.id, '<span>' + p.nom + '</span><i class="no">0' + (i + 1) + '</i>') + '</li>'; }).join('') + '</ol><div class="bas">' + (TEL ? '<a class="bt plein" href="tel:' + TEL + '">Appeler, ' + TELTXT + '</a>' : '') + '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></div>';
  }

  function pied() {
    var credits = (M.credits || []).join(', ');
    var pol = { didone: 'Bodoni Moda, Hanken Grotesk', gare: 'Six Caps, Bodoni Moda, Jost', affiche: 'Big Shoulders, Young Serif, Hanken Grotesk' }[H.getAttribute('data-polices')] || 'Bodoni Moda, Hanken Grotesk';
    // 10/12 : le pied reste dans la nuit jusqu'en bas (plus de fondu vers l'aube)
    return '<footer class="pied" data-ciel="nuit@0 nuit0@100" data-ton="sombre">' + nomFit(NOM, .3, 'rvl', 'p', .32) +
      '<div class="cols"><div><h3 class="lab">Les pages</h3><ul>' + PAGES.map(function (p) { return '<li>' + lien(p.id, p.nom) + '</li>'; }).join('') + '</ul></div>' +
      '<div><h3 class="lab">' + e(HOTEC) + '</h3><ul>' + (TEL ? '<li><a href="tel:' + TEL + '">' + TELTXT + '</a></li>' : '') + (MAIL ? '<li><a href="mailto:' + e(MAIL) + '">' + e(MAIL) + '</a></li>' : '') + '<li>' + e((M.adr ? M.adr + ', ' : '') + (M.cp ? M.cp + ' ' : '') + VILLE) + '</li></ul></div>' +
      '<div><h3 class="lab">Votre site peut avoir autant de pages que vous voulez</h3><p class="pages-plus">Une page par chambre, la table d’hôtes, le livre d’or, les bons cadeaux, les séjours à thème, la maison au fil des saisons, le site en anglais et en allemand.</p></div></div>' +
      '<p class="credits">' + (credits ? 'Photos d’illustration (Pexels) : ' + e(credits) + ', à remplacer par les vôtres. ' : '') + (M.photos_credit ? e(cap(M.photos_credit)) + '. ' : '') + 'Typographies libres : ' + pol + '.</p>' +
      '<div class="signe"><a class="kz kz-grand" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
      '<p>Site imaginé par Kazura pour ' + e(NOM) + '. Il vous plaît ? Répondez simplement au message.</p></div></footer>';
  }

  /* ---------- on écrit la page ---------- */
  var corps = tete() + '<main>' +
    '<div class="page" data-p="accueil">' + pageAccueil() + '</div>' +
    '<div class="page" data-p="chambres">' + pageChambres() + '</div>' +
    '<div class="page" data-p="autour">' + pageAutour() + '</div>' +
    '<div class="page" data-p="pratique">' + pagePratique() + '</div>' +
    '<div class="page" data-p="reserver">' + pageReserver() + '</div>' +
    '</main>' + pied() +
    '<div class="passage" aria-hidden="true"><div class="ciel-p"></div><p class="grande"></p><p class="lab"></p></div>' +
    '<div class="vis" role="dialog" aria-label="Photo"><img alt=""><button class="fx" type="button" aria-label="Fermer">✕</button><button class="pr" type="button" aria-label="Photo précédente">←</button><button class="sv" type="button" aria-label="Photo suivante">→</button><p class="cpt"></p></div>';
  var hote = D.createElement('div'); hote.innerHTML = corps;
  // espaces insécables à la française : jamais de « ? », « : », « ! » ou « ; » seul en début de ligne
  (function () { var w = D.createTreeWalker(hote, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) { if (/ [?:!;»]|« /.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/ ([?:!;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); } })();
  while (hote.firstChild) D.body.appendChild(hote.firstChild);
  D.title = M.titre || NOM;

  /* ---------- le ciel posé le long de la page : un seul dégradé, des arrêts au milieu de chaque moment ---------- */
  function peint(zone) {
    if (!zone) return;
    var y0 = zone.getBoundingClientRect().top + W.scrollY, arrets = [];
    var secs = zone.matches('[data-ciel]') ? [zone] : $$(':scope > [data-ciel]', zone);
    secs.forEach(function (s) {
      var r = s.getBoundingClientRect(), top = r.top + W.scrollY - y0, h = r.height;
      var ks = s.getAttribute('data-ciel').split(' ');
      // 10/12 : une section « nette » ne se fond pas dans la précédente : celle-ci garde sa couleur jusque sous l'arrondi
      if (s.hasAttribute('data-net') && arrets.length) {
        var avant = arrets[arrets.length - 1].split(' ')[0];
        arrets.push(avant + ' ' + Math.round(top + Math.min(h * .2, 160)) + 'px');
        s.style.background = 'linear-gradient(180deg,' + ks.map(function (k) { return CIEL[k.split('@')[0]] || CIEL.midi; }).join(',') + ')';
      }
      var lum = 0;
      ks.forEach(function (k0, i) {
        var k = k0.split('@')[0], c = CIEL[k] || CIEL.midi;
        var f = k0.indexOf('@') > 0 ? +k0.split('@')[1] / 100 : (ks.length === 1 ? .5 : .18 + .64 * i / (ks.length - 1));
        arrets.push(c + ' ' + Math.round(top + h * f) + 'px');
        lum += lumi(c);
      });
      lum /= ks.length;
      ks = ks.map(function (k) { return k.split('@')[0]; });
      var mid = CIEL[ks[Math.floor((ks.length - 1) / 2)]] || CIEL.midi;
      s.classList.toggle('sombre', s.getAttribute('data-ton') ? s.getAttribute('data-ton') === 'sombre' : lum < .3);
      s.style.setProperty('--bx', mid);
      // le mot en italique garde sa couleur du soir, sauf quand le ciel de la section a la même : il prend alors la nuit
      var sb = s.classList.contains('sombre'), acc = sb ? CIEL.dore : CIEL.dore2;
      var pale = ks.some(function (k) { var a = lumi(acc), b = lumi(CIEL[k] || CIEL.midi); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05) < 2.2; });
      if (pale) s.style.setProperty('--acc', sb ? '#f7f0e4' : 'rgb(' + rgb(CIEL.dore2).map(function (v, i) { return Math.round(v + (rgb(CIEL.nuit)[i] - v) * .5); }).join(',') + ')'); else s.style.removeProperty('--acc');
      $$('.ph.g-auto', s).forEach(function (f) { f.classList.remove('g-auto'); f.classList.add(GRADE[ks[0]] || 'g-jour'); });
    });
    if (arrets.length) zone.style.background = 'linear-gradient(180deg,' + arrets.join(',') + ')';
  }
  function peintTout() {
    var pa = $('.page.active');
    peint(pa); peint($('.pied'));
    var prem = pa && $(':scope > [data-ciel]', pa);
    if (prem) D.body.style.backgroundColor = CIEL[prem.getAttribute('data-ciel').split(' ')[0]];
  }

  /* ---------- les noms en grand : ajustés à la largeur, coupés entre les mots seulement ---------- */
  function morceaux(txt) {
    var out = [];
    txt.split(/\s+/).forEach(function (m, i) {
      var p = m.length > 12 ? m.split(/(?<=-)/) : [m];
      p.forEach(function (q, j) { out.push({ t: q, sep: i > 0 && j === 0 ? ' ' : '' }); });
    });
    return out;
  }
  function ajuste(el) {
    var txt = el.getAttribute('data-fit'); if (!txt) return;
    var larg = el.clientWidth; if (!larg) return;
    var maxh = (W.innerWidth >= 900 && el.getAttribute('data-maxhd') ? +el.getAttribute('data-maxhd') : (+el.getAttribute('data-maxh') || .4)) * W.innerHeight;
    var lh = parseFloat(getComputedStyle(el).lineHeight) / parseFloat(getComputedStyle(el).fontSize) || .95;
    var m = morceaux(txt), n = m.length;
    var mes = D.createElement('span'); mes.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font-size:100px;left:0;top:0';
    el.appendChild(mes);
    var cache = {};
    function larg100(a, b) { var k = a + ',' + b; if (cache[k] != null) return cache[k]; var s = ''; for (var i = a; i < b; i++) s += (i > a ? m[i].sep : '') + m[i].t; mes.textContent = s; return (cache[k] = mes.getBoundingClientRect().width); }
    var meilleur = null;
    var plafond = +(getComputedStyle(el).getPropertyValue('--plafond')) || 260;
    function essaie(coupes) {
      var lignesT = [], w = 0, a = 0;
      coupes.concat([n]).forEach(function (b) { w = Math.max(w, larg100(a, b)); var s = ''; for (var i = a; i < b; i++) s += (i > a ? m[i].sep : '') + m[i].t; lignesT.push(s); a = b; });
      var L = lignesT.length;
      var taille = Math.min(larg * .99 / w * 100, maxh / (L * lh), plafond);
      var score = taille * (1 - .12 * (L - 1));
      if (!meilleur || score > meilleur.score) meilleur = { score: score, taille: taille, l: lignesT };
    }
    function rec(debut, reste, coupes) {
      if (reste === 0) { essaie(coupes); return; }
      for (var i = debut + 1; i <= n - reste; i++) rec(i, reste - 1, coupes.concat([i]));
    }
    for (var L = 1; L <= Math.min(4, n); L++) rec(0, L - 1, []);
    el.removeChild(mes);
    el.style.fontSize = Math.floor(meilleur.taille) + 'px';
    el.innerHTML = meilleur.l.map(function (s) { return lignes(e(s)); }).join('');
  }
  function ajusteTout() { $$('[data-fit]').forEach(function (el) { if (el.offsetParent !== null) ajuste(el); }); }

  /* ---------- la planche justifiée : chaque rangée remplit la largeur, jamais de trou ---------- */
  function planche(el) {
    var items = $$('.ph', el); if (!items.length) return;
    var larg = el.clientWidth; if (!larg) return;
    var gap = larg < 600 ? 6 : 10, cible = larg < 600 ? 170 : larg < 1100 ? 240 : 300;
    var r = items.map(function (f) { var g = GROUPES[f.getAttribute('data-ouvre')]; var p = g ? g[+f.getAttribute('data-i')] : null; var a = p ? p.l / p.h : 1.5; return clamp(a, .62, 2.1); });
    var rangs = [], cur = [], somme = 0, compte = 0;
    for (var i = 0; i < items.length; i++) {
      compte++;
      var seul = r[i] > 1.3 && compte % 7 === 0 && larg >= 600;
      if (seul && cur.length) { rangs.push(cur); cur = []; somme = 0; }
      cur.push(i); somme += r[i];
      if (seul || somme * cible + (cur.length - 1) * gap >= larg) { rangs.push(cur); cur = []; somme = 0; }
    }
    if (cur.length) {
      var haut = function (rg) { var t = rg.reduce(function (a, i) { return a + r[i]; }, 0); return (larg - (rg.length - 1) * gap) / t; };
      var prev = rangs[rangs.length - 1];
      while (prev && prev.length > 2 && haut(cur) > cible * 1.7 && haut(prev.slice(0, -1)) < cible * 2.2) cur.unshift(prev.pop());
      if (haut(cur) > cible * 2.4 && prev && !(cur.length === 1 && r[cur[0]] > 1.3)) rangs[rangs.length - 1] = prev.concat(cur); else rangs.push(cur);
    }
    var frag = D.createDocumentFragment();
    rangs.forEach(function (rg) {
      var s = rg.reduce(function (a, i) { return a + r[i]; }, 0);
      var h = Math.min((larg - (rg.length - 1) * gap) / s, rg.length === 1 ? Math.min(W.innerHeight * .78, larg / r[rg[0]]) : 9999);
      var d = D.createElement('div'); d.className = 'rang'; d.style.gap = gap + 'px'; d.style.marginBottom = gap + 'px';
      rg.forEach(function (i) { items[i].style.width = (h * r[i]) + 'px'; items[i].style.height = h + 'px'; d.appendChild(items[i]); });
      if (rg.length === 1) d.style.justifyContent = 'center';
      frag.appendChild(d);
    });
    el.innerHTML = ''; el.appendChild(frag);
  }
  function planches() { $$('[data-planche]').forEach(function (el) { if (el.offsetParent !== null) planche(el); }); }
  // 10/12 : le calque de devant ne couvre que le bas de la dernière ligne du nom, quelle que soit sa taille
  function masque() {
    var sc = $('.h2-scene'), t = $('.h2-titre'), nm = $('.h2-nom'), dv = $('.h2-devant');
    if (!sc || !t || !nm || !dv || !sc.offsetHeight) return;
    var ls = $$('.l', nm), last = ls[ls.length - 1], lh = last ? last.offsetHeight : nm.offsetHeight;
    var bas = t.offsetTop + nm.offsetTop + nm.offsetHeight, H0 = sc.offsetHeight;
    dv.style.setProperty('--m1', ((bas - lh * .42) / H0 * 100).toFixed(1) + '%');
    dv.style.setProperty('--m2', ((bas - lh * .04) / H0 * 100).toFixed(1) + '%');
  }
  function miseEnPage() { ajusteTout(); planches(); peintTout(); masque(); mesure(); }

  /* ---------- les pages : le temps passe d'une page à l'autre ---------- */
  var pageActive = null;
  function montre(id, sansPassage) {
    if (!$('.page[data-p="' + id + '"]')) id = 'accueil';
    if (id === pageActive) { aller(0); return; }
    var de = pageDe(pageActive || 'accueil'), vers2 = pageDe(id);
    function bascule() {
      $$('.page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-p') === id); });
      $$('.tete nav a, .menu li a, .tete .resa').forEach(function (a) { if (a.getAttribute('data-page') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      pageActive = id;
      H.setAttribute('data-page', id);
      H.classList.toggle('nom-vu', id !== 'accueil');
      aller(0, true);
      // après le passage, l'heure de la page est déjà arrivée : elle ne roule pas une seconde fois
      var g0 = !sansPassage && !CALME && $('.page.active .tete-page .grande');
      if (g0) { g0.setAttribute('data-fait', ''); g0.classList.add('vu'); }
      miseEnPage(); observe();
      if (id === 'reserver') calendrier();
      try { history.replaceState(null, '', id === 'accueil' ? location.pathname + location.search : '#' + id); } catch (x) {}
    }
    if (sansPassage || CALME) { bascule(); return; }
    var pa = $('.passage');
    // le ciel qui monte : en haut celui de la page suivante, en bas encore un peu celui qu'on quitte (le temps passe)
    // 10/12 : un voile courbe de la couleur de la page suivante, sans texte (plus d'heure ni de mot répété) ;
    // la page quittée s'efface et recule pendant qu'il monte, la nouvelle arrive en remontant doucement
    $('.ciel-p', pa).style.background = CIEL[vers2.ciel];
    $('.grande', pa).innerHTML = ''; $('.lab', pa).textContent = '';
    pa.classList.remove('part', 'monte'); void pa.offsetWidth;
    pa.classList.add('monte'); H.classList.add('quitte');
    setTimeout(function () { bascule(); H.classList.remove('quitte'); H.classList.add('arrive'); }, 760);
    setTimeout(function () { pa.classList.add('part'); }, 820);
    setTimeout(function () { pa.classList.remove('monte', 'part'); H.classList.remove('arrive'); }, 1750);
  }
  D.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[data-page], button[data-page]');
    if (a) {
      ev.preventDefault();
      var ch = a.getAttribute('data-chambre'); if (ch != null && ch !== '') { etat.ch = ch; phrase(); }
      fermeMenu();
      montre(a.getAttribute('data-page'));
    }
  });

  /* le menu du téléphone : la journée en cinq heures */
  var menu = $('.menu'), btm = $('.btmenu');
  function fermeMenu() { menu.classList.remove('ouvert'); btm.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  btm.addEventListener('click', function () { menu.classList.add('ouvert'); btm.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); setTimeout(function () { var a = $('a', menu); if (a) a.focus(); }, 300); });
  $('.fermer', menu).addEventListener('click', fermeMenu);
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { fermeMenu(); fermeVis(); } });

  /* ---------- le défilement doux ---------- */
  var lenis = null;
  if (!CALME && W.Lenis) { lenis = new W.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: .95, touchMultiplier: 1.4 }); }
  function aller(y, net) { if (lenis) lenis.scrollTo(y, { immediate: !!net, force: true }); else W.scrollTo(0, y); }
  var sy = 0, besoin = true, vh = W.innerHeight, h2t = $('.heros2 .h2-titre');
  if (lenis) lenis.on('scroll', function (l) { sy = l.scroll; besoin = true; });
  W.addEventListener('scroll', function () { if (!lenis) { sy = W.scrollY; besoin = true; } }, { passive: true });
  var mes = { para: [] };
  function mesure() {
    var y = W.scrollY;
    mes.para = $$('.page.active .para img').map(function (im) { var r = im.parentNode.getBoundingClientRect(); return { im: im, haut: r.top + y, h: r.height }; });
    besoin = true;
  }
  function image(t) {
    if (lenis) lenis.raf(t);
    if (besoin) {
      besoin = false;
      if (!CALME && !FIXE && h2t && pageActive === 'accueil' && sy < vh * 1.2) h2t.style.transform = 'translate3d(0,' + (sy * .42).toFixed(1) + 'px,0)';
      if (!CALME && !FIXE) mes.para.forEach(function (o) {
        var p = (sy + vh - o.haut) / (vh + o.h);
        if (p > -.1 && p < 1.1) o.im.style.transform = 'translate3d(0,' + ((p - .5) * -10).toFixed(2) + '%,0) scale(1.12)';
      });
    }
    W.requestAnimationFrame(image);
  }
  W.requestAnimationFrame(image);
  var tRes, l0 = W.innerWidth;
  W.addEventListener('resize', function () { clearTimeout(tRes); tRes = setTimeout(function () { vh = W.innerHeight; if (Math.abs(W.innerWidth - l0) > 2) { l0 = W.innerWidth; miseEnPage(); } else { peintTout(); mesure(); } }, 160); });

  /* ---------- apparitions : chaque photo se lève comme le jour, chaque heure roule depuis la précédente ---------- */
  var io = 'IntersectionObserver' in W ? new IntersectionObserver(function (en) {
    var rang = 0;
    en.forEach(function (x) {
      if (!x.isIntersecting) return;
      var t = x.target;
      // 10/12 : ce qui entre ensemble à l'écran apparaît l'un après l'autre, sans se presser
      var dl = Math.min(rang++, 5) * .14;
      if (dl) { if (t.classList.contains('rvp')) { var im = t.querySelector('img'); if (im) im.style.transitionDelay = dl + 's'; } else t.style.transitionDelay = dl + 's'; }
      t.classList.add('vu'); io.unobserve(t);
      var h = t.querySelector && t.querySelector('.roulante');
      if (h && !t.closest('.heros') && !t.hasAttribute('data-fait')) {
        var avant = 0, toutes = $$('.page.active .roulante'), i = toutes.indexOf(h);
        avant = i > 0 ? +toutes[i - 1].getAttribute('data-min') : (+h.getAttribute('data-min') - 150);
        roule(h, avant, 1100);
      }
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: .08 }) : null;
  var ioN = 'IntersectionObserver' in W ? new IntersectionObserver(function (en) {
    en.forEach(function (x) { if (pageActive === 'accueil') H.classList.toggle('nom-vu', !x.isIntersecting && x.boundingClientRect.top < 0); });
  }, { threshold: 0 }) : null;
  var nomHeros = $('.page[data-p="accueil"] .heros .nomg'); if (ioN && nomHeros) ioN.observe(nomHeros);
  function observe() {
    $$('.page.active .rv, .page.active .rvl, .page.active .rvp, .page.active .grande, .pied .rvl').forEach(function (el) {
      if (el.classList.contains('vu') || el.closest('.heros')) return;
      if (!io || CALME) el.classList.add('vu'); else io.observe(el);
    });
  }

  /* ---------- 10/12 : les questions s'ouvrent en douceur (la hauteur glisse, la réponse monte en fondu) ---------- */
  $$('.faq details').forEach(function (d) {
    var s = $('summary', d), p = $('p', d), anim = null;
    if (!s || !p || !p.animate) return;
    s.addEventListener('click', function (ev) {
      if (CALME) return;
      ev.preventDefault();
      if (anim) anim.cancel();
      var ouvrir = !d.open || d.classList.contains('ferme');
      d.classList.toggle('ferme', !ouvrir);
      if (ouvrir) d.open = true;
      var h = p.scrollHeight;
      var a = { height: '0px', paddingBottom: '0px', opacity: 0, transform: 'translate3d(0,-10px,0)' }, b = { height: h + 'px', paddingBottom: '20px', opacity: 1, transform: 'none' };
      p.style.overflow = 'hidden';
      anim = p.animate(ouvrir ? [a, b] : [b, a], { duration: ouvrir ? 620 : 460, easing: 'cubic-bezier(.22, 1, .36, 1)' });
      anim.onfinish = function () { anim = null; p.style.overflow = ''; if (!ouvrir) { d.open = false; d.classList.remove('ferme'); } };
    });
  });

  /* ---------- la visionneuse : la photo telle qu'elle est, sans étalonnage ---------- */
  var vis = $('.vis'), visG = null, visI = 0;
  function montreVis() { var p = GROUPES[visG][visI]; $('img', vis).src = p.s; $('.cpt', vis).textContent = (visI + 1) + ' / ' + GROUPES[visG].length + (p.illu ? ', photo d’illustration' : ''); }
  function ouvreVis(g, i) { visG = g; visI = i; montreVis(); vis.classList.add('ouverte'); if (lenis) lenis.stop(); $('.fx', vis).focus(); }
  function fermeVis() { if (!vis.classList.contains('ouverte')) return; vis.classList.remove('ouverte'); if (lenis) lenis.start(); }
  function pas(d) { var n = GROUPES[visG].length; visI = (visI + d + n) % n; montreVis(); }
  D.addEventListener('click', function (ev) { var f = ev.target.closest('[data-ouvre]'); if (f) ouvreVis(f.getAttribute('data-ouvre'), +f.getAttribute('data-i')); });
  D.addEventListener('keydown', function (ev) {
    var f = ev.target.closest && ev.target.closest('[data-ouvre]');
    if (f && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); ouvreVis(f.getAttribute('data-ouvre'), +f.getAttribute('data-i')); }
    if (vis.classList.contains('ouverte')) { if (ev.key === 'ArrowLeft') pas(-1); if (ev.key === 'ArrowRight') pas(1); }
  });
  $('.fx', vis).addEventListener('click', fermeVis);
  $('.pr', vis).addEventListener('click', function () { pas(-1); });
  $('.sv', vis).addEventListener('click', function () { pas(1); });
  vis.addEventListener('click', function (ev) { if (ev.target === vis) fermeVis(); });
  var tx0 = null;
  vis.addEventListener('touchstart', function (ev) { tx0 = ev.touches[0].clientX; }, { passive: true });
  vis.addEventListener('touchend', function (ev) { if (tx0 == null) return; var d = ev.changedTouches[0].clientX - tx0; if (Math.abs(d) > 40) pas(d < 0 ? 1 : -1); tx0 = null; });

  /* ---------- réserver la nuit : la demande se compose ---------- */
  var etat = { arr: null, dep: null, ad: 2, en: 0, ch: '', m0: 0 };
  function jourTxt(d, court) { return (court ? JOURS[d.getDay()].slice(0, 3) + '.' : JOURS[d.getDay()]) + ' ' + d.getDate() + (d.getDate() === 1 ? 'er' : '') + ' ' + (court ? MOIS[d.getMonth()].slice(0, 4).replace(/\.?$/, '') + '.' : MOIS[d.getMonth()]); }
  function nuits() { return etat.arr && etat.dep ? Math.round((etat.dep - etat.arr) / 864e5) : 0; }
  function calendrier() {
    var z = $('[data-cal-zone]'); if (!z) return;
    var nb = W.innerWidth >= 1100 ? 2 : 1, h = '';
    for (var k = 0; k < nb; k++) {
      var d0 = new Date(AUJ.getFullYear(), AUJ.getMonth() + etat.m0 + k, 1);
      h += '<div class="mois"><b>' + MOIS[d0.getMonth()] + ' ' + d0.getFullYear() + '</b><div class="jours">' + JC.map(function (j) { return '<span>' + j + '</span>'; }).join('');
      var dec = (d0.getDay() + 6) % 7; for (var i = 0; i < dec; i++) h += '<span></span>';
      var fin = new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate();
      for (var j = 1; j <= fin; j++) {
        var d = new Date(d0.getFullYear(), d0.getMonth(), j), t = d.getTime();
        var cls = (etat.arr && t === etat.arr.getTime()) || (etat.dep && t === etat.dep.getTime()) ? 'bout' : (etat.arr && etat.dep && t > etat.arr && t < etat.dep ? 'entre' : '');
        h += '<button type="button" data-j="' + t + '" class="' + cls + '"' + (d < AUJ ? ' disabled' : '') + ' aria-label="' + jourTxt(d) + '">' + j + '</button>';
      }
      h += '</div></div>';
    }
    z.innerHTML = h;
    phrase();
  }
  function infoNuit() {
    var z = $('[data-nuit-info]'); if (!z) return;
    // 10/12 : un récapitulatif simple (arrivée, départ, nuits), sans heures de soleil ni lune
    if (!etat.arr) { z.innerHTML = '<p>Choisissez le jour d’arrivée.</p>'; return; }
    if (!etat.dep) { z.innerHTML = '<p>Arrivée le <b>' + jourTxt(etat.arr) + '</b>. Choisissez le jour du départ.</p>'; return; }
    var n = nuits();
    z.innerHTML = '<p>Arrivée le <b>' + jourTxt(etat.arr) + '</b>, départ le <b>' + jourTxt(etat.dep) + '</b>\u00a0: ' + n + ' nuit' + (n > 1 ? 's' : '') + '.</p>';
  }
  function phrase() {
    var n = nuits(), s;
    var bj = PRENOM ? PRENOM + ', j' : 'J';
    var quand = n ? n + ' nuit' + (n > 1 ? 's' : '') + ', du ' + jourTxt(etat.arr) + ' au ' + jourTxt(etat.dep) : (etat.arr ? 'la nuit du ' + jourTxt(etat.arr) : '');
    var qui = etat.ad + ' adulte' + (etat.ad > 1 ? 's' : '') + (etat.en ? ' et ' + etat.en + ' enfant' + (etat.en > 1 ? 's' : '') : '');
    s = bj + (quand ? 'e voudrais réserver ' + quand : 'e voudrais réserver quelques nuits') + ', pour ' + qui + (etat.ch ? ', dans ' + etat.ch : '') + '.';
    var mot = ($('#f-mot') || {}).value; if (mot) s += ' ' + mot.trim();
    var pr = ($('#f-prenom') || {}).value; s += pr ? ' ' + pr.trim() : '';
    var zp = $('[data-phrase]'); if (zp) zp.textContent = s;
    var sms = $('[data-envoi="sms"]'), ml = $('[data-envoi="mail"]');
    if (sms) sms.href = 'sms:' + MOBILE + '?&body=' + encodeURIComponent(s);
    if (ml) ml.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Demande de réservation' + (n ? ', ' + n + ' nuit' + (n > 1 ? 's' : '') : '')) + '&body=' + encodeURIComponent(s);
    $$('[data-ch] button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === etat.ch)); });
    infoNuit();
  }
  D.addEventListener('click', function (ev) {
    var j = ev.target.closest('[data-j]');
    if (j) {
      var d = new Date(+j.getAttribute('data-j'));
      if (!etat.arr || etat.dep || d <= etat.arr) { etat.arr = d; etat.dep = null; } else etat.dep = d;
      calendrier(); return;
    }
    var c = ev.target.closest('[data-cal]'); if (c) { etat.m0 = clamp(etat.m0 + +c.getAttribute('data-cal'), 0, 18); calendrier(); return; }
    var p = ev.target.closest('[data-pas]');
    if (p) { var v = p.getAttribute('data-pas').split(','); etat[v[0]] = clamp(etat[v[0]] + +v[1], v[0] === 'ad' ? 1 : 0, 12); $('[data-o="' + v[0] + '"]').textContent = etat[v[0]]; phrase(); return; }
    var b = ev.target.closest('[data-ch] button'); if (b) { etat.ch = b.getAttribute('data-v'); phrase(); }
  });
  D.addEventListener('input', function (ev) { if (ev.target.id === 'f-mot' || ev.target.id === 'f-prenom') phrase(); });

  /* ---------- le chargement : la nuit, l'heure roule jusqu'au lever, le jour monte de l'horizon et allume la maison ---------- */
  function ouverture() {
    var ov = D.createElement('div'); ov.className = 'nuitv'; ov.setAttribute('aria-hidden', 'true');
    ov.style.background = 'linear-gradient(180deg,' + CIEL.nuit0 + ' 0%,' + CIEL.nuit0 + ' 56%,' + CIEL.aube2 + 'aa 70%,' + CIEL.aube2 + '00 100%)';
    D.body.appendChild(ov);
    var hh = $('.heros .heros-hr'), img = $('.heros .couv img'), imgs = $$('.heros .couv img'), revs = $$('.heros .rvh'), tete = $('.tete'), bande = $('.apercu');
    var f = hh ? rouleaux(hh, HEURES.lever - 150) : function () {};
    var pret = FIGE != null ? .45 : null, t0 = performance.now(), fini = false;
    var attente = [];
    if (D.fonts && D.fonts.ready) attente.push(D.fonts.ready);
    if (img && img.decode) attente.push(img.decode().catch(function () {}));
    var lim = new Promise(function (ok) { setTimeout(ok, 1300); });
    Promise.race([Promise.all(attente), lim]).then(function () { if (pret == null) pret = Math.max(.45, (performance.now() - t0) / 1000); });
    function dessine(t) {
      f(clamp((t - .05) / .95, 0, 1));
      var s = pret == null ? 99 : pret;
      var kc = lisse(s + .15, s + .8, t); if (hh) hh.style.color = 'rgb(' + [247, 240, 228].map(function (v, i) { return Math.round(v + ([27, 23, 18][i] - v) * kc); }).join(',') + ')';
      var k = doux((t - s) / 1.05);
      ov.style.transform = 'translate3d(0,' + (-k * 100).toFixed(2) + '%,0)';
      var l = sortie((t - s - .08) / 1.1);
      var filt = 'var(--f) var(--g) brightness(' + (.22 + .78 * l).toFixed(3) + ') saturate(' + (.3 + .7 * l).toFixed(3) + ') contrast(' + (1.25 - .25 * l).toFixed(3) + ')'; imgs.forEach(function (im) { im.style.filter = filt; });
      if (t >= s + .25) H.classList.add('leve');
      revs.forEach(function (el, i) { var q = sortie((t - s - .5 - i * .06) / .6); el.style.opacity = q.toFixed(3); el.style.transform = 'translate3d(0,' + ((1 - q) * 22).toFixed(1) + 'px,0)'; });
      var q2 = sortie((t - s - .75) / .5);
      if (tete) tete.style.opacity = q2.toFixed(3);
      if (bande) bande.style.opacity = q2.toFixed(3);
      return t >= s + 1.3 && t >= 1.3;
    }
    if (FIGE != null) { dessine(+FIGE); return; }
    function boucle(now) {
      if (fini) return;
      var t = (now - t0) / 1000;
      if (dessine(t) || t > 2.6) { termine(); return; }
      W.requestAnimationFrame(boucle);
    }
    W.requestAnimationFrame(boucle);
    function termine() {
      fini = true; f(1);
      ov.remove();
      imgs.forEach(function (im) { im.style.filter = ''; }); H.classList.add('leve');
      revs.forEach(function (el) { el.style.opacity = ''; el.style.transform = ''; el.classList.add('vu'); }); if (hh) hh.style.color = '';
      if (tete) tete.style.opacity = ''; if (bande) bande.style.opacity = '';
      H.classList.remove('ouverture');
      depart();
    }
  }

  /* ---------- départ ---------- */
  function depart() {
    if (lenis) lenis.start();
    observe(); mesure();
  }
  var h0 = (location.hash || '').slice(1);
  var debutPage = PAGES.some(function (p) { return p.id === h0; }) ? h0 : 'accueil';
  montre(debutPage, true);
  W.addEventListener('hashchange', function () { var h = (location.hash || '').slice(1); if (PAGES.some(function (p) { return p.id === h; })) montre(h); });
  var prets = D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve();
  if (H.classList.contains('ouverture') && debutPage === 'accueil') {
    if (lenis) lenis.stop();
    ouverture();
  } else {
    H.classList.remove('ouverture');
    $$('.heros .rvh').forEach(function (el) { el.classList.add('vu'); });
    setTimeout(function () { H.classList.add('leve'); }, 120);
  }
  prets.then(function () { miseEnPage(); if (!H.classList.contains('ouverture')) depart(); });
  W.addEventListener('load', function () { miseEnPage(); });
  phrase();
})();
