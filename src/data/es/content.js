// Espagnol (Espagne) pour francophones : niveaux A1 à B1.
// Repères : niveaux du CECR (Conseil de l'Europe) et Plan curricular de l'Instituto Cervantes.
// Transcriptions phonologiques en espagnol péninsulaire standard (distinción /θ/–/s/, yeísmo : ll = y = /ʝ/).
// Champ « en » = texte dans la langue étudiée (même structure que l'anglais).

export const LEVELS_ES = [
  {
    id: 'A1', name: 'Débutant', tag: 'Je pars de zéro', color: '#10B981',
    goal: 'Comprendre et utiliser des expressions familières et quotidiennes, se présenter et poser des questions simples.',
    can: ['Se présenter, dire d’où l’on vient', 'Commander au bar, demander un prix', 'Parler de sa famille et de sa journée', 'Demander et dire l’heure'],
    grammar: ['Ser et estar (bases)', 'Présent des verbes réguliers', 'Hay / está', 'Genre et accord des noms'],
    phrase: { en: 'Hola, me llamo Léa. Soy de Lyon y trabajo en una panadería.', fr: 'Salut, je m’appelle Léa. Je suis de Lyon et je travaille dans une boulangerie.' },
  },
  {
    id: 'A2', name: 'Élémentaire', tag: 'J’ai quelques bases', color: '#06B6D4',
    goal: 'Communiquer lors de tâches simples et habituelles, raconter des événements passés, parler de ses projets.',
    can: ['Raconter son week-end au passé', 'Se débrouiller en voyage (gare, hôtel)', 'Exprimer ses goûts avec gustar', 'Parler de ses projets avec ir a'],
    grammar: ['Pretérito perfecto', 'Pretérito indefinido', 'Gustar et verbes semblables', 'Futur proche : ir a + infinitif'],
    phrase: { en: 'El fin de semana pasado fuimos a la playa, pero llovió todo el día.', fr: 'Le week-end dernier, nous sommes allés à la plage, mais il a plu toute la journée.' },
  },
  {
    id: 'B1', name: 'Intermédiaire', tag: 'Je veux être à l’aise', color: '#6366F1',
    goal: 'Se débrouiller dans la plupart des situations de voyage, raconter une expérience, donner son avis et le justifier.',
    can: ['Raconter un souvenir avec l’imparfait', 'Donner et justifier son opinion', 'Exprimer un souhait ou un conseil', 'Comprendre l’essentiel d’une conversation'],
    grammar: ['Imperfecto et indefinido', 'Subjonctif présent (souhaits, conseils)', 'Por et para', 'Pronoms COD et COI'],
    phrase: { en: 'Vivo en Madrid desde hace dos años y espero encontrar pronto un trabajo nuevo.', fr: 'J’habite à Madrid depuis deux ans et j’espère trouver bientôt un nouveau travail.' },
  },
]
export const LEVEL_IDS_ES = LEVELS_ES.map((l) => l.id)

