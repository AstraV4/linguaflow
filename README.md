# LinguaFlow

Plateforme d'apprentissage de l'anglais pour francophones, du niveau A1 au C2 (CECR).

## Fonctionnalités

- **Test de placement adaptatif** : 5 questions tirées d'une banque de 30 (5 par niveau). Le test démarre à B1, monte d'un niveau après une bonne réponse et descend après une erreur.
- **Parcours A1 → C2** : objectifs, temps estimé, phrase clé, compétences et grammaire par niveau.
- **Labo interactif**
  - Flashcards 3D : 12 mots par niveau (72 au total), avec phonétique, exemple, traduction et astuce (faux amis).
  - Quiz : 10 à 11 questions par niveau (63 au total). Chaque série en tire 8 au hasard, avec une explication de la règle.
  - Prononciation : 12 phrases ciblant les difficultés des francophones, en audio US ou UK (Web Speech API).
  - Coach IA : conversation avec Claude, uniquement dans la version artefact Claude (voir plus bas).
- **Tableau de bord** : XP, série et badges, enregistrés dans le navigateur (localStorage).
- Mode clair / sombre, responsive, respect de `prefers-reduced-motion`.

## Stack

React 18, Vite 5, Tailwind CSS 3, Framer Motion 11, Lucide, canvas-confetti.

## Développement

```bash
npm install
npm run dev
```

## Déploiement

Chaque push sur `main` construit le site et le publie sur GitHub Pages (`.github/workflows/deploy.yml`).
Il faut une seule fois choisir **Settings → Pages → Source : GitHub Actions**.

## Déploiement sur Railway

Railway construit le site depuis GitHub avec `npm run build`, puis le sert avec `npm start` (`server/index.js` écoute sur le port `PORT` fourni par Railway).

1. Sur railway.com : **New Project → Deploy from GitHub repo → AstraV4/linguaflow**.
2. Dans le service, ouvrez **Settings → Networking → Generate Domain**.
3. Pour un domaine personnalisé (ici lvtm.lol) : **Settings → Networking → Custom Domain**, puis créez chez Cloudflare l’enregistrement DNS indiqué par Railway.
4. Ajoutez ce domaine à `ALLOWED_ORIGINS` dans `worker/wrangler.toml` pour que le coach IA accepte les requêtes du site.

L'adresse du coach est lue dans `.env.production`.

## Comptes et synchronisation

Sur Railway, `server/index.js` sert le site et une petite API de comptes (`/api/*`), avec PostgreSQL pour stocker les données.

- **Inscription et connexion** : e-mail et mot de passe. Le mot de passe est haché avec scrypt (sel aléatoire, comparaison en temps constant).
- **Sessions** : cookie `HttpOnly`, `SameSite=Lax` et `Secure` en HTTPS, valable 30 jours. Seule une empreinte SHA-256 du jeton est stockée en base.
- **Synchronisation** : niveau, niveau détecté, XP, mots appris et meilleure série. Les compteurs ne reculent jamais quand un appareil en retard se synchronise.
- **Protections** :
  - les requêtes qui modifient des données doivent venir du même site ;
  - les tentatives de connexion sont limitées par adresse IP et par e-mail ;
  - le corps des requêtes est limité à 16 Ko ;
  - toutes les valeurs reçues sont validées.
- **RGPD** : l'utilisateur peut supprimer lui-même son compte et toutes ses données (fenêtre « Mon compte »).
- **Déconnexion** : la progression de l'appareil est remise à zéro, car l'appareil peut être partagé. Elle reste enregistrée sur le compte.
- **Sans base de données** (ou sur GitHub Pages) : le site fonctionne normalement, les comptes sont simplement masqués.

### Activer les comptes sur Railway

1. Dans le projet Railway : **+ Create → Database → PostgreSQL**.
2. Dans le service du site : **Variables → New Variable**, nom `DATABASE_URL`, valeur `${{Postgres.DATABASE_URL}}`. Si le service base de données porte un autre nom, remplacez `Postgres` par ce nom.
3. Railway redéploie le site. Les tables sont créées automatiquement au démarrage.

## Coach IA

Le coach converse avec Claude, s'adapte au niveau choisi et corrige chaque phrase en français. Il a deux modes de fonctionnement :

- **Artefact Claude** : il utilise les capacités `sample` (Claude) et `dictation` de la page. Aucune configuration n'est nécessaire.
- **Site public (GitHub Pages)** : il passe par un Cloudflare Worker (`worker/`) qui garde la clé API Claude côté serveur. La dictée utilise alors la reconnaissance vocale du navigateur (Chrome, Edge, Safari).

Les consignes envoyées à Claude sont dans `src/lib/prompt.js`, un fichier partagé par le site et le Worker.

### Protections du Worker

