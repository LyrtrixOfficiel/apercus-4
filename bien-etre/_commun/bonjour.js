/* 10/12 nuit, passe éclair : au téléphone (moins de 700 px), fondus et animations CSS deux fois plus rapides (délais compris). */
(function () {
  if (!window.matchMedia || !matchMedia('(max-width: 700px)').matches || !Element.prototype.getAnimations) return;
  function vite(e) {
    var nom = e.propertyName || e.animationName, ps = e.pseudoElement || '';
    e.target.getAnimations({ subtree: true }).forEach(function (a) {
      var ef = a.effect;
      if (a.__vite || !ef || ef.target !== e.target || (ef.pseudoElement || '') !== ps) return;
      if ((a.transitionProperty || a.animationName) !== nom) return;
      if (ef.getTiming && ef.getTiming().iterations === Infinity) return;
      a.__vite = 1; a.playbackRate = 2;
    });
  }
  document.addEventListener('transitionrun', vite, true);
  document.addEventListener('animationstart', vite, true);
})();

/* Page « Bonjour <prénom> » générique (Kazura, 02/12/2026), reprise de la page des fleuristes. Écrit toute la page à partir
   de window.BONJOUR (le prospect et ses idées, généré par _bonjour/_outils/generer.py) et de window.METIER (les mots, les
   petites affiches et le décor du métier, dans _commun/decors/<metier>/metier.js) : le bonjour, les idées (2 à 12) avec leur
   aperçu vivant dans un ordinateur et un téléphone, la page blanche, le petit message de retour (SMS ou mail préremplis,
   rien ne part tout seul) et le pied de page. Script classique : la page s'ouvre aussi depuis le disque. */