export const FLASHCARDS_ES = {
  A1: [
    { en: 'hola', ipa: '/ˈola/', pos: 'interjection', fr: 'bonjour, salut', ex: '¡Hola! ¿Qué tal?', exFr: 'Salut ! Comment ça va ?', tip: 'Le h espagnol est toujours muet : on dit « ola ».' },
    { en: 'gracias', ipa: '/ˈɡɾaθjas/', pos: 'interjection', fr: 'merci', ex: 'Muchas gracias por todo.', exFr: 'Merci beaucoup pour tout.', tip: 'En Espagne, le c devant i se prononce /θ/, comme le th anglais de « think ».' },
    { en: 'el agua', ipa: '/el ˈaɡwa/', pos: 'nom féminin', fr: 'l’eau', ex: 'Un vaso de agua, por favor.', exFr: 'Un verre d’eau, s’il vous plaît.', tip: 'Agua est féminin, mais on dit « el agua » pour éviter deux a : « el agua fría ».' },
    { en: 'la casa', ipa: '/la ˈkasa/', pos: 'nom féminin', fr: 'la maison', ex: 'Mi casa es pequeña.', exFr: 'Ma maison est petite.', tip: 'Le s entre deux voyelles reste /s/ : jamais « caza » comme en français.' },
    { en: 'el perro', ipa: '/el ˈpero/', pos: 'nom masculin', fr: 'le chien', ex: 'Tengo un perro y dos gatos.', exFr: 'J’ai un chien et deux chats.', tip: 'Le double r est roulé (plusieurs battements de langue) : perro (chien) ≠ pero (mais).' },
    { en: 'comer', ipa: '/koˈmeɾ/', pos: 'verbe', fr: 'manger', ex: 'Comemos a las dos.', exFr: 'Nous déjeunons à deux heures.', tip: 'En Espagne, « comer » désigne aussi le repas de midi, pris vers 14 h.' },
    { en: 'trabajar', ipa: '/tɾabaˈxaɾ/', pos: 'verbe', fr: 'travailler', ex: 'Trabajo en un hospital.', exFr: 'Je travaille dans un hôpital.', tip: 'Le j se prononce /x/, un souffle rauque au fond de la gorge, comme dans « Bach ».' },
    { en: 'la calle', ipa: '/la ˈkaʝe/', pos: 'nom féminin', fr: 'la rue', ex: 'Vivo en la calle Mayor.', exFr: 'J’habite rue Mayor.', tip: 'Le ll se prononce comme le y de « yoga » dans la plupart de l’Espagne.' },
    { en: 'mañana', ipa: '/maˈɲana/', pos: 'adverbe / nom', fr: 'demain ; le matin', ex: 'Mañana por la mañana tengo clase.', exFr: 'Demain matin, j’ai cours.', tip: 'ñ se prononce comme « gn » dans « montagne ».' },
    { en: 'el hermano', ipa: '/el eɾˈmano/', pos: 'nom masculin', fr: 'le frère', ex: 'Mi hermano vive en Sevilla.', exFr: 'Mon frère vit à Séville.', tip: 'Los hermanos peut aussi vouloir dire « le frère et la sœur ».' },
    { en: 'el desayuno', ipa: '/el desaˈʝuno/', pos: 'nom masculin', fr: 'le petit-déjeuner', ex: 'El desayuno está en la mesa.', exFr: 'Le petit-déjeuner est sur la table.', tip: 'Verbe : desayunar (prendre le petit-déjeuner).' },
    { en: 'la cerveza', ipa: '/la θeɾˈbeθa/', pos: 'nom féminin', fr: 'la bière', ex: 'Una cerveza y una tapa, por favor.', exFr: 'Une bière et une tapa, s’il vous plaît.', tip: 'b et v se prononcent de la même façon en espagnol : pas de « v » français.' },
  ],
  A2: [
    { en: 'el viaje', ipa: '/el ˈbjaxe/', pos: 'nom masculin', fr: 'le voyage', ex: '¡Buen viaje!', exFr: 'Bon voyage !', tip: 'Verbe : viajar (voyager). Attention, viaje est masculin.' },
    { en: 'el billete', ipa: '/el biˈʝete/', pos: 'nom masculin', fr: 'le billet', ex: 'Un billete de ida y vuelta a Toledo.', exFr: 'Un billet aller-retour pour Tolède.', tip: 'En Amérique latine, on dit plutôt « el boleto ».' },
    { en: 'alquilar', ipa: '/alkiˈlaɾ/', pos: 'verbe', fr: 'louer', ex: 'Hemos alquilado un piso en Valencia.', exFr: 'Nous avons loué un appartement à Valence.', tip: 'Un appartement se dit « un piso » en Espagne.' },
    { en: 'el ayuntamiento', ipa: '/el aʝuntaˈmjento/', pos: 'nom masculin', fr: 'la mairie', ex: 'El ayuntamiento está en la plaza.', exFr: 'La mairie est sur la place.', tip: 'Mot long : découpez a-yun-ta-mien-to.' },
    { en: 'olvidar', ipa: '/olbiˈdaɾ/', pos: 'verbe', fr: 'oublier', ex: 'He olvidado las llaves.', exFr: 'J’ai oublié les clés.', tip: 'On dit aussi « se me han olvidado las llaves » (les clés me sont sorties de la tête).' },
    { en: 'la cuenta', ipa: '/la ˈkwenta/', pos: 'nom féminin', fr: 'l’addition ; le compte', ex: 'La cuenta, por favor.', exFr: 'L’addition, s’il vous plaît.', tip: 'Darse cuenta de = se rendre compte de.' },
    { en: 'el fin de semana', ipa: '/el ˈfin de seˈmana/', pos: 'nom masculin', fr: 'le week-end', ex: '¿Qué haces el fin de semana?', exFr: 'Qu’est-ce que tu fais ce week-end ?', tip: 'Mot à mot : « la fin de semaine ».' },
    { en: 'pedir', ipa: '/peˈdiɾ/', pos: 'verbe', fr: 'demander ; commander', ex: 'Voy a pedir una paella.', exFr: 'Je vais commander une paella.', tip: 'Verbe à diphtongue e → i : pido, pides, pide.' },
    { en: 'cansado', ipa: '/kanˈsado/', pos: 'adjectif', fr: 'fatigué', ex: 'Estoy muy cansada hoy.', exFr: 'Je suis très fatiguée aujourd’hui.', tip: 'Un état passager : on utilise estar.' },
    { en: 'la playa', ipa: '/la ˈplaʝa/', pos: 'nom féminin', fr: 'la plage', ex: 'Este verano vamos a la playa.', exFr: 'Cet été, nous allons à la plage.', tip: 'Le y devant une voyelle se prononce /ʝ/, comme le ll.' },
    { en: 'todavía', ipa: '/todaˈbia/', pos: 'adverbe', fr: 'encore ; toujours', ex: 'Todavía no he comido.', exFr: 'Je n’ai pas encore mangé.', tip: 'Todavía no = pas encore ; ya = déjà.' },
    { en: 'quedar', ipa: '/keˈdaɾ/', pos: 'verbe', fr: 'se donner rendez-vous ; rester', ex: '¿Quedamos a las ocho?', exFr: 'On se retrouve à huit heures ?', tip: 'Très courant en Espagne : quedar con alguien = retrouver quelqu’un.' },
  ],
  B1: [
    { en: 'aprovechar', ipa: '/apɾobeˈtʃaɾ/', pos: 'verbe', fr: 'profiter de', ex: 'Hay que aprovechar el buen tiempo.', exFr: 'Il faut profiter du beau temps.', tip: '« ¡Que aproveche! » = « Bon appétit ! »' },
    { en: 'el desarrollo', ipa: '/el desaˈroʝo/', pos: 'nom masculin', fr: 'le développement', ex: 'El desarrollo del proyecto va bien.', exFr: 'Le développement du projet se passe bien.', tip: 'rr roulé et ll = /ʝ/ dans le même mot : de-sa-rro-llo.' },
    { en: 'echar de menos', ipa: '/eˈtʃaɾ de ˈmenos/', pos: 'expression', fr: 'regretter (l’absence de), manquer', ex: 'Echo de menos a mi familia.', exFr: 'Ma famille me manque.', tip: 'Attention à l’ordre : c’est la personne qui « echa de menos ».' },
    { en: 'el compromiso', ipa: '/el kompɾoˈmiso/', pos: 'nom masculin', fr: 'l’engagement', ex: 'Tengo un compromiso esta tarde.', exFr: 'J’ai un engagement cet après-midi.', tip: 'Faux ami : un compromis se dit « un acuerdo » ou « una solución intermedia ».' },
    { en: 'darse cuenta', ipa: '/ˈdaɾse ˈkwenta/', pos: 'expression', fr: 'se rendre compte', ex: 'Me di cuenta de que era tarde.', exFr: 'Je me suis rendu compte qu’il était tard.', tip: 'Toujours suivi de « de » devant un complément.' },
    { en: 'la jubilación', ipa: '/la xubilaˈθjon/', pos: 'nom féminin', fr: 'la retraite', ex: 'Mi padre está a punto de jubilarse.', exFr: 'Mon père est sur le point de prendre sa retraite.', tip: 'Verbe : jubilarse (prendre sa retraite) ; être retraité : estar jubilado.' },
    { en: 'conseguir', ipa: '/konseˈɡiɾ/', pos: 'verbe', fr: 'obtenir, réussir à', ex: 'Por fin he conseguido el trabajo.', exFr: 'J’ai enfin obtenu le travail.', tip: 'Conseguir + infinitif = réussir à : conseguí aprobar (j’ai réussi l’examen).' },
    { en: 'el ruido', ipa: '/el ˈrwido/', pos: 'nom masculin', fr: 'le bruit', ex: 'Hay demasiado ruido en la calle.', exFr: 'Il y a trop de bruit dans la rue.', tip: 'Le r en début de mot est toujours roulé, comme rr.' },
    { en: 'la queja', ipa: '/la ˈkexa/', pos: 'nom féminin', fr: 'la plainte, la réclamation', ex: 'Quiero poner una queja.', exFr: 'Je voudrais déposer une réclamation.', tip: 'Verbe : quejarse (se plaindre).' },
    { en: 'sin embargo', ipa: '/sin emˈbaɾɡo/', pos: 'connecteur', fr: 'cependant', ex: 'Es caro; sin embargo, merece la pena.', exFr: 'C’est cher ; cependant, ça vaut la peine.', tip: 'Registre plus soutenu que « pero ».' },
    { en: 'merecer la pena', ipa: '/meɾeˈθeɾ la ˈpena/', pos: 'expression', fr: 'valoir la peine', ex: 'Merece la pena visitar Granada.', exFr: 'Ça vaut la peine de visiter Grenade.', tip: 'On dit aussi « vale la pena ».' },
    { en: 'el éxito', ipa: '/el ˈeksito/', pos: 'nom masculin', fr: 'le succès', ex: 'La obra fue un gran éxito.', exFr: 'La pièce a été un grand succès.', tip: 'Faux ami : la sortie se dit « la salida ».' },
  ],
}

