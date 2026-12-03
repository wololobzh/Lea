---
title: Stories et critères de recette
last_updated: 2026-12-03
---

# Stories et critères de recette

| ID | Priorité | Acteur et action | Vérification observable |
| --- | --- | --- | --- |
| VIS-1 | P0 | Une personne découvre l'offre de consultation. | Charger les six URL sans JavaScript. Le titre principal, le texte et les liens vers l'accès au cabinet apparaissent dans chaque réponse HTML. Une URL inconnue renvoie 404. |
| VIS-2 | P0 | Un visiteur appelle le cabinet ou demande un rappel. | Au format mobile, activer le lien téléphonique ou envoyer prénom et numéro. Une demande valide reçoit confirmation et apparaît dans l'admin. Une erreur de saisie permet de corriger les champs. |
| EDI-1 | P0 | La praticienne retrouve une page et modifie son texte ou sa photo. | Enregistrer un brouillon, ouvrir l'aperçu puis vérifier depuis un navigateur public que la version antérieure y figure toujours. |
| EDI-2 | P0 | La praticienne publie sa correction et met à jour ses coordonnées. | La page publique et les informations structurées reprennent les valeurs publiées. Un ancien onglet ne peut pas écraser une écriture plus récente. |
| GEO-1 | P0 | La praticienne examine un constat et le corrige. | Ouvrir la page et le champ ciblés, publier la correction, relancer le contrôle et vérifier la disparition du même constat. Une liste vide affiche un état explicite. |
| SEC-1 | P0 | La praticienne gère sa session et traite les rappels. | Une session valide permet de lire puis retirer une demande traitée. Après déconnexion, les lectures et écritures privées sont refusées. |
| OPS-1 | P0 | L'exploitant reprend le site après arrêt. | Démarrer avec Docker Compose, publier un texte, redémarrer les services en conservant le volume et retrouver le texte dans la réponse HTML. |

La recette finale associe chaque référence à son résultat observé. Un rejet réseau ou une session expirée ne doit jamais afficher une confirmation d'enregistrement.
