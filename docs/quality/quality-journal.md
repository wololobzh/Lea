---
title: Journal qualité
last_updated: 2026-12-03
---

# Journal qualité

## 3 décembre 2026, recette finale

| Scénario | Défaut observé | Impact | Correction et auteur | Vérification indépendante |
| --- | --- | --- | --- | --- |
| VIS-1 | Risque de débordement à petit écran. | Contenu ou contrôles hors viewport. | Aucun débordement constaté à 320, 390 et 1440 px. | QA : Chrome CDP, `innerWidth = clientWidth = scrollWidth`; captures publiques et admin revues. |
| EDI-1 / GEO-1 | Parcours de modification, publication et résolution d'une action GEO à démontrer. | Une action de l'audit pourrait ne pas mener à un correctif vérifiable. | Smoke authentifié isolé : login, conflit, brouillon, aperçu privé, publication, audit avant/après, rappel/retrait, import média, logout. | QA : script `tests/service-smoke.mjs` réussi; volume de recette temporaire supprimé. |
| SEC-1 | CSP autorisait l'intégration dans une frame de même origine; documentation sécurité divergente. | Protection et contrat peu stricts. | Coordinateur : `frame-ancestors 'none'`, `X-Frame-Options: DENY`; doc alignée sur scrypt, SameSite Strict et limite d'image 1800 px. | Auditeur : en-têtes HTTP confirmés après rebuild. Routes privées audit et aperçu anonymes : 401. Origines inter-domaines refusées sur connexion et rappels : 403. |
| OPS-1 | README d'installation racine absent. | Premier lancement et initialisation du mot de passe non documentés. | Coordinateur : README ajouté avec démarrage, configuration admin, persistance, arrêt et limites du déploiement local. | Docker Compose app et MySQL sains; redémarrage du service puis routes éditoriales et confidentialité toujours en 200. |
| SEO-1 | Référencement, canonical et données structurées à prouver sur le HTML livré. | Les moteurs pourraient ne recevoir qu'une coquille vide ou des métadonnées répétées. | SSR de Vue avec description, canonical, JSON-LD, H1 et `lang=fr` pour chaque page. | QA : contrôles HTTP des six rubriques et de la confidentialité; sitemap et robots en 200; routes sans barre finale en 301. |

La revue navigateur ne certifie pas intégralement l'administration au clavier. Le parcours Tab commence par « Aller au contenu » et le menu public natif s'ouvre avec Espace; les contrôles de saisie ont des libellés visibles. Les qualifications et dates réelles demeurent en attente de vérification par la psychologue.
