---
title: Revue de conception
last_updated: 2026-12-03
---

# Revue de conception

Status: implementation verified; practitioner content review required

Revue documentaire effectuée par le Coordinateur le 3 décembre 2026 sur les documents listés ci-dessous. Cette revue vérifie cohérence et faisabilité, sans remplacer la recette logicielle indépendante. La réalisation doit démontrer les protections et comportements par tests.

- [x] Vision, utilisateurs et périmètre reliés aux six pages historiques et à la demande de rappel.
- [x] Un unique modèle sérialisé couvre l'édition, le brouillon, l'aperçu privé, la publication atomique et le rendu public SSR.
- [x] Contrats API définissent l'authentification, les versions optimistes, les formats, les refus et les erreurs récupérables.
- [x] Données de contact limitées au prénom et numéro, retrait immédiat ou purge après trente jours.
- [x] Secrets MySQL et accès admin sans mot de passe par défaut, comptes séparés, sessions expirantes et demandes non journalisées.
- [x] Site local attaché à loopback. La mise en ligne demandera TLS, sauvegardes et vérification des informations par la praticienne.
- [x] Direction visuelle fondée sur l'image réelle du cabinet, autorisée, optimisée localement.
- [x] Les titres et balises, URL historiques, sitemap et JSON-LD sont calculés depuis les données publiques publiées.

## Résultats de l'implémentation, 3 décembre 2026

- [x] Accès anonyme refusé pour l'audit et l'aperçu privé (401); routes publiques, confidentialité, admin, robots et sitemap répondent comme prévu.
- [x] Connexion, déconnexion, conflit de version, brouillon invisible avant publication, aperçu privé, publication, correction d'une recommandation GEO, rappel avec retrait et traitement d'image vérifiés sur un Compose de recette isolé. L'instance isolée et ses volumes temporaires ont ensuite été supprimés.
- [x] Les textes SSR, descriptions, canoniques, données JSON-LD, H1 et langue sont présents sur les six rubriques et la confidentialité. Les redirections sans barre finale ont été vérifiées. Le formulaire ne demande que le prénom et le numéro.
- [x] L'application et MySQL restent sains après redémarrage du service, les pages publiées sont toujours servies. Secrets et administration sont initialisés séparément du dépôt; la psychologue configurera son mot de passe au premier usage.
- [x] Vues Chrome contrôlées à 320 et 390 px pour le public et l'éditeur, ainsi qu'à 1440 px pour l'audit GEO. Aucune largeur de document excédant le viewport. Le parcours Tab atteint le lien d'évitement et le menu natif s'ouvre au clavier.
- [x] `npm test` : 4 tests passés. La recette intégrée isolée `tests/service-smoke.mjs` passe.

## Éléments à vérifier par la psychologue

Les champs de qualification et de dernière relecture sont laissés vides intentionnellement. L'audit les signale et conduit au champ modifiable. La psychologue doit renseigner uniquement les faits qu'elle peut confirmer, puis publier et relancer l'audit. Le cycle d'action est testé, mais les informations professionnelles ne sont pas inventées pour vider artificiellement l'audit. La navigation clavier complète de chaque écran admin n'a pas fait l'objet d'une certification exhaustive.

Fichiers relus: `product/vision-and-scope.md`, `product/user-stories.md`, `product/user-flows.md`, `design/architecture.md`, `design/data-model.md`, `design/api-contracts.md`, `design/security-design.md`, `design/visual-direction.md`, `design/media-inventory.md`, `delivery/roadmap.md`. Tous les changements structurants sont représentés. Toute divergence implémentation-conception remet cette porte en revue.
