/* Famille « Garagistes indépendants », DA « Le garage de confiance » (garagistes--confiance, 02/12/2026).
   Toute la maquette est écrite ici à partir de window.FICHE : fonds blancs et gris très clairs, une couleur franche,
   une typographie ronde et solide. L'idée : la transparence. La réparation se suit comme un colis (déposée, diagnostiquée,
   devis validé par vous, réparée, prête) ; la barre de suivi revient partout (ouverture, accueil, changements de page,
   demande de rendez-vous, pied de page). La demande part par SMS, par mail ou par un appel depuis le téléphone du visiteur :
   rien ne part tout seul. Script classique (sans module) : la page s'ouvre aussi depuis le disque en file://.
   Ne lit jamais prefers-reduced-motion : tout bouge toujours, sauf avec ?calme=1 (classe calme sur html). */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var D = document, H = D.documentElement, B = D.body;
  var CALME = H.classList.contains('calme');

  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function min1(s) { s = String(s || ''); return s.charAt(0).toLowerCase() + s.slice(1); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function km(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function telIntl(n) { n = String(n).replace(/[^0-9+]/g, ''); return n.charAt(0) === '0' ? '+33' + n.slice(1) : n; }
  function lisse(t) { return t * t * (3 - 2 * t); }
  // typographie française : espace insécable avant ? ! : ; » et après «, numéros insécables
  function typo(h) { return h.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ').replace(/\b(0\d) (\d\d) (\d\d) (\d\d) (\d\d)\b/g, '$1 $2 $3 $4 $5'); }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var IC = {
    fleche: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    tel: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 2.5 9.9 2l1.8 4.9-2.3 1.6a12 12 0 0 0 6.1 6.1l1.6-2.3 4.9 1.8-.5 3.3c-.2 1.3-1.3 2.1-2.6 2.1C10 19.5 4.5 14 4.5 5.1c0-1.3.8-2.4 2.1-2.6z"/></svg>',
    sms: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 3.5h14A2.5 2.5 0 0 1 21.5 6v9a2.5 2.5 0 0 1-2.5 2.5h-7.2L6.6 21.4c-.6.5-1.6.1-1.6-.8v-3.1A2.5 2.5 0 0 1 2.5 15V6A2.5 2.5 0 0 1 5 3.5z"/></svg>',
    mail: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 4.5h16A2.5 2.5 0 0 1 22.5 7v10a2.5 2.5 0 0 1-2.5 2.5H4A2.5 2.5 0 0 1 1.5 17V7A2.5 2.5 0 0 1 4 4.5zm.6 3.1v.3l7.4 5 7.4-5v-.3L12 12.4z"/></svg>',
    ok: '<svg class="ic ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.4 4.4L19 7.3" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pin: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.8c4.4 0 7.8 3.3 7.8 7.6 0 5.4-6.3 11.6-7 12.3a1.1 1.1 0 0 1-1.6 0c-.7-.7-7-6.9-7-12.3C4.2 5.1 7.6 1.8 12 1.8zm0 4.6a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg>',
    copie: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 2.5h10A2.5 2.5 0 0 1 20.5 5v11h-3V5.5H8zM5 7h9.5A2.5 2.5 0 0 1 17 9.5V20a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 20V9.5A2.5 2.5 0 0 1 5 7z"/></svg>'
  };
  // pictogrammes des symptômes : traits épais, formes pleines, lisibles à 40 px
  var PICTO = {
    voyant: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M14 14h10v4h5l4 4h4v-3h5v14h-5v-3h-3l-5 6H16l-4-5H8v5H4V18h4v5h4v-5h2zm4 8v10h8.8l4.2-5v-3l-2.6-2z"/></svg>',
    freins: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="11" fill="none" stroke="currentColor" stroke-width="4.6"/><path d="M24 17.5v8.5" stroke="currentColor" stroke-width="4.6" stroke-linecap="round"/><circle cx="24" cy="31" r="2.8" fill="currentColor"/><path d="M9.5 12.5a18 18 0 0 0 0 23M38.5 12.5a18 18 0 0 1 0 23" fill="none" stroke="currentColor" stroke-width="4.6" stroke-linecap="round"/></svg>',
    vibration: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="12" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="24" cy="24" r="3.6" fill="currentColor"/><path d="M5 15l3 3-3 3 3 3-3 3 3 3M43 15l-3 3 3 3-3 3 3 3-3 3" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    clim: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"><path d="M24 5v38M7.5 14.5l33 19M7.5 33.5l33-19"/><path d="M18.5 8.5 24 13l5.5-4.5M18.5 39.5 24 35l5.5 4.5M6.5 22l7-1.5-2.2-6.8M41.5 26l-7 1.5 2.2 6.8M11.3 34.3l2.2-6.8-7-1.5M36.7 13.7l-2.2 6.8 7 1.5"/></g></svg>',
    batterie: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M10 11h7v3h14v-3h7v3h4.5A2.5 2.5 0 0 1 45 16.5v20a2.5 2.5 0 0 1-2.5 2.5h-37A2.5 2.5 0 0 1 3 36.5v-20A2.5 2.5 0 0 1 5.5 14H10zm-.5 13v4.4h10V24zm22.6-3.7v3.7h-3.7v4.4h3.7v3.7h4.4v-3.7h3.7V24h-3.7v-3.7z"/></svg>',
    autre: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M24 4c11 0 20 7.6 20 17.4S35 38.8 24 38.8c-1.8 0-3.5-.2-5.1-.6L9.6 44c-1 .6-2.2-.3-1.9-1.4l2-7.2C6.2 32.2 4 27 4 21.4 4 11.6 13 4 24 4zm-.3 23.4a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6zM24 10.6c-4.3 0-7.3 2.6-7.6 6.4h4.8c.3-1.5 1.3-2.4 2.8-2.4 1.6 0 2.7 1 2.7 2.4 0 1.3-.7 2-2.4 3-2.1 1.3-3 2.7-2.8 5.2h4.6c0-1.6.5-2.2 2.2-3.2 2.1-1.3 3.4-3 3.4-5.4 0-3.6-3.3-6-7.7-6z"/></svg>'
  };

  /* ================= IDENTITÉ ================= */
  var NOM = F.nom || 'Votre garage';
  var VILLE = F.ville || '';
  var METIER = F.metier || 'Garage';
  var m0 = METIER.toLowerCase();
  // le métier se lit en une seconde : « Garage », « Mécanique auto », « Pneus et géométrie », avec la ville
  var TYPE = /pneu/.test(m0) && !/garage/.test(m0) ? 'Pneus et géométrie' : /carross/.test(m0) && !/garage|m[ée]cani/.test(m0) ? 'Carrosserie' : /moto/.test(m0) && !/garage|auto/.test(m0) ? 'Garage moto' : /m[ée]cani/.test(m0) && !/garage/.test(m0) ? 'Mécanique auto' : 'Garage';
  var GENRE = /^(general|pneus|carrosserie)$/.test(F.genre) ? F.genre : (TYPE === 'Pneus et géométrie' ? 'pneus' : TYPE === 'Carrosserie' ? 'carrosserie' : 'general');
  var MOBILE = F.mobile || '', FIXE = F.fixe || '', NUM = MOBILE || FIXE;
  var TEL = NUM ? 'tel:' + telIntl(NUM) : '';
  var SMSN = MOBILE ? telIntl(MOBILE) : (/^0[67]/.test(String(FIXE).replace(/\D/g, '')) ? telIntl(FIXE) : '');
  var ADR = F.adresse || '';
  var PRENOM = F.prenom || '';
  var METIER_L = TYPE + (VILLE ? ' à ' + VILLE : '');
  var NOM_A_TYPE = new RegExp(TYPE.split(' ')[0], 'i').test(NOM);

  /* ================= PHOTOS : celles du prospect d'abord, puis Pexels ================= */
  var PH = F.ph || {};
  var PRO = (F.photos || []).slice();
  var PRISES = {};
  function prendrePro(slot, forme) {
    if (!PRO.length) return null;
    var k = 0;
    for (var i = 0; i < PRO.length; i++) {
      var pay = PRO[i].l >= PRO[i].h;
      if ((forme === 'paysage' && pay) || (forme === 'portrait' && !pay)) { k = i; break; }
    }
    var p = PRO.splice(k, 1)[0]; PRISES[slot] = p; return p;
  }
  var DISP = /disp-([abc])/.exec(H.className); DISP = DISP ? DISP[1] : 'a';
  prendrePro('heros', 'paysage');
  if (DISP === 'c') { prendrePro('heros2'); prendrePro('heros3'); }
  var MUR_PRO = PRO.splice(0, 15);
  function src(cle) {
    var p = PRISES[cle];
    if (p) return { f: p.f, pro: true, l: p.l, h: p.h };
    var k = PH[cle] || (cle && /^[a-z]+-\d\d$/.test(cle) ? cle : '');
    return k ? { f: '../_commun/photos/' + k, pro: false } : null;
  }
  function img(cle, cls, alt, tailles, prio) {
    var p = typeof cle === 'object' && cle ? { f: cle.f, pro: true, l: cle.l, h: cle.h } : src(cle);
    if (!p) return '';
    var charge = prio ? ' fetchpriority="high"' : ' loading="lazy"';
    if (p.pro) return '<img class="' + (cls || '') + '" src="' + e(p.f) + '" alt="' + e(alt || 'Photo de ' + NOM) + '"' + charge + ' decoding="async" width="' + (p.l || 1200) + '" height="' + (p.h || 800) + '">';
    return '<img class="' + (cls || '') + '" src="' + p.f + '.webp" srcset="' + p.f + '-800.webp 800w, ' + p.f + '.webp 1600w" sizes="' + (tailles || '100vw') + '" alt="' + e(alt || '') + '"' + charge + ' decoding="async">';
  }
  function illus(cle) { return PRISES[cle] ? '' : '<small class="illus">Photo d’illustration</small>'; }
  // une photo qui se dévoile en volet net (bande de couleur qui passe, puis la photo)
  function volet(cle, cls, alt, tailles, prio) {
    var i = img(cle, 'vo-img', alt, tailles, prio);
    if (!i) return '';
    return '<figure class="volet ' + (cls || '') + '">' + i + illus(cle) + '</figure>';
  }

  /* ================= PRESTATIONS ================= */
  var PREST = {
    entretien: { n: 'Entretien et vidange', c: 'Vidange', tag: 'Entretien courant', re: /entretien|vidange|r[ée]vision|huile|filtre/i,
      t: 'L’huile, les filtres, les niveaux et les points de contrôle prévus par le constructeur. Le carnet est tamponné, la facture détaille tout.',
      v: ['La vidange et le filtre à huile', 'Les filtres à air et d’habitacle', 'Les niveaux, les pneus, l’éclairage'], q: 'Souvent une fois par an, ou tous les 15 000 à 30 000 km : le carnet de la voiture fait foi.' },
    freins: { n: 'Freinage', c: 'Freins', tag: 'Sécurité', re: /frein|plaquette|disque/i,
      t: 'Plaquettes, disques, liquide de frein. Un bruit, une pédale molle, une voiture qui tire d’un côté : on contrôle, on vous montre l’usure.',
      v: ['L’épaisseur des plaquettes', 'L’état des disques', 'Le liquide de frein'], q: 'Au moindre bruit, et à chaque entretien. Le liquide se change souvent tous les 2 ans.' },
    distribution: { n: 'Courroie de distribution', c: 'Distribution', tag: 'À ne pas oublier', re: /distribution|courroie/i,
      t: 'Courroie ou chaîne, galets, pompe à eau. L’échéance est écrite dans le carnet, en kilomètres et en années : la première atteinte compte.',
      v: ['L’échéance prévue pour votre moteur', 'Les galets et la pompe à eau', 'La courroie d’accessoires'], q: 'Selon le moteur, souvent entre 60 000 et 180 000 km, ou au bout de quelques années.' },
    embrayage: { n: 'Embrayage et boîte', c: 'Embrayage', tag: 'Mécanique', re: /embrayage|bo[iî]te|volant moteur/i,
      t: 'Une pédale qui patine, des vitesses qui accrochent, un bruit au débrayage : on essaie la voiture avec vous et on explique.',
      v: ['Le point de patinage', 'Le passage des vitesses', 'Les bruits au débrayage'], q: 'Quand la pédale change, quand ça patine en côte ou que les vitesses accrochent.' },
    diagnostic: { n: 'Diagnostic électronique', c: 'Diagnostic', tag: 'Voyant allumé', re: /diagnos|valise|voyant|[ée]lectroni/i,
      t: 'Un voyant s’allume : la valise lit les codes du calculateur. Ensuite on cherche la cause, pas seulement le code, et on vous l’explique.',
      v: ['Les codes défaut du calculateur', 'Les capteurs concernés', 'Un essai si besoin'], q: 'Dès qu’un voyant reste allumé, ou si la voiture change de comportement.' },
    climatisation: { n: 'Climatisation', c: 'Clim', tag: 'Confort', re: /clim/i,
      t: 'Recharge, recherche de fuite, filtre d’habitacle : de l’air frais l’été, un pare-brise qui désembue vite l’hiver.',
      v: ['La pression du circuit', 'L’étanchéité', 'Le filtre d’habitacle'], q: 'Quand l’air ne refroidit plus, quand ça sent mauvais, ou avant l’été.' },
    echappement: { n: 'Échappement', c: 'Échappement', tag: 'Mécanique', re: /[ée]chappement|silencieux|catalyseur|\bfap\b|particules/i,
      t: 'Silencieux, catalyseur, filtre à particules : un bruit qui change, une odeur, une fumée, et on regarde sous la voiture.',
      v: ['Les fixations et l’étanchéité', 'Le catalyseur', 'Le filtre à particules'], q: 'Quand le bruit change, ou si un voyant de dépollution s’allume.' },
    amortisseurs: { n: 'Amortisseurs et suspension', c: 'Suspension', tag: 'Sécurité', re: /amorti|suspension|train avant|rotule|silent/i,
      t: 'Une voiture qui flotte, qui tape dans les trous ou use ses pneus de travers : on contrôle les amortisseurs et le train avant.',
      v: ['L’efficacité des amortisseurs', 'Les rotules et silentblocs', 'L’usure des pneus'], q: 'Un contrôle est souvent conseillé vers 80 000 km, ou si la voiture flotte.' },
    batterie: { n: 'Batterie et démarrage', c: 'Batterie', tag: 'Avant l’hiver', re: /batterie|d[ée]marr|alternateur/i,
      t: 'Un démarrage qui peine un matin d’hiver : on teste la batterie, l’alternateur et le démarreur avant la panne.',
      v: ['La batterie, au testeur', 'La charge de l’alternateur', 'Le démarreur'], q: 'Une batterie dure souvent 4 à 6 ans. Au premier démarrage difficile.' },
    'controle-technique': { n: 'Préparation au contrôle technique', c: 'Pré-contrôle', tag: 'Avant le jour J', re: /contr[ôo]le technique|\bct\b|pr[ée].?contr/i,
      t: 'On passe en revue les points du contrôle avant le rendez-vous : éclairage, freins, pneus, fuites, essuie-glaces.',
      v: ['L’éclairage et la signalisation', 'Le freinage et les pneus', 'Les fuites et la pollution'], q: 'Avant les 4 ans de la voiture, puis tous les 2 ans.' },
    utilitaires: { n: 'Véhicules utilitaires', c: 'Utilitaires', tag: 'Pros', re: /utilitaire|fourgon|camionnette/i,
      t: 'Fourgons et utilitaires légers : l’entretien d’un outil de travail, qui doit reprendre la route vite.',
      v: ['L’entretien complet', 'Le freinage chargé', 'Les pneus utilitaires'], q: 'Selon le kilométrage : un utilitaire roule souvent beaucoup.' },
    motos: { n: 'Motos et scooters', c: 'Motos', tag: 'Deux-roues', re: /moto|scooter|deux.roues/i,
      t: 'Révision, pneus, freins, kit chaîne : les deux-roues passent aussi à l’atelier.',
      v: ['La révision', 'Le kit chaîne', 'Les freins et les pneus'], q: 'Avant la saison, et selon le carnet.' },
    pneus: { n: 'Pneus', c: 'Pneus', tag: 'Sécurité', re: /pneu|montage|[ée]quilibrage|jante|valve/i,
      t: 'Montage, équilibrage, valves, pneus été, hiver ou quatre saisons. On vous dit ce qui s’use et à quelle vitesse.',
      v: ['La profondeur des sculptures', 'La pression et les valves', 'L’équilibrage'], q: '1,6 mm de sculpture au minimum légal ; on conseille souvent de changer avant.' },
    geometrie: { n: 'Géométrie et parallélisme', c: 'Géométrie', tag: 'Tenue de route', re: /g[ée]om[ée]trie|parall[ée]lisme|alignement/i,
      t: 'Une voiture qui tire, un volant de travers, des pneus usés d’un seul côté : on règle le parallélisme au banc.',
      v: ['Le parallélisme', 'Le carrossage', 'Le volant droit'], q: 'Après un choc de trottoir, ou avec des pneus neufs.' },
    carrosserie: { n: 'Carrosserie', c: 'Carrosserie', tag: 'Après un choc', re: /carross|t[ôo]lerie|d[ée]bossel/i,
      t: 'Un choc, une rayure, une portière enfoncée : on redresse ou on remplace, et la ligne de la voiture revient.',
      v: ['L’étendue du choc', 'Redresser ou remplacer', 'Les éléments voisins'], q: 'Avec votre assurance : vous choisissez votre réparateur.' },
    peinture: { n: 'Peinture', c: 'Peinture', tag: 'Finition', re: /peinture|vernis|teinte/i,
      t: 'La teinte d’origine retrouvée, raccordée aux éléments voisins, puis vernie. D’une retouche à l’élément complet.',
      v: ['Le code teinte de la voiture', 'Le raccord avec les voisins', 'Le vernis'], q: 'Après un choc, ou quand le vernis s’en va.' },
    'pare-brise': { n: 'Pare-brise et vitrage', c: 'Pare-brise', tag: 'Visibilité', re: /pare.?brise|vitrage|vitre|optique/i,
      t: 'Un petit impact se répare souvent s’il est hors du champ de vision du conducteur ; sinon, on remplace le pare-brise.',
      v: ['La taille de l’impact', 'Sa place sur le pare-brise', 'Les balais d’essuie-glace'], q: 'Vite : un impact grandit avec le froid et les vibrations.' }
  };
  var ORDRE_P = ['entretien', 'freins', 'pneus', 'geometrie', 'distribution', 'embrayage', 'diagnostic', 'climatisation', 'amortisseurs', 'echappement', 'batterie', 'controle-technique', 'carrosserie', 'peinture', 'pare-brise', 'utilitaires', 'motos'];
  var KEYS = [], LIBRES = [];
  var AT = { devis: !!F.devis_gratuit, pret: !!F.pret_vehicule, depannage: !!F.depannage };
  function ajouterK(k) { if (KEYS.indexOf(k) < 0) KEYS.push(k); }
  [].concat(F.prestations || [], F.specialites || []).forEach(function (x) {
    var s = String(x || '').trim(), k = s.toLowerCase();
    if (!s) return;
    if (PREST[k]) { ajouterK(k); return; }
    if (/devis/.test(k) && /gratuit/.test(k)) { AT.devis = true; return; }
    if (/pr[eê]t|courtoisie/.test(k)) { AT.pret = true; return; }
    if (/d[ée]pann|remorqu/.test(k)) { AT.depannage = true; return; }
    for (var c in PREST) if (PREST[c].re.test(s)) { ajouterK(c); return; }
    LIBRES.push(maj(s));
  });
  var DEFAUT = !KEYS.length;
  if (DEFAUT) KEYS = ['entretien', 'freins', 'pneus', 'distribution', 'diagnostic', 'climatisation', 'batterie'];
  KEYS.sort(function (a, b) { return ORDRE_P.indexOf(a) - ORDRE_P.indexOf(b); });
  if (GENRE === 'pneus') KEYS.sort(function (a, b) { return (/pneus|geometrie/.test(a) ? 0 : 1) - (/pneus|geometrie/.test(b) ? 0 : 1); });
  if (GENRE === 'carrosserie') KEYS.sort(function (a, b) { return (/carrosserie|peinture|pare-brise/.test(a) ? 0 : 1) - (/carrosserie|peinture|pare-brise/.test(b) ? 0 : 1); });
  var COURTS = KEYS.slice(0, 4).map(function (k) { return min1(PREST[k].c); });
  var LIGNE_P = maj(COURTS.slice(0, -1).join(', ') + (COURTS.length > 1 ? ' et ' : '') + COURTS[COURTS.length - 1]);

  /* ================= HORAIRES ================= */
  var JOURS = [['lun', 'Lundi'], ['mar', 'Mardi'], ['mer', 'Mercredi'], ['jeu', 'Jeudi'], ['ven', 'Vendredi'], ['sam', 'Samedi'], ['dim', 'Dimanche']];
  function plages(s) {
    var out = [];
    String(s || '').replace(/(\d{1,2})\s*[h:]\s*(\d{2})?\s*(?:-|à|a)\s*(\d{1,2})\s*[h:]?\s*(\d{2})?/g, function (_, a, b, c, d) { out.push([+a * 60 + (+b || 0), +c * 60 + (+d || 0)]); });
    return out;
  }
  function hm(mn) { var h = Math.floor(mn / 60), m = mn % 60; return h + ':' + (m < 10 ? '0' : '') + m; }
  var HOR = null;
  if (F.horaires && typeof F.horaires === 'object') {
    HOR = {};
    JOURS.forEach(function (j) { HOR[j[0]] = plages(F.horaires[j[0]]); });
    if (!JOURS.some(function (j) { return HOR[j[0]].length; })) HOR = null;
  }
  function statut() {
    if (!HOR) return null;
    var n = new Date(), jd = (n.getDay() + 6) % 7, mn = n.getHours() * 60 + n.getMinutes();
    var auj = HOR[JOURS[jd][0]];
    for (var i = 0; i < auj.length; i++) if (mn >= auj[i][0] && mn < auj[i][1]) return { ouvert: true, txt: 'Ouvert', sous: 'ferme à ' + hm(auj[i][1]) };
    for (var d = 0; d < 8; d++) {
      var jj = (jd + d) % 7, pl = HOR[JOURS[jj][0]];
      for (var k = 0; k < pl.length; k++) if (d > 0 || pl[k][0] > mn) return { ouvert: false, txt: 'Fermé', sous: 'ouvre ' + (d === 0 ? 'à ' : d === 1 ? 'demain à ' : min1(JOURS[jj][1]) + ' à ') + hm(pl[k][0]) };
    }
    return { ouvert: false, txt: 'Fermé', sous: '' };
  }
  var ST = statut();
  var JOURS_RDV = HOR ? JOURS.filter(function (j) { return HOR[j[0]].length; }) : JOURS.slice(0, 6);

  /* ================= LE SUIVI (l'idée de la famille) ================= */
  var ETAPES = [
    { k: 'deposee', n: 'Déposée', t: 'Vous déposez la voiture', ph: 's1',
      x: 'Vous nous laissez la voiture et les clés. On note avec vous ce que vous avez remarqué, le kilométrage, et le meilleur moment pour vous appeler.' },
    { k: 'diag', n: 'Diagnostiquée', t: 'On cherche la cause', ph: 's2',
      x: 'On regarde, on essaie, on mesure. Puis on vous appelle pour vous expliquer ce qu’on a trouvé, avec des mots simples.' },
    { k: 'devis', n: 'Devis validé par vous', c: 'Validé', t: 'Vous décidez', ph: 's3',
      x: 'Vous recevez le devis : ce qui presse, ce qui peut attendre. Les travaux commencent quand vous avez dit oui.' },
    { k: 'reparee', n: 'Réparée', t: 'On répare', ph: 's4',
      x: 'On fait ce qui a été validé. Si on découvre autre chose en cours de route, on vous rappelle avant d’y toucher.' },
    { k: 'prete', n: 'Prête', t: 'Vous la récupérez', ph: 's5',
      x: 'On vous prévient. On vous montre ce qui a été fait, les pièces changées si vous voulez les voir, et on vous rend les clés.' }
  ];
  // au téléphone, les étiquettes longues passent en version courte
  var COURT = { 'Diagnostiquée': 'Diagnostic', 'Devis validé par vous': 'Validé', 'Votre voiture': 'Voiture', 'Votre demande': 'Demande', 'Le rendez-vous': 'Rendez-vous' };
  // une barre de suivi (points pleins, piste épaisse) réutilisée partout ; n = nombre d'étapes faites
  function barre(cls, n, etiquettes, noms) {
    noms = noms || ETAPES.map(function (s) { return s.c || s.n; });
    return '<div class="barre ' + (cls || '') + '" style="--n:' + noms.length + '"><div class="b-piste" aria-hidden="true"><i class="b-plein"></i></div><ol>' + noms.map(function (s, i) {
      return '<li class="' + (i < (n || 0) ? 'fait' : '') + '"><span class="b-pt" aria-hidden="true">' + IC.ok + '</span>' + (etiquettes === false ? '<span class="vh">' + e(s) + '</span>' : COURT[s] ? '<span class="b-et"><span class="b-l">' + e(s) + '</span><span class="b-c" aria-hidden="true">' + e(COURT[s]) + '</span></span>' : '<span class="b-et">' + e(s) + '</span>') + '</li>';
    }).join('') + '</ol></div>';
  }

  /* ================= SYMPTÔMES ================= */
  var SYMP = [
    { k: 'voyant', n: 'Un voyant moteur', court: 'voyant moteur allumé', u: 'À regarder sans tarder', ph: 'sy-voyant', p: 'diagnostic',
      v: ['La lecture des codes du calculateur, à la valise', 'Ce qui se passe au ralenti et en roulant', 'Les capteurs, l’allumage ou l’injection, selon le code', 'Le résultat, expliqué avant toute réparation'],
      c: 'Orange et fixe : en général, vous pouvez rouler prudemment jusqu’au garage. Rouge ou clignotant : arrêtez-vous dès que possible et appelez.' },
    { k: 'freins', n: 'Un bruit au freinage', court: 'bruit au freinage', u: 'Sécurité : venez vite', ph: 'sy-freins', p: 'freins',
      v: ['L’épaisseur des plaquettes', 'L’état des disques : rayures, voile', 'Le niveau et l’âge du liquide de frein', 'Les étriers et les flexibles'],
      c: 'Un grincement aigu signale souvent des plaquettes en fin de vie. Un frottement métallique, c’est plus pressé.' },
    { k: 'vibration', n: 'Ça vibre en roulant', court: 'vibrations en roulant', u: 'À contrôler', ph: 'sy-vibration', p: 'pneus',
      v: ['L’équilibrage des roues', 'L’usure et la pression des pneus', 'Le parallélisme', 'Les rotules, silentblocs et amortisseurs'],
      c: 'Ça vibre dans le volant à une certaine vitesse ? C’est souvent l’équilibrage. Ça vibre au freinage ? Plutôt les disques.' },
    { k: 'clim', n: 'La clim ne refroidit plus', court: 'clim qui ne refroidit plus', u: 'Confort', ph: 'sy-clim', p: 'climatisation',
      v: ['La pression et la charge du circuit', 'L’étanchéité, pour trouver une éventuelle fuite', 'Le filtre d’habitacle', 'Le compresseur et le ventilateur'],
      c: 'Une clim perd un peu de gaz chaque année. Le contrôle dit si une recharge suffit ou s’il y a une fuite à réparer.' },
    { k: 'batterie', n: 'Elle démarre mal', court: 'démarrage difficile', u: 'Avant la panne', ph: 'sy-batterie', p: 'batterie',
      v: ['La batterie, au testeur', 'La charge de l’alternateur', 'Le démarreur', 'Les cosses et la masse'],
      c: 'Le froid fatigue les batteries : un démarrage qui peine un matin d’hiver est souvent le premier signe. Une batterie dure souvent 4 à 6 ans.' },
    { k: 'autre', n: 'Autre chose', court: 'autre souci', u: 'On regarde ensemble', ph: 'sy-autre', p: '',
      v: ['Ce que vous avez remarqué : quand, comment, depuis quand', 'Un essai sur route, avec vous si besoin', 'Le diagnostic, puis l’explication'],
      c: 'Un bruit, une odeur, une fumée, une voiture qui tire : décrivez-le avec vos mots, même approximatifs. Ça aide beaucoup.' }
  ];

  /* ================= PAGES ================= */
  var PAGES = [['accueil', 'Accueil'], ['reparations', 'Réparations'], ['entretien', 'Entretien'], ['rendez-vous', 'Rendez-vous'], ['venir', 'Nous trouver']];
  var IDS = PAGES.map(function (p) { return p[0]; });
  var NOMS = {}; PAGES.forEach(function (p) { NOMS[p[0]] = p[1]; });

  /* ================= CONSTRUCTION ================= */
  function lien(id, txt, cls, extra) { return '<a class="btn ' + (cls || '') + '" href="#' + id + '"' + (extra || '') + '>' + txt + IC.fleche + '</a>'; }
  function boutonTel(cls) { return NUM ? '<a class="btn ' + (cls || 'clair') + '" href="' + TEL + '">' + IC.tel + '<span>' + e(NUM) + '</span></a>' : ''; }
  function kick(t, cls) { return '<p class="kick ap ' + (cls || '') + '">' + t + '</p>'; }
  // titre découpé en mots (chaque mot monte de derrière un cache), jamais coupé au milieu
  function titre(tag, txt, cls, html) {
    var mots = String(txt).replace(/ ([?!:;»])/g, ' $1').split(/ +/);
    return '<' + tag + ' class="tt ' + (cls || '') + '" aria-label="' + e(txt) + '"><span aria-hidden="true">' + mots.map(function (m, i) {
      return '<span class="mot"><span style="--i:' + i + '">' + (html && html[i] ? html[i] : e(m)) + '</span></span>';
    }).join(' ') + '</span></' + tag + '>';
  }
  function nomMots(cls) { return '<span class="' + (cls || '') + '">' + NOM.split(/\s+/).map(function (m) { return '<span class="mot">' + e(m) + '</span>'; }).join(' ') + '</span>'; }
  var INITIALE = (NOM.replace(/^(garage|pneus|carrosserie|m[ée]canique|auto)\s+(de\s+la\s+|du\s+|des\s+|de\s+l’|de\s+)?/i, '').charAt(0) || NOM.charAt(0)).toUpperCase();

  /* ---------- bandeau de l'aperçu (hors du faux site) et en-tête ---------- */
  var apercu = '<div class="apercu"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura">' + SCEAU + '<span>Kazura</span></a><p>Aperçu préparé pour ' + e(NOM) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p></div>';
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '">' + p[1] + '</a>'; }).join('');
  var tete = '<header class="tete"><div class="tete-l">' +
    '<a class="marque" href="#accueil" data-p="accueil"><span class="m-ini" aria-hidden="true">' + e(INITIALE) + '</span><span class="m-txt"><b>' + e(NOM) + '</b><small>' + e(METIER_L) + '</small></span></a>' +
    '<nav class="nav" aria-label="Pages">' + nav + '</nav>' +
    '<div class="tete-d">' + (NUM ? '<a class="t-tel" href="' + TEL + '" aria-label="Appeler le ' + e(NUM) + '">' + IC.tel + '<span>' + e(NUM) + '</span></a>' : '') +
    '<a class="btn t-rdv" href="#rendez-vous" data-p="rendez-vous">Rendez-vous</a>' +
    '<button class="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="Ouvrir le menu"><i></i><i></i></button></div></div></header>' +
    '<div class="menu" id="menu" hidden><nav aria-label="Menu">' + PAGES.map(function (p, i) {
      return '<a href="#' + p[0] + '" data-p="' + p[0] + '" style="--i:' + i + '"><span class="mn-pt" aria-hidden="true">' + (i + 1) + '</span><span>' + p[1] + '</span></a>';
    }).join('') + '</nav>' + (NUM ? '<a class="btn plein mn-tel" href="' + TEL + '">' + IC.tel + '<span>' + e(NUM) + '</span></a>' : '') + '</div>';

  /* ---------- ACCUEIL ---------- */
  var statutPill = ST ? '<p class="statut ' + (ST.ouvert ? 'ouvert' : 'fer') + '"><i aria-hidden="true"></i><b>' + ST.txt + '</b>' + (ST.sous ? '<span>, ' + ST.sous + '</span>' : '') + '</p>' : '';
  var LEAD = LIGNE_P + ' : on vous explique, vous décidez.';
  var promesse = '<p class="promesse ap"><span class="pr-ok" aria-hidden="true">' + IC.ok + '</span>Rien n’est fait sans votre accord.</p>';
  var suiviMini = '<div class="smini ap" aria-label="Exemple de suivi d’une réparation"><div class="sm-h"><span class="sm-t">Votre voiture</span><span class="sm-ex">Exemple de suivi</span></div>' +
    '<p class="sm-etat" aria-live="off"><span id="sm-etat">Déposée</span></p>' + barre('sm-b', 1, false) + '</div>';
  var hTxt = statutPill + '<p class="h-metier">' + e(METIER_L) + '</p><h1 class="h-nom">' + nomMots() + '</h1>' +
    '<p class="h-lead">' + e(LEAD) + '</p><div class="h-btns">' + lien('rendez-vous', 'Prendre rendez-vous', 'plein') + boutonTel() + '</div>';
  var heros;
  if (DISP === 'b') {
    heros = '<section class="heros h-b" aria-label="' + e(NOM) + '"><div class="hb-photo">' + volet('heros', 'h-photo', 'L’atelier', '100vw', true) + '</div>' +
      '<div class="hb-bas"><div class="h-txt">' + hTxt + '</div><div class="hb-d">' + promesse + suiviMini + '</div></div></section>';
  } else if (DISP === 'c') {
    heros = '<section class="heros h-c" aria-label="' + e(NOM) + '"><div class="h-txt">' + hTxt + '</div>' +
      '<div class="hc-trio">' + ['heros', 'heros2', 'heros3'].map(function (k, i) {
        return '<div class="hc-p" style="--k:' + i + '">' + volet(k, 'h-photo', '', '(max-width: 900px) 100vw, 33vw', i === 0) + '</div>';
      }).join('') + '</div>' + barre('hc-barre', 0, true, ['Déposée', 'Réparée', 'Prête']) + '</section>';
  } else {
    heros = '<section class="heros h-a" aria-label="' + e(NOM) + '"><div class="h-txt">' + hTxt + promesse + '</div>' +
      '<div class="ha-vis">' + volet('heros', 'h-photo', 'L’atelier', '(max-width: 900px) 100vw, 55vw', true) + suiviMini + '</div></section>';
  }

  var suivi = '<section class="suivi" id="suivi" aria-label="Comment se passe une réparation"><div class="sv-colle">' +
    '<div class="sv-tete">' + kick('Votre voiture chez nous') + titre('h2', 'Suivie étape par étape, comme un colis.', 'sv-titre') +
    '<p class="sv-chapo ap">Cinq étapes, et vous savez toujours où en est votre voiture.</p></div>' +
    '<div class="sv-corps">' + barre('sv-barre', 0, true, ETAPES.map(function (s) { return s.n; })) +
    '<div class="sv-scenes">' + ETAPES.map(function (s, i) {
      return '<article class="sv-p" data-i="' + i + '"><div class="sv-ph">' + volet(s.ph, '', s.t, '(max-width: 900px) 100vw, 40vw') + '</div>' +
        '<div class="sv-tx"><p class="sv-etat"><span class="sv-pt" aria-hidden="true">' + IC.ok + '</span><span class="sv-st" data-st="' + i + '">Étape ' + (i + 1) + ' sur 5</span></p>' +
        '<h3>' + e(s.n) + '</h3><p class="sv-sous">' + e(s.t) + '</p><p>' + e(s.x) + '</p></div></article>';
    }).join('') + '</div></div></div></section>';

  var accord = '<section class="accord bloc"><div class="ac-g"><div class="ac-gros">' + titre('h2', 'Rien n’est fait sans votre accord.', 'ac-titre') +
    '<p class="ac-sous ap">C’est notre façon de travailler : on vous appelle, on explique, vous décidez.</p></div>' +
    '<ul class="ac-l">' + [['Le devis avant les travaux', 'Ce qui presse et ce qui peut attendre, écrit noir sur blanc.'],
      ['Un imprévu ? On vous appelle d’abord', 'On ne touche pas à ce que vous n’avez pas validé.'],
      ['Les pièces changées, on vous les montre', 'Vous voyez l’usure de vos yeux, si vous le souhaitez.']].map(function (x, i) {
      return '<li class="ap" style="--d:' + i + '"><span class="ac-ok" aria-hidden="true">' + IC.ok + '</span><div><b>' + x[0] + '</b><span>' + x[1] + '</span></div></li>';
    }).join('') + '</ul></div></section>';

  var symp = '<section class="symp bloc" id="symptomes" aria-label="Un bruit, un voyant ?"><div class="sy-g"><div class="sy-choix">' +
    kick('Diagnostic') + titre('h2', 'Un bruit, un voyant ?', 'sy-titre') + '<p class="sy-chapo ap">Choisissez ce que vous remarquez : voici ce qu’on vérifiera.</p>' +
    '<div class="sy-btns" role="tablist" aria-label="Ce que vous remarquez">' + SYMP.map(function (s, i) {
      return '<button type="button" class="sy-b" role="tab" id="sy-t' + i + '" aria-controls="sy-res" aria-selected="' + (i ? 'false' : 'true') + '" tabindex="' + (i ? -1 : 0) + '" data-i="' + i + '">' + PICTO[s.k] + '<span>' + e(s.n) + '</span></button>';
    }).join('') + '</div></div>' +
    '<div class="sy-res" id="sy-res" role="tabpanel" aria-live="polite"></div></div></section>';

  var tuiles = MUR_PRO.map(function (p) { return { pro: p }; });
  (PH.mur || []).forEach(function (k) { tuiles.push({ k: k }); });
  tuiles = tuiles.slice(0, 15);
  var mur = '<section class="mur bloc" aria-label="L’atelier"><div class="mu-t">' + kick(MUR_PRO.length ? 'Chez ' + e(NOM) : 'À l’atelier') + titre('h2', 'Un atelier propre, des outils rangés.', 'mu-titre') +
    (MUR_PRO.length ? '' : '<p class="mu-note ap">Photos d’illustration : ici, les photos de votre atelier.</p>') + '</div>' +
    '<div class="mu-g n' + Math.min(tuiles.length, 9) + '">' + tuiles.map(function (t, i) {
      var c = t.pro ? img(t.pro, 'vo-img', 'Photo de ' + NOM, '(max-width: 900px) 50vw, 33vw') : img(t.k, 'vo-img', '', '(max-width: 900px) 50vw, 33vw');
      return '<figure class="volet mu-p" style="--d:' + (i % 4) + '">' + c + '</figure>';
    }).join('') + '</div></section>';

  var desc = F.description ? '<blockquote class="mot-q ap"><p>« ' + e(F.description) + ' »</p></blockquote>' :
    '<div class="mot-q vide ap"><p>' + ici('Ici, quelques mots de vous : depuis quand vous êtes là, comment vous travaillez, ce qui compte pour vous.') + '</p></div>';
  var motGarage = '<section class="lemot bloc"><div class="mot-g"><div class="mot-m"><span class="mot-ini" aria-hidden="true">' + e(INITIALE) + '</span></div><div>' + kick('Le mot du garage') + desc +
    '<p class="mot-sig ap">' + (PRENOM ? '<b>' + e(PRENOM) + '</b>, ' : '') + e(NOM) + (F.creation ? '<span>, depuis ' + e(F.creation) + '</span>' : '') + '</p>' +
    '<ul class="mot-f ap">' + [AT.devis ? 'Devis gratuit' : '', AT.pret ? 'Véhicule de prêt' : '', AT.depannage ? 'Dépannage' : '', F.creation ? 'Depuis ' + F.creation : '', VILLE ? 'À ' + VILLE : ''].filter(Boolean).map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul></div></div></section>';

  function bande(titreB, sous) {
    return '<section class="bande"><div class="bd-g"><div>' + titre('h2', titreB, 'bd-titre') + '<p class="ap">' + sous + '</p></div>' +
      '<div class="bd-d">' + barre('bd-barre', 1, true, ['Votre demande', 'Notre appel', 'Le rendez-vous']) +
      '<div class="bd-btns">' + lien('rendez-vous', 'Préparer ma demande', 'blanc') + boutonTel('creux-b') + '</div></div></div></section>';
  }

  function pageAccueil() {
    return heros + suivi + accord + symp + mur + motGarage + bande('Votre voiture a besoin de nous ?', 'Écrivez-nous ce qui se passe : on vous rappelle, et on vous dit quand venir.');
  }

  /* ---------- RÉPARATIONS ---------- */
  var REP = KEYS.map(function (k) { return { k: k, n: PREST[k].n, tag: PREST[k].tag, t: PREST[k].t, v: PREST[k].v, q: PREST[k].q, ph: 'p-' + k }; });
  LIBRES.slice(0, 4).forEach(function (s, i) { REP.push({ k: '', n: s, tag: 'Sur demande', t: ici('Ici, quelques mots sur cette prestation.'), v: [], q: '', ph: 'p-libre' + (i % 2) }); });
  function enTete(titreP, kickP, chapo, cote) {
    return '<section class="ptete"><div class="pt-g"><div>' + kick(titreP) + titre('h1', kickP, 'pt-titre') /* 10/12 : le volet affiche déjà le nom de l'onglet en grand, le titre dit autre chose */ + '<p class="pt-chapo ap">' + chapo + '</p></div>' + (cote || '') + '</div></section>';
  }
  function pageRep() {
    var cote = '<ul class="pt-chiffres ap"><li><b>' + REP.length + '</b><span>prestations</span></li><li><b>1</b><span>devis avant les travaux</span></li><li><b>0</b><span>travaux sans votre accord</span></li></ul>';
    var liste = '<section class="rep bloc"><div class="rp-g"><div class="rp-l" role="tablist" aria-label="Prestations" aria-orientation="vertical">' + REP.map(function (r, i) {
      return '<button type="button" class="rp-b" role="tab" id="rp-t' + i + '" aria-controls="rp-d' + i + '" aria-selected="' + (i ? 'false' : 'true') + '" tabindex="' + (i ? -1 : 0) + '" data-i="' + i + '">' +
        '<span class="rp-n">' + e(r.n) + '</span><span class="rp-tag">' + e(r.tag) + '</span>' + IC.fleche + '</button>';
    }).join('') + (DEFAUT ? '<p class="rp-note">Prestations courantes, à confirmer avec vous.</p>' : '') + '</div>' +
      '<div class="rp-det">' + REP.map(function (r, i) {
        return '<div class="rp-d" id="rp-d' + i + '" role="tabpanel" aria-labelledby="rp-t' + i + '"' + (i ? ' hidden' : '') + '><div class="rp-ph">' + volet(r.ph, '', r.n, '(max-width: 900px) 100vw, 45vw') + '</div>' +
          '<div class="rp-c"><p class="rp-tag2">' + e(r.tag) + '</p><h3>' + e(r.n) + '</h3><p class="rp-t">' + (r.k ? e(r.t) : r.t) + '</p>' +
          (r.v.length ? '<p class="rp-st">Ce qu’on vérifie</p><ul class="rp-v">' + r.v.map(function (v) { return '<li>' + IC.ok + '<span>' + e(v) + '</span></li>'; }).join('') + '</ul>' : '') +
          (r.q ? '<p class="rp-q"><b>Quand y penser</b>' + e(r.q) + '</p>' : '') +
          '<div class="rp-bas"><p class="rp-prix">' + ici('Ici, votre prix') + '</p><a class="btn plein" href="#rendez-vous" data-ajoute="' + e(r.k ? PREST[r.k].c : r.n) + '">Ajouter à ma demande' + IC.fleche + '</a></div></div></div>';
      }).join('') + '</div></div></section>';
    var devis = '<section class="devis bloc"><div class="dv-g"><div class="dv-t">' + kick('Le devis') + titre('h2', 'Ligne par ligne, et c’est vous qui cochez.', 'dv-titre') +
      '<p class="ap">Un exemple de devis tel qu’on le présente : ce qui presse, ce qui peut attendre. Vous choisissez ce qui est fait maintenant, le reste attendra votre feu vert.</p>' +
      (AT.devis ? '<p class="dv-gratuit ap">' + IC.ok + 'Le devis est gratuit.</p>' : '') + '</div>' +
      '<div class="dv-papier ap" aria-label="Exemple de devis"><div class="dv-h"><div><b>Devis</b><span>' + e(NOM) + '</span></div><span class="dv-ex">Exemple</span></div>' +
      '<ul class="dv-l">' + [['urgent', 'Urgent', 'Plaquettes de frein avant', true], ['prevoir', 'À prévoir', 'Vidange et filtre à huile', true], ['attendre', 'Peut attendre', 'Balais d’essuie-glace', false]].map(function (l, i) {
        return '<li class="dv-li ' + l[0] + '"><span class="dv-tag">' + l[1] + '</span><span class="dv-n">' + l[2] + '</span><span class="dv-p">' + ici('Ici, le prix') + '</span>' +
          '<button type="button" class="dv-c" aria-pressed="' + (l[3] ? 'true' : 'false') + '" data-i="' + i + '"><span class="dv-cc" aria-hidden="true">' + IC.ok + '</span><span>Je valide</span></button></li>';
      }).join('') + '</ul><div class="dv-pied"><p id="dv-txt">2 lignes validées sur 3.</p><p class="dv-tampon" aria-hidden="true">Validé par vous</p></div></div></div></section>';
    var carro = KEYS.some(function (k) { return /carrosserie|peinture|pare-brise/.test(k); });
    var garantie = '<section class="garantie bloc"><div class="ga-g"><div class="ga-ph">' + volet('ga', '', 'Le carnet d’entretien', '(max-width: 900px) 100vw, 40vw') + '</div><div>' + kick('Bon à savoir') +
      titre('h2', 'Votre garantie constructeur reste valable.', 'ga-titre') +
      '<p class="ap">L’entretien peut être fait dans le garage de votre choix, tant qu’il suit le programme prévu par le constructeur. Le carnet est tamponné, la facture détaille les pièces et les opérations.</p>' +
      (carro ? '<p class="ap"><b>Après un sinistre</b>, c’est pareil : vous choisissez votre réparateur, même si l’assurance en propose un.</p>' : '') + '</div></div></section>';
    return enTete('Réparations', 'Ce qu’on fait à l’atelier', 'Choisissez une prestation : ce qu’on vérifie, quand y penser, et votre demande se prépare.', cote) + liste + devis + garantie +
      bande('Un devis, une question ?', 'Dites-nous ce que vous voulez faire : on vous rappelle avec un devis clair.');
  }

  /* ---------- ENTRETIEN ---------- */
  var REPERES = [
    { km: 15000, n: 'Vidange et filtre à huile', q: 'souvent tous les 15 000 à 30 000 km, ou une fois par an' },
    { km: 30000, n: 'Filtres à air et d’habitacle', q: 'souvent tous les 30 000 km, ou une fois par an' },
    { km: 40000, n: 'Plaquettes de frein', q: 'à contrôler à chaque passage, l’usure dépend de la conduite' },
    { km: 50000, n: 'Pneus avant', q: 'souvent entre 30 000 et 60 000 km, selon la conduite' },
    { km: 80000, n: 'Amortisseurs', q: 'un contrôle est souvent conseillé vers 80 000 km' },
    { km: 100000, n: 'Disques de frein', q: 'souvent tous les deux jeux de plaquettes' },
    { km: 120000, n: 'Courroie de distribution', q: 'selon le moteur, souvent entre 60 000 et 180 000 km' },
    { km: 150000, n: 'Embrayage', q: 'selon la conduite : ville, côtes, remorque' }
  ];
  var KM_MAX = 160000;
  function rouleaux(id, n, val) {
    var s = String(val || 0); while (s.length < n) s = '0' + s;
    return '<span class="rl" id="' + id + '" aria-hidden="true">' + s.split('').map(function (c) {
      return '<span class="rl-c" data-c="' + c + '"><span class="rl-r" style="transform:translateY(' + (-10 * +c) + '%)">' + '0123456789'.split('').map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</span></span>';
    }).join('') + '</span>';
  }
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  function saison() {
    var m = new Date().getMonth();
    if (m === 11 || m <= 1) return { t: 'L’hiver', ph: 'sa-hiver', l: ['La batterie, qui peine dans le froid', 'Les pneus hiver ou quatre saisons', 'Les balais d’essuie-glace et le lave-glace', 'L’éclairage, quand les jours sont courts', 'Le liquide de refroidissement'] };
    if (m <= 4) return { t: 'Le printemps', ph: 'sa-printemps', l: ['La clim, avant les premières chaleurs', 'Le retour aux pneus été', 'Les balais d’essuie-glace, usés par l’hiver', 'Le dessous de caisse, après le sel'] };
    if (m <= 7) return { t: 'Avant les vacances', ph: 'sa-ete', l: ['La pression des pneus, voiture chargée', 'La clim et le filtre d’habitacle', 'Les freins et les niveaux', 'L’éclairage, pour rouler de nuit'] };
    return { t: 'Avant l’hiver', ph: 'sa-automne', l: ['La batterie, avant les premiers froids', 'Les pneus hiver ou quatre saisons', 'L’éclairage et les essuie-glaces', 'Le liquide de refroidissement'] };
  }
  function pageEnt() {
    var SA = saison(), mois = MOIS[new Date().getMonth()];
    var odo = '<section class="odo" aria-label="Les repères d’entretien"><div class="od-colle"><div class="od-g">' +
      '<div class="od-g1">' + kick('Le compteur tourne') + '<h2 class="od-titre">À chaque kilomètre, son entretien.</h2>' +
      '<div class="od-cpt"><div class="od-cadran">' + rouleaux('od-rl', 6, 0) + '<span class="od-u">km</span></div><p class="od-aide">Faites défiler : les kilomètres tournent et les repères s’allument.</p></div></div>' +
      '<ol class="od-l">' + REPERES.map(function (r) {
        return '<li data-km="' + r.km + '"><span class="od-pt" aria-hidden="true">' + IC.ok + '</span><span class="od-km">' + km(r.km) + ' km</span><b>' + e(r.n) + '</b><span class="od-q">' + e(r.q) + '</span></li>';
      }).join('') + '</ol></div><p class="od-note">Repères courants : le carnet d’entretien de votre voiture fait foi.</p></div></section>';
    var monkm = '<section class="monkm bloc"><div class="mk-g"><div>' + kick('Votre voiture') + titre('h2', 'Où en êtes-vous ?', 'mk-titre') +
      '<p class="ap">Tapez le kilométrage de votre voiture : on vous dit quels repères sont passés, et le prochain.</p>' +
      '<label class="mk-champ ap"><span>Kilométrage</span><input id="mk-in" inputmode="numeric" autocomplete="off" placeholder="ex. 85 000" maxlength="7"><b>km</b></label></div>' +
      '<div class="mk-res" aria-live="polite"><div class="mk-col"><p class="mk-h">Repères passés <small>à vérifier dans le carnet</small></p><ul id="mk-passes"><li class="mk-vide">Tapez votre kilométrage.</li></ul></div>' +
      '<div class="mk-col mk-pro"><p class="mk-h">Le prochain</p><p id="mk-prochain" class="mk-prochain">' + ici('Votre prochain repère s’affichera ici') + '</p>' +
      '<p class="mk-dans"><span>dans</span>' + rouleaux('mk-rl', 6, 0) + '<span>km</span></p>' +
      '<a class="btn plein" href="#rendez-vous" id="mk-go" data-ajoute="Révision">Demander une révision' + IC.fleche + '</a></div></div></div></section>';
    var sais = '<section class="saison bloc"><div class="sa-g"><div class="sa-ph">' + volet(SA.ph, '', SA.t, '(max-width: 900px) 100vw, 45vw') + '</div><div>' +
      kick('Nous sommes en ' + mois) + titre('h2', SA.t + ', on pense à :', 'sa-titre') + '<ul class="sa-l">' + SA.l.map(function (x, i) { return '<li class="ap" style="--d:' + i + '">' + IC.ok + '<span>' + e(x) + '</span></li>'; }).join('') + '</ul></div></div></section>';
    var ct = '<section class="ct bloc"><div class="ct-g"><div class="ct-chiffre ap"><b>4</b><span>ans</span></div><div>' + kick('Contrôle technique') +
      titre('h2', 'Le premier avant les 4 ans de la voiture, puis tous les 2 ans.', 'ct-titre') +
      '<p class="ap">Un passage à l’atelier avant le rendez-vous permet de régler l’éclairage, les freins ou les essuie-glaces, et d’éviter bien des contre-visites.</p>' +
      lien('rendez-vous', 'Préparer le contrôle', 'plein', ' data-ajoute="Préparation au contrôle technique"') + '</div></div></section>';
    return enTete('Entretien', 'Pour rouler tranquille', 'Les repères courants, ce qui compte selon la saison, et votre prochaine révision.') + odo + monkm + sais + ct +
      bande('Une révision à prévoir ?', 'Donnez-nous le kilométrage et le modèle : on vous dit ce qui est à faire, avant de faire.');
  }

  /* ---------- RENDEZ-VOUS ---------- */
  var MOTIFS = SYMP.slice(0, 5).map(function (s) { return maj(s.court); }).concat(KEYS.slice(0, 8).map(function (k) { return PREST[k].c; })).concat(LIBRES.slice(0, 2));
  MOTIFS = MOTIFS.filter(function (m, i) { return MOTIFS.indexOf(m) === i; });
  function pageRdv() {
    var ETR = ['Votre voiture', 'Le souci', 'Quand', 'Vous', 'Envoi'];
    var form = '<section class="rdv bloc"><div class="rv-g"><form class="rv-f" id="rv-f" novalidate onsubmit="return false">' +
      barre('rv-barre', 0, true, ETR) +
      '<fieldset class="rv-s"><legend><span class="rv-num">1</span>Votre voiture</legend><div class="rv-2">' +
      '<label class="ch"><span>Marque et modèle</span><input id="rv-voit" autocomplete="off" placeholder="ex. Clio diesel de 2016"></label>' +
      '<label class="ch"><span>Kilométrage <small>(si vous l’avez)</small></span><input id="rv-km" inputmode="numeric" autocomplete="off" placeholder="ex. 85 000"></label></div></fieldset>' +
      '<fieldset class="rv-s"><legend><span class="rv-num">2</span>Ce qui vous amène</legend><div class="puces" id="rv-motifs">' + MOTIFS.map(function (m) {
        return '<button type="button" class="puce" aria-pressed="false" data-v="' + e(m) + '">' + e(m) + '</button>';
      }).join('') + '</div><label class="ch"><span>En quelques mots <small>(facultatif)</small></span><textarea id="rv-mots" rows="2" placeholder="ex. un bruit à l’avant gauche quand je freine"></textarea></label></fieldset>' +
      '<fieldset class="rv-s"><legend><span class="rv-num">3</span>Quand</legend><div class="puces" id="rv-jours"><button type="button" class="puce" aria-pressed="false" data-v="dès que possible">Dès que possible</button>' + JOURS_RDV.map(function (j) {
        return '<button type="button" class="puce" aria-pressed="false" data-v="' + j[1].toLowerCase() + '">' + j[1] + '</button>';
      }).join('') + '</div><div class="seg" id="rv-mom" role="radiogroup" aria-label="Moment de la journée">' + ['Le matin', 'L’après-midi', 'Peu importe'].map(function (m, i) {
        return '<button type="button" role="radio" aria-checked="' + (i === 2 ? 'true' : 'false') + '" data-v="' + e(m) + '">' + e(m) + '</button>';
      }).join('') + '</div>' + (AT.pret ? '<button type="button" class="coche" id="rv-pret" aria-pressed="false"><span class="dv-cc" aria-hidden="true">' + IC.ok + '</span>Il me faudrait un véhicule de prêt</button>' : '') + '</fieldset>' +
      '<fieldset class="rv-s"><legend><span class="rv-num">4</span>Vous</legend><div class="rv-2">' +
      '<label class="ch"><span>Votre nom</span><input id="rv-nom" autocomplete="name" placeholder="Prénom et nom"></label>' +
      '<label class="ch"><span>Votre téléphone</span><input id="rv-tel" type="tel" autocomplete="tel" placeholder="Pour qu’on vous rappelle"></label></div></fieldset></form>' +
      '<aside class="rv-tel" aria-label="Votre message"><div class="tl-colle"><div class="tl-ecran"><div class="tl-h"><span class="tl-av" aria-hidden="true">' + e(INITIALE) + '</span><div><b>' + e(NOM) + '</b><small>' + e(NUM || 'Votre garage') + '</small></div></div>' +
      '<div class="tl-fil"><p class="tl-bulle" id="rv-bulle"></p><p class="tl-sous">Le message s’ouvre sur votre téléphone : c’est vous qui l’envoyez.</p></div></div>' +
      '<div class="tl-btns">' + (SMSN ? '<a class="btn plein" id="rv-sms" href="sms:' + SMSN + '">' + IC.sms + '<span>Envoyer par SMS</span></a>' : '') +
      (F.mail ? '<a class="btn ' + (SMSN ? 'clair' : 'plein') + '" id="rv-mail" href="mailto:' + e(F.mail) + '">' + IC.mail + '<span>Par mail</span></a>' : '') +
      (NUM ? '<a class="btn clair" href="' + TEL + '">' + IC.tel + '<span>Appeler</span></a>' : '') +
      '<button type="button" class="btn clair" id="rv-copie">' + IC.copie + '<span>Copier le message</span></button></div></div></aside></div></section>';
    return enTete('Rendez-vous', 'Votre demande', 'Composez votre demande en quatre questions. Elle part de votre téléphone, par SMS' + (F.mail ? ' ou par mail' : '') + ' : rien n’est envoyé tout seul.') + form;
  }

  /* ---------- NOUS TROUVER ---------- */
  var Q = [
    ['Faut-il prendre rendez-vous ?', 'Pour un entretien, c’est plus simple : la voiture est prise à l’heure prévue. Pour un souci urgent, appelez directement.'],
    ['Comment je sais où en est ma voiture ?', 'On vous appelle ou on vous écrit aux moments importants : après le diagnostic, avec le devis, et quand elle est prête.'],
    ['Et si vous trouvez autre chose en réparant ?', 'On s’arrête et on vous appelle. Vous décidez si on le fait maintenant ou plus tard.'],
    ['Mon entretien ici garde-t-il la garantie constructeur ?', 'Oui, tant que le programme du constructeur est suivi. Le carnet est tamponné et la facture détaille les opérations.'],
    ['Combien de temps la voiture reste-t-elle au garage ?', 'Ça dépend de la réparation et des pièces. On vous donne un délai avec le devis, et on vous prévient s’il change.'],
    ['Peut-on payer en plusieurs fois ?', ici('Ici, votre réponse : moyens de paiement acceptés.')]
  ];
  function pageVenir() {
    var jd = (new Date().getDay() + 6) % 7;
    var jours = JOURS.map(function (j, i) {
      var pl = HOR ? HOR[j[0]] : [];
      var v = HOR ? (pl.length ? pl.map(function (p) { return '<span>' + hm(p[0]) + ' à ' + hm(p[1]) + '</span>'; }).join('') : '<span class="ferme">Fermé</span>') : (i < 6 ? ici('Ici, vos horaires') : ici('Ici'));
      return '<li class="' + (i === jd ? 'auj' : '') + '"><b>' + j[1] + (i === jd ? '<small>aujourd’hui</small>' : '') + '</b><span class="hj">' + v + '</span></li>';
    }).join('');
    var dest = encodeURIComponent([ADR, F.cp, VILLE].filter(Boolean).join(' ') || NOM + ' ' + VILLE);
    var carte = '<section class="venir bloc"><div class="vn-g"><div class="vn-adr ap"><span class="vn-pin" aria-hidden="true">' + IC.pin + '</span><p class="vn-nom">' + e(NOM) + '</p>' +
      '<p class="vn-l">' + (ADR ? e(ADR) : ici('Ici, votre adresse')) + '<br>' + (F.cp ? e(F.cp) + ' ' : '') + e(VILLE) + '</p>' +
      '<div class="vn-btns"><a class="btn plein" href="https://www.google.com/maps/dir/?api=1&amp;destination=' + dest + '" target="_blank" rel="noopener">Itinéraire' + IC.fleche + '</a>' + boutonTel() + '</div>' +
      (F.communes && F.communes.length ? '<p class="vn-c">On vient aussi de</p><ul class="vn-com">' + F.communes.map(function (c) { return '<li>' + e(c) + '</li>'; }).join('') + '</ul>' : '') + '</div>' +
      '<div class="vn-hor ap"><div class="vh-h"><p class="vh-t">Horaires</p>' + (ST ? '<p class="statut ' + (ST.ouvert ? 'ouvert' : 'fer') + '"><i aria-hidden="true"></i><b>' + ST.txt + '</b>' + (ST.sous ? '<span>, ' + ST.sous + '</span>' : '') + '</p>' : '') + '</div><ul class="vh-l">' + jours + '</ul></div>' +
      '<div class="vn-ph">' + volet('venir', '', 'Le garage', '(max-width: 900px) 100vw, 30vw') + '<p class="vn-phl">' + ici('Ici, la photo de votre façade') + '</p></div></div></section>';
    var faq = '<section class="faq bloc"><div class="fq-g"><div>' + kick('Au comptoir') + titre('h2', 'Les questions qu’on nous pose.', 'fq-titre') + '</div><div class="fq-l">' +
      Q.map(function (q) { return '<details class="ap"><summary><span>' + q[0] + '</span><i aria-hidden="true"></i></summary><p>' + q[1] + '</p></details>'; }).join('') + '</div></div></section>';
    var gros = NUM ? '<section class="gros bloc"><p class="kick ap">Le plus simple</p><a class="gros-tel" href="' + TEL + '">' + IC.tel + '<span>' + e(NUM) + '</span></a><p class="ap">Un souci, une question : appelez, on vous répond entre deux voitures.</p></section>' : '';
    return enTete('Nous trouver', 'Au garage', (ADR ? e(ADR) + ', ' : '') + (F.cp ? e(F.cp) + ' ' : '') + e(VILLE) + '. Les horaires, l’itinéraire et les réponses aux questions qu’on nous pose.') + carte + faq + gros;
  }

  var CONSTR = { accueil: pageAccueil, reparations: pageRep, entretien: pageEnt, 'rendez-vous': pageRdv, venir: pageVenir };

  /* ---------- pied de page ---------- */
  var credits = (F.credits || []).map(e).join(', ');
  var pied = '<footer class="pied"><div class="pd-in"><div class="pd-haut">' + barre('pd-barre', 5, true, ETAPES.map(function (s) { return s.c || s.n; })) +
    '<p class="pd-prete">Votre voiture est prête.</p></div>' +
    '<a class="pd-nom" href="#accueil" data-p="accueil">' + nomMots() + '</a>' +
    '<div class="pd-g"><div><p class="pd-t">' + e(METIER_L) + '</p><p>' + (ADR ? e(ADR) + '<br>' : '') + (F.cp ? e(F.cp) + ' ' : '') + e(VILLE) + '</p>' + (NUM ? '<p><a href="' + TEL + '">' + e(NUM) + '</a></p>' : '') + (F.mail ? '<p><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></p>' : '') +
    (F.facebook || F.instagram ? '<p class="pd-rs">' + (F.facebook ? '<span>Facebook : ' + e(F.facebook) + '</span>' : '') + (F.instagram ? '<span>Instagram : ' + e(F.instagram) + '</span>' : '') + '</p>' : '') + '</div>' +
    '<nav aria-label="Pages du pied">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '">' + p[1] + '</a>'; }).join('') + '</nav>' +
    '<div class="pd-plus"><p class="pd-t">Autant de pages que vous voulez</p><p>Par exemple :</p><ul><li>Voitures d’occasion</li><li>Avis de vos clients</li><li>Véhicule de prêt</li><li>Offres de saison</li><li>Carte grise</li><li>On recrute</li></ul></div></div>' +
    '<p class="pd-cr">Photos d’illustration, à remplacer par les vôtres' + (credits ? ' : ' + credits + ' (Pexels)' : '') + '.' + (F.siret ? ' SIRET ' + e(F.siret) + '.' : '') + ' Conseils donnés à titre indicatif : le carnet de votre voiture fait foi.</p>' +
    '<div class="pd-bas"><p class="pd-ap">Aperçu préparé pour ' + e(NOM) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.<br><b>Cette maquette vous plaît ? Répondez simplement au message.</b></p>' +
    '<a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura</small></span></a></div></div></footer>';

  /* ---------- ouverture (07/12 : plus de volet Bonjour, voir l'ouverture en bas) et volet des changements de page ---------- */
  var bonjour = H.classList.contains('ouverture') ? '<div class="ouv" id="ouv" aria-hidden="true"><div class="ouv-fond"></div></div>' : '';
  var voletP = '<div class="vpage" id="vpage" aria-hidden="true"><div class="vp-c"><p class="vp-num" id="vp-num">Page 1 sur 5</p><p class="vp-t" id="vp-t">Accueil</p>' + barre('vp-barre', 1, false, PAGES.map(function (p) { return p[1]; })) + '</div></div>';

  B.insertAdjacentHTML('afterbegin', typo(apercu + tete + '<main id="contenu">' + PAGES.map(function (p) {
    return '<div class="page" id="p-' + p[0] + '" data-page="' + p[0] + '" hidden>' + CONSTR[p[0]]() + '</div>';
  }).join('') + '</main>' + pied) + typo(bonjour + voletP));

  /* ================= MÉCANIQUE DE LA PAGE ================= */
  var lenis = null;
  if (window.Lenis && !CALME) {
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: .9, touchMultiplier: 1.3 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  // apparitions au défilement (une seule vigie), animations sans fin en pause hors écran
  var vigie = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  var veille = new IntersectionObserver(function (es) { es.forEach(function (x) { x.target.classList.toggle('hors', !x.isIntersecting); }); }, { rootMargin: '60px 0px' });
  function observer(page) {
    page.querySelectorAll('.ap, .tt, .volet, .barre').forEach(function (el) { if (!el.classList.contains('vu')) vigie.observe(el); });
    page.querySelectorAll('.heros, .smini').forEach(function (s) { veille.observe(s); });
  }
  vigie.observe(D.querySelector('.pied .barre'));

  // titres : la taille baisse jusqu'à ce que le mot le plus long tienne (mesure au chargement et au redimensionnement)
  function ajuster(racine) {
    (racine || D).querySelectorAll('.h-nom, .pd-nom, .bj-nom, .gros-tel, .pt-titre').forEach(function (h) {
      if (!h.offsetParent && !h.closest('.bonjour')) return;
      h.style.fontSize = '';
      var dispo = h.clientWidth; if (!dispo) return;
      var plus = 0;
      h.querySelectorAll('.mot').forEach(function (m) { plus = Math.max(plus, m.scrollWidth); });
      if (!h.querySelector('.mot')) plus = h.scrollWidth;
      if (plus > dispo) h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * dispo / plus * .97) + 'px';
    });
  }

  /* ---------- pages et volet ---------- */
  var courante = null, enVolet = false;
  var vp = D.getElementById('vpage');
  function montrer(id) {
    D.querySelectorAll('.page').forEach(function (p) { p.hidden = p.dataset.page !== id; });
    D.querySelectorAll('[data-p]').forEach(function (a) { if (a.dataset.p === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    courante = id; H.dataset.page = id;
    enHaut();
    var pg = D.getElementById('p-' + id);
    ajuster(pg); observer(pg); mesurer(); surDefile(true);
    if (id === 'rendez-vous') majRdv();
    if (id === 'reparations') placerDetail();
  }
  function aller(id, sans) {
    if (!NOMS[id]) id = 'accueil';
    fermerMenu();
    if (id === courante) { enHaut(); return; }
    if (sans || CALME || !courante) { montrer(id); return; }
    if (enVolet) return;
    enVolet = true;
    var k = IDS.indexOf(id);
    D.getElementById('vp-t').textContent = NOMS[id];
    D.getElementById('vp-num').textContent = 'Page ' + (k + 1) + ' sur ' + IDS.length;
    vp.querySelectorAll('.barre li').forEach(function (li, i) { li.classList.toggle('fait', i <= k); });
    vp.querySelector('.barre').style.setProperty('--p', IDS.length > 1 ? k / (IDS.length - 1) : 1);
    vp.className = 'vpage';
    void vp.offsetWidth;
    vp.className = 'vpage monte';
    setTimeout(function () { montrer(id); vp.className = 'vpage pose'; }, 560);
    setTimeout(function () { vp.className = 'vpage part'; }, 980);
    setTimeout(function () { vp.className = 'vpage'; enVolet = false; }, 1620);
  }
  function lireAncre() { var h = decodeURIComponent(location.hash.replace('#', '')); return NOMS[h] ? h : (h === 'demande' ? 'rendez-vous' : null); }

  /* ---------- la demande : ce que le visiteur choisit ailleurs la remplit ---------- */
  var RDV = { motifs: [], jours: [], mom: 'Peu importe', pret: false };
  function ajouterMotif(m) {
    if (!m) return;
    if (RDV.motifs.indexOf(m) < 0) RDV.motifs.push(m);
    var b = [].slice.call(D.querySelectorAll('#rv-motifs .puce')).filter(function (x) { return x.dataset.v === m; })[0];
    if (!b) { D.getElementById('rv-motifs').insertAdjacentHTML('afterbegin', '<button type="button" class="puce" aria-pressed="true" data-v="' + e(m) + '">' + e(m) + '</button>'); }
    else b.setAttribute('aria-pressed', 'true');
  }
  D.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (a.dataset.ajoute) ajouterMotif(a.dataset.ajoute);
    if (NOMS[id]) { ev.preventDefault(); if (location.hash !== '#' + id) history.pushState(null, '', '#' + id); aller(id); }
    else if (id === '' || id === '#') ev.preventDefault();
  });
  window.addEventListener('popstate', function () { aller(lireAncre() || 'accueil'); });

  /* ---------- en-tête : ombre quand on a défilé (une sentinelle, pas de mesure au défilement) ---------- */
  var teteEl = D.querySelector('.tete');
  var sentinelle = D.createElement('div'); sentinelle.className = 'sentinelle'; D.querySelector('.apercu').appendChild(sentinelle);
  new IntersectionObserver(function (es) { teteEl.classList.toggle('ombre', !es[0].isIntersecting); }).observe(sentinelle);

  /* ---------- menu du téléphone ---------- */
  var burger = D.querySelector('.burger'), menu = D.getElementById('menu');
  function fermerMenu() { if (!menu.hidden) { menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Ouvrir le menu'); H.classList.remove('menu-ouvert'); if (lenis) lenis.start(); } }
  burger.addEventListener('click', function () {
    var o = menu.hidden;
    if (o) menu.style.top = Math.max(0, teteEl.getBoundingClientRect().bottom) + 'px';
    menu.hidden = !o; burger.setAttribute('aria-expanded', String(o)); burger.setAttribute('aria-label', o ? 'Fermer le menu' : 'Ouvrir le menu'); H.classList.toggle('menu-ouvert', o);
    if (lenis) { if (o) lenis.stop(); else lenis.start(); }
  });
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------- le suivi miniature de l'accueil : une réparation qui avance toute seule, en boucle ---------- */
  var sm = D.querySelector('.smini'), smI = 0, smT = null;
  function smPas() {
    if (!sm) return;
    if (!sm.classList.contains('hors') && !D.hidden) {
      smI = (smI + 1) % 6;
      var n = smI === 0 ? 1 : smI;
      var b = sm.querySelector('.barre');
      b.querySelectorAll('li').forEach(function (li, i) { li.classList.toggle('fait', i < n); });
      b.style.setProperty('--p', (n - 1) / 4);
      var t = D.getElementById('sm-etat');
      t.textContent = n === 5 ? 'Prête : on vous appelle' : ETAPES[n - 1].n;
      t.parentNode.classList.remove('neuf'); void t.offsetWidth; t.parentNode.classList.add('neuf');
      sm.classList.toggle('fini', n === 5);
    }
    smT = setTimeout(smPas, smI === 5 ? 2600 : 1500);
  }

  /* ---------- « Un bruit, un voyant ? » ---------- */
  var syRes = D.getElementById('sy-res'), syBtns = [].slice.call(D.querySelectorAll('.sy-b')), syTimers = [];
  function smsHref(corps) { return SMSN ? 'sms:' + SMSN + '?&body=' + encodeURIComponent(corps) : ''; }
  function symptome(i, focus) {
    var s = SYMP[i];
    syBtns.forEach(function (b, k) { var on = k === i; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    if (focus) syBtns[i].focus();
    syTimers.forEach(clearTimeout); syTimers = [];
    var corps = 'Bonjour, ' + (s.k === 'autre' ? 'j’ai un souci avec ma voiture' : 'j’ai un souci avec ma voiture : ' + s.court) + '. Pourriez-vous me proposer un rendez-vous ? Merci.';
    syRes.innerHTML = typo('<div class="sr-ph">' + volet(s.ph, 'vu', s.n, '(max-width: 900px) 100vw, 30vw') + '</div><div class="sr-c">' +
      '<p class="sr-u">' + e(s.u) + '</p><h3>' + e(s.n) + '</h3><p class="sr-st">Ce qu’on vérifiera</p><ol class="sr-v">' + s.v.map(function (v) { return '<li><span class="sr-pt" aria-hidden="true">' + IC.ok + '</span><span>' + e(v) + '</span></li>'; }).join('') + '</ol>' +
      '<p class="sr-cons">' + e(s.c) + '</p><div class="sr-btns">' + (SMSN ? '<a class="btn plein" href="' + smsHref(corps) + '">' + IC.sms + '<span>Rendez-vous par SMS</span></a>' : '') +
      (NUM ? '<a class="btn ' + (SMSN ? 'clair' : 'plein') + '" href="' + TEL + '">' + IC.tel + '<span>Appeler</span></a>' : '') +
      '<a class="btn clair" href="#rendez-vous" data-ajoute="' + e(maj(s.court)) + '">Préparer ma demande' + IC.fleche + '</a></div></div>');
    syRes.classList.remove('neuf'); void syRes.offsetWidth; syRes.classList.add('neuf');
    var lis = syRes.querySelectorAll('.sr-v li');
    for (var k = 0; k < lis.length; k++) (function (li, k) { syTimers.push(setTimeout(function () { li.classList.add('on'); }, CALME ? 0 : 380 + k * 260)); })(lis[k], k);
  }
  syBtns.forEach(function (b, i) {
    b.addEventListener('click', function () { symptome(i); });
    b.addEventListener('keydown', function (ev) {
      var n = syBtns.length, j = ev.key === 'ArrowDown' || ev.key === 'ArrowRight' ? (i + 1) % n : ev.key === 'ArrowUp' || ev.key === 'ArrowLeft' ? (i + n - 1) % n : ev.key === 'Home' ? 0 : ev.key === 'End' ? n - 1 : -1;
      if (j >= 0) { ev.preventDefault(); symptome(j, true); }
    });
  });
  if (syRes) symptome(0);

  /* ---------- Réparations : liste et détail ---------- */
  var rpBtns = [].slice.call(D.querySelectorAll('.rp-b')), rpDets = [].slice.call(D.querySelectorAll('.rp-d')), rpCour = 0;
  var etroit = window.matchMedia('(max-width: 900px)');
  function placerDetail() {
    var det = rpDets[rpCour]; if (!det) return;
    if (etroit.matches) rpBtns[rpCour].insertAdjacentElement('afterend', det);
    else D.querySelector('.rp-det').appendChild(det);
  }
  function prestation(i, focus) {
    rpCour = i;
    rpBtns.forEach(function (b, k) { var on = k === i; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    rpDets.forEach(function (d, k) { d.hidden = k !== i; });
    placerDetail();
    var d = rpDets[i], v = d.querySelector('.volet');
    d.classList.remove('neuf'); void d.offsetWidth; d.classList.add('neuf');
    if (v) { v.classList.remove('vu'); void v.offsetWidth; v.classList.add('vu'); }
    if (focus) rpBtns[i].focus();
  }
  rpBtns.forEach(function (b, i) {
    b.addEventListener('click', function () { prestation(i); });
    b.addEventListener('keydown', function (ev) {
      var n = rpBtns.length, j = ev.key === 'ArrowDown' || ev.key === 'ArrowRight' ? (i + 1) % n : ev.key === 'ArrowUp' || ev.key === 'ArrowLeft' ? (i + n - 1) % n : ev.key === 'Home' ? 0 : ev.key === 'End' ? n - 1 : -1;
      if (j >= 0) { ev.preventDefault(); prestation(j, true); }
    });
  });

  /* ---------- le devis : le visiteur coche ---------- */
  var dvC = [].slice.call(D.querySelectorAll('.dv-c'));
  function majDevis() {
    var n = dvC.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; }).length;
    var t = D.getElementById('dv-txt');
    if (t) t.textContent = n === 0 ? 'Rien n’est validé : rien n’est fait.' : n === 3 ? 'Les 3 lignes sont validées.' : n + (n > 1 ? ' lignes validées' : ' ligne validée') + ' sur 3. Le reste attendra votre feu vert.';
    var pap = D.querySelector('.dv-papier'); if (pap) pap.classList.toggle('valide', n > 0);
  }
  dvC.forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); var p = D.querySelector('.dv-papier'); p.classList.remove('tape'); void p.offsetWidth; p.classList.add('tape'); majDevis(); }); });
  majDevis();

  /* ---------- compteurs à rouleaux ---------- */
  function rouler(rl, valeur) {
    if (!rl) return;
    var cols = rl.querySelectorAll('.rl-c');
    var s = String(Math.max(0, Math.round(valeur))); while (s.length < cols.length) s = '0' + s; s = s.slice(-cols.length);
    for (var i = 0; i < cols.length; i++) if (cols[i].dataset.c !== s.charAt(i)) { cols[i].dataset.c = s.charAt(i); cols[i].firstChild.style.transform = 'translateY(' + (-10 * +s.charAt(i)) + '%)'; }
  }

  /* ---------- Entretien : votre kilométrage ---------- */
  var mkIn = D.getElementById('mk-in');
  if (mkIn) mkIn.addEventListener('input', function () {
    var v = String(mkIn.value).replace(/\D/g, '').slice(0, 6);
    var n = v ? +v : 0;
    mkIn.value = v ? km(n) : '';
    var passes = REPERES.filter(function (r) { return n >= r.km; }), pro = REPERES.filter(function (r) { return n < r.km; })[0];
    rouler(D.getElementById('mk-rl'), v && pro ? pro.km - n : 0);
    D.getElementById('mk-passes').innerHTML = typo(!v ? '<li class="mk-vide">Tapez votre kilométrage.</li>' : passes.length ? passes.map(function (r) { return '<li>' + IC.ok + '<span><b>' + e(r.n) + '</b> ' + e(r.q) + '</span></li>'; }).join('') : '<li class="mk-vide">Aucun repère passé : la voiture est jeune. Le carnet reste la référence.</li>');
    D.getElementById('mk-prochain').innerHTML = typo(!v ? ici('Votre prochain repère s’affichera ici') : pro ? '<b>' + e(pro.n) + '</b><span>repère courant vers ' + km(pro.km) + ' km</span>' : '<b>Un bilan complet</b><span>À ce kilométrage, on regarde tout, une fois par an.</span>');
    D.getElementById('mk-go').dataset.ajoute = v ? 'Révision (' + km(n) + ' km)' : 'Révision';
    if (v) { var rk = D.getElementById('rv-km'); if (rk && !rk.value) rk.value = km(n); }
  });

  /* ---------- Rendez-vous ---------- */
  function presse(conteneur, multi, cle) {
    var c = D.getElementById(conteneur); if (!c) return;
    c.addEventListener('click', function (ev) {
      var b = ev.target.closest('.puce'); if (!b) return;
      var on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(on));
      if (conteneur === 'rv-jours' && b.dataset.v === 'dès que possible' && on) c.querySelectorAll('.puce').forEach(function (x) { if (x !== b) x.setAttribute('aria-pressed', 'false'); });
      if (conteneur === 'rv-jours' && b.dataset.v !== 'dès que possible' && on) { var a = c.querySelector('[data-v="dès que possible"]'); if (a) a.setAttribute('aria-pressed', 'false'); }
      RDV[cle] = [].slice.call(c.querySelectorAll('.puce[aria-pressed="true"]')).map(function (x) { return x.dataset.v; });
      majRdv();
    });
  }
  presse('rv-motifs', true, 'motifs'); presse('rv-jours', true, 'jours');
  var mom = D.getElementById('rv-mom');
  if (mom) mom.addEventListener('click', function (ev) {
    var b = ev.target.closest('[role=radio]'); if (!b) return;
    mom.querySelectorAll('[role=radio]').forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); });
    RDV.mom = b.dataset.v; majRdv();
  });
  if (mom) mom.addEventListener('keydown', function (ev) {
    if (!/Arrow/.test(ev.key)) return;
    var r = [].slice.call(mom.querySelectorAll('[role=radio]')), i = r.indexOf(D.activeElement); if (i < 0) return;
    ev.preventDefault(); var j = (i + (/Right|Down/.test(ev.key) ? 1 : r.length - 1)) % r.length; r[j].focus(); r[j].click();
  });
  var pret = D.getElementById('rv-pret');
  if (pret) pret.addEventListener('click', function () { RDV.pret = pret.getAttribute('aria-pressed') !== 'true'; pret.setAttribute('aria-pressed', String(RDV.pret)); majRdv(); });
  ['rv-voit', 'rv-km', 'rv-mots', 'rv-nom', 'rv-tel'].forEach(function (id) { var x = D.getElementById(id); if (x) x.addEventListener('input', majRdv); });
  var rk0 = D.getElementById('rv-km');
  if (rk0) rk0.addEventListener('blur', function () { var v = rk0.value.replace(/\D/g, ''); if (v) rk0.value = km(+v); majRdv(); });
  function val(id) { var x = D.getElementById(id); return x ? x.value.trim() : ''; }
  function liste(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1]; }
  var MSG = '';
  function majRdv() {
    var b = D.getElementById('rv-bulle'); if (!b) return;
    RDV.motifs = [].slice.call(D.querySelectorAll('#rv-motifs .puce[aria-pressed="true"]')).map(function (x) { return x.dataset.v; });
    var voit = val('rv-voit'), kmv = val('rv-km'), mots = val('rv-mots'), nom = val('rv-nom'), tel = val('rv-tel');
    var l = ['Bonjour, je voudrais un rendez-vous.'];
    if (voit || kmv) l.push('Voiture : ' + [voit, kmv ? kmv.replace(/\s*km$/i, '') + ' km' : ''].filter(Boolean).join(', ') + '.');
    if (RDV.motifs.length) l.push('Motif : ' + liste(RDV.motifs.map(min1)) + '.');
    if (mots) l.push(maj(mots.replace(/\.$/, '')) + '.');
    if (RDV.jours.length) l.push('Disponible : ' + liste(RDV.jours) + (RDV.mom !== 'Peu importe' && RDV.jours[0] !== 'dès que possible' ? ', ' + min1(RDV.mom) : '') + '.');
    else if (RDV.mom !== 'Peu importe') l.push('De préférence ' + min1(RDV.mom) + '.');
    if (RDV.pret) l.push('Il me faudrait un véhicule de prêt.');
    if (nom || tel) l.push([nom, tel].filter(Boolean).join(', ') + '.');
    l.push('Merci !');
    MSG = l.join('\n');
    b.textContent = MSG.replace(/ ([?!:;])/g, ' $1');
    var ok = [!!(voit || kmv), !!(RDV.motifs.length || mots), !!RDV.jours.length, !!(nom || tel)];
    var n = 0; while (n < 4 && ok[n]) n++;
    var faits = ok.filter(Boolean).length + (ok.every(Boolean) ? 1 : 0);
    var br = D.querySelector('.rv-barre');
    br.querySelectorAll('li').forEach(function (li, i) { li.classList.toggle('fait', i < 4 ? ok[i] : ok.every(Boolean)); });
    br.style.setProperty('--p', Math.min(1, faits / 4));
    var sms = D.getElementById('rv-sms'); if (sms) sms.href = 'sms:' + SMSN + '?&body=' + encodeURIComponent(MSG);
    var ml = D.getElementById('rv-mail'); if (ml) ml.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Demande de rendez-vous') + '&body=' + encodeURIComponent(MSG);
  }
  var cp = D.getElementById('rv-copie');
  if (cp) cp.addEventListener('click', function () {
    var fin = function () { cp.querySelector('span').textContent = 'Message copié'; setTimeout(function () { cp.querySelector('span').textContent = 'Copier le message'; }, 2200); };
    try { navigator.clipboard.writeText(MSG).then(fin, fin); } catch (x) { fin(); }
  });

  /* ---------- le défilement : suivi et compteur (mesures au redimensionnement seulement) ---------- */
  var ZONES = [];
  var large = window.matchMedia('(min-width: 901px)');
  function mesurer() {
    ZONES = [];
    var pg = D.getElementById('p-' + courante); if (!pg) return;
    var vh = window.innerHeight, sy = window.scrollY;
    var sv = pg.querySelector('.suivi');
    if (sv) {
      var colle = large.matches;
      var sc = sv.querySelector('.sv-scenes');
      ZONES.push({ t: 'suivi', colle: colle, el: sv, haut: (colle ? sv : sc).getBoundingClientRect().top + sy, long: colle ? sv.offsetHeight - vh : sc.offsetHeight, vh: vh,
        barre: sv.querySelector('.sv-barre'), lis: sv.querySelectorAll('.sv-barre li'), ps: sv.querySelectorAll('.sv-p'), sts: sv.querySelectorAll('.sv-st'),
        tops: colle ? [] : [].map.call(sv.querySelectorAll('.sv-p'), function (p) { return p.getBoundingClientRect().top + sy; }), der: -2 });
    }
    var od = pg.querySelector('.odo');
    if (od) ZONES.push({ t: 'odo', el: od, haut: od.getBoundingClientRect().top + sy, long: Math.max(1, od.offsetHeight - vh), rl: D.getElementById('od-rl'), lis: od.querySelectorAll('.od-l li'), der: -1 });
  }
  function surDefile(force) {
    var sy = window.scrollY;
    for (var z = 0; z < ZONES.length; z++) {
      var Z = ZONES[z];
      if (Z.t === 'suivi') {
        var p, k;
        if (Z.colle) { p = clamp((sy - Z.haut) / Math.max(1, Z.long), 0, 1); k = Math.min(4, Math.floor(p * 5 + .12)); }
        else { var y = sy + Z.vh * .62; k = -1; for (var i = 0; i < Z.tops.length; i++) if (y >= Z.tops[i]) k = i; p = clamp((y - Z.haut) / Math.max(1, Z.long), 0, 1); }
        // la piste du suivi lit --p sur la section (barre en largeur à l'ordinateur, piste verticale au téléphone)
        Z.el.style.setProperty('--p', (Z.colle ? clamp(p * 1.12, 0, 1) : p).toFixed(3));
        if (k !== Z.der || force) {
          Z.der = k;
          for (var j = 0; j < Z.lis.length; j++) { Z.lis[j].classList.toggle('fait', j < k || (j === k && k === 4)); Z.lis[j].classList.toggle('cours', j === k && k < 4); }
          for (var q = 0; q < Z.ps.length; q++) {
            Z.ps[q].classList.toggle('on', Z.colle ? q === Math.max(0, k) : q <= k);
            Z.sts[q].textContent = q < k || (q === k && k === 4) ? 'Fait' : q === k ? 'En cours' : 'À venir';
            Z.ps[q].classList.toggle('fait', q < k || (q === 4 && k === 4));
          }
          if (Z.colle) { var v = Z.ps[Math.max(0, k)].querySelector('.volet'); if (v && !v.classList.contains('vu')) v.classList.add('vu'); }
        }
      } else if (Z.t === 'odo') {
        var po = clamp((sy - Z.haut) / Z.long, 0, 1);
        var kmv = Math.round(lisse(clamp(po / .92, 0, 1)) * KM_MAX / 100) * 100;
        if (kmv !== Z.der || force) {
          Z.der = kmv; rouler(Z.rl, kmv);
          for (var r = 0; r < Z.lis.length; r++) { var on = kmv >= +Z.lis[r].dataset.km; if (Z.lis[r].classList.contains('on') !== on) Z.lis[r].classList.toggle('on', on); }
        }
      }
    }
  }
  var attente = false;
  function auDefile() { if (attente) return; attente = true; requestAnimationFrame(function () { attente = false; surDefile(); }); }
  if (lenis) lenis.on('scroll', auDefile); else window.addEventListener('scroll', auDefile, { passive: true });
  var retaille = null;
  window.addEventListener('resize', function () { clearTimeout(retaille); retaille = setTimeout(function () { ajuster(); mesurer(); surDefile(true); placerDetail(); }, 160); });
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { ajuster(); mesurer(); surDefile(true); });
  window.addEventListener('load', function () { mesurer(); surDefile(true); });

  /* ---------- départ ---------- */
  var depart = lireAncre() || 'accueil';
  montrer(depart);
  var hcFaite = false;
  function lancer() {
    H.classList.add('pret');
    var hc = D.querySelector('.hc-barre');
    if (hc && !hcFaite) hc.querySelectorAll('li').forEach(function (li, i) { setTimeout(function () { li.classList.add('fait'); hc.style.setProperty('--p', i / 2); }, CALME ? 0 : 900 + i * 650); });
    if (!CALME && sm) smT = setTimeout(smPas, 1600);
  }

  /* ================= L'OUVERTURE (07/12 : remplace le volet Bonjour) =================
     Le chargement est le suivi de réparation de l'accueil lui-même : la carte « Votre voiture » (ou la barre Déposée,
     Réparée, Prête) est posée en grand au milieu d'une page blanche, et sa barre avance avec le chargement, Déposée,
     Diagnostiquée, Validé, Réparée... jusqu'à « Prête » quand les polices et la photo d'accueil sont là (0,9 s au moins,
     2,5 s au plus). Puis la carte rapetisse et file se poser à sa place exacte dans l'accueil pendant que le blanc s'efface
     et que l'accueil entre : rien ne saute. Tout est calculé à partir du temps ; ?ouverture=x fige une image. */
  var ouvEl = D.getElementById('ouv');
  var cible = D.querySelector('#p-accueil .smini') || D.querySelector('#p-accueil .hc-barre');
  if (ouvEl && depart === 'accueil' && cible && !CALME) ouvrir();
  else { H.classList.remove('ouverture'); if (ouvEl) ouvEl.remove(); lancer(); }

  function ouvrir() {
    var T_MIN = 950, T_MAX = 2500, T_TR = 950;
    var m = /[?&]ouverture=([\d.]+)/.exec(location.search), fige = m ? parseFloat(m[1]) : null;
    if (lenis) lenis.stop();
    var fond = ouvEl.querySelector('.ouv-fond'), carte = cible.classList.contains('smini');
    // la cible est figée à sa place définitive (sans son entrée), mais cachée tant que sa copie vole
    cible.style.transition = 'none'; cible.style.transform = 'none'; cible.style.opacity = '1'; cible.style.visibility = 'hidden';
    var cl = cible.cloneNode(true);
    cl.removeAttribute('id'); cl.querySelectorAll('[id]').forEach(function (x) { x.removeAttribute('id'); });
    cl.classList.remove('ap', 'hors'); cl.classList.add('ouv-copie'); cl.style.visibility = 'visible';
    ouvEl.appendChild(cl);
    var b = carte ? cl.querySelector('.barre') : cl, lis = [].slice.call(b.querySelectorAll('li')), plein = b.querySelector('.b-plein');
    var etat = carte ? cl.querySelector('.sm-etat span') : null, N = lis.length;
    // le nom du garage : le vrai titre de l'accueil, copié, posé au-dessus de la carte, puis rendu à sa place
    var hn = D.querySelector('#p-accueil .h-nom'), nc = null, MOTS = [];
    if (hn) {
      hn.style.transition = 'none'; hn.style.transform = 'none'; hn.style.opacity = '1'; hn.style.visibility = 'hidden';
      nc = hn.cloneNode(true); nc.classList.add('ouv-nom'); nc.style.visibility = 'visible';
      ouvEl.appendChild(nc); MOTS = [].slice.call(nc.querySelectorAll('.mot'));
    }
    var G = {};
    function mesurer() {
      var r = cible.getBoundingClientRect(), vw = innerWidth, vh = innerHeight, tel = vw < 700;
      cl.style.left = r.left + 'px'; cl.style.top = r.top + 'px'; cl.style.width = r.width + 'px';
      var but = carte ? Math.min(vw * (tel ? .9 : .5), 640) : Math.min(vw * .9, 820);
      G.s = Math.max(1, but / r.width);
      var hC = r.height * G.s, hN = 0, gap = tel ? 26 : 40;
      if (nc) {
        var rn = hn.getBoundingClientRect(), cs = getComputedStyle(hn);
        nc.style.cssText = 'left:' + rn.left + 'px;top:' + rn.top + 'px;width:' + rn.width + 'px;font-size:' + cs.fontSize + ';text-align:' + cs.textAlign + ';visibility:visible';
        // la largeur réelle des mots (le bloc du titre est souvent plus large que le texte, aligné à gauche)
        var g = Infinity, d = -Infinity;
        hn.querySelectorAll('.mot').forEach(function (m) { var q = m.getBoundingClientRect(); g = Math.min(g, q.left); d = Math.max(d, q.right); });
        var wN = d - g;
        G.sn = Math.min(tel ? 1.12 : 1.18, vw * .9 / wN);
        hN = rn.height * G.sn;
        var y0 = vh * .5 - (hN + gap + hC) / 2;
        G.nx = vw / 2 - (g + wN / 2); G.ny = y0 + hN / 2 - (rn.top + rn.height / 2);
        G.ox = (g + wN / 2) - rn.left; // l'agrandissement se fait autour du milieu des mots
        nc.style.transformOrigin = G.ox + 'px 50%';
        G.dx = vw / 2 - (r.left + r.width / 2); G.dy = y0 + hN + gap + hC / 2 - (r.top + r.height / 2);
      } else { G.dx = vw / 2 - (r.left + r.width / 2); G.dy = vh * .5 - (r.top + r.height / 2); }
    }
    function borne(v, a, c) { return v < a ? a : v > c ? c : v; }
    function ease3(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function sortie(t) { return 1 - Math.pow(1 - t, 3); }
    var nAvant = -1;
    // la barre à l'avancée p (0 à 1) : la piste se remplit, chaque point se coche quand elle l'atteint
    function remplir(p) {
      plein.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      var n = 0;
      lis.forEach(function (li, i) { var f = p >= i / (N - 1) - .001; li.classList.toggle('fait', f); if (f) n = i + 1; });
      if (etat && n !== nAvant) {
        etat.textContent = n >= N ? 'Prête : on vous appelle' : ETAPES[Math.max(0, n - 1)].n;
        etat.parentNode.classList.remove('neuf'); void etat.offsetWidth; etat.parentNode.classList.add('neuf');
        cl.classList.toggle('fini', n >= N);
      }
      nAvant = n;
    }
    // l'avancée pendant le chargement : elle file jusqu'aux trois quarts, puis attend que tout soit prêt
    function avance(t, pret) { var u = sortie(borne(t / T_MIN, 0, 1)); return pret ? u : Math.min(u, .76 + .14 * borne((t - T_MIN) / (T_MAX - T_MIN), 0, 1)); }
    function dessiner(t, p, k) {
      var a = borne(t / 260, 0, 1), s, x, y;
      if (k == null) { s = G.s * (.94 + .06 * sortie(a)); x = G.dx; y = G.dy + 18 * (1 - sortie(a)); cl.style.opacity = sortie(a).toFixed(3); }
      else { var v = ease3(borne(k / .82, 0, 1)); s = G.s + (1 - G.s) * v; x = G.dx * (1 - v); y = G.dy * (1 - v); cl.style.opacity = 1; }
      cl.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + s.toFixed(4) + ')';
      if (nc) {
        var vn = k == null ? 0 : ease3(borne((k - .04) / .82, 0, 1)), sn = G.sn + (1 - G.sn) * vn;
        nc.style.transform = 'translate3d(' + (G.nx * (1 - vn)).toFixed(1) + 'px,' + (G.ny * (1 - vn)).toFixed(1) + 'px,0) scale(' + sn.toFixed(4) + ')';
        MOTS.forEach(function (mo, i) {
          var u = sortie(borne((t - 60 - i * 90) / 420, 0, 1));
          mo.style.opacity = u.toFixed(3); mo.style.transform = 'translateY(' + ((1 - u) * 40).toFixed(1) + '%)';
        });
      }
      remplir(p);
      fond.style.opacity = k == null ? 1 : (1 - ease3(borne((k - .2) / .6, 0, 1))).toFixed(3);
    }
    var lance = false;
    function arriver() {
      if (lance) return; lance = true;
      // la vraie barre de l'accueil arrive dans l'état où la copie se pose : complète, « Prête »
      if (carte) { smI = 5; var bb = cible.querySelector('.barre'); bb.querySelectorAll('li').forEach(function (li) { li.classList.add('fait'); }); bb.style.setProperty('--p', 1); D.getElementById('sm-etat').textContent = 'Prête : on vous appelle'; cible.classList.add('fini'); }
      else { hcFaite = true; cible.querySelectorAll('li').forEach(function (li) { li.classList.add('fait'); }); cible.style.setProperty('--p', 1); }
      H.classList.remove('ouverture');
      lancer();
    }
    function finir() {
      arriver();
      cible.style.visibility = ''; cible.classList.add('vu');
      if (hn) hn.style.visibility = '';
      ouvEl.remove();
      requestAnimationFrame(function () { cible.style.transition = ''; cible.style.transform = ''; cible.style.opacity = ''; if (hn) { hn.style.transition = ''; hn.style.transform = ''; hn.style.opacity = ''; } });
      if (lenis) lenis.start();
    }
    function attendre(max) {
      var l = [D.fonts && D.fonts.ready ? D.fonts.ready.catch(function () {}) : Promise.resolve()];
      D.querySelectorAll('#p-accueil .heros img').forEach(function (im, i) { if (i > 2) return; try { im.loading = 'eager'; } catch (x) {} if (im.decode) l.push(im.decode().catch(function () {})); });
      return Promise.race([Promise.all(l), new Promise(function (ok) { setTimeout(ok, max); })]);
    }
    mesurer();
    dessiner(0, 0, null);
    if (fige != null) {
      attendre(T_MAX).then(function () {
        ajuster(); mesurer();
        if (fige <= 1) dessiner(Math.max(300, fige * T_MIN), fige, null);
        else { arriver(); dessiner(T_MIN, 1, Math.min(1, fige - 1)); }
      });
      return;
    }
    var t0 = performance.now(), pret = false, tOuv = null;
    attendre(T_MAX).then(function () { pret = true; if (tOuv == null) { ajuster(); mesurer(); } });
    requestAnimationFrame(function image(now) {
      var t = now - t0;
      // on n'ouvre qu'une fois la barre arrivée à « Prête » (elle y arrive en 0,95 s si tout est prêt)
      if (tOuv == null && ((pret && t >= T_MIN) || t >= T_MAX)) { tOuv = t; mesurer(); window.OUVERTURE = { debut: now }; }
      var k = tOuv == null ? null : borne((t - tOuv - 180) / T_TR, 0, 1);
      if (k != null && k > .38) arriver();
      dessiner(t, tOuv == null ? avance(t, pret) : 1, tOuv == null || t - tOuv < 180 ? null : k);
      if (k === 1) finir(); else requestAnimationFrame(image);
    });
  }
})();

