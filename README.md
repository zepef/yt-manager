# YouTube Manager

Application web pour gérer vos chaînes YouTube et effectuer des recherches avancées sur vos vidéos. Idéale pour les utilisateurs ayant de nombreux abonnements et souhaitant rechercher efficacement dans leur contenu.

## Fonctionnalités

- **Gestion de chaînes** : Ajoutez vos chaînes YouTube favorites par ID, URL ou nom d'utilisateur
- **Synchronisation** : Récupérez automatiquement les vidéos de vos chaînes
- **Recherche avancée** : Filtrez vos vidéos par :
  - Chaîne(s) spécifique(s)
  - Mots-clés dans le titre ou la description
  - Durée (min/max en secondes)
  - Nombre de vues (min/max)
  - Date de publication
  - Tri personnalisé (date, vues, titre, durée)
- **Favoris et historique** : Marquez vos vidéos favorites et suivez celles que vous avez déjà vues
- **Interface moderne** : Design responsive avec support du mode sombre

## Prérequis

- Node.js 18+ et npm
- Une clé API YouTube Data v3

## Installation

1. **Clonez le dépôt** :
```bash
git clone <votre-repo>
cd yt-manager
```

2. **Installez les dépendances** :
```bash
npm install
```

3. **Configurez votre clé API YouTube** :

   a. Créez un projet sur [Google Cloud Console](https://console.cloud.google.com/)

   b. Activez l'API "YouTube Data API v3"

   c. Créez des identifiants (Clé API)

   d. Copiez le fichier `.env.example` vers `.env` :
   ```bash
   cp .env.example .env
   ```

   e. Ajoutez votre clé API dans `.env` :
   ```
   YOUTUBE_API_KEY=votre_clé_api_ici
   DATABASE_URL="file:./prisma/dev.db"
   ```

4. **Initialisez la base de données** :
```bash
npx prisma generate
npx prisma db push
```

## Utilisation

### Développement local

Lancez le serveur de développement :

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur.

### Utilisation de l'application

1. **Ajoutez vos chaînes** :
   - Cliquez sur "+ Ajouter une chaîne"
   - Entrez l'ID de chaîne, l'URL (ex: `https://www.youtube.com/@username`) ou le nom d'utilisateur (ex: `@username`)
   - Cliquez sur "Ajouter"

2. **Synchronisez les vidéos** :
   - Cliquez sur "Synchroniser" pour chaque chaîne
   - Les 50 dernières vidéos seront récupérées et mises en cache localement

3. **Recherchez dans vos vidéos** :
   - Allez dans "Recherche avancée"
   - Sélectionnez les chaînes à filtrer
   - Entrez des mots-clés (optionnel)
   - Utilisez les filtres avancés pour affiner (durée, vues, tri)
   - Cliquez sur "Rechercher"

4. **Gérez vos vidéos** :
   - Marquez des vidéos comme favorites (★)
   - Marquez des vidéos comme vues (✓)
   - Cliquez sur une vidéo pour l'ouvrir sur YouTube

## Déploiement sur Vercel

1. **Créez un compte** sur [Vercel](https://vercel.com)

2. **Importez votre projet** :
   - Connectez votre dépôt GitHub/GitLab/Bitbucket
   - Sélectionnez le projet `yt-manager`

3. **Configurez les variables d'environnement** :
   - Ajoutez `YOUTUBE_API_KEY` avec votre clé API
   - Ajoutez `DATABASE_URL` (optionnel : utilisez PostgreSQL pour la production)

4. **Déployez** :
   - Vercel détectera automatiquement Next.js
   - Le déploiement se fera automatiquement

### Base de données en production

Par défaut, l'application utilise SQLite (fichier local). Pour la production sur Vercel, vous pouvez :

- Utiliser **Vercel Postgres** (recommandé)
- Utiliser **Supabase** (gratuit)
- Utiliser **PlanetScale** (MySQL)

Modifiez `prisma/schema.prisma` pour changer le provider si nécessaire.

## Structure du projet

```
yt-manager/
├── app/
│   ├── api/              # API Routes
│   │   ├── channels/     # Gestion des chaînes
│   │   └── videos/       # Recherche et gestion des vidéos
│   ├── search/           # Page de recherche avancée
│   ├── page.tsx          # Page d'accueil
│   └── layout.tsx        # Layout principal
├── components/           # Composants React réutilisables
│   ├── ChannelCard.tsx   # Carte d'affichage de chaîne
│   └── VideoCard.tsx     # Carte d'affichage de vidéo
├── lib/
│   ├── db.ts            # Client Prisma
│   ├── utils.ts         # Fonctions utilitaires
│   └── youtube/
│       └── client.ts    # Client YouTube API
├── prisma/
│   └── schema.prisma    # Schéma de base de données
└── types/
    └── index.ts         # Types TypeScript
```

## Technologies utilisées

- **Next.js 16** - Framework React avec App Router
- **React 19** - Bibliothèque UI
- **TypeScript** - Typage statique
- **Prisma** - ORM pour la base de données
- **SQLite** - Base de données locale (développement)
- **YouTube Data API v3** - API YouTube officielle
- **Tailwind CSS** - Framework CSS utility-first

## Limites de l'API YouTube

L'API YouTube Data v3 a un quota quotidien gratuit de 10,000 unités. Voici les coûts en unités :

- Recherche de vidéos : 100 unités
- Récupération de détails de chaîne : 1 unité
- Récupération de détails de vidéo : 1 unité

Avec le quota gratuit, vous pouvez synchroniser environ 10-15 chaînes par jour (50 vidéos chacune).

## Contribuer

Les contributions sont les bienvenues ! N'hésitez pas à ouvrir une issue ou une pull request.

## Licence

Ce projet est open source et disponible dans le domaine public.

## Support

Pour toute question ou problème, ouvrez une issue sur le dépôt GitHub.
