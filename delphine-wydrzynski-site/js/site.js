/* Espace ONE · version 7 « le fil qui se dénoue » : toute la mise en scène.
 * Un court voile à la toute première arrivée (le signe infini se dessine, puis l'écran s'ouvre en deux, comme le menu).
 * Sous l'en-tête, un fil d'or emmêlé : il se dénoue à mesure qu'on descend, et l'état affiché passe de « En alerte » à « Posée ».
 * Le champ de pampas qu'on couche de la main ; les galets de la charge qui s'empilent mal puis trouvent leur équilibre ;
 * une séance qu'on traverse de gauche à droite ; la règle des semaines des accompagnements ; les cartes qu'on lance.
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
      }, Math.max(0, 1500 - (performance.now() - t0)));
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(partir);
    window.addEventListener('load', partir);
    setTimeout(partir, 1700);
  } else if (voile) voile.parentNode.removeChild(voile);

  /* ---------- Ce qui entre : tout de suite en haut de page, au fil du défilement ensuite ---------- */
  var aVoir = $$('.revele, .revele-photo, [data-lettres], .sans-besoin, .moment, [data-durees]');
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

  var lisse = function (a, b, x) { var t = borne((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var melange = function (c1, c2, k) { return 'rgb(' + c1.map(function (v, i) { return Math.round(v + (c2[i] - v) * k); }).join(',') + ')'; };
  var souris = { x: -1e4, y: -1e4 };
  window.addEventListener('pointermove', function (e) { souris.x = e.clientX; souris.y = e.clientY; }, { passive: true });

  /* ---------- Le fil d'or sous l'en-tête, et l'état : emmêlé en haut de page, dénoué en bas ----------
     Le fil est une trochoïde : ses boucles existent tant que leur rayon dépasse le pas. On réduit ce rayon
     avec le défilement (et localement sous la souris) : les boucles s'ouvrent, puis il ne reste qu'une onde lente. */
  var fil = $('.fil'), filTrait = fil && $('.fil-trait', fil), filOmbre = fil && $('.fil-ombre', fil), filNoeud = fil && $('.fil-noeud', fil);
  var etat = $('.etat'), etatMot = $('.etat-mot'), etatLigne = etat && $('.etat-ligne path', etat);
  var ETATS = ['En alerte', 'Tendue', 'Relâchée', 'Apaisée', 'Posée', 'Posée'];
  var ALERTE = [176, 87, 58], OR = [168, 130, 63];
  var parEtat = $$('[data-etat]');
  var F = { w: 0, x0: 0, y0: 12, k: CALME ? 1 : 0, local: 0, mot: 0, coul: '' };
  function mesurerFil() {
    if (!fil) return;
    var r = fil.getBoundingClientRect();
    F.w = Math.max(10, r.width); F.x0 = r.left;
    fil.setAttribute('viewBox', '0 0 ' + F.w.toFixed(0) + ' 44');
    if (filNoeud) filNoeud.setAttribute('transform', 'translate(' + (F.w + 13).toFixed(1) + ' ' + F.y0 + ')');
  }
  mesurerFil();
  window.addEventListener('resize', mesurerFil);
  var docH = function () { return Math.max(1, document.documentElement.scrollHeight - vh); };
  window.oneFil = function (now) {
    if (!fil) return;
    var t = now / 1000;
    var cible = CALME ? 1 : borne(window.scrollY / docH() * 1.22, 0, 1);
    F.k += (cible - F.k) * 0.06;
    var T = 1 - lisse(0, 0.92, F.k);            /* 1 = emmêlé, 0 = dénoué */
    var sx = souris.x - F.x0, proche = Math.abs(souris.y - (fil.getBoundingClientRect().top + F.y0)) < 70;
    F.local += ((proche ? 1 : 0) - F.local) * 0.08;
    var N = Math.max(6, Math.round(F.w / 64)), a = F.w / (Math.PI * 2 * N), pas = Math.PI * 2 / 16, U = Math.PI * 2 * N;
    var d = '', x, y, u, b, n, relache;
    for (u = 0; u <= U + 1e-6; u += pas) {
      var xb = a * u;
      n = 0.5 + 0.5 * (0.5 + 0.5 * Math.sin(xb * 0.012 + 1.1 + t * 0.05)) * (0.6 + 0.4 * Math.sin(xb * 0.0053 + 2.3 - t * 0.03));
      relache = F.local * Math.exp(-(xb - sx) * (xb - sx) / 16000);
      b = a * 2.7 * n * T * (1 - 0.92 * relache);
      x = xb - b * Math.sin(u);
      y = F.y0 + b * (1 - Math.cos(u)) * 0.58 + T * 5 * Math.sin(xb * 0.021 + t * 0.4) + (1 - T) * 3.2 * Math.sin(xb * 0.011 - t * 0.8) * (0.4 + 0.6 * Math.sin(xb * 0.002 + t * 0.2));
      d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    filTrait.setAttribute('d', d);
    filOmbre.setAttribute('d', d);
    /* l'état */
    var i = 0;
    if (parEtat.length) {
      for (var e = 0; e < parEtat.length; e++) { var r = parEtat[e].getBoundingClientRect(); if (r.top < vh * 0.55) i = +parEtat[e].getAttribute('data-etat') || 0; }
    } else i = Math.min(4, Math.floor(F.k * 4.99));
    if (CALME) i = 4;
    if (i !== F.mot && etatMot) {
      F.mot = i;
      etatMot.classList.add('change');
      setTimeout(function () { etatMot.textContent = ETATS[F.mot]; etatMot.classList.remove('change'); }, 220);
    }
    var coul = melange(ALERTE, OR, lisse(0, 0.7, F.k));
    if (coul !== F.coul && etat) { F.coul = coul; etat.style.setProperty('--c', coul); }
    if (etatLigne) {
      var dl = '', A = 1 - lisse(0, 0.8, F.k);
      for (var j = 0; j <= 28; j++) {
        var xx = j * 2, sp = ((xx + t * 46) % 34) - 17;
        var h = A * (Math.sin(xx * 0.9 + t * 11) * 1.6 + Math.exp(-sp * sp / 2.5) * -7 + Math.exp(-(sp - 2.4) * (sp - 2.4) / 2.5) * 4);
        dl += (j ? 'L' : 'M') + xx + ' ' + (11 + h + (1 - A) * 3.4 * Math.sin(xx / 56 * Math.PI * 2 - t * 1.1)).toFixed(1);
      }
      etatLigne.setAttribute('d', dl);
    }
  };

  /* ---------- La charge : huit galets qui portent chacun une chose à tenir. Ils tombent un à un et s'empilent de travers ;
     plus bas, ils se reposent un par un, du plus grand au plus petit, en équilibre. ---------- */
  var charge = $('[data-charge]');
  if (charge) {
    var phrase = $('.charge-phrase', charge);
    phrase.innerHTML = phrase.innerHTML.split(/(<[^>]+>|\s+)/).map(function (m) {
      if (!m || /^</.test(m) || /^\s+$/.test(m)) return m;
      return '<span class="mot-lu">' + m + '</span>';
    }).join('');
    var motsP = $$('.mot-lu', phrase);
    var cairn = $('.cairn', charge);
    var PIERRES = [
      { mot: 'Tout gérer', c: [214, 196, 172], l: 0.62, r: 0.38 },
      { mot: 'Penser à tout', c: [104, 80, 66], l: 0.47, r: 0.42, fonce: 1 },
      { mot: 'Assurer', c: [229, 215, 196], l: 0.56, r: 0.34 },
      { mot: 'Faire face', c: [186, 160, 132], l: 0.4, r: 0.44 },
      { mot: 'Tenir bon', c: [70, 56, 48], l: 0.5, r: 0.36, fonce: 1 },
      { mot: 'Ne rien oublier', c: [222, 190, 128], l: 0.44, r: 0.38 },
      { mot: 'Être là pour tous', c: [158, 140, 124], l: 0.38, r: 0.46 },
      { mot: 'Encore un effort', c: [236, 226, 212], l: 0.33, r: 0.4 }
    ];
    var PENTE = [[0, -3], [16, 7], [-12, -9], [30, 12], [10, -6], [44, 15], [26, -10], [58, 19]];
    var hasard = function (g) { return function () { g = (g * 16807) % 2147483647; return (g - 1) / 2147483646; }; };
    var dessinerPierre = function (cv, w, h, pad, p, k) {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5), R = hasard(97 + k * 131);
      cv.width = Math.round((w + pad * 2) * dpr); cv.height = Math.round((h + pad * 2) * dpr);
      var c = cv.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, pad + w / 2, pad + h / 2);
      var f1 = R() * 6, f2 = R() * 6, f3 = R() * 6;
      var forme = function () {
        c.beginPath();
        for (var i = 0; i <= 72; i++) {
          var th = i / 72 * Math.PI * 2;
          var rr = 1 + 0.05 * Math.sin(2 * th + f1) + 0.035 * Math.sin(3 * th + f2) + 0.015 * Math.sin(5 * th + f3);
          var x = Math.cos(th) * w / 2 * rr, y = Math.sin(th) * h / 2 * rr;
          if (y > 0) y *= 0.86;
          i ? c.lineTo(x, y) : c.moveTo(x, y);
        }
        c.closePath();
      };
      var base = 'rgb(' + p.c.join(',') + ')';
      c.save(); forme();
      c.shadowColor = 'rgba(60, 40, 28, .32)'; c.shadowBlur = 22; c.shadowOffsetY = 10;
      c.fillStyle = base; c.fill(); c.restore();
      c.save(); forme(); c.clip();
      var g = c.createRadialGradient(-w * 0.18, -h * 0.42, 2, -w * 0.1, -h * 0.2, w * 0.75);
      g.addColorStop(0, 'rgba(255, 252, 244, ' + (p.fonce ? .28 : .55) + ')'); g.addColorStop(0.55, 'rgba(255, 250, 240, 0)');
      c.fillStyle = g; c.fillRect(-w, -h, w * 2, h * 2);
      var g2 = c.createLinearGradient(0, -h / 2, 0, h / 2);
      g2.addColorStop(0.45, 'rgba(40, 26, 18, 0)'); g2.addColorStop(1, 'rgba(40, 26, 18, ' + (p.fonce ? .45 : .28) + ')');
      c.fillStyle = g2; c.fillRect(-w, -h, w * 2, h * 2);
      for (var s2 = 0; s2 < w * h / 34; s2++) {
        var sx2 = (R() - 0.5) * w, sy2 = (R() - 0.5) * h, cl = R() > 0.5;
        c.fillStyle = cl ? 'rgba(255, 250, 240, ' + (0.05 + R() * 0.12) + ')' : 'rgba(40, 28, 20, ' + (0.04 + R() * 0.1) + ')';
        c.fillRect(sx2, sy2, 0.6 + R() * 1.4, 0.6 + R() * 1.4);
      }
      if (k % 3 === 1) {
        c.strokeStyle = 'rgba(255, 248, 236, ' + (p.fonce ? .14 : .32) + ')'; c.lineWidth = 1.6 + R() * 2;
        c.beginPath(); c.moveTo(-w * 0.6, -h * 0.1 + R() * h * 0.3); c.bezierCurveTo(-w * 0.2, -h * 0.3, w * 0.2, h * 0.2, w * 0.6, -h * 0.05); c.stroke();
      }
      c.restore();
    };
    var G = { p: CALME ? 1 : 0, cw: 0, ch: 0, pierres: [], posee: false, n: -1, visible: false };
    var galets = PIERRES.map(function (p, k) {
      var el = document.createElement('div');
      el.className = 'galet' + (p.fonce ? ' fonce' : '');
      el.innerHTML = '<canvas></canvas><span>' + p.mot + '</span>';
      cairn.appendChild(el);
      return { el: el, cv: el.firstChild, sp: el.lastChild, p: p, k: k };
    });
    var mesurerCairn = function () {
      var r = cairn.getBoundingClientRect();
      G.cw = r.width; G.ch = r.height;
      var somme = PIERRES.reduce(function (s3, p) { return s3 + p.l * p.r * 0.84; }, 0) * G.cw;
      var e = Math.min(1, (G.ch * 0.9) / somme, 1.15);
      var pad = 26;
      var yA = G.ch, yB = G.ch;
      /* l'équilibre : du plus grand au plus petit */
      var ordre = galets.slice().sort(function (m, n2) { return n2.p.l - m.p.l; });
      galets.forEach(function (g3) { g3.w = g3.p.l * G.cw * e; g3.h = g3.w * g3.p.r; g3.pad = pad; });
      galets.forEach(function (g3, k) {
        var hh = g3.h * 0.84;
        g3.ax = G.cw / 2 + PENTE[k][0] * e * (G.cw / 480); g3.ay = yA - hh / 2 - 4; g3.ar = PENTE[k][1];
        yA -= hh;
        g3.sp.style.inset = pad + 'px';
        g3.el.style.width = (g3.w + pad * 2) + 'px'; g3.el.style.height = (g3.h + pad * 2) + 'px';
        dessinerPierre(g3.cv, g3.w, g3.h, pad, g3.p, k);
      });
      ordre.forEach(function (g3, rang) {
        var hh = g3.h * 0.84;
        g3.bx = G.cw / 2 + (rang % 2 ? 3 : -3); g3.by = yB - hh / 2 - 4; g3.br = rang % 2 ? 1.2 : -1.4; g3.rang = rang;
        yB -= hh;
      });
      G.n = -1;
    };
    mesurerCairn();
    window.addEventListener('resize', mesurerCairn);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { G.visible = es[0].isIntersecting; }, { rootMargin: '80px 0px' }).observe(charge);
    else G.visible = true;
    var rebond = function (x) { var c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
    window.oneCharge = function () {
      if (!G.visible && !CALME) return;
      var r = charge.getBoundingClientRect();
      var cible = CALME ? 1 : borne(-r.top / Math.max(1, r.height - vh), 0, 1);
      if (Math.abs(cible - G.p) < 0.0004 && G.n >= 0) return;
      G.p += (cible - G.p) * 0.12;
      var n = Math.round(borne(G.p / 0.46, 0, 1) * motsP.length);
      if (n !== G.n) { G.n = n; motsP.forEach(function (m, i) { m.classList.toggle('on', i < n); }); }
      var posee = G.p > 0.66;
      if (posee !== G.posee) { G.posee = posee; charge.classList.toggle('posee', posee); }
      galets.forEach(function (g3, k) {
        var chute = CALME ? 1 : borne((G.p - (0.02 + k * 0.05)) / 0.07, 0, 1);
        var e1 = chute > 0 ? rebond(chute) : 0;
        var x = g3.ax, y = g3.ay - (1 - e1) * (G.ch + 300), rot = g3.ar * (0.4 + 0.6 * chute);
        var m = CALME ? 1 : lisse(0, 1, (G.p - (0.52 + g3.rang * 0.03)) / 0.16);
        if (m > 0) {
          x = x + (g3.bx - x) * m;
          y = y + (g3.by - y) * m - Math.sin(m * Math.PI) * 46;
          rot = rot + (g3.br - rot) * m;
        }
        g3.el.style.opacity = chute > 0 ? '1' : '0';
        g3.el.style.zIndex = String(m > 0.5 ? 20 - g3.rang : k + 1);
        g3.el.style.transform = 'translate3d(' + (x - g3.w / 2 - g3.pad).toFixed(1) + 'px,' + (y - g3.h / 2 - g3.pad).toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg)';
      });
    };
  }

  /* ---------- Une séance : la piste défile de gauche à droite pendant qu'on descend, un fil se trace le long ---------- */
  var seance = $('.seance'), piste = $('.seance-piste'), seanceN = $('.seance-n');
  var moments = $$('.moment');
  var S = { dist: 0, q: -1, n: -1 };
  var filSeance = $('.seance-fil'), filSeanceTrait = filSeance && $('.seance-fil-trait', filSeance);
  function mesurerSeance() {
    if (!seance || !piste) return;
    if (etroit()) { seance.style.height = ''; piste.style.transform = ''; S.dist = 0; return; }
    S.dist = Math.max(0, piste.offsetWidth - window.innerWidth);
    seance.style.height = (vh + S.dist + vh * 0.15) + 'px';
    if (filSeanceTrait) {
      var W = piste.offsetWidth, H = piste.offsetHeight, d = '';
      filSeance.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var pr = piste.getBoundingClientRect(), pts = [[0, H * 0.3]];
      moments.forEach(function (m) {
        var ph = $('.moment-photo', m) || $('.sans-besoin p', m);
        if (!ph) return;
        var r2 = ph.getBoundingClientRect();
        pts.push([r2.left - pr.left + r2.width / 2, r2.top - pr.top + r2.height * 0.36]);
      });
      pts.push([W, pts[pts.length - 1][1]]);
      for (var k = 0; k < pts.length - 1; k++) {
        var p0 = pts[Math.max(0, k - 1)], p1 = pts[k], p2 = pts[k + 1], p3 = pts[Math.min(pts.length - 1, k + 2)];
        if (!k) d = 'M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1);
        d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ',' +
          (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ',' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
      }
      filSeanceTrait.setAttribute('d', d);
      filSeanceTrait.setAttribute('pathLength', '1');
      filSeanceTrait.style.strokeDasharray = '1';
    }
    S.q = -1;
  }
  if (seance) { mesurerSeance(); window.addEventListener('load', mesurerSeance); }
  window.oneSeance = function () {
    if (!seance || !S.dist) return;
    var r = seance.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    var q = CALME ? 0 : borne(-r.top / S.dist, 0, 1);
    if (q === S.q) return;
    S.q = q;
    var x = -q * S.dist;
    piste.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
    if (filSeanceTrait) filSeanceTrait.style.strokeDashoffset = String(1 - Math.min(1, (q * S.dist + window.innerWidth * 0.75) / piste.offsetWidth));
    var n = 0, mieux = 1e9;
    moments.forEach(function (m, k) {
      if (k > 4) return;
      var c = m.offsetLeft + m.offsetWidth / 2 + x - window.innerWidth / 2;
      if (Math.abs(c) < mieux) { mieux = Math.abs(c); n = k; }
    });
    if (n !== S.n && seanceN) { S.n = n; seanceN.textContent = '0' + (n + 1); }
  };

  /* ---------- Les accompagnements : une règle de 17 semaines ; chaque galet plein est une semaine ---------- */
  var durees = $$('.duree');
  var dureesPhoto = $('.durees-photo'), dureesDit = $('.durees-dit');
  durees.forEach(function (d) {
    var n = +d.getAttribute('data-semaines') || 1, regle = $('.duree-regle', d), h = '';
    for (var k = 0; k < 17; k++) h += '<i class="' + (k < n ? 'plein' : '') + '" style="--k:' + k + ';--r:' + (((k * 53) % 23) - 11) + 'deg"></i>';
    regle.innerHTML = h;
    var montrer = function () {
      durees.forEach(function (e2) { e2.classList.toggle('actif', e2 === d); });
      if (dureesPhoto) $$('img', dureesPhoto).forEach(function (im) { im.classList.toggle('actif', im.getAttribute('data-photo') === d.getAttribute('data-photo')); });
      if (dureesDit) dureesDit.textContent = d.getAttribute('data-dit') || '';
    };
    d.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') montrer(); });
    d.addEventListener('focus', montrer);
  });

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
    if (window.oneFil) window.oneFil(t);
    if (window.oneCharge) window.oneCharge();
    if (window.oneSeance) window.oneSeance();
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
  window.addEventListener('resize', function () { vh = window.innerHeight; dernierY = -1; mesurerSeance(); });

  /* ---------- Formulaire de l'aperçu ---------- */
  $$('form[data-apercu]').forEach(function (f) {
    f.addEventListener('submit', function (e) { e.preventDefault(); var n = f.querySelector('.note-apercu'); if (n) n.hidden = false; });
  });
})();
