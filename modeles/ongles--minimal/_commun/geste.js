/* Ongles, DA « Le geste » (Kazura, 05/12/2026) : monochrome éditorial minimal.
   Tout est en noir et blanc, sauf le vernis. La page entière est écrite ici à partir de window.FICHE.
   Script classique (pas de module) : la page s'ouvre aussi depuis le disque. ?sansbonjour saute le chargement,
   ?calme=1 coupe le mouvement. Le réglage système « réduire les animations » n'est jamais lu. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement;
  var CALME = H.classList.contains('calme');
  var OUV = H.classList.contains('ouverture-active');
  function e(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ---------------- le vernis ---------------- */
  var TEINTES = [
    { k: 'carmin', n: 'Rouge carmin', c: '#B3122E' }, { k: 'cerise', n: 'Cerise noire', c: '#3F0A15' },
    { k: 'griotte', n: 'Griotte', c: '#6B0F22' }, { k: 'coquelicot', n: 'Coquelicot', c: '#D7362B' },
    { k: 'corail', n: 'Corail', c: '#E4512F' }, { k: 'terre', n: 'Terre cuite', c: '#A24E31' },
    { k: 'nude', n: 'Nude rosé', c: '#D2A090' }, { k: 'sable', n: 'Sable', c: '#C8AD92' },
    { k: 'poudre', n: 'Rose poudré', c: '#E2B1BA' }, { k: 'pivoine', n: 'Pivoine', c: '#D21F6C' },
    { k: 'lilas', n: 'Lilas', c: '#A497CF' }, { k: 'nuit', n: 'Bleu nuit', c: '#1F2B5E' },
    { k: 'sapin', n: 'Vert sapin', c: '#1E4A3A' }, { k: 'noir', n: 'Noir', c: '#161616' },
    { k: 'lait', n: 'Blanc lait', c: '#EEEAE3' }
  ];
  function teinte(k) { for (var i = 0; i < TEINTES.length; i++) if (TEINTES[i].k === k) return TEINTES[i]; return TEINTES[0]; }
  var VERNIS = F.vernis || 'carmin';
  var ACCENT = teinte(VERNIS);
  var FINITIONS = [{ k: 'brillant', n: 'Brillant' }, { k: 'mat', n: 'Mat' }, { k: 'nacre', n: 'Nacré' }, { k: 'chrome', n: 'Chrome' }];
  function hex(c) { c = c.replace('#', ''); return [parseInt(c.slice(0, 2), 16) / 255, parseInt(c.slice(2, 4), 16) / 255, parseInt(c.slice(4, 6), 16) / 255]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function fois(a, t) { return [a[0] * t, a[1] * t, a[2] * t]; }
  var BLANC = [1, 1, 1], NACRE = [0.96, 0.9, 0.93];
  /* Carte de dégradé : la luminance de l'ongle (déjà normalisée, médiane 0,5) devient la teinte, ombres et reflets compris. */
  function degrade(c, fin) {
    var v = hex(c), pts;
    var clair = (0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2]) > 0.62;
    if (fin === 'mat') pts = [fois(v, 0.55), fois(v, 0.78), v, mix(v, BLANC, 0.12), mix(v, BLANC, 0.28)];
    else if (fin === 'nacre') pts = [fois(v, 0.45), fois(v, 0.8), mix(v, NACRE, 0.18), mix(v, NACRE, 0.55), mix(v, NACRE, 0.95)];
    else if (fin === 'chrome') pts = [fois(v, 0.12), mix(v, BLANC, 0.55), fois(v, 0.45), mix(v, BLANC, 0.35), fois(v, 0.7), mix(v, BLANC, 0.85), BLANC];
    else pts = [fois(v, clair ? 0.62 : 0.32), fois(v, clair ? 0.85 : 0.66), v, v, mix(v, BLANC, 0.42), mix(v, BLANC, 0.9)];
    var r = [], g = [], b = [];
    pts.forEach(function (p) { r.push(p[0].toFixed(3)); g.push(p[1].toFixed(3)); b.push(p[2].toFixed(3)); });
    return [r.join(' '), g.join(' '), b.join(' ')];
  }
  function filtre(id, c, fin) {
    var f = document.getElementById(id); if (!f) return;
    var t = degrade(c, fin);
    f.querySelector('feFuncR').setAttribute('tableValues', t[0]);
    f.querySelector('feFuncG').setAttribute('tableValues', t[1]);
    f.querySelector('feFuncB').setAttribute('tableValues', t[2]);
  }
  var DEFS = '<svg class="defs" width="0" height="0" aria-hidden="true" focusable="false">' +
    ['vx-site', 'vx-choix'].map(function (id) {
      return '<filter id="' + id + '" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feComponentTransfer>' +
        '<feFuncR type="table" tableValues="0 1"/><feFuncG type="table" tableValues="0 1"/><feFuncB type="table" tableValues="0 1"/></feComponentTransfer></filter>';
    }).join('') + '</svg>';

  /* ---------------- les mots ---------------- */
  var nom = F.nom || 'Votre onglerie', ville = F.ville || '', prenom = F.prenom || '';
  var metier = F.metier || 'Prothésiste ongulaire';
  var domicile = !!F.domicile || /domicile/i.test(metier);
  function aVille(v) { return /^Les /.test(v) ? 'aux ' + v.slice(4) : /^Le /.test(v) ? 'au ' + v.slice(3) : 'à ' + v; }
  var lieuTxt = domicile ? 'autour de ' + ville : aVille(ville);
  var metierCourt = metier.replace(/ à domicile$/i, '');
  var ligneMetier = domicile ? metierCourt + ' à domicile ' + lieuTxt : metier + ' ' + lieuTxt;
  var tel = (F.mobile || F.fixe || '').replace(/\D/g, '');
  var telTxt = tel.replace(/(\d\d)(?=\d)/g, '$1 ');
  var telLien = tel ? 'tel:+33' + tel.slice(1) : '';
  var insta = (F.instagram || '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/[\/@]/g, '');
  var nailart = /nail ?art/i.test(metier);
  var PRESTA = {
    semi: { n: 'Semi-permanent', a: 'un semi-permanent', t: 'Une couleur qui sèche sous la lampe, brille dès la sortie et ne s’écaille pas.', tenue: '2 à 3 semaines', seance: 'environ 1 h' },
    gel: { n: 'Pose gel', a: 'une pose gel', t: 'Le gel renforce l’ongle naturel ou l’allonge, puis se lime à la forme choisie.', tenue: '3 à 4 semaines, puis remplissage', seance: '1 h 30 à 2 h' },
    capsules: { n: 'Capsules', a: 'une pose de capsules', t: 'Une capsule pour gagner de la longueur tout de suite, recouverte de gel.', tenue: '3 à 4 semaines, puis remplissage', seance: 'environ 2 h' },
    remplissage: { n: 'Remplissage', a: 'un remplissage', t: 'Quand l’ongle a poussé, on comble près de la cuticule et on redonne la forme.', tenue: 'toutes les 3 à 4 semaines', seance: '1 h à 1 h 30' },
    nailart: { n: 'Nail art', a: 'du nail art', t: 'French, baby boomer, chrome, dessin fin : le détail en plus, ongle par ongle.', tenue: 'celle de la pose', seance: 'selon le dessin' },
    manucure: { n: 'Manucure', a: 'une manucure', t: 'Cuticules, limage et soin des mains, avec ou sans vernis classique.', tenue: 'quelques jours avec un vernis classique', seance: '30 à 45 min' },
    pedicure: { n: 'Beauté des pieds', a: 'une beauté des pieds', t: 'Soin des pieds, puis semi-permanent sur les ongles des orteils.', tenue: '4 à 6 semaines', seance: 'environ 1 h', pieds: true },
    depose: { n: 'Dépose', a: 'une dépose', t: 'On retire la pose sans abîmer l’ongle, puis on le nourrit.', tenue: '', seance: 'environ 30 min', sans: true }
  };
  var presta = (F.prestations && F.prestations.length) ? F.prestations.slice() : (domicile ? ['semi', 'gel', 'remplissage', 'manucure', 'depose'] : ['semi', 'gel', 'remplissage', 'nailart', 'manucure', 'depose']);
  if (nailart && presta.indexOf('nailart') < 0) presta.push('nailart');
  presta = presta.filter(function (k) { return PRESTA[k]; });
  if (presta.indexOf('nailart') >= 0) nailart = true;
  var ORDRE_P = ['semi', 'gel', 'capsules', 'remplissage', 'nailart', 'manucure', 'pedicure', 'depose'];
  presta.sort(function (a, b) { return ORDRE_P.indexOf(a) - ORDRE_P.indexOf(b); });
  function listeFr(l) { return l.length < 2 ? (l[0] || '') : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1]; }
  var trois = presta.filter(function (k) { return !PRESTA[k].sans && k !== 'remplissage' && k !== 'manucure'; }).slice(0, 3).map(function (k) { return PRESTA[k].n.toLowerCase(); });
  trois[0] = trois[0] ? trois[0][0].toUpperCase() + trois[0].slice(1) : 'Semi-permanent';
  var accroche = F.accroche || (listeFr(trois) + ' : des ongles nets, une couleur juste, ' + (domicile ? 'posés chez vous avec tout le matériel.' : 'et une heure rien que pour vous.'));

  var PAGES = [
    { id: 'accueil', menu: 'Accueil', titre: nom },
    { id: 'carte', menu: 'La carte', titre: 'La carte' },
    { id: 'teintes', menu: 'Les teintes', titre: 'Les teintes' },
    { id: 'detail', menu: nailart ? 'Nail art' : 'Inspirations', titre: nailart ? 'Le détail' : 'Les inspirations' },
    { id: 'lieu', menu: domicile ? 'À domicile' : 'Le salon', titre: domicile ? 'À domicile' : 'Le salon' },
    { id: 'rdv', menu: 'Rendez-vous', titre: 'Rendez-vous' }
  ];
  function page(id) { for (var i = 0; i < PAGES.length; i++) if (PAGES[i].id === id) return PAGES[i]; return PAGES[0]; }

  /* ---------------- photos ---------------- */
  var PH = F.ph || {}, DIM = F.dim || {}, VOS = F.vos || [], MASQ = F.masques || [];
  var ORDRE_VOS = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'g9', 'g10'];
  var SENS = { 'mains-02': 'bas', 'art-11': 'bas', 'mains-05': 'haut', 'pose-04': 'haut', 'pose-06': 'haut', 'pose-01': 'bas', 'soin-03': 'haut', 'mains-07': 'droite', 'macro-07': 'droite' };
  var ALT = { mains: 'Mains aux ongles vernis', pose: 'Pose de vernis en institut', art: 'Ongles décorés, nail art', soin: 'Soin des mains et des pieds', salon: 'Table de manucure dans un salon' };
  function vosDe(slot) { var i = ORDRE_VOS.indexOf(slot); return i >= 0 && i < VOS.length ? VOS[i] : null; }
  function photo(slot, o) {
    o = o || {};
    var cls = 'ph ' + (o.cls || '');
    var v = vosDe(slot);
    if (v) return '<figure class="' + cls + ' vos"><img src="' + e(v.f) + '" alt="Réalisation de ' + e(nom) + '" loading="lazy" decoding="async" width="' + v.l + '" height="' + v.h + '"></figure>';
    var k = PH[slot] || slot; var d = DIM[k] || [1067, 1600];
    var m = MASQ.indexOf(k) >= 0 && !o.sansVernis;
    var src = '../_commun/photos/' + k;
    return '<figure class="' + cls + ' nb' + (m ? ' vx sens-' + (SENS[k] || 'bas') : '') + '"><img src="' + src + '-800.webp" srcset="' + src + '-800.webp 800w, ' + src + '.webp 1600w" sizes="' + (o.sizes || '(max-width: 760px) 100vw, 50vw') + '" alt="' + e(ALT[k.split('-')[0]] || 'Mains') + ', photo d’illustration" loading="' + (o.vite ? 'eager' : 'lazy') + '" decoding="async" width="' + d[0] + '" height="' + d[1] + '">' +
      (m ? '<svg class="ongles" viewBox="0 0 ' + d[0] + ' ' + d[1] + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><image href="' + src + '-ongles.webp" width="' + d[0] + '" height="' + d[1] + '" filter="url(#' + (o.filtre || 'vx-site') + ')"/></svg>' : '') + '</figure>';
  }
  var aDesVos = VOS.length > 0;

  /* ---------------- briques ---------------- */
  function mots(t) { return t.replace(/ ([?!:;»])/g, ' $1').replace(/(«) /g, '$1 ').split(' ').map(function (w) { return '<span class="mot"><span class="mot-i">' + w + '</span></span>'; }).join(' '); }
  /* le point de vernis reste collé au dernier mot (jamais seul à la ligne) */
  function colle(m, pt) { var i = m.lastIndexOf('</span></span>'); return pt && i >= 0 ? m.slice(0, i) + pt + m.slice(i) : m + pt; }
  function titre(t, tag, cls, sansPoint) {
    tag = tag || 'h2';
    return '<' + tag + ' class="titre ' + (cls || '') + '" data-rev>' + colle(mots(e(t)), sansPoint ? '' : '<span class="pt" aria-hidden="true">.</span>') + '</' + tag + '>';
  }
  function etiq(t) { return '<p class="etiq" data-rev>' + t + '</p>'; }
  function suite(id) {
    var i = 0; for (; i < PAGES.length; i++) if (PAGES[i].id === id) break;
    var n = PAGES[(i + 1) % PAGES.length];
    return '<a class="suite" href="#' + n.id + '" data-rev><span class="etiq">Page suivante</span><span class="suite-t">' + colle(mots(e(n.titre === nom ? 'Accueil' : n.titre)), '<span class="pt">.</span>') + '</span><span class="suite-f" aria-hidden="true">→</span></a>';
  }
  function boutons(cls) {
    return '<div class="bts ' + (cls || '') + '"><a class="bt plein" href="#rdv">Prendre rendez-vous</a>' + (tel ? '<a class="bt" href="' + telLien + '">' + telTxt + '</a>' : '') + '</div>';
  }

  /* ---------------- l'en-tête ---------------- */
  var nav = PAGES.map(function (p) { return '<a href="#' + p.id + '" data-p="' + p.id + '"' + (p.id === 'rdv' ? ' class="nav-rdv"' : '') + '>' + e(p.menu) + '</a>'; }).join('');
  var tete = '<div class="apercu"><p>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>' +
    '<header class="tete"><a class="marque" href="#accueil"><span class="m-nom">' + e(nom) + '<span class="pt">.</span></span><span class="m-met">' + e(metierCourt) + (domicile ? ' à domicile' : '') + '</span></a>' +
    '<nav class="nav" aria-label="Pages">' + nav + '</nav><button class="bt-menu" type="button" aria-expanded="false" aria-controls="menu-mob">Menu</button></header>' +
    '<div class="menu-mob" id="menu-mob" hidden><nav aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p.id + '" data-p="' + p.id + '">' + e(p.menu) + '<span class="pt">.</span></a>'; }).join('') + '</nav>' +
    '<div class="mm-bas">' + (tel ? '<a class="bt plein" href="' + telLien + '">' + telTxt + '</a>' : '') + '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></div>';

  /* ---------------- accueil ---------------- */
  function heros() {
    var d = (H.className.match(/disp-([abc])/) || [0, 'a'])[1];
    var tx = '<p class="etiq h-met">' + e(ligneMetier) + '</p>' + titre(nom, 'h1', 'h-nom') +
      '<p class="h-acc" data-rev>' + e(accroche) + '</p>' + boutons();
    if (d === 'b') return '<section class="heros heros-b"><div class="hb-ph">' + photo('heros', { cls: 'h-ph', vite: true, sizes: '(max-width: 760px) 100vw, 50vw' }) + '</div><div class="hb-tx">' + tx + '</div></section>';
    if (d === 'c') return '<section class="heros heros-c"><div class="hc-haut"><p class="etiq h-met">' + e(ligneMetier) + '</p>' + titre(nom, 'h1', 'h-nom') + '</div>' +
      '<div class="hc-bas">' + photo('heros', { cls: 'h-ph hc-1', vite: true, sizes: '(max-width: 760px) 100vw, 34vw' }) + photo('h2', { cls: 'hc-2', sizes: '(max-width: 760px) 50vw, 20vw' }) +
      '<div class="hc-tx"><p class="h-acc" data-rev>' + e(accroche) + '</p>' + boutons() + '</div>' + photo('h3', { cls: 'hc-3', sizes: '(max-width: 760px) 50vw, 16vw' }) + '</div></section>';
    return '<section class="heros heros-a"><div class="ha-tx">' + tx + '</div>' + photo('heros', { cls: 'h-ph', vite: true, sizes: '(max-width: 760px) 100vw, 40vw' }) + '</section>';
  }
  function manifeste() {
    var grand = F.description ? '« ' + e(F.description) + ' »' : 'Des ongles nets, une couleur juste, <em class="it">posée avec précision</em>.';
    var signe = F.description ? (prenom ? e(prenom) + ', ' : '') + e(nom) : e(nom) + ', ' + e(lieuTxt);
    return '<section class="manif"><p class="etiq" data-rev>Le geste</p><p class="manif-t" data-rev>' + grand + '</p><p class="manif-s" data-rev>' + signe + '</p></section>';
  }
  function spread() {
    var p2 = domicile ? 'Je viens chez vous avec la lampe, des limes neuves et les teintes : il vous suffit d’une table et d’un peu de lumière.'
      : 'Au salon, tout est prêt quand vous arrivez : la table, la lampe, les teintes, et une heure rien que pour vous.';
    return '<section class="spread">' + photo('spread', { cls: 'sp-ph', sizes: '(max-width: 760px) 100vw, 46vw' }) +
      '<div class="sp-tx">' + etiq('Avant la couleur') + titre('Le soin d’abord', 'h2', 'grand') +
      '<p class="lettrine" data-rev>Une belle pose commence bien avant le vernis. On repousse les cuticules, on lime à la forme choisie, on prépare l’ongle pour que la couleur accroche. Puis viennent les couches fines, chacune passée sous la lampe, jusqu’au brillant final.</p>' +
      '<p data-rev>C’est ce geste, répété avec précision, qui garde un ongle net pendant des semaines. ' + p2 + '</p>' +
      photo('geste', { cls: 'sp-ph2', sizes: '(max-width: 760px) 60vw, 18vw' }) + '</div></section>';
  }
  function sommaire() {
    var l = [
      ['carte', listeFr(presta.map(function (k) { return PRESTA[k].n.toLowerCase(); })).replace(/^./, function (c) { return c.toUpperCase(); }), 'c1'],
      ['teintes', 'Quinze teintes, quatre finitions et six formes à essayer sur une main', 'teinte'],
      ['detail', nailart ? 'French, chrome, dessin fin : le détail en plus' : 'Des idées de couleurs et de formes pour votre prochaine pose', 'g1'],
      ['lieu', domicile ? 'Les communes, ce que j’apporte, l’hygiène' : 'L’adresse, les horaires, l’hygiène', 'lieu'],
      ['rdv', 'Composez votre demande, elle part de votre téléphone', 'h2']
    ];
    return '<section class="somm"><div class="somm-g">' + etiq('Dans ce site') + titre('Sommaire', 'h2', 'grand') + '</div><ul class="somm-l">' + l.map(function (r) {
      return '<li data-rev><a href="#' + r[0] + '"><span class="s-t">' + e(page(r[0]).menu) + '</span><span class="s-x">' + e(r[1]) + '</span><span class="s-f" aria-hidden="true">→</span></a></li>';
    }).join('') + '</ul></section>';
  }
  function lames(cls) {
    return '<div class="lames ' + (cls || '') + '" role="group" aria-label="Les teintes" data-rev>' + TEINTES.map(function (t) {
      return '<button type="button" class="lame' + (t.k === VERNIS ? ' on' : '') + '" data-t="' + t.k + '" style="--c:' + t.c + '" aria-label="' + e(t.n) + '" aria-pressed="' + (t.k === VERNIS) + '"><span>' + e(t.n) + '</span></button>';
    }).join('') + '</div>';
  }
  function teaser() {
    return '<section class="teaser"><div class="tz-tx">' + etiq('Le nuancier') + titre('Quinze teintes', 'h2', 'grand') +
      '<p data-rev>Touchez une teinte : elle se pose sur les ongles d’une vraie main, avec la finition de votre choix. Puis choisissez la forme.</p><a class="lien" href="#teintes" data-rev>Essayer les teintes →</a></div>' + lames('lames-tz') + '</section>';
  }

  /* ---------------- la carte ---------------- */
  function pageTete(id, intro, extra) {
    return '<header class="p-tete">' + etiq(id === 'rdv' ? e(nom) : e(ligneMetier)) + titre(page(id).titre, 'h1', 'p-titre') + '<p class="p-intro" data-rev>' + intro + '</p>' + (extra || '') + '</header>';
  }
  function carte() {
    var mains = presta.filter(function (k) { return !PRESTA[k].pieds; });
    var pieds = presta.filter(function (k) { return PRESTA[k].pieds; });
    var n = 0;
    function ligne(k) {
      var p = PRESTA[k]; n++;
      var slot = p.pieds ? 'pieds' : 'c' + (((n - 1) % 6) + 1);
      var prix = F.tarifs && F.tarifs[k] ? '<dd>' + e(F.tarifs[k]) + '</dd>' : '<dd class="vide">Ici, vos tarifs</dd>';
      return '<article class="pr" data-ph="' + slot + '" tabindex="0"><h3 class="pr-n">' + e(p.n) + '</h3><p class="pr-t">' + e(p.t) + '</p><dl class="pr-i">' +
        (p.tenue ? '<div><dt>Tenue</dt><dd>' + e(p.tenue) + ', en général</dd></div>' : '') + '<div><dt>Séance</dt><dd>' + e(p.seance) + '</dd></div><div><dt>Tarif</dt>' + prix + '</div></dl>' +
        photo(slot, { cls: 'pr-ph', sizes: '100vw' }) + '</article>';
    }
    var slots = []; for (var i = 1; i <= 6; i++) slots.push('c' + i); if (pieds.length) slots.push('pieds');
    return '<section class="pg" data-page="carte">' + pageTete('carte', 'Ce que je pose, ce que cela demande, combien de temps cela tient. Les durées sont celles du métier, à ajuster à vos ongles.') +
      '<div class="carte"><div class="carte-l"><p class="etiq cat">Les mains</p>' + mains.map(ligne).join('') + (pieds.length ? '<p class="etiq cat">Les pieds</p>' + pieds.map(ligne).join('') : '') +
      '<p class="carte-n" data-rev>Forfaits, cartes cadeaux, mains de mariée : tout ce que vous proposez peut s’ajouter à cette carte.</p></div>' +
      '<div class="carte-v" aria-hidden="true"><div class="cv-in">' + slots.map(function (s, j) { return photo(s, { cls: 'cv' + (j === 0 ? ' on' : ''), sizes: '36vw' }).replace('<figure ', '<figure data-s="' + s + '" '); }).join('') + '<p class="cv-l">Photo d’illustration</p></div></div></div>' +
      suite('carte') + '</section>';
  }

  /* ---------------- les teintes et les formes ---------------- */
  var FORMES = [
    { k: 'carre', n: 'Carré', t: 'Net et graphique. Le bord droit tient bien sur un ongle court.', taper: 1, tip: 10, ex: 7 },
    { k: 'squoval', n: 'Carré arrondi', t: 'Le carré aux coins adoucis : la forme qui va à presque toutes les mains.', taper: 0.98, tip: 22, ex: 3.2 },
    { k: 'ovale', n: 'Ovale', t: 'Douce et classique, elle allonge un peu les doigts.', taper: 0.96, tip: 40, ex: 2 },
    { k: 'amande', n: 'Amande', t: 'Fine vers la pointe, arrondie au bout : elle affine la main.', taper: 0.74, tip: 62, ex: 1.55 },
    { k: 'ballerine', n: 'Ballerine', t: 'Effilée puis coupée droite. Plutôt sur une longueur moyenne ou longue.', taper: 0.6, tip: 16, ex: 5 },
    { k: 'stiletto', n: 'Stiletto', t: 'En pointe, pour les poses longues et les envies affirmées.', taper: 0.5, tip: 96, ex: 1.12 }
  ];
  var LONGUEURS = [{ k: 'courte', n: 'Courte', l: 4 }, { k: 'moyenne', n: 'Moyenne', l: 30 }, { k: 'longue', n: 'Longue', l: 70 }];
  function forme(k) { for (var i = 0; i < FORMES.length; i++) if (FORMES[i].k === k) return FORMES[i]; return FORMES[3]; }
  function longueur(k) { for (var i = 0; i < LONGUEURS.length; i++) if (LONGUEURS[i].k === k) return LONGUEURS[i]; return LONGUEURS[1]; }
  /* Contour d'un ongle vu de dessus : même nombre de points pour toutes les formes (pour passer de l'une à l'autre). */
  var NP = 28;
  function contour(f, lg) {
    var hb = 50, ht = hb * f.taper, base = 100, ys = base + lg, pts = [], i, t;
    var tipH = f.tip * (0.5 + 0.5 * Math.min(1, (lg + 6) / 36)); /* une forme courte a une pointe moins haute */
    for (i = 0; i <= NP; i++) { t = i / NP; pts.push([hb + (ht - hb) * Math.pow(t, 2.4), -ys * t]); }  /* flanc droit, du bas vers le haut */
    for (i = 1; i <= NP; i++) {                                                          /* bout de l'ongle, superellipse */
      t = (i / NP) * Math.PI / 2;
      var c = Math.cos(t), s = Math.sin(t);
      pts.push([ht * Math.pow(c, 2 / f.ex), -ys - tipH * Math.pow(s, 2 / f.ex)]);
    }
    var g = pts.slice(0, -1).reverse().map(function (p) { return [-p[0], p[1]]; });  /* moitié gauche */
    var tout = pts.concat(g);
    for (i = 1; i < NP; i++) { t = i / NP; var x = -hb + 2 * hb * t; tout.push([x, 24 * Math.sqrt(Math.max(0, 1 - Math.pow(x / hb, 2)))]); } /* cuticule */
    return tout;
  }
  /* Le bout du doigt, dessiné comme une gravure d'éditorial : contour fin, hachures qui suivent la peau (ombre à droite),
     plis de la cuticule et des bords de l'ongle. Le bas du doigt se fond dans le fond (masque #d-fondu). */
  function doigtTrait(petit) {
    /* contour : un peu plus large à la pulpe qu'à la base, bout arrondi (demi-ellipse) */
    function cote(y, d) { return 74 - d - 5 * Math.pow(Math.max(0, (y + 30) / 162), 1.5); }
    function arc(t, d) { return [(74 - d) * Math.cos(t), -30 - (80 - d) * Math.sin(t)]; }
    function trace(d, yb, tf, sg) {                  /* un trait parallèle au contour, du bas (yb) jusqu'à l'angle tf du bout */
      var q = [], y, t;
      for (y = yb; y > -30; y -= 9) q.push([sg * cote(y, d), y]);
      for (t = 0; t <= tf + 1e-6; t += 0.08) { var a = arc(t, d); q.push([sg * a[0], a[1]]); }
      return 'M' + q.map(function (r) { return r[0].toFixed(1) + ' ' + r[1].toFixed(1); }).join('L');
    }
    var o = trace(0, 132, Math.PI / 2, 1) + 'L' + trace(0, 132, Math.PI / 2, -1).slice(1).split('L').reverse().join('L');
    var h = '', i, d, n = petit ? 4 : 10, pas = petit ? 6 : 2.8;
    for (i = 1; i <= n; i++) {                       /* côté ombré : traits de gravure qui suivent la peau, de plus en plus courts */
      d = i * pas;
      h += '<path class="d-h" style="opacity:' + (0.7 - i * (petit ? 0.12 : 0.055)).toFixed(2) + '" d="' + trace(d, 124 - d * (petit ? 5 : 3.6), Math.PI / 2 * (0.86 - d / 46), 1) + '"/>';
    }
    for (i = 1; i <= (petit ? 1 : 3); i++) {         /* côté éclairé : trois traits courts au milieu du doigt */
      d = i * (petit ? 6 : 3);
      h += '<path class="d-h" style="opacity:' + (0.42 - i * 0.1).toFixed(2) + '" d="' + trace(d, 96 - d * 5, 0, -1) + '"/>';
    }
    if (!petit) h += '<path class="d-h" style="opacity:.5" d="M-56 98 C-32 91 -6 93 14 99"/><path class="d-h" style="opacity:.4" d="M-40 109 C-18 103 8 104 34 111"/><path class="d-h" style="opacity:.3" d="M-18 119 C0 115 18 116 36 121"/>';
    return '<g class="d-doigt" mask="url(#d-fondu)"><path class="d-peau" d="' + o + 'Z"/>' + h + '<path class="d-trait" d="' + o + '"/>' +
      '</g>';
  }
  /* les replis de peau qui recouvrent un peu les bords de l'ongle (dessinés par-dessus l'ongle) */
  /* le repli de peau autour de l'ongle (cuticule et bords) : il suit le contour de la forme choisie, à quelques unités */
  function plis(p) {
    var droite = [], gauche = [], cut = [], i;
    for (i = 0; i <= NP; i++) if (p[i][1] >= -92) droite.push([p[i][0] + 5, p[i][1]]);
    for (i = p.length - NP + 1; i < p.length; i++) cut.push([p[i][0] * 1.07, p[i][1] + 6]);
    droite.reverse();
    gauche = droite.map(function (q) { return [-q[0], q[1]]; }).reverse();
    var tout = droite.concat([[p[0][0] + 5, 4]], cut.reverse(), [[-p[0][0] - 5, 4]], gauche);
    return 'M' + tout.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L');
  }
  function plisSVG(p) { return '<path class="d-pli" d="' + (p ? plis(p) : '') + '"/>'; }

  var DOIGT_DEFS = '<defs><linearGradient id="d-ng" x1="0" x2="1" y1="0" y2="0"></linearGradient>' +
    '<linearGradient id="d-nv" x1="0" x2="0" y1="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".26"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".86" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".16"/></linearGradient>' +
    '<linearGradient id="d-fg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>' +
    '<mask id="d-fondu" maskUnits="userSpaceOnUse" x="-130" y="-320" width="260" height="460"><rect x="-130" y="-120" width="260" height="256" fill="url(#d-fg)"/></mask>' +
    '<filter id="d-flou" x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation="1.6"/></filter></defs>';
  function ongleSVG(dv) {
    return '<g class="d-ongle"><path class="d-v" d="' + dv + '"/><path class="d-o" d="' + dv + '"/><path class="d-r" d=""/><ellipse class="d-s" cx="-20" cy="-90" rx="2.6" ry="10" transform="rotate(-8 -20 -90)"/><path class="d-l" d="' + dv + '"/></g>';
  }
  /* les couleurs du vernis sur le dessin : dégradé de gauche à droite selon la finition */
  function vernisDessin(c, fin) {
    var v = hex(c), W = BLANC, st;
    if (fin === 'mat') st = [[0, fois(v, 0.7)], [0.2, fois(v, 0.92)], [0.5, v], [0.8, fois(v, 0.9)], [1, fois(v, 0.72)]];
    else if (fin === 'nacre') st = [[0, fois(v, 0.62)], [0.2, mix(v, NACRE, 0.22)], [0.44, mix(v, NACRE, 0.55)], [0.6, mix(v, NACRE, 0.24)], [0.85, fois(v, 0.86)], [1, fois(v, 0.6)]];
    else if (fin === 'chrome') st = [[0, fois(v, 0.25)], [0.16, mix(v, W, 0.7)], [0.3, fois(v, 0.5)], [0.5, mix(v, W, 0.35)], [0.68, fois(v, 0.35)], [0.86, mix(v, W, 0.8)], [1, fois(v, 0.4)]];
    else st = [[0, fois(v, 0.55)], [0.14, fois(v, 0.86)], [0.42, v], [0.62, mix(v, W, 0.1)], [0.86, fois(v, 0.8)], [1, fois(v, 0.5)]];
    var g = document.getElementById('d-ng'); if (!g) return;
    g.innerHTML = st.map(function (x) { return '<stop offset="' + x[0] + '" stop-color="rgb(' + x[1].map(function (y) { return Math.round(Math.max(0, Math.min(1, y)) * 255); }).join(',') + ')"/>'; }).join('');
  }
  function chemin(p) { return 'M' + p.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z'; }
  function teintes() {
    return '<section class="pg" data-page="teintes">' + pageTete('teintes', 'Une vraie main, en noir et blanc : seule la couleur des ongles change. Choisissez la teinte et la finition, puis la forme et la longueur. Votre choix part avec votre demande.') +
      '<div class="nuancier"><div class="nu-ph">' + photo('macro', { cls: 'macro', filtre: 'vx-choix', sizes: '(max-width: 760px) 100vw, 52vw' }) + '<p class="cv-l">Photo d’illustration, recolorée en direct</p></div>' +
      '<div class="nu-d">' + etiq('La teinte') + '<p class="nu-nom" aria-live="polite"><span class="nu-n">' + e(ACCENT.n) + '</span></p>' + lames('lames-nu') +
      '<p class="etiq nu-fe">La finition</p><div class="choix-l fins" role="group" aria-label="Finition">' + FINITIONS.map(function (f, i) { return '<button type="button" class="ch' + (i === 0 ? ' on' : '') + '" data-f="' + f.k + '" aria-pressed="' + (i === 0) + '">' + f.n + '</button>'; }).join('') + '</div></div></div>' +
      '<div class="formes"><div class="fo-g">' + etiq('La forme') + '<p class="fo-nom" aria-live="polite">Amande</p><p class="fo-t">' + e(forme('amande').t) + '</p>' +
      '<div class="choix-l fo-l" role="group" aria-label="Forme">' + FORMES.map(function (f) {
        return '<button type="button" class="fo-b' + (f.k === 'amande' ? ' on' : '') + '" data-forme="' + f.k + '" aria-pressed="' + (f.k === 'amande') + '"><svg viewBox="-90 -232 180 300" aria-hidden="true">' + doigtTrait(true) + ongleSVG(chemin(contour(f, 30))) + plisSVG(contour(f, 30)) + '</svg><span>' + f.n + '</span></button>';
      }).join('') + '</div><p class="etiq">La longueur</p><div class="choix-l lg-l" role="group" aria-label="Longueur">' + LONGUEURS.map(function (l) {
        return '<button type="button" class="ch' + (l.k === 'moyenne' ? ' on' : '') + '" data-lg="' + l.k + '" aria-pressed="' + (l.k === 'moyenne') + '">' + l.n + '</button>';
      }).join('') + '</div></div>' +
      '<div class="fo-v" aria-hidden="true"><svg class="doigt" viewBox="-125 -300 250 430">' + DOIGT_DEFS + doigtTrait(false) + ongleSVG('') + plisSVG(null) + '</svg></div></div>' +
      '<div class="recap"><p class="recap-t" aria-live="polite"></p><a class="bt plein" href="#rdv">Demander ce rendez-vous</a></div>' +
      suite('teintes') + '</section>';
  }

  /* ---------------- le détail ---------------- */
  function detail() {
    var n = aDesVos ? Math.max(8, Math.min(10, VOS.length + 5)) : 8;
    var fig = []; for (var i = 1; i <= n; i++) fig.push(photo('g' + i, { cls: 'gal g' + i, sizes: '(max-width: 760px) 50vw, 30vw' }));
    var LEX = [['French', 'Le bout de l’ongle en blanc, le reste nude. Fine ou plus marquée.'], ['Baby boomer', 'Un fondu du blanc vers le rose, sans ligne nette.'],
      ['Chrome', 'Une poudre polie sur la couleur : un reflet de miroir.'], ['Mat', 'Une finition sans brillance, douce au regard et au toucher.'],
      ['Nacré', 'Un reflet de perle, très léger, qui bouge avec la lumière.'], ['Aura', 'Une tache de couleur floue au centre de l’ongle.'],
      ['Dessin fin', 'Une ligne, un point, une petite fleur : au pinceau, ongle par ongle.']];
    return '<section class="pg" data-page="detail">' + pageTete('detail', nailart ? 'Le nail art, c’est la précision au pinceau : une ligne, un fondu, un reflet. Les photos arrivent en noir et blanc et prennent leur couleur sous vos yeux.' : 'Des idées pour votre prochaine pose. Les photos arrivent en noir et blanc et prennent leur couleur sous vos yeux.') +
      '<div class="galerie' + (aDesVos ? ' a-vos' : '') + '">' + fig.join('') + '</div>' + (aDesVos ? '' : '<p class="cv-l gal-l">Photos d’illustration, à remplacer par vos réalisations</p>') +
      '<section class="lexique"><div class="lx-g">' + etiq('Les mots') + titre('Petit lexique', 'h2', 'grand') + '</div><dl class="lx-l">' + LEX.map(function (l) { return '<div data-rev><dt>' + l[0] + '</dt><dd>' + l[1] + '</dd></div>'; }).join('') + '</dl></section>' +
      '<section class="insta"><p class="insta-t" data-rev>Une idée vue sur Instagram&nbsp;? <em class="it nobr">Montrez-la-moi.</em></p><p data-rev>Une photo de la forme, de la couleur ou du dessin qui vous plaît : on regarde ensemble ce qui ira à vos mains.</p>' +
      (insta ? '<a class="lien" href="https://www.instagram.com/' + e(insta) + '/" target="_blank" rel="noopener" data-rev>@' + e(insta) + ' sur Instagram →</a>' : '<a class="lien" href="#rdv" data-rev>Joindre l’idée à ma demande →</a>') + '</section>' +
      suite('detail') + '</section>';
  }

  /* ---------------- le salon ou le domicile ---------------- */
  function lieu() {
    var h;
    if (domicile) {
      var com = (F.communes && F.communes.length) ? F.communes : null;
      h = '<div class="lieu"><div class="li-g">' + etiq('Où je me déplace') + '<ul class="communes">' + (com ? [ville].concat(com).map(function (c) { return '<li data-rev>' + e(c) + '</li>'; }).join('') : '<li data-rev>' + e(ville) + '</li><li class="vide" data-rev>Ici, les communes où je me déplace</li>') + '</ul>' +
        '<p class="li-x" data-rev>Jours et horaires de passage : <span class="vide">ici, vos disponibilités</span>.</p></div>' + photo('lieu', { cls: 'li-ph', sizes: '(max-width: 760px) 100vw, 44vw' }) + '</div>' +
        '<div class="valise"><div>' + etiq('Dans ma valise') + '<ul class="liste">' + ['La lampe UV et LED', 'Des limes et des bâtonnets neufs', 'Les instruments stérilisés, sous sachet', 'Les teintes du nuancier', 'Une serviette propre et un coussin de pose'].map(function (x) { return '<li data-rev>' + x + '</li>'; }).join('') + '</ul></div>' +
        '<div>' + etiq('Chez vous, il suffit de') + '<ul class="liste">' + ['Une table et deux chaises', 'Une prise électrique tout près', 'Un peu de lumière, de jour si possible', 'Des mains propres, sans crème'].map(function (x) { return '<li data-rev>' + x + '</li>'; }).join('') + '</ul></div>' + photo('lieu2', { cls: 'li-ph2', sizes: '(max-width: 760px) 100vw, 30vw' }) + '</div>';
    } else {
      var adr = F.adresse ? e(F.adresse) + '<br>' + e((F.cp ? F.cp + ' ' : '') + ville) : '<span class="vide">Ici, votre adresse</span><br>' + e(ville);
      var hor = (F.horaires && F.horaires.length) ? F.horaires.map(function (x) { var p = x.split(' : '); return '<div><dt>' + e(p[0]) + '</dt><dd>' + e(p.slice(1).join(' : ')) + '</dd></div>'; }).join('') : '<div><dt>Ici, vos jours</dt><dd class="vide">et vos horaires</dd></div>';
      h = '<div class="lieu">' + photo('lieu', { cls: 'li-ph', sizes: '(max-width: 760px) 100vw, 56vw' }) + '<div class="li-g">' + etiq('L’adresse') + '<p class="adr" data-rev>' + adr + '</p>' +
        etiq('Les horaires') + '<dl class="hor" data-rev>' + hor + '</dl>' + etiq('Accès') + '<p data-rev class="vide-l">Stationnement, étage, transports : <span class="vide">ici, vos indications</span>.</p></div></div>' +
        '<div class="plan"><div class="plan-c" data-rev><span class="plan-pt" aria-hidden="true"></span><p>Le plan s’affichera ici</p></div>' + photo('lieu2', { cls: 'li-ph2', sizes: '(max-width: 760px) 100vw, 30vw' }) + '</div>';
    }
    var REGLES = ['Limes et bâtonnets neufs, pour chaque cliente.', 'Pinces et repousse-cuticules nettoyés, puis stérilisés.', 'Mains désinfectées avant la pose, les vôtres et les miennes.', 'Table, lampe et coussin nettoyés entre deux rendez-vous.'];
    return '<section class="pg" data-page="lieu">' + pageTete('lieu', domicile ? 'Je viens chez vous, ' + e(lieuTxt) + ', avec tout le matériel. Vous restez dans votre fauteuil, je m’occupe du reste.' : 'Un salon calme et lumineux, ' + e(lieuTxt) + '. Vous vous asseyez, je m’occupe du reste.') + h +
      '<section class="hyg"><div class="hy-g">' + etiq('L’hygiène') + titre('Propre et précis', 'h2', 'grand') + '<p data-rev>Les règles d’hygiène du métier, à chaque rendez-vous.</p></div><ul class="hy-l">' + REGLES.map(function (r) { return '<li data-rev>' + r + '</li>'; }).join('') + '</ul></section>' +
      suite('lieu') + '</section>';
  }

  /* ---------------- rendez-vous : la phrase à trous ---------------- */
  var JOURS = (function () {
    var l = [], d = new Date(), J = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], M = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    while (l.length < 12) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) l.push(J[d.getDay()] + ' ' + d.getDate() + (d.getDate() === 1 ? 'er' : '') + ' ' + M[d.getMonth()]); }
    return l;
  })();
  var etat = { presta: presta[0], teinte: VERNIS, fin: 'brillant', forme: 'amande', lg: 'moyenne', jour: JOURS[0], moment: 'en fin de journée', prenom: '', mot: '' };
  var TROUS = {
    presta: function () { return presta.map(function (k) { return [k, PRESTA[k].a]; }); },
    teinte: function () { return TEINTES.map(function (t) { return [t.k, t.n.toLowerCase()]; }).concat([['libre', 'à choisir ensemble']]); },
    fin: function () { return FINITIONS.map(function (f) { return [f.k, f.n.toLowerCase()]; }); },
    forme: function () { return FORMES.map(function (f) { return [f.k, f.n.toLowerCase()]; }).concat([['libre', 'à voir ensemble']]); },
    lg: function () { return LONGUEURS.map(function (l) { return [l.k, l.n.toLowerCase()]; }); },
    jour: function () { return JOURS.map(function (j) { return [j, 'le ' + j]; }).concat([['autre', 'un autre jour']]); },
    moment: function () { return [['le matin', 'le matin'], ['en début d’après-midi', 'en début d’après-midi'], ['en fin de journée', 'en fin de journée'], ['à l’heure du déjeuner', 'à l’heure du déjeuner']]; }
  };
  function lib(cle) { var l = TROUS[cle](); for (var i = 0; i < l.length; i++) if (l[i][0] === etat[cle]) return l[i][1]; return l[0][1]; }
  function trou(cle) { return '<button type="button" class="trou" data-trou="' + cle + '" aria-haspopup="true" aria-expanded="false">' + e(lib(cle)) + '</button>'; }
  function couleurUtile() { return !PRESTA[etat.presta].sans && etat.presta !== 'manucure'; }
  function phraseHTML() {
    var c = couleurUtile();
    return '<span class="ph-l">Bonjour' + (prenom ? ' ' + e(prenom) : '') + ',</span> je voudrais ' + trou('presta') +
      (c ? ', teinte ' + trou('teinte') + (etat.teinte !== 'libre' ? ' ' + trou('fin') : '') + ', forme ' + trou('forme') + (etat.forme !== 'libre' ? ' ' + trou('lg') : '') : '') +
      '. Je suis disponible ' + trou('jour') + ', ' + trou('moment') + '. Je m’appelle <span class="ph-fin"><label class="ph-in"><span class="sr">Votre prénom</span><input type="text" class="in-prenom" placeholder="votre prénom" autocomplete="given-name" value="' + e(etat.prenom) + '"></label>.</span>';
  }
  function phraseTexte() {
    var c = couleurUtile();
    var t = 'Bonjour' + (prenom ? ' ' + prenom : '') + ', je voudrais ' + lib('presta') +
      (c ? ', teinte ' + lib('teinte') + (etat.teinte !== 'libre' ? ' ' + lib('fin') : '') + ', forme ' + lib('forme') + (etat.forme !== 'libre' ? ' ' + lib('lg') : '') : '') +
      '. Je suis disponible ' + lib('jour') + ', ' + lib('moment') + '.';
    if (etat.mot) t += ' ' + etat.mot;
    t += etat.prenom ? ' ' + etat.prenom : '';
    return t;
  }
  function rdv() {
    var faq = [
      ['Combien de temps tient une pose ?', 'Un semi-permanent tient en général deux à trois semaines, une pose gel trois à quatre semaines avant le remplissage. Cela dépend aussi de vos ongles et de ce que vous faites de vos mains.'],
      ['Faut-il venir sans vernis ?', 'Si vous avez déjà une pose, dites-le dans votre message : on prévoit la dépose dans le même rendez-vous.'],
      ['Le gel abîme-t-il les ongles ?', 'Ce qui les abîme, c’est surtout une dépose arrachée. Un ongle bien préparé et une dépose faite avec soin le laissent en bon état.'],
      ['Puis-je apporter une photo ?', 'Oui, c’est même le plus simple : montrez la forme, la couleur ou le dessin qui vous plaît, on voit ensemble ce qui ira à vos mains.'],
      ['Et si un ongle casse ?', 'Prévenez-moi vite : on regarde ensemble comment le reprendre.'],
      ['Combien de temps à l’avance ?', 'Écrivez dès que vous connaissez vos disponibilités. Pour un mariage ou une fête, mieux vaut s’y prendre tôt.']
    ];
    var envoi = (tel && /^0[67]/.test(tel) ? '<a class="bt plein env-sms" href="#">Envoyer par SMS</a>' : '') + (F.mail ? '<a class="bt env-mail" href="#">Envoyer par e-mail</a>' : '') + (tel && !/^0[67]/.test(tel) ? '<a class="bt plein" href="' + telLien + '">Appeler le ' + telTxt + '</a>' : '') +
      (!tel && !F.mail ? '<p class="vide">Ici, votre numéro de portable</p>' : '');
    var prat = (tel ? '<div><dt>Téléphone</dt><dd><a href="' + telLien + '">' + telTxt + '</a></dd></div>' : '') + (F.mail ? '<div><dt>E-mail</dt><dd><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></dd></div>' : '') +
      (insta ? '<div><dt>Instagram</dt><dd><a href="https://www.instagram.com/' + e(insta) + '/" target="_blank" rel="noopener">@' + e(insta) + '</a></dd></div>' : '') +
      '<div><dt>' + (domicile ? 'Secteur' : 'Adresse') + '</dt><dd>' + (domicile ? e(lieuTxt.replace(/^./, function (c) { return c.toUpperCase(); })) : (F.adresse ? e(F.adresse) + ', ' : '') + e(ville)) + '</dd></div>';
    return '<section class="pg" data-page="rdv">' + pageTete('rdv', 'Touchez les mots soulignés pour composer votre demande. Elle s’ouvre ensuite dans les messages de votre téléphone : rien ne part tout seul.') +
      '<div class="phrase-z"><p class="phrase">' + phraseHTML() + '</p><div class="panneau" hidden><p class="etiq pa-t"></p><div class="pa-l"></div></div>' +
      '<label class="mot-l"><span class="etiq">Un mot, si vous voulez</span><textarea class="in-mot" rows="2" placeholder="Une photo d’inspiration à vous montrer, une dépose à prévoir…"></textarea></label>' +
      '<div class="envoi">' + envoi + '</div><p class="env-n">Le message s’ouvre sur votre téléphone, prêt à partir : vous le relisez et vous l’envoyez vous-même.</p></div>' +
      '<div class="prat"><div>' + etiq('Pratique') + '<dl class="prat-l">' + prat + '</dl></div>' +
      '<div class="faq">' + etiq('Les questions') + faq.map(function (q) { return '<div class="q" data-rev><h3>' + q[0] + '</h3><p>' + q[1] + '</p></div>'; }).join('') + '</div></div>' +
      '</section>';
  }

  /* ---------------- pied de page ---------------- */
  function pied() {
    var idees = ['Cartes cadeaux', 'Mains de mariée', 'Les avis', 'Formations', 'Les pieds en été'];
    return '<footer class="pied"><div class="pi-h"><p class="pi-nom">' + colle(mots(e(nom)), '<span class="pt">.</span>') + '</p><p class="pi-met">' + e(ligneMetier) + '</p></div>' +
      '<div class="pi-c"><div>' + etiq('Contact') + (tel ? '<p><a href="' + telLien + '">' + telTxt + '</a></p>' : '<p class="vide">Ici, votre numéro</p>') + (F.mail ? '<p><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></p>' : '') + (insta ? '<p><a href="https://www.instagram.com/' + e(insta) + '/" target="_blank" rel="noopener">@' + e(insta) + '</a></p>' : '') + '</div>' +
      '<div>' + etiq('Les pages') + '<p class="pi-pages">' + PAGES.map(function (p) { return '<a href="#' + p.id + '">' + e(p.menu) + '</a>'; }).join('') + '</p></div>' +
      '<div>' + etiq('Et bien d’autres') + '<p>Ce site peut avoir autant de pages que vous voulez : ' + idees.join(', ').toLowerCase() + '…</p></div>' +
      '<div>' + etiq('Photos') + '<p class="pi-cr">' + (aDesVos ? 'Les réalisations sont celles de ' + e(nom) + '. ' : '') + 'Photos d’illustration à remplacer par les vôtres : ' + e((F.credits || []).join(', ')) + ' (Pexels).</p></div></div>' +
      '<div class="pi-b"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a><p>Aperçu préparé pour ' + e(nom) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p><p class="pi-q">Cette maquette vous plaît ? Répondez simplement au message.</p></div></footer>';
  }

  /* ---------------- ouverture et feuille ---------------- */
  /* le chargement : une goutte de vernis qui se remplit dans un cercle fin (07/12) */
  var ouvHtml = '<div class="ouv" aria-hidden="true"><div class="ouv-f"><div class="ouv-n"><p class="ouv-met">' + e(ligneMetier) + '</p>' +
    '<p class="ouv-nm"><span class="ouv-g">' + e(nom) + '</span><span class="ouv-e">' + e(nom) + '</span><i class="ouv-mk"></i></p></div></div>' +
    '<div class="ouv-pt"><i class="ouv-v"></i></div></div>';
  var feuille = '<div class="feuille" aria-hidden="true"><p class="fe-t"></p></div>';

  /* ---------------- montage ---------------- */
  var accueil = '<section class="pg" data-page="accueil">' + heros() + manifeste() + spread() + teaser() + sommaire() + suite('accueil') + '</section>';
  document.body.insertAdjacentHTML('afterbegin', DEFS + (OUV ? ouvHtml : '') + tete + '<main id="pages">' + accueil + carte() + teintes() + detail() + lieu() + rdv() + '</main>' + pied() + feuille);
  /* typographie française : espace insécable avant ? ! : ; et à l'intérieur des guillemets */
  (function () {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      if (/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) continue;
      var v = n.nodeValue.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ').replace(/(\d) (h|min|semaines?)(?![\wà-ÿ])/g, '$1 $2').replace(/(\d h) (\d)/g, '$1 $2');
      if (v !== n.nodeValue) n.nodeValue = v;
    }
  })();
  filtre('vx-site', ACCENT.c, 'brillant');
  filtre('vx-choix', ACCENT.c, 'brillant');
  document.title = document.title || nom;

  /* ---------------- défilement doux ---------------- */
  var lenis = null;
  if (!CALME && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.11, smoothWheel: true, wheelMultiplier: 1 });
    (function boucle(t) { lenis.raf(t); requestAnimationFrame(boucle); })(0);
  }
  var teteEl = $('.tete'), haut = false;
  function surDefil(y) { var b = y > 8; if (b !== haut) { haut = b; teteEl.classList.toggle('defile', b); } }
  if (lenis) lenis.on('scroll', function (l) { surDefil(l.scroll); }); else window.addEventListener('scroll', function () { surDefil(window.scrollY); }, { passive: true });
  function enHaut() { if (lenis) { lenis.scrollTo(0, { immediate: true, force: true }); lenis.resize(); } window.scrollTo(0, 0); }

  /* ---------------- apparitions, vernis qui se pose, galerie qui se colore ---------------- */
  var io = new IntersectionObserver(function (l) {
    l.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  var ioV = new IntersectionObserver(function (l) {
    l.forEach(function (x) { if (x.isIntersecting) { var f = x.target; setTimeout(function () { f.classList.add('peint'); }, 250); ioV.unobserve(f); } });
  }, { threshold: 0.45 });
  var ioC = new IntersectionObserver(function (l) {
    l.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('couleur'); ioC.unobserve(x.target); } });
  }, { rootMargin: '-30% 0px -30% 0px', threshold: 0 });
  function observer(racine) {
    $$('[data-rev], .ph', racine).forEach(function (el) { if (!el.classList.contains('vu')) io.observe(el); });
    $$('.vx:not(.h-ph)', racine).forEach(function (el) { if (!el.classList.contains('peint')) ioV.observe(el); });
    $$('.gal.nb', racine).forEach(function (el) { if (!el.classList.contains('couleur')) ioC.observe(el); });
  }
  observer($('.pied'));

  /* ---------------- pages ---------------- */
  var courante = null, enCours = false;
  function montrer(id) {
    $$('.pg').forEach(function (p) { p.hidden = p.getAttribute('data-page') !== id; });
    $$('[data-p]').forEach(function (a) { var on = a.getAttribute('data-p') === id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    courante = id; H.setAttribute('data-courante', id);
    enHaut();
    observer($('.pg[data-page="' + id + '"]'));
    if (id === 'teintes') majForme(true);
    if (id === 'rdv') majPhrase();
    if (id === 'accueil') setTimeout(peindreHeros, CALME ? 0 : 450);
  }
  function aller(id, direct) {
    if (!$('.pg[data-page="' + id + '"]')) id = 'accueil';
    fermerMenu();
    if (id === courante || enCours) return;
    if (direct || CALME || courante === null) { montrer(id); return; }
    enCours = true;
    var fe = $('.feuille'), p = page(id);
    $('.fe-t', fe).innerHTML = colle(mots(e(id === 'accueil' ? nom : p.titre)), '<span class="pt">.</span>');
    fe.classList.remove('sort'); fe.classList.add('entre');
    setTimeout(function () {
      montrer(id);
      setTimeout(function () { fe.classList.add('sort'); fe.classList.remove('entre'); setTimeout(function () { fe.classList.remove('sort'); enCours = false; }, 720); }, 380);
    }, 620);
  }
  function hashPage() { return (location.hash || '#accueil').slice(1).split('/')[0]; }
  window.addEventListener('hashchange', function () { aller(hashPage()); });
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (!id || !$('.pg[data-page="' + id + '"]')) return;
    ev.preventDefault();
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    aller(id);
  });

  /* menu du téléphone */
  var mm = $('.menu-mob'), bm = $('.bt-menu');
  function fermerMenu() { if (!mm.hidden) { mm.hidden = true; bm.setAttribute('aria-expanded', 'false'); bm.textContent = 'Menu'; H.classList.remove('menu-ouvert'); if (lenis) lenis.start(); } }
  bm.addEventListener('click', function () {
    if (mm.hidden) { mm.hidden = false; bm.setAttribute('aria-expanded', 'true'); bm.textContent = 'Fermer'; H.classList.add('menu-ouvert'); if (lenis) lenis.stop(); }
    else fermerMenu();
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { fermerMenu(); fermerPanneau(); } });

  /* ---------------- la carte : la photo suit la prestation survolée ---------------- */
  $$('.pr').forEach(function (r) {
    function voir() {
      var s = r.getAttribute('data-ph');
      $$('.carte-v .ph').forEach(function (f) { f.classList.toggle('on', f.getAttribute('data-s') === s); });
      $$('.pr').forEach(function (x) { x.classList.toggle('actif', x === r); });
    }
    r.addEventListener('mouseenter', voir); r.addEventListener('focus', voir);
  });

  /* ---------------- le nuancier ---------------- */
  function choisirTeinte(k, depuis) {
    etat.teinte = k;
    var t = teinte(k);
    $$('.lame').forEach(function (b) { var on = b.getAttribute('data-t') === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    var n = $('.nu-n'); if (n) { n.textContent = t.n; n.parentNode.classList.remove('pop'); void n.offsetWidth; n.parentNode.classList.add('pop'); }
    filtre('vx-choix', t.c, etat.fin);
    majForme(); majRecap();
    if (depuis === 'teaser') { history.pushState(null, '', '#teintes'); aller('teintes'); }
  }
  $$('.lame').forEach(function (b) { b.addEventListener('click', function () { choisirTeinte(b.getAttribute('data-t'), b.closest('.lames-tz') ? 'teaser' : ''); }); });
  $$('.fins .ch').forEach(function (b) {
    b.addEventListener('click', function () {
      etat.fin = b.getAttribute('data-f');
      $$('.fins .ch').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      filtre('vx-choix', teinte(etat.teinte === 'libre' ? VERNIS : etat.teinte).c, etat.fin); majForme(); majRecap();
    });
  });

  /* la forme : la silhouette passe d'une forme à l'autre */
  var formeCourante = null, anim = 0;
  function majForme(direct) {
    var v = $('.fo-v .d-v'), r = $('.fo-v .d-r'); if (!v) return;
    var f = forme(etat.forme === 'libre' ? 'amande' : etat.forme), l = longueur(etat.lg);
    var cible = contour(f, l.l);
    var t = teinte(etat.teinte === 'libre' ? VERNIS : etat.teinte);
    $$('.d-ongle').forEach(function (g) { g.style.setProperty('--c', t.c); g.setAttribute('data-fin', etat.fin); });
    vernisDessin(t.c, etat.fin);
    var depart = formeCourante || cible;
    cancelAnimationFrame(anim);
    var t0 = performance.now(), D = (direct || CALME) ? 0 : 520;
    (function pas(now) {
      var k = D ? Math.min(1, (now - t0) / D) : 1; k = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      var p = cible.map(function (q, i) { return [depart[i][0] + (q[0] - depart[i][0]) * k, depart[i][1] + (q[1] - depart[i][1]) * k]; });
      var dp = chemin(p); v.setAttribute('d', dp); $('.fo-v .d-o').setAttribute('d', dp); $('.fo-v .d-l').setAttribute('d', dp); $('.fo-v .d-pli').setAttribute('d', plis(p));
      /* le reflet : une bande étroite le long du flanc gauche */
      var top = Math.min.apply(null, p.map(function (q) { return q[1]; }));
      r.setAttribute('d', 'M-30 -6 C-36 ' + (top * 0.35).toFixed(1) + ' -30 ' + (top * 0.72).toFixed(1) + ' -16 ' + (top * 0.9).toFixed(1) + ' C-24 ' + (top * 0.7).toFixed(1) + ' -26 ' + (top * 0.35).toFixed(1) + ' -22 -8 Z');
      var sp = $('.fo-v .d-s'); if (sp) { var cy = (top * 0.62).toFixed(1); sp.setAttribute('cy', cy); sp.setAttribute('transform', 'rotate(-8 -20 ' + cy + ')'); }
      formeCourante = p;
      if (k < 1) anim = requestAnimationFrame(pas);
    })(t0);
    var fn = $('.fo-nom'); if (fn) fn.textContent = f.n;
    var ft = $('.fo-t'); if (ft) ft.textContent = f.t;
  }
  $$('.fo-b').forEach(function (b) {
    b.addEventListener('click', function () {
      etat.forme = b.getAttribute('data-forme');
      $$('.fo-b').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      majForme(); majRecap();
    });
  });
  $$('.lg-l .ch').forEach(function (b) {
    b.addEventListener('click', function () {
      etat.lg = b.getAttribute('data-lg');
      $$('.lg-l .ch').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      majForme(); majRecap();
    });
  });
  function majRecap() {
    var r = $('.recap-t'); if (!r) return;
    var t = teinte(etat.teinte === 'libre' ? VERNIS : etat.teinte);
    r.innerHTML = 'Votre choix : <b style="--c:' + t.c + '"><i class="pastille"></i>' + e(t.n.toLowerCase()) + '</b>, ' + e(lib('fin')) + ', forme ' + e(lib('forme')) + ', ' + e(lib('lg')) + '.';
  }

  /* ---------------- la phrase à trous ---------------- */
  var trouOuvert = null;
  function fermerPanneau() { var p = $('.panneau'); if (p && !p.hidden) { p.hidden = true; if (trouOuvert) { trouOuvert.setAttribute('aria-expanded', 'false'); trouOuvert.classList.remove('ouvert'); trouOuvert.focus(); } trouOuvert = null; } }
  function majPhrase() {
    var ph = $('.phrase'); if (!ph) return;
    ph.innerHTML = phraseHTML();
    var inp = $('.in-prenom', ph);
    /* le champ prend la largeur de son texte (ou de « votre prénom ») : le point final reste collé */
    function largeur() {
      var m = document.createElement('span'), cs = getComputedStyle(inp);
      m.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font:' + cs.font + ';letter-spacing:' + cs.letterSpacing;
      m.textContent = inp.value || inp.placeholder; document.body.appendChild(m);
      inp.style.width = Math.ceil(m.getBoundingClientRect().width + 6) + 'px'; m.remove();
    }
    largeur(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(largeur);
    inp.addEventListener('input', function () { etat.prenom = inp.value.trim(); largeur(); majLiens(); });
    $$('.trou', ph).forEach(function (b) { b.addEventListener('click', function () { ouvrir(b); }); });
    majLiens();
  }
  function ouvrir(b) {
    var p = $('.panneau'), cle = b.getAttribute('data-trou');
    if (trouOuvert === b) { fermerPanneau(); return; }
    if (trouOuvert) { trouOuvert.classList.remove('ouvert'); trouOuvert.setAttribute('aria-expanded', 'false'); }
    trouOuvert = b; b.classList.add('ouvert'); b.setAttribute('aria-expanded', 'true');
    var T = { presta: 'La prestation', teinte: 'La teinte', fin: 'La finition', forme: 'La forme', lg: 'La longueur', jour: 'Le jour', moment: 'Le moment' };
    $('.pa-t', p).textContent = T[cle];
    $('.pa-l', p).innerHTML = TROUS[cle]().map(function (o) {
      var sw = cle === 'teinte' && o[0] !== 'libre' ? '<i class="pastille" style="--c:' + teinte(o[0]).c + '"></i>' : '';
      return '<button type="button" class="ch' + (o[0] === etat[cle] ? ' on' : '') + '" data-v="' + e(o[0]) + '">' + sw + e(o[1]) + '</button>';
    }).join('');
    p.hidden = false;
    $$('.pa-l .ch', p).forEach(function (o) {
      o.addEventListener('click', function () {
        etat[cle] = o.getAttribute('data-v');
        if (cle === 'teinte' && etat.teinte !== 'libre') choisirTeinte(etat.teinte);
        if (cle === 'forme' && etat.forme !== 'libre') $$('.fo-b').forEach(function (x) { var on = x.getAttribute('data-forme') === etat.forme; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
        if (cle === 'lg') $$('.lg-l .ch').forEach(function (x) { var on = x.getAttribute('data-lg') === etat.lg; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
        if (cle === 'fin') $$('.fins .ch').forEach(function (x) { var on = x.getAttribute('data-f') === etat.fin; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
        trouOuvert = null; p.hidden = true;
        majPhrase();
        var nb = $('.phrase .trou[data-trou="' + cle + '"]'); if (nb) { nb.classList.add('change'); nb.focus(); }
      });
    });
    var premier = $('.pa-l .ch.on', p) || $('.pa-l .ch', p); if (premier) premier.focus({ preventScroll: true });
  }
  var mot = $('.in-mot'); if (mot) mot.addEventListener('input', function () { etat.mot = mot.value.trim(); majLiens(); });
  function majLiens() {
    var t = phraseTexte();
    var s = $('.env-sms'); if (s) s.setAttribute('href', 'sms:+33' + tel.slice(1) + '?&body=' + encodeURIComponent(t));
    var m = $('.env-mail'); if (m) m.setAttribute('href', 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Demande de rendez-vous') + '&body=' + encodeURIComponent(t));
  }

  /* ---------------- le héros : les ongles se vernissent ---------------- */
  var herosPeint = false;
  function peindreHeros() { if (herosPeint) return; herosPeint = true; $$('.h-ph.vx').forEach(function (f) { f.classList.add('peint'); }); }

  /* ---------------- démarrage ---------------- */
  majRecap();
  majForme(true);
  var depart = hashPage();
  montrer($('.pg[data-page="' + depart + '"]') ? depart : 'accueil');
  /* Le chargement : sur le blanc, le nom en filigrane se remplit d'encre de gauche à droite, et son point final,
     un cercle fin, se remplit de vernis comme un flacon qu'on regarde à contre-jour.
     Quand tout est prêt, la feuille blanche se lève en emportant le nom (le même geste que le passage d'une page
     à l'autre) et la goutte s'envole pour devenir le point du vrai nom ; les ongles de la photo se vernissent ensuite. */
  if (OUV) {
    if (lenis) lenis.stop();
    H.classList.add('ouv-tient');
    herosPeint = true; /* attend la fin du chargement */
    var ouv = $('.ouv'), oF = $('.ouv-f', ouv), oP = $('.ouv-pt', ouv), oV = $('.ouv-v', ouv);
    var oN = $('.ouv-n', ouv), oNm = $('.ouv-nm', ouv), oE = $('.ouv-e', ouv), oMk = $('.ouv-mk', ouv);
    var oW = window.innerWidth, oH = window.innerHeight, D0 = oW <= 760 ? 34 : 44, dep = null;
    /* le nom du chargement tient sur une ligne, sans jamais dépasser l'écran */
    var ajuster = function () {
      oNm.style.fontSize = '100px';
      var w = oNm.scrollWidth || 1, fs = Math.min(100 * oW * (oW <= 760 ? 0.86 : 0.8) / w, oW <= 760 ? oW * 0.15 : Math.min(oW * 0.085, oH * 0.17, 150));
      fs = Math.max(20, fs);
      oNm.style.fontSize = fs.toFixed(1) + 'px';
      D0 = Math.max(13, Math.min(34, fs * 0.2));
      oP.style.width = oP.style.height = D0.toFixed(1) + 'px';
    };
    /* le point du nom de chargement : juste après la dernière lettre, posé sur la ligne de base */
    var posePoint = function () {
      var r = oMk.getBoundingClientRect(), fs = parseFloat(oNm.style.fontSize) || 60;
      return { x: r.left + fs * 0.05 + D0 / 2, y: r.bottom - D0 / 2 - fs * 0.01 };
    };
    ajuster();
    var montre = function () { if (!oN.classList.contains('pret')) { ajuster(); oN.classList.add('pret'); } };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(montre);
    setTimeout(montre, 350);
    var ptNom = $('.pg:not([hidden]) .h-nom .pt'), cible = null;
    if (ptNom) { ptNom.style.opacity = '0'; ptNom.style.transition = 'none'; ptNom.style.transform = 'none'; }
    /* où se pose la goutte : l'encre du point du nom (mesurée sans le mouvement des mots, une seule fois, polices chargées) */
    var viser = function () {
      if (!ptNom) return null;
      var mi = ptNom.parentNode, mk = document.createElement('i');
      mk.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
      mi.insertBefore(mk, ptNom.nextSibling);
      mi.style.setProperty('transition', 'none', 'important'); mi.style.setProperty('transform', 'none', 'important');
      var r = ptNom.getBoundingClientRect(), base = mk.getBoundingClientRect().bottom;
      mi.style.removeProperty('transform'); mi.getBoundingClientRect(); mi.style.removeProperty('transition');
      mk.parentNode.removeChild(mk);
      var cs = getComputedStyle(ptNom), cv = document.createElement('canvas').getContext('2d');
      cv.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      var m = cv.measureText('.'), g = m.actualBoundingBoxLeft || 0, d = m.actualBoundingBoxRight || r.width * 0.6;
      var hA = m.actualBoundingBoxAscent || r.width * 0.5, hD = m.actualBoundingBoxDescent || 0;
      var x = r.left + (d - g) / 2, y = base - (hA - hD) / 2, t = Math.max(d + g, hA + hD);
      if (!(t > 2) || y > oH - 4 || y < 0) return null;
      return { x: x, y: y, d: t };
    };
    var eDeux = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var eSort = function (x) { return 1 - Math.pow(1 - x, 3); };
    var borne = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
    var vise = false;
    lancerOuverture({
      el: ouv, duree: 1250, seuil: 0.06,
      images: $$('.pg:not([hidden]) .heros img').slice(0, 3),
      rendu: function (a, b) {
        if (b > 0 && !vise) { vise = true; montre(); cible = viser(); }
        /* le nom se remplit d'encre, de gauche à droite ; le point se remplit de vernis, du bas vers le haut */
        oE.style.clipPath = 'inset(-0.2em ' + ((1 - eSort(a)) * 100).toFixed(2) + '% -0.3em 0)';
        oV.style.transform = 'translate3d(0,' + ((1 - eSort(a)) * 104).toFixed(2) + '%,0)';
        oP.style.setProperty('--anneau', (1 - borne(b / 0.12)).toFixed(3));
        oP.style.visibility = oN.classList.contains('pret') ? 'visible' : 'hidden';
        if (b === 0 || !dep) dep = posePoint();
        /* la goutte quitte le nom et s'envole vers le point du vrai nom */
        var g = eDeux(borne((b - 0.04) / 0.62)), x = dep.x, y = dep.y, d = D0;
        if (cible) { x += (cible.x - x) * g; y += (cible.y - y) * g - Math.sin(Math.PI * g) * Math.min(90, oH * 0.1); d += (cible.d - d) * g; }
        else d = D0 * (1 - g);
        oP.style.transform = 'translate3d(' + (x - D0 / 2).toFixed(2) + 'px,' + (y - D0 / 2).toFixed(2) + 'px,0) scale(' + (d / D0).toFixed(4) + ')';
        var fondu = borne((b - 0.8) / 0.18);
        oP.style.opacity = (1 - fondu).toFixed(3);
        if (ptNom) ptNom.style.opacity = fondu.toFixed(3);
        /* la feuille blanche se lève, un filet de vernis sur son bord */
        oF.style.transform = 'translate3d(0,' + (-100 * eDeux(borne((b - 0.02) / 0.7))).toFixed(3) + '%,0)';
        oF.style.setProperty('--filet', borne(b / 0.08).toFixed(3));
      },
      lance: function () {
        H.classList.remove('ouv-tient');
        $$('.pg:not([hidden]) .h-nom, .pg:not([hidden]) .heros [data-rev], .pg:not([hidden]) .heros .ph, .pg:not([hidden]) .p-tete [data-rev]').forEach(function (x) { x.classList.add('vu'); });
        if (courante === 'accueil') setTimeout(function () { herosPeint = false; peindreHeros(); }, 420);
      },
      fin: function () { if (ptNom) { ptNom.style.opacity = ''; ptNom.style.transition = ''; ptNom.style.transform = ''; } if (lenis) lenis.start(); }
    });
  }

  /* ================= l'ouverture (07/12) : un chargement court dans la DA, puis le site s'ouvre =================
     Plus de « Bonjour ». Le chargement attend les polices et les photos de la couverture (0,8 s au moins, 2,5 s au plus),
     puis se transforme directement en l'accueil. ?sansbonjour la saute (et ?calme=1).
     Pour les planches : ?ouverture=0.4 fige l'image (de 0 à 1 le chargement, de 1 à 2 la transition), ?lent=4 la ralentit. */
  function lancerOuverture(o) {
    var Q = location.search, m = Q.match(/[?&]ouverture=([\d.]+)/), fige = m ? Math.max(0, Math.min(2, +m[1])) : null;
    var lent = Math.max(1, +((Q.match(/[?&]lent=([\d.]+)/) || [])[1]) || 1);
    var MIN = 800 * lent, MAX = 2500 * lent, DB = o.duree * lent, pret = false, lance = false, finie = false;
    var attentes = (o.images || []).filter(Boolean).map(function (img) {
      return new Promise(function (ok) {
        function dec() { if (img.decode) img.decode().then(ok, ok); else ok(); }
        if (img.complete && img.naturalWidth) dec(); else { img.addEventListener('load', dec); img.addEventListener('error', ok); }
      });
    });
    if (document.fonts && document.fonts.ready) attentes.push(document.fonts.ready);
    (o.attentes || []).forEach(function (p) { attentes.push(p); });
    Promise.all(attentes.map(function (p) { return Promise.resolve(p).catch(function () {}); })).then(function () { pret = true; });
    function lancer() { if (!lance) { lance = true; if (o.lance) o.lance(); } }
    function finir() { if (finie) return; finie = true; lancer(); H.classList.remove('ouverture-active'); if (o.el && o.el.parentNode) o.el.parentNode.removeChild(o.el); if (o.fin) o.fin(); }
    o.rendu(0, 0);
    if (fige != null) {
      var t1 = performance.now();
      (function guette() {
        if (!pret && performance.now() - t1 < MAX) { setTimeout(guette, 50); return; }
        var a = Math.min(1, fige), b = Math.max(0, fige - 1);
        o.rendu(a, b);
        if (fige > 1 && b >= (o.seuil || 0)) lancer();
        if (fige >= 2) finir();
      })();
      return;
    }
    var t0 = performance.now(), avant = t0, a = 0, tB = 0;
    requestAnimationFrame(function pas(now) {
      var dt = Math.min(64, Math.max(0, now - avant)), t = now - t0; avant = now;
      if (!tB) {
        var lin = t / MIN, cible = (pret || t > MAX) ? lin : Math.min(lin, 0.9 * (1 - Math.exp(-t / (650 * lent))));
        a = Math.min(1, a + Math.min(Math.max(0, cible - a), dt / (420 * lent)));
        o.rendu(a, 0);
        if (a >= 1) tB = now;
      } else {
        var b = Math.min(1, (now - tB) / DB);
        o.rendu(1, b);
        if (b >= (o.seuil || 0)) lancer();
        if (b >= 1) { finir(); return; }
      }
      requestAnimationFrame(pas);
    });
  }

  /* rien ne reste caché si l'observateur tarde (capture d'écran, onglet en arrière-plan) */
  setTimeout(function () { $$('.pg:not([hidden]) .h-nom, .pg:not([hidden]) .heros [data-rev], .pg:not([hidden]) .p-tete [data-rev]').forEach(function (x) { x.classList.add('vu'); }); }, 60);
  document.addEventListener('visibilitychange', function () { if (lenis) { if (document.hidden) lenis.stop(); else if (!H.classList.contains('menu-ouvert') && !H.classList.contains('ouverture-active')) lenis.start(); } });
})();
