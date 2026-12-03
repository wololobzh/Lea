export function audit(pages, settings, today = new Date()) {
  const issues = []
  function add(slug, field, priority, evidence, action) {
    issues.push({id:slug + '.' + field, slug, field, priority, evidence, action})
  }
  if (!settings.qualification) add('settings','qualification','haute','Aucun élément de parcours professionnel renseigné.','Ajoutez une qualification ou un élément de parcours que vous pouvez attester.')
  for (const p of pages) {
    if (!p.author) add(p.slug,'author','haute','La page ne mentionne pas d’autrice.','Indiquez la personne responsable de ce texte.')
    if (!p.description || pages.some(q => q.slug !== p.slug && q.description.trim().toLowerCase() === p.description.trim().toLowerCase())) add(p.slug,'description','moyenne','La description est absente ou identique à celle d’une autre page.','Rédigez une phrase spécifique qui résume ce que le visiteur trouvera ici.')
    if (p.intro.trim().length < 40) add(p.slug,'intro','moyenne','L’introduction compte moins de 40 caractères.','Présentez brièvement la réponse apportée par cette page à la question du visiteur.')
    if (!p.reviewedAt || today.getTime() - Date.parse(p.reviewedAt) > 365 * 86400000) add(p.slug,'reviewedAt','moyenne',p.reviewedAt ? 'La dernière relecture déclarée date de plus d’un an.' : 'La date de relecture n’est pas renseignée.','Relisez les informations, corrigez-les si nécessaire puis indiquez la date réelle de cette relecture.')
    if (p.imageUrl && !p.imageAlt) add(p.slug,'imageAlt','moyenne','Une image éditoriale est publiée sans description.','Décrivez en quelques mots ce que la photographie montre.')
    if (!p.sections.length) add(p.slug,'sections','moyenne','Aucune section structurée ne développe le sujet de la page.','Ajoutez un intertitre précis et un paragraphe qui répond à la question annoncée.')
    if (['se-documenter','choisir-un-psy'].includes(p.slug) && !p.references.length) add(p.slug,'references','moyenne','Aucune référence n’accompagne cette page de repères.','Ajoutez une source que vous avez réellement consultée, son titre et son adresse.')
  }
  return {checkedAt:today.toISOString(),issues}
}