/* ===== Passe qualité du 10/12 =====
   1. Espaces insécables avant ? ! : ; » et après « : plus de ponctuation seule en début de ligne au téléphone.
   2. Questions (details / summary) : la hauteur glisse à l'ouverture comme à la fermeture, jamais d'à-coup. */
(function () {
  var D = document, R = / ([?!:;»])/g;
  function passe() {
    if (!D.body) return;
    var w = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT), n, l = [];
    while ((n = w.nextNode())) { if ((/ [?!:;»]|« /).test(n.nodeValue) && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) l.push(n); }
    l.forEach(function (x) { x.nodeValue = x.nodeValue.replace(R, '\u00a0$1').replace(/« /g, '«\u00a0'); });
  }
  var prevu = 0;
  function plus() { if (!prevu) prevu = setTimeout(function () { prevu = 0; passe(); }, 250); }
  function go() { passe(); new MutationObserver(plus).observe(D.body, { childList: true, subtree: true, characterData: true }); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', go); else go();

  D.addEventListener('click', function (ev) {
    var s = ev.target.closest && ev.target.closest('details > summary');
    if (!s || ev.defaultPrevented) return;
    var d = s.parentNode;
    if (!d.animate || D.documentElement.classList.contains('calme')) return;
    ev.preventDefault();
    if (d._anim) { d._anim.cancel(); d._anim = null; }
    var ouvre = !d.open, h0 = d.getBoundingClientRect().height, h1;
    d.style.overflow = 'hidden';
    if (ouvre) { d.open = true; h1 = d.getBoundingClientRect().height; }
    else { d.open = false; h1 = d.getBoundingClientRect().height; d.open = true; }
    var a = d.animate({ height: [h0 + 'px', h1 + 'px'] }, { duration: ouvre ? 520 : 420, easing: 'cubic-bezier(.3,.7,.2,1)' });
    d._anim = a;
    a.onfinish = function () { if (!ouvre) d.open = false; d.style.overflow = ''; d._anim = null; };
    a.oncancel = function () { d.style.overflow = ''; };
  });
})();
