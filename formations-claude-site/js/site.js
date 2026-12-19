// Kazura · formations Claude : défilement doux, titres mot à mot, horloge, fiches métier, calcul du prix.
(() => {
  const calme = new URLSearchParams(location.search).has('calme');
  if (calme) document.documentElement.classList.add('calme');

  // ---------- défilement doux ----------
  let lenis = null;
  if (!calme && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true });
    window.lenis = lenis;
    const boucle = (t) => { lenis.raf(t); requestAnimationFrame(boucle); };
    requestAnimationFrame(boucle);
  }
  const allerA = (cible) => {
    const el = typeof cible === 'string' ? document.querySelector(cible) : cible;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -80, duration: 1.2 });
    else el.scrollIntoView({ behavior: 'smooth' });
  };
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      e.preventDefault();
      fermerMenu();
      allerA(id);
    });
  });

  // ---------- menu téléphone ----------
  const voile = document.getElementById('voile');
  const boutonMenu = document.querySelector('.bouton-menu');
  function ouvrirMenu() {
    voile.hidden = false;
    requestAnimationFrame(() => voile.classList.add('ouvert'));
    boutonMenu.setAttribute('aria-expanded', 'true');
    boutonMenu.textContent = 'Fermer';
    if (lenis) lenis.stop();
  }
  function fermerMenu() {
    if (voile.hidden) return;
    voile.classList.remove('ouvert');
    boutonMenu.setAttribute('aria-expanded', 'false');
    boutonMenu.textContent = 'Menu';
    if (lenis) lenis.start();
    setTimeout(() => { voile.hidden = true; }, 350);
  }
  boutonMenu.addEventListener('click', () => (voile.hidden ? ouvrirMenu() : fermerMenu()));
  voile.addEventListener('click', (e) => { if (e.target === voile) fermerMenu(); });

  // ---------- titres mot à mot ----------
  document.querySelectorAll('.titre-mots').forEach((t) => {
    let i = 0;
    const decoupe = (noeud) => {
      [...noeud.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((m) => {
            if (!m) return;
            if (/^\s+$/.test(m)) { frag.appendChild(document.createTextNode(' ')); return; }
            const s = document.createElement('span'); s.className = 'mot';
            const in_ = document.createElement('span'); in_.textContent = m; in_.style.setProperty('--i', i++);
            s.appendChild(in_); frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) decoupe(n);
      });
    };
    decoupe(t);
  });

  // ---------- apparitions ----------
  const io = new IntersectionObserver((entrees) => {
    entrees.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -4% 0px', threshold: 0.02 });
  document.querySelectorAll('[data-r], .titre-mots').forEach((el) => io.observe(el));

  // ---------- horloge 21:47 ----------
  const sec = document.querySelector('.horloge .s');
  const min = document.querySelector('.horloge .m');
  let s = 0, m = 47;
  setInterval(() => {
    s = (s + 1) % 60; if (s === 0) m = m === 59 ? 59 : m + 1;
    sec.textContent = String(s).padStart(2, '0'); min.textContent = String(m).padStart(2, '0');
  }, 1000);

  // ---------- en-tête clair sur le papier, parallaxe des photos ----------
  const entete = document.querySelector('.entete');
  const papiers = [...document.querySelectorAll('[data-ton="papier"]')];
  const heroImg = document.querySelector('.accueil-photo img');
  const heroTxt = document.querySelector('.accueil-texte');
  const paras = [...document.querySelectorAll('.methode-photo img, .equipe-photo img')];
  function surDefilement() {
    const y = window.scrollY, h = window.innerHeight;
    const clair = papiers.some((p) => { const r = p.getBoundingClientRect(); return r.top < 50 && r.bottom > 50; });
    entete.classList.toggle('clair', clair);
    if (calme) return;
    if (y < h * 1.2) {
      heroImg.style.transform = `translate3d(0, ${y * 0.25}px, 0) scale(${1.08 + y / h * 0.06})`;
      heroTxt.style.transform = `translate3d(0, ${y * -0.12}px, 0)`;
      heroTxt.style.opacity = String(Math.max(0, 1 - y / (h * 0.75)));
    }
    paras.forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > h) return;
      const p = (r.top + r.height / 2 - h / 2) / h;
      img.style.transform = `translate3d(0, ${-8 + p * -10}%, 0)`;
    });
  }
  heroImg.addEventListener('animationend', () => { heroImg.style.animation = 'none'; surDefilement(); });
  if (lenis) lenis.on('scroll', surDefilement); else window.addEventListener('scroll', surDefilement, { passive: true });
  surDefilement();

  // ---------- fiches métier ----------
  const METIERS = {
    artisan: {
      nom: 'Artisans du bâtiment', img: 'img/artisan.jpg',
      titre: 'Le chantier finit à 18 h. Les devis, eux, attendent.',
      soir: ['Les devis à taper après le chantier', 'Les relances des factures en retard', 'Les mails des clients et des fournisseurs'],
      claude: ['Vous dictez vos notes, Claude rédige le devis avec vos prix', 'Il prépare les relances, polies puis plus fermes', 'Il résume vos mails et propose les réponses'],
      demande: 'Salle de bain chez Mme Weber : dépose de la baignoire, receveur extra-plat 90 × 120, faïence 12 m², 3 jours à deux. Fais-moi le devis avec mes prix habituels.',
      reponse: 'Voici le devis pour Mme Weber, au format de vos devis précédents :\n1. Dépose de la baignoire et évacuation des gravats\n2. Fourniture et pose d\u2019un receveur extra-plat 90 × 120\n3. Faïence murale, 12 m²\n4. Main-d\u2019œuvre : 3 jours, 2 personnes\nJ\u2019ai repris vos prix et vos conditions de paiement. J\u2019ajoute le délai d\u2019intervention ?'
    },
    funeraire: {
      nom: 'Pompes funèbres et marbreries', img: 'img/funeraire.jpg',
      titre: 'Les familles d\u2019abord. Les papiers, le soir.',
      soir: ['Les avis de décès et les textes pour les familles', 'Les démarches et les courriers après chaque décès', 'Les devis de monuments et les relances'],
      claude: ['Il rédige un avis sobre à partir des informations de la famille', 'Il prépare la liste des démarches et les courriers types', 'Il met en forme vos devis de monuments'],
      demande: 'Avis de décès pour M. René Kieffer, 84 ans, de Ribeauvillé. Cérémonie vendredi à 10 h en l\u2019église de Ribeauvillé. Sobre, pour le journal et notre site.',
      reponse: 'Voici une proposition :\nNous avons la tristesse de vous faire part du décès de\nMonsieur René Kieffer\nsurvenu dans sa 85e année.\nLa cérémonie religieuse sera célébrée vendredi à 10 h en l\u2019église de Ribeauvillé.\nJe prépare aussi une version courte pour votre site ?'
    },
    immo: {
      nom: 'Agences immobilières', img: 'img/immo.jpg',
      titre: 'Les visites le jour. Les annonces, la nuit.',
      soir: ['Les annonces à rédiger pour chaque bien', 'Les comptes rendus de visite pour les vendeurs', 'Les réponses aux demandes des acquéreurs'],
      claude: ['Il écrit l\u2019annonce longue, la courte, et la version pour les réseaux', 'Il met vos notes de visite au propre pour le vendeur', 'Il prépare les réponses aux questions qui reviennent'],
      demande: 'Maison 5 pièces à Sélestat, 120 m², jardin de 6 ares, garage double, chaudière gaz de 2019, DPE C. Une annonce pour Leboncoin et une plus courte pour Facebook.',
      reponse: 'Annonce Leboncoin :\nÀ Sélestat, maison familiale de 120 m² avec 5 pièces, sur un jardin de 6 ares. Garage double, chauffage au gaz récent (2019), DPE C.\n\nVersion Facebook :\nNouveau à Sélestat : 5 pièces, 120 m², jardin de 6 ares et garage double. Visites dès cette semaine !'
    },
    garage: {
      nom: 'Garages', img: 'img/garage.jpg',
      titre: 'Les voitures à l\u2019atelier. Les devis au bureau, après.',
      soir: ['Les devis de réparation à envoyer', 'Les explications aux clients qui ne comprennent pas la facture', 'Les mails aux fournisseurs de pièces'],
      claude: ['Il met vos devis au propre à partir de vos notes', 'Il explique une réparation simplement, sans jargon', 'Il rédige les commandes et les réclamations'],
      demande: 'Explique simplement à Mme Roth pourquoi il faut changer la courroie de distribution sur sa Golf, en trois phrases, pour un SMS.',
      reponse: 'Bonjour Madame Roth, la courroie de distribution de votre Golf arrive en fin de vie. Si elle casse en roulant, elle peut abîmer gravement le moteur, et la réparation coûterait bien plus cher. La changer maintenant, c\u2019est éviter cette panne. Bonne journée !'
    },
    cabinet: {
      nom: 'Cabinets et bureaux', img: 'img/cabinet.jpg',
      titre: 'Comptables, assurances, conseil : les mails ne s\u2019arrêtent jamais.',
      soir: ['Les longs mails clients à lire et à traiter', 'Les comptes rendus de rendez-vous', 'Les courriers types à adapter à chaque dossier'],
      claude: ['Il résume un mail et liste ce qu\u2019il faut faire', 'Il rédige le compte rendu à partir de vos notes', 'Il adapte vos modèles de courrier en quelques secondes'],
      demande: 'Résume ce mail de trois pages du client et fais-moi la liste des pièces qu\u2019il nous manque pour son dossier.',
      reponse: 'En résumé : le client change de statut au 1er janvier et veut savoir ce que ça change pour sa TVA.\nPièces manquantes :\n1. Le relevé bancaire de novembre\n2. La facture d\u2019achat du véhicule\n3. Le contrat de location du local\nJe vous prépare la réponse au client avec cette liste ?'
    },
    commerce: {
      nom: 'Commerces et restaurants', img: 'img/commerce.jpg',
      titre: 'La boutique ferme à 19 h. Facebook, lui, n\u2019attend pas.',
      soir: ['Les posts pour Facebook et Instagram', 'Les commandes et les mails aux fournisseurs', 'La carte, les menus et les affiches'],
      claude: ['Il écrit vos posts de la semaine en une fois', 'Il prépare vos commandes et vos réclamations', 'Il rédige vos menus et le texte de vos affiches'],
      demande: 'Menu de la Saint-Valentin : 3 plats, 45 € par personne. Écris-moi un post Facebook chaleureux et le texte d\u2019une affiche A4.',
      reponse: 'Post Facebook :\nLe 14 février, on vous a préparé un menu à partager à deux : entrée, plat et dessert, pour 45 € par personne. Pensez à réserver, les tables partent vite !\n\nAffiche :\nSaint-Valentin · Menu en 3 plats · 45 € par personne · Sur réservation'
    },
    mairie: {
      nom: 'Mairies', img: 'img/mairie.jpg',
      titre: 'Au secrétariat de mairie, une seule personne fait tout.',
      soir: ['Les comptes rendus du conseil municipal', 'Le bulletin municipal et les arrêtés à mettre en forme', 'Les réponses aux administrés'],
      claude: ['Il rédige le compte rendu à partir de vos notes', 'Il met en forme le bulletin et les courriers', 'Il prépare des réponses claires aux questions qui reviennent'],
      demande: 'Voici mes notes du conseil de lundi. Rédige le compte rendu dans la forme habituelle, avec les délibérations numérotées.',
      reponse: 'Compte rendu de la séance du conseil municipal de lundi.\nPrésents : 11. Excusés : 2.\nDélibération n° 1 : approbation du compte rendu de la séance précédente. Adoptée à l\u2019unanimité.\nDélibération n° 2 : travaux de voirie, rue des Vignes…\nJe continue avec les points suivants ?'
    },
    association: {
      nom: 'Associations et clubs', img: 'img/association.jpg',
      titre: 'Les bénévoles donnent leur soirée. Autant qu\u2019elle serve.',
      soir: ['Les convocations et les procès-verbaux d\u2019assemblée générale', 'Les dossiers de subvention', 'Les mails aux adhérents et la communication'],
      claude: ['Il rédige convocations et procès-verbaux', 'Il vous aide à écrire une demande de subvention claire', 'Il prépare les mails et les posts du club'],
      demande: 'Aide-moi à écrire la demande de subvention à la commune pour notre tournoi de jeunes de juin : 120 enfants, 8 bénévoles.',
      reponse: 'Madame la Maire,\nNotre club organise en juin un tournoi réservé aux jeunes, qui accueillera 120 enfants de la commune et des villages voisins, encadrés par 8 bénévoles.\nPour l\u2019organiser dans de bonnes conditions, nous sollicitons une subvention de…\nVous me donnez le montant et le budget prévu ?'
    }
  };

  const fiche = document.getElementById('fiche');
  const $ = (id) => document.getElementById(id);
  const champMetier = $('champ-metier');
  let ecriture = null;
  function taper(el, texte, vitesse, fin) {
    clearTimeout(ecriture);
    if (calme) { el.textContent = texte; fin && fin(); return; }
    let i = 0; el.textContent = '';
    const curseur = document.createElement('i'); curseur.className = 'curseur';
    const pas = () => {
      i = Math.min(texte.length, i + Math.ceil(texte.length / 90));
      el.textContent = texte.slice(0, i); el.appendChild(curseur);
      if (i < texte.length) ecriture = setTimeout(pas, vitesse);
      else { curseur.remove(); fin && fin(); }
    };
    pas();
  }
  function montrer(cle, premier) {
    const d = METIERS[cle]; if (!d) return;
    document.querySelectorAll('.carte-metier').forEach((c) => c.setAttribute('aria-selected', String(c.dataset.metier === cle)));
    const remplir = () => {
      $('fiche-img').src = d.img; $('fiche-img').alt = d.nom;
      $('fiche-sur').textContent = d.nom; $('fiche-titre').textContent = d.titre;
      $('fiche-soir').innerHTML = d.soir.map((x) => `<li>${x}</li>`).join('');
      $('fiche-claude').innerHTML = d.claude.map((x) => `<li>${x}</li>`).join('');
      $('fiche-demande').textContent = d.demande;
      $('fiche-reponse').textContent = '';
      fiche.dataset.metier = cle;
      if (champMetier) champMetier.value = d.nom;
    };
    if (premier) { remplir(); return; }
    fiche.classList.add('change');
    setTimeout(() => {
      remplir();
      fiche.classList.remove('change');
      setTimeout(() => taper($('fiche-reponse'), d.reponse, 22), 450);
    }, 320);
  }
  document.querySelectorAll('.carte-metier').forEach((c) => c.addEventListener('click', () => {
    montrer(c.dataset.metier);
    const r = fiche.getBoundingClientRect();
    if (r.top > window.innerHeight * 0.6 || r.top < 0) allerA(fiche);
  }));
  montrer('artisan', true);
  // la première réponse s'écrit quand la fiche arrive à l'écran
  const ioFiche = new IntersectionObserver((e) => {
    if (e[0].isIntersecting) { taper($('fiche-reponse'), METIERS[fiche.dataset.metier].reponse, 22); ioFiche.disconnect(); }
  }, { threshold: 0.35 });
  ioFiche.observe(fiche);

  // ---------- calcul du prix ----------
  const nb = $('nb'), total = $('total'), duree = $('duree');
  let n = 1;
  const majPrix = () => {
    nb.textContent = n;
    total.textContent = (780 + (n - 1) * 250).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, '\u00a0') + '\u00a0€';
    duree.textContent = n >= 4 ? 'une journée de 6 h, puis 3 h' : 'séances de 4 h puis 2 h';
  };
  document.querySelector('.calcul .moins').addEventListener('click', () => { n = Math.max(1, n - 1); majPrix(); });
  document.querySelector('.calcul .plus-un').addEventListener('click', () => {
    if (n >= 8) { duree.textContent = 'au-delà de 8 personnes : sur devis'; return; }
    n++; majPrix();
  });
  majPrix();

  // ---------- formulaire (maquette : prépare un mail) ----------
  const form = document.querySelector('.formulaire');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const corps = `Métier : ${f.get('metier')}\nNom : ${f.get('nom')}\nEntreprise : ${f.get('entreprise')}\nTéléphone : ${f.get('tel')}\nBesoin : ${f.get('besoin') || ''}`;
    location.href = `mailto:estelle.iaformation@gmail.com?subject=${encodeURIComponent('Demande de rappel, formation Claude')}&body=${encodeURIComponent(corps)}`;
    form.querySelector('.merci').textContent = 'Merci, votre messagerie va s\u2019ouvrir avec votre demande.';
  });
})();