(function () {
  'use strict';
  var B = window.BONJOUR || {}, M = window.METIER || {}, H = document.documentElement;
  var K = B.kazura || {}, FAM = M.familles || {}, D = M.decor || {}, MOTS = M.mots || {};
  var I = (B.idees || []).filter(function (x) { return FAM[x.id]; });
  if (!I.length) return;
  var N = I.length;
  var NB = ['', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze'][N] || String(N);
  var DEC = '../_commun/decors/' + M.metier + '/';
  var calme = H.classList.contains('calme');
  // 11/12 : pastilles de couleur (métier avec « nuancier ») : la palette choisie pour chaque idée, au départ celle de sa maquette
  var NU = !!M.nuancier, PAL = {}, PAL0 = {};
  var palettesDe = function (x) { return (NU && FAM[x.id] && FAM[x.id].palettes) || []; };
  I.forEach(function (x) {
    var pp = palettesDe(x); if (!pp.length) return;
    var p = pp.filter(function (q) { return q.id === x.p; })[0] || pp[0];
    PAL[x.id] = PAL0[x.id] = p.id;
  });
  var palDe = function (x) { return palettesDe(x).filter(function (q) { return q.id === PAL[x.id]; })[0] || null; };
  var coul = function (x) { var p = palDe(x); return p ? p.c : x.c; };
  var avecPal = function (lien, x) { var p = palDe(x); return p ? lien + (lien.indexOf('?') < 0 ? '?' : '&') + 'palette=' + p.id : lien; };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var FLECHE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>';
  var PREC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  var SUIV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';

  // le décor : des tiges (photos détourées), chacune avec le point de son pied en fraction de l'image
  var TIGES = D.tiges || {};
  function tige(t, u) {
    var k = t[0], rot = t[1], haut = t[2], dp = t[3], d = t[4], f = TIGES[k];
    if (!f) return '';
    var h = 'calc(' + u + ' * ' + haut + ')', w = 'calc(' + u + ' * ' + (haut * f.r).toFixed(3) + ')';
    return '<span class="tige" style="--px:' + (f.px * 100).toFixed(1) + '%;--py:' + (f.py * 100).toFixed(1) + '%;--r:' + rot + 'deg;--dp:' + dp + 's;' +
      'width:' + w + ';height:' + h + ';left:calc(' + w + ' * -' + f.px + ');top:calc(' + h + ' * -' + f.py + ');transform:rotate(' + rot + 'deg)">' +
      '<span class="tige-in" style="--d:' + d + 's;--dl:-' + (d * .37).toFixed(2) + 's"><img src="' + DEC + k + '.webp" alt="" loading="lazy" decoding="async"></span></span>';
  }
  function gerbe(liste, u) { return (liste || []).map(function (t) { return tige(t, u); }).join(''); }
  function posee(o, cls) {
    if (!o || !o.img) return '';
    return '<img class="' + cls + '" src="' + DEC + o.img + '.webp" alt="" loading="lazy" decoding="async" style="--l:' + (o.largeur || 60) + ';--rot:' + (o.rot || 0) + 'deg;' +
      (o.droite != null ? '--dr:' + o.droite + ';' : '') + (o.bas != null ? '--ba:' + o.bas + ';' : '') + (o.haut != null ? '--ha:' + o.haut + ';' : '') + '">';
  }

  // ------------------------------------------------------------------------------------------------ la page
  var prenom = B.prenom || '', nom = B.nom || '', ville = B.ville || '';
  var appel = B.salut || prenom;   // 09/12 : « Madame, Monsieur Carabin » quand on ne connaît pas le prénom
  function lettres(mot, depart) {
    return mot.split('').map(function (c, i) { return '<span class="l" style="--i:' + (depart + i) + '">' + esc(c) + '</span>'; }).join('');
  }
  // chaque mot de l'appel est insécable mais l'appel peut passer à la ligne entre deux mots (« Madame, Monsieur Carabin, »)
  function motsAppel(t, d) { return t.split(' ').map(function (w) { var r = '<em class="m">' + lettres(w, d) + '</em>'; d += w.length + 1; return r; }).join(' '); }
  var salut = '<span class="m">' + lettres('Bonjour', 0) + '</span>' + (appel ? ' ' + motsAppel(appel + ',', 8) : '<span class="m">' + lettres(',', 7) + '</span>');
  var couleurs = function (x) { var c = coul(x); return '--f:' + c[0] + ';--e:' + c[1] + ';--a:' + c[2]; };
  var affiche = function (x) {
    var F = FAM[x.id];
    return '<span class="affichette' + (F.image ? ' a-photo' : '') + (F.motif ? ' a-motif' : '') + '" style="' + couleurs(x) + ';' + F.style + '">' +
      (F.image ? '<img class="a-img" src="' + DEC + F.image + '" alt="" loading="lazy" decoding="async">' : '') +
      (F.motif ? '<span class="a-mot" aria-hidden="true">' + F.motif + '</span>' : '') +
      '<span class="st">' + F.affiche + '</span></span>';
  };
  var taille = N <= 3 ? 'n-peu' : N <= 6 ? 'n-moyen' : 'n-beaucoup';
  var idees = I.map(function (x, i) {
    return '<div class="idee entre" data-i="' + i + '" style="--dl:' + (.62 + Math.min(i, 8) * (N > 3 ? .05 : .1)).toFixed(2) + 's">' +
      '<button class="idee-choisir" type="button" role="tab" id="t-' + esc(x.id) + '" aria-controls="scene" aria-selected="false" tabindex="-1">' + affiche(x) +
      '<span class="idee-texte"><span class="idee-num">Idée ' + (i + 1) + '</span><span class="idee-nom">' + esc(x.nom) + '</span><span class="idee-pour">' + esc(x.pour) + '</span></span></button>' +
      '<a class="idee-ouvrir" href="' + esc(x.lien) + '">Voir en grand ' + FLECHE + '</a></div>';
  }).join('');
  var brassee = '<div class="brassee" aria-hidden="true" style="left:calc(100% + 1.6cqw);bottom:17cqw">' + gerbe(D.brassee, '29cqw') + '</div>';
  var bouquetTel = D.tel && D.tel.length ? '<div class="bouquet-tel" aria-hidden="true"><div class="brassee" style="left:64%;top:100%">' + gerbe(D.tel, '150px') + '</div></div>' : '';
  var puceIdee = I.map(function (x) {
    return '<label class="puce"><input type="radio" name="prefere" value="' + esc(x.id) + '"><span><b style="--c:' + x.c[0] + ';--c2:' + x.c[2] + '"></b>' + esc(x.nom) + '</span></label>';
  }).join('') + '<label class="puce"><input type="radio" name="prefere" value="blanche"><span>Une page blanche</span></label>';
  var AIME = (M.aime && M.aime.length ? M.aime : ['les couleurs', 'les photos', 'les animations', 'les grands titres', 'l’ambiance générale']);
  var puceAime = AIME.map(function (a) { return '<label class="puce"><input type="checkbox" name="aime" value="' + esc(a) + '"><span>' + esc(a.charAt(0).toUpperCase() + a.slice(1)) + '</span></label>'; }).join('');
  var lesN = N === 2 ? 'les deux' : 'les ' + NB;

  var html =
    '<div class="page" id="page">' +
    '<header class="tete"><a class="kz entre" style="--dl:.1s" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
    '<p class="prive entre" style="--dl:.2s">Aperçu privé, préparé pour <b>' + esc(nom) + '</b></p></header>' +
    '<main>' +
    '<section class="accueil ' + taille + (NU ? ' avec-nuancier' : '') + '" aria-label="' + esc('Vos ' + NB + ' idées de site') + '" style="--n:' + N + '">' +
    '<div class="gauche">' +
    '<h1 class="salut" aria-label="' + esc('Bonjour' + (appel ? ' ' + appel : '') + ',') + '"><span aria-hidden="true">' + salut + '</span></h1>' +
    '<div class="mots">' + bouquetTel + '<p class="intro entre" style="--dl:.45s">J’ai préparé ' + NB + ' idées de site pour <i>' + esc(nom) + '</i>. Choisissez celle qui vous ressemble.</p>' +
    '<p class="signe entre" style="--dl:.52s">Mathéo, de Kazura</p></div>' +
    '<p class="idees-titre entre" id="idees-titre" style="--dl:.58s">' + esc(MOTS.idees_titre || ('Vos ' + NB + ' idées, à regarder en direct')) + '</p>' +
    '<div class="idees" role="tablist" aria-labelledby="idees-titre">' + idees + '</div>' +
    '</div>' +
    '<div class="droite">' +
    '<div class="scene entre" id="scene" role="tabpanel" style="--dl:.35s">' +
    '<div class="appareils">' + brassee +
    '<div class="ordi"><div class="ecran"><div class="vue" data-l="1440"><iframe title="Aperçu en direct, sur un ordinateur" loading="eager" tabindex="-1"></iframe><div class="rideau la"><span class="st"></span><i></i></div></div></div><div class="socle"></div></div>' +
    '<div class="tel"><div class="vue" data-l="390"><iframe title="Aperçu en direct, sur un téléphone" loading="eager" tabindex="-1"></iframe><div class="rideau la"><span class="st"></span><i></i></div></div>' +
    '<a class="toucher" href="#" aria-label="Ouvrir cette idée en grand"></a></div><p class="astuce" aria-hidden="true"></p>' +
    '</div></div>' +
    (NU ? '<div class="nuancier entre" role="group" aria-label="Changer la couleur de l’aperçu" style="--dl:.66s"><span class="nu-titre">Changez la couleur de votre site&nbsp;:</span>' +
      '<span class="nu-pastilles"></span><span class="nu-nom" aria-live="polite"></span></div>' : '') +
    '<div class="scene-bas entre" style="--dl:.7s">' +
    '<button class="fleche prec" type="button" aria-label="Idée précédente">' + PREC + '</button>' +
    '<p class="legende" aria-live="polite"><span class="leg-num"></span><span class="leg-nom"></span><span class="leg-pour"></span></p>' +
    '<button class="fleche suiv" type="button" aria-label="Idée suivante">' + SUIV + '</button>' +
    '<a class="grand" href="#">Voir ce site en grand ' + FLECHE + '</a>' +
    '<button class="prefere" type="button">C’est celle que je préfère</button>' +
    '</div></div>' +
    '</section>' +
    '<section class="blanche" aria-labelledby="blanche-titre">' +
    '<div class="vient"><h2 id="blanche-titre">Aucune ne vous ressemble&nbsp;?<em>On part d’une page blanche, à votre goût.</em></h2>' +
    '<p>Vos couleurs, vos photos, vos mots, les pages dont vous avez besoin&nbsp;: on dessine ensemble le site qui vous ressemble, sans repartir d’un modèle.</p>' +
    '<button class="bt blanche-bt" type="button">Partir d’une page blanche</button></div>' +
    '<div class="feuille vient" aria-hidden="true"><p>Le site de ' + esc(nom) + '</p>' + posee(D.feuille, 'pose') + '</div>' +
    '</section>' +
    '<section class="retour vient" id="retour" aria-labelledby="retour-titre">' +
    '<form class="retour-form" id="form" onsubmit="return false">' +
    '<h2 id="retour-titre">Votre avis, en quelques mots</h2>' +
    '<p class="retour-intro">Trois questions : votre message est prêt, vous l’envoyez de votre téléphone à Kazura.</p>' +
    '<fieldset><legend>Celle que je préfère</legend><div class="puces">' + puceIdee + '</div></fieldset>' +
    '<fieldset><legend>Ce que j’aime</legend><div class="puces">' + puceAime + '</div>' +
    '<label class="vh" for="aime-mots">Ce que j’aime, en quelques mots</label><textarea id="aime-mots" rows="2" placeholder="Et en quelques mots, si vous voulez"></textarea></fieldset>' +
    '<fieldset><legend>Ce que je changerais</legend><label class="vh" for="change-mots">Ce que je changerais</label>' +
    '<textarea id="change-mots" rows="3" placeholder="Une couleur, une photo, un texte, une page en plus…"></textarea></fieldset>' +
    '</form>' +
    '<div class="envoi"><div class="carte">' + posee(D.carte, 'brin') + '<p class="carte-tete">Votre message</p><p class="carte-texte" id="msg"></p></div>' +
    '<div class="envois"><a class="bt plein" id="par-sms" href="#">Envoyer par SMS</a>' + (K.mail ? '<a class="bt" id="par-mail" href="#">Envoyer par mail</a>' : '') + '</div>' +
    '<p class="note">Le message s’ouvre sur votre téléphone ou dans votre messagerie&nbsp;: vous le relisez, rien ne part sans vous.</p></div>' +
    '</section>' +
    '</main>' +
    '<footer class="pied">' +
    '<p class="fin">Ces idées vous plaisent&nbsp;? Répondez simplement au message.</p>' +
    '<p>Aperçu préparé pour ' + esc(nom) + '. Textes, photos, couleurs, pages&nbsp;: tout se modifie selon vos goûts.</p>' +
    '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
    '<small>Aperçu privé, non référencé.' + (D.credit ? ' ' + esc(D.credit) : '') + '</small>' +
    '</footer></div>';
  document.body.insertAdjacentHTML('afterbegin', html);

  // ------------------------------------------------------------------------------------------------ l'aperçu
  var actif = 0, jeton = 0;
  var vues = $$('.vue');
  var ordiVue = $('.ordi .vue'), telVue = $('.tel .vue');
  var lienDe = function (x) { return avecPal(x.lien + (x.lien.indexOf('?') < 0 ? '?' : '&') + 'sansbonjour', x); };
  var visible = function (el) { return el.offsetParent !== null || getComputedStyle(el).position === 'fixed'; };

  function ajuster(vue) {
    var f = $('iframe', vue), w = vue.clientWidth, h = vue.clientHeight;
    if (!w || !h) return;
    var L = vue === telVue ? (w >= 560 ? 1180 : 390) : +vue.dataset.l;
    var k = w / L;
    f.style.width = L + 'px';
    f.style.height = Math.round(h / k) + 'px';
    f.style.transform = 'scale(' + k.toFixed(5) + ')';
  }
  if (window.ResizeObserver) { var ro = new ResizeObserver(function (es) { es.forEach(function (e) { ajuster(e.target); }); charger(false); }); vues.forEach(function (v) { ro.observe(v); }); }
  else addEventListener('resize', function () { vues.forEach(ajuster); });

  function rideau(vue, x, la) {
    var r = $('.rideau', vue), F = FAM[x.id], c = coul(x);
    r.style.setProperty('--rf', c[0]); r.style.setProperty('--re', c[1]); r.style.setProperty('--ra', c[2]);
    var s = $('.st', r); s.setAttribute('style', F.style + ';--a:' + c[2]); s.innerHTML = F.affiche;
    r.classList.toggle('la', la);
  }
  // charge l'idée active dans les écrans visibles (l'ordinateur d'abord, puis le téléphone)
  var premier = true;
  function charger(force) {
    var x = I[actif], src = lienDe(x);
    setTimeout(function () { premier = false; }, 0);
    [ordiVue, telVue].forEach(function (vue, n) {
      if (!visible(vue)) return;
      var f = $('iframe', vue);
      if (!force && f.dataset.src === src) return;
      var t = ++jeton; vue.dataset.jeton = t;
      rideau(vue, x, true);
      f.dataset.src = src;
      var retard = (n === 1 && visible(ordiVue) ? 900 : 260) + (premier ? (innerWidth <= 700 ? 400 : 900) : 0); /* 10/12 passe de fond : premier aperçu plus tôt au téléphone */
      setTimeout(function () {
        if (vue.dataset.jeton != t) return;
        var fini = false, finir = function () { if (fini || vue.dataset.jeton != t) return; fini = true; setTimeout(function () { if (vue.dataset.jeton == t) rideau(vue, x, false); }, 420); };
        f.onload = finir; setTimeout(finir, 7000);
        f.src = src;
      }, retard);
    });
  }

  // au téléphone (ou avec beaucoup d'idées), la rangée d'idées défile toute seule pour garder l'idée active en vue
  var rangee = $('.idees');
  function enVue(el) {
    if (rangee.scrollWidth <= rangee.clientWidth + 2 && rangee.scrollHeight <= rangee.clientHeight + 2) return;
    var r = rangee.getBoundingClientRect(), b = el.getBoundingClientRect();
    if (rangee.scrollWidth > rangee.clientWidth + 2) {
      var g = b.left - r.left + rangee.scrollLeft - (r.width - b.width) / 2;
      rangee.scrollTo({ left: Math.max(0, g), behavior: calme ? 'auto' : 'smooth' });
    } else {
      var v = b.top - r.top + rangee.scrollTop - (r.height - b.height) / 2;
      rangee.scrollTo({ top: Math.max(0, v), behavior: calme ? 'auto' : 'smooth' });
    }
  }

  function montrer(i, focus) {
    actif = (i + N) % N;
    var x = I[actif];
    $$('.idee').forEach(function (el, n) {
      var b = $('.idee-choisir', el), on = n === actif;
      el.classList.toggle('actif', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus({ preventScroll: true });
      if (on) enVue(el);
    });
    $('#scene').setAttribute('aria-labelledby', 't-' + x.id);
    $('.leg-num').textContent = 'Idée ' + (actif + 1) + ' sur ' + N;
    $('.leg-nom').textContent = x.nom;
    $('.leg-pour').textContent = x.pour;
    $('.grand').href = avecPal(x.lien, x);
    $('.toucher').href = avecPal(x.lien, x);
    pastilles(x);
    try { history.replaceState(null, '', '#' + x.id); } catch (e) {}
    charger(false);
  }

  // 11/12 : les pastilles « Changez la couleur de votre site » : les palettes de la famille de l'idée regardée ; un clic
  // recharge l'aperçu dans cette palette (?palette=), recolore la petite affiche, et la couleur passe dans le message
  var nuancier = $('.nuancier');
  function pastilles(x) {
    if (!nuancier) return;
    var pp = palettesDe(x), p = palDe(x);
    nuancier.hidden = !pp.length;
    $('.nu-pastilles').innerHTML = pp.map(function (q) {
      return '<button class="pastille" type="button" data-p="' + esc(q.id) + '" aria-pressed="' + (!!p && q.id === p.id) + '" title="' + esc(q.nom) + '" style="--c1:' + q.c[0] + ';--c2:' + q.c[2] + '"><span class="vh">' + esc(q.nom) + '</span></button>';
    }).join('');
    $('.nu-nom').textContent = p ? p.nom : '';
  }
  function recolorer(x) {
    var n = I.indexOf(x), c = coul(x), el = $$('.idee')[n];
    if (el) {
      var a = $('.affichette', el); a.style.setProperty('--f', c[0]); a.style.setProperty('--e', c[1]); a.style.setProperty('--a', c[2]);
      var o = $('.idee-ouvrir', el); if (o) o.href = avecPal(x.lien, x);
    }
    var b = $('input[name=prefere][value="' + x.id + '"] + span b', form); if (b) { b.style.setProperty('--c', c[0]); b.style.setProperty('--c2', c[2]); }
  }
  if (nuancier) nuancier.addEventListener('click', function (e) {
    var b = e.target.closest('.pastille'), x = I[actif];
    if (!b || PAL[x.id] === b.dataset.p) return;
    PAL[x.id] = b.dataset.p;
    recolorer(x); montrer(actif); composer();
  });

  // passage d'une idée à l'autre : onglets, flèches, clavier, glissé du doigt sur l'aperçu
  $$('.idee-choisir').forEach(function (b, n) {
    b.addEventListener('click', function () { montrer(n); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); montrer(actif + 1, true); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); montrer(actif - 1, true); }
      else if (e.key === 'Home') { e.preventDefault(); montrer(0, true); }
      else if (e.key === 'End') { e.preventDefault(); montrer(N - 1, true); }
    });
  });
  $('.prec').addEventListener('click', function () { montrer(actif - 1); });
  $('.suiv').addEventListener('click', function () { montrer(actif + 1); });
  var toucher = $('.toucher'), x0 = 0, y0 = 0, glisse = 0;
  toucher.addEventListener('touchstart', function (e) { var t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; glisse = 0; }, { passive: true });
  toucher.addEventListener('touchend', function (e) {
    var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) { glisse = Date.now(); montrer(actif + (dx < 0 ? 1 : -1)); }
  }, { passive: true });
  toucher.addEventListener('click', function (e) { if (Date.now() - glisse < 500) e.preventDefault(); glisse = 0; });

  // sur ordinateur, « Bonjour <prénom>, » tient sur une ligne : un prénom long réduit un peu la taille (jamais sous 40 px),
  // pour que la liste des idées reste entière dans l'écran
  var salutEl = $('.salut'), salutIn = $('.salut > span');
  function ajusterSalut() {
    salutEl.style.fontSize = '';
    if (matchMedia('(max-width: 999px)').matches) return;
    salutEl.style.whiteSpace = 'nowrap';
    var dispo = salutEl.clientWidth, besoin = salutIn.getBoundingClientRect().width;
    salutEl.style.whiteSpace = '';
    if (besoin > dispo && dispo > 0) {
      var t = parseFloat(getComputedStyle(salutEl).fontSize);
      salutEl.style.fontSize = Math.max(40, Math.floor(t * dispo / besoin * .98)) + 'px';
    }
  }
  ajusterSalut();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajusterSalut);
  var minuteur = 0;
  addEventListener('resize', function () { clearTimeout(minuteur); minuteur = setTimeout(ajusterSalut, 150); });

  // l'astuce, puis elle s'efface
  var astuce = $('.astuce');
  var etroit = matchMedia('(max-width: 999px)');
  astuce.textContent = etroit.matches ? 'Aperçu en direct. Touchez-le pour l’ouvrir en grand, glissez pour changer.' : 'C’est le vrai site, en direct : faites-le défiler.';
  setTimeout(function () { astuce.classList.add('part'); }, 6500);

  // ------------------------------------------------------------------------------------------------ le message
  var form = $('#form'), msg = $('#msg');
  function composer() {
    var pref = $('input[name=prefere]:checked', form), aime = $$('input[name=aime]:checked', form).map(function (c) { return c.value; });
    var aimeMots = $('#aime-mots').value.trim(), change = $('#change-mots').value.trim();
    var qui = prenom ? 'c’est ' + prenom + ', de ' + nom + ' (' + ville + ')' : 'ici ' + nom + ', à ' + ville;
    var l = ['Bonjour Mathéo, ' + qui + '.'];
    if (pref) {
      var px = I.filter(function (x) { return x.id === pref.value; })[0], pc = px && palDe(px);
      var p = pref.value === 'blanche' ? 'aucune des ' + NB + ', je préfère partir d’une page blanche' : px.nom + (pc && PAL[px.id] !== PAL0[px.id] ? ', en couleur ' + pc.nom : '');
      l.push('Celle que je préfère : ' + p + '.');
    }
    if (aime.length || aimeMots) l.push('Ce que j’aime : ' + aime.join(', ') + (aime.length && aimeMots ? '. ' : '') + aimeMots + (/[.!?…]$/.test(aimeMots) || (!aimeMots && !aime.length) ? '' : '.'));
    if (change) l.push('Ce que je changerais : ' + change + (/[.!?…]$/.test(change) ? '' : '.'));
    if (l.length === 1) l.push('J’ai regardé ' + lesN + ' idées de site.');
    var t = l.join('\n');
    msg.textContent = t;
    var corps = encodeURIComponent(t);
    $('#par-sms').href = 'sms:' + (K.sms || '') + '?&body=' + corps;
    var m = $('#par-mail');
    if (m) m.href = 'mailto:' + K.mail + '?subject=' + encodeURIComponent('Mes idées de site, ' + nom) + '&body=' + corps;
  }
  form.addEventListener('input', composer); form.addEventListener('change', composer);
  composer();
  function versRetour() { var r = $('#retour'); if (lenis) lenis.scrollTo(r, { offset: -20, duration: 1.3 }); else r.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  function choisir(v) { var r = $('input[name=prefere][value="' + v + '"]', form); if (r) { r.checked = true; composer(); } }
  $('.prefere').addEventListener('click', function () { choisir(I[actif].id); versRetour(); });
  $('.blanche-bt').addEventListener('click', function () { choisir('blanche'); versRetour(); });

  // ------------------------------------------------------------------------------------------------ défilement, arrivées
  var lenis = null;
  if (!calme && window.Lenis) {
    try { lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: .95 }); } catch (e) { lenis = null; }
    if (lenis) { var boucle = function (t) { lenis.raf(t); requestAnimationFrame(boucle); }; requestAnimationFrame(boucle); }
  }
  // la rangée d'idées qui défile en largeur ne doit pas être prise par le défilement doux de la page
  rangee.setAttribute('data-lenis-prevent-touch', '');
  if (window.IntersectionObserver) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px' });
    $$('.vient').forEach(function (el) { io.observe(el); });
    // le décor et les rideaux s'arrêtent de bouger hors de l'écran
    var page = $('#page');
    new IntersectionObserver(function (es) { page.classList.toggle('en-pause', !es[0].isIntersecting); }).observe($('.accueil'));
  } else $$('.vient').forEach(function (el) { el.classList.add('vu'); });

  // ------------------------------------------------------------------------------------------------ départ
  var depart = 0, h = (location.hash || '').slice(1);
  I.forEach(function (x, n) { if (x.id === h) depart = n; });
  vues.forEach(ajuster);
  montrer(depart);
  requestAnimationFrame(function () { requestAnimationFrame(function () { H.classList.add('pret'); }); });
  // retour depuis une maquette (bouton précédent) : on reprend l'idée regardée
  addEventListener('pageshow', function (e) { if (e.persisted) { vues.forEach(ajuster); charger(false); } });
})();
