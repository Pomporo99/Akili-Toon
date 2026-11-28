# Déploiement Cloudflare Pages

Akili Toon peut être déployé sur Cloudflare Pages. Les fichiers statiques sont déjà dans `public/` et les routes API sont implémentées avec Pages Functions dans `functions/`.

## Configuration du build

`wrangler.jsonc` configure le dossier de sortie `./public` et la date de compatibilité Workers. Il n’y a pas d’étape de compilation frontend : dans les paramètres Cloudflare Pages, laisse la commande de build vide et définis **Build output directory** sur `public`.

Connecte le dépôt GitHub à Cloudflare Pages. Pour un déploiement manuel, installe Node.js 20 ou plus récent puis exécute :

```bash
npx wrangler pages project create akili-toon
npx wrangler pages deploy ./public --project-name=akili-toon
```

Pour lancer les Pages Functions en local :

```bash
npx wrangler pages dev ./public
```

## Variables d’environnement

Dans les paramètres du projet Pages, ajoute `ANTHROPIC_API_KEY` comme secret. Tu peux définir `ANTHROPIC_MODEL` comme variable d’environnement (par défaut : `claude-sonnet-4-5`). Configure les valeurs pour les environnements **Production** et **Preview** selon tes besoins, puis redéploie.

Pour les tests locaux, crée un fichier `.dev.vars` à la racine (il ne doit pas être ajouté au dépôt) :

```env
ANTHROPIC_API_KEY=ta-cle-api
ANTHROPIC_MODEL=claude-sonnet-4-5
```

Les routes `/api/health` et `/api/generate` sont servies par Pages Functions. La clé Anthropic reste côté serveur et ne doit jamais être ajoutée aux fichiers de `public/`.
