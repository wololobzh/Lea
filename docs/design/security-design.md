---
title: Sécurité du cabinet
last_updated: 2026-12-03
---

# Sécurité du cabinet

Les visiteurs ont accès aux seuls contenus publiés et à la création d'une demande de rappel. La praticienne authentifiée est seule autorisée à voir les coordonnées de rappel, l'aperçu et les brouillons, à publier et à lancer un audit.

| Risque | Protection attendue | Recette |
| --- | --- | --- |
| Lecture de coordonnées ou brouillons | Autorisation vérifiée à chaque opération serveur, réponses privées sans cache partagé. | Une requête anonyme à l'API et à l'aperçu échoue. |
| Usage abusif du formulaire | Limites de taille et de fréquence, contrôle du numéro, absence de texte clinique. | Refuser un formulaire vide, invalide ou trop fréquent. |
| Détournement de session | Secret d'administration hors dépôt, expiration, cookie HttpOnly et SameSite, transport TLS et cookie Secure en production, contrôle d'origine pour les mutations. | Déconnexion effective et refus d'une écriture provenant d'un autre site. |
| Contenu mal rendu | Échappement du texte, sérialisation sûre des données structurées, sélection de protocoles autorisés pour les liens et médias. | Le texte saisi reste du texte dans le HTML, les URL non autorisées sont refusées. |
| Perte de données | Paramètres SQL liés, compte applicatif limité, volume dédié, sauvegardes protégées. | Redémarrage et essai de restauration dans un environnement isolé. |
| Attribution clinique erronée | Validation humaine des diplômes, fonctions et références. | Le contenu publié et les métadonnées présentent les mêmes faits. |

Aucun outil tiers ne reçoit le contenu d'un rappel pour évaluer la qualité éditoriale. La collecte se limite au prénom et au numéro nécessaires à la réponse. L'administration reste inaccessible jusqu'à la configuration interactive d'un mot de passe via `docker compose exec app node server/admin-password.js`. Les médias importés sont décodés et réencodés, sans EXIF. Seules les photos destinées à l'espace public doivent être importées. Avant exposition à Internet, l'exploitant vérifie la configuration HTTPS, les secrets, les sauvegardes et les informations de confidentialité avec la praticienne.

## Conception de défense

- Mot de passe administrateur haché avec scrypt. Configuration par entrée cachée au terminal sur le conteneur. Aucun secret par défaut. Volume Docker en accès limité.
- Jeton de session aléatoire d'au moins 256 bits, stocké sous forme hachée, fenêtre de huit heures, rotation après connexion. Cookie `HttpOnly; SameSite=Strict; Path=/; Max-Age=28800`, attribut Secure dès l'usage HTTPS. Déconnexion révoque la session en base.
- Chaque route privée vérifie le compte administrateur et l'origine exacte. Aucune route d'aperçu, session, brouillon ou rappel ne répond avec un cache public. Réponse JSON 401 sans divulguer l'état des champs en cas de refus.
- Limitation de débit mémoire et taille du corps réduite. La demande publique requiert seulement prénom et numéro. Aucun texte libre ni diagnostic n'est accepté. Messages d'erreur génériques sans écho des données saisies.
- Imports limités aux JPEG, PNG et WebP valides, réencodés avec dimensions plafonnées à 1800 pixels, maximum 5 Mo et type vérifié par le décodeur d'image. Pas de SVG ou fichier actif. Les EXIF et noms sources sont supprimés.
- Tout texte est échappé dans le HTML SSR. Les URL de référence n'acceptent que HTTP ou HTTPS. JSON-LD sérialisé par un encodeur sûr. CSP restrictive, frame-ancestors none, X-Frame-Options DENY, nosniff, Referrer-Policy strict-origin-when-cross-origin.
- Requêtes préparées, compte MySQL applicatif sans privilèges DDL. Les secrets MySQL générés lors de l'initialisation sont écrits dans un volume privé avec les permissions du conteneur. Pas de secret dans l'image, le dépôt, la réponse HTTP ni le journal.
- Demandes de rappel supprimées lors de leur traitement, avec purge après trente jours. Les réponses et journaux excluent numéro, mot de passe et corps des mutations.

L'interface de lancement est liée à loopback. La mise en ligne publique exige un proxy HTTPS, des sauvegardes régulières et leur restauration éprouvée. Le questionnaire du formulaire informe la personne du seul usage de réponse à sa demande. Le délai proposé de 30 jours est une décision de produit réversible, pas une détermination réglementaire.