// Quiz express : phrases à trous (« ___ »), une seule bonne réponse.
export const QUIZ_ES = {
  A1: [
    { q: 'Yo ___ de Lyon.', options: ['soy', 'estoy', 'es', 'tengo'], answer: 0, why: 'L’origine s’exprime avec ser : soy de Lyon.' },
    { q: 'Madrid ___ en el centro de España.', options: ['es', 'está', 'hay', 'son'], answer: 1, why: 'La localisation d’un lieu ou d’un objet précis s’exprime avec estar.' },
    { q: '___ un supermercado cerca de mi casa.', options: ['Está', 'Es', 'Hay', 'Tiene'], answer: 2, why: '« Il y a » = hay, invariable.' },
    { q: 'Mi hermana ___ veinte años.', options: ['es', 'tiene', 'está', 'hay'], answer: 1, why: 'L’âge s’exprime avec tener : tiene veinte años.' },
    { q: '¿Cómo te ___?', options: ['llamas', 'llama', 'llamo', 'llaman'], answer: 0, why: 'Llamarse : me llamo, te llamas, se llama.' },
    { q: 'Nosotros ___ español en clase.', options: ['hablan', 'hablamos', 'habláis', 'hablo'], answer: 1, why: 'Présent, nosotros : -amos.' },
    { q: '___ casa es muy bonita.', options: ['El', 'La', 'Los', 'Un'], answer: 1, why: 'Casa est féminin : la casa.' },
    { q: 'Son las tres ___ cuarto.', options: ['y', 'de', 'con', 'en'], answer: 0, why: 'Les heures : son las tres y cuarto (3 h 15), son las tres menos cuarto (2 h 45).' },
    { q: 'Me ___ el chocolate.', options: ['gusto', 'gusta', 'gustan', 'gustas'], answer: 1, why: 'Gustar s’accorde avec la chose aimée : me gusta el chocolate.' },
    { q: 'Los niños ___ en el parque.', options: ['es', 'están', 'son', 'hay'], answer: 1, why: 'Localisation de personnes : estar.' },
    { q: '¿___ cuesta el billete?', options: ['Cuánto', 'Cuánta', 'Qué', 'Cómo'], answer: 0, why: '« Combien coûte… ? » = ¿Cuánto cuesta…?' },
  ],
  A2: [
    { q: 'Ayer ___ al cine con mis amigos.', options: ['voy', 'fui', 'iba', 'he ido'], answer: 1, why: 'Moment passé précis (ayer) : pretérito indefinido, fui.' },
    { q: 'Esta mañana ___ temprano.', options: ['me levantaba', 'me he levantado', 'me levanto', 'me levantaré'], answer: 1, why: 'En Espagne, une période qui inclut le présent (esta mañana, hoy) appelle le pretérito perfecto.' },
    { q: 'A mis padres les ___ viajar.', options: ['gusta', 'gustan', 'gustamos', 'gustas'], answer: 0, why: 'Un infinitif comme sujet : gusta (singulier).' },
    { q: 'Mañana (yo) ___ a visitar a mi abuela.', options: ['voy', 'vas', 'fui', 'vaya'], answer: 0, why: 'Futur proche : ir a + infinitif (voy a visitar).' },
    { q: 'No he estado ___ en Barcelona.', options: ['nunca', 'alguna vez', 'ya', 'siempre'], answer: 0, why: 'Double négation obligatoire en espagnol : no… nunca (« je ne suis jamais allé »).' },
    { q: 'Mi coche es ___ grande que el tuyo.', options: ['tan', 'más', 'muy', 'mucho'], answer: 1, why: 'Comparatif de supériorité : más… que.' },
    { q: 'El año pasado ___ en Italia.', options: ['estuve', 'he estado', 'estaba', 'estoy'], answer: 0, why: 'Período terminado (el año pasado) : indefinido, estuve.' },
    { q: 'No tengo ___ dinero.', options: ['mucha', 'mucho', 'muchos', 'muy'], answer: 1, why: 'Dinero est masculin singulier : mucho dinero.' },
    { q: '¿(Tú) me ___ la sal, por favor?', options: ['pasa', 'pasas', 'paso', 'pasan'], answer: 1, why: 'Tutoiement : ¿me pasas…? (tu me passes… ?). Avec usted, on dirait ¿me pasa…?' },
    { q: 'Ellos ___ en un restaurante anoche.', options: ['cenaron', 'cenamos', 'cenó', 'cenan'], answer: 0, why: 'Indefinido, ellos : cenaron.' },
    { q: 'Estoy ___ un libro muy interesante.', options: ['leer', 'leído', 'leyendo', 'lee'], answer: 2, why: 'Action en cours : estar + gérondif (leyendo).' },
  ],
  B1: [
    { q: 'Cuando era pequeño, ___ en un pueblo.', options: ['viví', 'vivía', 'he vivido', 'viviré'], answer: 1, why: 'Habitude ou description dans le passé : imperfecto.' },
    { q: 'Espero que ___ un buen viaje.', options: ['tienes', 'tengas', 'tendrás', 'tenías'], answer: 1, why: 'Esperar que + subjonctif : tengas.' },
    { q: 'Este regalo es ___ ti.', options: ['por', 'para', 'a', 'de'], answer: 1, why: 'Destinataire : para.' },
    { q: 'Gracias ___ tu ayuda.', options: ['para', 'por', 'de', 'a'], answer: 1, why: 'Cause, remerciement : gracias por.' },
    { q: 'Te recomiendo que ___ el museo del Prado.', options: ['visitas', 'visites', 'visitar', 'visitarás'], answer: 1, why: 'Recomendar que + subjonctif : visites.' },
    { q: '¿El libro? Ya ___ he leído.', options: ['le', 'lo', 'la', 'los'], answer: 1, why: 'COD masculin singulier (une chose) : lo.' },
    { q: 'Estaba en la ducha cuando ___ el teléfono.', options: ['sonaba', 'sonó', 'ha sonado', 'suena'], answer: 1, why: 'Action ponctuelle qui interrompt une action en cours : indefinido (sonó).' },
    { q: 'Es importante que todos ___ a tiempo.', options: ['llegan', 'lleguen', 'llegarán', 'llegaron'], answer: 1, why: 'Es importante que + subjonctif : lleguen.' },
    { q: 'Si tengo tiempo, te ___ mañana.', options: ['llamaré', 'llamaría', 'llame', 'llamara'], answer: 0, why: 'Si + présent → futur (condition réelle).' },
    { q: 'Hace dos años que ___ español.', options: ['estudio', 'estudié', 'estudiaba', 'he estudiado'], answer: 0, why: 'Hace… que + présent : action qui dure jusqu’à aujourd’hui (« j’étudie l’espagnol depuis deux ans »).' },
    { q: '¿A quién ___ diste las llaves? — Se las di a Marta.', options: ['le', 'la', 'lo', 'se'], answer: 0, why: 'COI : le. Devant lo/la, le devient se (se las di).' },
  ],
}

