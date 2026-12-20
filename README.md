# Cabinet de psychologie à Rennes

Site éditorial administrable pour le cabinet de Léa Caron de Fromentel. Le site public sert les six rubriques en HTML dès la première réponse, avec métadonnées, données structurées et liens locaux. L'administration permet de modifier les pages et les coordonnées, gérer des médias, prévisualiser et publier, consulter les demandes de rappel et lancer un audit GEO.

## Mode construction

Le site public est accessible par défaut. Pour activer temporairement une page de construction, définir `MAINTENANCE_MODE=true` dans l'environnement du conteneur puis redéployer. Les visiteurs reçoivent alors une page dédiée, sans accès aux contenus, aux médias, aux formulaires ni au sitemap publics. L'administration (`/admin/`), ses API et les aperçus authentifiés restent disponibles ; la sonde `/healthz` reste aussi accessible pour Docker.

Pour remettre le site public en ligne, retirer `MAINTENANCE_MODE` ou le définir à `false`, puis redéployer.

## Démarrer

Prérequis : Docker Desktop (ou Docker Engine) et le plugin Docker Compose v2.

```sh
docker compose up --build -d
```

Au premier démarrage, Docker crée des secrets aléatoires dans des volumes locaux. Ils ne sont pas inclus dans le dépôt. Initialiser le mot de passe administrateur avec une saisie masquée dans le terminal :

```sh
docker compose exec app node server/admin-password.js
```

Utiliser un mot de passe d'au moins 12 caractères. Ouvrir ensuite [http://localhost:8080/admin/](http://localhost:8080/admin/) et se connecter avec ce mot de passe. Le site public est disponible sur [http://localhost:8080/](http://localhost:8080/). Le port est publié sur toutes les interfaces réseau de la machine Docker, afin de permettre l'accès à `http://IP_DU_VPS:8080/`. Pour changer le port, définir `PORT` avant `docker compose up`.

Sur Hostinger Docker Manager, redéployer le projet après cette modification puis ouvrir `http://IP_DU_VPS:8080/`. Le port 80 de `http://IP_DU_VPS/` est géré séparément par le proxy Hostinger et demande un routage de domaine explicite. Pour un site public, configurer `PUBLIC_ORIGIN` avec l'origine HTTPS exacte utilisée pour se connecter à l'administration, protocole, domaine et port inclus (par exemple `https://exemple.fr`), puis mettre en place HTTPS et un pare-feu adapté. Cela maintient le contrôle d'origine et le cookie de session sécurisé cohérents. Ne pas laisser l'administration accessible en HTTP sur un réseau public. Si l'administration affiche encore une ancienne version après une mise à jour, reconstruire puis redéployer le service `app`.

Les contenus et les secrets sont conservés dans les volumes Docker. Pour arrêter le site sans perdre les données :

```sh
docker compose down
```

Ne pas utiliser `docker compose down -v` pour un arrêt ordinaire : cette commande supprime aussi les données persistantes. Prévoir des sauvegardes chiffrées et tester leur restauration avant tout hébergement ou mise à jour risquée.

## Modifier le site

L’identité visuelle du site public reprend des guillemets français stylisés dans l’en-tête, le pied de page, la rubrique Psychanalyse sur l’accueil, les encarts du cabinet et l’icône d’onglet.

Dans `/admin/`, l'éditeur permet de sauvegarder un brouillon, de l'ouvrir en aperçu privé puis de le publier. L'audit GEO explique les constats observables et conduit au champ éditorial associé. Après publication, relancer l'audit pour constater la résolution. Les demandes de rappel contiennent le prénom et le numéro saisis, et peuvent être supprimées après traitement.

Le contenu professionnel et les qualifications sont à vérifier par la psychologue avant publication. Ne pas ajouter de données cliniques dans les demandes de rappel. L'audit évalue des éléments présents sur le site ; il ne garantit ni classement dans un moteur de recherche, ni citation par un assistant d'IA.

## Développement et contrôles

Node.js 22 est nécessaire pour les commandes locales. Dépendances verrouillées par `package-lock.json`.

```sh
npm ci
npm test
```

Une recette intégrée avec base MySQL dédiée peut se faire sans toucher aux données de travail : démarrer un projet Compose distinct sur un autre port, puis lancer `SMOKE_PROJECT=cabinet-backend-test PORT=18081 node tests/service-smoke.mjs`.

```sh
PORT=18081 docker compose -p cabinet-backend-test up --build -d
SMOKE_PROJECT=cabinet-backend-test PORT=18081 node tests/service-smoke.mjs
docker compose -p cabinet-backend-test down -v
```

Le script refuse tout nom de projet autre que le préfixe de recette autorisé. La dernière commande supprime exclusivement la base de test et ses volumes temporaires.

Le service serveur et MySQL sont normalement lancés par Compose. Voir [docs/README.md](docs/README.md) pour le dossier de conception et [admin/README.md](admin/README.md) pour le guide de l'administration.

## Limites de cette livraison

La configuration publie le port du site sur toutes les interfaces de l'hôte Docker. L'accès depuis Internet dépend aussi du pare-feu du VPS et de son fournisseur. Une mise en ligne publique demande un nom de domaine, HTTPS, sauvegardes restaurables, une revue des mentions de confidentialité et la validation par la praticienne de ses informations professionnelles et des contenus. Aucun accès, frais ou changement DNS n'est inclus.
