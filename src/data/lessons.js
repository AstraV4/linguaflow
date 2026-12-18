// Mini-leçons de grammaire par niveau du CECR, pensées pour les francophones.
// Chaque leçon : la règle en français, des exemples, et l'erreur typique d'un francophone.
// Répartition des points de grammaire conforme aux inventaires usuels (Cambridge English,
// English Profile / British Council) : un point peut apparaître plus tôt ou plus tard selon les manuels.

export const LESSONS = {
  A1: [
    {
      title: 'Le verbe « to be »',
      rule: 'Au présent : I am, you are, he/she/it is, we/they are. En anglais, l’âge, la faim, la soif ou le froid s’expriment avec « be », pas avec « have ».',
      examples: [['I am 25 years old.', 'J’ai 25 ans.'], ['She is hungry.', 'Elle a faim.'], ['We are cold.', 'Nous avons froid.']],
      mistake: ['I have 25 years.', 'I am 25 (years old).'],
    },
    {
      title: 'Présent simple : le « -s » de la 3e personne',
      rule: 'Pour les habitudes et les vérités générales. À la 3e personne du singulier (he, she, it), on ajoute -s au verbe : works, likes, goes (-es après o, s, sh, ch, x).',
      examples: [['He works in Lyon.', 'Il travaille à Lyon.'], ['She watches TV every evening.', 'Elle regarde la télé tous les soirs.'], ['It rains a lot here.', 'Il pleut beaucoup ici.']],
      mistake: ['She work in a bank.', 'She works in a bank.'],
    },
    {
      title: 'There is / there are',
      rule: '« Il y a » se dit there is devant un singulier et there are devant un pluriel. On ne traduit pas par « it has ».',
      examples: [['There is a bakery near my flat.', 'Il y a une boulangerie près de mon appartement.'], ['There are two cats in the garden.', 'Il y a deux chats dans le jardin.']],
      mistake: ['It has a park in my town.', 'There is a park in my town.'],
    },
    {
      title: 'Les questions avec do / does',
      rule: 'Au présent simple, on pose une question avec do (ou does à la 3e personne), puis le verbe à la base verbale, sans -s.',
      examples: [['Do you like tea?', 'Tu aimes le thé ?'], ['Where does she live?', 'Où habite-t-elle ?'], ['What time do you start work?', 'À quelle heure commences-tu le travail ?']],
      mistake: ['Where she lives?', 'Where does she live?'],
    },
  ],
  A2: [
    {
      title: 'Le prétérit (past simple)',
      rule: 'Pour une action terminée à un moment passé précis (yesterday, last week, in 2020). Verbes réguliers en -ed ; les irréguliers s’apprennent : go → went, see → saw, buy → bought.',
      examples: [['Yesterday I went to the cinema.', 'Hier, je suis allé au cinéma.'], ['We visited Rome in 2022.', 'Nous avons visité Rome en 2022.']],
      mistake: ['Yesterday I have gone to the cinema.', 'Yesterday I went to the cinema.'],
    },
    {
      title: 'Le futur : going to ou will',
      rule: 'Be going to pour un projet déjà décidé ou une prévision évidente. Will pour une décision prise sur le moment, une promesse ou une prédiction.',
      examples: [['I’m going to visit London next month.', 'Je vais visiter Londres le mois prochain (c’est prévu).'], ['The phone’s ringing. I’ll answer it!', 'Le téléphone sonne. Je réponds !'], ['I promise I’ll call you.', 'Je promets de t’appeler.']],
      mistake: ['I going to visit London next month.', 'I’m going to visit London next month.'],
    },
    {
      title: 'Comparatifs et superlatifs',
      rule: 'Adjectifs courts : -er / the -est (big → bigger → the biggest). Adjectifs longs : more / the most (expensive → more expensive). Irréguliers : good → better → the best, bad → worse → the worst.',
      examples: [['London is bigger than Paris.', 'Londres est plus grande que Paris.'], ['This is the most beautiful beach in Spain.', 'C’est la plus belle plage d’Espagne.']],
      mistake: ['My new job is more good.', 'My new job is better.'],
    },
    {
      title: 'Indénombrables : advice, information, news',
      rule: 'Certains noms sont indénombrables en anglais alors qu’ils se comptent en français : advice, information, news, furniture, luggage. Pas de « a », pas de pluriel : some advice, a piece of advice.',
      examples: [['Can you give me some advice?', 'Tu peux me donner un conseil ?'], ['The news is good.', 'Les nouvelles sont bonnes.']],
      mistake: ['She gave me an advice.', 'She gave me some advice / a piece of advice.'],
    },
  ],
  B1: [
    {
      title: 'Present perfect ou prétérit ?',
      rule: 'Prétérit : moment passé terminé et précisé. Present perfect (have + participe passé) : lien avec le présent, expérience sans date, ou action qui dure jusqu’à maintenant.',
      examples: [['I have lived here since 2019.', 'J’habite ici depuis 2019.'], ['Have you ever been to Canada?', 'Es-tu déjà allé au Canada ?'], ['I saw her last Monday.', 'Je l’ai vue lundi dernier.']],
      mistake: ['I live here since 2019.', 'I have lived here since 2019.'],
    },
    {
      title: 'For, since et ago',
      rule: 'For + une durée (for ten years). Since + un point de départ (since 2015, since Monday). Ago se place après une durée, avec le prétérit (ten years ago = il y a dix ans).',
      examples: [['I’ve known her for ten years.', 'Je la connais depuis dix ans.'], ['He has worked here since March.', 'Il travaille ici depuis mars.'], ['We met ten years ago.', 'Nous nous sommes rencontrés il y a dix ans.']],
      mistake: ['I know her since ten years.', 'I’ve known her for ten years.'],
    },
    {
      title: 'Conditionnels 1 et 2',
      rule: 'Situation réelle ou probable : if + présent, will + verbe. Situation imaginaire : if + prétérit, would + verbe. Jamais de « would » juste après « if ».',
      examples: [['If it rains, we’ll stay at home.', 'S’il pleut, nous resterons à la maison.'], ['If I had more time, I would travel more.', 'Si j’avais plus de temps, je voyagerais plus.']],
      mistake: ['If I would have more time, I would travel.', 'If I had more time, I would travel.'],
    },
    {
      title: 'Mustn’t ou don’t have to ?',
      rule: 'Mustn’t = interdiction (il ne faut pas). Don’t have to = absence d’obligation (pas besoin de). Le sens est très différent, alors qu’en français on dit souvent « il ne faut pas » pour les deux.',
      examples: [['You mustn’t smoke here.', 'Il est interdit de fumer ici.'], ['You don’t have to come if you’re busy.', 'Tu n’es pas obligé de venir si tu es occupé.']],
      mistake: ['You mustn’t pay, it’s free.', 'You don’t have to pay, it’s free.'],
    },
  ],
  B2: [
    {
      title: 'La voix passive',
      rule: 'Be (au temps voulu) + participe passé. On l’utilise quand l’auteur de l’action est inconnu ou moins important que l’action. L’auteur, s’il est cité, est introduit par « by ».',
      examples: [['The bridge was built in 1890.', 'Le pont a été construit en 1890.'], ['English is spoken all over the world.', 'L’anglais est parlé dans le monde entier.'], ['The decision will be announced tomorrow.', 'La décision sera annoncée demain.']],
      mistake: ['The museum was build in 1900.', 'The museum was built in 1900.'],
    },
    {
      title: 'Le conditionnel 3 : les regrets',
      rule: 'Pour imaginer un passé différent : if + past perfect (had + participe passé), would have + participe passé.',
      examples: [['If I had known, I would have come.', 'Si j’avais su, je serais venu.'], ['If we had left earlier, we wouldn’t have missed the train.', 'Si nous étions partis plus tôt, nous n’aurions pas raté le train.']],
      mistake: ['If I would have known, I would have come.', 'If I had known, I would have come.'],
    },
    {
      title: 'Le discours indirect',
      rule: 'Après un verbe introducteur au passé, on recule souvent d’un temps : « I am tired » → she said (that) she was tired. Say + ce qui est dit ; tell + la personne à qui on parle.',
      examples: [['She said (that) she was tired.', 'Elle a dit qu’elle était fatiguée.'], ['He told me he had finished.', 'Il m’a dit qu’il avait fini.']],
      mistake: ['He said me that he was busy.', 'He told me that he was busy. / He said that he was busy.'],
    },
    {
      title: 'Wish et if only',
      rule: 'Regret sur le présent : wish + prétérit (I wish I had more time). Regret sur le passé : wish + past perfect (I wish I had studied harder). If only renforce le regret.',
      examples: [['I wish I lived by the sea.', 'J’aimerais habiter au bord de la mer.'], ['I wish I hadn’t said that.', 'Je regrette d’avoir dit ça.'], ['If only we had more time!', 'Si seulement nous avions plus de temps !']],
      mistake: ['I wish I have more time.', 'I wish I had more time.'],
    },
  ],
  C1: [
    {
      title: 'L’inversion après une expression négative',
      rule: 'En registre soutenu, après never, rarely, not only, no sooner, under no circumstances placés en tête de phrase, on inverse sujet et auxiliaire, comme dans une question.',
      examples: [['Never have I seen such a mess.', 'Jamais je n’ai vu un tel désordre.'], ['Not only did she win, but she also broke the record.', 'Non seulement elle a gagné, mais elle a aussi battu le record.'], ['Under no circumstances should you open this door.', 'N’ouvrez cette porte sous aucun prétexte.']],
      mistake: ['Never I have seen such a mess.', 'Never have I seen such a mess.'],
    },
    {
      title: 'Les propositions participiales',
      rule: 'Pour alléger une phrase quand les deux actions ont le même sujet : participe présent (action simultanée ou cause), having + participe passé (action antérieure).',
      examples: [['Having finished the report, she went home.', 'Après avoir terminé le rapport, elle est rentrée chez elle.'], ['Not knowing what to say, he stayed silent.', 'Ne sachant pas quoi dire, il est resté silencieux.']],
      mistake: ['Walking to work, the rain started.', 'While I was walking to work, it started to rain.'],
    },
    {
      title: 'La mise en relief (cleft sentences)',
      rule: 'Pour insister sur un élément : It is/was … that/who … (c’est … qui/que) ou What … is … (ce dont / ce que … c’est …).',
      examples: [['It was Tom who called you, not me.', 'C’est Tom qui t’a appelé, pas moi.'], ['What I need is a long holiday.', 'Ce dont j’ai besoin, c’est de longues vacances.']],
      mistake: ['What I need, it is a holiday.', 'What I need is a holiday.'],
    },
    {
      title: 'Déduire sur le passé : must have, can’t have',
      rule: 'Must have + participe passé = c’est presque certain. Can’t / couldn’t have = c’est impossible. Might / may / could have = c’est possible.',
      examples: [['She must have missed the train.', 'Elle a dû rater le train.'], ['He can’t have finished already!', 'Il ne peut pas avoir déjà fini !'], ['They might have got lost.', 'Ils se sont peut-être perdus.']],
      mistake: ['He mustn’t have seen us.', 'He can’t have seen us.'],
    },
  ],
  C2: [
    {
      title: 'Le subjonctif anglais',
      rule: 'Après des verbes ou adjectifs de recommandation (recommend, insist, demand, essential, vital that…), le registre soutenu emploie la base verbale, sans -s et sans « should ».',
      examples: [['The committee recommended that he be dismissed.', 'Le comité a recommandé qu’il soit renvoyé.'], ['It is essential that every candidate attend the briefing.', 'Il est indispensable que chaque candidat assiste à la réunion.']],
      mistake: ['I insist that he comes.', 'I insist that he come. (ou : that he should come)'],
    },
    {
      title: 'Nuancer et atténuer (hedging)',
      rule: 'À l’écrit soutenu ou en négociation, on évite les affirmations trop catégoriques : it would appear that, arguably, to some extent, this may suggest that, it is widely believed that.',
      examples: [['It would appear that the data is incomplete.', 'Il semblerait que les données soient incomplètes.'], ['This is arguably his best novel.', 'C’est sans doute son meilleur roman.']],
      mistake: ['This proves that the policy failed.', 'This would seem to suggest that the policy was not entirely successful.'],
    },
    {
      title: 'Ellipse et reprises',
      rule: 'L’anglais évite de répéter : so / neither + auxiliaire + sujet (moi aussi / moi non plus), I hope so / I’m afraid not, reprise par l’auxiliaire seul.',
      examples: [['“I can’t swim.” “Neither can I.”', '« Je ne sais pas nager. » « Moi non plus. »'], ['“Will it rain?” “I’m afraid so.”', '« Va-t-il pleuvoir ? » « J’en ai bien peur. »'], ['She said she’d help, and she did.', 'Elle a dit qu’elle aiderait, et elle l’a fait.']],
      mistake: ['“I don’t like it.” “Me too.”', '“I don’t like it.” “Neither do I.” (ou : “Me neither.”)'],
    },
    {
      title: 'Collocations : le mot juste',
      rule: 'Au niveau C2, la précision vient des associations de mots naturelles, qu’on apprend en bloc : meet a deadline, pose a threat, bear in mind, a vested interest, heavy rain, make a mistake.',
      examples: [['We must meet the deadline.', 'Nous devons respecter l’échéance.'], ['This poses a serious threat to wildlife.', 'Cela constitue une grave menace pour la faune.'], ['Bear in mind that prices may change.', 'Gardez à l’esprit que les prix peuvent changer.']],
      mistake: ['I did a mistake.', 'I made a mistake.'],
    },
  ],
}

