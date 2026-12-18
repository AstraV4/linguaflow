// Leçons d'espagnol (Espagne) A1 à B1 : 4 de grammaire, 2 de vocabulaire, 2 d'expressions par niveau.
// Même format que l'anglais : exemples [espagnol, français], erreur typique [fausse, correcte], quiz.

export const LESSONS_ES = {
  A1: [
    {
      type: 'grammaire', title: 'Ser ou estar ?',
      rule: 'Les deux veulent dire « être ». Ser : identité, origine, profession, caractère, heure (soy francés, es médico). Estar : lieu et état passager (estoy en casa, estoy cansado).',
      examples: [['Soy de Burdeos.', 'Je suis de Bordeaux.'], ['Estoy en la oficina.', 'Je suis au bureau.'], ['Marta es simpática, pero hoy está triste.', 'Marta est sympathique, mais aujourd’hui elle est triste.']],
      mistake: ['Soy en casa.', 'Estoy en casa.'],
      quiz: [
        { q: '« Je suis professeur » :', o: ['Soy profesor.', 'Estoy profesor.', 'Tengo profesor.'], a: 0, why: 'La profession s’exprime avec ser.' },
        { q: '« Le café est froid » (il a refroidi) :', o: ['El café es frío.', 'El café está frío.', 'El café hay frío.'], a: 1, why: 'Un état passager : estar.' },
        { q: '« Où es-tu ? » :', o: ['¿Dónde eres?', '¿Dónde estás?', '¿Dónde hay?'], a: 1, why: 'La localisation : estar.' },
      ],
    },
    {
      type: 'grammaire', title: 'Le présent des verbes réguliers',
      rule: 'On retire -ar, -er ou -ir et on ajoute la terminaison. hablar : hablo, hablas, habla, hablamos, habláis, hablan. comer : como, comes, come, comemos, coméis, comen. vivir : vivo, vives, vive, vivimos, vivís, viven. Le pronom sujet est souvent omis.',
      examples: [['Hablo francés e inglés.', 'Je parle français et anglais.'], ['¿Dónde vives?', 'Où habites-tu ?'], ['Comemos a las dos.', 'Nous déjeunons à deux heures.']],
      mistake: ['Yo hablar español.', 'Hablo español.'],
      quiz: [
        { q: 'Vivir, « nous » :', o: ['vivemos', 'vivimos', 'vivamos'], a: 1, why: 'Verbes en -ir : -imos.' },
        { q: 'Trabajar, « ils » :', o: ['trabajan', 'trabajen', 'trabajamos'], a: 0, why: 'Verbes en -ar : -an.' },
        { q: '« Tu manges » :', o: ['comas', 'comes', 'comis'], a: 1, why: 'Verbes en -er : -es.' },
      ],
    },
    {
      type: 'grammaire', title: 'Hay ou está ?',
      rule: 'Hay (il y a) présente quelque chose de nouveau, avec un, una, des nombres ou sans article : hay un banco. Está / están situe quelque chose de connu, avec el, la, mi… : el banco está aquí. Hay ne change jamais.',
      examples: [['Hay una farmacia cerca.', 'Il y a une pharmacie près d’ici.'], ['La farmacia está a la derecha.', 'La pharmacie est à droite.'], ['¿Hay wifi en el hotel?', 'Y a-t-il du wifi à l’hôtel ?']],
      mistake: ['Hay la estación en el centro.', 'La estación está en el centro.'],
      quiz: [
        { q: '« Il y a deux chambres » :', o: ['Hay dos habitaciones.', 'Están dos habitaciones.', 'Hayan dos habitaciones.'], a: 0, why: 'Hay est invariable, même au pluriel.' },
        { q: '« Mes clés sont sur la table » :', o: ['Hay mis llaves en la mesa.', 'Mis llaves están en la mesa.', 'Mis llaves son en la mesa.'], a: 1, why: 'Objets connus (mis llaves) : estar.' },
        { q: '« Y a-t-il un supermarché ? » :', o: ['¿Está un supermercado?', '¿Hay un supermercado?', '¿Es un supermercado?'], a: 1, why: 'Existence d’un élément non défini : hay.' },
      ],
    },
    {
      type: 'grammaire', title: 'Genre, articles et pluriel',
      rule: 'Articles : el (masculin), la (féminin), los, las ; un, una, unos, unas. Mots en -o souvent masculins, en -a souvent féminins (exceptions : el día, el mapa, la mano). Pluriel : + s après une voyelle, + es après une consonne (ciudad → ciudades).',
      examples: [['el libro, los libros', 'le livre, les livres'], ['la ciudad, las ciudades', 'la ville, les villes'], ['Buenos días.', 'Bonjour.']],
      mistake: ['La problema es difícil.', 'El problema es difícil.'],
      quiz: [
        { q: 'Pluriel de « el árbol » :', o: ['los árbols', 'los árboles', 'las árboles'], a: 1, why: 'Après une consonne : + es.' },
        { q: '« La main » :', o: ['el mano', 'la mano', 'lo mano'], a: 1, why: 'Exception : mano est féminin.' },
        { q: '« Le jour » :', o: ['la día', 'el día', 'lo día'], a: 1, why: 'Exception : día est masculin.' },
      ],
    },
    {
      type: 'vocabulaire', title: 'Se présenter',
      rule: 'Me llamo… (je m’appelle), soy de… (je viens de), tengo … años (j’ai … ans : avec tener, comme en français), vivo en… (j’habite à), trabajo como… / soy… (je travaille comme / je suis…). Pour demander : ¿Cómo te llamas? ¿De dónde eres?',
      examples: [['Me llamo Thomas y tengo treinta años.', 'Je m’appelle Thomas et j’ai trente ans.'], ['Soy de Marsella, pero vivo en Madrid.', 'Je viens de Marseille, mais j’habite à Madrid.'], ['¿A qué te dedicas?', 'Qu’est-ce que tu fais dans la vie ?']],
      mistake: ['Soy treinta años.', 'Tengo treinta años.'],
      quiz: [
        { q: '« D’où viens-tu ? » :', o: ['¿De dónde eres?', '¿Dónde estás?', '¿Adónde vas?'], a: 0, why: 'L’origine : ser de.' },
        { q: '« J’ai vingt ans » :', o: ['Soy veinte años.', 'Tengo veinte años.', 'Estoy veinte años.'], a: 1, why: 'L’âge : tener.' },
        { q: '« Comment tu t’appelles ? » :', o: ['¿Cómo te llamas?', '¿Cómo llamas?', '¿Qué te llamas?'], a: 0, why: 'Llamarse est pronominal : te llamas.' },
      ],
    },
    {
      type: 'vocabulaire', title: 'Les nombres et l’heure',
      rule: '1 uno, 2 dos, 3 tres, 4 cuatro, 5 cinco, 10 diez, 15 quince, 20 veinte, 30 treinta. L’heure : ¿Qué hora es? — Es la una (1 h), son las dos (2 h), son las dos y media (2 h 30), son las tres menos cuarto (2 h 45). « À » une heure : a las…',
      examples: [['Son las cinco y cuarto.', 'Il est cinq heures et quart.'], ['La clase empieza a las nueve.', 'Le cours commence à neuf heures.'], ['Es la una y diez.', 'Il est une heure dix.']],
      mistake: ['Son la una.', 'Es la una.'],
      quiz: [
        { q: '« Il est 7 h 30 » :', o: ['Son las siete y media.', 'Es las siete y media.', 'Son siete y medio.'], a: 0, why: 'Son las + heure ; « et demie » = y media.' },
        { q: '« À dix heures » :', o: ['en las diez', 'a las diez', 'a diez'], a: 1, why: 'On dit a las + heure.' },
        { q: '« Quinze » :', o: ['cincuenta', 'quince', 'cinco'], a: 1, why: 'Quince = 15 ; cinco = 5 ; cincuenta = 50.' },
      ],
    },
    {
      type: 'expressions', title: 'Formules de politesse',
      rule: 'Por favor (s’il vous plaît), gracias (merci), de nada (de rien), perdón / perdona (pardon), disculpe (excusez-moi, pour aborder quelqu’un poliment), ¿qué tal? (comment ça va ?), hasta luego (à plus tard, très utilisé même pour « au revoir »).',
      examples: [['Disculpe, ¿dónde está la estación?', 'Excusez-moi, où est la gare ?'], ['—Gracias. —De nada.', '— Merci. — De rien.'], ['¡Hasta luego!', 'À plus tard !']],
      mistake: ['—Gracias. —Por favor.', '—Gracias. —De nada.'],
      quiz: [
        { q: 'On vous dit « gracias ». Vous répondez :', o: ['Por favor.', 'De nada.', 'Perdón.'], a: 1, why: 'De nada = de rien.' },
        { q: 'Pour aborder poliment un inconnu :', o: ['Disculpe…', 'De nada…', 'Hasta luego…'], a: 0, why: 'Disculpe = excusez-moi (vouvoiement).' },
        { q: '« ¿Qué tal? » veut dire :', o: ['Combien ?', 'Comment ça va ?', 'Quelle heure est-il ?'], a: 1, why: '¿Qué tal? = ça va ? / comment ça va ?' },
      ],
    },
    {
      type: 'expressions', title: 'Au bar et au restaurant',
      rule: 'Pour commander en Espagne : ¿Me pone…? (vous me servez… ?) ou quería… (je voudrais). Una caña : un petit verre de bière pression. La carta : le menu. La cuenta, por favor : l’addition. Para llevar : à emporter.',
      examples: [['¿Me pone un café con leche, por favor?', 'Vous me servez un café au lait, s’il vous plaît ?'], ['Quería una caña y una ración de patatas bravas.', 'Je voudrais une petite bière et une portion de patatas bravas.'], ['¿Nos trae la cuenta?', 'Vous nous apportez l’addition ?']],
      mistake: ['La adición, por favor.', 'La cuenta, por favor.'],
      quiz: [
        { q: '« L’addition, s’il vous plaît » :', o: ['La adición, por favor.', 'La cuenta, por favor.', 'La nota, por favor.'], a: 1, why: 'L’addition = la cuenta.' },
        { q: '« Una caña », c’est :', o: ['un petit verre de bière', 'une canne', 'un sandwich'], a: 0, why: 'Una caña = une petite bière pression.' },
        { q: 'Pour commander poliment :', o: ['¿Me pone una tapa, por favor?', 'Quiero tapa.', 'Dame tapa ahora.'], a: 0, why: '¿Me pone…? (ou ¿me pones…? entre jeunes) est la formule courante et polie en Espagne.' },
      ],
    },
  ],
  A2: [
    {
      type: 'grammaire', title: 'Le pretérito perfecto',
      rule: 'Haber au présent + participe passé (-ado, -ido) : he comido, has visto, ha hablado. En Espagne, on l’emploie pour une période qui inclut le présent : hoy, esta mañana, este año, ya, todavía no, alguna vez. Participes irréguliers : hecho, dicho, visto, escrito, puesto, vuelto.',
      examples: [['Hoy he trabajado mucho.', 'Aujourd’hui, j’ai beaucoup travaillé.'], ['¿Has estado alguna vez en Cuba?', 'Es-tu déjà allé à Cuba ?'], ['Todavía no hemos comido.', 'Nous n’avons pas encore mangé.']],
      mistake: ['Hoy he hacido la cena.', 'Hoy he hecho la cena.'],
      quiz: [
        { q: 'Participe passé de « ver » :', o: ['veído', 'visto', 'vido'], a: 1, why: 'Ver → visto (irrégulier).' },
        { q: '« Cette semaine, nous avons beaucoup marché » :', o: ['Esta semana hemos caminado mucho.', 'Esta semana habemos caminado mucho.', 'Esta semana estamos caminado mucho.'], a: 0, why: 'Haber : he, has, ha, hemos, habéis, han.' },
        { q: '« Ils ont écrit » :', o: ['han escribido', 'han escrito', 'son escrito'], a: 1, why: 'Escribir → escrito (irrégulier).' },
      ],
    },
    {
      type: 'grammaire', title: 'Le pretérito indefinido',
      rule: 'Pour une action terminée à un moment passé précis (ayer, el año pasado, en 2019). Réguliers : hablé, hablaste, habló, hablamos, hablasteis, hablaron ; comí, comiste, comió, comimos, comisteis, comieron. Ser et ir ont la même forme : fui, fuiste, fue, fuimos, fuisteis, fueron.',
      examples: [['Ayer cené con mis padres.', 'Hier, j’ai dîné avec mes parents.'], ['El verano pasado fuimos a Mallorca.', 'L’été dernier, nous sommes allés à Majorque.'], ['¿Qué hiciste el sábado?', 'Qu’as-tu fait samedi ?']],
      mistake: ['Ayer he ido al cine.', 'Ayer fui al cine.'],
      quiz: [
        { q: '« Hier, il a acheté une voiture » :', o: ['Ayer compró un coche.', 'Ayer ha comprado un coche.', 'Ayer compraba un coche.'], a: 0, why: 'Moment passé précis : indefinido.' },
        { q: '« Je suis allé(e) » (ir, indefinido) :', o: ['fui', 'iba', 'fue'], a: 0, why: 'Ir : fui, fuiste, fue…' },
        { q: 'Hacer, « tu », indefinido :', o: ['haciste', 'hiciste', 'hacías'], a: 1, why: 'Hacer : hice, hiciste, hizo…' },
      ],
    },
    {
      type: 'grammaire', title: 'Gustar et ses cousins',
      rule: 'Gustar se construit à l’envers : la chose aimée est le sujet. Me gusta el café (une chose ou un infinitif) ; me gustan los gatos (plusieurs choses). Pronoms : me, te, le, nos, os, les. Même construction : encantar (adorer), interesar, doler (avoir mal).',
      examples: [['Me gusta bailar.', 'J’aime danser.'], ['¿Te gustan las películas de terror?', 'Tu aimes les films d’horreur ?'], ['Me duele la cabeza.', 'J’ai mal à la tête.']],
      mistake: ['Yo gusto el chocolate.', 'Me gusta el chocolate.'],
      quiz: [
        { q: '« Nous aimons les plages » :', o: ['Nos gusta las playas.', 'Nos gustan las playas.', 'Nosotros gustamos las playas.'], a: 1, why: 'Plusieurs choses aimées : gustan.' },
        { q: '« J’ai mal aux pieds » :', o: ['Me duele los pies.', 'Me duelen los pies.', 'Tengo dolor los pies.'], a: 1, why: 'Doler s’accorde avec la partie du corps : duelen.' },
        { q: '« Ça te plaît ? » :', o: ['¿Te gusta?', '¿Tú gustas?', '¿Te gustas?'], a: 0, why: 'Te gusta (la chose plaît à toi).' },
      ],
    },
    {
      type: 'grammaire', title: 'Le futur proche : ir a + infinitif',
      rule: 'Ir au présent + a + infinitif : voy a comer, vas a ver, va a llover. On l’utilise pour un projet ou une prévision. Attention à ne pas oublier le « a ».',
      examples: [['Este verano voy a visitar Andalucía.', 'Cet été, je vais visiter l’Andalousie.'], ['Mira esas nubes: va a llover.', 'Regarde ces nuages : il va pleuvoir.'], ['¿Qué vas a hacer mañana?', 'Que vas-tu faire demain ?']],
      mistake: ['Voy comer ahora.', 'Voy a comer ahora.'],
      quiz: [
        { q: '« Nous allons voyager » :', o: ['Vamos viajar.', 'Vamos a viajar.', 'Vamos a viajamos.'], a: 1, why: 'Ir a + infinitif.' },
        { q: '« Il va neiger » :', o: ['Va a nevar.', 'Va nevar.', 'Va a nieva.'], a: 0, why: 'Va a + infinitif (nevar).' },
        { q: 'Ir, « vous » (vosotros), présent :', o: ['vais', 'vas', 'van'], a: 0, why: 'Ir : voy, vas, va, vamos, vais, van.' },
      ],
    },
    {
      type: 'vocabulaire', title: 'En voyage',
      rule: 'El billete de ida y vuelta (aller-retour), el andén (le quai), la estación de tren / de autobuses, el retraso (le retard), la reserva (la réservation), la habitación doble (chambre double), el equipaje / la maleta (les bagages / la valise), facturar (enregistrer ses bagages).',
      examples: [['Un billete de ida y vuelta a Sevilla, por favor.', 'Un aller-retour pour Séville, s’il vous plaît.'], ['El tren sale del andén tres.', 'Le train part du quai trois.'], ['Tengo una reserva a nombre de Dupont.', 'J’ai une réservation au nom de Dupont.']],
      mistake: ['Tengo una reservación de habitación.', 'Tengo una reserva de habitación. (reservación s’entend surtout en Amérique latine)'],
      quiz: [
        { q: '« Un retard » :', o: ['un retardo', 'un retraso', 'un tarde'], a: 1, why: 'Le retard = el retraso.' },
        { q: '« Un aller-retour » :', o: ['ida y vuelta', 'ida y venida', 'ir y volver'], a: 0, why: 'Billete de ida y vuelta.' },
        { q: '« Le quai » (gare) :', o: ['el muelle', 'el andén', 'la acera'], a: 1, why: 'El andén. El muelle = le quai d’un port ; la acera = le trottoir.' },
      ],
    },
    {
      type: 'vocabulaire', title: 'Se repérer en ville',
      rule: 'Todo recto (tout droit), a la derecha / a la izquierda (à droite / à gauche), la primera calle (la première rue), en la esquina (au coin), al lado de (à côté de), enfrente de (en face de), cerca / lejos (près / loin), girar (tourner).',
      examples: [['Siga todo recto y gire a la izquierda.', 'Continuez tout droit et tournez à gauche.'], ['El museo está enfrente del parque.', 'Le musée est en face du parc.'], ['¿Está lejos de aquí?', 'C’est loin d’ici ?']],
      mistake: ['Siga todo derecho.', 'Siga todo recto. (« todo derecho » s’entend surtout en Amérique latine)'],
      quiz: [
        { q: '« Tout droit » (en Espagne) :', o: ['todo derecho', 'todo recto', 'todo seguido'], a: 1, why: 'En Espagne : todo recto.' },
        { q: '« En face de la gare » :', o: ['enfrente de la estación', 'en cara de la estación', 'delante a la estación'], a: 0, why: 'Enfrente de = en face de.' },
        { q: '« Au coin » :', o: ['en el coin', 'en la esquina', 'en el rincón de la calle'], a: 1, why: 'Le coin d’une rue = la esquina (el rincón = un coin intérieur).' },
      ],
    },
    {
      type: 'expressions', title: 'Proposer un plan avec quedar',
      rule: 'Quedar (con alguien) = se retrouver, se donner rendez-vous. ¿Quedamos? (on se voit ?), ¿Te apetece…? (ça te dit… ?), ¿Qué tal si…? (et si… ?), vale (d’accord, très courant en Espagne), me viene bien / mal (ça m’arrange / ça ne m’arrange pas).',
      examples: [['¿Quedamos el sábado para tomar algo?', 'On se voit samedi pour boire un verre ?'], ['¿Te apetece ir al cine?', 'Ça te dit d’aller au cinéma ?'], ['Vale, a las ocho me viene bien.', 'D’accord, huit heures, ça m’arrange.']],
      mistake: ['¿Nos encontramos el sábado para un café?', '¿Quedamos el sábado para tomar un café?'],
      quiz: [
        { q: '« D’accord » (Espagne, oral) :', o: ['Vale.', 'Bueno nada.', 'Acuerdo.'], a: 0, why: 'Vale = d’accord.' },
        { q: '« Ça te dit de dîner ? » :', o: ['¿Te apetece cenar?', '¿Te dice cenar?', '¿Te gusta de cenar?'], a: 0, why: 'Apetecer = avoir envie, faire envie.' },
        { q: '« On se retrouve à 9 h ? » :', o: ['¿Quedamos a las nueve?', '¿Encontramos a las nueve?', '¿Nos quedamos las nueve?'], a: 0, why: 'Quedar a + heure.' },
      ],
    },
    {
      type: 'expressions', title: 'Réagir dans une conversation',
      rule: 'Pour montrer qu’on écoute : ¡Qué bien! (super !), ¡Qué pena! (dommage !), ¡Vaya! (ça alors / mince), ¿En serio? (sérieusement ?), ¡No me digas! (sans blague !), ¡Qué rollo! (quelle barbe ! — familier).',
      examples: [['—He aprobado el examen. —¡Qué bien!', '— J’ai réussi l’examen. — Super !'], ['—No puedo venir. —¡Qué pena!', '— Je ne peux pas venir. — Dommage !'], ['—Me caso en junio. —¿En serio?', '— Je me marie en juin. — Sérieusement ?']],
      mistake: ['—No puedo venir. —¡Qué dolor!', '—No puedo venir. —¡Qué pena!'],
      quiz: [
        { q: '« Dommage ! » :', o: ['¡Qué pena!', '¡Qué daño!', '¡Qué mal!'], a: 0, why: 'Qué pena = quel dommage.' },
        { q: '« Sans blague ! » :', o: ['¡No me digas!', '¡No me hables!', '¡Sin broma!'], a: 0, why: 'No me digas = sans blague, pas possible.' },
        { q: '« ¡Qué rollo! » exprime :', o: ['l’ennui, l’agacement', 'la joie', 'la peur'], a: 0, why: 'Qué rollo = quelle barbe (familier).' },
      ],
    },
  ],
  B1: [
    {
      type: 'grammaire', title: 'Imperfecto ou indefinido ?',
      rule: 'Imperfecto : décor, description, habitude passée, action en cours (hablaba, comía, vivía ; irréguliers : era, iba, veía). Indefinido : action ponctuelle et terminée qui fait avancer le récit. Souvent ensemble : estaba en casa cuando sonó el teléfono.',
      examples: [['De pequeño, iba al colegio en bici.', 'Petit, j’allais à l’école à vélo.'], ['Hacía sol cuando llegamos.', 'Il faisait beau quand nous sommes arrivés.'], ['Leía cuando se fue la luz.', 'Je lisais quand le courant a été coupé.']],
      mistake: ['Cuando fui pequeño, viví en Lyon.', 'Cuando era pequeño, vivía en Lyon.'],
      quiz: [
        { q: '« Quand j’étais enfant, je jouais au foot » :', o: ['Cuando fui niño, jugué al fútbol.', 'Cuando era niño, jugaba al fútbol.', 'Cuando he sido niño, he jugado al fútbol.'], a: 1, why: 'Habitude et description passées : imperfecto.' },
        { q: '« Je dormais quand tu as appelé » :', o: ['Dormía cuando llamaste.', 'Dormí cuando llamabas.', 'Dormía cuando llamabas.'], a: 0, why: 'Action en cours (imperfecto) interrompue par une action ponctuelle (indefinido).' },
        { q: 'Ser à l’imperfecto, « il était » :', o: ['fue', 'era', 'estaba'], a: 1, why: 'Ser : era, eras, era… (description).' },
      ],
    },
    {
      type: 'grammaire', title: 'Le subjonctif présent : souhaits et conseils',
      rule: 'Formation : radical de la 1re personne du présent + terminaisons « inversées » (-ar → -e ; -er/-ir → -a) : hablar → hable, comer → coma, tener (tengo) → tenga. Après espero que, quiero que, ojalá, te recomiendo que, es importante que, cuando (+ futur) : espero que vengas.',
      examples: [['Espero que tengas un buen día.', 'J’espère que tu passeras une bonne journée.'], ['Ojalá haga buen tiempo.', 'Pourvu qu’il fasse beau.'], ['Cuando llegues, llámame.', 'Quand tu arriveras, appelle-moi.']],
      mistake: ['Cuando llegarás, llámame.', 'Cuando llegues, llámame.'],
      quiz: [
        { q: 'Subjonctif de « tener », « tu » :', o: ['tienes', 'tengas', 'tenes'], a: 1, why: 'Radical de tengo + -as : tengas.' },
        { q: '« Je veux que tu viennes » :', o: ['Quiero que vienes.', 'Quiero que vengas.', 'Quiero que venir.'], a: 1, why: 'Quiero que + subjonctif (sujets différents).' },
        { q: '« Quand tu auras le temps… » :', o: ['Cuando tendrás tiempo…', 'Cuando tengas tiempo…', 'Cuando tienes tiempo…'], a: 1, why: 'Cuando + futur en français → subjonctif en espagnol.' },
      ],
    },
    {
      type: 'grammaire', title: 'Por ou para ?',
      rule: 'Para : but, destination, destinataire, échéance (para aprender, para Madrid, para ti, para el lunes). Por : cause, moyen, lieu traversé, durée approximative, échange (por la lluvia, por teléfono, por el parque, por la mañana, gracias por…).',
      examples: [['Estudio español para trabajar en Madrid.', 'J’étudie l’espagnol pour travailler à Madrid.'], ['Gracias por el regalo.', 'Merci pour le cadeau.'], ['Paseamos por el centro.', 'Nous nous promenons dans le centre.']],
      mistake: ['Gracias para todo.', 'Gracias por todo.'],
      quiz: [
        { q: '« Ce café est pour toi » :', o: ['Este café es por ti.', 'Este café es para ti.', 'Este café es a ti.'], a: 1, why: 'Destinataire : para.' },
        { q: '« Je t’appelle par téléphone » :', o: ['Te llamo para teléfono.', 'Te llamo por teléfono.', 'Te llamo en teléfono.'], a: 1, why: 'Le moyen : por.' },
        { q: '« Le devoir est pour lundi » :', o: ['para el lunes', 'por el lunes', 'en el lunes'], a: 0, why: 'Échéance : para.' },
      ],
    },
    {
      type: 'grammaire', title: 'Les pronoms COD et COI',
      rule: 'COD : lo, la, los, las (la chose ou la personne). COI : le, les (à lui, à elle, à eux). Ils se placent avant le verbe conjugué, ou s’attachent à l’infinitif / au gérondif. Le / les devant lo, la, los, las devient se : se lo doy.',
      examples: [['¿El libro? Lo tengo aquí.', 'Le livre ? Je l’ai ici.'], ['Le escribo a mi madre.', 'J’écris à ma mère.'], ['Se lo explico mañana.', 'Je le lui explique demain.']],
      mistake: ['Le lo doy.', 'Se lo doy.'],
      quiz: [
        { q: '« La maison ? Je la vends » :', o: ['¿La casa? La vendo.', '¿La casa? Le vendo.', '¿La casa? Lo vendo.'], a: 0, why: 'COD féminin : la.' },
        { q: '« Je le lui donne » :', o: ['Le lo doy.', 'Se lo doy.', 'Lo le doy.'], a: 1, why: 'Le devient se devant lo.' },
        { q: '« Je vais l’acheter » (le pain) :', o: ['Voy a comprarlo.', 'Voy a comprarle.', 'Lo voy comprar.'], a: 0, why: 'Le pronom s’attache à l’infinitif (ou : lo voy a comprar).' },
      ],
    },
    {
      type: 'vocabulaire', title: 'Le monde du travail',
      rule: 'El puesto (le poste), la entrevista (l’entretien), el currículum (le CV), el sueldo (le salaire), el jefe / la jefa (le chef), el compañero (le collègue), la reunión (la réunion), estar en paro (être au chômage), pedir un aumento (demander une augmentation).',
      examples: [['Mañana tengo una entrevista de trabajo.', 'Demain, j’ai un entretien d’embauche.'], ['Mi jefa está en una reunión.', 'Ma cheffe est en réunion.'], ['Está en paro desde marzo.', 'Il est au chômage depuis mars.']],
      mistake: ['Mañana tengo un entretenimiento.', 'Mañana tengo una entrevista. (entretenimiento = divertissement)'],
      quiz: [
        { q: '« Le salaire » :', o: ['el salario o el sueldo', 'la paga mensual del jefe', 'el dinero'], a: 0, why: 'El sueldo / el salario.' },
        { q: '« Être au chômage » (Espagne) :', o: ['estar en paro', 'estar en chómage', 'estar parado de trabajo'], a: 0, why: 'Estar en paro (on dit aussi estar parado).' },
        { q: '« Un entretien d’embauche » :', o: ['una entrevista de trabajo', 'un entretenimiento', 'una cita de empleo'], a: 0, why: 'Entretenimiento = divertissement (faux ami).' },
      ],
    },
    {
      type: 'vocabulaire', title: 'Exprimer ses émotions',
      rule: 'Estar contento / enfadado / preocupado / nervioso (états). Ponerse + adjectif = devenir (me pongo nervioso). Dar + émotion : me da miedo (ça me fait peur), me da vergüenza (j’ai honte), me da pena (ça me fait de la peine). Echar de menos : (quelqu’un) manquer.',
      examples: [['Me pongo nervioso antes de los exámenes.', 'Je deviens nerveux avant les examens.'], ['Me dan miedo las arañas.', 'J’ai peur des araignées.'], ['Echo de menos a mis amigos.', 'Mes amis me manquent.']],
      mistake: ['Estoy embarazada de hablar en público.', 'Me da vergüenza hablar en público. (embarazada = enceinte !)'],
      quiz: [
        { q: '« J’ai honte » :', o: ['Estoy embarazada.', 'Me da vergüenza.', 'Tengo vergüenzo.'], a: 1, why: 'Embarazada = enceinte : faux ami célèbre.' },
        { q: '« Tu me manques » :', o: ['Te echo de menos.', 'Me faltas de menos.', 'Te echo menos.'], a: 0, why: 'Echar de menos a alguien.' },
        { q: '« Il s’est mis en colère » :', o: ['Se enfadó.', 'Se colerizó.', 'Hizo cólera.'], a: 0, why: 'Enfadarse = se mettre en colère (on dit aussi se puso furioso).' },
      ],
    },
    {
      type: 'expressions', title: 'Donner son avis',
      rule: 'Creo que / pienso que + indicatif (je crois que). No creo que + subjonctif (je ne crois pas que). En mi opinión, para mí, desde mi punto de vista. Estoy de acuerdo (je suis d’accord), no estoy de acuerdo, tienes razón (tu as raison).',
      examples: [['Creo que es una buena idea.', 'Je crois que c’est une bonne idée.'], ['No creo que sea tan fácil.', 'Je ne crois pas que ce soit si facile.'], ['Tienes razón, pero…', 'Tu as raison, mais…']],
      mistake: ['No creo que es verdad.', 'No creo que sea verdad.'],
      quiz: [
        { q: '« Je ne pense pas qu’il vienne » :', o: ['No pienso que viene.', 'No pienso que venga.', 'No pienso que vendrá.'], a: 1, why: 'Opinion négative + subjonctif.' },
        { q: '« Tu as raison » :', o: ['Tienes razón.', 'Tienes la razón.', 'Eres razón.'], a: 0, why: 'Tener razón, sans article.' },
        { q: '« Je suis d’accord » :', o: ['Soy de acuerdo.', 'Estoy de acuerdo.', 'Tengo acuerdo.'], a: 1, why: 'Estar de acuerdo.' },
      ],
    },
    {
      type: 'expressions', title: 'Expressions idiomatiques',
      rule: 'Estar en las nubes (être dans la lune), tomar el pelo (faire marcher, taquiner), ser pan comido (être du gâteau), costar un ojo de la cara (coûter les yeux de la tête), no tener pelos en la lengua (ne pas mâcher ses mots), meter la pata (faire une gaffe).',
      examples: [['Este examen es pan comido.', 'Cet examen, c’est du gâteau.'], ['¡Me estás tomando el pelo!', 'Tu me fais marcher !'], ['Ese coche cuesta un ojo de la cara.', 'Cette voiture coûte les yeux de la tête.']],
      mistake: ['Ese piso cuesta los ojos de la cabeza.', 'Ese piso cuesta un ojo de la cara.'],
      quiz: [
        { q: '« Faire une gaffe » :', o: ['meter la pata', 'meter la mano', 'tomar el pelo'], a: 0, why: 'Meter la pata = faire une gaffe.' },
        { q: '« Être dans la lune » :', o: ['estar en la luna', 'estar en las nubes', 'estar en el cielo'], a: 1, why: 'En espagnol, on est « dans les nuages ».' },
        { q: '« Ser pan comido » veut dire :', o: ['avoir faim', 'être très facile', 'être fauché'], a: 1, why: 'Pan comido = du gâteau, très facile.' },
      ],
    },
  ],
}

