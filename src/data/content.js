// Contenu pédagogique réel, pensé pour un francophone.
// Niveaux : Cadre européen commun de référence pour les langues (CECR),
// descripteurs du Volume complémentaire du Conseil de l'Europe (2020).
// Heures : repères indicatifs d'apprentissage guidé cumulé publiés par Cambridge English.

export const LEVELS = [
  {
    id: 'A1', name: 'Débutant', tag: 'Je pars de zéro', color: '#10B981',
    hours: '≈ 90–100 h', weeks: '3 mois à 20 min/jour',
    goal: "Comprendre et utiliser des expressions familières et quotidiennes, se présenter et poser des questions simples.",
    can: ['Se présenter et présenter quelqu’un', 'Commander au café, demander un prix', 'Comprendre des consignes très simples', 'Remplir un formulaire (nom, adresse, nationalité)'],
    grammar: ['Verbe to be', 'Présent simple', 'There is / There are', 'Pronoms et possessifs'],
    phrase: { en: "Hi, I'm Léa. I'm from Lyon and I work in a bakery.", fr: 'Salut, je suis Léa. Je viens de Lyon et je travaille dans une boulangerie.' },
  },
  {
    id: 'A2', name: 'Élémentaire', tag: 'J’ai quelques bases', color: '#06B6D4',
    hours: '≈ 180–200 h', weeks: '6 à 8 mois à 20 min/jour',
    goal: "Communiquer lors de tâches simples et habituelles, décrire son passé, son environnement et ses besoins immédiats.",
    can: ['Raconter son week-end au passé', 'Se débrouiller en voyage (gare, hôtel)', 'Écrire un message court et personnel', 'Comparer deux objets ou deux lieux'],
    grammar: ['Prétérit (réguliers / irréguliers)', 'Past continuous', 'Comparatifs et superlatifs', 'Much / many / a lot of'],
    phrase: { en: 'Last weekend we went to the seaside, but it was raining all day.', fr: 'Le week-end dernier, nous sommes allés à la mer, mais il a plu toute la journée.' },
  },
  {
    id: 'B1', name: 'Intermédiaire', tag: 'J’ai les bases', color: '#6366F1',
    hours: '≈ 350–400 h', weeks: '12 à 15 mois à 20 min/jour',
    goal: "Se débrouiller dans la plupart des situations de voyage, donner son avis et expliquer brièvement un projet.",
    can: ['Exprimer une opinion et la justifier', 'Suivre une série en anglais avec sous-titres', 'Écrire un e-mail structuré', 'Raconter une expérience et ses impressions'],
    grammar: ['Present perfect (for / since)', 'Conditionnels 0, 1 et 2', 'Voix passive', 'Discours indirect'],
    phrase: { en: "I've been living in London for two years, and I'm really looking forward to my next job.", fr: 'Je vis à Londres depuis deux ans et j’ai vraiment hâte de commencer mon prochain travail.' },
  },
  {
    id: 'B2', name: 'Avancé', tag: 'Je veux être à l’aise', color: '#8B5CF6',
    hours: '≈ 500–600 h', weeks: '18 à 24 mois à 20 min/jour',
    goal: "Interagir avec aisance et spontanéité avec un locuteur natif, comprendre l’essentiel d’un texte complexe.",
    can: ['Débattre et nuancer un argument', 'Passer un entretien d’embauche en anglais', 'Comprendre la plupart des films sans sous-titres', 'Rédiger un rapport argumenté'],
    grammar: ['Conditionnel 3 et mixtes', 'Wish / If only', 'Past perfect', 'Be used to / get used to'],
    phrase: { en: "If I had known about the delay, I would have taken an earlier train.", fr: 'Si j’avais su pour le retard, j’aurais pris un train plus tôt.' },
  },
  {
    id: 'C1', name: 'Courant', tag: 'Je veux devenir bilingue', color: '#F59E0B',
    hours: '≈ 700–800 h', weeks: '2 à 3 ans de pratique régulière',
    goal: "S’exprimer spontanément et couramment, utiliser la langue de façon souple et efficace dans la vie sociale, pro et académique.",
    can: ['Présenter un sujet complexe en réunion', 'Saisir l’implicite et l’ironie', 'Négocier un contrat ou un salaire', 'Écrire un texte clair, bien structuré et détaillé'],
    grammar: ['Inversions emphatiques', 'Subjonctif (insist that he be…)', 'Structures clivées', 'Modaux au passé'],
    phrase: { en: 'No sooner had the meeting started than the fire alarm went off.', fr: 'À peine la réunion avait-elle commencé que l’alarme incendie s’est déclenchée.' },
  },
  {
    id: 'C2', name: 'Maîtrise', tag: 'Je vise l’excellence', color: '#F43F5E',
    hours: '≈ 1 000–1 200 h', weeks: 'Immersion longue et lecture exigeante',
    goal: "Comprendre sans effort pratiquement tout, restituer et nuancer finement le sens dans des situations complexes.",
    can: ['Comprendre accents, argot et humour', 'Reformuler finement une argumentation', 'Lire de la littérature et de la presse spécialisée', 'Rédiger un texte au style adapté au lecteur'],
    grammar: ['Inversions littéraires (Little did he know…)', 'Ellipses et substitutions', 'Expressions idiomatiques', 'Registres et collocations'],
    phrase: { en: 'Had it not been for her quiet perseverance, the project would never have seen the light of day.', fr: 'Sans sa persévérance discrète, le projet n’aurait jamais vu le jour.' },
  },
]

