/* Espace ONE · version 6 « le champ » : toute la mise en scène.
 * Un court voile à la toute première arrivée (le signe infini se dessine, puis l'écran s'ouvre en deux, comme le menu) ;
 * le champ de pampas (champ.js) à l'accueil, au premier pas et en tête de chaque page ; la ligne du « mode alerte »
 * qui se calme au fil du défilement ; les panneaux qui s'ouvrent ; les cartes qu'on lance.
 * Ensuite, plus aucune attente : on change de page en un quart de seconde.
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
  var etroit = function () { return window.innerWidth <= 980; };

  /* ---------- Défilement doux ---------- */
  var lenis = null;
  if (!CALME && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
    window.oneLenis = lenis;
  }
  var allerA = function (y, immediat) {
    if (lenis) lenis.scrollTo(y, { immediate: !!immediat, duration: 1.4, force: true });
    else window.scrollTo(0, y);
  };

  /* ---------- Les titres montent lettre à lettre (une seule fois, sans jamais changer de largeur ensuite) ---------- */
  function decouper(el) {
    var i = 0;
    (function marcher(noeud) {
      Array.prototype.slice.call(noeud.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (m) {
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
    el.style.setProperty('--pas', Math.min(26, 760 / Math.max(1, i)).toFixed(1) + 'ms');
  }
  $$('.titre-page, .titre-section, .delphine-nom, .rdv-titre').forEach(function (t) { if (!t.querySelector('[data-lettres]')) t.setAttribute('data-lettres', ''); });
  $$('[data-lettres]').forEach(decouper);

  /* Les mots qui s'allument au fil du défilement */
  var lus = $$('[data-mots], .tete-page + .bloc .grand, .texte-long .grand').map(function (el) {
    el.setAttribute('data-mots', '');
    el.innerHTML = el.innerHTML.split(/(<[^>]+>|\s+)/).map(function (m) {
      if (!m || /^</.test(m) || /^\s+$/.test(m)) return m;
      return '<span class="m">' + m + '</span>';
    }).join('');
    return { el: el, m: $$('.m', el), n: -1 };
  });

  /* Les lettres qui roulent au survol des boutons */
  $$('.bouton, .nav a, [data-roule]').forEach(function (b) {
    if (b.children.length || !b.textContent.trim()) return;
    var t = b.textContent.trim();
    var ligne = function (cl) {
      return '<span class="' + cl + '">' + Array.from(t).map(function (c, k) { return '<span class="r" style="--i:' + k + '">' + c + '</span>'; }).join('') + '</span>';
    };
    b.innerHTML = '<span class="roule" aria-hidden="true">' + ligne('r1') + ligne('r2') + '</span>';
    b.setAttribute('aria-label', b.getAttribute('aria-label') || t);
  });

  /* ---------- Le voile de la première arrivée : court, puis il s'ouvre en deux ---------- */
  var voile = $('.voile');
  var apresVoile = function (fn) {
    if (!html.classList.contains('voile-on')) fn();
    else document.addEventListener('one-voile', fn, { once: true });
  };
  if (voile && html.classList.contains('voile-on')) {
    var t0 = window.oneT0 || 0, parti = false;
    var partir = function () {
      if (parti) return; parti = true;
      setTimeout(function () {
        html.classList.add('voile-part');
        document.dispatchEvent(new Event('one-voile'));
        setTimeout(function () { html.classList.remove('voile-on', 'voile-part'); if (voile.parentNode) voile.parentNode.removeChild(voile); }, 1200);
      }, Math.max(0, 1250 - (performance.now() - t0)));
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(partir);
    window.addEventListener('load', partir);
    setTimeout(partir, 1500);
  } else if (voile) voile.parentNode.removeChild(voile);

  /* ---------- Ce qui entre : tout de suite en haut de page, au fil du défilement ensuite ---------- */
  var aVoir = $$('.revele, .revele-photo, [data-lettres], .sans-besoin');
  if (CALME || !('IntersectionObserver' in window)) {
    aVoir.forEach(function (el) { el.classList.add('vu'); });
  } else {
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('vu');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    aVoir.forEach(function (el) { io.observe(el); });
    apresVoile(function () {
      requestAnimationFrame(function () {
        aVoir.forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.top < vh && r.bottom > 0) { el.classList.add('vu'); io.unobserve(el); }
        });
      });
    });
  }

  /* ---------- Le champ de pampas ---------- */
  var accueil = $('.accueil');
  if (accueil && window.OneChamp) {
    var aide = $('.champ-aide'), motAide = $('.champ-aide-mot');
    var dire = function (texte, classe) {
      if (!motAide) return;
      motAide.classList.add('change');
      setTimeout(function () {
        motAide.textContent = texte;
        aide.classList.remove('agite', 'pose');
        if (classe) aide.classList.add(classe);
        motAide.classList.remove('change');
      }, 260);
    };
    if (tactile) dire('Glissez le doigt dans les herbes.');
    var retour;
    apresVoile(function () { new window.OneChamp(accueil, {
      calques: [$('.champ-fond', accueil)],
      profil: 'accueil', ton: 'clair',
      surEtat: function (e) {
        clearTimeout(retour);
        if (e === 'agite') dire('Tout s\'agite. Maintenant, arrêtez-vous.', 'agite');
        if (e === 'pose') {
          dire('Voilà. Tout se pose. C\'est ça, sortir du mode alerte.', 'pose');
          retour = setTimeout(function () { dire(tactile ? 'Glissez le doigt dans les herbes.' : 'Passez la main dans les herbes.'); }, 7000);
        }
      }
    }); });
  }
  var rdvChamp = $('.champ-fin');
  if (rdvChamp && window.OneChamp) new window.OneChamp(rdvChamp.parentElement, { calques: [rdvChamp], profil: 'soir', ton: 'sombre', densite: 0.7, echelle: 0.72, dprMax: 1 });
  $$('.tete-page').forEach(function (tete) {
    if (!window.OneChamp) return;
    var c = document.createElement('canvas');
    c.className = 'champ-bande';
    c.setAttribute('aria-hidden', 'true');
    tete.insertBefore(c, tete.firstChild);
    var t = tete.getAttribute('data-teinte');
    new window.OneChamp(tete, { calques: [c], profil: 'soir', ton: (t === 'cacao' || t === 'nuit') ? 'sombre' : 'clair', densite: 0.7, echelle: 0.9, dprMax: 1 });
  });

  /* ---------- En-tête ---------- */
  var entete = $('.entete');
  var flottant = $('.rdv-flottant');
  var sombres = $$('[data-ton="sombre"], .bloc-nuit, .pied, .tete-page[data-teinte="cacao"], .tete-page[data-teinte="nuit"]');
  var dernierY = -1;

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
    dernierY = -1;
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
    dernierY = -1;
    setTimeout(function () { if (!menuOuvert) { menu.hidden = true; menu.classList.remove('ferme'); } }, 950);
  }
  window.oneMenu = { ouvrir: ouvrirMenu, fermer: fermerMenu };
  if (boutonMenu) boutonMenu.addEventListener('click', function () { menuOuvert ? fermerMenu() : ouvrirMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermerMenu(); });

  /* ---------- Les accompagnements : des panneaux qui s'ouvrent ---------- */
  var panneaux = $$('.panneau');
  function ouvrirPanneau(p) {
    panneaux.forEach(function (q) { q.classList.toggle('ouvert', q === p); });
  }
  panneaux.forEach(function (p) {
    var attente;
    p.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse' || etroit()) return;
      clearTimeout(attente);
      attente = setTimeout(function () { ouvrirPanneau(p); }, 90);
    });
    p.addEventListener('pointerleave', function () { clearTimeout(attente); });
    p.addEventListener('click', function (e) {
      if (p.classList.contains('ouvert')) return;
      e.preventDefault();
      ouvrirPanneau(p);
      if (etroit()) setTimeout(function () { allerA(p.getBoundingClientRect().top + window.scrollY - 90); }, 120);
    });
  });

  /* ---------- Les liens : ancres douces, et on change de page en un quart de seconde ---------- */
  var pageIci = location.pathname.split('/').pop() || 'index.html';
  function cibleDe(id) {
    var el = document.getElementById(id);
    if (!el) return null;
    if (el.classList.contains('panneau')) {
      ouvrirPanneau(el);
      var bloc = etroit() ? el : el.parentElement;
      return { el: el, y: bloc.getBoundingClientRect().top + window.scrollY - (etroit() ? 90 : Math.max(90, (vh - bloc.offsetHeight) / 2)) };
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
      e.preventDefault();
      var attendre = menuOuvert ? 450 : 0;
      fermerMenu();
      setTimeout(function () {
        var c = cibleDe(ancre);
        if (!c) return;
        allerA(c.y);
        if (c.el.classList.contains('panneau')) setTimeout(function () { c.el.classList.remove('surligne'); void c.el.offsetWidth; c.el.classList.add('surligne'); }, 900);
      }, attendre);
      return;
    }
    if (!/\.html$/.test(page) || CALME) return;
    e.preventDefault();
    html.classList.add('depart');
    setTimeout(function () { location.href = href; }, 230);
  });
  var prechargees = {};
  document.addEventListener('pointerover', function (e) {
    var a = e.target.closest && e.target.closest('a[href$=".html"]');
    if (!a) return;
    var h = a.getAttribute('href');
    if (prechargees[h] || h === pageIci) return;
    prechargees[h] = true;
    var l = document.createElement('link');
    l.rel = 'prefetch'; l.href = h;
    document.head.appendChild(l);
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) html.classList.remove('depart'); });
  if (location.hash) {
    var h = location.hash.slice(1);
    window.addEventListener('load', function () { var c = cibleDe(h); if (c) allerA(c.y, true); });
  }

  /* ---------- Le constat : une ligne en « mode alerte » (rapide, hachée, terre cuite) qui se calme
     en une respiration lente et dorée à mesure qu'on descend. La souris la soulève doucement. ---------- */
  var constat = $('[data-constat]');
  if (constat) {
    var texteC = $('.constat-texte', constat);
    texteC.innerHTML = texteC.innerHTML.split(/(<[^>]+>|\s+)/).map(function (m) {
      if (!m || /^</.test(m) || /^\s+$/.test(m)) return m;
      return '<span class="mot-lu">' + m + '</span>';
    }).join('');
    var motsC = $$('.mot-lu', texteC);
    var svgC = $('.constat-onde', constat), trait = $('.onde-trait', svgC), ombre = $('.onde-ombre', svgC);
    var C = { w: 0, h: 0, p: 0, n: -1, visible: false, px: -1, py: 0, pa: 0, calme: false, coul: '' };
    var tailleC = function () {
      var r = svgC.getBoundingClientRect();
      C.w = Math.max(1, Math.round(r.width)); C.h = Math.max(1, Math.round(r.height));
      svgC.setAttribute('viewBox', '0 0 ' + C.w + ' ' + C.h);
    };
    tailleC();
    window.addEventListener('resize', tailleC);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { C.visible = es[0].isIntersecting; }, { rootMargin: '60px 0px' }).observe(constat);
    else C.visible = true;
    constat.addEventListener('pointermove', function (e) {
      var r = svgC.getBoundingClientRect();
      C.px = e.clientX - r.left; C.py = e.clientY - r.top; C.pa = 1;
    }, { passive: true });
    var lisseC = function (a, b, x) { var t = borne((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    window.oneConstat = function (now) {
      if (!C.visible) return;
      var r = constat.getBoundingClientRect();
      var cible = CALME ? 1 : borne(-r.top / Math.max(1, r.height - vh), 0, 1);
      C.p += (cible - C.p) * 0.1;
      var n = Math.round(borne(C.p / 0.6, 0, 1) * motsC.length);
      if (n !== C.n) { C.n = n; motsC.forEach(function (m, i) { m.classList.toggle('on', i < n); }); }
      var calme = C.p > 0.68;
      if (calme !== C.calme) { C.calme = calme; constat.classList.toggle('posee', calme); }
      /* la ligne */
      var t = now / 1000, w = C.w, h = C.h, a = 1 - lisseC(0.08, 0.82, C.p);
      var base = h * (etroit() ? 0.88 : 0.86), A1 = h * 0.055, A2 = h * 0.04 * (0.75 + 0.25 * Math.sin(t * 0.7));
      C.pa *= 0.97;
      var d = '', pas = w / 200;
      for (var i = 0; i <= 200; i++) {
        var x = i * pas;
        var hache = Math.sin(x * 0.09 + t * 9) * 0.45 + Math.sin(x * 0.23 - t * 13) * 0.25 + Math.sin(x * 0.051 + t * 5) * 0.35;
        var sp = ((x + t * 260) % 190) - 95;
        hache += Math.exp(-sp * sp / 36) * -2.2 + Math.exp(-(sp - 9) * (sp - 9) / 26) * 1.2;
        var y = base + a * A1 * hache + (1 - a) * A2 * Math.sin(x / w * Math.PI * 2.2 - t * 0.55);
        if (C.pa > 0.01) { var dx = x - C.px; y += (C.py - y) * 0.32 * C.pa * Math.exp(-dx * dx / 24000); }
        d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      }
      trait.setAttribute('d', d);
      ombre.setAttribute('d', d);
      var k = 1 - a, coul = 'rgb(' + Math.round(176 - 8 * k) + ',' + Math.round(87 + 43 * k) + ',' + Math.round(58 + 5 * k) + ')';
      if (coul !== C.coul) { C.coul = coul; trait.style.stroke = coul; }
    };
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

  /* ---------- Ce qui suit le défilement (calculé seulement quand on a bougé) ---------- */
  var glisses = $$('[data-glisse]').map(function (el) {
    var img = el.tagName === 'IMG' ? el : el.querySelector('img');
    return { box: el.tagName === 'IMG' ? el.parentElement : el, img: img, f: parseFloat(el.getAttribute('data-glisse')) || 0.1 };
  });
  var pied = $('.pied'), rdv = $('.rdv, .appel');
  function surDefilement() {
    var y = window.scrollY;
    if (y === dernierY) return;
    var mesuresG = glisses.map(function (g) { return g.box.getBoundingClientRect(); });
    var rl = lus.map(function (l) { return l.el.getBoundingClientRect(); });
    var sousEntete = false;
    if (entete) {
      for (var s = 0; s < sombres.length; s++) {
        var r = sombres[s].getBoundingClientRect();
        if (r.top <= 40 && r.bottom >= 40) { sousEntete = true; break; }
      }
    }
    var fin = pied ? pied.getBoundingClientRect().top : 1e9;
    var rr = rdv ? rdv.getBoundingClientRect() : null;

    if (entete) {
      entete.classList.toggle('plein', y > 30 && !menuOuvert);
      entete.classList.toggle('sur-sombre', sousEntete && !menuOuvert);
      if (!menuOuvert && dernierY >= 0) entete.classList.toggle('cache', y > 500 && y > dernierY + 2);
      if (y < dernierY - 2 || y < 500) entete.classList.remove('cache');
    }
    if (flottant) flottant.classList.toggle('cache', y < vh * 0.6 || fin < vh || (rr && rr.top < vh * 0.8 && rr.bottom > 0));
    dernierY = y;

    glisses.forEach(function (g, k) {
      var r = mesuresG[k];
      if (r.bottom < -100 || r.top > vh + 100) return;
      var centre = (r.top + r.height / 2 - vh / 2) / vh;
      g.img.style.translate = '0 ' + (-centre * g.f * r.height).toFixed(1) + 'px';
    });

    lus.forEach(function (l, k) {
      var r = rl[k];
      var p = borne((vh * 0.88 - r.top) / (r.height + vh * 0.28), 0, 1);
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
    surDefilement();
    if (window.oneConstat) window.oneConstat(t);
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
  window.addEventListener('resize', function () { vh = window.innerHeight; dernierY = -1; });

  /* ---------- Formulaire de l'aperçu ---------- */
  $$('form[data-apercu]').forEach(function (f) {
    f.addEventListener('submit', function (e) { e.preventDefault(); var n = f.querySelector('.note-apercu'); if (n) n.hidden = false; });
  });
})();