- La clé API reste un secret Cloudflare : elle n'apparaît jamais dans le code ni dans le site.
- Seules les origines listées dans `ALLOWED_ORIGINS` sont acceptées (`worker/wrangler.toml`).
- Une limite de 8 messages par minute s'applique à chaque adresse IP.
- Les requêtes sont validées : niveau, scénario, 24 messages au plus, 600 caractères par message.
- La réponse est demandée au format JSON imposé (sorties structurées), avec l'effort `low` et un repli automatique en cas de refus.
- Le Worker ne conserve aucun message.

### Mise en service

1. Créez une clé API sur https://platform.claude.com. Pensez à fixer une limite de dépenses mensuelle dans la console.
2. Créez un jeton API Cloudflare à partir du modèle « Edit Cloudflare Workers », et notez votre Account ID.
3. Dans GitHub, ouvrez **Settings → Secrets and variables → Actions → Secrets** et ajoutez `ANTHROPIC_API_KEY`, `CLOUDFLARE_API_TOKEN` et `CLOUDFLARE_ACCOUNT_ID`.
4. Lancez le workflow « Déploiement du coach IA ». L'adresse du Worker apparaît dans son journal (`https://linguaflow-coach.<sous-domaine>.workers.dev`).
5. Le site utilise par défaut https://linguaflow-coach.paulwacheux.workers.dev. Pour un autre Worker, ajoutez la variable `COACH_URL` (Settings → Secrets and variables → Actions → Variables), puis relancez « Déploiement GitHub Pages ».

Le modèle se règle dans `worker/wrangler.toml` (`MODEL`, par défaut `claude-opus-5-5`).

### Test en local

```bash
cd worker && npm install
printf 'ANTHROPIC_API_KEY=votre-cle\n' > .dev.vars   # fichier ignoré par git
npx wrangler dev
```

Dans un autre terminal, à la racine du projet :

```bash
VITE_COACH_URL=http://127.0.0.1:8787 npm run dev
```

## Sources pédagogiques

- Niveaux : CECR, Volume complémentaire (Conseil de l'Europe, 2020).
- Heures d'apprentissage guidé : repères Cambridge English.
- Phonétique : prononciation britannique standard (Cambridge et Oxford Learner's Dictionaries).

## Modifier le contenu

- `src/data/content.js` : niveaux, contenu de base et fusion.
- `src/data/content-plus.js` : contenu supplémentaire par niveau.

## Voix de Flo (ElevenLabs)

Le coach IA et Flo parlent avec une voix créée pour la mascotte sur [ElevenLabs](https://elevenlabs.io). Sans configuration, le site utilise la voix du navigateur (réglée plus aiguë et enjouée).

1. Créer un compte ElevenLabs, puis **Voices › Voice Design** avec cette description :
   > A young, bright and bubbly cartoon fox character with a light British accent. High-pitched but clear and natural, playful and warm, speaking at a friendly, moderate pace with crisp articulation, like a cheerful animated sidekick helping people learn English. Studio quality, no background noise.

   Texte d'essai : *Hi, I'm Flo! Let's learn English together. Five minutes a day is all it takes!*
2. Écouter les propositions, enregistrer la préférée (nom : « Flo »), puis copier son **Voice ID**.
3. Créer une **clé API** ElevenLabs (droit « Text to Speech » suffisant).
4. Dans GitHub › Settings › Secrets and variables › Actions, ajouter `ELEVENLABS_API_KEY` (et `FLO_VOICE_ID` seulement pour imposer une voix précise : sinon la voix de Flo est créée automatiquement par `scripts/create-flo-voice.mjs`).
5. Relancer le workflow **Déploiement du coach IA** (Actions › Run workflow).

Le Worker (`/tts`) garde la clé côté serveur, met chaque phrase en cache 30 jours (une phrase déjà dite n'est pas refacturée) et limite à 30 phrases nouvelles par minute et par adresse IP. Modèle utilisé : `eleven_flash_v2_5` (variable `TTS_MODEL` dans `worker/wrangler.toml`).

## Voix enregistrées (Kokoro)

Tout l'audio des leçons, de la prononciation, des dialogues, des faux amis et du labo utilise des voix naturelles
pré-enregistrées avec [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (modèle open source, licence Apache 2.0),
via [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) (licence MIT). Aucun service payant ni clé.

- Voix : UK `bf_emma` (principale), `bf_isabella`, `bm_george`, `bm_lewis` ; US `af_heart` (principale), `af_bella`, `am_michael`, `am_fenrir`.
  Les personnages des dialogues ont chacun une voix d'homme ou de femme (`voices` dans `src/data/dialogues.js`).
- Fichiers : `public/audio/<clé>.mp3` (une clé par voix et par texte, `src/lib/audioKey.js`) et `public/audio/manifest.json`.
- Un texte sans enregistrement est lu par la voix du navigateur (repli) ; `npm run test:audio` vérifie que cela n'arrive jamais.
- Après un changement de texte, le workflow **Voix enregistrées (Kokoro)** produit les fichiers manquants et les ajoute au dépôt.
  En local : `node scripts/audio/texts.mjs` puis `python scripts/audio/generate.py kokoro-v1.0.onnx voices-v1.0.bin`.
