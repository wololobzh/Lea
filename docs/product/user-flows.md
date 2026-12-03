---
title: Parcours
last_updated: 2026-12-03
---

# Parcours

## Choisir une première prise de contact

La personne peut entrer par n'importe quelle rubrique, repérer l'identité de la praticienne et lire un contenu pertinent avant d'ouvrir la page pratique. L'appel est l'action principale sur mobile. Prénom et numéro suffisent pour un rappel. Le site indique comment joindre directement le cabinet si l'envoi échoue. L'adresse e-mail figure aussi dans les coordonnées. Quitter avant l'envoi ne crée pas de demande.

## Améliorer une page

```mermaid
flowchart TD
    A[Ouvrir l'audit] --> B{Constat à traiter}
    B -->|Oui| C[Ouvrir le champ indiqué]
    B -->|Non| D[Lire le bilan daté]
    C --> E[Enregistrer le brouillon]
    E --> F{Aperçu satisfaisant}
    F -->|Non| C
    F -->|Oui| G[Publier]
    G --> H[Relancer l'audit]
    H --> B
```

Le brouillon enregistré doit pouvoir être repris après fermeture de l'éditeur. Une déconnexion oblige à rouvrir une session. Un conflit de version conduit à relire le brouillon courant avant de réappliquer la correction. Les liens privés d'aperçu doivent refuser tout visiteur anonyme.
