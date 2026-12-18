// Leçons supplémentaires (vocabulaire thématique et expressions) et mini-quiz de fin de leçon.
// Quiz : q = question, o = choix, a = index de la bonne réponse, why = explication en français.

export const EXTRA_LESSONS = {
  A1: [
    {
      type: 'vocabulaire',
      title: 'La famille',
      rule: 'Les liens de parenté de base. Attention : parents désigne seulement le père et la mère ; pour « les parents » au sens de la famille élargie, on dit relatives.',
      examples: [['My sister is a nurse.', 'Ma sœur est infirmière.'], ['I have two brothers.', 'J’ai deux frères.'], ['Her husband is from Ireland.', 'Son mari est irlandais.'], ['My grandparents live in the countryside.', 'Mes grands-parents vivent à la campagne.']],
      mistake: ['All my parents came to the wedding.', 'All my relatives came to the wedding.'],
      quiz: [
        { q: 'La fille de mes parents (pas moi) est ma…', o: ['sister', 'daughter', 'cousin'], a: 0, why: 'Sister = sœur. Daughter = fille (l’enfant de quelqu’un).' },
        { q: 'Comment dit-on « mon mari » ?', o: ['my wife', 'my husband', 'my uncle'], a: 1, why: 'Husband = mari, wife = femme (épouse).' },
        { q: 'Oncles, tantes et cousins sont mes…', o: ['parents', 'relatives', 'grandparents'], a: 1, why: 'Relatives = la famille au sens large. Parents = uniquement le père et la mère.' },
      ],
    },
    {
      type: 'vocabulaire',
      title: 'La journée et l’heure',
      rule: 'Pour la routine : get up, have breakfast, go to work, have lunch, go to bed. Pour l’heure : at seven (o’clock), half past seven (7 h 30), (a) quarter to eight (7 h 45). On ne dit pas « 7h » comme en français.',
      examples: [['I get up at seven o’clock.', 'Je me lève à 7 heures.'], ['We have lunch at half past twelve.', 'Nous déjeunons à midi et demie.'], ['The film starts at quarter to nine.', 'Le film commence à 9 h moins le quart.']],
      mistake: ['I get up at 7h.', 'I get up at seven (o’clock). / I get up at 7 a.m.'],
      quiz: [
        { q: '« Half past six » signifie…', o: ['5 h 30', '6 h 30', '6 h 15'], a: 1, why: 'Half past six = la demie après six heures, donc 6 h 30.' },
        { q: 'Comment dit-on « prendre le petit-déjeuner » ?', o: ['take breakfast', 'have breakfast', 'eat the breakfast'], a: 1, why: 'On dit have breakfast / lunch / dinner, sans article.' },
        { q: '« Quarter to ten » signifie…', o: ['9 h 45', '10 h 15', '10 h 45'], a: 0, why: 'To = « moins » : dix heures moins le quart, soit 9 h 45.' },
      ],
    },
    {
      type: 'expressions',
      title: 'Formules de politesse',
      rule: 'Please (s’il vous plaît), thank you / thanks, you’re welcome (je vous en prie, en réponse à un merci), excuse me (pour attirer l’attention), sorry (pour s’excuser).',
      examples: [['“Thank you!” “You’re welcome.”', '« Merci ! » « Je vous en prie. »'], ['Excuse me, where is the station?', 'Excusez-moi, où est la gare ?'], ['“How are you?” “Fine, thanks. And you?”', '« Comment ça va ? » « Bien, merci. Et vous ? »']],
      mistake: ['“Thank you!” “Please.”', '“Thank you!” “You’re welcome.”'],
      quiz: [
        { q: 'Quelqu’un vous dit « Thank you! ». Vous répondez…', o: ['Please.', 'You’re welcome.', 'Excuse me.'], a: 1, why: 'Please sert à demander, pas à répondre à un merci.' },
        { q: 'Pour demander votre chemin à un inconnu, vous commencez par…', o: ['Sorry me,', 'Excuse me,', 'Pardon me please,'], a: 1, why: 'Excuse me sert à attirer poliment l’attention de quelqu’un.' },
        { q: 'Vous marchez sur le pied de quelqu’un. Vous dites…', o: ['Sorry!', 'You’re welcome!', 'Please!'], a: 0, why: 'Sorry = pardon, désolé : pour s’excuser.' },
      ],
    },
    {
      type: 'expressions',
      title: 'Premiers phrasal verbs',
      rule: 'Un phrasal verb = verbe + petit mot (up, down, on, off, in…) qui change le sens. Les plus utiles au début : get up, sit down, come in, turn on / turn off.',
      examples: [['Please come in and sit down.', 'Entrez et asseyez-vous, je vous en prie.'], ['Can you turn off the TV?', 'Tu peux éteindre la télé ?'], ['I get up early on Mondays.', 'Je me lève tôt le lundi.']],
      mistake: ['Can you open the light?', 'Can you turn on the light?'],
      quiz: [
        { q: '« Allumer la lumière » se dit…', o: ['open the light', 'turn on the light', 'light on'], a: 1, why: 'On « tourne » les appareils : turn on (allumer), turn off (éteindre).' },
        { q: '« Asseyez-vous » se dit…', o: ['Sit down, please.', 'Sit up, please.', 'Seat, please.'], a: 0, why: 'Sit down = s’asseoir.' },
        { q: 'Quelqu’un frappe à la porte. Vous dites…', o: ['Come on!', 'Come in!', 'Come up!'], a: 1, why: 'Come in = entrer. Come on = allez !, dépêche-toi !' },
      ],
    },
  ],
  A2: [
    {
      type: 'vocabulaire',
      title: 'En voyage',
      rule: 'Book a room (réserver), check in / check out (arriver / quitter l’hôtel ou s’enregistrer à l’aéroport), a return ticket (aller-retour, UK), a platform (un quai), a delay (un retard). Un voyage se dit a trip ou a journey ; travel est surtout un verbe.',
      examples: [['I’d like to book a double room.', 'Je voudrais réserver une chambre double.'], ['A return ticket to Oxford, please.', 'Un aller-retour pour Oxford, s’il vous plaît.'], ['The train leaves from platform 4.', 'Le train part du quai 4.'], ['There is a two-hour delay.', 'Il y a deux heures de retard.']],
      mistake: ['We did a great travel to Italy.', 'We had a great trip to Italy.'],
      quiz: [
        { q: '« Un quai de gare » se dit…', o: ['a quay', 'a platform', 'a dock'], a: 1, why: 'Platform = quai de gare. Quay = quai d’un port.' },
        { q: 'Complétez : « We had a lovely ___ to Scotland. »', o: ['travel', 'trip', 'voyage'], a: 1, why: 'A trip = un voyage (souvent court). Travel s’emploie surtout comme verbe.' },
        { q: '« Un retard » se dit…', o: ['a delay', 'a late', 'a retard'], a: 0, why: 'A delay = un retard. The train is late = le train est en retard.' },
      ],
    },
    {
      type: 'vocabulaire',
      title: 'Au restaurant et dans les magasins',
      rule: 'The menu (la carte), a starter (une entrée, UK ; appetizer en US), a main course (un plat principal), the bill (l’addition, UK ; the check en US). Pour commander : Can I have…? / I’d like… Pour le prix : How much is it?',
      examples: [['Can I have the menu, please?', 'Je peux avoir la carte, s’il vous plaît ?'], ['I’d like the fish as a main course.', 'Je voudrais le poisson en plat principal.'], ['Could we have the bill, please?', 'Pourrions-nous avoir l’addition, s’il vous plaît ?'], ['How much is this jacket?', 'Combien coûte cette veste ?']],
      mistake: ['Can I have the addition, please?', 'Can I have the bill, please? (US : the check)'],
      quiz: [
        { q: '« L’addition » au Royaume-Uni se dit…', o: ['the addition', 'the bill', 'the note'], a: 1, why: 'The bill (UK) ou the check (US). Addition = une addition au sens mathématique.' },
        { q: '« Une entrée » (au restaurant, en anglais britannique) se dit…', o: ['an entry', 'a starter', 'an entrance'], a: 1, why: 'A starter (UK), an appetizer (US). Entrance = l’entrée d’un bâtiment.' },
        { q: 'Pour commander poliment :', o: ['I want a coffee.', 'I’d like a coffee, please.', 'Give me coffee.'], a: 1, why: 'I’d like… (I would like) est la formule polie.' },
      ],
    },
    {
      type: 'expressions',
      title: 'Phrasal verbs du quotidien',
      rule: 'Look for (chercher), find out (découvrir, apprendre une information), give up (abandonner, arrêter), pick up (ramasser, aller chercher quelqu’un), wake up (se réveiller).',
      examples: [['I’m looking for my keys.', 'Je cherche mes clés.'], ['I found out the truth yesterday.', 'J’ai appris la vérité hier.'], ['She gave up smoking last year.', 'Elle a arrêté de fumer l’année dernière.'], ['Can you pick me up at the station?', 'Tu peux venir me chercher à la gare ?']],
      mistake: ['I search my keys.', 'I’m looking for my keys.'],
      quiz: [
        { q: '« Je cherche mon téléphone » :', o: ['I look my phone.', 'I’m looking for my phone.', 'I’m searching my phone.'], a: 1, why: 'Look for = chercher. Search sans « for » signifie fouiller (search a room).' },
        { q: '« Give up » signifie…', o: ['donner', 'abandonner, arrêter', 'monter'], a: 1, why: 'Give up = abandonner ; give up smoking = arrêter de fumer.' },
        { q: '« I’ll pick you up at 8. » signifie…', o: ['Je passe te prendre à 8 h.', 'Je te soulève à 8 h.', 'Je te réveille à 8 h.'], a: 0, why: 'Pick somebody up = passer prendre quelqu’un (en voiture, à la gare…).' },
      ],
    },
    {
      type: 'expressions',
      title: 'Make ou do ?',
      rule: 'Make : créer ou produire quelque chose (make a cake, make a mistake, make a phone call, make friends, make money). Do : effectuer une tâche ou une activité (do homework, do the shopping, do the housework, do your best).',
      examples: [['I made a cake for her birthday.', 'J’ai fait un gâteau pour son anniversaire.'], ['I have to do my homework.', 'Je dois faire mes devoirs.'], ['She makes friends easily.', 'Elle se fait facilement des amis.'], ['Just do your best.', 'Fais de ton mieux, c’est tout.']],
      mistake: ['I have to make my homework.', 'I have to do my homework.'],
      quiz: [
        { q: 'Complétez : « I ___ a mistake. »', o: ['did', 'made', 'had'], a: 1, why: 'On dit make a mistake.' },
        { q: 'Complétez : « Who ___ the shopping today? »', o: ['does', 'makes', 'takes'], a: 0, why: 'Do the shopping, do the housework : des tâches.' },
        { q: 'Complétez : « She ___ a lot of money. »', o: ['does', 'makes', 'wins'], a: 1, why: 'Make money = gagner de l’argent (par son travail). Win = gagner un prix, un match.' },
      ],
    },
  ],
  B1: [
    {
      type: 'vocabulaire',
      title: 'Le travail',
      rule: 'Apply for a job (postuler), a job interview (un entretien), a colleague, a salary (salaire annuel) ou wages (paie à l’heure ou à la semaine), a deadline (date limite), be in charge of (être responsable de). Work est indénombrable ; un emploi = a job.',
      examples: [['I’ve applied for a job in Dublin.', 'J’ai postulé pour un emploi à Dublin.'], ['My interview is on Tuesday.', 'Mon entretien est mardi.'], ['She is in charge of the marketing team.', 'Elle est responsable de l’équipe marketing.'], ['The deadline is next Friday.', 'La date limite est vendredi prochain.']],
      mistake: ['I’m looking for a work.', 'I’m looking for a job. (ou : for work)'],
      quiz: [
        { q: '« Postuler à un emploi » :', o: ['postulate for a job', 'apply for a job', 'candidate a job'], a: 1, why: 'Apply for a job. Postulate = poser comme hypothèse.' },
        { q: 'Complétez : « She found ___ in a bank. »', o: ['a work', 'a job', 'a labour'], a: 1, why: 'Work est indénombrable : pas de « a ». On dit a job.' },
        { q: '« Être responsable de » :', o: ['be in charge of', 'be responsible to', 'be charged with'], a: 0, why: 'Be in charge of = avoir la responsabilité de. Be charged with = être inculpé de.' },
      ],
    },
    {
      type: 'vocabulaire',
      title: 'Émotions : bored ou boring ?',
      rule: 'Adjectif en -ed : ce que ressent la personne (I’m bored = je m’ennuie). Adjectif en -ing : ce qui provoque le sentiment (it’s boring = c’est ennuyeux). Même logique pour interested / interesting, tired / tiring, excited / exciting, embarrassed / embarrassing.',
      examples: [['I’m bored. This film is boring.', 'Je m’ennuie. Ce film est ennuyeux.'], ['She’s interested in history.', 'Elle s’intéresse à l’histoire.'], ['What an exciting match!', 'Quel match passionnant !'], ['I was so embarrassed!', 'J’avais tellement honte !']],
      mistake: ['I am boring in this class.', 'I am bored in this class.'],
      quiz: [
        { q: 'Vous vous ennuyez. Vous dites…', o: ['I’m boring.', 'I’m bored.', 'I’m boredom.'], a: 1, why: 'I’m boring = je suis ennuyeux (pour les autres) !' },
        { q: 'Complétez : « The trip was very ___. »', o: ['tired', 'tiring', 'tire'], a: 1, why: 'Le voyage provoque la fatigue : tiring. Moi, je suis tired.' },
        { q: '« I’m embarrassed » signifie…', o: ['Je suis enceinte.', 'Je suis gêné.', 'Je suis embarrassé par un objet lourd.'], a: 1, why: 'Embarrassed = gêné, mal à l’aise. Enceinte = pregnant !' },
      ],
    },
    {
      type: 'expressions',
      title: 'Phrasal verbs : la suite',
      rule: 'Get on with (bien s’entendre avec), look forward to (avoir hâte de, suivi d’un nom ou d’un verbe en -ing), run out of (être à court de), put off (reporter), turn down (refuser une offre ; baisser le volume).',
      examples: [['I get on well with my boss.', 'Je m’entends bien avec mon patron.'], ['I look forward to hearing from you.', 'Dans l’attente de votre réponse.'], ['We’ve run out of milk.', 'Nous n’avons plus de lait.'], ['They put off the meeting until Monday.', 'Ils ont reporté la réunion à lundi.']],
      mistake: ['I look forward to see you.', 'I look forward to seeing you.'],
      quiz: [
        { q: 'Complétez : « I’m looking forward to ___ you. »', o: ['see', 'seeing', 'saw'], a: 1, why: 'Dans look forward to, « to » est une préposition : elle est suivie de -ing.' },
        { q: '« We’ve run out of coffee » signifie…', o: ['Nous avons renversé le café.', 'Nous n’avons plus de café.', 'Nous sommes sortis prendre un café.'], a: 1, why: 'Run out of = épuiser son stock, ne plus avoir de.' },
        { q: '« Reporter une réunion » :', o: ['report a meeting', 'put off a meeting', 'put on a meeting'], a: 1, why: 'Put off = reporter. Report = faire un compte rendu, signaler.' },
      ],
    },
    {
      type: 'expressions',
      title: 'Donner son avis',
      rule: 'In my opinion…, I think (that)…, as far as I’m concerned… Pour réagir : I agree (with you), I don’t agree / I disagree, I’m not so sure about that. Agree est un verbe : pas de « be » devant.',
      examples: [['In my opinion, it’s too expensive.', 'À mon avis, c’est trop cher.'], ['I totally agree with you.', 'Je suis tout à fait d’accord avec toi.'], ['I’m not so sure about that.', 'Je n’en suis pas si sûr.'], ['As far as I’m concerned, it’s fine.', 'En ce qui me concerne, ça me va.']],
      mistake: ['I am agree with you.', 'I agree with you.'],
      quiz: [
        { q: '« Je suis d’accord » :', o: ['I am agree.', 'I agree.', 'I’m agreeing.'], a: 1, why: 'Agree est un verbe : I agree, I don’t agree.' },
        { q: '« À mon avis » :', o: ['To my opinion', 'In my opinion', 'For my opinion'], a: 1, why: 'On dit in my opinion.' },
        { q: 'Pour exprimer un désaccord poli :', o: ['You’re wrong.', 'I’m not so sure about that.', 'No way, stupid.'], a: 1, why: 'I’m not so sure about that nuance le désaccord sans brusquer.' },
      ],
    },
  ],
  B2: [
    {
      type: 'vocabulaire',
      title: 'Santé et bien-être',
      rule: 'A headache (mal de tête), a sore throat (mal de gorge), catch a cold (attraper un rhume), a prescription (une ordonnance), sprain your ankle (se fouler la cheville), recover from (se remettre de).',
      examples: [['I’ve got a terrible headache.', 'J’ai un terrible mal de tête.'], ['I think I’ve caught a cold.', 'Je crois que j’ai attrapé un rhume.'], ['The doctor gave me a prescription.', 'Le médecin m’a fait une ordonnance.'], ['She’s recovering from the flu.', 'Elle se remet de la grippe.']],
      mistake: ['I took a cold.', 'I caught a cold.'],
      quiz: [
        { q: '« Une ordonnance » :', o: ['an ordinance', 'a prescription', 'an order'], a: 1, why: 'Prescription = ordonnance médicale. Ordinance = un arrêté municipal.' },
        { q: '« J’ai mal à la gorge » :', o: ['I have a sore throat.', 'I have bad at the throat.', 'My throat makes me bad.'], a: 0, why: 'Sore = douloureux : a sore throat.' },
        { q: '« Se remettre d’une maladie » :', o: ['recover from', 'remit from', 'heal of'], a: 0, why: 'Recover from an illness.' },
      ],
    },
    {
      type: 'vocabulaire',
      title: 'Environnement',
      rule: 'Climate change, greenhouse gases (gaz à effet de serre), renewable energy (énergie renouvelable), waste (déchets ; gaspillage), recycle, sustainable (durable), reduce our carbon footprint (réduire notre empreinte carbone), pollute (polluer).',
      examples: [['We need more renewable energy.', 'Nous avons besoin de plus d’énergies renouvelables.'], ['Food waste is a huge problem.', 'Le gaspillage alimentaire est un énorme problème.'], ['Is this project sustainable?', 'Ce projet est-il durable ?'], ['Cars pollute the air.', 'Les voitures polluent l’air.']],
      mistake: ['Factories polluate the rivers.', 'Factories pollute the rivers.'],
      quiz: [
        { q: '« Durable » (respectueux de l’environnement) :', o: ['durable', 'sustainable', 'lasting'], a: 1, why: 'Sustainable = durable au sens écologique. Durable en anglais = solide, résistant.' },
        { q: '« Les déchets » :', o: ['the waste', 'the dechets', 'the trashes'], a: 0, why: 'Waste (indénombrable). On dit aussi rubbish (UK) ou trash / garbage (US).' },
        { q: '« Polluer » :', o: ['polluate', 'pollute', 'pollutate'], a: 1, why: 'Pollute, pollution, polluted.' },
      ],
    },
    {
      type: 'expressions',
      title: 'Expressions idiomatiques courantes',
      rule: 'Elles ne se traduisent pas mot à mot : break the ice (briser la glace), a piece of cake (un jeu d’enfant), under the weather (patraque), cost an arm and a leg (coûter les yeux de la tête), hit the nail on the head (mettre le doigt dessus).',
      examples: [['The exam was a piece of cake.', 'L’examen était un jeu d’enfant.'], ['I’m feeling a bit under the weather.', 'Je suis un peu patraque.'], ['That car cost an arm and a leg.', 'Cette voiture a coûté les yeux de la tête.'], ['You’ve hit the nail on the head.', 'Tu as mis le doigt dessus.']],
      mistake: ['It cost the eyes of the head.', 'It cost an arm and a leg.'],
      quiz: [
        { q: '« It’s a piece of cake » signifie…', o: ['C’est délicieux.', 'C’est très facile.', 'C’est une petite part.'], a: 1, why: 'A piece of cake = un jeu d’enfant.' },
        { q: '« Coûter les yeux de la tête » :', o: ['cost the eyes of the head', 'cost an arm and a leg', 'cost a head'], a: 1, why: 'En anglais, ce sont un bras et une jambe !' },
        { q: '« I’m under the weather » signifie…', o: ['Je suis patraque.', 'Je suis sous la pluie.', 'Je suis météorologue.'], a: 0, why: 'Under the weather = un peu malade, pas en forme.' },
      ],
    },
    {
      type: 'expressions',
      title: 'Mots de liaison : nuancer un argument',
      rule: 'Although / even though + sujet + verbe (bien que). Despite / in spite of + nom ou -ing (malgré). However (cependant) en début de phrase, suivi d’une virgule. Whereas (alors que, pour opposer). Therefore (par conséquent).',
      examples: [['Although it was raining, we went out.', 'Bien qu’il pleuve, nous sommes sortis.'], ['Despite the rain, we went out.', 'Malgré la pluie, nous sommes sortis.'], ['It’s cheap. However, it’s not very good.', 'C’est bon marché. Cependant, ce n’est pas très bon.'], ['He likes tea, whereas I prefer coffee.', 'Il aime le thé, alors que je préfère le café.']],
      mistake: ['Despite it was raining, we went out.', 'Although it was raining, we went out. / Despite the rain, we went out.'],
      quiz: [
        { q: 'Complétez : « ___ being tired, she kept working. »', o: ['Although', 'Despite', 'However'], a: 1, why: 'Despite + -ing ou un nom. Although est suivi d’un sujet + verbe.' },
        { q: 'Complétez : « ___ he’s rich, he isn’t happy. »', o: ['Even though', 'Despite', 'In spite of'], a: 0, why: 'Even though + sujet + verbe.' },
        { q: '« Par conséquent » :', o: ['therefore', 'whereas', 'despite'], a: 0, why: 'Therefore introduit une conséquence.' },
      ],
    },
  ],
  C1: [
    {
      type: 'vocabulaire',
      title: 'Vocabulaire professionnel avancé',
      rule: 'A stakeholder (partie prenante), a trade-off (un compromis entre deux avantages), streamline (rationaliser, simplifier), outsource (externaliser), the bottom line (le résultat net ; l’essentiel), carry out (réaliser, mener à bien). Attention : realise = se rendre compte.',
      examples: [['We need to consult all the stakeholders.', 'Nous devons consulter toutes les parties prenantes.'], ['There’s a trade-off between speed and quality.', 'Il faut arbitrer entre rapidité et qualité.'], ['They outsourced their customer service.', 'Ils ont externalisé leur service client.'], ['The bottom line is that we need more staff.', 'L’essentiel, c’est qu’il nous faut plus de personnel.']],
      mistake: ['We must realise this project by June.', 'We must carry out this project by June.'],
      quiz: [
        { q: '« Réaliser un projet » :', o: ['realise a project', 'carry out a project', 'make real a project'], a: 1, why: 'Realise = se rendre compte. Mener à bien = carry out, complete.' },
        { q: '« A trade-off » est…', o: ['un accord commercial', 'un compromis entre deux avantages', 'une remise'], a: 1, why: 'Trade-off = arbitrage : on sacrifie un peu de l’un pour gagner l’autre.' },
        { q: '« Externaliser » :', o: ['outsource', 'outrun', 'outline'], a: 0, why: 'Outsource = confier à un prestataire extérieur.' },
      ],
    },
    {
      type: 'vocabulaire',
      title: 'Médias et information',
      rule: 'A headline (un gros titre), coverage (la couverture médiatique), biased (partial, orienté), a reliable source (une source fiable), misinformation (fausse information), go viral (devenir viral). Journal désigne une revue spécialisée ou un journal intime ; un quotidien = a newspaper.',
      examples: [['The story made the headlines.', 'L’histoire a fait les gros titres.'], ['This article is clearly biased.', 'Cet article est clairement partial.'], ['Always check if the source is reliable.', 'Vérifiez toujours que la source est fiable.'], ['The video went viral overnight.', 'La vidéo est devenue virale du jour au lendemain.']],
      mistake: ['I read it in a journal this morning.', 'I read it in the newspaper this morning.'],
      quiz: [
        { q: '« Un journal » (quotidien d’information) :', o: ['a journal', 'a newspaper', 'a diary'], a: 1, why: 'Newspaper. A journal = revue spécialisée ; a diary = journal intime ou agenda.' },
        { q: '« Biased » signifie…', o: ['partial, orienté', 'bilingue', 'bien informé'], a: 0, why: 'Biased = qui manque d’objectivité.' },
        { q: '« Une source fiable » :', o: ['a reliable source', 'a faithful source', 'a trusting source'], a: 0, why: 'Reliable = fiable.' },
      ],
    },
    {
      type: 'expressions',
      title: 'Phrasal verbs avancés',
      rule: 'Come up with (trouver une idée), put up with (supporter, tolérer), bring about (provoquer, entraîner), look into (examiner, se pencher sur), carry out (effectuer). Support en anglais signifie soutenir, pas supporter.',
      examples: [['She came up with a brilliant idea.', 'Elle a eu une idée brillante.'], ['I can’t put up with this noise any more.', 'Je ne supporte plus ce bruit.'], ['The reform brought about major changes.', 'La réforme a entraîné des changements majeurs.'], ['We’ll look into the problem.', 'Nous allons examiner le problème.']],
      mistake: ['I can’t support this noise.', 'I can’t put up with this noise. (ou : I can’t stand this noise.)'],
      quiz: [
        { q: '« Je ne supporte pas son attitude » :', o: ['I can’t support his attitude.', 'I can’t put up with his attitude.', 'I can’t bear up his attitude.'], a: 1, why: 'Put up with ou stand = supporter, tolérer. Support = soutenir.' },
        { q: '« Come up with a solution » signifie…', o: ['trouver une solution', 'monter avec une solution', 'rejeter une solution'], a: 0, why: 'Come up with = imaginer, proposer.' },
        { q: '« Look into » signifie…', o: ['regarder dedans', 'enquêter, examiner', 'admirer'], a: 1, why: 'Look into a problem = se pencher dessus.' },
      ],
    },
    {
      type: 'expressions',
      title: 'Idiomes du monde professionnel',
      rule: 'Be on the fence (hésiter, ne pas prendre parti), cut corners (bâcler pour gagner du temps), the elephant in the room (le sujet que tout le monde évite), go the extra mile (faire un effort supplémentaire), a blessing in disguise (un mal pour un bien).',
      examples: [['I’m still on the fence about the offer.', 'J’hésite encore au sujet de l’offre.'], ['Don’t cut corners on safety.', 'Ne bâclez pas la sécurité.'], ['She always goes the extra mile for clients.', 'Elle se donne toujours à fond pour les clients.'], ['Losing that job was a blessing in disguise.', 'Perdre ce travail a été un mal pour un bien.']],
      mistake: ['Stop to cut corners.', 'Stop cutting corners.'],
      quiz: [
        { q: '« The elephant in the room » désigne…', o: ['une personne encombrante', 'un sujet évident que personne n’ose aborder', 'un gros projet'], a: 1, why: 'Le problème que tout le monde voit mais évite.' },
        { q: '« A blessing in disguise » :', o: ['un mal pour un bien', 'une bénédiction cachée à l’église', 'un déguisement'], a: 0, why: 'Une chose négative en apparence qui se révèle positive.' },
        { q: 'Complétez : « Stop ___ corners! »', o: ['to cut', 'cutting', 'cut'], a: 1, why: 'Stop + -ing = arrêter de faire. Stop + to = s’arrêter pour faire.' },
      ],
    },
  ],
  C2: [
    {
      type: 'vocabulaire',
      title: 'Nuances : regarder',
      rule: 'Look at (regarder), glance at (jeter un coup d’œil), stare at (fixer, dévisager), gaze at (contempler longuement), glimpse / catch a glimpse of (apercevoir furtivement), peer at (scruter, avec difficulté).',
      examples: [['She glanced at her watch.', 'Elle a jeté un coup d’œil à sa montre.'], ['Don’t stare at people, it’s rude.', 'Ne dévisage pas les gens, c’est impoli.'], ['We gazed at the stars for hours.', 'Nous avons contemplé les étoiles pendant des heures.'], ['I caught a glimpse of the singer.', 'J’ai aperçu le chanteur un instant.']],
      mistake: ['He stared quickly at his phone.', 'He glanced at his phone.'],
      quiz: [
        { q: 'Un regard rapide :', o: ['stare', 'glance', 'gaze'], a: 1, why: 'Glance = coup d’œil. Stare et gaze durent.' },
        { q: 'Regarder fixement, avec insistance :', o: ['stare', 'glimpse', 'peek'], a: 0, why: 'Stare at = fixer, dévisager.' },
        { q: '« Contempler un paysage » :', o: ['glance at the view', 'gaze at the view', 'peer the view'], a: 1, why: 'Gaze = regarder longuement, avec admiration ou rêverie.' },
      ],
    },
    {
      type: 'vocabulaire',
      title: 'Le registre soutenu',
      rule: 'À l’écrit formel, on remplace les mots courants : get → obtain / receive, buy → purchase, help → assist, ask for → request, enough → sufficient, start → commence, more → further (further information).',
      examples: [['I would like to request further information.', 'Je souhaiterais obtenir des informations complémentaires.'], ['Tickets may be purchased online.', 'Les billets peuvent être achetés en ligne.'], ['The ceremony will commence at noon.', 'La cérémonie débutera à midi.']],
      mistake: ['(Lettre formelle) I want to get more info.', 'I would like to obtain further information.'],
      quiz: [
        { q: 'Équivalent soutenu de « buy » :', o: ['purchase', 'pursue', 'procure'], a: 0, why: 'Purchase. Procure existe mais signifie plutôt se procurer, souvent avec difficulté.' },
        { q: '« Des informations complémentaires » (registre formel) :', o: ['more infos', 'further information', 'additional informations'], a: 1, why: 'Information est indénombrable : further information.' },
        { q: 'Équivalent soutenu de « help » :', o: ['assist', 'attend', 'assess'], a: 0, why: 'Assist = aider. Attend = assister à ; assess = évaluer.' },
      ],
    },
    {
      type: 'expressions',
      title: 'Proverbes',
      rule: 'Ils ont souvent un équivalent français, mais avec d’autres images : don’t count your chickens before they’ve hatched (il ne faut pas vendre la peau de l’ours…), the early bird catches the worm (l’avenir appartient à ceux qui se lèvent tôt), every cloud has a silver lining (à quelque chose malheur est bon), when in Rome, do as the Romans do (à Rome, fais comme les Romains).',
      examples: [['Don’t count your chickens before they’ve hatched.', 'Il ne faut pas vendre la peau de l’ours avant de l’avoir tué.'], ['The early bird catches the worm.', 'L’avenir appartient à ceux qui se lèvent tôt.'], ['Every cloud has a silver lining.', 'À quelque chose malheur est bon.']],
      mistake: ['Don’t sell the bear’s skin before killing it.', 'Don’t count your chickens before they’ve hatched.'],
      quiz: [
        { q: 'Équivalent de « Il ne faut pas vendre la peau de l’ours avant de l’avoir tué » :', o: ['Don’t count your chickens before they’ve hatched.', 'Don’t sell the bear’s skin.', 'Don’t cry over spilt milk.'], a: 0, why: 'En anglais, on compte les poussins avant l’éclosion.' },
        { q: '« Every cloud has a silver lining » signifie…', o: ['Après la pluie, le beau temps / à quelque chose malheur est bon.', 'Il va pleuvoir.', 'Tout ce qui brille n’est pas or.'], a: 0, why: 'Toute situation difficile a un côté positif.' },
        { q: '« The early bird catches the worm » :', o: ['Le premier arrivé est le premier servi / l’avenir appartient à ceux qui se lèvent tôt.', 'Les oiseaux mangent tôt.', 'Il faut se méfier de l’eau qui dort.'], a: 0, why: 'Celui qui agit tôt est récompensé.' },
      ],
    },
    {
      type: 'expressions',
      title: 'Phrasal verbs à plusieurs sens',
      rule: 'Un même phrasal verb peut avoir plusieurs sens selon le contexte. Pick up : ramasser, apprendre sans effort, reprendre (une activité qui s’améliore). Take off : décoller, enlever, connaître un succès soudain. Make out : distinguer (à peine), comprendre, prétendre.',
      examples: [['I picked up some Italian in Rome.', 'J’ai appris un peu d’italien à Rome, sur le tas.'], ['Sales have picked up this month.', 'Les ventes ont repris ce mois-ci.'], ['Her career really took off.', 'Sa carrière a vraiment décollé.'], ['I could barely make out the words.', 'Je distinguais à peine les mots.']],
      mistake: ['Sales have taken up this year.', 'Sales have picked up this year.'],
      quiz: [
        { q: '« I picked up some Spanish in Mexico » signifie…', o: ['J’ai appris un peu d’espagnol sur place.', 'J’ai ramassé de l’espagnol.', 'J’ai récupéré un Espagnol.'], a: 0, why: 'Pick up = apprendre sans cours, par immersion.' },
        { q: '« The plane took off » signifie…', o: ['L’avion a décollé.', 'L’avion a été retiré.', 'L’avion a atterri.'], a: 0, why: 'Take off = décoller (land = atterrir).' },
        { q: '« I can’t make out what he’s saying » signifie…', o: ['Je n’arrive pas à comprendre ce qu’il dit.', 'Je ne peux pas inventer ce qu’il dit.', 'Je ne peux pas l’embrasser.'], a: 0, why: 'Make out = distinguer, déchiffrer.' },
      ],
    },
  ],
}

