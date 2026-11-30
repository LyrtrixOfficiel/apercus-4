/* Espace ONE : toute la mise en scène, autour du lac (js/lac.js).
 *
 * - Le seuil : à la première visite, on entre par trois respirations (maintenir, relâcher) qui calment le lac.
 * - Chaque section donne l'état du lac qu'elle veut : data-lac="jour vent pan zoom y brume" ; entre deux sections,
 *   le lac passe de l'un à l'autre au défilement.
 * - Survoler un chemin ou un lien du menu montre l'état du lac de la page où il mène.
 * - « Où en êtes-vous ? » : chaque ressenti coché fait lever le vent ; choisir une durée le fait retomber.
 * - Entre deux pages : la page se retire, le lac glisse vers l'état de la page suivante, qui apparaît. Aucun voile.
 *
 * Le site ne lit pas le réglage « mouvements réduits » (sur le PC de Mathéo, Windows coupe les animations et un site
 * qui obéit y paraît figé). Version calme sur demande : ?calme=1 (retenu), ?calme=0.
 */
(function () {
  'use strict';

  var doc = document.documentElement;
  var corps = document.body;
  var params = new URLSearchParams(location.search);
  try {
    if (params.get('calme') === '1') localStorage.setItem('one-calme', '1');
    if (params.get('calme') === '0') localStorage.removeItem('one-calme');
  } catch (e) {}
  var CALME = false;
  try { CALME = localStorage.getItem('one-calme') === '1'; } catch (e) {}

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var borne = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lisse = function (x) { x = borne(x, 0, 1); return x * x * (3 - 2 * x); };
  var mel = function (a, b, k) { return a + (b - a) * k; };
  var lire = function (txt) { var v = String(txt).trim().split(/\s+/).map(Number); return { jour: v[0], vent: v[1], pan: v[2], zoom: v[3], y: v[4], brume: v[5] }; };
  var VH = innerHeight;

  /* ---------------- défilement doux ---------------- */
  var lenis = null;
  if (!CALME && window.Lenis) lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 0.95, touchMultiplier: 1.2 });
  window.oneLenis = lenis;
  var allerA = function (cible) {
    if (lenis) lenis.scrollTo(cible, { offset: -20, duration: 2, easing: function (t) { return 1 - Math.pow(1 - t, 4); } });
    else cible.scrollIntoView({ behavior: 'smooth' });
  };

  /* ---------------- le lac ---------------- */
  var toile = $('canvas.lac');
  var lacPret = false, quandPret = [];
  var lacOk = !!(window.Lac && toile && window.Lac.init(toile, {
    dossier: 'images/',
    pret: function () { lacPret = true; quandPret.forEach(function (f) { f(); }); quandPret = []; }
  }));
  if (!lacOk) { doc.classList.add('sans-lac'); lacPret = true; }
  var Lac = lacOk ? window.Lac : { regler: function () {}, imposer: function () {}, goutte: function () {}, dessiner: function () {}, versPhoto: function () { return [0, 0]; }, HORIZON: 0.6, etat: { jour: 1, vent: 0, pan: 0, zoom: 1, y: 0.5, brume: 0 }, temps: function () { return 0; } };
  var goutteEau = function (force) { Lac.goutte(0.3 + Math.random() * 0.4, Lac.HORIZON + 0.14 + Math.random() * 0.22, force); };

  var scenes = $$('[data-lac]').filter(function (el) { return el.tagName === 'SECTION'; }).map(function (el) {
    return { el: el, v: lire(el.getAttribute('data-lac')), haut: 0, bas: 0 };
  });
  var tons = $$('main > section, .pied').map(function (el) { return { el: el, ton: el.getAttribute('data-ton') || 'sombre', haut: 0, bas: 0 }; });
  function mesurer() {
    VH = innerHeight;
    var sy = scrollY;
    scenes.concat(tons).forEach(function (s) { var r = s.el.getBoundingClientRect(); s.haut = r.top + sy; s.bas = r.bottom + sy; });
  }

  // Arrivée depuis une autre page : le lac repart de l'état où on l'a laissé.
  var venu = null;
  try { venu = JSON.parse(sessionStorage.getItem('one-lac') || 'null'); sessionStorage.removeItem('one-lac'); } catch (e) {}
  if (venu) Lac.imposer(venu); else if (scenes.length) Lac.imposer(scenes[0].v);

  /* ---------------- ce que veut le lac à chaque image ---------------- */
  var survol = null;          // un lien survolé impose l'état du lac de sa page
  var auSeuil = false;        // pendant le seuil, c'est la respiration qui pilote
  var pilotes = {};

  function lacSelonDefilement() {
    if (!scenes.length) return;
    var milieu = scrollY + VH * 0.5, lac = null, ici = null;
    for (var i = 0; i < scenes.length; i++) {
      var s = scenes[i], suiv = scenes[i + 1];
      if (milieu >= s.haut && milieu <= s.bas) { lac = Object.assign({}, s.v); ici = s; break; }
      if (suiv && milieu > s.bas && milieu < suiv.haut) {
        var k = lisse((milieu - s.bas) / (suiv.haut - s.bas));
        lac = {}; for (var c in s.v) lac[c] = mel(s.v[c], suiv.v[c], k);
        break;
      }
    }
    if (!lac) { var bout = milieu < scenes[0].haut ? scenes[0] : scenes[scenes.length - 1]; lac = Object.assign({}, bout.v); }
    if (ici) { var nom = ici.el.getAttribute('data-scene'); if (nom && pilotes[nom]) pilotes[nom](lac); }
    Lac.regler(lac);
  }

  /* ---------------- survols : le lac montre où mène le lien ---------------- */
  $$('a[data-lac]').forEach(function (a) {
    var v = lire(a.getAttribute('data-lac'));
    a.addEventListener('pointerenter', function () { survol = v; });
    a.addEventListener('pointerleave', function () { if (survol === v) survol = null; });
    a.addEventListener('focus', function () { survol = v; });
    a.addEventListener('blur', function () { if (survol === v) survol = null; });
  });

  /* ---------------- « Où en êtes-vous ? » ---------------- */
  (function () {
    var sc = $('.ecoute'); if (!sc) return;
    var choix = $$('.ressenti', sc), durees = $$('.duree', sc), conseils = $$('.conseil', sc), coches = 0, duree = null;
    choix.forEach(function (b) {
      b.addEventListener('click', function () {
        var oui = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', oui ? 'true' : 'false');
        coches = choix.filter(function (c) { return c.getAttribute('aria-pressed') === 'true'; }).length;
        sc.classList.toggle('repond', coches > 0);
        for (var g = 0; g < (oui ? 3 : 1); g++) goutteEau(oui ? 1.3 : 0.6);
      });
    });
    durees.forEach(function (b) {
      b.addEventListener('click', function () {
        duree = b.getAttribute('data-vers');
        durees.forEach(function (d) { d.setAttribute('aria-pressed', d === b ? 'true' : 'false'); });
        conseils.forEach(function (c) { c.hidden = c.getAttribute('data-pour') !== duree; });
        Lac.goutte(0.5, Lac.HORIZON + 0.25, 1.6);
      });
    });
    pilotes.ecoute = function (lac) {
      if (duree) { lac.jour = 0.88; lac.vent = 0.05; lac.brume = 0.6; return; }
      lac.vent = borne(0.25 + coches * 0.13, 0, 1);
      lac.jour = borne(0.55 - coches * 0.08, 0.04, 1);
      lac.brume = borne(0.5 - coches * 0.08, 0, 1);
    };
  })();

  /* ---------------- les paroles ---------------- */
  (function () {
    var bloc = $('[data-avis]'); if (!bloc) return;
    var paroles = $$('.parole', bloc), points = $('.avis-points', bloc), i = 0, minuteur = null;
    paroles.forEach(function () { points.appendChild(document.createElement('i')); });
    var pts = $$('i', points);
    function montrer(n, goutte) {
      i = (n + paroles.length) % paroles.length;
      paroles.forEach(function (p, k) { p.classList.toggle('la', k === i); });
      pts.forEach(function (p, k) { p.classList.toggle('la', k === i); });
      if (goutte) goutteEau(1);
      clearTimeout(minuteur);
      minuteur = setTimeout(function () { montrer(i + 1, true); }, 9000);
    }
    $('.avis-prec', bloc).addEventListener('click', function () { montrer(i - 1, true); });
    $('.avis-suiv', bloc).addEventListener('click', function () { montrer(i + 1, true); });
    montrer(0, false);
  })();

  /* ---------------- toucher l'eau ---------------- */
  addEventListener('pointerdown', function (e) {
    if (auSeuil || e.target.closest('a, button, input, textarea, summary, .feuille, .bloc, .pied, .menu, .entete')) return;
    if (!e.target.closest('.scene')) return;
    var p = Lac.versPhoto(e.clientX, e.clientY);
    if (p[1] > Lac.HORIZON + 0.01) Lac.goutte(p[0], p[1], 1.1);
  }, { passive: true });

  /* ---------------- apparitions ---------------- */
  var lacVisible = true;
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    $$('.revele, .revele-photo, .approche-photo').forEach(function (el) { io.observe(el); });
    var visibles = new Set();
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) visibles.add(e.target); else visibles.delete(e.target); });
      lacVisible = visibles.size > 0;
    }, { rootMargin: '10% 0px 10% 0px' });
    $$('.scene').forEach(function (el) { io2.observe(el); });
  } else {
    $$('.revele, .revele-photo').forEach(function (el) { el.classList.add('vu'); });
  }

  /* ---------------- en-tête : clair ou sombre selon ce qu'il y a dessous ---------------- */
  var entete = $('.entete'), flottant = $('.rdv-flottant'), dernierY = scrollY, tonEntete = '';
  function selonDessous() {
    var y = scrollY;
    var ton = 'sombre';
    for (var i = 0; i < tons.length; i++) if (y + 40 >= tons[i].haut && y + 40 <= tons[i].bas) { ton = tons[i].ton; break; }
    if (doc.classList.contains('menu-ouvert')) ton = 'sombre';
    if (ton !== tonEntete) { tonEntete = ton; entete.classList.toggle('clair', ton === 'clair'); }
    entete.classList.toggle('fond', y > 60 && !doc.classList.contains('menu-ouvert'));
    if (doc.classList.contains('menu-ouvert')) entete.classList.remove('cache');
    else if (y > dernierY + 4 && y > VH * 0.6) entete.classList.add('cache');
    else if (y < dernierY - 4 || y < VH * 0.3) entete.classList.remove('cache');
    dernierY = y;
    if (flottant) flottant.classList.toggle('visible', y > VH * 0.75);
  }

  /* ---------------- menu ---------------- */
  (function () {
    var b = $('.bouton-menu'), m = $('#menu'), mot = $('.bouton-menu-mot');
    if (!b || !m) return;
    $$('.menu-groupe', m).forEach(function (g, gi) { $$('a', g).forEach(function (a, ai) { a.style.setProperty('--i', gi * 1.5 + ai); }); });
    var ici = location.pathname.split('/').pop() || 'index.html';
    $$('a', m).forEach(function (a) { if (a.getAttribute('href') === ici) a.setAttribute('aria-current', 'page'); });
    function ouvrir(oui) {
      b.setAttribute('aria-expanded', oui ? 'true' : 'false');
      mot.textContent = oui ? 'Fermer' : 'Menu';
      doc.classList.toggle('menu-ouvert', oui);
      if (oui) { m.hidden = false; requestAnimationFrame(function () { requestAnimationFrame(function () { m.classList.add('ouvert'); }); }); if (lenis) lenis.stop(); }
      else { m.classList.remove('ouvert'); survol = null; setTimeout(function () { if (!m.classList.contains('ouvert')) m.hidden = true; }, 800); if (lenis) lenis.start(); }
    }
    b.addEventListener('click', function () { ouvrir(b.getAttribute('aria-expanded') !== 'true'); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && doc.classList.contains('menu-ouvert')) ouvrir(false); });
    window.oneMenu = ouvrir;
  })();

  /* ---------------- liens : ancres douces, et le lac qui glisse vers la page suivante ---------------- */
  var lacsDesPages = {};
  $$('#menu a[data-lac]').forEach(function (a) { lacsDesPages[a.getAttribute('href')] = lire(a.getAttribute('data-lac')); });
  var partir = null;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    var href = a.getAttribute('href') || '';
    if (/^(tel:|mailto:|https?:)/.test(href)) return;
    var url = new URL(href, location.href);
    var fichier = url.pathname.split('/').pop() || 'index.html';
    var memePage = url.pathname === location.pathname || (fichier === 'index.html' && /\/$/.test(location.pathname));
    if (memePage && url.hash) {
      var cible = document.getElementById(url.hash.slice(1));
      if (cible) { e.preventDefault(); if (doc.classList.contains('menu-ouvert') && window.oneMenu) window.oneMenu(false); setTimeout(function () { allerA(cible); }, 60); }
      return;
    }
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
    e.preventDefault();
    var vers = lacsDesPages[fichier] || survol;
    if (vers) { survol = vers; Lac.regler(vers); }
    doc.classList.add('depart');
    partir = function () {
      try { sessionStorage.setItem('one-lac', JSON.stringify(Lac.etat)); } catch (err) {}
      location.href = url.href;
    };
    setTimeout(function () { if (partir) partir(); }, 900);
  });
  addEventListener('pageshow', function (e) { if (e.persisted) { doc.classList.remove('depart', 'menu-ouvert'); doc.classList.add('arrive'); survol = null; } });

  /* ---------------- arrivée ---------------- */
  var arrivee = function () {
    if (doc.classList.contains('arrive')) return;
    doc.classList.add('arrive');
    if (location.hash) { var c = document.getElementById(location.hash.slice(1)); if (c) setTimeout(function () { allerA(c); }, 500); }
  };

  /* ---------------- le seuil : trois respirations ---------------- */
  (function () {
    var seuil = $('.seuil');
    if (!seuil) { arrivee(); return; }
    if (doc.classList.contains('deja-vu')) {
      seuil.remove();
      if (lacPret) setTimeout(arrivee, 80); else { quandPret.push(function () { setTimeout(arrivee, 80); }); setTimeout(arrivee, 2500); }
      return;
    }
    auSeuil = true;
    doc.classList.add('au-seuil');
    if (lenis) lenis.stop();
    Lac.imposer({ jour: 0, vent: 1, pan: 0, zoom: 1.1, y: 0.5, brume: 0 });
    var rond = $('.seuil-rond', seuil), mot = $('.seuil-mot', seuil), points = $$('.seuil-compte i', seuil);
    var ETAPES = [{ jour: 0.3, vent: 0.62, brume: 0.2 }, { jour: 0.62, vent: 0.28, brume: 0.6 }, { jour: 0.92, vent: 0.04, brume: 0.5 }];
    var faites = 0, tient = false, debut = 0, s = 0, fini = false, avant = performance.now();
    function presser(e) {
      if (fini || tient) return;
      if (e && e.preventDefault) e.preventDefault();
      tient = true; debut = performance.now();
      rond.classList.add('tient'); mot.textContent = 'Inspirez';
      if (e && e.pointerId != null && rond.setPointerCapture) { try { rond.setPointerCapture(e.pointerId); } catch (err) {} }
    }
    function relacher() {
      if (!tient) return;
      tient = false; rond.classList.remove('tient');
      var duree = performance.now() - debut;
      if (duree < 1200) { mot.textContent = 'Plus longtemps'; return; }
      mot.textContent = 'Expirez';
      Lac.goutte(0.5, Lac.HORIZON + 0.22, 1.7);
      points[faites].classList.add('fait');
      Lac.regler(ETAPES[faites]);
      faites++;
      if (faites >= 3) terminer(false);
      else setTimeout(function () { if (!tient && !fini) mot.textContent = 'Maintenez'; }, 4500);
    }
    function terminer(vite) {
      fini = true;
      Lac.regler(ETAPES[2]);
      try { sessionStorage.setItem('one-vu', '1'); } catch (err) {}
      setTimeout(function () { seuil.classList.add('calme'); }, vite ? 0 : 1400);
      setTimeout(function () {
        seuil.classList.add('fini'); doc.classList.remove('au-seuil'); auSeuil = false;
        if (lenis) lenis.start();
        arrivee();
        setTimeout(function () { seuil.remove(); }, 1900);
      }, vite ? 300 : 3600);
    }
    rond.addEventListener('pointerdown', presser);
    rond.addEventListener('pointerup', relacher);
    rond.addEventListener('pointercancel', relacher);
    rond.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    addEventListener('keydown', function (e) { if (auSeuil && (e.code === 'Space' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); presser(); } });
    addEventListener('keyup', function (e) { if (auSeuil && (e.code === 'Space' || e.key === 'Enter')) relacher(); });
    $('.seuil-passer', seuil).addEventListener('click', function () { terminer(true); });
    // l'anneau suit le souffle : il s'ouvre en 4 secondes quand on tient, se referme en 6 quand on relâche
    (function anime(m) {
      if (!seuil.isConnected) return;
      var dt = Math.min(0.1, (m - avant) / 1000); avant = m;
      s = tient ? Math.min(1, s + dt / 4) : Math.max(0, s - dt / 6);
      rond.style.setProperty('--s', lisse(s).toFixed(3));
      if (tient && performance.now() - debut > 6500) relacher();
      requestAnimationFrame(anime);
    })(avant);
  })();

  /* ---------------- la boucle ---------------- */
  mesurer();
  addEventListener('resize', mesurer);
  addEventListener('load', mesurer);
  setInterval(mesurer, 1500);
  (function image(m) {
    if (lenis) lenis.raf(m);
    if (!auSeuil) { if (survol) Lac.regler(survol); else lacSelonDefilement(); }
    selonDessous();
    if (lacVisible || auSeuil || survol || doc.classList.contains('menu-ouvert') || scrollY < VH) Lac.dessiner(m);
    requestAnimationFrame(image);
  })(performance.now());
})();

// Aperçu : le formulaire ne part pas, on le dit.
document.querySelectorAll('form[data-apercu]').forEach(function (f) {
  f.addEventListener('submit', function (e) { e.preventDefault(); var n = f.querySelector('.note-apercu'); if (n) n.hidden = false; });
});
