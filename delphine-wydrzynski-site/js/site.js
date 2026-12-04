/* Espace ONE, version 11. Défilement doux, apparitions au défilement, lignes qui s'allument à la lecture,
 * le fil d'or de l'infini dans « Une séance, concrètement », les témoignages, le menu qui s'ouvre par le haut et
 * par le bas, les questions qui s'ouvrent en douceur, un fondu court d'une page à l'autre, le rond pour remonter.
 * On ne lit jamais le réglage « mouvements réduits » de Windows : ?calme=1 pose tout, sur demande. */
(function () {
  'use strict';
  var html = document.documentElement;
  var calme = html.classList.contains('calme');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  if (!calme) html.classList.add('anime');

  /* ---------- Défilement doux ---------- */
  var lenis = null;
  if (window.Lenis && !calme) {
    lenis = new window.Lenis({ lerp: 0.105, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.4 });
    var tic = function (t) { lenis.raf(t); requestAnimationFrame(tic); };
    requestAnimationFrame(tic);
  }
  function allerA(cible) {
    if (!cible) return;
    if (lenis) lenis.scrollTo(cible, { offset: -70, duration: 1.4 });
    else window.scrollTo({ top: cible.getBoundingClientRect().top + window.scrollY - 70, behavior: 'smooth' });
  }

  /* ---------- Mots des titres : un numéro chacun (le découpage est fait à la construction) ---------- */
  $$('[data-titre]').forEach(function (t) { $$('.mot > span', t).forEach(function (s, i) { s.style.setProperty('--i', i); }); });
  $$('.plus-de, .retrouver').forEach(function (l) { $$('li', l).forEach(function (li, i) { li.style.setProperty('--i', i); }); });

  /* ---------- Apparitions au défilement ---------- */
  var aVoir = $$('[data-revele], [data-revele-photo], main > section:not(.une):not(.tete) [data-titre], .plus-de, .retrouver');
  if ('IntersectionObserver' in window && !calme) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -9% 0px', threshold: 0.08 });
    aVoir.forEach(function (el) { io.observe(el); });
  } else aVoir.forEach(function (el) { el.classList.add('vu'); });

  /* ---------- Lignes qui s'allument à mesure qu'on les lit ---------- */
  var groupes = $$('[data-lignes]').map(function (g) {
    return { g: g, l: g.matches('.vers') ? $$('span', g) : $$(':scope > p', g), visible: false };
  });
  if ('IntersectionObserver' in window) {
    var iol = new IntersectionObserver(function (es) {
      es.forEach(function (e) { groupes.forEach(function (o) { if (o.g === e.target) o.visible = e.isIntersecting; }); });
    }, { rootMargin: '100px 0px' });
    groupes.forEach(function (o) { iol.observe(o.g); });
  }
  function allumer() {
    var H = window.innerHeight, seuil = H * 0.62;
    groupes.forEach(function (o) {
      if (!o.visible || calme) return;
      o.l.forEach(function (l) {
        var r = l.getBoundingClientRect();
        var c = r.top + r.height / 2;
        var a = c < seuil ? 1 : Math.max(0.2, 1 - (c - seuil) / (H * 0.32) * 0.8);
        l.style.setProperty('--a', a.toFixed(3));
      });
    });
  }

  /* ---------- Le fil d'or de l'infini (Une séance, concrètement) ---------- */
  var seance = $('.seance');
  var fil = seance && $('.infini-fil', seance);
  var trait = fil && $('.infini-trait', fil);
  var fond = fil && $('.infini-fond', fil);
  var longueur = 0, filVisible = false;
  function tracerFil() {
    if (!fil) return;
    var R = seance.getBoundingClientRect();
    var W = R.width, Hs = seance.offsetHeight;
    fil.setAttribute('viewBox', '0 0 ' + W + ' ' + Hs);
    var etroit = W < 900;
    var pts = [];
    if (etroit) { tracerEtroit(R, W); return; }
    var tete = $('.seance-tete', seance).getBoundingClientRect();
    pts.push([etroit ? 9 : W * 0.5, tete.bottom - R.top + 30]);
    $$('[data-moment]', seance).forEach(function (m) {
      var c = $('.cadre', m).getBoundingClientRect();
      var t = $('.moment-texte', m).getBoundingClientRect();
      var gauche = c.right < t.left;
      var x = etroit ? 9 : (gauche ? (c.right + t.left) / 2 : (t.right + c.left) / 2) - R.left;
      var ecart = gauche ? t.left - c.right : c.left - t.right;
      var y = (etroit ? c.top + 20 : c.top + c.height * 0.5) - R.top;
      // le nœud (3,4 fois son rayon de large) tient toujours dans l'écart entre la photo et le texte
      pts.push([x, y, etroit ? 0 : Math.min(26, (ecart - 24) / 3.4)]);
    });
    var fin = $('.sans-besoin', seance).getBoundingClientRect();
    pts.push([etroit ? 9 : W * 0.5, fin.top - R.top - 30]);
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var i = 1; i < pts.length; i++) {
      var p = pts[i - 1], q = pts[i], my = (q[1] - p[1]) * 0.5;
      d += 'C' + p[0].toFixed(1) + ' ' + (p[1] + my).toFixed(1) + ',' + q[0].toFixed(1) + ' ' + (q[1] - my).toFixed(1) + ',' + q[0].toFixed(1) + ' ' + q[1].toFixed(1);
      if (i < pts.length - 1 && q[2] > 8) d += infini(q[0], q[1], q[2]);
    }
    trait.setAttribute('d', d);
    fond.setAttribute('d', d);
    longueur = trait.getTotalLength();
    trait.style.strokeDasharray = longueur + ' ' + longueur;
    avancerFil();
  }
  // au téléphone : les photos alternent à gauche et à droite ; le fil noue l'infini dans l'espace libre à côté de
  // chaque photo, longe le bord de l'écran à côté du texte, puis traverse entre deux moments
  function tracerEtroit(R, W) {
    var marge = 9, pad = 20;
    var tete = $('.seance-tete', seance).getBoundingClientRect();
    var p = [[W * 0.5, tete.bottom - R.top + 26, 0]];
    $$('[data-moment]', seance).forEach(function (m) {
      var c = $('.cadre', m).getBoundingClientRect(), t = $('.moment-texte', m).getBoundingClientRect();
      var aGauche = (c.left - R.left) < (R.right - c.right);
      var libreA = aGauche ? c.right - R.left : pad, libreB = aGauche ? W - pad : c.left - R.left;
      var xk = (libreA + libreB) / 2, r = Math.max(0, Math.min(17, (libreB - libreA - 16) / 3.4));
      var bord = aGauche ? W - marge : marge;
      p.push([xk, c.top - R.top + 6, 0]);
      p.push([xk, c.top - R.top + c.height * 0.5, r]);
      p.push([bord, c.bottom - R.top, 0]);
      p.push([bord, t.bottom - R.top + 6, 0]);
    });
    var fin = $('.sans-besoin', seance).getBoundingClientRect();
    p.push([W * 0.5, fin.top - R.top - 26, 0]);
    var d = 'M' + p[0][0].toFixed(1) + ' ' + p[0][1].toFixed(1);
    for (var i = 1; i < p.length; i++) {
      var a = p[i - 1], q = p[i], my = (q[1] - a[1]) * 0.5;
      d += 'C' + a[0].toFixed(1) + ' ' + (a[1] + my).toFixed(1) + ',' + q[0].toFixed(1) + ' ' + (q[1] - my).toFixed(1) + ',' + q[0].toFixed(1) + ' ' + q[1].toFixed(1);
      if (q[2] > 6) d += infini(q[0], q[1], q[2]);
    }
    trait.setAttribute('d', d);
    fond.setAttribute('d', d);
    longueur = trait.getTotalLength();
    trait.style.strokeDasharray = longueur + ' ' + longueur;
    avancerFil();
  }
  function infini(x, y, r) {
    // lemniscate de Bernoulli centrée sur (x, y), parcourue une fois, départ et arrivée au centre
    var d = '';
    for (var i = 1; i <= 48; i++) {
      var t = i / 48 * Math.PI * 2 + Math.PI / 2, s = Math.sin(t), c = Math.cos(t), k = 1 + s * s;
      d += 'L' + (x + r * 1.7 * c / k).toFixed(1) + ' ' + (y + r * 1.7 * s * c / k).toFixed(1);
    }
    return d;
  }
  function avancerFil() {
    if (!fil || !longueur) return;
    var R = seance.getBoundingClientRect(), H = window.innerHeight;
    var p = calme ? 1 : Math.min(1, Math.max(0, (H * 0.72 - R.top) / (R.height - H * 0.15)));
    trait.style.strokeDashoffset = (longueur * (1 - p)).toFixed(1);
  }
  if (fil) {
    new IntersectionObserver(function (es) { filVisible = es[0].isIntersecting; }, { rootMargin: '200px 0px' }).observe(seance);
    if ('ResizeObserver' in window) new ResizeObserver(function () { tracerFil(); }).observe(seance);
    window.addEventListener('load', tracerFil);
    tracerFil();
  }

  /* ---------- En-tête : plein en défilant, caché en descendant, revient en remontant ---------- */
  var entete = $('.entete');
  var haut = $('.haut'), dernierReste = '';
  var dernierY = window.scrollY, menuOuvert = false;
  function surDefilement() {
    var y = window.scrollY;
    if (haut) {
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      // il se montre quand on remonte, ou en fin de page : il ne reste pas posé sur le texte pendant la lecture
      var H = window.innerHeight, versLeHaut = y < dernierY - 2, versLeBas = y > dernierY + 2;
      if (y < H * 1.1) haut.classList.remove('montre');
      else if (versLeHaut) haut.classList.add('montre');
      else if (versLeBas) haut.classList.remove('montre');
      var reste = (1 - Math.min(1, y / max)).toFixed(3);
      if (reste !== dernierReste && haut.classList.contains('montre')) { haut.style.setProperty('--reste', reste); dernierReste = reste; }
    }
    entete.classList.toggle('plein', y > 40);
    if (!menuOuvert) {
      if (y > 420 && y > dernierY + 4) entete.classList.add('cache');
      else if (y < dernierY - 4 || y < 420) entete.classList.remove('cache');
    }
    dernierY = y;
  }
  /* ---------- Les photos glissent doucement dans leur cadre au défilement ---------- */
  var photos = [];
  if (!calme && 'IntersectionObserver' in window) {
    var iop = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var k = photos.indexOf(e.target);
        if (e.isIntersecting && k < 0) photos.push(e.target);
        else if (!e.isIntersecting && k >= 0) photos = photos.filter(function (x) { return x !== e.target; });
      });
    }, { rootMargin: '80px 0px' });
    $$('.cadre > img').forEach(function (im) { iop.observe(im); });
  }
  function glisser() {
    var H = window.innerHeight;
    for (var i = 0; i < photos.length; i++) {
      var c = photos[i].parentNode.getBoundingClientRect();
      var p = (c.top + c.height / 2 - H / 2) / (H / 2 + c.height / 2);
      p = Math.max(-1, Math.min(1, p));
      photos[i].style.translate = '0 ' + (-p * c.height * 0.042).toFixed(1) + 'px';
    }
  }
  function chaqueImage() {
    allumer();
    if (photos.length) glisser();
    if (filVisible) avancerFil();
    requestAnimationFrame(chaqueImage);
  }
  if (lenis) lenis.on('scroll', surDefilement); else window.addEventListener('scroll', surDefilement, { passive: true });
  function remonter() {
    if (lenis) lenis.scrollTo(0, { duration: 1.6 });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
    var cible = $('main h1') || $('main');
    if (cible) setTimeout(function () { cible.setAttribute('tabindex', '-1'); cible.focus({ preventScroll: true }); }, 900);
  }
  if (haut) haut.addEventListener('click', remonter);
  // au pied de page, le lien « Remonter en haut » prend le relais : le rond s'efface
  var pied = $('.pied');
  if (haut && pied && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { html.classList.toggle('pied-visible', es[0].isIntersecting); }).observe(pied);
  surDefilement();
  requestAnimationFrame(chaqueImage);

  /* ---------- Liens vers une ancre de la même page : défilement doux ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    var href = a.getAttribute('href');
    var url = new URL(a.href, location.href);
    if (url.origin === location.origin && url.pathname === location.pathname && url.hash) {
      if (url.hash === '#contenu') { e.preventDefault(); remonter(); return; }
      var cible = document.getElementById(url.hash.slice(1));
      if (cible) { e.preventDefault(); if (menuOuvert) fermerMenu(); allerA(cible); history.replaceState(null, '', url.hash); }
      return;
    }
    // vers une autre page du site : le voile de velours monte, la ligne d'or en tête, puis se lève sur la page suivante
    if (url.origin === location.origin && /\.html$|\/$/.test(url.pathname) && a.target !== '_blank' && !a.hasAttribute('download') && href.indexOf('mailto:') && href.indexOf('tel:')) {
      e.preventDefault();
      if (calme) { location.href = a.href; return; }
      try { sessionStorage.setItem('voile', '1'); } catch (x) {}
      html.classList.remove('arrive');
      html.classList.add('sortie');
      setTimeout(function () { location.href = a.href; }, 640);
    }
  });
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    // retour arrière : la page revient telle quelle, sans voile
    html.classList.add('sans-voile'); html.classList.remove('sortie', 'arrive');
    try { sessionStorage.removeItem('voile'); } catch (x) {}
    requestAnimationFrame(function () { requestAnimationFrame(function () { html.classList.remove('sans-voile'); }); });
  });
  // arrivée sur une ancre (index.html#accompagnements depuis une autre page)
  if (location.hash) { var c0 = document.getElementById(location.hash.slice(1)); if (c0) setTimeout(function () { if (lenis) lenis.scrollTo(c0, { offset: -70, immediate: true }); }, 60); }
  // pages préparées au survol
  var dejaPrete = {};
  document.addEventListener('pointerover', function (e) {
    var a = e.target.closest && e.target.closest('a[href$=".html"], a[href*=".html#"]');
    if (!a) return;
    var u = a.href.split('#')[0];
    if (dejaPrete[u] || u === location.href.split('#')[0]) return;
    dejaPrete[u] = 1;
    var l = document.createElement('link'); l.rel = 'prefetch'; l.href = u; document.head.appendChild(l);
  }, { passive: true });

  /* ---------- Menu : le fond descend du haut, la photo de la destination monte du bas ---------- */
  var menu = $('#menu');
  var boutonMenu = $('.bouton-menu');
  var motMenu = $('.bouton-menu-mot');
  if (menu) {
    $$('.menu-groupe > *', menu).forEach(function (el, k) { el.style.setProperty('--i', k); });
    $('.menu-pied', menu).style.setProperty('--i', 12);
    var dit = $('.menu-cote-dit', menu);
    // la page où l'on est : sa photo et sa phrase à l'ouverture du menu
    var ici = $('.menu-groupe a[aria-current="page"]', menu);
    if (ici) {
      $$('.menu-cote img', menu).forEach(function (im) { var oui = im.dataset.photo === ici.dataset.photo; im.classList.toggle('actif', oui); if (oui) im.loading = 'eager'; });
      if (dit) dit.textContent = ici.dataset.dit;
    }
    $$('.menu-groupe a', menu).forEach(function (a) {
      var montrer = function () {
        $$('.menu-cote img', menu).forEach(function (im) { im.classList.toggle('actif', im.dataset.photo === a.dataset.photo); });
        if (dit) dit.textContent = a.dataset.dit;
      };
      a.addEventListener('pointerenter', montrer);
      a.addEventListener('pointerdown', montrer);
      a.addEventListener('focus', montrer);
    });
  }
  function ouvrirMenu() {
    menuOuvert = true;
    menu.hidden = false;
    menu.classList.remove('ferme');
    entete.classList.remove('cache');
    requestAnimationFrame(function () { requestAnimationFrame(function () { menu.classList.add('ouvert'); }); });
    setTimeout(function () { if (menuOuvert) menu.classList.add('ouvert'); }, 120);
    html.classList.add('menu-ouvert');
    boutonMenu.setAttribute('aria-expanded', 'true');
    if (motMenu) motMenu.textContent = 'Fermer';
    if (lenis) lenis.stop();
  }
  function fermerMenu() {
    if (!menuOuvert) return;
    menuOuvert = false;
    menu.classList.remove('ouvert');
    menu.classList.add('ferme');
    html.classList.remove('menu-ouvert');
    boutonMenu.setAttribute('aria-expanded', 'false');
    if (motMenu) motMenu.textContent = 'Menu';
    if (lenis) lenis.start();
    setTimeout(function () { if (!menuOuvert) { menu.hidden = true; menu.classList.remove('ferme'); } }, 900);
  }
  if (boutonMenu && menu) boutonMenu.addEventListener('click', function () { menuOuvert ? fermerMenu() : ouvrirMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermerMenu(); });

  /* ---------- Témoignages ---------- */
  $$('[data-avis]').forEach(function (bloc) {
    var noms = $$('.avis-noms button', bloc), mots = $$('.avis-mot', bloc), n = 0, touche = false, vu = false;
    function montrer(i) {
      n = (i + mots.length) % mots.length;
      mots.forEach(function (m, k) { m.classList.toggle('actif', k === n); });
      noms.forEach(function (b, k) { b.setAttribute('aria-selected', k === n ? 'true' : 'false'); });
    }
    noms.forEach(function (b, k) { b.addEventListener('click', function () { touche = true; montrer(k); }); });
    new IntersectionObserver(function (es) { vu = es[0].isIntersecting; }).observe(bloc);
    setInterval(function () { if (vu && !touche && !document.hidden && !calme) montrer(n + 1); }, 7500);
  });

  /* ---------- Questions : ouverture en douceur ---------- */
  $$('details.question').forEach(function (d) {
    var s = $('summary', d), r = $('.reponse', d);
    if (!s || !r || calme) return;
    s.addEventListener('click', function (e) {
      e.preventDefault();
      if (d.open) {
        var h = r.offsetHeight;
        r.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.2,.75,.18,1)' }).onfinish = function () { d.open = false; };
      } else {
        d.open = true;
        var h2 = r.offsetHeight;
        r.animate([{ height: '0px', opacity: 0 }, { height: h2 + 'px', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.75,.18,1)' });
      }
    });
  });
  var qnav = $$('.questions-nav a');
  if (qnav.length && 'IntersectionObserver' in window) {
    var ioq = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) qnav.forEach(function (a) { a.classList.toggle('ici', a.getAttribute('href') === '#' + e.target.id); }); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    $$('.questions-groupe').forEach(function (g) { ioq.observe(g); });
  }

  /* ---------- Formulaire de l'aperçu (il ne part pas encore) ---------- */
  $$('form[data-apercu]').forEach(function (f) {
    f.addEventListener('submit', function (e) { e.preventDefault(); var n = $('.note-apercu', f); if (n) n.hidden = false; });
  });
})();
