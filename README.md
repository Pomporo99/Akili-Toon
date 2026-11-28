# Akili Toon

**Akili Toon** est une petite application web progressive (PWA) en français pour transformer une idée en scénario de dessin animé. Le frontend est en HTML, CSS et JavaScript natifs ; le serveur Node.js appelle l’API Anthropic sans exposer la clé dans le navigateur.

## Prérequis

- Node.js 20 ou plus récent
- Une clé API Anthropic pour générer des scénarios

## Lancer en local

```bash
npm install
cp .env.example .env
```

Ajoute ta clé dans `.env` :

```env
ANTHROPIC_API_KEY=ta-cle-api
ANTHROPIC_MODEL=claude-sonnet-4-5
PORT=3000
```

Le serveur Node ne charge pas automatiquement les fichiers `.env`. Charge les variables avant de démarrer, ou configure-les dans ton terminal :

```bash
export ANTHROPIC_API_KEY="ta-cle-api"
npm run dev
```

Puis ouvre [http://localhost:3000](http://localhost:3000). Sur Windows PowerShell, utilise `$env:ANTHROPIC_API_KEY="ta-cle-api"` avant `npm run dev`.

## Déploiement sur Render

1. Crée un nouveau **Web Service** à partir de ce dépôt.
2. Render détecte `render.yaml` ; la commande de démarrage est `npm start`.
3. Dans **Environment**, ajoute `ANTHROPIC_API_KEY` comme secret. `ANTHROPIC_MODEL` peut rester à sa valeur par défaut ou être remplacé.
4. Déploie. Le contrôle de santé est disponible sur `/api/health`.

## Fonctionnalités

- Génération d’un scénario jeunesse en français, avec pitch, personnages et scènes.
- Choix d’ambiance et de durée ; idées de départ pour se lancer.
- Copie et téléchargement du scénario en texte brut.
- Interface responsive et installable comme PWA. La coque de l’application est mise en cache ; la génération nécessite une connexion.
- La clé Anthropic reste côté serveur. Les idées ne sont pas enregistrées par l’application.

## API

`POST /api/generate` reçoit `{ "idea": "...", "style": "Aventure", "duration": 1 }` et renvoie `{ "script": "..." }`. `/api/health` renvoie `{ "ok": true }`.
