// Dialogues audio : 2 mises en situation par niveau du CECR.
// Chaque dialogue : voix des personnages (f / f2 = femme, m / m2 = homme), répliques (en / fr), expressions clés, questions de compréhension,
// et un rôle à rejouer avec Flo (le coach IA joue « partner », l'apprenant joue « learner »).
// Les identifiants « dlg-… » sont aussi déclarés dans src/lib/prompt.js (scénarios du coach).

export const DIALOGUES = [
  /* ---------- A1 ---------- */
  {
    id: 'cafe-order', level: 'A1', title: 'Au café', fr: 'Commander une boisson et payer',
    voices: { A: 'm', B: 'f' }, speakers: { A: 'Barista', B: 'Emma' },
    lines: [
      ['A', 'Hi! What can I get you?', 'Bonjour ! Qu’est-ce que je vous sers ?'],
      ['B', 'Can I have a cappuccino, please?', 'Je peux avoir un cappuccino, s’il vous plaît ?'],
      ['A', 'Sure. Small, medium or large?', 'Bien sûr. Petit, moyen ou grand ?'],
      ['B', 'Medium, please.', 'Moyen, s’il vous plaît.'],
      ['A', 'Is that to have here or to take away?', 'C’est sur place ou à emporter ?'],
      ['B', 'To take away, please. How much is it?', 'À emporter, s’il vous plaît. C’est combien ?'],
      ['A', 'That’s three pounds fifty.', 'Ça fait trois livres cinquante.'],
      ['B', 'Here you are. Thank you!', 'Voilà. Merci !'],
    ],
    phrases: [['Can I have…, please?', 'Je peux avoir…, s’il vous plaît ?'], ['to have here / to take away', 'sur place / à emporter'], ['How much is it?', 'C’est combien ?'], ['Here you are.', 'Voilà (en tendant quelque chose).']],
    questions: [
      { q: 'Que commande Emma ?', o: ['Un thé', 'Un cappuccino', 'Un chocolat chaud'], a: 1, why: '« Can I have a cappuccino, please? »' },
      { q: 'Quelle taille choisit-elle ?', o: ['Petit', 'Moyen', 'Grand'], a: 1, why: '« Medium, please. »' },
      { q: 'Combien paie-t-elle ?', o: ['£3.15', '£3.50', '£13.50'], a: 1, why: '« three pounds fifty » = 3,50 £.' },
    ],
    roleplay: { learner: 'Emma, la cliente', partner: 'a friendly barista in a busy London coffee shop', opener: 'Hi! What can I get you?' },
  },
  {
    id: 'new-neighbour', level: 'A1', title: 'Le nouveau voisin', fr: 'Se présenter à un voisin',
    voices: { A: 'm', B: 'f' }, speakers: { A: 'Tom', B: 'Léa' },
    lines: [
      ['A', 'Hello! Are you the new neighbour?', 'Bonjour ! Vous êtes la nouvelle voisine ?'],
      ['B', 'Yes, I am. I’m Léa. Nice to meet you.', 'Oui. Je m’appelle Léa. Enchantée.'],
      ['A', 'Nice to meet you too. I’m Tom. Where are you from?', 'Enchanté également. Moi, c’est Tom. D’où venez-vous ?'],
      ['B', 'I’m from Lyon, in France.', 'Je viens de Lyon, en France.'],
      ['A', 'Oh, lovely! What do you do?', 'Oh, super ! Qu’est-ce que vous faites dans la vie ?'],
      ['B', 'I’m a nurse. I work at the hospital near here.', 'Je suis infirmière. Je travaille à l’hôpital à côté.'],
      ['A', 'Great. If you need anything, I’m at number twelve.', 'Très bien. Si vous avez besoin de quoi que ce soit, je suis au numéro douze.'],
      ['B', 'Thank you, that’s very kind.', 'Merci, c’est très gentil.'],
    ],
    phrases: [['Nice to meet you.', 'Enchanté(e).'], ['Where are you from?', 'D’où venez-vous ?'], ['What do you do?', 'Que faites-vous dans la vie ?'], ['I’m a nurse.', 'Je suis infirmière (avec « a » devant le métier).']],
    questions: [
      { q: 'D’où vient Léa ?', o: ['De Londres', 'De Lyon', 'De Lille'], a: 1, why: '« I’m from Lyon, in France. »' },
      { q: 'Quel est le métier de Léa ?', o: ['Professeure', 'Infirmière', 'Médecin'], a: 1, why: '« I’m a nurse. »' },
      { q: 'Où habite Tom ?', o: ['Au numéro 2', 'Au numéro 12', 'Au numéro 20'], a: 1, why: '« I’m at number twelve. »' },
    ],
    roleplay: { learner: 'Léa, la nouvelle voisine', partner: 'Tom, a friendly British neighbour meeting the learner, who has just moved in next door', opener: 'Hello! Are you the new neighbour?' },
  },

  /* ---------- A2 ---------- */
  {
    id: 'hotel-checkin', level: 'A2', title: 'À la réception de l’hôtel', fr: 'Arriver à l’hôtel avec une réservation',
    voices: { A: 'f', B: 'm' }, speakers: { A: 'Réceptionniste', B: 'Hugo' },
    lines: [
      ['A', 'Good evening. How can I help you?', 'Bonsoir. Que puis-je faire pour vous ?'],
      ['B', 'Hi. I’ve got a reservation for two nights. My name is Hugo Martin.', 'Bonjour. J’ai une réservation pour deux nuits. Je m’appelle Hugo Martin.'],
      ['A', 'Let me check… Yes, a double room until Sunday. Can I see your passport, please?', 'Je vérifie… Oui, une chambre double jusqu’à dimanche. Puis-je voir votre passeport, s’il vous plaît ?'],
      ['B', 'Here it is. Is breakfast included?', 'Le voici. Le petit-déjeuner est-il compris ?'],
      ['A', 'Yes, it’s served from seven to ten in the restaurant.', 'Oui, il est servi de sept à dix heures au restaurant.'],
      ['B', 'Great. And what’s the Wi-Fi password?', 'Parfait. Et quel est le mot de passe du wifi ?'],
      ['A', 'It’s on the card with your key. You’re in room 304, on the third floor.', 'Il est sur la carte avec votre clé. Vous êtes dans la chambre 304, au troisième étage.'],
      ['B', 'Thanks a lot. Have a good evening!', 'Merci beaucoup. Bonne soirée !'],
    ],
    phrases: [['I’ve got a reservation for…', 'J’ai une réservation pour…'], ['Is breakfast included?', 'Le petit-déjeuner est-il compris ?'], ['What’s the Wi-Fi password?', 'Quel est le mot de passe du wifi ?'], ['on the third floor', 'au troisième étage']],
    questions: [
      { q: 'Combien de nuits Hugo a-t-il réservées ?', o: ['Une', 'Deux', 'Trois'], a: 1, why: '« a reservation for two nights »' },
      { q: 'Jusqu’à quelle heure sert-on le petit-déjeuner ?', o: ['9 h', '10 h', '11 h'], a: 1, why: '« from seven to ten »' },
      { q: 'Où trouve-t-il le mot de passe du wifi ?', o: ['Sur un panneau', 'Sur la carte avec la clé', 'Dans sa chambre'], a: 1, why: '« It’s on the card with your key. »' },
    ],
    roleplay: { learner: 'Hugo, le client qui arrive', partner: 'a polite hotel receptionist in Edinburgh checking in a guest who has a reservation', opener: 'Good evening. How can I help you?' },
  },
  {
    id: 'train-ticket', level: 'A2', title: 'À la gare', fr: 'Acheter un billet de train',
    voices: { A: 'm', B: 'f' }, speakers: { A: 'Guichetier', B: 'Chloé' },
    lines: [
      ['A', 'Next, please!', 'Au suivant !'],
      ['B', 'Hello. I’d like a ticket to Oxford, please.', 'Bonjour. Je voudrais un billet pour Oxford, s’il vous plaît.'],
      ['A', 'Single or return?', 'Aller simple ou aller-retour ?'],
      ['B', 'Return, please. I’m coming back tomorrow evening.', 'Aller-retour, s’il vous plaît. Je reviens demain soir.'],
      ['A', 'That’s twenty-eight pounds. The next train leaves at 10:15 from platform 6.', 'Ça fait vingt-huit livres. Le prochain train part à 10 h 15 du quai 6.'],
      ['B', 'Do I need to change trains?', 'Est-ce que je dois changer de train ?'],
      ['A', 'No, it’s a direct train. It takes about an hour.', 'Non, c’est un train direct. Il faut environ une heure.'],
      ['B', 'Perfect. Can I pay by card?', 'Parfait. Je peux payer par carte ?'],
      ['A', 'Of course.', 'Bien sûr.'],
    ],
    phrases: [['I’d like a ticket to…', 'Je voudrais un billet pour…'], ['Single or return?', 'Aller simple ou aller-retour ?'], ['Do I need to change trains?', 'Dois-je changer de train ?'], ['Can I pay by card?', 'Je peux payer par carte ?']],
    questions: [
      { q: 'Quel billet achète Chloé ?', o: ['Un aller simple', 'Un aller-retour', 'Un abonnement'], a: 1, why: '« Return, please. »' },
      { q: 'De quel quai part le train ?', o: ['Quai 4', 'Quai 6', 'Quai 10'], a: 1, why: '« from platform 6 »' },
      { q: 'Doit-elle changer de train ?', o: ['Oui, une fois', 'Oui, deux fois', 'Non, c’est direct'], a: 2, why: '« it’s a direct train »' },
    ],
    roleplay: { learner: 'Chloé, la voyageuse', partner: 'a ticket office clerk at London Paddington station selling a train ticket', opener: 'Next, please! Where are you travelling to today?' },
  },

  /* ---------- B1 ---------- */
  {
    id: 'doctor', level: 'B1', title: 'Chez le médecin', fr: 'Décrire ses symptômes',
    voices: { A: 'f', B: 'm' }, speakers: { A: 'Médecin', B: 'Nathan' },
    lines: [
      ['A', 'Come in and take a seat. What seems to be the problem?', 'Entrez et asseyez-vous. Qu’est-ce qui ne va pas ?'],
      ['B', 'I’ve had a sore throat and a temperature since Tuesday.', 'J’ai mal à la gorge et de la fièvre depuis mardi.'],
      ['A', 'I see. Have you been coughing as well?', 'Je vois. Vous toussez aussi ?'],
      ['B', 'A little, mostly at night. And I feel really tired.', 'Un peu, surtout la nuit. Et je me sens vraiment fatigué.'],
      ['A', 'Let me have a look… Your throat is quite red. It looks like a viral infection.', 'Laissez-moi regarder… Votre gorge est assez rouge. On dirait une infection virale.'],
      ['B', 'Do I need antibiotics?', 'Est-ce que j’ai besoin d’antibiotiques ?'],
      ['A', 'No, antibiotics don’t work against viruses. Rest, drink plenty of water and take paracetamol if you need it.', 'Non, les antibiotiques ne marchent pas contre les virus. Reposez-vous, buvez beaucoup d’eau et prenez du paracétamol si besoin.'],
      ['B', 'OK. And if I don’t feel better?', 'D’accord. Et si je ne me sens pas mieux ?'],
      ['A', 'If it lasts more than a week, come back and see me.', 'Si ça dure plus d’une semaine, revenez me voir.'],
    ],
    phrases: [['What seems to be the problem?', 'Qu’est-ce qui ne va pas ?'], ['I’ve had a sore throat since Tuesday.', 'J’ai mal à la gorge depuis mardi (present perfect + since).'], ['a temperature', 'de la fièvre (au Royaume-Uni)'], ['drink plenty of water', 'boire beaucoup d’eau']],
    questions: [
      { q: 'Depuis quand Nathan est-il malade ?', o: ['Depuis lundi', 'Depuis mardi', 'Depuis une semaine'], a: 1, why: '« since Tuesday »' },
      { q: 'Pourquoi le médecin ne prescrit-il pas d’antibiotiques ?', o: ['Ils sont trop chers', 'Ils n’agissent pas contre les virus', 'Nathan est allergique'], a: 1, why: '« antibiotics don’t work against viruses »' },
      { q: 'Quand doit-il revenir ?', o: ['Demain', 'Si ça dure plus d’une semaine', 'Dans un mois'], a: 1, why: '« If it lasts more than a week, come back »' },
    ],
    roleplay: { learner: 'Nathan, le patient', partner: 'a kind GP (family doctor) in England asking a patient about their symptoms and giving simple advice; never give real medical diagnoses beyond the role-play', opener: 'Come in and take a seat. What seems to be the problem?' },
  },
  {
    id: 'shop-return', level: 'B1', title: 'Rapporter un article', fr: 'Échanger ou se faire rembourser',
    voices: { A: 'f2', B: 'f' }, speakers: { A: 'Vendeuse', B: 'Inès' },
    lines: [
      ['A', 'Hi there, can I help you?', 'Bonjour, je peux vous aider ?'],
      ['B', 'Yes, I bought this jacket last week, but it’s too small.', 'Oui, j’ai acheté cette veste la semaine dernière, mais elle est trop petite.'],
      ['A', 'No problem. Have you got the receipt?', 'Pas de problème. Vous avez le ticket de caisse ?'],
      ['B', 'Yes, here it is. Could I exchange it for a larger size?', 'Oui, le voici. Pourrais-je l’échanger contre une taille au-dessus ?'],
      ['A', 'I’m afraid we’ve run out of large in this colour. We’ve only got it in grey.', 'Je crains que nous n’ayons plus de L dans cette couleur. Nous ne l’avons plus qu’en gris.'],
      ['B', 'Hmm, I’m not keen on grey. Could I get a refund instead?', 'Hum, je n’aime pas trop le gris. Pourrais-je plutôt être remboursée ?'],
      ['A', 'Of course. The money will go back on your card within five working days.', 'Bien sûr. L’argent sera recrédité sur votre carte sous cinq jours ouvrés.'],
      ['B', 'That’s great, thanks for your help.', 'Parfait, merci pour votre aide.'],
    ],
    phrases: [['Have you got the receipt?', 'Avez-vous le ticket de caisse ? (receipt ≠ recette)'], ['to exchange it for a larger size', 'l’échanger contre une taille au-dessus'], ['We’ve run out of…', 'Nous n’avons plus de…'], ['a refund', 'un remboursement']],
    questions: [
      { q: 'Quel est le problème avec la veste ?', o: ['Elle est abîmée', 'Elle est trop petite', 'Elle est trop chère'], a: 1, why: '« it’s too small »' },
      { q: 'Pourquoi Inès ne fait-elle pas d’échange ?', o: ['Le magasin refuse', 'Il n’y a plus sa taille dans sa couleur', 'Elle a perdu le ticket'], a: 1, why: '« we’ve run out of large in this colour »' },
      { q: 'Sous combien de temps sera-t-elle remboursée ?', o: ['Immédiatement', 'Cinq jours ouvrés', 'Un mois'], a: 1, why: '« within five working days »' },
    ],
    roleplay: { learner: 'Inès, la cliente', partner: 'a helpful shop assistant in a clothes shop handling a customer who wants to return an item', opener: 'Hi there, can I help you?' },
  },

  /* ---------- B2 ---------- */
  {
    id: 'job-interview', level: 'B2', title: 'Entretien d’embauche', fr: 'Parler de son parcours et de ses qualités',
    voices: { A: 'f', B: 'm' }, speakers: { A: 'Recruteuse', B: 'Julien' },
    lines: [
      ['A', 'Thanks for coming in, Julien. Could you tell me a bit about your background?', 'Merci d’être venu, Julien. Pourriez-vous me parler un peu de votre parcours ?'],
      ['B', 'Sure. I’ve been working as a project coordinator for four years, mainly in the events industry.', 'Bien sûr. Je suis coordinateur de projets depuis quatre ans, surtout dans l’événementiel.'],
      ['A', 'And why are you interested in this position?', 'Et pourquoi ce poste vous intéresse-t-il ?'],
      ['B', 'I’m looking for a role with more responsibility, and your company has a great reputation for training its staff.', 'Je cherche un poste avec plus de responsabilités, et votre entreprise a une excellente réputation pour la formation de ses employés.'],
      ['A', 'What would you say is your main weakness?', 'Quel serait, selon vous, votre principal point faible ?'],
      ['B', 'I used to find it hard to delegate, but I’ve learnt to trust my team and it’s made us far more efficient.', 'J’avais du mal à déléguer, mais j’ai appris à faire confiance à mon équipe et cela nous a rendus bien plus efficaces.'],
      ['A', 'That’s good to hear. Do you have any questions for us?', 'Ravie de l’entendre. Avez-vous des questions pour nous ?'],
      ['B', 'Yes — what would a typical day look like in this role?', 'Oui : à quoi ressemblerait une journée type à ce poste ?'],
    ],
    phrases: [['Could you tell me a bit about your background?', 'Pourriez-vous me parler de votre parcours ?'], ['I’ve been working as… for four years.', 'Je travaille comme… depuis quatre ans.'], ['I used to find it hard to…', 'Avant, j’avais du mal à…'], ['What would a typical day look like?', 'À quoi ressemblerait une journée type ?']],
    questions: [
      { q: 'Depuis combien de temps Julien est-il coordinateur ?', o: ['Deux ans', 'Quatre ans', 'Six ans'], a: 1, why: '« for four years »' },
      { q: 'Quel point faible mentionne-t-il ?', o: ['Il est souvent en retard', 'Il avait du mal à déléguer', 'Il parle trop'], a: 1, why: '« I used to find it hard to delegate »' },
      { q: 'Pourquoi veut-il ce poste ?', o: ['Pour gagner plus', 'Pour plus de responsabilités et la formation', 'Pour travailler de chez lui'], a: 1, why: '« a role with more responsibility… a great reputation for training »' },
    ],
    roleplay: { learner: 'Julien, le candidat', partner: 'a professional HR recruiter interviewing the learner for a project coordinator job in an international company', opener: 'Thanks for coming in. Could you tell me a bit about your background?' },
  },
  {
    id: 'landlord-complaint', level: 'B2', title: 'Un problème dans l’appartement', fr: 'Se plaindre poliment auprès du propriétaire',
    voices: { A: 'm', B: 'f' }, speakers: { A: 'Propriétaire', B: 'Sarah' },
    lines: [
      ['B', 'Hi Mr Clarke, it’s Sarah from flat 2. I’m calling about the heating.', 'Bonjour M. Clarke, c’est Sarah de l’appartement 2. Je vous appelle au sujet du chauffage.'],
      ['A', 'Oh, hello Sarah. What’s wrong with it?', 'Ah, bonjour Sarah. Qu’est-ce qu’il a ?'],
      ['B', 'It hasn’t been working properly for over a week, and the flat is freezing at night.', 'Il ne fonctionne plus correctement depuis plus d’une semaine, et l’appartement est glacial la nuit.'],
      ['A', 'I’m sorry to hear that. I thought the engineer had fixed it last month.', 'Je suis désolé. Je pensais que le technicien l’avait réparé le mois dernier.'],
      ['B', 'He did, but the problem has come back. I’d really appreciate it if someone could look at it this week.', 'Oui, mais le problème est revenu. Je vous serais très reconnaissante si quelqu’un pouvait venir cette semaine.'],
      ['A', 'Of course. I’ll get in touch with him today and let you know when he can come round.', 'Bien sûr. Je le contacte aujourd’hui et je vous dis quand il peut passer.'],
      ['B', 'Thank you. In the meantime, could you lend me an electric heater?', 'Merci. En attendant, pourriez-vous me prêter un radiateur électrique ?'],
      ['A', 'That’s a good idea. I’ll drop one off this evening.', 'Bonne idée. Je vous en dépose un ce soir.'],
    ],
    phrases: [['I’m calling about…', 'Je vous appelle au sujet de…'], ['It hasn’t been working properly for over a week.', 'Il ne marche plus bien depuis plus d’une semaine.'], ['I’d really appreciate it if…', 'Je vous serais reconnaissante si…'], ['In the meantime', 'En attendant']],
    questions: [
      { q: 'Quel est le problème ?', o: ['Une fuite d’eau', 'Le chauffage', 'La serrure'], a: 1, why: '« I’m calling about the heating. »' },
      { q: 'Depuis quand dure-t-il ?', o: ['Depuis hier', 'Plus d’une semaine', 'Un mois'], a: 1, why: '« for over a week »' },
      { q: 'Que fera le propriétaire ce soir ?', o: ['Il réparera le chauffage', 'Il déposera un radiateur électrique', 'Il baissera le loyer'], a: 1, why: '« I’ll drop one off this evening. »' },
    ],
    roleplay: { learner: 'Sarah, la locataire', partner: 'a slightly busy but reasonable landlord receiving a phone call from a tenant about a problem in the flat', opener: 'Hello, this is Mike Clarke speaking.' },
  },

  /* ---------- C1 ---------- */
  {
    id: 'deadline-negotiation', level: 'C1', title: 'Négocier un délai', fr: 'Demander plus de temps à sa responsable',
    voices: { A: 'f', B: 'm' }, speakers: { A: 'Rachel (manager)', B: 'Antoine' },
    lines: [
      ['B', 'Have you got a minute, Rachel? It’s about the client report due on Friday.', 'Tu as une minute, Rachel ? C’est à propos du rapport client à rendre vendredi.'],
      ['A', 'Sure. Is everything on track?', 'Bien sûr. Tout se passe comme prévu ?'],
      ['B', 'Not quite. The data from the sales team only came through yesterday, so we’re running behind schedule.', 'Pas tout à fait. Les données de l’équipe commerciale ne sont arrivées qu’hier, donc nous avons pris du retard.'],
      ['A', 'I see. How much extra time are we talking about?', 'Je vois. De combien de temps supplémentaire parle-t-on ?'],
      ['B', 'If we could push it back to Tuesday, I’m confident we could deliver something far more thorough.', 'Si nous pouvions le repousser à mardi, je suis convaincu que nous pourrions livrer quelque chose de bien plus approfondi.'],
      ['A', 'The client is expecting it on Friday, though. Could we send them a summary first?', 'Le client l’attend vendredi, cela dit. Pourrait-on d’abord leur envoyer une synthèse ?'],
      ['B', 'That’s a fair compromise. I’ll have the key findings ready by Friday and the full report on Tuesday.', 'C’est un compromis raisonnable. J’aurai les conclusions principales vendredi et le rapport complet mardi.'],
      ['A', 'Great. I’ll give them a heads-up this afternoon.', 'Parfait. Je les préviens cet après-midi.'],
    ],
    phrases: [['We’re running behind schedule.', 'Nous avons pris du retard.'], ['to push it back to Tuesday', 'le repousser à mardi'], ['That’s a fair compromise.', 'C’est un compromis raisonnable.'], ['to give someone a heads-up', 'prévenir quelqu’un à l’avance']],
    questions: [
      { q: 'Pourquoi l’équipe a-t-elle du retard ?', o: ['Antoine était malade', 'Les données sont arrivées tard', 'Le client a changé d’avis'], a: 1, why: '« The data… only came through yesterday »' },
      { q: 'Quel compromis trouvent-ils ?', o: ['Tout livrer vendredi', 'Une synthèse vendredi, le rapport complet mardi', 'Annuler le rapport'], a: 1, why: '« key findings ready by Friday and the full report on Tuesday »' },
      { q: '« I’ll give them a heads-up » signifie…', o: ['Je vais les féliciter', 'Je vais les prévenir', 'Je vais les relancer'], a: 1, why: 'Give someone a heads-up = prévenir à l’avance.' },
    ],
    roleplay: { learner: 'Antoine, qui demande un délai', partner: 'Rachel, a demanding but fair line manager in a consulting firm, who needs good reasons before agreeing to move a client deadline', opener: 'Hi, you wanted to see me? Is it about the client report?' },
  },
  {
    id: 'meeting-disagree', level: 'C1', title: 'Exprimer un désaccord en réunion', fr: 'Contredire poliment un collègue',
    voices: { A: 'm', B: 'f' }, speakers: { A: 'Daniel', B: 'Camille' },
    lines: [
      ['A', 'I think we should cut the marketing budget by half and invest in the new app instead.', 'Je pense qu’on devrait réduire le budget marketing de moitié et investir plutôt dans la nouvelle application.'],
      ['B', 'I see where you’re coming from, Daniel, but I’m not sure that’s the right move just now.', 'Je comprends ton point de vue, Daniel, mais je ne suis pas sûre que ce soit la bonne décision pour l’instant.'],
      ['A', 'Why not? Our campaigns haven’t been particularly effective.', 'Pourquoi pas ? Nos campagnes n’ont pas été particulièrement efficaces.'],
      ['B', 'That’s true to some extent, but without marketing, nobody will hear about the app when it launches.', 'C’est vrai dans une certaine mesure, mais sans marketing, personne n’entendra parler de l’application à son lancement.'],
      ['A', 'Fair point. So what would you suggest?', 'Bien vu. Alors, que proposerais-tu ?'],
      ['B', 'What if we kept most of the budget but shifted it towards the channels that actually perform, like social media?', 'Et si on gardait l’essentiel du budget, mais en le réorientant vers les canaux qui fonctionnent vraiment, comme les réseaux sociaux ?'],
      ['A', 'I could live with that, as long as we track the results closely.', 'Ça me conviendrait, à condition de suivre les résultats de près.'],
      ['B', 'Absolutely. Let’s review the figures together at the end of the quarter.', 'Tout à fait. Faisons le point sur les chiffres ensemble à la fin du trimestre.'],
    ],
    phrases: [['I see where you’re coming from, but…', 'Je comprends ton point de vue, mais…'], ['That’s true to some extent.', 'C’est vrai dans une certaine mesure.'], ['What if we…?', 'Et si on… ?'], ['I could live with that.', 'Ça me conviendrait.']],
    questions: [
      { q: 'Que propose Daniel ?', o: ['Doubler le budget marketing', 'Réduire le marketing de moitié', 'Supprimer l’application'], a: 1, why: '« cut the marketing budget by half »' },
      { q: 'Quel est l’argument de Camille ?', o: ['Le marketing coûte peu', 'Sans marketing, personne ne connaîtra l’application', 'L’application est inutile'], a: 1, why: '« nobody will hear about the app when it launches »' },
      { q: '« I could live with that » exprime…', o: ['un refus', 'un accord, sous conditions', 'de la colère'], a: 1, why: 'C’est un accord modéré : « ça me conviendrait ».' },
    ],
    roleplay: { learner: 'Camille, qui n’est pas d’accord', partner: 'Daniel, a confident colleague in a team meeting who proposes cutting the marketing budget and pushes back on objections, while staying polite', opener: 'I think we should cut the marketing budget by half and invest in the new app instead. What do you think?' },
  },

  /* ---------- C2 ---------- */
  {
    id: 'salary-negotiation', level: 'C2', title: 'Négocier son salaire', fr: 'Défendre sa valeur avec tact',
    voices: { A: 'f', B: 'm' }, speakers: { A: 'Directrice', B: 'Mathieu' },
    lines: [
      ['A', 'We’d be delighted to offer you the position, Mathieu, with a starting salary of fifty-two thousand.', 'Nous serions ravis de vous proposer le poste, Mathieu, avec un salaire de départ de cinquante-deux mille.'],
      ['B', 'Thank you, I’m genuinely thrilled. Before I accept, though, I wonder if there’s any flexibility on the figure.', 'Merci, je suis vraiment ravi. Avant d’accepter, cependant, je me demande s’il existe une marge de manœuvre sur le montant.'],
      ['A', 'What did you have in mind?', 'À quoi pensiez-vous ?'],
      ['B', 'Given my experience leading international teams, and the going rate for similar roles, something closer to fifty-eight would seem fair.', 'Compte tenu de mon expérience à la tête d’équipes internationales et des salaires pratiqués pour des postes similaires, un montant proche de cinquante-huit me semblerait juste.'],
      ['A', 'That’s a stretch for us, I’m afraid. Our salary bands are fairly rigid.', 'C’est beaucoup pour nous, je le crains. Nos grilles salariales sont assez rigides.'],
      ['B', 'I appreciate that. Would there be room to meet halfway, perhaps with a review after six months?', 'Je le comprends. Serait-il possible de trouver un terrain d’entente, peut-être avec une révision au bout de six mois ?'],
      ['A', 'I think we could stretch to fifty-five, with a performance review at six months.', 'Je pense que nous pourrions aller jusqu’à cinquante-cinq, avec un entretien d’évaluation à six mois.'],
      ['B', 'That sounds like a deal. I’ll look forward to receiving the revised offer in writing.', 'Marché conclu. J’attends avec plaisir l’offre révisée par écrit.'],
    ],
    phrases: [['Is there any flexibility on the figure?', 'Y a-t-il une marge de manœuvre sur le montant ?'], ['the going rate', 'le tarif pratiqué, le prix du marché'], ['That’s a stretch for us.', 'C’est difficile pour nous (au-delà de nos moyens).'], ['to meet halfway', 'trouver un terrain d’entente, couper la poire en deux']],
    questions: [
      { q: 'Quel salaire Mathieu demande-t-il d’abord ?', o: ['52 000', '55 000', 'Environ 58 000'], a: 2, why: '« something closer to fifty-eight »' },
      { q: 'Sur quoi s’accordent-ils finalement ?', o: ['52 000 sans révision', '55 000 avec une évaluation à six mois', '58 000 tout de suite'], a: 1, why: '« stretch to fifty-five, with a performance review at six months »' },
      { q: '« to meet halfway » signifie…', o: ['se retrouver à mi-chemin, faire un compromis', 'se rencontrer en route', 'abandonner la négociation'], a: 0, why: 'Chacun fait un pas vers l’autre.' },
    ],
    roleplay: { learner: 'Mathieu, qui négocie son salaire', partner: 'an experienced hiring director who has just offered the learner a job and negotiates the salary firmly but courteously', opener: 'We’d be delighted to offer you the position, with a starting salary of fifty-two thousand. How does that sound?' },
  },
  {
    id: 'ai-debate', level: 'C2', title: 'Débat radio : l’IA à l’école', fr: 'Argumenter avec nuance en public',
    voices: { A: 'f', B: 'm' }, speakers: { A: 'Animatrice', B: 'Dr Morel' },
    lines: [
      ['A', 'Dr Morel, critics argue that AI tools are undermining students’ ability to think for themselves. Is that fair?', 'Dr Morel, les critiques affirment que les outils d’IA nuisent à la capacité des élèves à penser par eux-mêmes. Est-ce justifié ?'],
      ['B', 'It’s a legitimate concern, but I’d argue it says more about how we assess students than about the technology itself.', 'C’est une inquiétude légitime, mais je dirais qu’elle en dit plus sur notre façon d’évaluer les élèves que sur la technologie elle-même.'],
      ['A', 'Could you elaborate on that?', 'Pourriez-vous développer ?'],
      ['B', 'If an essay can be produced in seconds, perhaps the essay was never the best measure of understanding in the first place.', 'Si une dissertation peut être produite en quelques secondes, peut-être que la dissertation n’a jamais été la meilleure mesure de la compréhension.'],
      ['A', 'So you’re not worried about cheating?', 'Donc la triche ne vous inquiète pas ?'],
      ['B', 'Far from it. But banning these tools outright would be both unenforceable and short-sighted.', 'Loin de là. Mais interdire purement et simplement ces outils serait à la fois inapplicable et peu clairvoyant.'],
      ['A', 'What would you propose instead?', 'Que proposeriez-vous à la place ?'],
      ['B', 'Teaching students to question and verify what these tools produce. That, arguably, is the critical thinking of the future.', 'Apprendre aux élèves à questionner et vérifier ce que produisent ces outils. C’est sans doute là l’esprit critique de demain.'],
    ],
    phrases: [['It’s a legitimate concern, but I’d argue…', 'C’est une inquiétude légitime, mais je dirais…'], ['Could you elaborate on that?', 'Pourriez-vous développer ?'], ['Far from it.', 'Loin de là.'], ['unenforceable and short-sighted', 'inapplicable et peu clairvoyant']],
    questions: [
      { q: 'Selon Dr Morel, que révèle le problème ?', o: ['La paresse des élèves', 'Notre façon d’évaluer les élèves', 'Les défauts de l’IA'], a: 1, why: '« it says more about how we assess students »' },
      { q: 'Que pense-t-il d’une interdiction totale ?', o: ['C’est la seule solution', 'Inapplicable et peu clairvoyante', 'Trop tardive'], a: 1, why: '« unenforceable and short-sighted »' },
      { q: 'Que propose-t-il ?', o: ['Supprimer les dissertations', 'Apprendre à questionner et vérifier ce que produit l’IA', 'Surveiller les élèves'], a: 1, why: '« Teaching students to question and verify »' },
    ],
    roleplay: { learner: 'Dr Morel, l’invité', partner: 'a sharp radio presenter hosting a debate on artificial intelligence in schools, who asks probing follow-up questions', opener: 'Welcome to the programme. Critics argue that AI tools are undermining students’ ability to think for themselves. Is that fair?' },
  },
]

export const DIALOGUE_COUNT = DIALOGUES.length
