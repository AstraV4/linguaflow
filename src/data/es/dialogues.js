// Dialogues audio en espagnol (Espagne), 2 par niveau de A1 à B1. Même format que l'anglais.
// Les identifiants « dlg-es-… » sont déclarés comme scénarios du coach dans src/lib/prompt.js.

export const DIALOGUES_ES = [
  /* ---------- A1 ---------- */
  {
    id: 'es-bar', level: 'A1', title: 'En el bar', fr: 'Commander à boire et des tapas',
    voices: { A: 'm', B: 'f' }, speakers: { A: 'Camarero', B: 'Léa' },
    lines: [
      ['A', '¡Buenas! ¿Qué te pongo?', 'Bonjour ! Qu’est-ce que je te sers ?'],
      ['B', 'Hola. Una caña, por favor.', 'Bonjour. Une petite bière, s’il te plaît.'],
      ['A', 'Muy bien. ¿Algo para comer?', 'Très bien. Quelque chose à manger ?'],
      ['B', 'Sí, una ración de patatas bravas.', 'Oui, une portion de patatas bravas.'],
      ['A', '¿Algo más?', 'Autre chose ?'],
      ['B', 'No, nada más, gracias. ¿Cuánto es?', 'Non, rien d’autre, merci. Combien ça fait ?'],
      ['A', 'Son seis euros con cincuenta.', 'Ça fait six euros cinquante.'],
      ['B', 'Aquí tienes. ¡Gracias!', 'Tiens, voilà. Merci !'],
    ],
    phrases: [['¿Qué te pongo?', 'Qu’est-ce que je te sers ?'], ['una caña', 'une petite bière pression'], ['¿Algo más?', 'Autre chose ?'], ['¿Cuánto es?', 'Combien ça fait ?']],
    questions: [
      { q: 'Que boit Léa ?', o: ['Un café', 'Une petite bière', 'Un jus d’orange'], a: 1, why: '« Una caña, por favor. »' },
      { q: 'Que mange-t-elle ?', o: ['Des patatas bravas', 'Une tortilla', 'Du jambon'], a: 0, why: '« Una ración de patatas bravas. »' },
      { q: 'Combien paie-t-elle ?', o: ['5,60 €', '6,50 €', '16,50 €'], a: 1, why: '« Seis euros con cincuenta » = 6,50 €.' },
    ],
    roleplay: { learner: 'Léa, la cliente', partner: 'a friendly waiter in a busy tapas bar in Madrid who speaks to customers with tú', opener: '¡Buenas! ¿Qué te pongo?' },
  },
  {
    id: 'es-companero', level: 'A1', title: 'El nuevo compañero de piso', fr: 'Faire connaissance avec un colocataire',
    voices: { A: 'm', B: 'f' }, speakers: { A: 'Pablo', B: 'Chloé' },
    lines: [
      ['A', 'Hola, ¿eres la nueva compañera de piso?', 'Salut, tu es la nouvelle colocataire ?'],
      ['B', 'Sí, soy Chloé. Encantada.', 'Oui, je suis Chloé. Enchantée.'],
      ['A', 'Encantado, yo soy Pablo. ¿De dónde eres?', 'Enchanté, moi c’est Pablo. D’où viens-tu ?'],
      ['B', 'Soy de Nantes, en Francia. ¿Y tú?', 'Je viens de Nantes, en France. Et toi ?'],
      ['A', 'Yo soy de aquí, de Sevilla. ¿Qué haces en España?', 'Moi, je suis d’ici, de Séville. Qu’est-ce que tu fais en Espagne ?'],
      ['B', 'Estudio Medicina en la universidad.', 'J’étudie la médecine à l’université.'],
      ['A', '¡Qué bien! Mi habitación es la primera a la izquierda.', 'Super ! Ma chambre est la première à gauche.'],
      ['B', 'Perfecto. ¡Hasta luego, Pablo!', 'Parfait. À plus tard, Pablo !'],
    ],
    phrases: [['Encantada / encantado.', 'Enchantée / enchanté.'], ['¿De dónde eres?', 'D’où viens-tu ?'], ['Estudio Medicina.', 'J’étudie la médecine.'], ['a la izquierda', 'à gauche']],
    questions: [
      { q: 'D’où vient Chloé ?', o: ['De Nantes', 'De Nancy', 'De Séville'], a: 0, why: '« Soy de Nantes, en Francia. »' },
      { q: 'Qu’étudie-t-elle ?', o: ['Le droit', 'La médecine', 'L’espagnol'], a: 1, why: '« Estudio Medicina. »' },
      { q: 'Où est la chambre de Pablo ?', o: ['La première à droite', 'La première à gauche', 'Au fond du couloir'], a: 1, why: '« La primera a la izquierda. »' },
    ],
    roleplay: { learner: 'Chloé, la nouvelle colocataire', partner: 'Pablo, a friendly student from Seville meeting his new flatmate for the first time', opener: 'Hola, ¿eres la nueva compañera de piso?' },
  },

  /* ---------- A2 ---------- */
  {
    id: 'es-hotel', level: 'A2', title: 'En la recepción del hotel', fr: 'Arriver à l’hôtel avec une réservation',
    voices: { A: 'f', B: 'm' }, speakers: { A: 'Recepcionista', B: 'Hugo' },
    lines: [
      ['A', 'Buenas tardes, ¿en qué puedo ayudarle?', 'Bonjour, que puis-je faire pour vous ?'],
      ['B', 'Buenas tardes. Tengo una reserva a nombre de Hugo Martin.', 'Bonjour. J’ai une réservation au nom de Hugo Martin.'],
      ['A', 'Un momento… Sí, una habitación doble para tres noches. ¿Me deja su pasaporte?', 'Un instant… Oui, une chambre double pour trois nuits. Vous me donnez votre passeport ?'],
      ['B', 'Aquí tiene. ¿El desayuno está incluido?', 'Voici. Le petit-déjeuner est compris ?'],
      ['A', 'Sí, se sirve de siete a diez y media en la primera planta.', 'Oui, il est servi de sept heures à dix heures et demie au premier étage.'],
      ['B', 'Muy bien. ¿Y a qué hora hay que dejar la habitación?', 'Très bien. Et à quelle heure faut-il libérer la chambre ?'],
      ['A', 'Antes de las doce. Su habitación es la 215. Aquí tiene la llave.', 'Avant midi. Votre chambre est la 215. Voici la clé.'],
      ['B', 'Muchas gracias.', 'Merci beaucoup.'],
    ],
    phrases: [['Tengo una reserva a nombre de…', 'J’ai une réservation au nom de…'], ['¿El desayuno está incluido?', 'Le petit-déjeuner est compris ?'], ['dejar la habitación', 'libérer la chambre'], ['Aquí tiene.', 'Voici (en vouvoyant).']],
    questions: [
      { q: 'Combien de nuits Hugo a-t-il réservées ?', o: ['Deux', 'Trois', 'Quatre'], a: 1, why: '« Para tres noches. »' },
      { q: 'Où sert-on le petit-déjeuner ?', o: ['Au rez-de-chaussée', 'Au premier étage', 'Dans la chambre'], a: 1, why: '« En la primera planta. »' },
      { q: 'Avant quelle heure faut-il libérer la chambre ?', o: ['10 h 30', '11 h', 'Midi'], a: 2, why: '« Antes de las doce. »' },
    ],
    roleplay: { learner: 'Hugo, le client', partner: 'a polite hotel receptionist in Granada who addresses guests with usted', opener: 'Buenas tardes, ¿en qué puedo ayudarle?' },
  },
  {
    id: 'es-tren', level: 'A2', title: 'En la estación de tren', fr: 'Acheter un billet de train',
    voices: { A: 'm', B: 'f' }, speakers: { A: 'Taquillero', B: 'Inès' },
    lines: [
      ['B', 'Hola, quería un billete para Toledo, por favor.', 'Bonjour, je voudrais un billet pour Tolède, s’il vous plaît.'],
      ['A', '¿De ida o de ida y vuelta?', 'Aller simple ou aller-retour ?'],
      ['B', 'De ida y vuelta. Vuelvo el domingo por la tarde.', 'Aller-retour. Je reviens dimanche après-midi.'],
      ['A', 'Hay un tren a las diez y cuarto. Llega a las once menos diez.', 'Il y a un train à dix heures et quart. Il arrive à onze heures moins dix.'],
      ['B', 'Perfecto. ¿Cuánto cuesta?', 'Parfait. Combien ça coûte ?'],
      ['A', 'Son veinticuatro euros. Sale del andén cinco.', 'Ça fait vingt-quatre euros. Il part du quai cinq.'],
      ['B', '¿Puedo pagar con tarjeta?', 'Je peux payer par carte ?'],
      ['A', 'Sí, claro. ¡Buen viaje!', 'Oui, bien sûr. Bon voyage !'],
    ],
    phrases: [['quería un billete para…', 'je voudrais un billet pour…'], ['de ida y vuelta', 'aller-retour'], ['el andén', 'le quai'], ['¿Puedo pagar con tarjeta?', 'Je peux payer par carte ?']],
    questions: [
      { q: 'Quel billet achète Inès ?', o: ['Un aller simple', 'Un aller-retour', 'Un abonnement'], a: 1, why: '« De ida y vuelta. »' },
      { q: 'À quelle heure part le train ?', o: ['10 h 15', '10 h 45', '11 h 10'], a: 0, why: '« A las diez y cuarto. »' },
      { q: 'De quel quai part-il ?', o: ['Quai 2', 'Quai 5', 'Quai 15'], a: 1, why: '« Sale del andén cinco. »' },
    ],
    roleplay: { learner: 'Inès, la voyageuse', partner: 'a ticket office clerk at Madrid Atocha station selling a train ticket', opener: 'Buenos días, ¿adónde viaja?' },
  },

  /* ---------- B1 ---------- */
  {
    id: 'es-medico', level: 'B1', title: 'En el centro de salud', fr: 'Expliquer ses symptômes au médecin',
    voices: { A: 'f', B: 'm' }, speakers: { A: 'Doctora', B: 'Nathan' },
    lines: [
      ['A', 'Pase, siéntese. ¿Qué le pasa?', 'Entrez, asseyez-vous. Qu’est-ce qui ne va pas ?'],
      ['B', 'Desde hace tres días me duele mucho la garganta y tengo fiebre.', 'Depuis trois jours, j’ai très mal à la gorge et j’ai de la fièvre.'],
      ['A', '¿Tiene tos también?', 'Vous toussez aussi ?'],
      ['B', 'Un poco, sobre todo por la noche. Y estoy muy cansado.', 'Un peu, surtout la nuit. Et je suis très fatigué.'],
      ['A', 'A ver… Tiene la garganta muy roja. Parece una infección vírica.', 'Voyons… Vous avez la gorge très rouge. On dirait une infection virale.'],
      ['B', '¿Necesito antibióticos?', 'J’ai besoin d’antibiotiques ?'],
      ['A', 'No, los antibióticos no sirven contra los virus. Le recomiendo que descanse y que beba mucha agua.', 'Non, les antibiotiques ne servent à rien contre les virus. Je vous recommande de vous reposer et de boire beaucoup d’eau.'],
      ['B', 'De acuerdo. ¿Y si no me pongo mejor?', 'D’accord. Et si je ne vais pas mieux ?'],
      ['A', 'Si dura más de una semana, vuelva a verme.', 'Si ça dure plus d’une semaine, revenez me voir.'],
    ],
    phrases: [['¿Qué le pasa?', 'Qu’est-ce qui ne va pas ?'], ['Me duele la garganta.', 'J’ai mal à la gorge.'], ['Le recomiendo que descanse.', 'Je vous recommande de vous reposer (subjonctif).'], ['ponerse mejor', 'aller mieux']],
    questions: [
      { q: 'Depuis combien de temps Nathan est-il malade ?', o: ['Un jour', 'Trois jours', 'Une semaine'], a: 1, why: '« Desde hace tres días. »' },
      { q: 'Pourquoi n’a-t-il pas d’antibiotiques ?', o: ['Il est allergique', 'Ils n’agissent pas contre les virus', 'La pharmacie est fermée'], a: 1, why: '« Los antibióticos no sirven contra los virus. »' },
      { q: 'Que lui conseille la médecin ?', o: ['Faire du sport', 'Se reposer et boire beaucoup d’eau', 'Revenir demain'], a: 1, why: '« Que descanse y que beba mucha agua. »' },
    ],
    roleplay: { learner: 'Nathan, le patient', partner: 'a kind family doctor in a Spanish health centre (centro de salud) who addresses the patient with usted and gives simple advice; never give real medical diagnoses beyond the role-play', opener: 'Pase, siéntese. ¿Qué le pasa?' },
  },
  {
    id: 'es-piso', level: 'B1', title: 'Visitar un piso de alquiler', fr: 'Visiter un appartement à louer',
    voices: { A: 'm', B: 'f' }, speakers: { A: 'Propietario', B: 'Sarah' },
    lines: [
      ['A', 'Pase, pase. Este es el salón. Como ve, es muy luminoso.', 'Entrez, entrez. Voici le salon. Comme vous voyez, il est très lumineux.'],
      ['B', 'Es precioso. ¿Cuántos metros tiene el piso?', 'Il est magnifique. L’appartement fait combien de mètres carrés ?'],
      ['A', 'Setenta metros, con dos habitaciones y un baño.', 'Soixante-dix mètres, avec deux chambres et une salle de bains.'],
      ['B', '¿Y cuánto es el alquiler al mes?', 'Et le loyer est de combien par mois ?'],
      ['A', 'Novecientos euros, con los gastos de comunidad incluidos.', 'Neuf cents euros, charges de copropriété comprises.'],
      ['B', '¿Hay que pagar fianza?', 'Faut-il verser une caution ?'],
      ['A', 'Sí, un mes de fianza. Si le interesa, necesito que me envíe su contrato de trabajo.', 'Oui, un mois de caution. Si cela vous intéresse, j’ai besoin que vous m’envoyiez votre contrat de travail.'],
      ['B', 'Me interesa mucho. Se lo envío esta misma tarde.', 'Ça m’intéresse beaucoup. Je vous l’envoie dès cet après-midi.'],
    ],
    phrases: [['el alquiler', 'le loyer, la location'], ['los gastos de comunidad', 'les charges de copropriété'], ['la fianza', 'la caution'], ['Se lo envío.', 'Je vous l’envoie (pronoms COI + COD).']],
    questions: [
      { q: 'Combien de chambres a l’appartement ?', o: ['Une', 'Deux', 'Trois'], a: 1, why: '« Dos habitaciones. »' },
      { q: 'Quel est le loyer ?', o: ['700 €', '900 €', '970 €'], a: 1, why: '« Novecientos euros. »' },
      { q: 'Que doit envoyer Sarah ?', o: ['Son passeport', 'Son contrat de travail', 'Une lettre de motivation'], a: 1, why: '« Necesito que me envíe su contrato de trabajo. »' },
    ],
    roleplay: { learner: 'Sarah, la locataire', partner: 'a landlord in Valencia showing a flat for rent to a prospective tenant, using usted', opener: 'Pase, pase. Este es el salón. ¿Qué le parece?' },
  },
]
