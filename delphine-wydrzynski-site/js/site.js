/* Espace ONE · version 5 « le champ » : toute la mise en scène.
 * Le champ de pampas (champ.js) à l'accueil, au premier pas et au pied de chaque page ; les phrases qu'on touche ;
 * les panneaux qui s'ouvrent ; le toucher lent de l'approche ; les cartes qu'on lance.
 * Aucun écran d'attente : la page est là tout de suite, et on change de page en un quart de seconde.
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

  /* ---------- Ce qui entre : tout de suite en haut de page, au fil du défilement ensuite ---------- */
  $$('.phrases li').forEach(function (li, k) { li.style.setProperty('--i', k); });
  var aVoir = $$('.revele, .revele-photo, [data-lettres], .sans-besoin, .phrases');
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
    requestAnimationFrame(function () {
      aVoir.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) { el.classList.add('vu'); io.unobserve(el); }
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
    new window.OneChamp(accueil, {
      calques: [$('.champ-fond', accueil), $('.champ-devant', accueil)],
      profil: 'accueil', ton: 'clair', coupure: 0.7,
      surEtat: function (e) {
        clearTimeout(retour);
        if (e === 'agite') dire('Tout s\'agite. Maintenant, arrêtez-vous.', 'agite');
        if (e === 'pose') {
          dire('Voilà. Tout se pose. C\'est ça, sortir du mode alerte.', 'pose');
          retour = setTimeout(function () { dire(tactile ? 'Glissez le doigt dans les herbes.' : 'Passez la main dans les herbes.'); }, 7000);
        }
      }
    });
  }
  var rdvChamp = $('.champ-fin');
  if (rdvChamp && window.OneChamp) new window.OneChamp(rdvChamp.parentElement, { calques: [rdvChamp], profil: 'soir', ton: 'sombre', densite: 0.7, echelle: 0.72 });
  $$('.tete-page').forEach(function (tete) {
    if (!window.OneChamp) return;
    var c = document.createElement('canvas');
    c.className = 'champ-bande';
    c.setAttribute('aria-hidden', 'true');
    tete.insertBefore(c, tete.firstChild);
    var t = tete.getAttribute('data-teinte');
    new window.OneChamp(tete, { calques: [c], profil: 'soir', ton: (t === 'cacao' || t === 'nuit') ? 'sombre' : 'clair', densite: 0.7, echelle: 0.9 });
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

  /* ---------- Les phrases qu'on touche ---------- */
  var phrases = $$('.phrases button');
  var bilan = $('.bilan');
  if (phrases.length && bilan) {
    var compte = $('.bilan-compte b', bilan), texte = $('.bilan-texte', bilan), lien = $('.bilan-lien', bilan);
    var conseils = [
      { n: 0, t: 'Prenez votre temps. Il n\'y a pas de bonne réponse.' },
      { n: 1, t: '<strong>Votre corps vous parle déjà.</strong> Pour commencer en douceur, Espace Initial : quatre semaines pour souffler.', a: 'chemin-initial', b: 'Voir Espace Initial' },
      { n: 3, t: '<strong>Votre système nerveux fait de son mieux pour vous protéger.</strong> Le Parcours ONE est fait pour l\'aider à se poser.', a: 'chemin-parcours', b: 'Voir le Parcours ONE' },
      { n: 5, t: '<strong>C\'est peut-être devenu votre normalité.</strong> Immersion ONE vous donne le temps d\'un changement profond.', a: 'chemin-immersion', b: 'Voir Immersion ONE' }
    ];
    var majBilan = function () {
      var n = phrases.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; }).length;
      compte.textContent = String(n);
      compte.classList.remove('saute'); void compte.offsetWidth; compte.classList.add('saute');
      setTimeout(function () { compte.classList.remove('saute'); }, 380);
      var c = conseils[0];
      conseils.forEach(function (k) { if (n >= k.n) c = k; });
      texte.innerHTML = c.t;
      if (c.a) {
        lien.hidden = false;
        lien.setAttribute('href', '#' + c.a);
        lien.setAttribute('aria-label', c.b);
        var r1 = $$('.r1 .r', lien), r2 = $$('.r2 .r', lien);
        if (r1.length) {
          var ligne = function (cl) { return '<span class="' + cl + '">' + Array.from(c.b).map(function (ch, k) { return '<span class="r" style="--i:' + k + '">' + ch + '</span>'; }).join('') + '</span>'; };
          $('.roule', lien).innerHTML = ligne('r1') + ligne('r2');
        } else lien.textContent = c.b;
      } else lien.hidden = true;
    };
    phrases.forEach(function (b) {
      b.addEventListener('click', function () {
        b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
        majBilan();
      });
    });
    /* une photo suit la souris au-dessus des phrases */
    var suiveur = $('.suiveur');
    if (suiveur && !tactile) {
      var imgs = $$('img', suiveur);
      var pos = { x: 0, y: 0, cx: 0, cy: 0, r: 0, dedans: false };
      var liste = $('.phrases');
      liste.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        pos.cx = e.clientX; pos.cy = e.clientY;
        if (!pos.dedans) { pos.x = e.clientX; pos.y = e.clientY; }
        pos.dedans = true;
        var b = e.target.closest('button');
        if (b) {
          var p = b.getAttribute('data-photo');
          imgs.forEach(function (im) { im.classList.toggle('actif', im.getAttribute('data-photo') === p); });
          suiveur.classList.add('visible');
        }
      });
      liste.addEventListener('pointerleave', function () { pos.dedans = false; suiveur.classList.remove('visible'); });
      window.oneSuiveur = function () {
        if (!pos.dedans && !suiveur.classList.contains('visible')) return;
        var rl = liste.getBoundingClientRect();
        if (pos.cx < rl.left || pos.cx > rl.right || pos.cy < rl.top || pos.cy > rl.bottom) { pos.dedans = false; suiveur.classList.remove('visible'); }
        var dx = pos.cx - pos.x;
        pos.x += dx * 0.14; pos.y += (pos.cy - pos.y) * 0.14;
        pos.r += (borne(dx * 0.05, -9, 9) - pos.r) * 0.12;
        suiveur.style.transform = 'translate(' + (pos.x + 34).toFixed(1) + 'px, ' + (pos.y - suiveur.offsetHeight / 2).toFixed(1) + 'px) rotate(' + pos.r.toFixed(2) + 'deg)';
      };
    }
  }

  /* ---------- Le toucher lent : la lumière n'apparaît que si l'on ralentit ---------- */
  var sillage = $('[data-sillage]');
  if (sillage) {
    var can = $('canvas', sillage), g = can.getContext('2d');
    var dprS = Math.min(window.devicePixelRatio || 1, 1.75), SW = 0, SH = 0;
    var pinceau = document.createElement('canvas');
    (function () {
      var R = 64; pinceau.width = pinceau.height = R * 2;
      var pg = pinceau.getContext('2d'), gr = pg.createRadialGradient(R, R, 0, R, R, R);
      gr.addColorStop(0, 'rgba(255, 226, 170, .55)');
      gr.addColorStop(0.35, 'rgba(232, 180, 110, .22)');
      gr.addColorStop(1, 'rgba(200, 140, 80, 0)');
      pg.fillStyle = gr; pg.fillRect(0, 0, R * 2, R * 2);
    })();
    var taille = function () {
      var r = sillage.getBoundingClientRect();
      SW = Math.round(r.width); SH = Math.round(r.height);
      can.width = Math.round(SW * dprS); can.height = Math.round(SH * dprS);
      g.setTransform(dprS, 0, 0, dprS, 0, 0);
    };
    taille();
    window.addEventListener('resize', taille);
    var S = { x: 0, y: 0, t: 0, actif: false, chaleur: 0, dernier: 0, visible: false, auto: 0, etat: 'a' };
    var poser = function (x0, y0, x1, y1, force) {
      var d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 5));
      g.globalCompositeOperation = 'lighter';
      for (var k = 0; k <= n; k++) {
        var x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n, rr = 30 + 16 * force;
        g.globalAlpha = 0.24 * force;
        g.drawImage(pinceau, x - rr, y - rr, rr * 2, rr * 2);
      }
      g.globalAlpha = 1;
    };
    var etatSillage = function (e) {
      if (S.etat === e) return;
      S.etat = e; sillage.setAttribute('data-etat', e);
    };
    sillage.setAttribute('data-etat', 'a');
    var bouge = function (cx, cy) {
      var r = sillage.getBoundingClientRect(), x = cx - r.left, y = cy - r.top, now = performance.now();
      if (S.actif && now - S.t < 150) {
        var v = Math.hypot(x - S.x, y - S.y) / Math.max(8, now - S.t);
        if (v < 0.55) {
          var force = 1 - v / 0.55;
          poser(S.x, S.y, x, y, 0.45 + force * 0.55);
          S.chaleur = Math.min(1, S.chaleur + Math.hypot(x - S.x, y - S.y) * 0.0012 * (0.5 + force));
          if (S.chaleur > 0.55) etatSillage('c');
          else if (S.etat === 'b') etatSillage('a');
        } else if (v > 1.1) {
          etatSillage('b');
        }
      }
      S.x = x; S.y = y; S.t = now; S.actif = true; S.dernier = now;
    };
    sillage.addEventListener('pointermove', function (e) { bouge(e.clientX, e.clientY); }, { passive: true });
    sillage.addEventListener('touchmove', function (e) { var t = e.touches[0]; if (t) bouge(t.clientX, t.clientY); }, { passive: true });
    sillage.addEventListener('pointerleave', function () { S.actif = false; });
    sillage.addEventListener('touchend', function () { S.actif = false; }, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { S.visible = es[0].isIntersecting; }, { threshold: 0.2 }).observe(sillage);
    var ax = null, ay = null;
    window.oneSillage = function (now) {
      if (!S.visible) return;
      /* la lumière s'efface doucement */
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = 'rgba(0,0,0,0.028)';
      g.fillRect(0, 0, SW, SH);
      g.globalCompositeOperation = 'source-over';
      S.chaleur = Math.max(0, S.chaleur - 0.0016);
      sillage.classList.toggle('chaud', S.chaleur > 0.35);
      if (S.etat === 'c' && S.chaleur < 0.2) etatSillage('a');
      /* sans main posée, la lumière dessine seule le signe infini, lentement (LemniWave) */
      if (now - S.dernier > 2600) {
        S.auto += 0.011;
        var a = Math.min(SW, SH) * 0.36, t = S.auto, d = 1 + Math.sin(t) * Math.sin(t);
        var x = SW / 2 + a * 1.15 * Math.cos(t) / d, y = SH * 0.42 + a * Math.sin(t) * Math.cos(t) / d;
        if (ax !== null) poser(ax, ay, x, y, 0.55);
        ax = x; ay = y;
      } else { ax = null; }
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
    if (window.oneSuiveur) window.oneSuiveur();
    if (window.oneSillage && !CALME) window.oneSillage(t);
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
  window.addEventListener('resize', function () { vh = window.innerHeight; dernierY = -1; });

  /* ---------- Formulaire de l'aperçu ---------- */
  $$('form[data-apercu]').forEach(function (f) {
    f.addEventListener('submit', function (e) { e.preventDefault(); var n = f.querySelector('.note-apercu'); if (n) n.hidden = false; });
  });
})();