// Faux amis courants pour les francophones : sens réel en anglais et mot à employer pour le sens français.
export const FALSE_FRIENDS = [
  { en: 'actually', means: 'en fait, en réalité', not: 'actuellement', say: 'currently', ex: 'Actually, I prefer tea.' },
  { en: 'eventually', means: 'finalement, à la longue', not: 'éventuellement', say: 'possibly', ex: 'He eventually found a job.' },
  { en: 'actual', means: 'réel, véritable', not: 'actuel', say: 'current', ex: 'The actual cost was much higher.' },
  { en: 'library', means: 'bibliothèque', not: 'librairie', say: 'bookshop', ex: 'I borrowed it from the library.' },
  { en: 'sensible', means: 'raisonnable, sensé', not: 'sensible', say: 'sensitive', ex: 'That’s a sensible decision.' },
  { en: 'sympathetic', means: 'compatissant, compréhensif', not: 'sympathique', say: 'nice, friendly', ex: 'She was very sympathetic when I was ill.' },
  { en: 'attend', means: 'assister à, être présent à', not: 'attendre', say: 'wait for', ex: 'Did you attend the meeting?' },
  { en: 'assist', means: 'aider', not: 'assister à', say: 'attend', ex: 'Can I assist you with your bags?' },
  { en: 'journey', means: 'voyage, trajet', not: 'journée', say: 'day', ex: 'The journey took six hours.' },
  { en: 'lecture', means: 'cours magistral, conférence', not: 'lecture', say: 'reading', ex: 'The lecture starts at nine.' },
  { en: 'deception', means: 'tromperie, supercherie', not: 'déception', say: 'disappointment', ex: 'He obtained the money by deception.' },
  { en: 'achieve', means: 'accomplir, atteindre (un but)', not: 'achever', say: 'finish', ex: 'She achieved her goal.' },
  { en: 'resume', means: 'reprendre (après une pause)', not: 'résumer', say: 'sum up, summarise', ex: 'The meeting will resume after lunch.' },
  { en: 'chance', means: 'possibilité, occasion', not: 'chance (fortune)', say: 'luck', ex: 'There’s a chance of rain.' },
  { en: 'injury', means: 'blessure', not: 'injure', say: 'insult', ex: 'He missed the match because of an injury.' },
  { en: 'location', means: 'emplacement, lieu', not: 'location', say: 'rental', ex: 'The hotel is in a great location.' },
  { en: 'pretend', means: 'faire semblant', not: 'prétendre', say: 'claim', ex: 'He pretended to be asleep.' },
  { en: 'rude', means: 'impoli, grossier', not: 'rude (rugueux, pénible)', say: 'rough, harsh', ex: 'It’s rude to interrupt.' },
  { en: 'demand', means: 'exiger', not: 'demander', say: 'ask', ex: 'They demanded a refund.' },
  { en: 'cave', means: 'grotte', not: 'cave', say: 'cellar', ex: 'We explored a cave by the sea.' },
  { en: 'coin', means: 'pièce de monnaie', not: 'coin', say: 'corner', ex: 'I need a coin for the machine.' },
  { en: 'large', means: 'grand, gros', not: 'large', say: 'wide', ex: 'A large coffee, please.' },
  { en: 'phrase', means: 'expression, groupe de mots', not: 'phrase', say: 'sentence', ex: 'Learn this phrase by heart.' },
  { en: 'agenda', means: 'ordre du jour', not: 'agenda', say: 'diary, planner', ex: 'What’s on the agenda today?' },
]