// Faux amis entre le français et l'espagnol.
export const FALSE_FRIENDS_ES = [
  { en: 'embarazada', means: 'enceinte', not: 'embarrassée', say: 'avergonzada', ex: 'Mi hermana está embarazada de tres meses.' },
  { en: 'constipado', means: 'enrhumé', not: 'constipé', say: 'estreñido', ex: 'Estoy constipado y me duele la garganta.' },
  { en: 'la salida', means: 'la sortie', not: 'la salade', say: 'la ensalada', ex: 'La salida está al fondo a la derecha.' },
  { en: 'el éxito', means: 'le succès', not: 'la sortie', say: 'la salida', ex: 'La película fue un éxito.' },
  { en: 'largo', means: 'long', not: 'large', say: 'ancho', ex: 'El viaje fue muy largo.' },
  { en: 'la carta', means: 'la lettre ; le menu', not: 'la carte (géographique)', say: 'el mapa', ex: '¿Nos trae la carta, por favor?' },
  { en: 'la ropa', means: 'les vêtements', not: 'la robe', say: 'el vestido', ex: 'Tengo que lavar la ropa.' },
  { en: 'la oficina', means: 'le bureau (lieu de travail)', not: 'l’officine (pharmacie)', say: 'la farmacia', ex: 'Trabajo en una oficina en el centro.' },
  { en: 'el bufete', means: 'le cabinet d’avocat', not: 'le buffet', say: 'el bufé', ex: 'Trabaja en un bufete de abogados.' },
  { en: 'el vaso', means: 'le verre (à boire)', not: 'le vase', say: 'el jarrón', ex: '¿Me das un vaso de agua?' },
  { en: 'la firma', means: 'la signature', not: 'la firme', say: 'la empresa', ex: 'Falta tu firma en el contrato.' },
  { en: 'el cuadro', means: 'le tableau (peinture)', not: 'le cadre (de travail)', say: 'el ejecutivo', ex: 'Este cuadro es de Goya.' },
  { en: 'molestar', means: 'déranger', not: 'molester', say: 'maltratar', ex: 'Perdona que te moleste.' },
  { en: 'contestar', means: 'répondre', not: 'contester', say: 'protestar, discutir', ex: 'No contesta al teléfono.' },
  { en: 'subir', means: 'monter', not: 'subir', say: 'sufrir', ex: 'Subimos al quinto piso en ascensor.' },
  { en: 'quitar', means: 'enlever, ôter', not: 'quitter', say: 'dejar, salir de', ex: 'Quítate los zapatos, por favor.' },
  { en: 'el compromiso', means: 'l’engagement', not: 'le compromis', say: 'el acuerdo', ex: 'Es un compromiso importante para mí.' },
  { en: 'el suceso', means: 'l’événement, le fait divers', not: 'le succès', say: 'el éxito', ex: 'Leí el suceso en el periódico.' },
  { en: 'la tienda', means: 'le magasin ; la tente', not: 'la tienne', say: 'la tuya', ex: 'La tienda abre a las diez.' },
  { en: 'el rato', means: 'le moment (un petit moment)', not: 'le rat', say: 'la rata', ex: 'Espera un rato, por favor.' },
]