// API phonétique : prononciation britannique standard (General British), cf. Cambridge & Oxford Learner's Dictionaries.
export const FLASHCARDS = {
  A1: [
    { en: 'breakfast', ipa: '/ˈbrek.fəst/', pos: 'nom', fr: 'petit-déjeuner', ex: 'I have breakfast at seven.', exFr: 'Je prends mon petit-déjeuner à sept heures.', tip: 'Le « ea » se prononce [e] comme dans « bec ».' },
    { en: 'kitchen', ipa: '/ˈkɪtʃ.ɪn/', pos: 'nom', fr: 'cuisine (la pièce)', ex: 'My parents are in the kitchen.', exFr: 'Mes parents sont dans la cuisine.', tip: 'Ne confondez pas avec « chicken » (poulet).' },
    { en: 'weather', ipa: '/ˈweð.ə/', pos: 'nom', fr: 'temps, météo', ex: 'The weather is lovely today.', exFr: 'Il fait très beau aujourd’hui.', tip: '« th » sonore : la langue entre les dents, avec vibration.' },
    { en: 'tired', ipa: '/taɪəd/', pos: 'adjectif', fr: 'fatigué', ex: "I'm tired, I need to sleep.", exFr: 'Je suis fatigué, j’ai besoin de dormir.', tip: 'Une seule syllabe : « taï-eud ».' },
  ],
  A2: [
    { en: 'borrow', ipa: '/ˈbɒr.əʊ/', pos: 'verbe', fr: 'emprunter', ex: 'Can I borrow your pen?', exFr: 'Je peux emprunter ton stylo ?', tip: 'borrow (emprunter) ≠ lend (prêter).' },
    { en: 'journey', ipa: '/ˈdʒɜː.ni/', pos: 'nom', fr: 'trajet, voyage', ex: 'The journey takes two hours.', exFr: 'Le trajet dure deux heures.', tip: 'Faux ami : « journée » se dit « day ».' },
    { en: 'actually', ipa: '/ˈæk.tʃu.ə.li/', pos: 'adverbe', fr: 'en fait, en réalité', ex: 'Actually, I prefer tea.', exFr: 'En fait, je préfère le thé.', tip: 'Faux ami : « actuellement » = currently.' },
    { en: 'cheap', ipa: '/tʃiːp/', pos: 'adjectif', fr: 'bon marché, pas cher', ex: 'This restaurant is cheap but good.', exFr: 'Ce restaurant est bon marché mais bon.', tip: '[iː] long : cheap ≠ chip (frite).' },
  ],
  B1: [
    { en: 'achieve', ipa: '/əˈtʃiːv/', pos: 'verbe', fr: 'atteindre, réussir', ex: 'She achieved her goal of running a marathon.', exFr: 'Elle a atteint son objectif de courir un marathon.', tip: 'Faux ami : « achever » = to finish.' },
    { en: 'eventually', ipa: '/ɪˈven.tʃu.ə.li/', pos: 'adverbe', fr: 'finalement, au bout du compte', ex: 'We eventually found the hotel.', exFr: 'Nous avons finalement trouvé l’hôtel.', tip: 'Faux ami : « éventuellement » = possibly.' },
    { en: 'reliable', ipa: '/rɪˈlaɪ.ə.bəl/', pos: 'adjectif', fr: 'fiable', ex: 'Is this car reliable?', exFr: 'Cette voiture est-elle fiable ?', tip: 'Accent sur « LAÏ ».' },
    { en: 'look forward to', ipa: '/lʊk ˈfɔː.wəd tə/', pos: 'verbe à particule', fr: 'avoir hâte de', ex: "I'm looking forward to seeing you.", exFr: 'J’ai hâte de te voir.', tip: '« to » est ici une préposition : suivi de -ing.' },
  ],
  B2: [
    { en: 'thorough', ipa: '/ˈθʌr.ə/', pos: 'adjectif', fr: 'minutieux, approfondi', ex: 'The doctor gave me a thorough examination.', exFr: 'Le médecin m’a fait un examen approfondi.', tip: 'À ne pas confondre avec through /θruː/.' },
    { en: 'take for granted', ipa: '/teɪk fə ˈɡrɑːn.tɪd/', pos: 'expression', fr: 'considérer comme acquis', ex: 'We often take clean water for granted.', exFr: 'Nous considérons souvent l’eau potable comme acquise.', tip: 'Structure : take + objet + for granted.' },
    { en: 'outcome', ipa: '/ˈaʊt.kʌm/', pos: 'nom', fr: 'résultat, issue', ex: 'Nobody could predict the outcome of the vote.', exFr: 'Personne ne pouvait prédire l’issue du vote.', tip: 'Plus neutre et plus courant que « issue » en anglais.' },
    { en: 'likewise', ipa: '/ˈlaɪk.waɪz/', pos: 'adverbe', fr: 'de même, pareillement', ex: '“Nice to meet you.” “Likewise.”', exFr: '« Ravi de vous rencontrer. » « De même. »', tip: 'Réponse élégante pour retourner un compliment.' },
  ],
  C1: [
    { en: 'undermine', ipa: '/ˌʌn.dəˈmaɪn/', pos: 'verbe', fr: 'saper, affaiblir', ex: 'These rumours undermine public trust.', exFr: 'Ces rumeurs sapent la confiance du public.', tip: 'Image : creuser sous (under) une fondation.' },
    { en: 'albeit', ipa: '/ɔːlˈbiː.ɪt/', pos: 'conjonction', fr: 'quoique, bien que', ex: 'It was a success, albeit a limited one.', exFr: 'Ce fut un succès, quoique limité.', tip: 'Registre soutenu, suivi d’un adjectif ou d’un groupe nominal.' },
    { en: 'unprecedented', ipa: '/ʌnˈpres.ɪ.den.tɪd/', pos: 'adjectif', fr: 'sans précédent', ex: 'The city faced an unprecedented heatwave.', exFr: 'La ville a connu une canicule sans précédent.', tip: 'Accent sur « PRES ».' },
    { en: 'grapple with', ipa: '/ˈɡræp.əl wɪð/', pos: 'verbe à particule', fr: 'se débattre avec, s’attaquer à', ex: 'The government is grappling with inflation.', exFr: 'Le gouvernement se débat avec l’inflation.', tip: 'Très fréquent dans la presse.' },
  ],
  C2: [
    { en: 'serendipity', ipa: '/ˌser.ənˈdɪp.ə.ti/', pos: 'nom', fr: 'heureux hasard, sérendipité', ex: 'They met by pure serendipity.', exFr: 'Ils se sont rencontrés par un pur hasard heureux.', tip: 'Mot forgé par Horace Walpole en 1754.' },
    { en: 'quintessential', ipa: '/ˌkwɪn.tɪˈsen.ʃəl/', pos: 'adjectif', fr: 'par excellence, typique', ex: 'Afternoon tea is a quintessential British tradition.', exFr: 'Le thé de l’après-midi est une tradition britannique par excellence.', tip: 'Accent sur « SEN ».' },
    { en: 'equivocate', ipa: '/ɪˈkwɪv.ə.keɪt/', pos: 'verbe', fr: 'tergiverser, user de faux-fuyants', ex: 'The minister equivocated when asked about the budget.', exFr: 'Le ministre a usé de faux-fuyants quand on l’a interrogé sur le budget.', tip: 'Nom : equivocation ; adjectif : equivocal.' },
    { en: 'ubiquitous', ipa: '/juːˈbɪk.wɪ.təs/', pos: 'adjectif', fr: 'omniprésent', ex: 'Smartphones have become ubiquitous.', exFr: 'Les smartphones sont devenus omniprésents.', tip: 'Le « u » initial se prononce « you ».' },
  ],
}

