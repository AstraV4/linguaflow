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

## Coach IA

Le coach s'appuie sur les capacités `sample` (Claude) et `dictation` des artefacts Claude.
Sur GitHub Pages, elles n'existent pas : l'onglet affiche un message et le reste du site fonctionne normalement.
Pour un coach IA sur Pages, il faudrait un petit serveur qui appelle l'API Claude en gardant la clé côté serveur.

## Sources pédagogiques

- Niveaux : CECR, Volume complémentaire (Conseil de l'Europe, 2020).
- Heures d'apprentissage guidé : repères Cambridge English.
- Phonétique : prononciation britannique standard (Cambridge et Oxford Learner's Dictionaries).

## Modifier le contenu

- `src/data/content.js` : niveaux, contenu de base et fusion.
- `src/data/content-plus.js` : contenu supplémentaire par niveau.
