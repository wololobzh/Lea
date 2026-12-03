---
title: Architecture
last_updated: 2026-12-03
---

# Architecture

Le serveur Node.js/Express expose les pages publiques rendues avec Vue côté serveur, les actifs statiques et les opérations d'administration. Vue gère également l'éditeur interactif. Les deux parcours partagent les mêmes objets de contenu validés. MySQL persiste les publications, les brouillons et les demandes de rappel. L'édition, l'aperçu et le rendu public doivent employer un seul modèle de page.

```mermaid
flowchart LR
    V[Visiteur ou robot] -->|GET HTML publié| N[Serveur Node.js]
    V -->|Demande de rappel| N
    P[Praticienne] --> A[Administration Vue]
    A -->|Session et API même origine| N
    N -->|Contenus et rappels| DB[(MySQL sur volume)]
    N -->|Page et coordonnées| R[Rendu public Vue]
    R -->|HTML initial| V
```

Compose initialise la base après disponibilité de MySQL et limite l'exposition locale au service web. Un redémarrage réutilise le volume. Une base indisponible doit donner une indisponibilité explicite, sans faux succès d'enregistrement. Les journaux consignent routes, statuts et erreurs techniques sans contenu de formulaires ni secrets.

Le sitemap liste les six URL publiées pour l'origine configurée de l'installation. La fiche de la praticienne, les coordonnées, le fil d'Ariane éventuel et les métadonnées sont dérivés des informations effectivement visibles. Les ressources privées et aperçus sont exclus de l'indexation. La disponibilité des moteurs externes n'est pas nécessaire au fonctionnement local.

## Séquence d'une publication

`PUT draft` valide les données, puis compare `expectedVersion` à la version du brouillon dans la transaction. Un conflit rend `409` sans remplacer l'état actuel. `POST publish` répète le contrôle, valide de nouveau, copie le JSON et augmente atomiquement la version publique. Le rendu public lit uniquement l'enregistrement publié. Les signaux sitemap et JSON-LD sont calculés depuis le même objet. Preview exige l'authentification et n'altère aucun cache public.

## Mise en route des secrets

Le service d'initialisation génère des secrets cryptographiques aléatoires dans des volumes dédiés, une seule fois. Le service MySQL les lit depuis son volume privé et initialise son compte root ainsi que l'utilisateur applicatif limité. Le service web ne reçoit que le secret applicatif. Les volumes persistants ne sont pas recréés lors d'un redémarrage ordinaire. Le mot de passe admin est saisi ensuite de façon interactive, haché et conservé en base. Aucun identifiant de démonstration public n'existe.
