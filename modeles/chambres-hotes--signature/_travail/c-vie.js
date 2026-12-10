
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
    var cs = getComputedStyle(el);
    var lh = parseFloat(cs.lineHeight) / parseFloat(cs.fontSize) || 1;
    var plafond = parseFloat(cs.getPropertyValue('--max')) || 260;
    var m = morceaux(txt), n = m.length;
    var mes = D.createElement('span'); mes.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font-size:100px;left:0;top:0';
    el.appendChild(mes);
    var cache = {};
    function texte(a, b) { var s = ''; for (var i = a; i < b; i++) s += (i > a ? m[i].sep : '') + m[i].t; return s; }
    function larg100(a, b) { var k = a + ',' + b; if (cache[k] != null) return cache[k]; mes.textContent = texte(a, b); return (cache[k] = mes.getBoundingClientRect().width); }
    var meilleur = null;
    function essaie(coupes) {
      var lignesT = [], w = 0, a = 0;
      coupes.concat([n]).forEach(function (b) { w = Math.max(w, larg100(a, b)); lignesT.push(texte(a, b)); a = b; });
      var L = lignesT.length;
      var taille = Math.min(larg * .97 / w * 100, maxh / (L * lh), plafond);
      var score = taille * (1 - .2 * (L - 1));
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

  /* ---------- le défilement doux ---------- */
  var lenis = null;
  if (!CALME && W.Lenis) { lenis = new W.Lenis({ duration: 1.2, smoothWheel: true, wheelMultiplier: .9, touchMultiplier: 1.3 }); }
  function aller(y, net) { if (lenis) lenis.scrollTo(y, { immediate: !!net, force: true }); else W.scrollTo(0, y); }
  var sy = 0, besoin = true, vh = W.innerHeight, vw = W.innerWidth;
  if (lenis) lenis.on('scroll', function (l) { sy = l.scroll; besoin = true; });
  W.addEventListener('scroll', function () { if (!lenis) { sy = W.scrollY; besoin = true; } }, { passive: true });

  /* ---------- les pages ---------- */
  var pageActive = null;
  var passage = $('.passage');
  function montre(id, sansPassage, ancre) {
    if (!$('.page[data-p="' + id + '"]')) id = 'accueil';
    if (id === pageActive && !ancre) { aller(0); return; }
    function bascule() {
      $$('.page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-p') === id); });
      $$('.tete nav a, .menu li a').forEach(function (a) { if (a.getAttribute('data-page') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      pageActive = id;
      H.setAttribute('data-page', id);
      aller(0, true);
      ajusteTout(); observe(); mesure();
      if (id === 'reserver') calendrier();
      if (ancre) { var a = D.getElementById(ancre); if (a) aller(a.getBoundingClientRect().top + W.scrollY - (vw < 900 ? 70 : 90), true); }
      try { history.replaceState(null, '', id === 'accueil' ? location.pathname + location.search : '#' + id); } catch (x) {}
    }
    if (sansPassage || CALME || id === pageActive) { bascule(); return; }
    /* le passage : les deux battants de la couleur de la maison se ferment, la page change derrière, ils se rouvrent */
    passage.classList.remove('ouvre'); void passage.offsetWidth; passage.classList.add('ferme');
    setTimeout(function () { bascule(); passage.classList.remove('ferme'); passage.classList.add('ouvre'); setTimeout(function () { passage.classList.remove('ouvre'); }, 760); }, 560);
  }
  D.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[data-page], button[data-page]');
    if (a) {
      ev.preventDefault();
      var ch = a.getAttribute('data-chambre'); if (ch != null) { etat.ch = ch; phrase(); }
      fermeMenu();
      montre(a.getAttribute('data-page'), false, a.getAttribute('data-ancre'));
    }
  });

  /* le menu du téléphone : deux battants qui se ferment sur l'écran, les pages écrites dessus */
  var menu = $('.menu'), btm = $('.btmenu');
  function fermeMenu() { if (!menu.classList.contains('ouvert')) return; menu.classList.remove('ouvert'); btm.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  btm.addEventListener('click', function () { menu.classList.add('ouvert'); btm.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); });
  $('.fermer', menu).addEventListener('click', fermeMenu);
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { fermeMenu(); fermeVis(); } });

  /* ---------- mesures (jamais de lecture de mise en page dans le défilement) ---------- */
  var tete = $('.tete'), bande = $('.apercu'), flotte = $('.flotte');
  var mes = { allume: [], heros: null, gal: null, bandeH: 0, herosH: 0 };
  function mesure() {
    var y = W.scrollY; vh = W.innerHeight; vw = W.innerWidth;
    mes.bandeH = bande ? bande.offsetHeight : 0;
    H.style.setProperty('--bande', mes.bandeH + 'px');
    mes.allume = $$('.page.active [data-allume]').map(function (el) { var r = el.getBoundingClientRect(); return { el: el, w: $$('.w', el), haut: r.top + y, h: r.height, n: -1 }; });
    var hr = $('.page.active .heros');
    mes.heros = hr ? { el: hr, im: $('.h-ph', hr), txt: $('.h-txt', hr) } : null;
    mes.herosH = hr ? hr.offsetHeight + mes.bandeH : 0;
    var g = $('.page.active [data-galerie]');
    mes.gal = null;
    if (g) {
      var piste = $('.g-piste', g);
      g.style.height = '';
      piste.style.transform = '';
      if (vw >= 900 && !CALME) {
        var debord = piste.scrollWidth - vw;
        if (debord > 40) {
          g.style.height = (vh + debord) + 'px';
          var r = g.getBoundingClientRect();
          mes.gal = { piste: piste, haut: r.top + y, course: debord };
        }
      }
    }
    besoin = true;
  }
  function image(t) {
    if (lenis) lenis.raf(t);
    if (besoin) {
      besoin = false;
      /* l'en-tête suit la bande « Aperçu » puis reste en haut ; sur la photo d'accueil, il est transparent */
      var dec = Math.max(0, mes.bandeH - sy);
      tete.style.transform = 'translate3d(0,' + dec + 'px,0)';
      H.classList.toggle('sur-photo', pageActive === 'accueil' && sy < mes.herosH - 90);
      H.classList.toggle('defile', sy > 20);
      flotte.classList.toggle('vue', pageActive !== 'reserver' && sy > vh * .85 && !finVue);
      mes.allume.forEach(function (a) {
        var p = clamp((sy + vh * .8 - a.haut) / (a.h + vh * .3), 0, 1);
        var k = Math.round(p * a.w.length);
        if (k !== a.n) { a.w.forEach(function (w, i) { w.classList.toggle('on', i < k); }); a.n = k; }
      });
      if (mes.heros && !CALME && !FIXE && sy < vh * 1.2) {
        mes.heros.im.style.transform = 'translate3d(0,' + (sy * .28).toFixed(1) + 'px,0)';
        mes.heros.txt.style.transform = 'translate3d(0,' + (sy * .12).toFixed(1) + 'px,0)';
        mes.heros.txt.style.opacity = clamp(1 - sy / (vh * .7), 0, 1).toFixed(3);
      }
      if (mes.gal) {
        var p = clamp((sy - mes.gal.haut) / mes.gal.course, 0, 1);
        mes.gal.piste.style.transform = 'translate3d(' + (-p * mes.gal.course).toFixed(1) + 'px,0,0)';
      }
    }
    W.requestAnimationFrame(image);
  }
  W.requestAnimationFrame(image);
  var tRes;
  W.addEventListener('resize', function () { clearTimeout(tRes); tRes = setTimeout(function () { ajusteTout(); mesure(); if (pageActive === 'reserver') calendrier(); }, 160); });

  /* le bouton qui suit s'efface quand l'invitation à réserver ou le pied sont à l'écran (ils ont déjà leurs boutons) */
  var finVue = false, vusFin = new Set();
  var ioFin = 'IntersectionObserver' in W ? new IntersectionObserver(function (en) {
    en.forEach(function (x) { if (x.isIntersecting) vusFin.add(x.target); else vusFin.delete(x.target); });
    finVue = vusFin.size > 0; besoin = true;
  }) : null;
  if (ioFin) $$('.appel, .pied').forEach(function (el) { ioFin.observe(el); });

  /* ---------- apparitions ---------- */
  var io = 'IntersectionObserver' in W ? new IntersectionObserver(function (en) {
    en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: .06 }) : null;
  /* les fenêtres : les volets s'ouvrent quand la fenêtre est bien à l'écran, l'une après l'autre dans une rangée */
  var ioF = 'IntersectionObserver' in W ? new IntersectionObserver(function (en) {
    en.forEach(function (x) {
      if (!x.isIntersecting) return;
      var f = x.target, rang = f.closest('.f-rang'), k = rang ? $$('[data-fen]', rang).indexOf(f) : 0;
      setTimeout(function () { f.classList.add('ouvert'); }, 120 + k * 220);
      ioF.unobserve(f);
    });
  }, { threshold: .4 }) : null;
  function observe() {
    $$('.page.active .rv, .page.active .rvl, .page.active .rvp, .pied .rv').forEach(function (el) {
      if (el.classList.contains('vu')) return;
      if (!io || CALME) el.classList.add('vu'); else io.observe(el);
    });
    $$('.page.active [data-fen]').forEach(function (f) {
      if (f.classList.contains('ouvert')) return;
      if (!ioF || CALME) f.classList.add('ouvert'); else ioF.observe(f);
    });
  }

  /* ---------- la visionneuse ---------- */
  var vis = $('.vis'), visG = null, visI = 0;
  function montreVis() { var p = GROUPES[visG][visI]; $('img', vis).src = p.s; $('.cpt', vis).textContent = (visI + 1) + ' / ' + GROUPES[visG].length + (p.illu ? ', photo d’illustration' : ''); }
  function ouvreVis(g, i) { if (!GROUPES[g]) return; visG = g; visI = i; montreVis(); vis.classList.add('ouverte'); if (lenis) lenis.stop(); $('.fx', vis).focus(); }
  function fermeVis() { if (!vis.classList.contains('ouverte')) return; vis.classList.remove('ouverte'); if (lenis) lenis.start(); }
  function pas(d) { var n = GROUPES[visG].length; visI = (visI + d + n) % n; montreVis(); }
  D.addEventListener('click', function (ev) { if (ev.target.closest('a[data-page]')) return; var f = ev.target.closest('[data-ouvre]'); if (f) ouvreVis(f.getAttribute('data-ouvre'), +f.getAttribute('data-i')); });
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

  /* ---------- les questions : elles s'ouvrent en douceur ---------- */
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest('.faq .q > button'); if (!b) return;
    var q = b.parentNode, o = !q.classList.contains('ouvert');
    q.classList.toggle('ouvert', o); b.setAttribute('aria-expanded', String(o));
    setTimeout(mesure, 700);
  });

  /* ---------- réserver ---------- */
  var auj = new Date(); auj.setHours(0, 0, 0, 0);
  var etat = { arr: null, dep: null, ad: 2, en: 0, ch: '', m0: 0 };
  function jourTxt(d, court) { return (court ? JOURS[d.getDay()].slice(0, 3) + '.' : JOURS[d.getDay()]) + ' ' + d.getDate() + (d.getDate() === 1 ? 'er' : '') + ' ' + (court ? MCOURT[d.getMonth()] : MOIS[d.getMonth()]); }
  var MCOURT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  function nuits() { return etat.arr && etat.dep ? Math.round((etat.dep - etat.arr) / 864e5) : 0; }
  function calendrier() {
    var z = $('[data-cal-zone]'); if (!z) return;
    var nb = z.clientWidth >= 560 ? 2 : 1, h = '';
    for (var k = 0; k < nb; k++) {
      var d0 = new Date(auj.getFullYear(), auj.getMonth() + etat.m0 + k, 1);
      h += '<div class="mois"><p class="m-nom">' + cap(MOIS[d0.getMonth()]) + ' ' + d0.getFullYear() + '</p><div class="jours">' + JC.map(function (j) { return '<span>' + j + '</span>'; }).join('');
      var dec = (d0.getDay() + 6) % 7; for (var i = 0; i < dec; i++) h += '<span></span>';
      var fin = new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate();
      for (var j = 1; j <= fin; j++) {
        var d = new Date(d0.getFullYear(), d0.getMonth(), j), t = d.getTime();
        var cls = [];
        if (etat.arr && t === etat.arr.getTime()) cls.push('bout', 'a');
        if (etat.dep && t === etat.dep.getTime()) cls.push('bout', 'b');
        if (etat.arr && etat.dep && t > etat.arr && t < etat.dep) cls.push('entre');
        if (t === auj.getTime()) cls.push('auj');
        h += '<button type="button" data-j="' + t + '" class="' + cls.join(' ') + '"' + (d < auj ? ' disabled' : '') + ' aria-label="' + jourTxt(d) + '">' + j + '</button>';
      }
      h += '</div></div>';
    }
    z.innerHTML = h;
    $('[data-cal="-1"]').disabled = etat.m0 <= 0;
    phrase();
  }
  function phrase() {
    var n = nuits();
    var qui = pl(etat.ad, 'adulte') + (etat.en ? ' et ' + pl(etat.en, 'enfant') : '');
    var pr = (($('#f-prenom') || {}).value || '').trim();
    var mot = (($('#f-mot') || {}).value || '').trim();
    var s = 'Bonjour' + (PRENOM ? ' ' + PRENOM : '') + ', je souhaite réserver ' +
      (n ? pl(n, 'nuit') + ', du ' + jourTxt(etat.arr) + ' au ' + jourTxt(etat.dep) : etat.arr ? 'à partir du ' + jourTxt(etat.arr) : 'quelques nuits') +
      ', pour ' + qui + (etat.ch ? ', dans la chambre ' + etat.ch : '') + '. Est-ce disponible ?' + (mot ? ' ' + mot : '') + (pr ? ' ' + pr : '');
    $$('[data-envoi="sms"]').forEach(function (a) { a.href = 'sms:' + MOBILE + '?&body=' + encodeURIComponent(s); });
    $$('[data-envoi="mail"]').forEach(function (a) { a.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Demande de réservation' + (n ? ', ' + pl(n, 'nuit') : '')) + '&body=' + encodeURIComponent(s); });
    function met(k, v) { $$('[data-r="' + k + '"]').forEach(function (el) { el.textContent = v; }); }
    met('arr', etat.arr ? cap(jourTxt(etat.arr)) : 'à choisir');
    met('dep', etat.dep ? cap(jourTxt(etat.dep)) : 'à choisir');
    met('qui', qui);
    met('ch', etat.ch || 'peu importe');
    met('total', n ? pl(n, 'nuit') + (PRIX ? ', soit environ ' + (n * PRIX) + ' € (' + PRIX + ' € la nuit)' : '') : '');
    met('barre', n ? 'Du ' + jourTxt(etat.arr, true) + ' au ' + jourTxt(etat.dep, true) + ', ' + pl(n, 'nuit') : etat.arr ? 'Choisissez le départ' : 'Choisissez vos dates');
    var ct = $('[data-cal-titre]'); if (ct) ct.textContent = !etat.arr || etat.dep ? (etat.dep ? 'Séjour choisi' : 'L’arrivée') : 'Le départ';
    $$('[data-ch] button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === etat.ch)); });
    H.classList.toggle('dates-ok', n > 0);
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
    var b = ev.target.closest('[data-ch] button'); if (b) { etat.ch = b.getAttribute('data-v'); phrase(); return; }
    var en = ev.target.closest('[data-envoi]');
    if (en && !nuits()) { ev.preventDefault(); montre('reserver', true); var z = $('[data-cal-zone]'); if (z) { z.classList.remove('secoue'); void z.offsetWidth; z.classList.add('secoue'); } }
  });
  D.addEventListener('input', function (ev) { if (ev.target.id === 'f-mot' || ev.target.id === 'f-prenom') phrase(); });

