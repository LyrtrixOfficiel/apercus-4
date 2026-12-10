/* Famille « artisans du bâtiment, L'atelier : le plan et la matière » (09/12/2026). Un seul script pour toutes les
   maquettes : il écrit la page à partir de window.FICHE (écrite par _outils/generer.py dans index.html), puis l'anime.
   Script classique (pas de module) : la page s'ouvre aussi depuis le disque. Le réglage « mouvements réduits » n'est
   jamais lu ; ?calme=1 coupe le mouvement, ?sansbonjour saute le chargement. Rien n'est inventé sur l'artisan : son
   métier, ses travaux et ses qualifications viennent de la liste RGE de l'ADEME ; ce qu'on ignore reste un emplacement. */
(function () {
  'use strict';
  var H = document.documentElement, F = window.FICHE || {}, Q = location.search;
  var calme = H.classList.contains('calme');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fr(t) { return String(t).replace(/ ([?!:;»])/g, '&nbsp;$1').replace(/« /g, '«&nbsp;'); }
  function borne(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function num(x, d) { return (Math.round(x * Math.pow(10, d || 0)) / Math.pow(10, d || 0)).toString().replace('.', ','); }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ---------------- les mots de l'artisan ---------------- */
  var nom = F.nom || 'Votre entreprise', ville = F.ville || '', metier = F.metier || 'Artisan du bâtiment', corps = F.corps || 'renovation';
  var aVille = !ville ? '' : /^Les /.test(ville) ? 'aux ' + ville.slice(4) : /^Le /.test(ville) ? 'au ' + ville.slice(3) : 'à ' + ville;
  var deVille = !ville ? '' : /^Les /.test(ville) ? 'des ' + ville.slice(4) : /^Le /.test(ville) ? 'du ' + ville.slice(3) : (/^[AEIOUYÉÈÊÎH]/i.test(ville) ? 'd’' : 'de ') + ville;
  function deNom(n) { return /^Le /.test(n) ? 'du ' + n.slice(3) : /^Les /.test(n) ? 'des ' + n.slice(4) : (/^[AEIOUYÉÈÊÎaeiouyéèêî]/.test(n) ? 'd’' + n : 'de ' + n); }
  var telBrut = (F.tel || '').replace(/\D/g, ''), mob = (F.mobile || '').replace(/\D/g, '');
  var telTxt = telBrut ? telBrut.replace(/(\d\d)(?=\d)/g, '$1 ') : '';
  var telHref = telBrut ? 'tel:+33' + telBrut.slice(1) : '#devis';
  var smsNum = mob && /^0[67]/.test(mob) ? '+33' + mob.slice(1) : '';
  var mail = F.mail || '';
  var travaux = F.travaux || [], certs = F.certifs || [];
  var rge = certs.length > 0 || !!F.rgeDepuis;
  var depuis = F.rgeDepuis || (certs[0] && certs[0].depuis) || '';
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  function date(s) { if (!s) return ''; var p = s.split('-'); return p.length === 3 ? (+p[2] === 1 ? '1er' : +p[2]) + ' ' + MOIS[+p[1] - 1] + ' ' + p[0] : s; }
  function moisAn(s) { if (!s) return ''; var p = s.split('-'); return p.length >= 2 ? MOIS[+p[1] - 1] + ' ' + p[0] : s; }
  var P = F.ph || {}, PERSO = (F.perso || []).slice(), GRAINE = F.graine || 0;
  var MOTS_NOM = nom.split(/\s+/).filter(Boolean);
  var communes = (F.communes || []).filter(function (c) { return c && c[0]; });
  var avecXY = communes.filter(function (c) { return c[2] != null && c[3] != null; });
  var kmMax = avecXY.reduce(function (m, c) { return Math.max(m, +c[1] || Math.hypot(c[2], c[3])); }, 0);

  /* le corps de métier : ses mots, sa matière, ses travaux courants (quand la fiche n'en donne pas) */
  var CORPS = {
    isolation: { nomC: 'Isolation', matiere: 'Laine et isolants', artisan: 'isolateur', zones: ['Combles', 'Murs', 'Sol', 'Rampants', 'Toute la maison'], surf: 'Surface à isoler',
      gen: [['Isolation des combles', 'Isolant soufflé ou déroulé au-dessus du plafond.', 'Un isolant soufflé ou déroulé dans les combles perdus : c’est par le toit que la chaleur s’échappe le plus vite.'],
        ['Isolation par l’intérieur', 'Murs, rampants et plafonds doublés.', 'Doublage isolant des murs, des rampants et des plafonds : moins de chaleur perdue l’hiver, plus de fraîcheur l’été.'],
        ['Isolation des planchers bas', 'Sous la dalle : fini le froid aux pieds.', 'L’isolation posée sous le plancher, depuis le sous-sol, le garage ou le vide sanitaire.']] },
    platrerie: { nomC: 'Plâtrerie', matiere: 'Plâtre et laine', artisan: 'plaquiste', zones: ['Combles', 'Murs', 'Cloisons', 'Plafonds', 'Toute la maison'], surf: 'Surface',
      gen: [['Cloisons et doublages', 'Des pièces redessinées, des murs droits.', 'Cloisons, doublages et faux plafonds en plaques de plâtre : redécouper une maison, la rendre plus calme et plus chaude.'],
        ['Isolation par l’intérieur', 'Murs, rampants et plafonds doublés.', 'Doublage isolant des murs, des rampants et des plafonds : moins de chaleur perdue l’hiver, plus de fraîcheur l’été.'],
        ['Bandes et finitions', 'Prêt à peindre.', 'Joints, bandes, enduits : des surfaces nettes, prêtes pour la peinture.']] },
    maconnerie: { nomC: 'Maçonnerie', matiere: 'Brique et pierre', artisan: 'maçon', zones: ['Mur', 'Extension', 'Façade', 'Dalle', 'Ouverture'], surf: 'Surface',
      gen: [['Murs et extensions', 'Agrandir, construire, consolider.', 'Murs porteurs, extensions, garages : du terrassement à la dalle, le gros œuvre bien fait.'],
        ['Ouvertures', 'Créer une porte, une baie.', 'Ouvrir un mur porteur pour une baie ou une porte, avec le linteau et l’étaiement qu’il faut.'],
        ['Façades et enduits', 'Une maison qui retrouve son visage.', 'Reprises, enduits, joints de pierre : la façade protégée et remise à neuf.']] },
    peinture: { nomC: 'Peinture', matiere: 'Enduit et couleur', artisan: 'peintre', zones: ['Murs intérieurs', 'Plafonds', 'Façade', 'Boiseries', 'Toute la maison'], surf: 'Surface à peindre',
      gen: [['Peinture intérieure', 'Murs et plafonds, nets.', 'Préparation, enduits, deux couches : des murs et des plafonds nets, dans la teinte choisie ensemble.'],
        ['Ravalement de façade', 'La façade nettoyée et protégée.', 'Nettoyage, reprises, enduit ou peinture de façade : la maison protégée pour des années.'],
        ['Revêtements', 'Papiers peints, toiles, sols.', 'Papiers peints, toiles de verre, sols souples : les finitions qui changent une pièce.']] },
    couverture: { nomC: 'Couverture', matiere: 'Ardoise et tuile', artisan: 'couvreur', zones: ['Toiture', 'Combles', 'Fenêtre de toit', 'Gouttières', 'Cheminée'], surf: 'Surface de toit',
      gen: [['Réfection de toiture', 'Tuiles, ardoises, liteaux.', 'Une toiture refaite à neuf ou réparée : tuiles ou ardoises, liteaux, écran sous toiture.'],
        ['Zinguerie', 'Gouttières, noues, solins.', 'Gouttières, descentes, noues et solins : l’eau va là où elle doit aller.'],
        ['Fenêtres de toit', 'La lumière sous les combles.', 'Pose et remplacement de fenêtres de toit, étanches et bien isolées.']] },
    charpente: { nomC: 'Charpente', matiere: 'Bois de charpente', artisan: 'charpentier', zones: ['Charpente', 'Combles', 'Extension bois', 'Terrasse', 'Toiture'], surf: 'Surface',
      gen: [['Charpente traditionnelle', 'Taillée et levée.', 'Charpentes traditionnelles ou industrielles, taillées, levées et traitées.'],
        ['Aménagement de combles', 'Une pièce de plus sous le toit.', 'Renfort de charpente, plancher, ouvertures : les combles deviennent habitables.'],
        ['Ossature et extensions bois', 'Agrandir en bois.', 'Extensions, carports et terrasses en bois, solides et bien dessinés.']] },
    menuiserie: { nomC: 'Menuiserie', matiere: 'Bois et vitrage', artisan: 'menuisier', zones: ['Fenêtres', 'Porte d’entrée', 'Volets', 'Baie vitrée', 'Escalier'], surf: 'Nombre d’ouvertures', compte: true,
      gen: [['Fenêtres, portes et volets', 'Fourniture et pose sur mesure.', 'Fenêtres, portes d’entrée, portes-fenêtres et volets, fournis et posés sur mesure : une maison mieux fermée, mieux isolée et plus silencieuse.'],
        ['Agencement intérieur', 'Placards, dressings, escaliers.', 'Placards, dressings, escaliers et rangements, dessinés pour la pièce.'],
        ['Portes intérieures', 'Le bon bloc-porte, bien posé.', 'Blocs-portes, portes coulissantes, habillages : des portes qui ferment bien.']] },
    plomberie: { nomC: 'Plomberie', matiere: 'Cuivre et laiton', artisan: 'plombier', zones: ['Salle de bains', 'Cuisine', 'Chauffe-eau', 'Chauffage', 'Toute la maison'], surf: 'Surface de la pièce',
      gen: [['Salle de bains', 'Refaite de la douche au robinet.', 'Douche à l’italienne, baignoire, meuble vasque, WC : la salle de bains refaite, réseau compris.'],
        ['Chauffe-eau', 'De l’eau chaude, sans gaspiller.', 'Remplacement de chauffe-eau, ballon thermodynamique, entretien et détartrage.'],
        ['Chauffage', 'Chaudière, radiateurs, plancher chauffant.', 'Pose et remplacement de chaudières, radiateurs et circuits de chauffage.'],
        ['Fuites et dépannage', 'Trouver la fuite, la réparer.', 'Recherche de fuite, réparation, remplacement de robinetterie et d’évacuations.']] },
    chauffage: { nomC: 'Chauffage', matiere: 'Feu et métal', artisan: 'chauffagiste', zones: ['Toute la maison', 'Un étage', 'Une pièce', 'Eau chaude'], surf: 'Surface chauffée',
      gen: [['Pompe à chaleur', 'Chauffer avec les calories de l’air.', 'La pompe à chaleur puise les calories de l’air extérieur ou du sol pour chauffer la maison.'],
        ['Chaudières', 'Remplacement et entretien.', 'Chaudières à condensation ou à granulés : le même confort, une consommation en baisse.'],
        ['Climatisation', 'Le frais l’été, la chaleur l’hiver.', 'Climatisation réversible, dimensionnée pour la pièce.']] },
    electricite: { nomC: 'Électricité', matiere: 'Câbles et cuivre', artisan: 'électricien', zones: ['Tableau électrique', 'Une pièce', 'Toute la maison', 'Extérieur', 'Panneaux solaires'], surf: 'Surface de la maison',
      gen: [['Rénovation électrique', 'Une installation aux normes.', 'Tableau, circuits, prises, éclairage : une installation sûre et aux normes, pièce par pièce ou toute la maison.'],
        ['Tableau électrique', 'Le cœur de la maison, remis à neuf.', 'Remplacement du tableau, protections différentielles, mise à la terre.'],
        ['Chauffage électrique', 'La juste chaleur, pièce par pièce.', 'Radiateurs performants et régulation pièce par pièce.']] },
    solaire: { nomC: 'Solaire', matiere: 'Silicium et verre', artisan: 'installateur', zones: ['Toiture', 'Garage', 'Abri', 'Eau chaude'], surf: 'Surface de toit',
      gen: [['Panneaux photovoltaïques', 'Produire son électricité.', 'Des panneaux sur le toit : produire son électricité, la consommer et revendre le surplus.'],
        ['Chauffe-eau solaire', 'Le soleil chauffe l’eau.', 'Des capteurs sur le toit chauffent l’eau de la maison.']] },
    ventilation: { nomC: 'Ventilation', matiere: 'Air et gaines', artisan: 'installateur', zones: ['Toute la maison', 'Salle de bains', 'Cuisine', 'Combles'], surf: 'Surface de la maison',
      gen: [['Ventilation (VMC)', 'Un air sain.', 'VMC simple ou double flux : l’air se renouvelle sans courant d’air.']] },
    etancheite: { nomC: 'Étanchéité', matiere: 'Membranes et bitume', artisan: 'étancheur', zones: ['Toit terrasse', 'Balcon', 'Toiture', 'Sous-sol'], surf: 'Surface',
      gen: [['Toits terrasses', 'Pas une goutte ne passe.', 'Étanchéité des toits terrasses, membranes et relevés, isolation par-dessus.'],
        ['Balcons et terrasses', 'Protéger ce qui est dessous.', 'Étanchéité des balcons et terrasses accessibles.']] },
    carrelage: { nomC: 'Carrelage', matiere: 'Terre cuite et grès', artisan: 'carreleur', zones: ['Sol', 'Salle de bains', 'Cuisine', 'Terrasse'], surf: 'Surface',
      gen: [['Carrelage de sol', 'Droit, plat, durable.', 'Chapes, carrelage et plinthes : un sol droit et durable.'],
        ['Faïence et salle de bains', 'Murs et douches.', 'Faïence murale, douches à l’italienne, crédences.']] },
    renovation: { nomC: 'Rénovation', matiere: 'Toutes les matières', artisan: 'artisan', zones: ['Une pièce', 'Un étage', 'Toute la maison', 'Extérieur'], surf: 'Surface',
      gen: [['Rénovation intérieure', 'Une pièce, un étage, la maison.', 'Rénovation intérieure tous corps d’état, avec un seul interlocuteur.'],
        ['Isolation', 'Moins de chaleur perdue.', 'Isolation des murs, des combles et des sols.']] }
  };
  var CO = CORPS[corps] || CORPS.renovation;
  var nomLong = nom.length > 26 || nom.split(/\s+/).some(function (m) { return m.length > 11; });
  var LISTE = travaux.length ? travaux.map(function (t) { return { lib: t.lib, court: t.court, long: t.long, qualifs: t.qualifs || [], ph: t.ph, ph2: t.ph2, rge: true }; })
    : CO.gen.map(function (g, i) { return { lib: g[0], court: g[1], long: g[2], qualifs: [], ph: (P.chantiers || [])[i] || P.heros2, ph2: (i < 3 ? (P.matieres || [])[i] : (P.chantiers || [])[5]) || P.heros, rge: false }; });

  /* les repères techniques courants (cotes honnêtes, valables pour tout le métier) */
  function reperes(lib) {
    var l = lib.toLowerCase();
    if (/combles/.test(l)) return [['R ≥ 7', 'résistance thermique visée, seuil courant des aides'], ['Soufflé ou déroulé', 'selon l’accès et le plancher'], ['Combles perdus', 'au-dessus du plafond']];
    if (/murs par l.ext/.test(l)) return [['R ≥ 3,7', 'seuil courant des aides pour les murs'], ['Enduit ou bardage', 'la façade change de visage'], ['Par l’extérieur', 'sans perdre un mètre carré dedans']];
    if (/int[ée]rieur/.test(l)) return [['R ≥ 3,7', 'seuil courant des aides pour les murs'], ['Doublage', 'isolant et plaque de plâtre'], ['Rampants, plafonds', 'aussi les pièces sous le toit']];
    if (/planchers/.test(l)) return [['R ≥ 3', 'seuil courant des aides pour les planchers bas'], ['Par-dessous', 'depuis le sous-sol ou le vide sanitaire'], ['Le froid aux pieds', 'c’est fini']];
    if (/toiture par/.test(l)) return [['R ≥ 6', 'seuil courant des aides en rampant'], ['Par-dessus', 'sous la couverture ou l’étanchéité'], ['Combles habitables', 'la charpente reste au chaud']];
    if (/fen[êe]tres de toit/.test(l)) return [['Uw ≤ 1,5', 'performance courante exigée pour les aides'], ['Étanchéité', 'raccord au toit soigné'], ['Pose ou remplacement', 'sans tout découvrir']];
    if (/fen[êe]tres|portes/.test(l)) return [['Uw ≤ 1,3', 'performance courante exigée pour les aides'], ['Sur mesure', 'chaque tableau est mesuré'], ['Fenêtres, portes, volets', 'fournis et posés']];
    if (/pompe/.test(l)) return [['Air ou sol', 'selon la maison et le terrain'], ['Dimensionnée', 'sur les besoins réels de la maison'], ['Chauffage et eau chaude', 'souvent les deux']];
    if (/thermodynamique/.test(l)) return [['Ballon + PAC', 'une petite pompe à chaleur sur le ballon'], ['Eau chaude', 'avec bien moins d’électricité'], ['Installé au garage', 'ou dans un local adapté']];
    if (/vmc|ventilation/.test(l)) return [['Simple ou double flux', 'selon la maison'], ['Air sain', 'sans courant d’air'], ['Humidité', 'évacuée']];
    if (/photovolta/.test(l)) return [['Autoconsommation', 'consommer ce qu’on produit'], ['Surplus', 'revendu au réseau'], ['Sur le toit', 'orientation et pente étudiées']];
    if (/po[êe]le|insert|bois/.test(l)) return [['Bois ou granulés', 'selon votre usage'], ['Rendement', 'la chaleur reste dans la pièce'], ['Conduit', 'vérifié ou créé']];
    if (/chaudi[èe]re/.test(l)) return [['Condensation', 'la chaleur des fumées récupérée'], ['Remplacement', 'sur le réseau existant'], ['Entretien', 'chaque année']];
    if (/radiateur|r[ée]gulation/.test(l)) return [['Pièce par pièce', 'la bonne température'], ['Programmation', 'au bon moment'], ['Moins de gaspillage', '']];
    if (/audit/.test(l)) return [['Par où commencer', 'les travaux dans le bon ordre'], ['Étiquette', 'avant et après'], ['Aides', 'celles qui s’appliquent']];
    return [['Sur mesure', 'mesuré chez vous'], ['Devis détaillé', 'poste par poste'], ['Votre délai', 'fixé ensemble au devis']];
  }

  /* ---------------- les photos ---------------- */
  function src(k, petit) { return typeof k === 'object' ? k.f + (petit ? '-800' : '') + '.webp' : '../_commun/photos/' + k + (petit ? '-800' : '') + '.webp'; }
  function img(k, alt, tailles, charge) {
    if (!k) return '';
    return '<img src="' + src(k, true) + '" srcset="' + src(k, true) + ' 800w, ' + src(k) + ' 1600w" sizes="' + (tailles || '(max-width: 820px) 100vw, 50vw') + '" alt="' + e(alt || '') + '" loading="' + (charge || 'lazy') + '" decoding="async">';
  }
  function illu(k) { return k && typeof k !== 'object' ? '<span class="illu">photo d’illustration</span>' : ''; }
  function sienne() { return PERSO.length ? PERSO.shift() : null; }
  /* une photo « plan » : hachures, puis la photo qui se remplit ; traits de construction et cotes autour */
  function plan(k, o) {
    o = o || {};
    var c = o.cotes || {};
    var t = '<figure class="pl ' + (o.cls || '') + '"' + (o.r ? ' style="--r:' + o.r + '"' : '') + '><div class="pl-in">' + img(k, o.alt, o.tailles, o.charge) + '<span class="hach" aria-hidden="true"></span></div>' +
      '<span class="tr th" aria-hidden="true"></span><span class="tr tb" aria-hidden="true"></span><span class="tr tg" aria-hidden="true"></span><span class="tr td" aria-hidden="true"></span>';
    if (c.haut) t += '<span class="cote ch"><i></i><b>' + c.haut + '</b></span>';
    if (c.bas) t += '<span class="cote cb"><i></i><b>' + c.bas + '</b></span>';
    if (c.droite) t += '<span class="cote cd"><i></i><b>' + c.droite + '</b></span>';
    if (c.gauche) t += '<span class="cote cg"><i></i><b>' + c.gauche + '</b></span>';
    if (o.rep) t += '<span class="rep" style="left:' + o.rep[0] + '%;top:' + o.rep[1] + '%"><s></s><b>' + o.rep[2] + '</b></span>';
    return t + (o.leg !== false ? '<figcaption>' + (o.leg || '') + illu(k) + '</figcaption>' : '') + '</figure>';
  }

  /* ---------------- les pages ---------------- */
  var PAGES = [{ id: 'accueil', nom: 'Accueil', code: 'A1' }, { id: 'travaux', nom: 'Les travaux', code: 'A2' }, { id: 'chantier', nom: 'Le chantier', code: 'A3' },
    { id: 'rge', nom: rge ? 'RGE et aides' : 'Les aides', code: 'A4' }, { id: 'zone', nom: 'Zone', code: 'A5' }, { id: 'devis', nom: 'Devis', code: 'A6' }];
  var IDS = PAGES.map(function (p) { return p.id; });
  var C = {};
  var kicker = function (code, t) { return '<p class="kick"><b>' + code + '</b><span>' + t + '</span></p>'; };
  var btnProjet = '<a class="bt plein" href="#devis"><span>Votre projet en 3 questions</span><i aria-hidden="true">→</i></a>';
  var btnTel = telBrut ? '<a class="bt" href="' + telHref + '"><span>Appeler, ' + e(telTxt) + '</span></a>' : '';

  /* ---------- A1 accueil ---------- */
  var disp = (H.className.match(/disp-(\w)/) || [0, 'a'])[1];
  var travauxTxt = LISTE.slice(0, 3).map(function (t) { return t.lib.charAt(0).toLowerCase() + t.lib.slice(1); });
  var phrase = (travauxTxt.length > 1 ? travauxTxt.slice(0, -1).join(', ') + ' et ' + travauxTxt[travauxTxt.length - 1] : travauxTxt[0] || 'travaux');
  phrase = phrase.charAt(0).toUpperCase() + phrase.slice(1) + (ville ? ', ' + e(aVille) + ' et alentours.' : '.');
  var heroPh = P.heros || P.heros2;
  var heroCotes = {
    haut: e(metier),
    droite: rge ? 'RGE' + (depuis ? ' depuis ' + e(moisAn(depuis)) : '') : 'Devis gratuit',
    bas: ville ? e(ville) + (F.dep ? ' (' + e(F.dep) + ')' : '') + ' et alentours' : 'Votre secteur'
  };
  var nomH = '<h1 class="nom" aria-label="' + e(nom) + '"><span class="nom-in" aria-hidden="true">' + e(nom) + '</span></h1>';
  var heroTxt = '<div class="h-txt"><p class="h-kick"><span class="pastille">' + (rge ? 'Qualifié RGE' : e(CO.nomC)) + '</span><span>' + e(metier) + (ville ? ', ' + e(ville) : '') + '</span></p>' + nomH +
    '<p class="h-phr">' + fr(phrase) + (rge ? ' <b>Entreprise qualifiée RGE : vos travaux peuvent ouvrir droit aux aides de l’État.</b>' : ' <b>Devis détaillé, gratuit, après une visite chez vous.</b>') + '</p>' +
    '<div class="h-bt">' + btnProjet + btnTel + '</div></div>';
  var heroFig = '<div class="h-fig">' + plan(heroPh, { cls: 'pl-h', cotes: heroCotes, charge: 'eager', tailles: '(max-width: 820px) 100vw, 50vw', alt: CO.matiere, leg: '<b>' + e(CO.matiere) + '</b>', rep: [62, 38, 'M1'] }) + '</div>';
  var heros = '<section class="heros disp-' + disp + '"><div class="h-grille" aria-hidden="true"><span class="gx g1"></span><span class="gx g2"></span><span class="gy g3"></span><span class="gy g4"></span></div>' +
    '<div class="l h-l">' + heroTxt + heroFig + '</div>' +
    '<div class="h-bas l" aria-hidden="true"><span class="mono">Éch. 1:1</span><span class="mono">' + e(nom) + '</span><span class="mono">Planche A1</span></div></section>';

  // la nomenclature : ce qu'il fait, comme la légende d'un plan
  var nomen = '<section class="bloc"><div class="l"><div class="tit-bloc rv">' + kicker('Nomenclature', 'ce que fait ' + e(nom)) +
    '<h2 class="t2"><span class="ln">Les travaux,</span> <span class="ln acc">un par un.</span></h2></div>' +
    '<ol class="nomen">' + LISTE.map(function (t, i) {
      var r = reperes(t.lib)[0];
      return '<li class="rv"><a href="#travaux"><span class="n-rep mono">R' + (i + 1) + '</span><span class="n-ph">' + img(t.ph2 || t.ph, '', '160px') + '</span>' +
        '<span class="n-t">' + e(t.lib) + '</span><span class="n-c">' + fr(e(t.court)) + '</span><span class="n-v mono">' + e(r[0]) + '</span></a></li>';
    }).join('') + '</ol>' + (travaux.length ? '' : '<p class="note rv">Les travaux courants du métier : la liste se règle avec vous.</p>') + '</div></section>';

  // la bande RGE (ou sa place)
  var bandeRge = '<section class="bloc bande-rge"><div class="l g2c"><div class="rv">' + kicker('Qualification', rge ? 'reconnu garant de l’environnement' : 'à compléter') +
    '<p class="rge-geant" aria-hidden="true"><span>R</span><span>G</span><span>E</span></p></div><div class="rv">' +
    (rge ? '<p class="gros">' + (nomLong ? 'Entreprise qualifiée RGE' : e(nom) + ' est qualifié' + (F.sexe === 'F' && F.ei ? 'e' : '') + ' RGE') + (depuis ? ' depuis le ' + e(date(depuis)) : '') + '.</p>' +
      '<p class="p">Pour la plupart des aides à la rénovation énergétique, les travaux doivent être confiés à une entreprise RGE. C’est le cas ici' + (certs[0] ? ', avec la qualification ' + e(certs[0].nom) : '') + '.</p>'
      : '<p class="gros">Vos qualifications, ici.</p><p class="p">' + ici('RGE, Qualibat, assurance décennale : ce qui rassure vos clients se pose à cette place.') + '</p>') +
    '<a class="lien" href="#rge">Les aides possibles <i aria-hidden="true">→</i></a></div></div></section>';

  // le projet
  var bandeProjet = '<section class="bloc projet-b"><div class="l"><div class="pb-in rv"><p class="mono pb-k">Devis gratuit, sans engagement</p>' +
    '<h2 class="t2"><span class="ln">Votre projet,</span> <span class="ln acc">coté en 3 questions.</span></h2>' +
    '<p class="p">Quel travail, quelle surface, pour quand. Trois réponses, et votre devis gratuit est demandé.</p>' +
    '<div class="h-bt">' + btnProjet + btnTel + '</div></div>' + plan(P.plan, { cls: 'pb-ph', cotes: { haut: 'Votre maison', droite: 'Vos mesures' }, alt: 'Un plan de maison sur la table' }) + '</div></section>';

  // la description de l'artisan (ses mots), sinon sa place
  var desc = F.description ? '<section class="bloc mots"><div class="l"><blockquote class="rv"><p>' + fr(e(F.description)) + '</p><footer class="mono">' + e(F.prenom || nom) + (F.prenom ? ', ' + e(nom) : '') + '</footer></blockquote></div></section>' : '';
  var photosPerso = PERSO.length ? '<section class="bloc"><div class="l"><div class="tit-bloc rv">' + kicker('Chantiers', 'les photos ' + deNom(nom)) + '<h2 class="t2"><span class="ln">Sur le terrain.</span></h2></div>' +
    '<div class="mur n' + Math.min(PERSO.length, 4) + '">' + PERSO.slice(0, 4).map(function (p, i) { return plan(p, { cls: 'm', r: borne(p.r, .7, 1.6), leg: '<b>Chantier ' + (i + 1) + '</b>', tailles: '(max-width: 820px) 50vw, 25vw' }); }).join('') + '</div></div></section>' : '';

  C.accueil = heros + nomen + desc + photosPerso + bandeRge + bandeProjet;

  /* ---------- A2 les travaux ---------- */
  C.travaux = '<section class="p-tete"><div class="l">' + kicker('A2', e(metier)) + '<h1 class="t1"><span class="ln">Du métré</span> <span class="ln acc">à la pose.</span></h1>' +
    '<p class="chapo">' + (travaux.length ? 'Les travaux pour lesquels ' + e(nom) + ' est qualifié' + (F.sexe === 'F' && F.ei ? 'e' : '') + ' RGE, avec les repères techniques qui comptent pour vous.' : 'Les travaux courants du métier, avec les repères qui comptent. La liste exacte se règle avec vous.') + '</p></div></section>' +
    LISTE.map(function (t, i) {
      var R = reperes(t.lib);
      return '<section class="planche-t' + (i % 2 ? ' inv' : '') + '"><div class="l pt-in"><div class="pt-fig">' +
        plan(t.ph, { cotes: { haut: e(R[0][0]), droite: e(R[1][0]) }, alt: t.lib, tailles: '(max-width: 820px) 100vw, 55vw', rep: [30 + (i * 17) % 40, 30 + (i * 23) % 40, 'R' + (i + 1)] }) + '</div>' +
        '<div class="pt-txt rv"><p class="mono pt-k">R' + (i + 1) + (t.rge ? ', travaux RGE' : '') + '</p><h2 class="t2">' + e(t.lib) + '</h2><p class="p">' + fr(e(t.long)) + '</p>' +
        '<dl class="reperes">' + R.map(function (r) { return '<div><dt>' + e(r[0]) + '</dt><dd>' + e(r[1]) + '</dd></div>'; }).join('') + '</dl>' +
        (t.qualifs.length ? '<p class="qualif mono">Qualification : ' + t.qualifs.map(e).join(', ') + '</p>' : '') +
        '<a class="lien" href="#devis" data-travail="' + i + '">Un devis pour ces travaux <i aria-hidden="true">→</i></a></div></div></section>';
    }).join('') +
    '<section class="bloc"><div class="l"><p class="note">Les seuils techniques des aides changent : France Rénov’ (france-renov.gouv.fr) fait foi. Ils se vérifient ensemble, au moment du devis.</p></div></section>';

  /* ---------- A3 le chantier : le planning coté ---------- */
  var PHASES = [
    { n: 'Premier appel', d: [0, .4], lui: 'Écoute le projet, pose les questions utiles, propose une visite.', vous: 'Vous décrivez ce que vous voulez faire.', ph: P.outils },
    { n: 'Visite et métré', d: [.4, 1.4], lui: 'Vient chez vous, mesure, regarde l’existant et les accès.', vous: 'Vous montrez, vous posez toutes vos questions.', ph: P.plan },
    { n: 'Devis détaillé', d: [1.4, 2.4], lui: 'Rédige un devis détaillé, poste par poste.', vous: 'Vous comparez, vous demandez des précisions.', ph: P.plan2 },
    rge ? { n: 'Les aides', d: [2.4, 5], lui: 'Indique les aides possibles et les justificatifs à fournir.', vous: 'Vous déposez les demandes avant le début des travaux.', ph: P.maison } : null,
    { n: 'Commande', d: [rge ? 5 : 2.4, rge ? 7 : 4.5], lui: 'Commande le matériel, cale la date avec vous.', vous: 'Vous signez, vous préparez les lieux.', ph: P.outils2 },
    { n: 'Chantier', d: [rge ? 7 : 4.5, rge ? 9 : 6.5], lui: 'Réalise les travaux prévus au devis.', vous: 'Vous suivez l’avancement.', ph: P.heros2 },
    { n: 'Réception', d: [rge ? 9 : 6.5, rge ? 9.6 : 7.1], lui: 'Fait le tour des travaux avec vous, remet la facture.', vous: 'Vous vérifiez, vous signez la réception.', ph: P.maison2 }
  ].filter(Boolean);
  var DUREE = PHASES[PHASES.length - 1].d[1];
  var gantt = '<div class="gantt rv" id="gantt" style="--n:' + PHASES.length + '"><div class="g-ech mono" aria-hidden="true">' +
    Array.apply(null, Array(Math.ceil(DUREE) + 1)).map(function (_, i) { return '<span style="left:' + (i / DUREE * 100) + '%">S' + i + '</span>'; }).join('') + '</div>' +
    '<ol class="g-lignes">' + PHASES.map(function (p, i) {
      var a = p.d[0] / DUREE * 100, w = (p.d[1] - p.d[0]) / DUREE * 100;
      return '<li data-i="' + i + '"><span class="g-n">' + e(p.n) + '</span><span class="g-piste"><span class="g-barre' + (a + w > 72 ? ' g-gauche' : '') + '" style="left:' + a + '%;width:' + w + '%"><i class="g-cote mono">' + (p.d[1] - p.d[0] < 1 ? 'quelques jours' : '≈ ' + num(p.d[1] - p.d[0], 0) + ' sem.') + '</i></span></span></li>';
    }).join('') + '</ol>' +
    '<label class="g-curseur"><span class="sr">Avancer dans le chantier</span><input type="range" id="gRange" min="0" max="1000" value="0" step="1"></label><span class="g-ligne" id="gLigne" aria-hidden="true"><b class="mono" id="gJour">S0</b></span></div>';
  var gPanneau = '<div class="g-pan rv" id="gPan" aria-live="polite">' + PHASES.map(function (p, i) {
    return '<div class="g-et" data-i="' + i + '"' + (i ? ' hidden' : '') + '><div class="g-ph">' + plan(p.ph, { cotes: { haut: 'Phase ' + (i + 1) + ' sur ' + PHASES.length }, tailles: '(max-width: 820px) 100vw, 40vw' }) + '</div>' +
      '<div class="g-tx"><p class="mono">Phase ' + (i + 1) + '</p><h3 class="t2">' + e(p.n) + '</h3><dl><div><dt>' + e(nom) + '</dt><dd>' + e(p.lui) + '</dd></div><div><dt>Vous</dt><dd>' + e(p.vous) + '</dd></div></dl></div></div>';
  }).join('') + '<div class="g-nav"><button type="button" class="bt" id="gPrec" aria-label="Phase précédente">←</button><button type="button" class="bt plein" id="gSuiv">Phase suivante →</button></div></div>';
  var real = [];
  var nbPerso = PERSO.length;
  while (PERSO.length && real.length < 8) real.push(sienne());
  var illus = (P.chantiers || []).slice(0, Math.max(0, (nbPerso ? 6 : 5) - real.length));
  var mosa = real.map(function (p, i) { return plan(p, { cls: 'ms perso', r: borne(p.r, .7, 1.6), leg: '<b>Chantier ' + (i + 1) + '</b>', tailles: '(max-width: 820px) 50vw, 30vw' }); })
    .concat(illus.map(function (k, i) { return plan(k, { cls: 'ms', leg: '<b>' + ['Le métré', 'La pose', 'Le détail', 'La matière', 'La finition', 'Le geste'][i % 6] + '</b>', tailles: '(max-width: 820px) 50vw, 30vw' }); }));
  var vides = nbPerso ? 0 : 2;
  for (var v = 0; v < vides; v++) mosa.push('<figure class="pl ms vide"><div class="pl-in"><span class="hach on"></span><span class="vide-t">Ici, vos chantiers</span></div></figure>');
  C.chantier = '<section class="p-tete"><div class="l">' + kicker('A3', 'le déroulé, semaine par semaine') + '<h1 class="t1"><span class="ln">Du premier appel</span> <span class="ln acc">à la réception.</span></h1>' +
    '<p class="chapo">Glissez le curseur : chaque phase, qui fait quoi, et ce que vous avez à faire. Durées indicatives, chaque chantier a les siennes.</p></div></section>' +
    '<section class="bloc"><div class="l">' + gantt + gPanneau + '</div></section>' +
    '<section class="bloc"><div class="l"><div class="tit-bloc rv">' + kicker('Réalisations', nbPerso ? 'les chantiers ' + deNom(nom) : 'à remplir avec les vôtres') + '<h2 class="t2"><span class="ln">Planches</span> <span class="ln acc">de chantier.</span></h2></div>' +
    '<div class="mosa">' + mosa.join('') + '</div>' + (nbPerso ? '' : '<p class="note">Photos d’illustration : vos propres chantiers prennent leur place, autant que vous en avez.</p>') + '</div></section>';

  /* ---------- A4 RGE et aides ---------- */
  var AIDES = [
    ['MaPrimeRénov’', 'L’aide de l’État pour isoler, changer de chauffage, rénover.', 'Selon les revenus et les travaux. À demander avant de signer le devis.'],
    ['Primes énergie (CEE)', 'Versées par les fournisseurs d’énergie.', 'Souvent cumulables avec MaPrimeRénov’.'],
    ['Éco-prêt à taux zéro', 'Un prêt sans intérêts pour financer les travaux.', 'Demandé auprès de votre banque, avec le devis.'],
    ['TVA à 5,5 %', 'Le taux réduit pour les travaux d’amélioration énergétique.', 'Appliqué directement sur la facture, quand les travaux y ouvrent droit.']
  ];
  var certHtml = certs.length ? certs.map(function (c) {
    return '<div class="cert rv"><div class="tampon" aria-hidden="true"><span>Qualifié</span><b>RGE</b><span>' + e((c.depuis || depuis || '').slice(0, 4)) + '</span></div><dl>' +
      '<div><dt>Organisme</dt><dd>' + e(c.nom) + '</dd></div>' + (c.depuis ? '<div><dt>Depuis le</dt><dd>' + e(date(c.depuis)) + '</dd></div>' : '') + (c.jusqu ? '<div><dt>Valable jusqu’au</dt><dd>' + e(date(c.jusqu)) + '</dd></div>' : '') +
      '<div class="large"><dt>Qualifications</dt><dd>' + (c.qualifs || []).map(e).join('<br>') + '</dd></div></dl></div>';
  }).join('') : '<div class="cert vide rv"><div class="tampon" aria-hidden="true"><span>Votre</span><b>RGE</b><span>ici</span></div><dl><div class="large"><dt>Qualifications</dt><dd>' + ici('Vos qualifications et votre assurance décennale, recopiées ici.') + '</dd></div></dl></div>';
  C.rge = '<section class="p-tete"><div class="l">' + kicker('A4', rge ? 'Reconnu garant de l’environnement' : 'les aides à la rénovation') +
    '<h1 class="t1"><span class="ln">Ce que ça change</span> <span class="ln acc">sur votre facture.</span></h1>' +
    '<p class="chapo">Pour la plupart des aides à la rénovation énergétique, les travaux doivent être faits par une entreprise RGE. ' + (rge ? e(nom) + ' l’est' + (depuis ? ' depuis le ' + e(date(depuis)) : '') + '. Voici sa qualification, telle qu’elle figure dans l’annuaire officiel.' : 'La qualification de l’entreprise se pose ici.') + '</p></div></section>' +
    '<section class="bloc"><div class="l rge-def">' + [['R', 'Reconnu'], ['G', 'Garant de'], ['E', 'l’Environnement']].map(function (x, i) { return '<p class="rv d' + i + '"><b>' + x[0] + '</b><span>' + x[1] + '</span></p>'; }).join('') + '</div></section>' +
    '<section class="bloc"><div class="l">' + certHtml + '<p class="note">' + (rge ? 'Source : annuaire des professionnels RGE (France Rénov’, ADEME). ' : '') + 'Assurance décennale : ' + ici('à recopier ici') + '</p></div></section>' +
    '<section class="bloc"><div class="l"><div class="tit-bloc rv">' + kicker('Aides', 'sans montant inventé') + '<h2 class="t2"><span class="ln">Ce qui peut</span> <span class="ln acc">alléger la facture.</span></h2></div>' +
    '<ol class="aides">' + AIDES.map(function (a, i) { return '<li class="rv"><span class="mono">A' + (i + 1) + '</span><b>' + e(a[0]) + '</b><span>' + e(a[1]) + '</span><em>' + e(a[2]) + '</em></li>'; }).join('') + '</ol>' +
    '<p class="note">Montants et conditions changent chaque année et dépendent des revenus du foyer : France Rénov’ (france-renov.gouv.fr) fait foi. ' + (rge ? e(nom) + ' vous dit quelles aides s’appliquent à vos travaux.' : '') + '</p>' +
    '<div class="h-bt" style="margin-top:28px">' + btnProjet + '</div></div></section>';

  /* ---------- A5 zone ---------- */
  var rayonDef = borne(Math.ceil((kmMax || 15) / 5) * 5 + 5, 10, 40);
  C.zone = '<section class="p-tete"><div class="l">' + kicker('A5', 'zone d’intervention') + '<h1 class="t1"><span class="ln">' + (ville ? e(ville) : 'Votre ville') + '</span> <span class="ln acc">et autour.</span></h1>' +
    '<p class="chapo">Réglez le rayon, cherchez votre commune. Au moindre doute, demandez.</p></div></section>' +
    '<section class="bloc"><div class="l zone-g"><div class="z-plan rv" id="zPlan"><svg viewBox="-50 -50 100 100" id="zSvg" role="img" aria-label="Plan de la zone d’intervention autour ' + e(deVille || 'de la ville') + '"></svg></div>' +
    '<div class="z-cmd rv"><label class="z-l mono" for="zR">Rayon <b id="zRv">' + rayonDef + ' km</b></label><input type="range" id="zR" min="5" max="50" step="5" value="' + rayonDef + '">' +
    '<label class="z-l mono" for="zC">Votre commune</label><div class="z-in"><input id="zC" type="text" autocomplete="off" placeholder="ex. ' + e((communes[0] || [ville || 'votre commune'])[0]) + '" list="zListe"><datalist id="zListe">' + communes.map(function (c) { return '<option value="' + e(c[0]) + '">'; }).join('') + '</datalist></div>' +
    '<p class="z-rep" id="zRep">' + (communes.length ? 'Tapez votre commune.' : 'Tapez votre commune : la réponse se confirme au téléphone.') + '</p>' +
    (communes.length ? '<ul class="z-liste" id="zListeV">' + communes.map(function (c, i) { return '<li data-i="' + i + '"><span>' + e(c[0]) + '</span>' + (c[1] != null ? '<b class="mono">' + e(c[1]) + ' km</b>' : '') + '</li>'; }).join('') + '</ul>' : '') +
    '<a class="bt plein" href="#devis" style="margin-top:22px"><span>Demander un passage</span><i aria-hidden="true">→</i></a></div></div></section>';

  /* ---------- A6 devis : « Votre projet » en 3 questions ---------- */
  var QUAND = ['Dès que possible', 'Dans 1 à 3 mois', 'Dans l’année', 'Je me renseigne'];
  C.devis = '<section class="p-tete"><div class="l">' + kicker('A6', 'devis gratuit') + '<h1 class="t1"><span class="ln">Votre projet,</span> <span class="ln acc">en 3 questions.</span></h1>' +
    '<p class="chapo">Trois questions pour un devis gratuit. La demande part par SMS ou par mail.</p></div></section>' +
    '<section class="bloc"><div class="l dv-g"><form class="dv" id="dv" onsubmit="return false">' +
    '<fieldset class="q"><legend><b class="mono">Q1</b> Quel travail ?</legend><div class="puces" id="dTrav">' + LISTE.map(function (t, i) { return '<button type="button" data-v="' + e(t.lib) + '" aria-pressed="' + (i === 0) + '">' + e(t.lib) + '</button>'; }).join('') + '<button type="button" data-v="Autre chose" aria-pressed="false">Autre chose</button></div></fieldset>' +
    '<fieldset class="q"><legend><b class="mono">Q2</b> ' + (CO.compte ? 'Quoi, et combien ?' : 'Quelle pièce, quelle surface ?') + '</legend><div class="puces" id="dZone">' + CO.zones.map(function (z, i) { return '<button type="button" data-v="' + e(z) + '" aria-pressed="' + (i === 0) + '">' + e(z) + '</button>'; }).join('') + '</div>' +
    '<div class="surf"><div class="s-plan" id="sPlan" aria-hidden="true"></div><div class="s-cmd"><label class="mono" for="dS">' + e(CO.surf) + ' <b id="dSv"></b></label><input type="range" id="dS" ' + (CO.compte ? 'min="1" max="16" step="1" value="4"' : 'min="5" max="200" step="5" value="40"') + '>' +
    '<label class="case"><input type="checkbox" id="dSn"> Je ne sais pas, on mesurera ensemble</label></div></div></fieldset>' +
    '<fieldset class="q"><legend><b class="mono">Q3</b> Pour quand ?</legend><div class="puces" id="dQuand">' + QUAND.map(function (z, i) { return '<button type="button" data-v="' + e(z) + '" aria-pressed="' + (i === 1) + '">' + e(z) + '</button>'; }).join('') + '</div></fieldset>' +
    '<fieldset class="q vous"><legend><b class="mono">+</b> Vous</legend><div class="champs"><label><span class="mono">Votre nom</span><input id="dN" type="text" autocomplete="name"></label><label><span class="mono">Votre commune</span><input id="dC" type="text" autocomplete="address-level2" list="zListe"></label></div>' +
    (rge ? '<label class="case"><input type="checkbox" id="dA" checked> J’aimerais savoir à quelles aides j’ai droit</label>' : '') + '</fieldset></form>' +
    '<aside class="bon" id="bon"><div class="bon-t mono"><span>Demande de devis</span><span>' + e(nom) + '</span></div><p class="bon-m" id="bonM"></p>' +
    '<div class="bon-bt">' + (smsNum ? '<a class="bt plein" id="bSms" href="#">Envoyer par SMS</a>' : '') + (mail ? '<a class="bt' + (smsNum ? '' : ' plein') + '" id="bMail" href="#">Envoyer par mail</a>' : '') +
    (!smsNum && !mail && telBrut ? '<a class="bt plein" href="' + telHref + '">Appeler, ' + e(telTxt) + '</a>' : '') + (!smsNum && !mail && !telBrut ? '<p class="p">' + ici('Ici, votre numéro et votre mail') + '</p>' : '') + '</div>' +
    '<p class="bon-n">Le message s’ouvre prêt à envoyer. ' + (telBrut ? 'Ou appelez directement le <a href="' + telHref + '">' + e(telTxt) + '</a>.' : '') + '</p></aside></div></section>';

  /* ---------------- la page entière ---------------- */
  var navHtml = PAGES.slice(1, 5).map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '">' + e(p.nom) + '</a>'; }).join('');
  var autres = { isolation: ['Avant, après : les factures', 'Les isolants, comparés', 'Questions fréquentes'], platrerie: ['Avant, après', 'Faux plafonds et acoustique', 'Questions fréquentes'],
    plomberie: ['Dépannage', 'Salles de bains réalisées', 'Entretien des chauffe-eau'], electricite: ['Mise aux normes', 'Bornes de recharge', 'Dépannage'],
    couverture: ['Démoussage et entretien', 'Zinguerie', 'Urgences après tempête'], menuiserie: ['Le showroom', 'Bois, PVC, alu : comparer', 'Entretien des fenêtres'],
    maconnerie: ['Extensions réalisées', 'Pierre et restauration', 'Questions fréquentes'], chauffage: ['Contrat d’entretien', 'Dépannage', 'Comparer les énergies'] }[corps] || ['Avant, après', 'Entretien et dépannage', 'Questions fréquentes'];
  var credits = (F.credits || []).join(', ');
  var CARTOUCHE = '<footer class="pied"><div class="l"><div class="cartouche">' +
    '<div class="ca-nom' + (nomLong ? ' long' : '') + '"><span class="mono">Entreprise</span><b>' + e(nom) + '</b><span>' + e(metier) + (ville ? ', ' + e(ville) : '') + '</span></div>' +
    '<div><span class="mono">Contact</span>' + (telBrut ? '<a href="' + telHref + '">' + e(telTxt) + '</a>' : ici('votre numéro')) + (mail ? '<a href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '') + '</div>' +
    '<div><span class="mono">Qualification</span><p>' + (rge ? 'RGE' + (certs[0] ? ', ' + e(certs[0].nom) : '') + (depuis ? '<br>depuis ' + e(moisAn(depuis)) : '') : ici('à compléter')) + '</p></div>' +
    '<div><span class="mono">Planches</span><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p.id + '"><b class="mono">' + p.code + '</b> ' + e(p.nom) + '</a></li>'; }).join('') + '</ul></div>' +
    '<div><span class="mono">Et d’autres, si vous voulez</span><ul>' + autres.map(function (t) { return '<li class="plus">+ ' + e(t) + '</li>'; }).join('') + '</ul><p class="petit">Ce site peut avoir autant de pages que vous le souhaitez. Textes, photos, couleurs : tout se modifie.</p></div>' +
    '<div class="ca-k"><span class="mono">Dessiné par</span><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a><p class="petit">Photos d’illustration, à remplacer par les vôtres' + (credits ? ' : ' + e(credits) + ' (Pexels)' : '') + '.</p></div>' +
    '</div><p class="fin">Cette maquette vous plaît ? Répondez simplement au message.</p></div></footer>';

  document.body.innerHTML =
    '<div class="apercu"><p>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura">' + SCEAU + '<span>Kazura</span></a></div>' +
    '<header class="tete" id="tete"><div class="l tete-l"><a class="marque' + (nomLong ? ' long' : '') + '" href="#accueil"><b>' + e(nom) + '</b><small class="mono">' + e(CO.nomC) + (ville ? ', ' + e(ville) : '') + '</small></a>' +
    '<nav class="nav" aria-label="Pages">' + navHtml + '<a class="bt plein petit" href="#devis" data-lien="devis">Devis gratuit</a></nav>' +
    '<button class="bt-menu" id="btMenu" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div></header>' +
    '<nav class="menu" id="menu" aria-label="Menu" hidden><div class="menu-in">' + PAGES.map(function (p, i) { return '<a href="#' + p.id + '" style="--i:' + i + '"><b class="mono">' + p.code + '</b><span>' + e(p.nom) + '</span></a>'; }).join('') +
    (telBrut ? '<a class="m-tel bt plein" href="' + telHref + '">Appeler, ' + e(telTxt) + '</a>' : '') + '</div></nav>' +
    '<div class="feuille" id="feuille" aria-hidden="true"><div class="f-grille"></div><div class="f-c"><b class="f-code mono"></b><span class="f-nom"></span><span class="f-ech mono"></span></div></div>' +
    '<main id="contenu">' + PAGES.map(function (p) { return '<div class="page" data-page="' + p.id + '">' + C[p.id] + '</div>'; }).join('') + '</main>' + CARTOUCHE;
  /* 10/12 : espaces insécables avant ? ! : ; et après « (aucun signe orphelin en début de ligne), y compris dans les textes qui changent */
  (function () {
    function fx(n) {
      if (n.nodeType === 3) { var v = n.nodeValue, w = v.replace(/[ \u00a0]([?!;])/g, '\u202f$1').replace(/ ([:»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); if (w !== v) n.nodeValue = w; }
      else if (n.nodeType === 1 && !/^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(n.tagName)) for (var c = n.firstChild; c; c = c.nextSibling) fx(c);
    }
    fx(document.body);
    if ('MutationObserver' in window) new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'characterData') fx(m.target); else m.addedNodes.forEach(fx); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  })();

  /* ---------------- le nom, composé comme un logotype ---------------- */
  var mesure = document.createElement('span'); mesure.className = 'nom-mesure'; document.body.appendChild(mesure);
  function largeurs(mots) { mesure.textContent = mots; return mesure.getBoundingClientRect().width; }
  function decoupes(mots, n) {
    if (n === 1) return [[mots]];
    var r = [];
    for (var i = 1; i <= mots.length - n + 1; i++) decoupes(mots.slice(i), n - 1).forEach(function (s) { r.push([mots.slice(0, i)].concat(s)); });
    return r;
  }
  var cleNom = '';
  function ajusterNom() {
    var h1 = $('.heros .nom'); if (!h1) return;
    var box = h1.parentNode.getBoundingClientRect(), W = h1.getBoundingClientRect().width || box.width;
    var hv = getComputedStyle(h1).getPropertyValue('--hmax').trim();
    var hMax = /vh$/.test(hv) ? parseFloat(hv) * innerHeight / 100 : (parseFloat(hv) || innerHeight * .4);
    if (!W) return;
    var lh = 0.9, best = null;
    var base = 100;
    mesure.style.fontSize = base + 'px';
    var nMax = Math.min(MOTS_NOM.length, 4);
    for (var n = 1; n <= nMax; n++) decoupes(MOTS_NOM, n).forEach(function (l) {
      var w = Math.max.apply(null, l.map(function (m) { return largeurs(m.join(' ')); }));
      var fs = Math.min(W / w * base * .98, hMax / (n * lh), parseFloat(getComputedStyle(h1).getPropertyValue('--fmax')) || 400);
      var score = fs * (1 - (n - 1) * .04);
      if (!best || score > best.s) best = { s: score, fs: fs, l: l };
    });
    var k = best.l.map(function (m) { return m.join(' '); }).join('|') + Math.round(best.fs);
    if (k === cleNom) return;
    cleNom = k;
    var idx = 0;
    h1.style.fontSize = Math.floor(best.fs) + 'px';
    h1.querySelector('.nom-in').innerHTML = best.l.map(function (m, i) {
      return '<span class="ln' + (best.l.length > 1 && i === best.l.length - 1 ? ' acc' : '') + '">' + m.map(function (mot) {
        return '<span class="mot">' + Array.prototype.map.call(mot, function (c) { return '<span class="le" style="--i:' + (idx++) + '">' + e(c) + '</span>'; }).join('') + '</span>';
      }).join(' ') + '</span>';
    }).join('');
  }

  /* ---------------- défilement doux, apparitions ---------------- */
  var lenis = null;
  if (window.Lenis && !calme) {
    lenis = new window.Lenis({ duration: 1.05, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.3 });
    (function boucle(t) { lenis.raf(t); requestAnimationFrame(boucle); })(performance.now());
  }
  var vigie = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -12% 0px', threshold: .08 }) : null; /* 10/12 : un peu plus haut dans l'écran, qu'on voie l'arrivée */
  function observer(page) {
    $$('.rv, .pl, .t1, .t2', page).forEach(function (el) {
      if (el.closest('.heros')) return;
      if (calme || !vigie) el.classList.add('vu'); else vigie.observe(el);
    });
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* ---------------- les pages et la feuille de calque ---------------- */
  var courante = null, enCours = false;
  function montrer(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-page') === id); });
    $$('.nav a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-lien') === id); });
    courante = id;
    var pg = $('.page.on'); observer(pg);
    if (id === 'zone') dessinerZone();
    if (id === 'devis') { majSurface(); majBon(); }
    if (id === 'chantier') majGantt(+$('#gRange').value);
    if (lenis) lenis.resize();
  }
  function aller(id, ancre) {
    if (IDS.indexOf(id) < 0) id = 'accueil';
    fermerMenu();
    if (id === courante) { enHaut(); return; }
    if (calme || !courante) { montrer(id); enHaut(); return; }
    if (enCours) return;
    enCours = true;
    var p = PAGES[IDS.indexOf(id)], f = $('#feuille');
    f.querySelector('.f-code').textContent = 'Planche ' + p.code;
    f.querySelector('.f-nom').textContent = p.nom;
    f.querySelector('.f-ech').textContent = nom + (ville ? ', ' + ville : '');
    f.classList.remove('sort'); f.classList.add('entre');
    setTimeout(function () {
      montrer(id); enHaut();
      f.classList.add('sort');
      setTimeout(function () { f.classList.remove('entre', 'sort'); enCours = false; }, 620);
    }, 560);
  }
  function routeur() { var h = (location.hash || '#accueil').slice(1); aller(IDS.indexOf(h) >= 0 ? h : 'accueil'); }
  window.addEventListener('hashchange', routeur);
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (a.hasAttribute('data-travail')) choisirTravail(+a.getAttribute('data-travail'));
    if (IDS.indexOf(id) >= 0 && ('#' + id) === location.hash) { ev.preventDefault(); aller(id); }
  });

  /* le menu du téléphone */
  var menu = $('#menu'), btMenu = $('#btMenu');
  function fermerMenu() { if (!menu.hidden) { menu.classList.remove('ouvert'); btMenu.setAttribute('aria-expanded', 'false'); btMenu.textContent = 'Menu'; setTimeout(function () { if (!menu.classList.contains('ouvert')) menu.hidden = true; }, 380); if (lenis) lenis.start(); } }
  btMenu.addEventListener('click', function () {
    if (menu.hidden) { menu.hidden = false; requestAnimationFrame(function () { menu.classList.add('ouvert'); }); btMenu.setAttribute('aria-expanded', 'true'); btMenu.textContent = 'Fermer'; if (lenis) lenis.stop(); }
    else fermerMenu();
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* l'en-tête qui se resserre au défilement (une classe, pas une variable par image) */
  var tete = $('#tete'), serre = false;
  function surDefil() { var s = (window.scrollY || 0) > 40; if (s !== serre) { serre = s; tete.classList.toggle('serre', s); } }
  if (lenis) lenis.on('scroll', surDefil); else window.addEventListener('scroll', surDefil, { passive: true });

  /* ---------------- jeu 1 : le planning du chantier ---------------- */
  var gR = $('#gRange'), gL = $('#gLigne'), gJ = $('#gJour'), gEtape = -1;
  function majGantt(v) {
    var t = v / 1000 * DUREE, i = 0;
    PHASES.forEach(function (p, k) { if (t >= p.d[0] - 1e-6) i = k; });
    gL.style.left = 'calc(var(--gn) + (100% - var(--gn)) * ' + (v / 1000) + ')';
    gJ.textContent = t < 1 ? (Math.round(t * 7) <= 1 ? 'Jour 1' : 'Jour ' + Math.round(t * 7)) : 'Semaine ' + (Math.floor(t) + 1);
    $$('.g-lignes li').forEach(function (li, k) { li.classList.toggle('on', k === i); li.classList.toggle('fait', k < i); });
    if (i !== gEtape) {
      gEtape = i;
      $$('.g-et').forEach(function (x, k) { x.hidden = k !== i; if (k === i) { x.classList.remove('vu'); void x.offsetWidth; x.classList.add('vu'); var pl = x.querySelector('.pl'); if (pl) { pl.classList.remove('vu'); void pl.offsetWidth; pl.classList.add('vu'); } } });
      $('#gPrec').disabled = i === 0; $('#gSuiv').disabled = i === PHASES.length - 1;
    }
  }
  function versPhase(i) {
    i = borne(i, 0, PHASES.length - 1);
    var cible = Math.round((PHASES[i].d[0] + (PHASES[i].d[1] - PHASES[i].d[0]) * .5) / DUREE * 1000);
    if (calme) { gR.value = cible; majGantt(cible); return; }
    var de = +gR.value, t0 = performance.now();
    (function pas(t) { var k = Math.min(1, (t - t0) / 600), x = 1 - Math.pow(1 - k, 3), v = Math.round(de + (cible - de) * x); gR.value = v; majGantt(v); if (k < 1) requestAnimationFrame(pas); })(t0);
  }
  gR.addEventListener('input', function () { majGantt(+gR.value); });
  $('#gPrec').addEventListener('click', function () { versPhase(gEtape - 1); });
  $('#gSuiv').addEventListener('click', function () { versPhase(gEtape + 1); });
  $$('.g-lignes li').forEach(function (li) { li.addEventListener('click', function () { versPhase(+li.getAttribute('data-i')); }); });
  majGantt(0);

  /* ---------------- jeu 2 : la zone d'intervention ---------------- */
  var zR = $('#zR'), zC = $('#zC'), zRep = $('#zRep'), zCherche = -1;
  function sa(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function dessinerZone() {
    var r = +zR.value, svg = $('#zSvg');
    $('#zRv').textContent = r + ' km';
    var ech = Math.max(r * 1.18, kmMax * 1.15, 12), k = 46 / ech;   // km vers unités du plan
    var t = '';
    // la grille du plan, tous les 5 km
    for (var g = -50; g <= 50; g += 5 * k) {
      if (5 * k < 2.2) break;
      t += '<line class="zg" x1="' + num(g, 2).replace(',', '.') + '" y1="-50" x2="' + num(g, 2).replace(',', '.') + '" y2="50"/><line class="zg" y1="' + num(g, 2).replace(',', '.') + '" x1="-50" y2="' + num(g, 2).replace(',', '.') + '" x2="50"/>';
    }
    t += '<circle class="zd" r="' + (r * k).toFixed(2) + '"/><circle class="zb" r="' + (r * k).toFixed(2) + '"/>';
    t += '<line class="zc" x1="0" y1="0" x2="' + (r * k * .7071).toFixed(2) + '" y2="' + (-r * k * .7071).toFixed(2) + '"/>';
    t += '<text class="zct" x="' + (r * k * .38).toFixed(2) + '" y="' + (-r * k * .38 - 1.6).toFixed(2) + '" transform="rotate(-45 ' + (r * k * .38).toFixed(2) + ' ' + (-r * k * .38).toFixed(2) + ')">R = ' + r + ' km</text>';
    // les étiquettes ne se chevauchent pas : celle de la ville d'abord, la commune cherchée ensuite, puis les plus proches
    var vl = (ville || 'Votre ville').length * 3.1, boites = [[-vl / 2 - .6, -8.6, vl / 2 + .6, 2.4]];
    function libre(b) { return boites.every(function (o) { return b[2] < o[0] || b[0] > o[2] || b[3] < o[1] || b[1] > o[3]; }); }
    avecXY.slice().sort(function (a, b) { return (communes.indexOf(b) === zCherche) - (communes.indexOf(a) === zCherche) || (+a[1] || 0) - (+b[1] || 0); }).forEach(function (c) {
      var x = c[2] * k, y = -c[3] * k, d = +c[1] || Math.hypot(c[2], c[3]), dedans = d <= r, cible = communes.indexOf(c) === zCherche;
      if (Math.abs(x) > 48 || Math.abs(y) > 48) return;
      var cl = 'zm' + (dedans ? ' in' : '') + (cible ? ' cible' : '');
      var lw = c[0].length * (cible ? 1.95 : 1.45) + 1, lab = '';
      var essais = [[x < 30, 0], [!(x < 30), 0]];
      if (cible) essais.push([x < 30, 5.2], [x < 30, -4.6], [x < 30, 9.6], [x < 30, 5.2, 1]);
      essais.some(function (es) {
        var droite = es[0], dy = es[1];
        var bx = droite ? [x + 2, y + dy - 1.9, x + 2.4 + lw, y + dy + 1.6] : [x - 2.4 - lw, y + dy - 1.9, x - 2, y + dy + 1.6];
        if ((!libre(bx) && !es[2]) || bx[0] < -49 || bx[2] > 49) return false;
        boites.push(bx); lab = '<text x="' + (droite ? 2.4 : -2.4) + '" y="' + (1 + dy) + '" text-anchor="' + (droite ? 'start' : 'end') + '">' + e(c[0]) + '</text>'; return true;
      });
      boites.push([x - 1.7, y - 1.7, x + 1.7, y + 1.7]);
      t += '<g class="' + cl + '" transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')"><path d="M-1.6 0H1.6M0 -1.6V1.6"/>' + lab + '</g>';
    });
    t += '<g class="zv"><rect x="-2.2" y="-2.2" width="4.4" height="4.4"/><text y="-3.6" text-anchor="middle">' + e(ville || 'Votre ville') + '</text></g>';
    // l'échelle et le nord
    var l5 = 5 * k * (ech > 30 ? 2 : 1), lab = ech > 30 ? '10 km' : '5 km';
    t += '<g class="ze"><path d="M-46 45H' + (-46 + l5).toFixed(2) + 'M-46 43.6V46.4M' + (-46 + l5).toFixed(2) + ' 43.6V46.4"/><text x="' + (-46 + l5 + 1.6).toFixed(2) + '" y="46.2">' + lab + '</text></g>';
    t += '<g class="zn"><path d="M44 -40L46.4 -45.5L48.8 -40L46.4 -41.6Z"/><text x="46.4" y="-36.4" text-anchor="middle">N</text></g>';
    svg.innerHTML = t;
    $$('#zListeV li').forEach(function (li) { var c = communes[+li.getAttribute('data-i')]; var d = c[1] != null ? +c[1] : null; li.classList.toggle('in', d == null || d <= r); li.classList.toggle('cible', +li.getAttribute('data-i') === zCherche); });
    repondre();
  }
  function repondre() {
    var v = sa(zC.value), r = +zR.value;
    if (!v) { zRep.innerHTML = communes.length ? 'Tapez votre commune.' : 'Tapez votre commune : la réponse se confirme au téléphone.'; zRep.className = 'z-rep'; return; }
    if (ville && sa(ville) === v) { zRep.innerHTML = '<b>' + e(ville) + '</b> : c’est ici, ' + e(nom) + ' y est installé' + (F.sexe === 'F' && F.ei ? 'e' : '') + '.'; zRep.className = 'z-rep oui'; return; }
    var c = communes.filter(function (x) { return sa(x[0]) === v; })[0] || (v.length > 2 ? communes.filter(function (x) { return sa(x[0]).indexOf(v) === 0; })[0] : null);
    if (c && c[1] != null) {
      var dedans = +c[1] <= r;
      zRep.innerHTML = '<b>' + e(c[0]) + '</b>, à ' + e(c[1]) + ' km ' + e(deVille) + ' : ' + (dedans ? 'dans le rayon.' : 'un peu plus loin que le rayon, demandez quand même.');
      zRep.className = 'z-rep ' + (dedans ? 'oui' : 'peut');
    } else if (c) { zRep.innerHTML = '<b>' + e(c[0]) + '</b> : dans le secteur.'; zRep.className = 'z-rep oui'; }
    else { zRep.innerHTML = 'Pas sur ce plan : demandez, ça se confirme au téléphone.'; zRep.className = 'z-rep peut'; }
  }
  function chercher() {
    var v = sa(zC.value), c = communes.filter(function (x) { return sa(x[0]) === v; })[0] || (v.length > 2 ? communes.filter(function (x) { return sa(x[0]).indexOf(v) === 0; })[0] : null);
    zCherche = c ? communes.indexOf(c) : -1;
    dessinerZone();
  }
  zR.addEventListener('input', dessinerZone);
  zC.addEventListener('input', chercher);
  $$('#zListeV li').forEach(function (li) { li.addEventListener('click', function () { zC.value = communes[+li.getAttribute('data-i')][0]; chercher(); }); });

  /* ---------------- jeu 3 : « Votre projet » ---------------- */
  function puces(id, multi, apres) {
    var box = $('#' + id);
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (multi) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      else $$('button', box).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      if (multi && !$$('[aria-pressed="true"]', box).length) b.setAttribute('aria-pressed', 'true');
      if (apres) apres();
      majBon();
    });
  }
  function choisis(id) { return $$('#' + id + ' [aria-pressed="true"]').map(function (b) { return b.getAttribute('data-v'); }); }
  function choisirTravail(i) { $$('#dTrav button').forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); }); majBon(); }
  puces('dTrav', true); puces('dZone', false, majSurface); puces('dQuand', false);
  var dS = $('#dS'), dSn = $('#dSn'), sPlan = $('#sPlan');
  function majSurface() {
    var s = +dS.value, inconnu = dSn.checked;
    $('#dSv').textContent = inconnu ? '' : (CO.compte ? s : s + ' m²');
    dS.disabled = inconnu;
    if (CO.compte) {
      var n = s, cols = Math.min(n, 8), rows = Math.ceil(n / 8);
      sPlan.innerHTML = '<div class="s-ouv' + (inconnu ? ' inc' : '') + '" style="--c:' + cols + '">' + Array.apply(null, Array(inconnu ? 3 : n)).map(function () { return '<span></span>'; }).join('') + '</div>' +
        '<span class="cote ch"><i></i><b>' + (inconnu ? 'à compter ensemble' : n + ' ouverture' + (n > 1 ? 's' : '')) + '</b></span>';
      sPlan.style.setProperty('--rows', rows);
      return;
    }
    // un rectangle de proportions 3:2 dont l'aire vaut la surface, dessiné à l'échelle du plus grand
    var L = Math.sqrt(s * 1.5), l = s / L, Lm = Math.sqrt(200 * 1.5);
    var w = 30 + 70 * (L / Lm), hh = w / 1.5;
    sPlan.innerHTML = '<div class="s-rect' + (inconnu ? ' inc' : '') + '" style="width:' + w.toFixed(1) + '%;aspect-ratio:3/2"><span class="hach on"></span><b class="s-aire">' + (inconnu ? '? m²' : s + ' m²') + '</b>' +
      '<span class="cote ch"><i></i><b>' + (inconnu ? 'à mesurer' : num(L, 1) + ' m') + '</b></span><span class="cote cd"><i></i><b>' + (inconnu ? '' : num(l, 1) + ' m') + '</b></span></div>';
    void hh;
  }
  dS.addEventListener('input', function () { majSurface(); majBon(); });
  dSn.addEventListener('change', function () { majSurface(); majBon(); });
  ['dN', 'dC'].forEach(function (id) { $('#' + id).addEventListener('input', majBon); });
  if ($('#dA')) $('#dA').addEventListener('change', majBon);
  function texteDemande() {
    var tr = choisis('dTrav'), z = choisis('dZone')[0], q = choisis('dQuand')[0], s = +dS.value, inc = dSn.checked;
    var n = $('#dN').value.trim(), c = $('#dC').value.trim(), aides = $('#dA') && $('#dA').checked;
    var t = 'Bonjour, je souhaite un devis pour : ' + tr.join(', ').toLowerCase() + '. ';
    t += (CO.compte ? 'Quoi : ' + z.toLowerCase() + (inc ? ', le nombre est à voir ensemble. ' : ', ' + s + ' ouverture' + (s > 1 ? 's' : '') + '. ') : 'Où : ' + z.toLowerCase() + (inc ? ', surface à mesurer ensemble. ' : ', environ ' + s + ' m². '));
    t += 'Pour quand : ' + q.toLowerCase() + '. ';
    if (aides) t += 'J’aimerais savoir à quelles aides j’ai droit. ';
    if (c) t += 'J’habite à ' + c + '. ';
    t += n ? n + '.' : '';
    return t.trim();
  }
  function majBon() {
    var t = texteDemande();
    $('#bonM').textContent = t;
    var bs = $('#bSms'), bm = $('#bMail');
    if (bs) bs.href = 'sms:' + smsNum + '?&body=' + encodeURIComponent(t);
    if (bm) bm.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Demande de devis') + '&body=' + encodeURIComponent(t);
  }
  majSurface(); majBon();

  /* ---------------- l'ouverture : le plan se construit, puis la photo se remplit ---------------- */
  function pret() {
    var t0 = performance.now();
    var polices = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    var im = $('.heros .pl img');
    var photo = im ? (im.decode ? im.decode().catch(function () {}) : Promise.resolve()) : Promise.resolve();
    var fini = false;
    return new Promise(function (ok) {
      var go = function () { if (fini) return; fini = true; ok(performance.now() - t0); };
      Promise.all([polices, photo]).then(go);
      setTimeout(go, 2200);
    });
  }
  function ouvrir() {
    routeur();
    ajusterNom();
    var h = $('.heros');
    if (calme || !H.classList.contains('ouverture')) {
      H.classList.remove('ouverture'); H.classList.add('ouvert');
      h.classList.add('construit', 'rempli');
      return;
    }
    if (lenis) lenis.stop();
    // le compteur de la cote du haut mesure le chargement, en millimètres
    var cote = $('.heros .cote.ch b'), vrai = cote ? cote.innerHTML : '';
    var debut = performance.now(), mini = 700, finCompte = false;
    if (cote) cote.innerHTML = '<span class="compte">0 mm</span>';
    var cible = 1200 + (GRAINE % 9) * 40;
    (function compter(t) {
      if (finCompte || !cote) return;
      var k = Math.min(1, (t - debut) / 1300), x = 1 - Math.pow(1 - k, 2);
      cote.firstChild.textContent = Math.round(cible * x).toLocaleString('fr-FR') + ' mm';
      if (k < 1) requestAnimationFrame(compter);
    })(debut);
    requestAnimationFrame(function () { h.classList.add('construit'); });
    pret().then(function (dt) {
      setTimeout(function () {
        h.classList.add('rempli');
        setTimeout(function () { finCompte = true; if (cote) { cote.classList.add('bascule'); setTimeout(function () { cote.innerHTML = vrai; cote.classList.remove('bascule'); }, 220); } }, 380);
        setTimeout(function () {
          H.classList.add('ouvert'); H.classList.remove('ouverture');
          if (lenis) lenis.start();
        }, 520);
      }, Math.max(0, mini - dt) + 100);
    });
  }
  var tRz;
  window.addEventListener('resize', function () { clearTimeout(tRz); tRz = setTimeout(function () { ajusterNom(); if (courante === 'zone') dessinerZone(); if (lenis) lenis.resize(); }, 160); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ouvrir); else ouvrir();
})();