// Quiz : phrases à trous. answer = index de la bonne option.
export const QUIZ = {
  A1: [
    { q: 'She ___ a teacher.', options: ['is', 'are', 'am', 'be'], answer: 0, why: 'Avec he / she / it, le verbe to be devient « is ».' },
    { q: 'I ___ coffee every morning.', options: ['drinks', 'drink', 'drinking', 'am drink'], answer: 1, why: 'Présent simple : pas de -s avec I / you / we / they. Le -s n’apparaît qu’à la 3e personne du singulier.' },
    { q: 'There ___ two cats in the garden.', options: ['is', 'has', 'are', 'have'], answer: 2, why: '« Il y a » + pluriel = there are. On n’utilise jamais have pour traduire « il y a ».' },
    { q: '___ you speak English?', options: ['Are', 'Does', 'Is', 'Do'], answer: 3, why: 'Question au présent simple : auxiliaire do (does à la 3e personne du singulier uniquement).' },
  ],
  A2: [
    { q: 'Yesterday, we ___ to the cinema.', options: ['go', 'went', 'gone', 'goes'], answer: 1, why: 'Action terminée dans le passé (yesterday) → prétérit. Go est irrégulier : go – went – gone.' },
    { q: 'My brother is ___ than me.', options: ['tall', 'more tall', 'taller', 'tallest'], answer: 2, why: 'Adjectif court (1 syllabe) : comparatif en -er + than.' },
    { q: 'I ___ TV when the phone rang.', options: ['was watching', 'watched', 'am watching', 'have watched'], answer: 0, why: 'Past continuous pour l’action en cours, interrompue par une action brève au prétérit.' },
    { q: 'How ___ money do you have?', options: ['many', 'lot', 'few', 'much'], answer: 3, why: 'Money est indénombrable → much. Many s’emploie avec des noms dénombrables au pluriel.' },
  ],
  B1: [
    { q: 'I ___ in Paris since 2019.', options: ['live', 'have lived', 'lived', 'am living'], answer: 1, why: 'Since + point de départ, situation qui dure encore → present perfect. Le français « depuis » + présent ne se traduit pas mot à mot.' },
    { q: 'If it rains tomorrow, we ___ at home.', options: ['stay', 'would stay', 'will stay', 'stayed'], answer: 2, why: 'Conditionnel 1 (possibilité réelle) : if + présent, will + base verbale.' },
    { q: 'This novel ___ by millions of people.', options: ['has been read', 'has read', 'is reading', 'have been read'], answer: 0, why: 'Voix passive au present perfect : has/have been + participe passé. Sujet singulier → has.' },
    { q: 'She asked me where I ___.', options: ['live', 'do live', 'living', 'lived'], answer: 3, why: 'Discours indirect au passé : concordance des temps et ordre sujet + verbe, sans auxiliaire do.' },
  ],
  B2: [
    { q: 'If I ___ you, I would accept the offer.', options: ['am', 'were', 'would be', 'have been'], answer: 1, why: 'Conditionnel 2 pour un conseil : « If I were you ». « Was » s’entend à l’oral, mais « were » reste la forme recommandée.' },
    { q: 'I wish I ___ harder for the exam last year.', options: ['studied', 'would study', 'had studied', 'have studied'], answer: 2, why: 'Regret sur le passé : wish + past perfect.' },
    { q: 'By the time we arrived, the film ___.', options: ['had started', 'started', 'has started', 'was starting'], answer: 0, why: 'Action antérieure à une autre action passée → past perfect.' },
    { q: "He's used to ___ up early.", options: ['get', 'got', 'gets', 'getting'], answer: 3, why: 'Be used to (= être habitué à) + -ing. À ne pas confondre avec used to + base verbale (habitude passée).' },
  ],
  C1: [
    { q: '___ had I sat down than the phone rang.', options: ['Hardly', 'No sooner', 'Rarely', 'Seldom'], answer: 1, why: 'No sooner… than avec inversion. Hardly et scarcely se construisent avec when, pas than.' },
    { q: 'The report, ___ findings were published today, is controversial.', options: ['which', 'that', 'whose', 'whom'], answer: 2, why: 'Whose exprime la possession (les conclusions DU rapport), y compris pour une chose.' },
    { q: "It's high time we ___ a decision.", options: ['made', 'make', 'will make', 'have made'], answer: 0, why: 'It’s (high) time + sujet + prétérit : le prétérit exprime ici l’irréel du présent.' },
    { q: 'She insisted that he ___ present at the meeting.', options: ['is', 'was being', 'will be', 'be'], answer: 3, why: 'Subjonctif mandatif après insist / demand / recommend that : base verbale. L’anglais britannique emploie aussi « should be ».' },
  ],
  C2: [
    { q: '___ it not been for your help, I would have failed.', options: ['If', 'Had', 'Were', 'Should'], answer: 1, why: 'Inversion du conditionnel 3 : Had it not been for… = If it hadn’t been for…' },
    { q: 'The proposal was rejected, ___ to everyone’s surprise.', options: ['very', 'so', 'much', 'too'], answer: 2, why: 'Expression figée : « much to my / everyone’s surprise ».' },
    { q: 'Little ___ that his life was about to change.', options: ['he knew', 'did he know', 'he did know', 'knew he'], answer: 1, why: 'Adverbe négatif en tête (Little, Never, Seldom…) → inversion avec auxiliaire.' },
    { q: "Her argument doesn't hold ___.", options: ['air', 'rain', 'steam', 'water'], answer: 3, why: 'Idiome « not hold water » : ne pas tenir debout, ne pas résister à l’examen.' },
  ],
}