// Mini-quiz des leçons de grammaire existantes, repérées par leur titre.
export const GRAMMAR_QUIZ = {
  'Le verbe « to be »': [
    { q: '« J’ai 30 ans » :', o: ['I have 30 years.', 'I am 30.', 'I have 30.'], a: 1, why: 'L’âge s’exprime avec be : I am 30 (years old).' },
    { q: 'Complétez : « They ___ from Canada. »', o: ['is', 'am', 'are'], a: 2, why: 'They are.' },
    { q: '« J’ai froid » :', o: ['I have cold.', 'I am cold.', 'I make cold.'], a: 1, why: 'Faim, soif, froid, chaud : be hungry, thirsty, cold, hot.' },
  ],
  'Présent simple : le « -s » de la 3e personne': [
    { q: 'Complétez : « My brother ___ football every Sunday. »', o: ['play', 'plays', 'playing'], a: 1, why: 'He / she / it → -s : plays.' },
    { q: 'Complétez : « She ___ to work by bus. »', o: ['gos', 'goes', 'go'], a: 1, why: 'Go → goes (-es après o).' },
    { q: 'Quelle phrase est correcte ?', o: ['He watch TV.', 'He watchs TV.', 'He watches TV.'], a: 2, why: 'Après ch, on ajoute -es : watches.' },
  ],
  'There is / there are': [
    { q: '« Il y a trois chambres » :', o: ['There is three bedrooms.', 'There are three bedrooms.', 'It has three bedrooms.'], a: 1, why: 'Pluriel : there are.' },
    { q: '« Il y a un problème » :', o: ['There is a problem.', 'It has a problem.', 'There are a problem.'], a: 0, why: 'Singulier : there is.' },
    { q: 'Question : « Y a-t-il une pharmacie ici ? »', o: ['Is there a pharmacy here?', 'There is a pharmacy here?', 'Has it a pharmacy here?'], a: 0, why: 'On inverse : Is there…? / Are there…?' },
  ],
  'Les questions avec do / does': [
    { q: 'Complétez : « ___ he speak French? »', o: ['Do', 'Does', 'Is'], a: 1, why: '3e personne du singulier : does.' },
    { q: 'Quelle question est correcte ?', o: ['Where does he works?', 'Where does he work?', 'Where he works?'], a: 1, why: 'Après does, le verbe reste à la base verbale, sans -s.' },
    { q: 'Complétez : « What ___ you do at weekends? »', o: ['do', 'does', 'are'], a: 0, why: 'You → do.' },
  ],
  'Le prétérit (past simple)': [
    { q: '« Hier, j’ai vu Marie » :', o: ['Yesterday I have seen Marie.', 'Yesterday I saw Marie.', 'Yesterday I seed Marie.'], a: 1, why: 'Moment passé précis → prétérit ; see → saw.' },
    { q: 'Prétérit de « buy » :', o: ['buyed', 'bought', 'brought'], a: 1, why: 'Buy → bought. Brought vient de bring (apporter).' },
    { q: 'Complétez : « ___ you go out last night? »', o: ['Did', 'Do', 'Have'], a: 0, why: 'Question au prétérit : did + base verbale.' },
  ],
  'Le futur : going to ou will': [
    { q: 'Vous avez déjà acheté les billets : « I ___ visit Japan in May. »', o: ['will', 'am going to', 'go'], a: 1, why: 'Projet décidé à l’avance : be going to.' },
    { q: 'On sonne à la porte. Vous décidez sur le moment :', o: ['I’ll get it!', 'I’m going to get it!', 'I get it!'], a: 0, why: 'Décision spontanée : will.' },
    { q: 'Regardez ces nuages ! « It ___ rain. »', o: ['is going to', 'will to', 'goes to'], a: 0, why: 'Prévision fondée sur un indice visible : be going to.' },
  ],
  'Comparatifs et superlatifs': [
    { q: 'Comparatif de « good » :', o: ['gooder', 'more good', 'better'], a: 2, why: 'Good → better → the best.' },
    { q: 'Complétez : « This hotel is ___ than the other one. »', o: ['more cheap', 'cheaper', 'cheapest'], a: 1, why: 'Adjectif court : -er.' },
    { q: 'Complétez : « It’s ___ interesting book I’ve read. »', o: ['the most', 'the more', 'most'], a: 0, why: 'Superlatif d’un adjectif long : the most.' },
  ],
  'Indénombrables : advice, information, news': [
    { q: 'Complétez : « Can you give me ___ advice? »', o: ['an', 'some', 'many'], a: 1, why: 'Advice est indénombrable : some advice.' },
    { q: 'Complétez : « The news ___ terrible. »', o: ['are', 'is', 'were'], a: 1, why: 'News est singulier : the news is.' },
    { q: '« Mes bagages » :', o: ['my luggages', 'my luggage', 'my baggages'], a: 1, why: 'Luggage et baggage sont indénombrables.' },
  ],
  'Present perfect ou prétérit ?': [
    { q: 'Complétez : « I ___ to London last year. »', o: ['have been', 'went', 'have gone'], a: 1, why: 'Last year = moment passé précis → prétérit.' },
    { q: 'Complétez : « ___ you ever eaten sushi? »', o: ['Did', 'Have', 'Do'], a: 1, why: 'Expérience sans date (ever) → present perfect.' },
    { q: '« J’habite ici depuis 5 ans » :', o: ['I live here for 5 years.', 'I have lived here for 5 years.', 'I lived here since 5 years.'], a: 1, why: 'Action qui dure jusqu’à maintenant → present perfect + for.' },
  ],
  'For, since et ago': [
    { q: 'Complétez : « I’ve worked here ___ 2018. »', o: ['for', 'since', 'ago'], a: 1, why: 'Point de départ → since.' },
    { q: 'Complétez : « We’ve been married ___ twenty years. »', o: ['for', 'since', 'ago'], a: 0, why: 'Durée → for.' },
    { q: '« Je l’ai rencontré il y a deux ans » :', o: ['I met him two years ago.', 'I met him since two years.', 'I have met him two years ago.'], a: 0, why: 'Ago + prétérit.' },
  ],
  'Conditionnels 1 et 2': [
    { q: 'Complétez : « If it ___ tomorrow, we’ll cancel the picnic. »', o: ['will rain', 'rains', 'rained'], a: 1, why: 'Conditionnel 1 : if + présent.' },
    { q: 'Complétez : « If I ___ rich, I would buy a boat. »', o: ['am', 'would be', 'were'], a: 2, why: 'Conditionnel 2 : if + prétérit ; were est préféré avec I à l’écrit (was est courant à l’oral).' },
    { q: 'Quelle phrase est correcte ?', o: ['If I would know, I would tell you.', 'If I knew, I would tell you.', 'If I know, I would tell you.'], a: 1, why: 'Pas de would après if.' },
  ],
  'Mustn’t ou don’t have to ?': [
    { q: 'Le musée est gratuit : « You ___ pay. »', o: ['mustn’t', 'don’t have to', 'can’t to'], a: 1, why: 'Absence d’obligation → don’t have to.' },
    { q: 'C’est interdit : « You ___ park here. »', o: ['mustn’t', 'don’t have to', 'needn’t'], a: 0, why: 'Interdiction → mustn’t.' },
    { q: '« You don’t have to come » signifie…', o: ['Tu ne dois pas venir (interdit).', 'Tu n’es pas obligé de venir.', 'Tu ne peux pas venir.'], a: 1, why: 'Don’t have to = ce n’est pas nécessaire.' },
  ],
  'La voix passive': [
    { q: 'Complétez : « This book ___ by Orwell. »', o: ['wrote', 'was written', 'has write'], a: 1, why: 'Passif : be + participe passé.' },
    { q: 'Complétez : « The results ___ next week. »', o: ['will announce', 'will be announced', 'are announce'], a: 1, why: 'Passif au futur : will be + participe passé.' },
    { q: 'Participe passé de « build » :', o: ['builded', 'built', 'build'], a: 1, why: 'Build → built → built.' },
  ],
  'Le conditionnel 3 : les regrets': [
    { q: 'Complétez : « If she ___ harder, she would have passed. »', o: ['had studied', 'would have studied', 'studied'], a: 0, why: 'If + past perfect.' },
    { q: 'Complétez : « If I had seen you, I ___ hello. »', o: ['would say', 'would have said', 'had said'], a: 1, why: 'Would have + participe passé.' },
    { q: '« Si j’avais su, je ne serais pas venu » :', o: ['If I knew, I wouldn’t come.', 'If I had known, I wouldn’t have come.', 'If I would have known, I wouldn’t come.'], a: 1, why: 'Regret sur le passé → conditionnel 3.' },
  ],
  'Le discours indirect': [
    { q: '« I’m hungry », he said. → He said he ___ hungry.', o: ['is', 'was', 'has been'], a: 1, why: 'On recule d’un temps : am → was.' },
    { q: 'Complétez : « She ___ me she was leaving. »', o: ['said', 'told', 'spoke'], a: 1, why: 'Tell + la personne : she told me.' },
    { q: '« I have finished », she said. → She said she ___.', o: ['had finished', 'has finished', 'finished'], a: 0, why: 'Present perfect → past perfect.' },
  ],
  'Wish et if only': [
    { q: '« J’aimerais avoir une voiture » :', o: ['I wish I have a car.', 'I wish I had a car.', 'I wish I would have a car.'], a: 1, why: 'Regret présent : wish + prétérit.' },
    { q: '« Je regrette de ne pas être venu » :', o: ['I wish I came.', 'I wish I had come.', 'I wish I come.'], a: 1, why: 'Regret passé : wish + past perfect.' },
    { q: 'Complétez : « If only it ___ so cold! »', o: ['isn’t', 'wasn’t / weren’t', 'won’t be'], a: 1, why: 'If only + prétérit pour le présent (weren’t en registre soutenu).' },
  ],
  'L’inversion après une expression négative': [
    { q: 'Complétez : « Rarely ___ such talent. »', o: ['I have seen', 'have I seen', 'I saw'], a: 1, why: 'Rarely en tête → inversion : have I seen.' },
    { q: 'Complétez : « Not only ___ late, but he also forgot the keys. »', o: ['he was', 'was he', 'he is'], a: 1, why: 'Not only en tête → inversion.' },
    { q: 'Complétez : « No sooner had we arrived ___ it started to rain. »', o: ['than', 'when', 'that'], a: 0, why: 'No sooner… than (= à peine… que).' },
  ],
  'Les propositions participiales': [
    { q: '« Après avoir fini, il est parti » :', o: ['Having finished, he left.', 'Finished, he left.', 'Have finished, he left.'], a: 0, why: 'Action antérieure : having + participe passé.' },
    { q: 'Quelle phrase est correcte ?', o: ['Walking home, the rain started.', 'Walking home, I got caught in the rain.', 'Walking home, it started to rain.'], a: 1, why: 'Le sujet de la proposition principale doit être celui qui marche (I).' },
    { q: '« Ne sachant pas quoi faire, elle a appelé sa mère » :', o: ['Not knowing what to do, she called her mother.', 'Knowing not what to do…', 'Don’t knowing what to do…'], a: 0, why: 'La négation se place devant le participe : not knowing.' },
  ],
  'La mise en relief (cleft sentences)': [
    { q: '« C’est Paul qui a gagné » :', o: ['It’s Paul who won.', 'This is Paul that he won.', 'It’s Paul which won.'], a: 0, why: 'It is / was … who (pour une personne).' },
    { q: '« Ce que je veux, c’est dormir » :', o: ['What I want is to sleep.', 'What I want, it is to sleep.', 'That I want is sleep.'], a: 0, why: 'What … is … sans « it » de reprise.' },
    { q: 'Complétez : « It was in 2010 ___ we met. »', o: ['when', 'that', 'which'], a: 1, why: 'Après it was + complément, on emploie that.' },
  ],
  'Déduire sur le passé : must have, can’t have': [
    { q: 'Les rues sont mouillées : « It ___ rained. »', o: ['must have', 'can’t have', 'mustn’t have'], a: 0, why: 'Déduction quasi certaine → must have.' },
    { q: 'Il était avec moi toute la soirée : « He ___ done it. »', o: ['must have', 'can’t have', 'should have'], a: 1, why: 'Impossibilité → can’t have.' },
    { q: '« Elle a peut-être oublié » :', o: ['She might have forgotten.', 'She must forget.', 'She can’t have forgot.'], a: 0, why: 'Possibilité → might / may / could have.' },
  ],
  'Le subjonctif anglais': [
    { q: 'Complétez : « They insisted that she ___ present. »', o: ['is', 'be', 'was'], a: 1, why: 'Subjonctif : base verbale, be.' },
    { q: 'Complétez : « It’s vital that he ___ on time. »', o: ['arrives', 'arrive', 'arrived'], a: 1, why: 'Pas de -s au subjonctif : arrive (ou should arrive, surtout en anglais britannique).' },
    { q: 'Quelle phrase relève du registre soutenu ?', o: ['I suggest that he come early.', 'I suggest him to come early.', 'I suggest he to come early.'], a: 0, why: 'Suggest that + sujet + base verbale. « Suggest him to » est incorrect.' },
  ],
  'Nuancer et atténuer (hedging)': [
    { q: 'Quelle formulation est la plus nuancée ?', o: ['This proves it.', 'This would seem to suggest that…', 'This is 100 % true.'], a: 1, why: 'Would seem to suggest atténue l’affirmation.' },
    { q: '« Arguably » signifie…', o: ['sans doute, on pourrait soutenir que', 'de manière agressive', 'certainement pas'], a: 0, why: 'Arguably = on peut défendre l’idée que.' },
    { q: 'Complétez : « It is ___ believed that… »', o: ['widely', 'largely open', 'hugely'], a: 0, why: 'It is widely believed that… = il est communément admis que…' },
  ],
  'Ellipse et reprises': [
    { q: '« I love jazz. » « ___ ! » (moi aussi)', o: ['So do I', 'So am I', 'Me neither'], a: 0, why: 'Reprise avec l’auxiliaire du verbe : love → do.' },
    { q: '« I can’t drive. » « ___ ! » (moi non plus)', o: ['Me too', 'Neither can I', 'So can I'], a: 1, why: 'Phrase négative → neither + auxiliaire + sujet.' },
    { q: '« Is it going to rain? » « I’m afraid ___. »', o: ['yes', 'so', 'it'], a: 1, why: 'I’m afraid so = j’en ai bien peur.' },
  ],
  'Collocations : le mot juste': [
    { q: 'Complétez : « We have to ___ the deadline. »', o: ['meet', 'respect', 'hold'], a: 0, why: 'Meet a deadline.' },
    { q: 'Complétez : « ___ rain » (forte pluie)', o: ['strong', 'heavy', 'big'], a: 1, why: 'Heavy rain, heavy traffic.' },
    { q: 'Complétez : « Please ___ in mind that… »', o: ['keep', 'hold', 'put'], a: 0, why: 'Keep in mind ou bear in mind.' },
  ],
}
