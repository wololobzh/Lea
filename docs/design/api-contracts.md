---
title: Contrats partagés
last_updated: 2026-12-03
---

# Contrats partagés

## Rendu public

`renderPublic({page,pages,settings,preview})` rend un document HTML complet. La page d'accueil a pour slug interne `accueil` et URL `/`. Les cinq autres slugs correspondent aux segments historiques `choisir-un-psy`, `motifs-de-consultation`, `psychanalyse`, `se-documenter`, `rendez-vous-et-acces` avec barre oblique finale.

Une page a les champs `slug, title, navTitle, description, intro, author, reviewedAt, imageUrl, imageAlt, sections, references, version`. Une section contient `heading,body` et une référence `label,url`. Le cabinet fournit `name,profession,phone,email,address,postalCode,city,qualification`. Les valeurs inconnues sont facultatives et omises à l'affichage. Une date de relecture exige une réelle relecture éditoriale.

## HTTP

| Opération | Entrée et résultat |
| --- | --- |
| GET, POST, DELETE /api/admin/session | GET et POST retournent `{authenticated}`. POST reçoit `{password}`. DELETE invalide la session. |
| GET /api/admin/pages | Collection `{pages}`. |
| GET /api/admin/pages/:slug | Deux instantanés `{published,draft}`. |
| PUT /api/admin/pages/:slug/draft | Document `{page,version}`, validation et contrôle de concurrence. |
| POST /api/admin/pages/:slug/publish | `{version}`, copie atomique du brouillon validé vers la publication. |
| GET /admin/preview/:slug | HTML privé rendu avec le brouillon et les réglages de prévisualisation. |
| GET /api/admin/settings | Réglages du cabinet `{published,draft}`. Chaque objet contient `version`. |
| PUT /api/admin/settings/draft, POST /api/admin/settings/publish | `{settings,version}` pour le brouillon, `{version}` pour la publication. |
| GET /api/admin/audit | Nouveau calcul sur les publications. `{checkedAt,issues}`. Chaque constat a `id,slug,field,priority,evidence,action`. |
| POST /api/callbacks | `{firstName,phone}`. JSON reçoit 201 après enregistrement. Un formulaire URL-encoded est redirigé en 303 vers `/rendez-vous-et-acces/?rappel=ok#rappel`. |
| GET /api/admin/callbacks, DELETE /api/admin/callbacks/:id | Collection `{callbacks}`. Chaque demande comporte `id, firstName, phone, createdAt`. DELETE retire la demande traitée. |
| POST /api/admin/media | Fichier brut JPEG, PNG ou WebP, 5 Mo maximum, type MIME correspondant. Le serveur réencode et renvoie `{url}` vers le média traité. |

Une recommandation de réglage global utilise le slug `settings`. Les autres recommandations utilisent le slug éditorial. L'interface applique le lien au champ `field` sous ce slug.

Le serveur valide longueurs, formats et schémas d'URL, et contrôle l'origine des mutations privées. Une session absente ou expirée renvoie 401, un objet inconnu 404, une version dépassée 409 et une donnée invalide 422. L'admin affiche le constat, conserve la saisie lors des erreurs récupérables et ne signale la réussite qu'à la réception de la confirmation serveur. Le frontend et le backend sont livrés dans la même version du conteneur. Un changement incompatible implique leur mise à jour coordonnée.
