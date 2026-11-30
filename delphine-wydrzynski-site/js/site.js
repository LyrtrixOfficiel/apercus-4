/* Espace ONE · version 4 « revenir à soi » : toute la mise en scène.
 * Une seule boucle d'images (requestAnimationFrame) qui fait avancer Lenis et tout ce qui suit le défilement.
 * Ne lit jamais prefers-reduced-motion (le Windows de Mathéo le demande, le site paraîtrait figé) : ?calme=1 pour tout poser.
 */
(function () {
  'use strict';
  var html = document.documentElement;
  var CALME = html.classList.contains('calme');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var borne = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var vh = window.innerHeight;
  var tactile = window.matchMedia('(hover: none)').matches;

  /* ---------- Défilement doux ---------- */
  var lenis = null;
  if (!CALME && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95 });
    window.oneLenis = lenis;
  }
  var allerA = function (y, immediat) {
    if (lenis) lenis.scrollTo(y, { immediate: !!immediat, duration: 1.6, force: true });
    else window.scrollTo(0, y);
  };

  /* ---------- Découpage des titres en lettres ---------- */
  function decouper(el) {
    var i = 0;
    (function marcher(noeud) {
      Array.prototype.slice.call(noeud.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var morceaux = n.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          morceaux.forEach(function (m) {
            if (!m) return;
            if (/^\s+$/.test(m)) { frag.appendChild(document.createTextNode(' ')); return; }
            var mot = document.createElement('span');
            mot.className = 'mot';
            Array.from(m).forEach(function (c) {
              var l = document.createElement('span');
              l.className = 'lettre';
              l.textContent = c;
              l.style.setProperty('--i', i++);
              mot.appendChild(l);
            });
            frag.appendChild(mot);
          });
          noeud.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          marcher(n);
        }
      });
    })(el);
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    el.style.setProperty('--pas', Math.min(24, 800 / Math.max(1, i)).toFixed(1) + 'ms');
  }
  $$('.titre-page, .titre-section, .delphine-nom, .rdv-titre').forEach(function (t) { if (!t.querySelector('[data-lettres]')) t.setAttribute('data-lettres', ''); });
  $$('[data-lettres]').forEach(decouper);
  var one = $('.ouverture-one');
  if (one) decouper(one);

  /* Les mots qui s'allument */
  var lus = $$('[data-mots], .tete-page + .bloc .grand, .texte-long .grand').map(function (el) {
    el.setAttribute('data-mots', '');
    var mots = el.innerHTML.split(/(<[^>]+>|\s+)/).map(function (m) {
      if (!m || /^</.test(m) || /^\s+$/.test(m)) return m;
      return '<span class="m">' + m + '</span>';
    }).join('');
    el.innerHTML = mots;
    return { el: el, m: $$('.m', el), n: -1 };
  });

  /* Les lettres qui roulent au survol des boutons */
  $$('.bouton, .nav a, [data-roule]').forEach(function (b) {
    if (b.children.length || !b.textContent.trim()) return;
    var t = b.textContent.trim();
    var ligne = function (cl) {
      return '<span class="' + cl + '">' + Array.from(t).map(function (c, k) { return '<span class="r" style="--i:' + k + '">' + (c === ' ' ? ' ' : c) + '</span>'; }).join('') + '</span>';
    };
    b.innerHTML = '<span class="roule" aria-hidden="true">' + ligne('r1') + ligne('r2') + '</span>';
    b.setAttribute('aria-label', b.getAttribute('aria-label') || t);
  });

  /* ---------- Entrées au défilement ---------- */
  var aVoir = $$('.revele, .revele-photo, [data-lettres], .sans-besoin, .delphine-relie');
  var accueil = $('.accueil');
  var dansAccueil = function (el) { return accueil && accueil.contains(el); };
  var ouvertureEnCours = !!$('.ouverture') && !html.classList.contains('deja-vu') && !CALME;
  if (CALME || !('IntersectionObserver' in window)) {
    aVoir.forEach(function (el) { el.classList.add('vu'); });
  } else {
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (!e.isIntersecting) return;
        if (ouvertureEnCours && dansAccueil(e.target)) return;
        e.target.classList.add('vu');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -9% 0px', threshold: 0.12 });
    aVoir.forEach(function (el) { io.observe(el); });
    window.__oneIO = io;
  }
  function revelerAccueil() {
    ouvertureEnCours = false;
    if (!accueil) return;
    $$('.revele, .revele-photo, [data-lettres]', accueil).forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh) { el.classList.add('vu'); if (window.__oneIO) window.__oneIO.unobserve(el); }
    });
    demarrerAlerte();
  }

  /* ---------- L'ouverture : « ONE » se pose, puis le voile se lève ---------- */
  var ouverture = $('.ouverture');
  if (ouverture && ouvertureEnCours) {
    try { sessionStorage.setItem('one-vu', '1'); } catch (e) {}
    var partir = function () {
      if (ouverture.classList.contains('part')) return;
      ouverture.classList.add('part');
      setTimeout(revelerAccueil, 380);
      setTimeout(function () { ouverture.classList.add('fini'); }, 1400);
    };
    requestAnimationFrame(function () { requestAnimationFrame(function () { ouverture.classList.add('joue'); }); });
    setTimeout(partir, 1500);
    ouverture.addEventListener('click', partir);
    window.addEventListener('wheel', partir, { once: true, passive: true });
    window.addEventListener('touchstart', partir, { once: true, passive: true });
  } else {
    setTimeout(revelerAccueil, html.classList.contains('vient') ? 420 : 60);
  }

  /* ---------- « mode alerte » : les lettres tremblent, puis se déposent ---------- */
  var alerte = $('.alerte');
  var aide = $('.alerte-aide');
  var lettresAlerte = alerte ? $$('.lettre', alerte) : [];
  var tension = 0, cible = 0, vitesse = 0.05, alerteVivante = false;
  function demarrerAlerte() {
    if (!alerte || alerteVivante || CALME) { if (alerte && CALME) alerte.classList.add('vu', 'calme'); return; }
    alerteVivante = true;
    setTimeout(function () { cible = 1; vitesse = 0.08; }, 700);
    setTimeout(function () {
      cible = 0; vitesse = 0.018;
      alerte.classList.add('calme');
      if (aide) {
        aide.textContent = tactile ? 'Touchez « mode alerte » : il se crispe, puis se dépose.' : 'Passez sur « mode alerte » : il se crispe. Partez : il se dépose.';
        aide.classList.add('vu', 'calme');
      }
    }, 2600);
    var crisper = function () { alerte.classList.remove('calme'); if (aide) aide.classList.remove('calme'); cible = 1; vitesse = 0.12; };
    var deposer = function () { alerte.classList.add('calme'); if (aide) aide.classList.add('calme'); cible = 0; vitesse = 0.025; };
    alerte.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') crisper(); });
    alerte.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') deposer(); });
    alerte.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { crisper(); setTimeout(deposer, 1300); } });
  }
  function animerAlerte(t) {
    if (!alerteVivante) return;
    tension += (cible - tension) * vitesse;
    if (tension < 0.002 && cible === 0) {
      if (tension !== 0) { tension = 0; lettresAlerte.forEach(function (l) { l.style.translate = ''; l.style.rotate = ''; }); }
      return;
    }
    var s = t / 1000, amp = (parseFloat(getComputedStyle(alerte).fontSize) || 100) * 0.024;
    lettresAlerte.forEach(function (l, i) {
      var x = Math.sin(s * 37 + i * 1.7) * amp * tension;
      var y = Math.sin(s * 43 + i * 2.9) * amp * 0.8 * tension;
      var r = Math.sin(s * 29 + i * 0.9) * 4 * tension;
      l.style.translate = x.toFixed(2) + 'px ' + y.toFixed(2) + 'px';
      l.style.rotate = r.toFixed(2) + 'deg';
    });
  }

  /* ---------- En-tête ---------- */
  var entete = $('.entete');
  var flottant = $('.rdv-flottant');
  var sombres = $$('[data-ton="sombre"], .bloc-nuit, .pied, .tete-page[data-teinte="cacao"], .tete-page[data-teinte="nuit"], .chemin-immersion, .chemin-seance');
  var dernierY = 0;

  /* ---------- Le menu ---------- */
  var menu = $('#menu');
  var boutonMenu = $('.bouton-menu');
  var motMenu = $('.bouton-menu-mot');
  var menuOuvert = false;
  if (menu) {
    $$('.menu-groupe > *', menu).forEach(function (el, k) { el.style.setProperty('--i', k); });
    $('.menu-pied', menu).style.setProperty('--i', 12);
    var cote = $('.menu-cote', menu);
    var dit = $('.menu-cote-dit', menu);
    var ici = location.pathname.split('/').pop() || 'index.html';
    $$('.menu-groupe a', menu).forEach(function (a) {
      if (a.getAttribute('href') === ici) a.setAttribute('aria-current', 'page');
      var montrer = function () {
        var p = a.getAttribute('data-photo');
        $$('img', cote).forEach(function (im) { im.classList.toggle('actif', im.getAttribute('data-photo') === p); });
        if (dit) dit.textContent = a.getAttribute('data-dit') || '';
      };
      a.addEventListener('pointerenter', montrer);
      a.addEventListener('focus', montrer);
    });
  }
  function ouvrirMenu() {
    if (!menu) return;
    menuOuvert = true;
    menu.hidden = false;
    menu.classList.remove('ferme');
    requestAnimationFrame(function () { requestAnimationFrame(function () { menu.classList.add('ouvert'); }); });
    html.classList.add('menu-ouvert');
    boutonMenu.setAttribute('aria-expanded', 'true');
    motMenu.textContent = 'Fermer';
    if (lenis) lenis.stop();
  }
  function fermerMenu() {
    if (!menu || !menuOuvert) return;
    menuOuvert = false;
    menu.classList.remove('ouvert');
    menu.classList.add('ferme');
    html.classList.remove('menu-ouvert');
    boutonMenu.setAttribute('aria-expanded', 'false');
    motMenu.textContent = 'Menu';
    if (lenis) lenis.start();
    setTimeout(function () { if (!menuOuvert) { menu.hidden = true; menu.classList.remove('ferme'); } }, 950);
  }
  window.oneMenu = { ouvrir: ouvrirMenu, fermer: fermerMenu };
  if (boutonMenu) boutonMenu.addEventListener('click', function () { menuOuvert ? fermerMenu() : ouvrirMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermerMenu(); });

  /* ---------- Les liens : ancres douces, rideau entre deux pages ---------- */
  var pageIci = location.pathname.split('/').pop() || 'index.html';
  function cibleDe(id) {
    var el = document.getElementById(id);
    if (!el) return null;
    if (el.classList.contains('chemin')) {
      var pile = el.parentElement, y = pile.getBoundingClientRect().top + window.scrollY;
      return { el: el, y: y + el.offsetTop - 100 };
    }
    return { el: el, y: el.getBoundingClientRect().top + window.scrollY - 20 };
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    var href = a.getAttribute('href');
    if (/^(mailto|tel|https?):/i.test(href)) return;
    var morceaux = href.split('#'), page = morceaux[0], ancre = morceaux[1];
    if ((page === '' || page === pageIci) && ancre) {
      var c = cibleDe(ancre);
      if (!c) return;
      e.preventDefault();
      var attendre = menuOuvert ? 500 : 0;
      fermerMenu();
      setTimeout(function () {
        allerA(c.y);
        if (c.el.classList.contains('chemin')) setTimeout(function () { c.el.classList.remove('surligne'); void c.el.offsetWidth; c.el.classList.add('surligne'); }, 900);
      }, attendre);
      return;
    }
    if (!/\.html$/.test(page) || CALME) return;
    e.preventDefault();
    try { sessionStorage.setItem('one-rideau', '1'); } catch (err) {}
    html.classList.add('depart');
    setTimeout(function () { location.href = href; }, 780);
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) html.classList.remove('depart', 'vient', 'arrive'); });
  if (html.classList.contains('vient')) {
    var arriver = function () {
      html.classList.add('arrive');
      setTimeout(function () { html.classList.remove('vient', 'arrive'); }, 1150);
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(arriver, 120); });
    else setTimeout(arriver, 200);
  }
  if (location.hash) {
    var h = location.hash.slice(1);
    window.addEventListener('load', function () { var c = cibleDe(h); if (c) allerA(c.y, true); });
  }

  /* ---------- Les témoignages : un paquet de cartes qu'on lance ---------- */
  var paquet = $('[data-paquet]');
  var cartes = paquet ? $$('.carte-avis', paquet) : [];
  var ordre = cartes.map(function (c, k) { return k; });
  function ranger() {
    ordre.forEach(function (k, rang) {
      var c = cartes[k];
      c.style.zIndex = String(cartes.length - rang);
      c.style.opacity = rang > 3 ? '0' : '1';
      c.style.transform = 'translate(' + (rang * 14) + 'px, ' + (rang * 16) + 'px) rotate(' + (rang * 2.4) + 'deg) scale(' + (1 - rang * 0.035) + ')';
      c.setAttribute('aria-hidden', rang === 0 ? 'false' : 'true');
    });
  }
  function lancer(sens, depuisX, depuisY) {
    var c = cartes[ordre[0]];
    c.classList.remove('tenue');
    c.style.transform = 'translate(' + (sens * 120) + 'vw, ' + ((depuisY || 0) - 40) + 'px) rotate(' + (sens * 28) + 'deg)';
    setTimeout(function () {
      ordre.push(ordre.shift());
      c.style.transition = 'none';
      c.style.transform = 'translate(' + (sens * -30) + 'px, 60px) rotate(8deg) scale(.86)';
      c.style.opacity = '0';
      void c.offsetWidth;
      c.style.transition = '';
      ranger();
    }, 420);
  }
  function rappeler() {
    var k = ordre.pop();
    ordre.unshift(k);
    var c = cartes[k];
    c.style.transition = 'none';
    c.style.transform = 'translate(-120vw, -40px) rotate(-26deg)';
    c.style.opacity = '1';
    void c.offsetWidth;
    c.style.transition = '';
    ranger();
  }
  if (paquet && cartes.length) {
    ranger();
    var tenue = null;
    paquet.addEventListener('pointerdown', function (e) {
      var c = cartes[ordre[0]];
      if (!c.contains(e.target)) return;
      tenue = { c: c, x: e.clientX, y: e.clientY, dx: 0, dy: 0, t: performance.now(), id: e.pointerId };
      c.classList.add('tenue');
      try { c.setPointerCapture(e.pointerId); } catch (err) {}
    });
    paquet.addEventListener('pointermove', function (e) {
      if (!tenue || e.pointerId !== tenue.id) return;
      tenue.dx = e.clientX - tenue.x;
      tenue.dy = (e.clientY - tenue.y) * 0.4;
      tenue.c.style.transform = 'translate(' + tenue.dx + 'px, ' + tenue.dy + 'px) rotate(' + (tenue.dx * 0.06) + 'deg)';
    });
    var lacher = function (e) {
      if (!tenue || e.pointerId !== tenue.id) return;
      var v = Math.abs(tenue.dx) / Math.max(1, performance.now() - tenue.t);
      var c = tenue.c, dx = tenue.dx, dy = tenue.dy;
      tenue = null;
      c.classList.remove('tenue');
      if (Math.abs(dx) > 110 || (Math.abs(dx) > 40 && v > 0.6)) lancer(dx > 0 ? 1 : -1, dx, dy);
      else if (Math.abs(dx) < 6) lancer(1, 0, 0);
      else ranger();
    };
    paquet.addEventListener('pointerup', lacher);
    paquet.addEventListener('pointercancel', lacher);
    var suiv = $('.avis-suiv'), prec = $('.avis-prec');
    if (suiv) suiv.addEventListener('click', function () { lancer(1, 0, 0); });
    if (prec) prec.addEventListener('click', rappeler);
  }

  /* ---------- Ce qui suit le défilement ---------- */
  var glisses = $$('[data-glisse]').map(function (el) {
    var img = el.tagName === 'IMG' ? el : el.querySelector('img');
    return { box: el.tagName === 'IMG' ? el.parentElement : el, img: img, f: parseFloat(el.getAttribute('data-glisse')) || 0.1 };
  });
  var vivez = $('.vivez');
  var phrases = vivez ? $$('.vivez-liste li', vivez) : [];
  var compte = vivez ? $('.vivez-compte b', vivez) : null;
  var figVivez = vivez ? $('.vivez-fond figure', vivez) : null;
  var etapeVivez = -2;
  var chemins = $$('.pile .chemin');

  function surDefilement() {
    var y = window.scrollY;
    /* lectures */
    var mesuresG = glisses.map(function (g) { return g.box.getBoundingClientRect(); });
    var rv = vivez ? vivez.getBoundingClientRect() : null;
    var rc = chemins.map(function (c) { return c.getBoundingClientRect(); });
    var rl = lus.map(function (l) { return l.el.getBoundingClientRect(); });
    var sousEntete = false;
    if (entete) {
      for (var s = 0; s < sombres.length; s++) {
        var r = sombres[s].getBoundingClientRect();
        if (r.top <= 40 && r.bottom >= 40) { sousEntete = true; break; }
      }
    }
    var fin = $('.pied') ? $('.pied').getBoundingClientRect().top : 1e9;
    var rdv = $('.rdv, .appel') ? $('.rdv, .appel').getBoundingClientRect() : null;

    /* écritures */
    if (entete) {
      entete.classList.toggle('plein', y > 30 && !menuOuvert);
      entete.classList.toggle('sur-sombre', sousEntete && !menuOuvert);
      if (!menuOuvert) entete.classList.toggle('cache', y > 500 && y > dernierY + 2);
      if (y < dernierY - 2 || y < 500) entete.classList.remove('cache');
    }
    if (flottant) flottant.classList.toggle('cache', y < vh * 0.6 || fin < vh || (rdv && rdv.top < vh * 0.8 && rdv.bottom > 0));
    dernierY = y;

    glisses.forEach(function (g, k) {
      var r = mesuresG[k];
      if (r.bottom < -100 || r.top > vh + 100) return;
      var centre = (r.top + r.height / 2 - vh / 2) / vh;
      g.img.style.translate = '0 ' + (-centre * g.f * r.height).toFixed(1) + 'px';
    });

    if (vivez && rv) {
      var total = rv.height - vh;
      var p = borne(-rv.top / total, 0, 1);
      var etape = p < 0.82 ? Math.min(phrases.length - 1, Math.floor(p / 0.82 * phrases.length)) : phrases.length;
      if (rv.top > vh * 0.3) etape = -1;
      if (etape !== etapeVivez) {
        etapeVivez = etape;
        phrases.forEach(function (li, k) {
          li.classList.toggle('actif', k === Math.max(0, etape) && etape < phrases.length);
          li.classList.toggle('passe', k < etape);
        });
        if (compte) compte.textContent = String(Math.min(phrases.length, Math.max(1, etape + 1)));
        vivez.classList.toggle('apaise', etape >= phrases.length);
      }
      if (figVivez) figVivez.style.setProperty('--p', p.toFixed(3));
    }

    chemins.forEach(function (c, k) {
      var suivante = rc[k + 1];
      if (!suivante) return;
      var q = borne(1 - (suivante.top - rc[k].top) / rc[k].height, 0, 1);
      c.style.scale = (1 - q * 0.06).toFixed(4);
      c.style.setProperty('--assombri', (q * 0.4).toFixed(3));
    });

    lus.forEach(function (l, k) {
      var r = rl[k];
      var p = borne((vh * 0.86 - r.top) / (r.height + vh * 0.3), 0, 1);
      var n = Math.round(p * l.m.length);
      if (n === l.n) return;
      l.n = n;
      l.m.forEach(function (m, i) { m.classList.toggle('on', i < n); });
    });
  }

  if (CALME) lus.forEach(function (l) { l.m.forEach(function (m) { m.classList.add('on'); }); });

  /* ---------- La boucle ---------- */
  function boucle(t) {
    if (lenis) lenis.raf(t);
    if (!CALME) surDefilement();
    animerAlerte(t);
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
  if (CALME) surDefilement();
  function verifierPile() {
    chemins.forEach(function (c, k) {
      c.classList.remove('libre');
      var haut = 96 + k * 18;
      if (c.offsetHeight > vh - haut - 12) c.classList.add('libre');
    });
  }
  verifierPile();
  window.addEventListener('load', verifierPile);
  window.addEventListener('resize', function () { vh = window.innerHeight; verifierPile(); });

  /* ---------- Formulaire de l'aperçu ---------- */
  $$('form[data-apercu]').forEach(function (f) {
    f.addEventListener('submit', function (e) { e.preventDefault(); var n = f.querySelector('.note-apercu'); if (n) n.hidden = false; });
  });
})();
