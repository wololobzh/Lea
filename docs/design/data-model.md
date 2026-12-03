---
title: Données et conservation
last_updated: 2026-12-03
---

# Données et conservation

| Agrégat | Contenu et invariant | Accès et cycle de vie |
| --- | --- | --- |
| Page | Slug stable, deux instantanés JSON (brouillon, publication), compteur de version. Les sections et références sont ordonnées. | Seule la publication est publique. Le serveur compare les versions lors de chaque écriture. |
| Cabinet | Nom, activité, téléphone, e-mail, adresse, ville, code postal et qualifications confirmées. Brouillon et publication suivent le même cycle que les pages. | L'admin gère ces champs une seule fois pour les six pages. |
| Session | Identifiant opaque lié à l'administration et échéance. | Cookie privé, invalidation après déconnexion ou expiration à huit heures. |
| Demande de rappel | Identifiant, prénom, téléphone et date. | Visible seulement après connexion. Retrait manuel dès traitement, purge automatique à trente jours. |
| Média importé | Identifiant et image réencodée, sans métadonnées EXIF. | L'import est privé. L'image de cabinet enregistrée est accessible via son URL publique. Stockage MySQL inclus dans les sauvegardes. |

```mermaid
erDiagram
    CABINET ||--|{ PAGE : presente
    PAGE ||--o{ SECTION : contient
    PAGE ||--o{ REFERENCE : cite
    CABINET ||--o{ RAPPEL : recoit
```

Le schéma représente les relations logiques. Sections et références sont imbriquées dans le document JSON de page. La publication rend visible un seul instantané complet par transaction. L'amorçage ne réécrit jamais une publication existante au redémarrage. Les demandes de rappel sont supprimées dès leur traitement et purgées au bout de 30 jours. Les métadonnées des médias uploadés sont réduites à l'identifiant et au type d'image.

## Tables physiques attendues

- `pages`: `slug VARCHAR(80) PRIMARY KEY`, `published JSON NULL`, `draft JSON NOT NULL`, `published_version INT`, `draft_version INT`, `updated_at TIMESTAMP`.
- `settings`: singleton `id TINYINT PRIMARY KEY`, instantanés publiés et brouillons JSON, versions et horodatages.
- `admin_credentials`: singleton, hachage du mot de passe, date de mise à jour et état d'activation.
- `admin_sessions`: hachage du jeton, date d'expiration. Suppression à la révocation ou à l'expiration.
- `callbacks`: UUID, prénom, téléphone, date de création. Index sur `created_at` pour la purge.
- `media`: UUID, type MIME contrôlé, WebP réencodé, date. Aucun nom de fichier ou métadonnée EXIF reçue.

La rétention de sauvegardes qui contiennent les numéros doit être définie par l'exploitante avant de mettre le site en ligne. L'installation locale ne promet pas une sauvegarde automatique.