// Test de placement adaptatif : 5 questions par niveau, on part de A2.
export const PLACEMENT_ES = {
  A1: [
    { q: 'Me ___ Carlos.', options: ['llamo', 'llama', 'soy llamado', 'llamas'], answer: 0 },
    { q: 'Ella ___ francesa.', options: ['está', 'es', 'tiene', 'hay'], answer: 1 },
    { q: '___ dos bancos en la plaza.', options: ['Están', 'Son', 'Hay', 'Tienen'], answer: 2 },
    { q: 'Yo ___ treinta años.', options: ['soy', 'estoy', 'tengo', 'hay'], answer: 2 },
    { q: '¿Dónde ___ el baño?', options: ['es', 'está', 'hay', 'son'], answer: 1 },
  ],
  A2: [
    { q: 'El verano pasado ___ a Portugal.', options: ['vamos', 'fuimos', 'íbamos', 'iremos'], answer: 1 },
    { q: 'Hoy ___ mucho.', options: ['trabajaría', 'he trabajado', 'trabajaba', 'trabajara'], answer: 1 },
    { q: 'A mí me ___ los perros.', options: ['gusta', 'gusto', 'gustan', 'gustas'], answer: 2 },
    { q: 'Esta noche (nosotros) ___ a cenar fuera.', options: ['vamos', 'van', 'vais', 'voy'], answer: 0 },
    { q: 'Mi hermano es ___ alto que yo.', options: ['más', 'tan', 'muy', 'tanto'], answer: 0 },
  ],
  B1: [
    { q: 'De niña, ___ mucho a la playa.', options: ['fui', 'iba', 'he ido', 'iría'], answer: 1 },
    { q: 'Quiero que ___ conmigo.', options: ['vienes', 'vengas', 'vendrás', 'venías'], answer: 1 },
    { q: 'Salgo mañana ___ Roma.', options: ['por', 'para', 'en', 'de'], answer: 1 },
    { q: 'Ojalá ___ buen tiempo el sábado.', options: ['hace', 'haga', 'hará', 'hacía'], answer: 1 },
    { q: 'Leía cuando ___ la luz.', options: ['se iba', 'se fue', 'se ha ido', 'se irá'], answer: 1 },
  ],
}

