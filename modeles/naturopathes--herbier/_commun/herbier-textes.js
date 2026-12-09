/* Famille « naturopathes, DA L'herbier » (09/12/2026) : les textes vrais de n'importe quel praticien du métier.
   Rien ici ne parle de CE praticien (ni prix, ni durée, ni diplôme) : herbier.js y ajoute la fiche.
   Aucune promesse de soin, aucun diagnostic : hygiène de vie, alimentation, sommeil, gestion du stress, saisons. */
window.HERBIER_TEXTES = {

  /* les pratiques : le vocabulaire change avec le métier de la fiche */
  pratiques: {
    naturo: { art: 'la naturopathie', bilan: ['Le bilan', 'de vitalité'], bilanCourt: 'un premier bilan de vitalité',
      quoi: 'La naturopathie regarde votre hygiène de vie dans son ensemble : ce que vous mangez, comment vous dormez, ce qui vous fatigue et ce qui vous ressource. Puis elle propose des changements simples, à votre mesure, pour retrouver de l’élan.',
      defaut: ['bilan', 'alimentation', 'stress', 'cures'] },
    bach: { art: 'les fleurs de Bach', bilan: ['L’entretien', 'fleurs de Bach'], bilanCourt: 'un premier entretien fleurs de Bach',
      quoi: 'Les fleurs de Bach sont trente-huit élixirs floraux mis au point dans les années 1930 par le docteur Edward Bach. On en parle pour accompagner les émotions du quotidien : l’inquiétude, l’impatience, le découragement. On choisit ensemble les fleurs qui vous ressemblent en ce moment.',
      defaut: ['fleurs-de-bach', 'stress', 'sommeil', 'bilan'] },
    aroma: { art: 'l’aromathérapie', bilan: ['Le conseil', 'en aromathérapie'], bilanCourt: 'un premier conseil en aromathérapie',
      quoi: 'Les huiles essentielles sont l’âme parfumée des plantes : puissantes, précieuses, à manier avec savoir. On les choisit ensemble selon vos habitudes, votre âge et votre quotidien, avec les précautions qu’elles demandent.',
      defaut: ['aromatherapie', 'stress', 'sommeil', 'bilan'] },
    phyto: { art: 'la phytologie', bilan: ['Le conseil', 'en plantes'], bilanCourt: 'un premier conseil en plantes',
      quoi: 'Tisanes, macérats, poudres, bourgeons : la phytologie, c’est la connaissance des plantes et de leurs usages traditionnels. On regarde votre quotidien, puis on choisit ensemble les plantes qui l’accompagnent, avec prudence.',
      defaut: ['phytologie', 'alimentation', 'cures', 'bilan'] },
    mtc: { art: 'la médecine traditionnelle chinoise', bilan: ['Le bilan', 'énergétique'], bilanCourt: 'un premier bilan énergétique',
      quoi: 'La médecine traditionnelle chinoise voit la personne comme un tout, au rythme des saisons et des cinq éléments. Diététique, gestes, respiration, hygiène de vie : elle cherche l’équilibre, sans jamais remplacer votre médecin.',
      defaut: ['mtc', 'alimentation', 'stress', 'cures'] }
  },

  /* les spécialités de la fiche (clés de « specialites ») : des étiquettes de l'officine */
  specialites: {
    'bilan': ['Bilan de vitalité', 'Le grand tour de votre hygiène de vie, pour partir du bon pied.'],
    'alimentation': ['Alimentation', 'Une assiette de saison, simple et gourmande, qui vous va.'],
    'stress': ['Gestion du stress', 'Respiration, rythme, petits rituels : relâcher la pression.'],
    'sommeil': ['Sommeil', 'Retrouver des soirées calmes et des nuits qui reposent.'],
    'digestion': ['Confort digestif', 'Ce que l’on mange, comment on le mange, et quand.'],
    'fleurs-de-bach': ['Fleurs de Bach', 'Trente-huit élixirs floraux pour les émotions du quotidien.'],
    'aromatherapie': ['Aromathérapie', 'Les huiles essentielles, choisies avec soin et précaution.'],
    'phytologie': ['Phytologie', 'Tisanes, bourgeons, macérats : les plantes et leurs usages.'],
    'mtc': ['Médecine chinoise', 'Diététique et énergétique, au rythme des cinq saisons.'],
    'cures': ['Cures de saison', 'Quelques semaines pensées pour le moment de l’année.']
  },

  /* l'index des motifs (pourquoi on consulte), avec la page où l'on en parle */
  motifs: [
    ['La fatigue qui s’installe', 'saisons'], ['Le sommeil léger', 'rendez-vous'], ['La digestion capricieuse', 'herbier'],
    ['Le stress qui ne retombe pas', 'rendez-vous'], ['Le changement de saison', 'saisons'], ['L’envie de mieux manger', 'herbier'],
    ['Reprendre de bonnes habitudes', 'bilan'], ['Faire le point, simplement', 'bilan']
  ],

  /* la feuille du premier bilan : cinq temps, vrais de tout praticien */
  feuille: [
    ['Faire connaissance', 'Votre histoire, votre rythme, ce qui vous amène aujourd’hui. On prend le temps : le premier rendez-vous est le plus long.'],
    ['Le tour de l’hygiène de vie', 'L’alimentation, le sommeil, l’activité, le stress, l’environnement. Des questions simples, sans jugement.'],
    ['Le regard du praticien', 'Ce que l’on observe ensemble, les forces sur lesquelles s’appuyer. Un regard sur vos habitudes, jamais un diagnostic.'],
    ['Votre programme', 'Quelques conseils écrits, réalistes et à votre mesure : l’assiette, le rythme, la respiration, parfois des plantes.'],
    ['Le suivi', 'Un rendez-vous quelques semaines plus tard pour voir ce qui a changé, ajuster, et continuer à votre rythme.']
  ],

  /* les questions que l'on se pose */
  questions: [
    ['Dois-je arrêter mon traitement ?', 'Non, jamais. Un accompagnement en hygiène de vie ne remplace pas un suivi médical et ne touche pas à vos traitements : il vient à côté. Parlez-en à votre médecin.'],
    ['Que faut-il apporter au premier rendez-vous ?', 'Rien d’obligatoire. Si vous les avez, vos dernières analyses et la liste de ce que vous prenez déjà (compléments, tisanes) aident à mieux comprendre votre quotidien.'],
    ['Combien de rendez-vous faut-il ?', 'Cela dépend de vous. Souvent, un premier bilan, puis un suivi quelques semaines plus tard. Rien n’est imposé.'],
    ['Est-ce remboursé ?', 'Pas par la Sécurité sociale. Certaines mutuelles participent : il suffit de leur demander.'],
    ['Et pour les enfants, les femmes enceintes ?', 'Chaque situation demande des précautions particulières, surtout avec les plantes et les huiles essentielles. On en parle avant, toujours en lien avec votre médecin ou votre sage-femme.']
  ],

  /* les leviers de l'hygiène de vie (page L'herbier) */
  leviers: [
    ['L’assiette', 'Des produits de saison, des repas posés, des habitudes qui tiennent dans une vraie vie.'],
    ['Le sommeil', 'Des soirées plus calmes, des heures régulières, de la lumière le matin.'],
    ['Le mouvement', 'Marcher, s’étirer, jardiner : bouger un peu, chaque jour, plutôt que beaucoup de temps en temps.'],
    ['Le souffle', 'Quelques respirations lentes, plusieurs fois par jour, pour faire redescendre la pression.'],
    ['Les plantes', 'En tisane, en cuisine, en bourgeons ou en huiles : choisies avec prudence, jamais au hasard.']
  ],

  /* l'herbier à feuilleter : les plantes et leurs usages de tradition (jamais une promesse) */
  herbier: [
    { n: 'Lavande vraie', l: 'Lavandula angustifolia', p: 'Les sommités fleuries', s: 'Juillet', u: 'Un sachet dans l’armoire, une tisane du soir, un bouquet qui sèche la tête en bas.', ph: 'lavande' },
    { n: 'Romarin', l: 'Salvia rosmarinus', p: 'Les feuilles', s: 'Toute l’année', u: 'Le romarin des garrigues parfume la cuisine du Sud et la tisane du matin.', ph: 'romarin' },
    { n: 'Souci des jardins', l: 'Calendula officinalis', p: 'Les fleurs', s: 'De juin aux gelées', u: 'Il fleurit jusqu’aux premiers froids ; ses pétales colorent les huiles et les salades.', ph: 'souci' },
    { n: 'Menthe', l: 'Mentha', p: 'Les feuilles', s: 'L’été', u: 'Fraîche dans l’eau, infusée après le repas, cueillie juste avant la floraison.', ph: 'menthe' },
    { n: 'Camomille', l: 'Matricaria chamomilla', p: 'Les fleurs', s: 'Juin et juillet', u: 'La tisane du soir de nos grands-mères, au parfum de pomme.', ph: 'camomille' },
    { n: 'Sauge officinale', l: 'Salvia officinalis', p: 'Les feuilles', s: 'Avant la floraison', u: 'Son nom vient du latin salvare. Au jardin, elle aime le soleil et les sols secs.', ph: 'sauge' },
    { n: 'Thym', l: 'Thymus vulgaris', p: 'Les sommités fleuries', s: 'De mai à juillet', u: 'Une tisane chaude en hiver, avec une cuillère de miel.', ph: 'thym' },
    { n: 'Sureau noir', l: 'Sambucus nigra', p: 'Les fleurs, puis les baies', s: 'Juin, puis septembre', u: 'Le sirop de fleurs de sureau au début de l’été, les baies bien mûres et cuites à l’automne.', ph: 'sureau' },
    { n: 'Eucalyptus', l: 'Eucalyptus globulus', p: 'Les feuilles', s: 'Toute l’année', u: 'Quelques feuilles dans un bol d’eau chaude, pour respirer son parfum frais.', ph: 'eucalyptus' },
    { n: 'Carotte sauvage', l: 'Daucus carota', p: 'Les graines', s: 'La fin de l’été', u: 'L’ancêtre de la nôtre : une ombelle de dentelle au bord des chemins.', ph: 'carotte' },
    { n: 'Basilic', l: 'Ocimum basilicum', p: 'Les feuilles', s: 'L’été', u: 'Cueilli au dernier moment, sur une tomate encore tiède de soleil.', ph: 'basilic' },
    { n: 'Persil', l: 'Petroselinum crispum', p: 'Les feuilles', s: 'D’avril à novembre', u: 'Généreux, en bouquet entier plutôt qu’en décor.', ph: 'persil' }
  ],

  /* les quatre saisons de la cure (le site met en avant celle qui commence ou qui est en cours) */
  saisons: [
    { id: 'printemps', n: 'Le printemps', verbe: 'on allège', debut: [2, 20], ph: 'printemps',
      t: 'La lumière revient, l’appétit change. Le printemps est le moment d’alléger l’assiette, de faire de la place, et de sortir de l’hiver en douceur.',
      gestes: ['Plus de légumes verts et de jeunes pousses', 'Des repas plus légers le soir', 'Marcher dehors chaque jour, à la lumière', 'Boire de l’eau tout au long de la journée', 'Se coucher un peu plus tôt, encore'],
      plantes: [['Ortie', 'Urtica dioica'], ['Pissenlit', 'Taraxacum officinale'], ['Ail des ours', 'Allium ursinum'], ['Bouleau', 'Betula pendula']],
      marche: 'Asperges, radis, épinards, petits pois, fraises.' },
    { id: 'ete', n: 'L’été', verbe: 'on rafraîchit', debut: [5, 21], ph: 'ete',
      t: 'Les journées sont longues, on vit dehors. L’été est le temps de boire souvent, de manger coloré, et de garder un rythme malgré les vacances.',
      gestes: ['Boire souvent, même sans soif', 'Des fruits et des légumes de toutes les couleurs', 'Bouger tôt le matin ou à la fraîche', 'Une sieste courte, quand on peut', 'Le soleil, oui, mais sans excès'],
      plantes: [['Menthe', 'Mentha'], ['Mélisse', 'Melissa officinalis'], ['Souci', 'Calendula officinalis'], ['Lavande', 'Lavandula angustifolia']],
      marche: 'Tomates, courgettes, concombres, abricots, pêches, melons.' },
    { id: 'automne', n: 'L’automne', verbe: 'on se prépare', debut: [8, 22], ph: 'automne',
      t: 'La rentrée, les jours qui raccourcissent. L’automne est le moment de retrouver un rythme régulier et de préparer l’hiver avant qu’il n’arrive.',
      gestes: ['Retrouver des horaires réguliers', 'Des soupes, des courges, des légumes racines', 'Prendre la lumière du jour, le matin surtout', 'Dormir un peu plus quand les nuits s’allongent', 'Des fibres et des aliments fermentés dans l’assiette'],
      plantes: [['Thym', 'Thymus vulgaris'], ['Sureau noir', 'Sambucus nigra'], ['Églantier', 'Rosa canina'], ['Échinacée', 'Echinacea purpurea']],
      marche: 'Courges, pommes, poires, champignons, châtaignes, raisin.' },
    { id: 'hiver', n: 'L’hiver', verbe: 'on se ressource', debut: [11, 21], ph: 'hiver',
      t: 'Le froid, le peu de lumière, la fatigue de fin d’année. L’hiver demande de ralentir, de manger chaud et de garder du temps pour soi.',
      gestes: ['Dormir davantage, le corps le demande', 'Des plats chauds, mijotés, des épices douces', 'Sortir quand même, chaque jour, à la lumière', 'Bouger doucement : marche, étirements', 'Garder un moment pour soi, à l’abri'],
      plantes: [['Thym', 'Thymus vulgaris'], ['Romarin', 'Salvia rosmarinus'], ['Gingembre', 'Zingiber officinale'], ['Citron', 'Citrus limon']],
      marche: 'Poireaux, choux, carottes, oranges, clémentines, kiwis.' }
  ],

  /* le questionnaire de vitalité : il compose la demande, il ne conclut rien */
  questionnaire: [
    { id: 'sommeil', n: 'Le sommeil', q: 'Ces temps-ci, vos nuits ?', ph: 'q-sommeil', plante: ['Camomille', 'Matricaria chamomilla'],
      r: ['Je dors plutôt bien', 'Je mets du temps à m’endormir', 'Je me réveille la nuit', 'Des nuits qui ne reposent pas'] },
    { id: 'energie', n: 'L’énergie', q: 'Et dans la journée ?', ph: 'q-energie', plante: ['Romarin', 'Salvia rosmarinus'],
      r: ['En forme, la plupart du temps', 'Un coup de mou l’après-midi', 'Sans élan dès le matin', 'Cela dépend des jours'] },
    { id: 'digestion', n: 'La digestion', q: 'Après les repas ?', ph: 'q-digestion', plante: ['Menthe', 'Mentha'],
      r: ['Rien à signaler', 'Une lourdeur après manger', 'Des ballonnements', 'Un transit irrégulier'] },
    { id: 'stress', n: 'Le stress', q: 'Et la tête, en ce moment ?', ph: 'q-stress', plante: ['Lavande', 'Lavandula angustifolia'],
      r: ['Plutôt calme', 'Des tensions par moments', 'Les pensées qui tournent', 'Le sentiment d’être débordé'] }
  ],

  /* le pied de page : d'autres pages possibles, propres au métier */
  autresPages: ['Les ateliers et les conférences', 'Le carnet de recettes de saison', 'Les fleurs de Bach, une à une', 'Le journal du cabinet', 'Les bons cadeaux', 'Les consultations en visio']
};
