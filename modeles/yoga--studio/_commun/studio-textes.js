/* Famille « yoga, DA Le studio » (09/12/2026) : les mots du métier, vrais pour n'importe quel professeur de yoga.
   Rien ici n'est un fait sur un professeur en particulier : ni horaire, ni prix, ni diplôme. */
window.YOGA_TEXTES = {
  styles: {
    hatha: { nom: 'Hatha', anim: 'tenir', niveau: 'Tous niveaux, idéal pour commencer',
      texte: 'Le yoga des postures tenues et posées sur le souffle. On entre dans une posture, on y reste quelques respirations, on en ressort doucement.',
      pour: 'Pour découvrir le yoga, retrouver de la mobilité et apprendre à respirer.' },
    vinyasa: { nom: 'Vinyasa', anim: 'vague', niveau: 'Dès que l’on connaît les bases',
      texte: 'Les postures s’enchaînent au rythme de la respiration, sans pause, comme une danse lente. Le corps chauffe et la tête se vide.',
      pour: 'Pour bouger, se renforcer et se défouler sans brusquer.' },
    yin: { nom: 'Yin', anim: 'lent', niveau: 'Tous niveaux',
      texte: 'Peu de postures, au sol, tenues longtemps (souvent plusieurs minutes), avec des coussins et des briques. On ne pousse pas : on relâche.',
      pour: 'Pour s’assouplir, ralentir, décrocher d’une semaine chargée.' },
    kundalini: { nom: 'Kundalini', anim: 'pouls', niveau: 'Tous niveaux',
      texte: 'Des mouvements répétés, des respirations dynamiques, de la méditation, parfois des chants. Un yoga de l’énergie et de l’attention.',
      pour: 'Pour se remettre en mouvement et retrouver de l’élan.' },
    ashtanga: { nom: 'Ashtanga', anim: 'lourd', niveau: 'Plutôt pour ceux qui pratiquent déjà',
      texte: 'Une série de postures toujours la même, dans le même ordre, sur un souffle continu. Exigeant et régulier : on progresse à vue d’œil.',
      pour: 'Pour se renforcer, aimer la régularité, aller plus loin.' },
    prenatal: { nom: 'Prénatal', anim: 'rond', niveau: 'Pendant la grossesse',
      texte: 'Des postures adaptées à chaque trimestre, de la place pour le dos et le bassin, de la respiration pour le jour J. Avec l’accord de votre sage-femme ou de votre médecin.',
      pour: 'Pour les futures mamans, débutantes comprises.' },
    enfants: { nom: 'Enfants', anim: 'saute', niveau: 'Selon l’âge',
      texte: 'Des postures en histoires et en jeux, un peu de respiration, un moment de calme à la fin. On bouge, on se concentre, on apprend à se poser.',
      pour: 'Pour les enfants qui ont besoin de bouger, et de se poser.' },
    nidra: { nom: 'Nidra', anim: 'leger', niveau: 'Tous niveaux, aucune posture',
      texte: 'Allongé, immobile, guidé par la voix : une relaxation profonde, entre la veille et le sommeil. Il n’y a rien à réussir, seulement à se laisser faire.',
      pour: 'Pour ceux qui dorment mal ou n’arrivent pas à décrocher.' }
  },
  lieux: {
    salle: { nom: 'En salle', mot: 'Salle', texte: 'Des cours collectifs en petit groupe, chaque semaine, à heure fixe.' },
    'plein-air': { nom: 'En plein air', mot: 'Dehors', texte: 'Aux beaux jours, le tapis dans l’herbe : un parc, un jardin, le bord de l’eau.' },
    domicile: { nom: 'Chez vous', mot: 'Chez vous', texte: 'Un cours particulier à la maison, à votre rythme, pour vous seul ou entre proches.' },
    entreprise: { nom: 'En entreprise', mot: 'Au bureau', texte: 'Une pause yoga pour une équipe, dans une salle de réunion, sans tenue spéciale.' },
    'en-ligne': { nom: 'En ligne', mot: 'En ligne', texte: 'Le cours en direct depuis votre salon : un tapis, un écran, et c’est parti.' }
  },
  envies: {
    detente: { nom: 'Me détendre', mot: 'Se détendre' },
    force: { nom: 'Me renforcer', mot: 'Se renforcer' },
    souplesse: { nom: 'M’assouplir', mot: 'S’assouplir' },
    sommeil: { nom: 'Mieux dormir', mot: 'Mieux dormir' }
  },
  niveaux: {
    debut: { nom: 'Jamais pratiqué', phrase: 'Je n’ai jamais fait de yoga.' },
    peu: { nom: 'Un peu', phrase: 'J’ai déjà un peu pratiqué.' },
    regulier: { nom: 'Régulièrement', phrase: 'Je pratique régulièrement.' }
  },
  verites: [
    ['Souple', 'Pas besoin d’être souple pour commencer : on le devient en pratiquant.'],
    ['Tenue', 'Une tenue dans laquelle on bouge bien suffit. On pratique pieds nus.'],
    ['Niveau', 'Chaque posture a sa version simple. On fait avec le corps du jour.'],
    ['Souffle', 'Respirer, ça s’apprend aussi. C’est même par là qu’on commence.']
  ],
  avant: [
    ['Arrivez', 'dix minutes avant', 'Le temps de vous installer, de vous présenter et de signaler une douleur ou une grossesse.'],
    ['Mangez', 'léger', 'Le ventre plutôt vide : un repas deux heures avant, c’est bien.'],
    ['Habillez-vous', 'souple', 'Un pantalon qui suit les mouvements, un haut pas trop ample.'],
    ['Écoutez-vous', 'toujours', 'Rien ne doit faire mal. On s’arrête, on adapte, on souffle.']
  ],
  questions: [
    ['Je ne suis pas souple du tout. Est-ce grave ?', 'Pas du tout : c’est la raison la plus courante de commencer. La souplesse vient avec la pratique, pas avant.'],
    ['Que faut-il apporter ?', 'Une tenue confortable et une bouteille d’eau. Ici, si les tapis sont prêtés ou s’il faut apporter le sien.'],
    ['Combien de temps dure un cours ?', 'Souvent une heure à une heure et quart, relaxation comprise. Ici, la durée exacte de vos cours.'],
    ['Et si j’ai mal quelque part, ou si je suis enceinte ?', 'Dites-le avant le cours : les postures s’adaptent. En cas de doute, demandez l’avis de votre médecin.'],
    ['Peut-on essayer avant de s’engager ?', 'Ici, si vous proposez un cours d’essai, et comment le réserver.']
  ],
  plusDePages: ['Stages et retraites', 'Yoga en entreprise', 'Cours en ligne', 'Carte cadeau', 'Les postures expliquées', 'Ateliers du week-end', 'Yoga prénatal', 'Méditation'],
  avertissement: 'Le yoga ne remplace pas un avis médical. En cas de douleur, de grossesse ou de problème de santé, parlez-en à votre médecin et prévenez votre professeur.'
};