// Mode Audio du labo : phrases ciblant les sons difficiles.
export const PRONUNCIATION_ES = [
  { text: 'Hola, ¿qué hora es?', focus: 'h muet', level: 'A1', tip: 'Le h ne se prononce jamais en espagnol : « ola », « ora ».' },
  { text: 'El perro de Roberto corre rápido.', focus: 'r roulé /r/', level: 'A1', tip: 'rr, et r en début de mot, se roulent : plusieurs battements de la pointe de la langue derrière les dents du haut.' },
  { text: 'Pero quiero ir ahora.', focus: 'r battu /ɾ/', level: 'A1', tip: 'Entre deux voyelles, un seul r = un seul battement rapide, comme le d de « adore » dit très vite.' },
  { text: 'Gracias por la cerveza.', focus: 'c et z /θ/', level: 'A1', tip: 'En Espagne, z et c devant e, i se prononcent /θ/, comme le th anglais de « think ».' },
  { text: 'Juan juega en el jardín.', focus: 'jota /x/', level: 'A2', tip: 'Le j est un souffle rauque au fond de la gorge, plus fort que le h anglais.' },
  { text: 'Vivo en Valencia, no en Bilbao.', focus: 'b et v identiques', level: 'A2', tip: 'b et v se prononcent pareil : /b/ en début de phrase, plus doux entre deux voyelles.' },
  { text: 'Mañana me llamo Yolanda.', focus: 'ñ et ll', level: 'A2', tip: 'ñ = « gn » de « montagne » ; ll et y = le y de « yoga ».' },
  { text: 'El médico está en el hospital.', focus: 'accent écrit', level: 'B1', tip: 'L’accent écrit indique la syllabe forte : MÉ-di-co, es-TÁ. Sans accent, mots terminés par voyelle, n ou s : avant-dernière syllabe.' },
]
