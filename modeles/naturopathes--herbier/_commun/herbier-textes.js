/* Famille « naturopathes, DA L'herboristerie » (refaite le 10/12/2026) : les textes vrais de n'importe quel praticien du métier.
   Rien ici ne parle de CE praticien (ni prix, ni durée, ni diplôme) : herbier.js y ajoute la fiche.
   Aucune promesse de soin, aucun diagnostic : hygiène de vie, alimentation, sommeil, stress, saisons. Phrases courtes. */
window.HERBIER_TEXTES = {

  /* les pratiques : le vocabulaire change avec le métier de la fiche */
  pratiques: {
    naturo: { art: 'la naturopathie', bilan: ['Le bilan', 'de vitalité'], onglet: 'Le bilan', bilanCourt: 'un premier bilan de vitalité',
      quoi: 'On regarde votre quotidien : l’assiette, le sommeil, le stress, le rythme. Puis on change peu de choses, mais les bonnes.',
      defaut: ['bilan', 'alimentation', 'stress', 'cures'] },
    bach: { art: 'les fleurs de Bach', bilan: ['L’entretien', 'fleurs de Bach'], onglet: 'L’entretien', bilanCourt: 'un premier entretien fleurs de Bach',
      quoi: 'Trente-huit élixirs de fleurs, pour les émotions de tous les jours : l’inquiétude, l’impatience, le découragement. On les choisit ensemble.',
      defaut: ['fleurs-de-bach', 'stress', 'sommeil', 'bilan'] },
    aroma: { art: 'l’aromathérapie', bilan: ['Le conseil', 'en aromathérapie'], onglet: 'Le conseil', bilanCourt: 'un premier conseil en aromathérapie',
      quoi: 'Les huiles essentielles sont puissantes. On les choisit ensemble, selon votre âge et votre quotidien, avec les précautions qu’elles demandent.',
      defaut: ['aromatherapie', 'stress', 'sommeil', 'bilan'] },
    phyto: { art: 'la phytologie', bilan: ['Le conseil', 'en plantes'], onglet: 'Le conseil', bilanCourt: 'un premier conseil en plantes',
      quoi: 'Tisanes, bourgeons, macérats : on regarde votre quotidien, puis on choisit ensemble les plantes qui l’accompagnent, avec prudence.',
      defaut: ['phytologie', 'alimentation', 'cures', 'bilan'] },
    mtc: { art: 'la médecine traditionnelle chinoise', bilan: ['Le bilan', 'énergétique'], onglet: 'Le bilan', bilanCourt: 'un premier bilan énergétique',
      quoi: 'Diététique, gestes, respiration, rythme des saisons : la médecine chinoise cherche l’équilibre. Elle ne remplace jamais votre médecin.',
      defaut: ['mtc', 'alimentation', 'stress', 'cures'] }
  },

  /* les spécialités de la fiche (clés de « specialites ») : peintes sur la vitrine */
  specialites: {
    'bilan': ['Bilan de vitalité', 'Le tour de votre hygiène de vie.'],
    'alimentation': ['Alimentation', 'Une assiette de saison, simple.'],
    'stress': ['Gestion du stress', 'Relâcher la pression, au quotidien.'],
    'sommeil': ['Sommeil', 'Des soirées calmes, des nuits qui reposent.'],
    'digestion': ['Confort digestif', 'Ce qu’on mange, et comment.'],
    'fleurs-de-bach': ['Fleurs de Bach', 'Pour les émotions du quotidien.'],
    'aromatherapie': ['Aromathérapie', 'Les huiles, avec précaution.'],
    'phytologie': ['Phytologie', 'Tisanes, bourgeons, macérats.'],
    'mtc': ['Médecine chinoise', 'Au rythme des cinq saisons.'],
    'cures': ['Cures de saison', 'Quelques semaines pour l’époque de l’année.']
  },

  /* pourquoi on vient, avec la page où l'on en parle */
  motifs: [
    ['La fatigue qui dure', 'saisons'], ['Les nuits trop courtes', 'rendez-vous'], ['Le ventre qui proteste', 'plantes'],
    ['La tête qui tourne en rond', 'rendez-vous'], ['L’envie de mieux manger', 'plantes'], ['Faire le point', 'bilan']
  ],

  /* le premier rendez-vous : cinq moments, sans numéros */
  feuille: [
    ['D’abord', 'Vous racontez : votre rythme, ce qui vous amène. On prend le temps.'],
    ['Ensuite', 'On fait le tour : l’assiette, le sommeil, le mouvement, le stress. Sans jugement.'],
    ['Puis', 'On repère ce qui va bien, et sur quoi s’appuyer. Jamais un diagnostic.'],
    ['À la fin', 'Vous repartez avec quelques conseils écrits, faciles à tenir.'],
    ['Un mois après', 'On refait le point, on ajuste, on continue à votre rythme.']
  ],

  /* les questions qu'on se pose */
  questions: [
    ['Faut-il arrêter mon traitement ?', 'Non, jamais. Ce rendez-vous vient à côté de votre médecin, pas à sa place.'],
    ['Que faut-il apporter ?', 'Rien d’obligatoire. Vos dernières analyses et la liste de ce que vous prenez, si vous les avez.'],
    ['Combien de rendez-vous ?', 'Souvent deux : un premier, puis un suivi quelques semaines plus tard. Rien n’est imposé.'],
    ['C’est remboursé ?', 'Pas par la Sécurité sociale. Certaines mutuelles participent : demandez-leur.'],
    ['Enfants, grossesse ?', 'Possible, avec des précautions en plus, surtout pour les plantes et les huiles. Toujours en lien avec votre médecin ou votre sage-femme.']
  ],

  /* ce qu'on ajuste (page Les plantes) */
  leviers: [
    ['L’assiette', 'Des produits de saison, des repas posés.'],
    ['Le sommeil', 'Des heures régulières, la lumière le matin.'],
    ['Le mouvement', 'Un peu chaque jour plutôt que beaucoup parfois.'],
    ['Le souffle', 'Quelques respirations lentes pour redescendre.'],
    ['Les plantes', 'Choisies avec prudence, jamais au hasard.']
  ],

  /* les plantes et leurs usages de tradition (jamais une promesse) */
  herbier: [
    { n: 'Lavande vraie', l: 'Lavandula angustifolia', p: 'Les fleurs', s: 'Juillet', u: 'Un sachet dans l’armoire, une tisane du soir.', ph: 'lavande' },
    { n: 'Romarin', l: 'Salvia rosmarinus', p: 'Les feuilles', s: 'Toute l’année', u: 'Dans la cuisine du Sud, et dans la tisane du matin.', ph: 'romarin' },
    { n: 'Souci', l: 'Calendula officinalis', p: 'Les fleurs', s: 'De juin aux gelées', u: 'Ses pétales colorent les huiles et les salades.', ph: 'souci' },
    { n: 'Menthe', l: 'Mentha', p: 'Les feuilles', s: 'L’été', u: 'Fraîche dans l’eau, infusée après le repas.', ph: 'menthe' },
    { n: 'Camomille', l: 'Matricaria chamomilla', p: 'Les fleurs', s: 'Juin, juillet', u: 'La tisane du soir de nos grands-mères.', ph: 'camomille' },
    { n: 'Thym', l: 'Thymus vulgaris', p: 'Les tiges fleuries', s: 'Mai à juillet', u: 'Une tisane chaude en hiver, avec du miel.', ph: 'thym' },
    { n: 'Sureau noir', l: 'Sambucus nigra', p: 'Les fleurs, les baies', s: 'Juin, septembre', u: 'Le sirop de fleurs au début de l’été.', ph: 'sureau' },
    { n: 'Eucalyptus', l: 'Eucalyptus globulus', p: 'Les feuilles', s: 'Toute l’année', u: 'Quelques feuilles dans un bol d’eau chaude, pour respirer.', ph: 'eucalyptus' },
    { n: 'Carotte sauvage', l: 'Daucus carota', p: 'Les graines', s: 'Fin de l’été', u: 'L’ancêtre de la nôtre, en dentelle au bord des chemins.', ph: 'carotte' },
    { n: 'Basilic', l: 'Ocimum basilicum', p: 'Les feuilles', s: 'L’été', u: 'Cueilli au dernier moment, sur une tomate tiède.', ph: 'basilic' },
    { n: 'Persil', l: 'Petroselinum crispum', p: 'Les feuilles', s: 'Avril à novembre', u: 'En bouquet entier, pas en décor.', ph: 'persil' }
  ],

  /* les quatre saisons de la cure (le site met en avant celle qui commence ou qui est en cours) */
  saisons: [
    { id: 'printemps', n: 'Le printemps', verbe: 'on allège', debut: [2, 20], ph: 'printemps',
      t: 'La lumière revient, l’appétit change. On allège l’assiette et on sort de l’hiver en douceur.',
      gestes: ['Plus de légumes verts et de jeunes pousses', 'Des dîners plus légers', 'Marcher dehors, chaque jour', 'Boire de l’eau toute la journée', 'Se coucher un peu plus tôt'],
      plantes: [['Ortie', 'Urtica dioica'], ['Pissenlit', 'Taraxacum officinale'], ['Ail des ours', 'Allium ursinum'], ['Bouleau', 'Betula pendula']],
      marche: 'Asperges, radis, épinards, petits pois, fraises.' },
    { id: 'ete', n: 'L’été', verbe: 'on rafraîchit', debut: [5, 21], ph: 'ete',
      t: 'Les journées sont longues, on vit dehors. On boit souvent, on mange coloré, on garde un rythme.',
      gestes: ['Boire souvent, même sans soif', 'Des fruits de toutes les couleurs', 'Bouger tôt, à la fraîche', 'Une sieste courte, si possible', 'Le soleil, sans excès'],
      plantes: [['Menthe', 'Mentha'], ['Mélisse', 'Melissa officinalis'], ['Souci', 'Calendula officinalis'], ['Lavande', 'Lavandula angustifolia']],
      marche: 'Tomates, courgettes, abricots, pêches, melons.' },
    { id: 'automne', n: 'L’automne', verbe: 'on se prépare', debut: [8, 22], ph: 'automne',
      t: 'La rentrée, les jours qui raccourcissent. On retrouve un rythme et on prépare l’hiver avant qu’il arrive.',
      gestes: ['Des horaires réguliers', 'Des soupes, des courges, des racines', 'La lumière du matin', 'Dormir un peu plus', 'Des aliments fermentés'],
      plantes: [['Thym', 'Thymus vulgaris'], ['Sureau noir', 'Sambucus nigra'], ['Églantier', 'Rosa canina'], ['Échinacée', 'Echinacea purpurea']],
      marche: 'Courges, pommes, poires, champignons, châtaignes.' },
    { id: 'hiver', n: 'L’hiver', verbe: 'on se ressource', debut: [11, 21], ph: 'hiver',
      t: 'Le froid, le peu de lumière, la fatigue de fin d’année. On ralentit, on mange chaud, on garde du temps pour soi.',
      gestes: ['Dormir davantage', 'Des plats mijotés, des épices douces', 'Sortir chaque jour, à la lumière', 'Bouger doucement', 'Un moment pour soi, à l’abri'],
      plantes: [['Thym', 'Thymus vulgaris'], ['Romarin', 'Salvia rosmarinus'], ['Gingembre', 'Zingiber officinale'], ['Citron', 'Citrus limon']],
      marche: 'Poireaux, choux, carottes, oranges, clémentines.' }
  ],

  /* le questionnaire : il écrit la demande, il ne conclut rien */
  questionnaire: [
    { id: 'sommeil', n: 'Le sommeil', q: 'Vos nuits, en ce moment ?', r: ['Plutôt bonnes', 'Long à m’endormir', 'Je me réveille', 'Pas reposantes'] },
    { id: 'energie', n: 'L’énergie', q: 'Et dans la journée ?', r: ['En forme', 'Un coup de mou l’après-midi', 'Sans élan le matin', 'Ça dépend des jours'] },
    { id: 'digestion', n: 'La digestion', q: 'Après les repas ?', r: ['Rien à signaler', 'Lourd', 'Ballonné', 'Irrégulier'] },
    { id: 'stress', n: 'Le stress', q: 'Et la tête ?', r: ['Plutôt calme', 'Tendue par moments', 'Ça tourne en boucle', 'Débordée'] }
  ],

  /* le pied de page : d'autres pages possibles, propres au métier */
  autresPages: ['Les ateliers', 'Les recettes de saison', 'Les fleurs de Bach, une à une', 'Le journal du cabinet', 'Les bons cadeaux', 'Les rendez-vous en visio']
};