// Atelier de prononciation : les pièges les plus fréquents pour un francophone.
export const PRONUNCIATION = [
  { text: 'I think three things.', focus: 'th sourd /θ/', level: 'A1', tip: 'Placez la pointe de la langue entre les dents et soufflez, sans vibration. Ce n’est ni [s] ni [f].' },
  { text: "He's happy at home.", focus: 'h expiré /h/', level: 'A1', tip: 'Le h anglais s’entend : soufflez comme pour faire de la buée sur une vitre.' },
  { text: 'Ship or sheep? Live or leave?', focus: '/ɪ/ court vs /iː/ long', level: 'A2', tip: '/ɪ/ est bref et relâché, /iː/ est long et tendu. Le sens change complètement.' },
  { text: 'The comfortable vegetable is in the island.', focus: 'Syllabes et lettres muettes', level: 'B1', tip: 'comfortable = 3 syllabes /ˈkʌmf.tə.bəl/, vegetable = 3 /ˈvedʒ.tə.bəl/, island : le s est muet.' },
  { text: 'I wanted to work, but I walked to the park.', focus: 'Terminaisons -ed', level: 'B1', tip: '-ed se prononce /ɪd/ après t ou d (wanted), /t/ après une consonne sourde (walked), /d/ sinon (played).' },
  { text: 'I could have done it, but I didn’t want to.', focus: 'Formes faibles et liaisons', level: 'B2', tip: 'À l’oral natif, « could have » devient « coulda » /ˈkʊd.əv/. Le rythme anglais repose sur les syllabes accentuées.' },
  { text: 'Thoroughly thought through, though tough.', focus: 'Les mille visages de -ough', level: 'C1', tip: 'thoroughly /ˈθʌr.ə.li/, thought /θɔːt/, through /θruː/, though /ðəʊ/, tough /tʌf/.' },
  { text: 'Whether the weather be fine, or whether the weather be not…', focus: 'Rythme et th sonore /ð/', level: 'C2', tip: 'Virelangue britannique classique : gardez un rythme régulier et un /ð/ vibrant.' },
]

