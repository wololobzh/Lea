export class InputError extends Error {
  constructor(status, message) { super(message); this.status = status }
}
const invalid = (message) => { throw new InputError(422, message) }
const own = (value) => value && typeof value === 'object' && !Array.isArray(value)
export function text(value, label, max, required = false) {
  if (typeof value !== 'string' || value.length > max || (required && !value.trim())) invalid('Vérifiez le champ « ' + label + ' ».')
  return value.trim()
}
export function phone(value) {
  const raw = text(value, 'Téléphone', 32, true)
  const digits = raw.replace(/[^0-9]/g, '')
  if (!/^\+?[\d\s().-]+$/.test(raw) || digits.length < 8 || digits.length > 15) invalid('Indiquez un numéro de téléphone valide.')
  return raw
}
function webUrl(value) {
  try { const u = new URL(value); return ['https:', 'http:'].includes(u.protocol) && !u.username && !u.password } catch { return false }
}
function list(value, limit, convert) {
  if (!Array.isArray(value) || value.length > limit || value.some(x => !own(x))) invalid('La liste fournie est incorrecte.')
  return value.map(convert)
}
export function pageData(data, slug) {
  if (!own(data) || data.slug !== slug) invalid('La page indiquée est incorrecte.')
  const p = {slug}
  for (const [k,size,required] of [['title',180,true],['navTitle',60,true],['description',500],['intro',4000],['author',140],['reviewedAt',10],['imageUrl',2048],['imageAlt',300]]) {
    p[k] = text(data[k] ?? '', k, size, required)
  }
  if (p.reviewedAt) {
    const date = new Date(p.reviewedAt + 'T00:00:00Z')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.reviewedAt) || !Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== p.reviewedAt || date > new Date()) invalid('La date de relecture doit être une date passée ou présente.')
  }
  if (p.imageUrl && !/^\/(?:assets|media)\/[a-zA-Z0-9_/-]+\.(?:webp|jpe?g|png|avif)$/i.test(p.imageUrl) && !(p.imageUrl.startsWith('https://') && webUrl(p.imageUrl))) invalid('Choisissez une image du site ou une adresse HTTPS valide.')
  p.sections = list(data.sections, 40, s => ({heading:text(s.heading,'Intertitre',180,true),body:text(s.body,'Paragraphe',16000,true)}))
  p.references = list(data.references, 80, r => {
    const url = text(r.url,'Adresse du lien',2048,true)
    if (!webUrl(url)) invalid('Indiquez un lien HTTP ou HTTPS valide.')
    return {label:text(r.label,'Titre du lien',220,true), url}
  })
  return p
}
export function settingsData(data) {
  if (!own(data)) invalid('Les informations du cabinet sont incorrectes.')
  const s = {}
  for (const [k,size] of [['name',160],['profession',180],['email',254],['address',250],['postalCode',10],['city',140],['qualification',1400]]) s[k] = text(data[k] ?? '',k,size,k !== 'qualification')
  s.phone = phone(data.phone)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email)) invalid('Indiquez une adresse e-mail valide.')
  return s
}
export function version(value) {
  if (!Number.isSafeInteger(value) || value < 1) invalid('Rechargez le brouillon pour obtenir sa version.')
  return value
}
