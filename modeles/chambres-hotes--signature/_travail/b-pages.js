
  /* ---------- les mots ---------- */
  function de(n) { return /^[aeiouyhàâéèêëîïôûAEIOUYHÀÂÉÈÊÎÔÛ]/.test(n) ? 'd’' + n : 'de ' + n; }
  var DE_HOTE = PRENOM ? de(PRENOM) : (CH ? 'de vos hôtes' : 'du propriétaire');
  var lieuTxt = GENERIQUE ? (DEP || M.region || '') : M.ville + (DEP ? ', ' + DEP : '');
  var PAGES = [
    { id: 'accueil', nom: 'Accueil' },
    { id: 'chambres', nom: CH ? 'Les chambres' : 'La maison' },
    { id: 'autour', nom: 'Autour' },
    { id: 'pratique', nom: 'Infos pratiques' },
    { id: 'reserver', nom: 'Réserver' }
  ];
  function lien(id, txt, cls, plus) { return '<a href="#' + id + '" data-page="' + id + '"' + (cls ? ' class="' + cls + '"' : '') + (plus || '') + '>' + txt + '</a>'; }
  function lignes(txt) { return '<span class="l"><span>' + txt + '</span></span>'; }
  function nomFit(txt, maxh, cls, tag, maxhd) { tag = tag || 'h1'; return '<' + tag + ' class="nomg' + (cls ? ' ' + cls : '') + '" data-fit="' + e(txt) + '" data-maxh="' + maxh + '"' + (maxhd ? ' data-maxhd="' + maxhd + '"' : '') + ' aria-label="' + e(txt) + '">' + e(txt) + '</' + tag + '>'; }
  function vide(txt) { return '<span class="vide">' + txt + '</span>'; }

  var FAITS = (function () {
    var s = CH ? (NCH ? pl(NCH, 'chambre') + ', petit-déjeuner compris' : 'Chambres et petit-déjeuner') : 'Une maison entière' + (CAPA ? ' pour ' + CAPA + ' personnes' : '');
    return s + (PRENOM ? ', chez ' + e(PRENOM) : '') + '.' + (PRIX ? ' À partir de ' + PRIX + ' € la nuit.' : '');
  })();

  /* ---------- l'accueil ---------- */
  function heros() {
    return '<section class="heros"><div class="h-ph">' + img(A.couv, { grand: true, sizes: '100vw', lazy: false, alt: NOM }) + '</div><i class="h-voile"></i>' +
      '<div class="h-txt"><p class="lab h-a">' + e(GENREC) + (lieuTxt ? (GENERIQUE ? ', ' : ' à ') + e(lieuTxt) : '') + (M.classement ? ' <span class="cl">' + e(M.classement) + '</span>' : '') + '</p>' +
      nomFit(GRAND, .3, 'h-nom', 'h1', .34) +
      '<div class="h-bas h-a"><p class="h-faits">' + FAITS + '</p><div class="bts">' + lien('reserver', 'Réserver ' + FL, 'bt plein') + lien('chambres', CH ? 'Voir les chambres' : 'Visiter la maison', 'bt verre') + '</div></div></div>' +
      (A.couv && A.couv.illu ? '<span class="eti h-eti">Photo d’illustration</span>' : '') + '</section>';
  }

  /* l'accueil : chaque photo une seule fois quand il y en a assez (photo d'accueil, maison en mots, façade, galerie) */
  var VUS = {};
  function vu(p) { if (p && p.s) VUS[p.s] = 1; return p; }
  function neuves(liste) { return liste.filter(function (p) { return p && !VUS[p.s]; }); }
  function blocMaison() {
    vu(A.couv); vu(A.mots);
    var grand, suite = [], attente = '';
    if (DESC.length) {
      var tout = DESC.join(' ');
      var coupe = tout.length > 260 ? (function () { var i = tout.slice(0, 260).search(/[.!?](?=[^.!?]*$)/); return i > 80 ? i + 1 : 260; })() : tout.length;
      grand = tout.slice(0, coupe).trim();
      var r = tout.slice(coupe).trim();
      if (r) suite = r.split(/(?<=[.!?])\s+(?=[A-ZÀÂÉÈÊÎÔÛÇ])/).reduce(function (acc, s) { var d = acc[acc.length - 1]; if (d && d.length < 260) acc[acc.length - 1] = d + ' ' + s; else acc.push(s); return acc; }, []).slice(0, 3);
    } else {
      grand = CH ? 'Des chambres d’hôtes à ' + M.ville + ' : on y dort au calme, on prend le petit-déjeuner, puis on part découvrir le pays.'
        : 'Un gîte à ' + M.ville + ' : une maison entière pour vous, ses chambres, sa cuisine, et le pays autour.';
      attente = '<p class="attente rv">Ici, quelques lignes de vous sur la maison. On les met en page pour vous.</p>';
    }
    var mots = grand.split(/\s+/).map(function (w) { return '<span class="w">' + e(w) + '</span>'; }).join(' ');
    var bref = [];
    if (CH && NCH) bref.push(pl(NCH, 'chambre'));
    if (!CH && CAPA) bref.push(CAPA + ' personnes');
    if (!CH && NCH) bref.push(pl(NCH, 'chambre'));
    if (CH) bref.push('Petit-déjeuner compris');
    EQ.filter(function (q) { return /piscine|jardin|terrasse|cheminée|vue|spa|sauna|parking|animaux/i.test(q); }).slice(0, 4).forEach(function (q) { bref.push(q.replace(/ ou poêle/i, '').replace(/^Spa, jacuzzi ou sauna$/i, 'Spa et sauna')); });
    return '<section class="s maison"><div class="m-grille"><div class="m-txt"><p class="lab rv">La maison' + (PRENOM && DESC.length ? ', par ' + e(PRENOM) : '') + '</p>' +
      '<p class="m-grand" data-allume>' + mots + '</p>' + attente +
      (suite.length ? '<div class="m-suite rv">' + suite.map(function (p) { return '<p>' + e(p) + '</p>'; }).join('') + '</div>' : '') +
      '<ul class="bref rv">' + bref.map(function (b) { return '<li>' + e(b) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="m-ph">' + fenetre(A.mots, { cls: 'arche', sizes: '(min-width: 900px) 34vw, 80vw', alt: 'La maison', groupe: 'maison' }) + '</div></div></section>';
  }

  function blocFacade() {
    var t, fen;
    if (CH) {
      t = '<p class="lab rv">' + (NCH ? pl(NCH, 'chambre') : 'Les chambres') + '</p><h2 class="t rvl">' + lignes('Où l’on <em>dort</em>') + '</h2>';
      fen = CHAMBRES.slice(0, 3).map(function (c, i) {
        var p = vu((A.chambres[i] || [])[0]);
        var sous = c.d.lits ? e(c.d.lits) : (c.d.pour ? 'Pour ' + e(c.d.pour) : 'Voir la chambre');
        return '<a class="f-ch" href="#chambres" data-page="chambres" data-ancre="ch-' + i + '">' + fenetre(p, { sizes: '(min-width: 900px) 30vw, 72vw', alt: c.nom }) +
          '<span class="f-nom">' + e(c.nom) + '</span><span class="f-sous">' + sous + '</span></a>';
      }).join('');
    } else {
      t = '<p class="lab rv">Faites le tour</p><h2 class="t rvl">' + lignes('Toute la <em>maison</em>') + '</h2>';
      var ps = neuves(A.galerie).slice(0, 3);
      if (ps.length < 3) ps = A.galerie.filter(function (p) { return !A.couv || p.s !== A.couv.s; }).slice(0, 3);
      ps.forEach(vu);
      fen = ps.map(function (p, i) { return '<a class="f-ch" href="#chambres" data-page="chambres">' + fenetre(p, { sizes: '(min-width: 900px) 30vw, 72vw', alt: 'La maison' }) + '</a>'; }).join('');
    }
    var n = CH ? Math.min(CHAMBRES.length, 3) : 3;
    return '<section class="s facade"><div class="f-tete">' + t + '</div><div class="f-rang n' + n + '">' + fen + '</div>' +
      (CH && CHAMBRES.length > 3 ? '<p class="rv f-plus">' + lien('chambres', 'Les ' + CHAMBRES.length + ' chambres ' + FL, 'bt') + '</p>' : '') + '</section>';
  }

  function blocGalerie() {
    var ps = A.galerie, tri = neuves(ps); if (tri.length >= 3) ps = tri;
    else if (NP >= 4 && tri.length < ps.length) return ''; // toutes déjà vues sur l'accueil : elles sont en entier sur l'onglet des chambres (« Chaque recoin »)
    if (ps.length < 3) return '';
    var titre = A.illuGal || ps !== A.galerie ? 'La maison en <em>images</em>' : 'La maison en <em>' + ps.length + '</em> photos';
    var note = A.illuGal ? 'Photos d’illustration, remplacées par les vôtres.' : 'Touchez une photo pour l’agrandir.';
    var formes = ['g-a', 'g-b', 'g-c', 'g-d', 'g-b', 'g-a', 'g-e'];
    return '<section class="galerie" data-galerie><div class="g-colle"><div class="g-tete"><p class="lab">En images</p><h2 class="t">' + titre + '</h2><p class="g-note">' + note + '</p></div>' +
      '<div class="g-piste">' + ps.map(function (p, i) {
        var r = p.l / p.h;
        return '<figure class="g-ph ' + formes[i % formes.length] + (r < 1 ? ' port' : '') + '"' + ouvre('galerie', p) + '>' + img(p, { sizes: '(min-width: 900px) 40vw, 80vw', alt: '' }) + eti(p) + '</figure>';
      }).join('') + '</div></div></section>';
  }

  function blocAppel(cls) {
    return '<section class="appel' + (cls ? ' ' + cls : '') + '"><div class="a-in"><p class="lab rv">En direct, sans intermédiaire</p><h2 class="t rvl">' + lignes('Réservez') + lignes('<em>' + (PRENOM ? 'chez ' + e(PRENOM) : 'en direct') + '</em>') + '</h2>' +
      '<p class="rv">Pas de plateforme, pas de commission : vous envoyez votre demande, ' + e(HOTE) + ' vous ' + vb('confirme', 'confirment') + ' la disponibilité et le prix.</p>' +
      '<div class="bts rv">' + lien('reserver', 'Choisir mes dates ' + FL, 'bt clair') + (TEL ? '<a class="bt verre" href="tel:' + TEL + '">Appeler, ' + TELTXT + '</a>' : '') + '</div></div></section>';
  }

  function pageAccueil() { return heros() + blocMaison() + blocFacade() + blocGalerie() + blocAppel(); }

  /* ---------- les chambres ---------- */
  function enTete(lab, titre, texte, cls) {
    return '<section class="entete' + (cls ? ' ' + cls : '') + '"><p class="lab rv">' + lab + '</p><h1 class="t rvl">' + titre + '</h1>' + (texte ? '<p class="rv">' + texte + '</p>' : '') + '</section>';
  }
  function chambre(c, i) {
    var ps = A.chambres[i] || [];
    var formes = ['arche', 'haute', 'large'];
    var d = c.d || {};
    var lignesD = [];
    /* seulement ce qu'on sait : une fiche pleine de « à préciser » fait vide */
    function ajoute(t, v) { if (v) lignesD.push([t, v]); }
    if (CH) {
      ajoute('Les lits', d.lits && e(d.lits));
      ajoute('Pour', d.pour && e(d.pour) + (/\d$/.test(String(d.pour)) ? ' personnes' : ''));
      ajoute('Salle d’eau', d.sdb && e(d.sdb));
    } else {
      ajoute('Pour', CAPA && CAPA + ' personnes');
      ajoute('Chambres', NCH && String(NCH));
      ajoute('Couchages', d.lits && e(d.lits));
      ajoute('Salle de bain', d.sdb && e(d.sdb));
    }
    var texte = d.texte ? '<p class="c-texte rv">' + e(d.texte) + '</p>' : '<p class="c-texte rv">' + vide(CH ? ['Quelques mots sur la chambre : sa lumière, sa vue, ce qu’on y aime.', 'Ce qui la rend à part : le lit, la fenêtre, le calme.', 'Pour qui elle est faite : un couple, une famille, un voyageur seul.'][i % 3] : 'Quelques mots sur la maison : ses pièces, sa lumière, ce qu’on y aime.') + '</p>';
    var vign = ps.slice(1, 4).map(function (p) { return '<figure class="c-vig"' + ouvre('ch' + i, p) + '>' + img(p, { sizes: '160px', alt: '' }) + '</figure>'; }).join('');
    if (ps[0]) ouvre('ch' + i, ps[0]);
    var grand = ps[0] ? '<figure class="c-ph ' + formes[i % 3] + ' rvp" data-ouvre="ch' + i + '" data-i="0" tabindex="0" role="button" aria-label="Agrandir la photo">' + img(ps[0], { sizes: '(min-width: 900px) 52vw, 100vw', alt: c.nom }) + eti(ps[0]) + '</figure>' : '';
    return '<article class="chambre' + (i % 2 ? ' inv' : '') + '" id="ch-' + i + '"><div class="c-photos">' + grand + (vign ? '<div class="c-vigs rv">' + vign + '</div>' : '') + '</div>' +
      '<div class="c-info"><p class="lab rv">' + (CH ? (/^chambre\s*\d+$/i.test(c.nom) ? (d.pour ? 'Pour ' + e(d.pour) + (/\d$/.test(String(d.pour)) ? ' personnes' : '') : 'La chambre') : 'Chambre ' + (i + 1) + ' sur ' + CHAMBRES.length) : 'Le gîte') + '</p><h2 class="t rvl">' + lignes(e(c.nom)) + '</h2>' + texte +
      (lignesD.length ? '<dl class="c-det rv">' + lignesD.map(function (l) { return '<div><dt>' + l[0] + '</dt><dd>' + l[1] + '</dd></div>'; }).join('') + '</dl>' : '<div class="c-det"></div>') +
      '<p class="rv">' + lien('reserver', (CH ? 'Réserver cette chambre ' : 'Réserver la maison ') + FL, 'bt plein', ' data-chambre="' + e(CH ? c.nom : '') + '"') + '</p></div></article>';
  }
  function pageChambres() {
    var t = enTete(CH ? 'À ' + e(M.ville) + (PRENOM ? ', chez ' + e(PRENOM) : '') : 'À ' + e(M.ville) + (CAPA ? ', pour ' + CAPA + ' personnes' : ''), lignes(CH ? 'À chacun <em>son nid</em>' : 'Pièce par <em>pièce</em>'),
      CH ? 'Le petit-déjeuner et le linge sont toujours compris.' : 'Elle est à vous seuls, de la cuisine au jardin.');
    var ch = '<section class="s chambres">' + CHAMBRES.map(chambre).join('') + '</section>';
    var conf = '<section class="s confort"><div class="cf-tete"><p class="lab rv">Dans la maison</p><h2 class="t rvl">' + lignes('Le <em>confort</em>') + '</h2></div>' +
      (EQ.length ? '<ul class="cf-liste rv">' + EQ.map(function (q) { return '<li>' + e(q) + '</li>'; }).join('') + '</ul>' : '<p class="rv">' + vide('Wifi, jardin, terrasse, cheminée : la liste de votre maison ici.') + '</p>') + '</section>';
    var toutes = '';
    /* les photos de la maison qui ne sont ni sur l'accueil ni dans une chambre : une seule fois chacune */
    var dansCh = {}; A.chambres.forEach(function (l) { (l || []).forEach(function (p) { if (p) dansCh[p.s] = 1; }); });
    var mur = PROPRES.filter(function (p) { return !dansCh[p.s] && !VUS[p.s]; });
    /* une seule photo restante : elle illustre la carte de la page Réserver, pour qu'aucune photo de la maison ne soit perdue */
    if (mur.length === 1) A.resa = mur[0];
    if (mur.length >= 2) {
      toutes = '<section class="s toutes"><div class="cf-tete"><p class="lab rv">' + pl(mur.length, 'photo') + ' de plus</p><h2 class="t rvl">' + lignes('Chaque <em>recoin</em>') + '</h2></div><div class="mur-ph">' +
        mur.map(function (p) { return '<figure class="rvp"' + ouvre('toutes', p) + '>' + img(p, { sizes: '(min-width: 900px) 30vw, 50vw', alt: '' }) + '</figure>'; }).join('') + '</div></section>';
    }
    return t + ch + conf + toutes + blocAppel(); // seulement les photos qu’on n’a pas encore vues
  }

  /* ---------- autour ---------- */
  function pageAutour() {
    var tete = '<section class="bandeau">' + img(A.autour, { grand: true, sizes: '100vw', alt: 'Le pays autour de ' + M.ville }) + '<i class="h-voile"></i><div class="b-txt"><p class="lab rv">' + (DEP ? e(DEP) : 'Le pays') + '</p><h1 class="t rvl">' + lignes(e(cap(M.ville))) + lignes('<em>et alentours</em>') + '</h1></div>' + eti(A.autour) + '</section>';
    var max = Math.max.apply(null, [1].concat(AUTOUR.map(function (a) { return a[2]; }), VILLES.map(function (v) { return v[1]; })));
    function comment(km) { return km <= 2 ? 'à pied' : km <= 12 ? 'à vélo' : 'en voiture'; }
    var liste = AUTOUR.concat(VILLES.map(function (v) { return [v[0], 'ville', v[1]]; })).slice(0, 10).map(function (a) {
      return '<li class="rv"><span class="km">' + a[2] + '<small> km</small></span><span class="quoi"><b>' + e(a[0]) + '</b><span>' + e(cap(a[1])) + ', ' + comment(a[2]) + '</span></span><span class="barre-km"><i style="--k:' + Math.max(.04, a[2] / max).toFixed(3) + '"></i></span></li>';
    }).join('');
    var lieux = '<section class="s lieux-s"><div class="cf-tete"><p class="lab rv">Du plus proche au plus loin</p><h2 class="t rvl">' + lignes('À quelques <em>kilomètres</em>') + '</h2></div>' +
      (liste ? '<ol class="lieux">' + liste + '</ol>' : '<p class="rv">' + vide('Les lieux à voir autour de la maison, avec leurs distances.') + '</p>') + '</section>';
    var adr = '<section class="s adresses-s"><div class="cf-tete"><p class="lab rv">Les adresses ' + e(DE_HOTE) + '</p><h2 class="t rvl">' + lignes('Celles qu’on ne trouve <em>pas dans les guides</em>') + '</h2></div>' +
      '<div class="adresses">' + [['Le marché', 'Le jour, l’endroit, ce qu’on y achète.'], ['Une table pour le soir', 'Le restaurant que vous conseillez.'], ['La balade du matin', 'Le chemin à prendre en sortant de la maison.']].map(function (a, i) {
        return '<div class="rv"><b>' + a[0] + '</b><span>' + vide(a[1]) + '</span></div>';
      }).join('') + '</div></section>';
    return tete + lieux + adr + blocAppel();
  }

  /* ---------- infos pratiques ---------- */
  function pagePratique() {
    var t = enTete('Avant de venir', lignes('Bon à <em>savoir</em>'), 'Les horaires, ce qui est compris, et le chemin jusqu’à la maison.');
    var ess = [
      ['Arrivée', M.arrivee ? e(M.arrivee) : vide('à préciser')],
      ['Départ', M.depart ? e(M.depart) : vide('à préciser')],
      ['Tarifs', PRIX ? 'À partir de ' + PRIX + ' € la nuit' + (CH ? ', petit-déjeuner compris' : '') : vide('vos tarifs ici')],
      ['Compris', (M.inclus && M.inclus.length) ? e(M.inclus.join(', ')) : (CH ? 'Petit-déjeuner, draps et linge de toilette' : vide('draps, linge, ménage : à préciser'))],
      ['Animaux', aEq(/animaux/i) ? 'Bienvenus, sur demande' : vide('à préciser')],
      ['Se garer', aEq(/parking/i) ? 'Parking à la maison' : vide('à préciser')]
    ];
    if (aEq(/wifi/i)) ess.push(['Wifi', 'Oui, dans toute la maison']);
    if (M.classement) ess.push(['Classement', e(M.classement)]);
    var essentiel = '<section class="s essentiel"><dl class="ess">' + ess.map(function (l) { return '<div class="rv"><dt>' + l[0] + '</dt><dd>' + l[1] + '</dd></div>'; }).join('') + '</dl>' +
      ((M.regles && M.regles.length) ? '<div class="regles rv"><p class="lab">La maison vous demande</p><ul>' + M.regles.map(function (r) { return '<li>' + e(r) + '</li>'; }).join('') + '</ul></div>' : '') + '</section>';
    var q = (M.faq && M.faq.length) ? M.faq : [
      CH ? ['Le petit-déjeuner est-il compris ?', 'Oui, il est compris dans le prix de la nuit, comme dans toute chambre d’hôtes.'] : ['Que faut-il apporter ?', 'Posez la question dans votre demande : draps, linge, bois pour la cheminée, chaque maison fait à sa façon.'],
      ['Comment réserver ?', 'Choisissez vos dates sur la page Réserver et envoyez votre demande. ' + e(HOTEC) + ' vous ' + vb('confirme', 'confirment') + ' la disponibilité et le prix.'],
      ['À quelle heure peut-on arriver ?', M.arrivee ? 'Arrivée ' + e(M.arrivee) + '. Prévenez si vous arrivez plus tard.' : 'Indiquez votre heure d’arrivée dans votre demande.'],
      ['Les animaux sont-ils acceptés ?', aEq(/animaux/i) ? 'Oui, sur demande : dites-le dans votre message.' : 'Posez la question dans votre demande.'],
      ['Peut-on se garer ?', aEq(/parking/i) ? 'Oui, il y a un parking à la maison.' : 'Posez la question dans votre demande.']
    ];
    var faq = '<section class="s faq-s"><div class="cf-tete"><p class="lab rv">Avant de réserver</p><h2 class="t rvl">' + lignes('On nous demande') + lignes('<em>souvent</em>') + '</h2></div><div class="faq">' +
      q.map(function (x, i) { return '<div class="q rv"><button type="button" aria-expanded="false" aria-controls="r' + i + '">' + e(x[0]) + '<i aria-hidden="true"></i></button><div class="r" id="r' + i + '"><div><p>' + e(x[1]) + '</p></div></div></div>'; }).join('') + '</div></section>';
    var gps = M.lat != null ? M.lat + ',' + M.lon : '';
    var venir = '<section class="s venir"><div class="cf-tete"><p class="lab rv">Venir</p><h2 class="t rvl">' + lignes(e(M.adr || M.ville)) + (M.adr ? lignes('<em>' + e((M.cp ? M.cp + ' ' : '') + M.ville) + '</em>') : '') + '</h2></div>' +
      (VILLES.length ? '<p class="rv">' + VILLES.map(function (x) { return e(x[0]) + ' à ' + x[1] + ' km'; }).join(', ') + '.</p>' : '') +
      (gps ? '<div class="bts rv">' + '<a class="bt plein" href="https://www.google.com/maps/dir/?api=1&destination=' + gps + '" target="_blank" rel="noopener">Itinéraire ' + FL + '</a><a class="bt" href="https://waze.com/ul?ll=' + gps + '&navigate=yes" target="_blank" rel="noopener">Waze</a></div>' : '') + '</section>';
    return t + essentiel + faq + venir + blocAppel();
  }

  /* ---------- réserver ---------- */
  function pageReserver() {
    var choixCh = CH && CHAMBRES.length > 1 ? '<div class="r-bloc"><h2 class="r-t">La chambre</h2><div class="puces" data-ch><button type="button" aria-pressed="true" data-v="">Peu importe</button>' + CHAMBRES.map(function (c) { return '<button type="button" aria-pressed="false" data-v="' + e(c.nom) + '">' + e(c.nom) + '</button>'; }).join('') + '</div></div>' : '';
    var envoi = MOBILE ? '<a class="bt plein large" data-envoi="sms" href="#">Envoyer ma demande ' + FL + '</a>' + (MAIL ? '<a class="r-autre" data-envoi="mail" href="#">ou par mail</a>' : '')
      : (MAIL ? '<a class="bt plein large" data-envoi="mail" href="#">Envoyer ma demande ' + FL + '</a>' : '') + (TEL ? '<a class="r-autre" href="tel:' + TEL + '">ou appeler le ' + TELTXT + '</a>' : '');
    return '<section class="resa"><div class="r-gauche">' +
      '<p class="lab">Réservation en direct</p><h1 class="t">' + lignes('Vos <em>dates</em>') + '</h1>' +
      '<div class="r-bloc"><div class="cal-tete"><h2 class="r-t" data-cal-titre>L’arrivée</h2><div class="cal-nav"><button type="button" data-cal="-1" aria-label="Mois précédent">‹</button><button type="button" data-cal="1" aria-label="Mois suivant">›</button></div></div><div class="cal" data-cal-zone></div></div>' +
      '<div class="r-bloc"><h2 class="r-t">Les voyageurs</h2><div class="pas"><span>Adultes</span><span class="ctl"><button type="button" data-pas="ad,-1" aria-label="Un adulte de moins">−</button><output data-o="ad">2</output><button type="button" data-pas="ad,1" aria-label="Un adulte de plus">+</button></span></div>' +
      '<div class="pas"><span>Enfants</span><span class="ctl"><button type="button" data-pas="en,-1" aria-label="Un enfant de moins">−</button><output data-o="en">0</output><button type="button" data-pas="en,1" aria-label="Un enfant de plus">+</button></span></div></div>' +
      choixCh + '</div>' +
      '<aside class="r-droite"><div class="r-carte"><div class="r-ph">' + img(A.resa, { sizes: '420px', alt: '' }) + '</div><div class="r-corps"><p class="r-nom">' + e(NOM) + '</p><p class="r-lieu">' + e(lieuTxt) + '</p>' +
      '<dl class="r-recap"><div><dt>Arrivée</dt><dd data-r="arr">à choisir</dd></div><div><dt>Départ</dt><dd data-r="dep">à choisir</dd></div><div><dt>Voyageurs</dt><dd data-r="qui">2 adultes</dd></div>' + (CH && CHAMBRES.length > 1 ? '<div><dt>Chambre</dt><dd data-r="ch">peu importe</dd></div>' : '') + '</dl>' +
      '<p class="r-total" data-r="total"></p>' +
      '<div class="champ"><label for="f-prenom">Votre prénom et nom</label><input id="f-prenom" autocomplete="name" placeholder="Camille Martin"></div>' +
      '<div class="champ"><label for="f-mot">Un message <span>(facultatif)</span></label><textarea id="f-mot" rows="2" placeholder="Nous arriverons vers 18 h."></textarea></div>' +
      envoi + '<p class="r-note">Votre demande s’ouvre dans votre messagerie, prête à partir. ' + e(HOTEC) + ' vous ' + vb('répond', 'répondent') + ' pour confirmer.</p></div></div></aside></section>';
  }

  /* ---------- l'en-tête, le menu, le pied ---------- */
  function tete() {
    return (SANSBANDE ? '' : '<div class="apercu"><p>Aperçu préparé pour <b>' + e(NOM) + '</b>.<span class="ap-plus"> Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span></p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>') +
      '<header class="tete"><a class="marque' + (NOM.length > 24 ? ' long' : '') + '" href="#accueil" data-page="accueil"><b>' + e(NOM) + '</b><small>' + e(lieuTxt) + '</small></a>' +
      '<nav aria-label="Pages">' + PAGES.map(function (p) { return p.id === 'reserver' || p.id === 'accueil' ? '' : lien(p.id, p.nom); }).join('') + lien('reserver', 'Réserver', 'bt plein petit') + '</nav>' +
      '<button class="btmenu" type="button" aria-expanded="false" aria-controls="menu"><span>Menu</span><i></i></button></header>' +
      '<div class="menu" id="menu" role="dialog" aria-label="Menu"><i class="mb g"></i><i class="mb d"></i><div class="m-in"><div class="m-haut"><span class="lab">' + e(NOM) + '</span><button class="fermer" type="button">Fermer</button></div><ol>' +
      PAGES.map(function (p) { return '<li>' + lien(p.id, p.nom) + '</li>'; }).join('') + '</ol><div class="m-bas">' + (TEL ? '<a class="bt clair" href="tel:' + TEL + '">Appeler, ' + TELTXT + '</a>' : '') + '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></div></div>';
  }
  function pied() {
    var credits = (M.credits || []).join(', ');
    return '<footer class="pied">' + nomFit(NOM, .3, 'p-nom', 'p') +
      '<div class="cols"><div><h3 class="lab">Les pages</h3><ul>' + PAGES.map(function (p) { return '<li>' + lien(p.id, p.nom) + '</li>'; }).join('') + '</ul></div>' +
      '<div><h3 class="lab">' + e(HOTEC) + '</h3><ul>' + (TEL ? '<li><a href="tel:' + TEL + '">' + TELTXT + '</a></li>' : '') + (MAIL ? '<li><a href="mailto:' + e(MAIL) + '">' + e(MAIL) + '</a></li>' : '') + '<li>' + e((M.adr ? M.adr + ', ' : '') + (M.cp ? M.cp + ' ' : '') + M.ville) + '</li></ul></div>' +
      '<div><h3 class="lab">Votre site peut avoir autant de pages que vous voulez</h3><p class="pages-plus">Une page par chambre, la table d’hôtes, le livre d’or, les bons cadeaux, la maison en anglais et en allemand.</p></div></div>' +
      '<p class="credits">' + (credits ? 'Photos d’illustration (Pexels) : ' + e(credits) + ', à remplacer par les vôtres. ' : '') + (M.photos_credit ? e(cap(M.photos_credit)) + '. ' : '') + 'Typographies libres : Fraunces, Archivo.</p>' +
      '<div class="fin"><p>Cette maquette vous plaît ? Répondez simplement au message.</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></footer>';
  }

  /* ---------- on écrit la page ---------- */
  var corps = tete() + '<main>' +
    PAGES.map(function (p) { return '<div class="page" data-p="' + p.id + '">' + { accueil: pageAccueil, chambres: pageChambres, autour: pageAutour, pratique: pagePratique, reserver: pageReserver }[p.id]() + '</div>'; }).join('') +
    '</main>' + pied() +
    '<a class="flotte bt plein" href="#reserver" data-page="reserver">Réserver</a>' +
    '<div class="r-barre"><span data-r="barre">Choisissez vos dates</span><a class="bt plein" data-envoi="' + (MOBILE ? 'sms' : 'mail') + '" href="#">Envoyer</a></div>' +
    '<div class="passage" aria-hidden="true"><i class="pg"></i><i class="pd"></i></div>' +
    '<div class="vis" role="dialog" aria-label="Photo"><img alt=""><button class="fx" type="button" aria-label="Fermer">✕</button><button class="pr" type="button" aria-label="Photo précédente">‹</button><button class="sv" type="button" aria-label="Photo suivante">›</button><p class="cpt"></p></div>';
  var hote = D.createElement('div'); hote.innerHTML = corps;
  while (hote.firstChild) D.body.appendChild(hote.firstChild);
  D.title = M.titre || NOM;
  /* espaces insécables : jamais un « ? » ou un « : » seul en début de ligne */
  (function () {
    var tw = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT, null), n;
    while ((n = tw.nextNode())) { if (/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) continue; if (/ [?!:;»]|« /.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); }
  })();