// Test de placement adaptatif : 3 items par niveau, on part de B1.
export const PLACEMENT = {
  A1: [
    { q: 'My name ___ Thomas.', options: ['are', 'is', 'am', 'be'], answer: 1 },
    { q: 'I ___ two sisters.', options: ['have', 'has', 'am', 'having'], answer: 0 },
    { q: 'What time ___ it?', options: ['are', 'does', 'do', 'is'], answer: 3 },
  ],
  A2: [
    { q: 'Last summer, I ___ to Spain.', options: ['travel', 'have travelled', 'travelled', 'was travel'], answer: 2 },
    { q: "This is the ___ film I've ever seen.", options: ['best', 'better', 'good', 'most good'], answer: 0 },
    { q: 'You ___ wear a seatbelt. It’s the law.', options: ['might', 'can', 'would', 'must'], answer: 3 },
  ],
  B1: [
    { q: "I've never ___ sushi.", options: ['ate', 'eaten', 'eat', 'eating'], answer: 1 },
    { q: 'The man ___ lives next door is a pilot.', options: ['which', 'what', 'who', 'whose'], answer: 2 },
    { q: 'If I had more time, I ___ learn Japanese.', options: ['would', 'will', 'am', 'had'], answer: 0 },
  ],
  B2: [
    { q: 'She suggested ___ a taxi.', options: ['to take', 'take', 'took', 'taking'], answer: 3 },
    { q: 'If they had left earlier, they ___ the train.', options: ['would catch', 'would have caught', 'had caught', 'will catch'], answer: 1 },
    { q: "I'd rather you ___ smoke in here.", options: ['didn’t', 'don’t', 'won’t', 'not'], answer: 0 },
  ],
  C1: [
    { q: 'Not only ___ late, but he also forgot the documents.', options: ['he was', 'he is', 'was he', 'did he'], answer: 2 },
    { q: 'The bridge ___ completed by next spring.', options: ['will be have', 'will have been', 'has been', 'would been'], answer: 1 },
    { q: 'She is said ___ a fortune in tech.', options: ['to make', 'making', 'having made', 'to have made'], answer: 3 },
  ],
  C2: [
    { q: 'Seldom ___ such a breathtaking performance.', options: ['have I seen', 'I have seen', 'I saw', 'saw I'], answer: 0 },
    { q: '___ as it may seem, the theory is correct.', options: ['Strangely', 'However strange', 'Strange', 'As strange'], answer: 2 },
    { q: 'The minister gave an ___ answer, carefully avoiding any commitment.', options: ['equitable', 'eloquent', 'evocative', 'equivocal'], answer: 3 },
  ],
}

export const LEVEL_IDS = LEVELS.map((l) => l.id)

// Fusion du contenu supplémentaire (content-plus.js)
import { MORE_FLASHCARDS, MORE_QUIZ, MORE_PLACEMENT, MORE_PRONUNCIATION } from './content-plus.js'
for (const id of LEVEL_IDS) {
  FLASHCARDS[id].push(...MORE_FLASHCARDS[id])
  QUIZ[id].push(...MORE_QUIZ[id])
  PLACEMENT[id].push(...MORE_PLACEMENT[id])
}
PRONUNCIATION.push(...MORE_PRONUNCIATION)
PRONUNCIATION.sort((a, b) => LEVEL_IDS.indexOf(a.level) - LEVEL_IDS.indexOf(b.level))

export const COUNTS = {
  flashcards: LEVEL_IDS.reduce((n, id) => n + FLASHCARDS[id].length, 0),
  quiz: LEVEL_IDS.reduce((n, id) => n + QUIZ[id].length, 0),
  placement: LEVEL_IDS.reduce((n, id) => n + PLACEMENT[id].length, 0),
  pronunciation: PRONUNCIATION.length,
}