export const FAQ = [
  {
    q: 'Le test de placement est-il fiable ?',
    a: 'C’est une estimation rapide : 5 questions adaptatives qui partent du niveau B1 et montent ou descendent selon vos réponses. Il vous oriente vers le bon parcours, mais ne remplace pas une certification officielle (Cambridge English, IELTS, TOEIC, TOEFL) si vous avez besoin d’un diplôme.',
  },
  {
    q: 'Combien de temps faut-il pour progresser d’un niveau ?',
    a: 'Cambridge English estime le temps d’apprentissage guidé cumulé à environ 90–100 h pour A1, 180–200 h pour A2, 350–400 h pour B1, 500–600 h pour B2, 700–800 h pour C1 et 1 000–1 200 h pour C2. La régularité compte plus que la durée : 15 à 20 minutes par jour valent mieux que deux heures le dimanche.',
  },
  {
    q: 'Faut-il créer un compte ?',
    a: 'Non. Tout fonctionne sans compte, et votre progression est alors enregistrée sur votre appareil. Un compte gratuit sert à la sauvegarder et à la retrouver sur votre téléphone, votre tablette ou un autre ordinateur.',
  },
  {
    q: 'Que faites-vous de mes données ?',
    a: 'LinguaFlow conserve uniquement votre e-mail, votre mot de passe sous forme chiffrée (scrypt) et votre progression. Pas de publicité, aucun partage. Vous pouvez supprimer votre compte et toutes vos données à tout moment depuis « Mon compte ». Les messages écrits au coach IA sont transmis à Claude (Anthropic) pour générer la réponse et ne sont pas conservés par LinguaFlow.',
  },
  {
    q: 'Anglais américain ou britannique ?',
    a: 'Les deux. Chaque mot et chaque phrase peuvent être écoutés avec un accent américain (US) ou britannique (UK). Les transcriptions phonétiques suivent l’anglais britannique, comme le Cambridge Dictionary.',
  },
  {
    q: 'Le coach IA peut-il se tromper ?',
    a: 'Oui, rarement, mais c’est possible : ses réponses sont générées par une intelligence artificielle. Il est très fiable sur la grammaire courante ; en cas de doute sur une règle, vérifiez dans un dictionnaire de référence (Cambridge, Oxford Learner’s).',
  },
  {
    q: 'Le site fonctionne-t-il sur téléphone ?',
    a: 'Oui, il est conçu d’abord pour le mobile. Sur iPhone (Safari) ou Android (Chrome), vous pouvez l’ajouter à l’écran d’accueil depuis le menu de partage : il s’ouvre alors comme une application.',
  },
  {
    q: 'Pourquoi l’audio ne marche-t-il pas ?',
    a: 'La prononciation utilise la synthèse vocale de votre navigateur. Vérifiez que le son de l’appareil est activé (et que l’iPhone n’est pas en mode silencieux). La qualité des voix dépend de votre système : les voix « améliorées » d’iOS, d’Android ou de Windows sont nettement plus naturelles.',
  },
]
