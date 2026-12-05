import express from 'express'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {randomUUID} from 'node:crypto'
import sharp from 'sharp'
import {connect,initialize,snapshot,documents,writeDocument,purge} from './db.js'
import {cookieHash,isLoggedIn,login} from './auth.js'
import {InputError,text,phone,pageData,settingsData,version} from './validation.js'
import {audit} from './audit.js'
import {pages as initialPages, settings as initialSettings} from '../publicsite/seed.js'
import {renderPublic,renderPrivacy} from '../publicsite/render.js'
import {renderMaintenance} from '../publicsite/maintenance.js'

const root = fileURLToPath(new URL('../',import.meta.url))
const origin = new URL(process.env.PUBLIC_ORIGIN || 'http://localhost:8080').origin
const cookie = {httpOnly:true,sameSite:'strict',secure:origin.startsWith('https:'),path:'/'}
const maintenanceMode = process.env.MAINTENANCE_MODE !== 'false'
const slugs = initialPages.map(p=>p.slug)
const pageUrl = slug => slug === 'accueil' ? '/' : '/' + slug + '/'
const xml = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const pool = await connect()
await initialize(pool,initialPages,initialSettings)
await purge(pool)
const clean = setInterval(()=>purge(pool).catch(()=>console.error('Purge différée.')),60*1000)
clean.unref()
const app = express()
app.disable('x-powered-by')
app.set('strict routing', true)
app.use((req,res,next)=>{
  res.set({'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' https: data:; font-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'"})
  if (req.path.startsWith('/admin') || req.path.startsWith('/api/')) res.set({'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'})
  next()
})
app.use('/api',(req,res,next)=>{
  if (!['GET','HEAD','OPTIONS'].includes(req.method)) {
    const expected = new URL(origin)
    const allowed = new Set([expected.origin])
    if (['localhost','127.0.0.1'].includes(expected.hostname)) {
      expected.hostname = expected.hostname === 'localhost' ? '127.0.0.1' : 'localhost'
      allowed.add(expected.origin)
    }
    if (req.get('sec-fetch-site') === 'cross-site' || (req.get('origin') && !allowed.has(req.get('origin')))) throw new InputError(403,'Cette origine n’est pas autorisée.')
    if (req.path.startsWith('/admin') && !req.get('origin') && !req.is('application/json') && !['GET','DELETE'].includes(req.method)) throw new InputError(403,'Origine de la requête manquante.')
  }
  next()
})
app.use(express.json({limit:'600kb'}),express.urlencoded({extended:false,limit:'4kb',parameterLimit:5}))
function limited(max, minutes) {
  const buckets = new Map()
  return (req,res,next)=>{
    const now = Date.now()
    let b = buckets.get(req.ip)
    if (!b || b.until <= now) {
      for (const [k,v] of buckets) if(v.until <= now) buckets.delete(k)
      b = {count:0,until:now+minutes*60000}
      if (buckets.size >= 10000) throw new InputError(429,'Réessayez un peu plus tard.')
      buckets.set(req.ip,b)
    }
    if (++b.count > max) {res.set('Retry-After',String(Math.ceil((b.until-now)/1000))); throw new InputError(429,'Trop de tentatives. Réessayez un peu plus tard.')}
    next()
  }
}
const requireLogin = async(req,res,next)=>{
  if (!await isLoggedIn(pool,req)) throw new InputError(401,'Connectez-vous pour accéder au cabinet.')
  next()
}
app.get('/healthz',async(req,res)=>{await pool.query('SELECT 1');res.json({ok:true})})
app.get('/api/admin/session',async(req,res)=>res.json({authenticated:await isLoggedIn(pool,req)}))
app.post('/api/admin/session',limited(12,10),async(req,res)=>{
  if (!req.is('application/json')) throw new InputError(415,'Utilisez le formulaire de connexion.')
  const token = await login(pool,req.body?.password)
  res.cookie('cabinet_session',token,{...cookie,maxAge:8*3600000}).json({authenticated:true})
})
app.use('/api/admin',requireLogin)
app.delete('/api/admin/session',async(req,res)=>{
  await pool.execute('DELETE FROM sessions WHERE token_hash=?',[cookieHash(req)])
  res.clearCookie('cabinet_session',cookie).json({authenticated:false})
})
app.get('/api/admin/pages',async(req,res)=>res.json({pages:(await snapshot(pool)).pages}))
for (const kind of ['page','settings']) {
  const route = kind === 'page' ? '/api/admin/pages/:slug' : '/api/admin/settings'
  function key(req) {
    if (kind === 'settings') return 'settings'
    if (!slugs.includes(req.params.slug)) throw new InputError(404,'Page introuvable.')
    return req.params.slug
  }
  app.get(route,async(req,res)=>res.json(await documents(pool,key(req))))
  app.put(route+'/draft',async(req,res)=>{
    const slug = key(req), data = req.body?.[kind]
    res.json(await writeDocument(pool,slug,version(req.body?.version),kind === 'page' ? pageData(data,slug) : settingsData(data)))
  })
  app.post(route+'/publish',async(req,res)=>res.json(await writeDocument(pool,key(req),version(req.body?.version))))
}
app.get('/api/admin/audit',async(req,res)=>{
  const {pages,settings} = await snapshot(pool)
  res.json(audit(pages,settings))
})
app.use((req,res,next)=>{
  if (!maintenanceMode || req.path === '/healthz' || req.path.startsWith('/admin') || req.path.startsWith('/api/admin')) return next()
  res.set({'Cache-Control':'no-store','Retry-After':'3600','X-Robots-Tag':'noindex, nofollow, noarchive'})
  res.status(503).type('html').send(renderMaintenance())
})
app.post('/api/callbacks',limited(6,15),async(req,res)=>{
  const name = text(req.body?.firstName,'Prénom',80,true)
  const number = phone(req.body?.phone)
  await pool.execute('INSERT INTO callbacks (first_name,phone) VALUES (?,?)',[name,number])
  if (req.is('application/x-www-form-urlencoded')) return res.redirect(303,'/rendez-vous-et-acces/?rappel=ok#rappel')
  res.status(201).json({ok:true})
})
app.get('/api/admin/callbacks',async(req,res)=>{
  await purge(pool)
  const [callbacks] = await pool.query('SELECT id,first_name AS firstName,phone,created_at AS createdAt FROM callbacks ORDER BY id DESC')
  res.json({callbacks})
})
app.delete('/api/admin/callbacks/:id',async(req,res)=>{
  if (!/^\d{1,15}$/.test(req.params.id)) throw new InputError(404,'Demande introuvable.')
  const [r] = await pool.execute('DELETE FROM callbacks WHERE id=?',[req.params.id])
  if (!r.affectedRows) throw new InputError(404,'Demande introuvable.')
  res.status(204).end()
})
app.post('/api/admin/media',express.raw({type:['image/jpeg','image/webp','image/png'],limit:'5mb'}),async(req,res)=>{
  if (!Buffer.isBuffer(req.body)) throw new InputError(415,'Choisissez une image JPEG, PNG ou WebP.')
  let encoded
  try {
    const img = sharp(req.body,{limitInputPixels:24000000,failOn:'error'})
    if ((await img.metadata()).format !== req.get('content-type').split(';')[0].slice(6)) throw Error('format')
    encoded = await img.rotate().resize({width:1800,height:1800,fit:'inside',withoutEnlargement:true}).webp({quality:82}).toBuffer()
  } catch {throw new InputError(422,'Cette image ne peut pas être traitée. Choisissez un JPEG, PNG ou WebP (24 mégapixels maximum).')}
  const id = randomUUID()
  await pool.execute('INSERT INTO media (id,content) VALUES (?,?)',[id,encoded])
  res.status(201).json({url:'/media/'+id+'.webp'})
})
app.get('/media/:id.webp',async(req,res)=>{
  const [[image]] = await pool.execute('SELECT content FROM media WHERE id=?',[req.params.id])
  if (!image) throw new InputError(404,'Image introuvable.')
  res.type('webp').set('Cache-Control','public, max-age=31536000, immutable').send(image.content)
})
app.get('/admin/vendor/vue.js',(req,res)=>res.sendFile(path.join(root,'node_modules/vue/dist/vue.runtime.esm-browser.prod.js')))
app.get('/admin/preview/:slug',requireLogin,async(req,res)=>{
  const {pages,settings} = await snapshot(pool,true)
  const page = pages.find(p=>p.slug === req.params.slug)
  if (!page) throw new InputError(404,'Page introuvable.')
  res.type('html').send(await renderPublic({page,pages,settings,preview:true,origin}))
})
app.get('/admin',(req,res)=>res.redirect(308,'/admin/'))
app.use('/admin',express.static(path.join(root,'admin')))
app.use('/assets',express.static(path.join(root,'public/assets'),{index:false}))
app.get('/robots.txt',(req,res)=>res.type('text/plain').send('User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: '+origin+'/sitemap.xml\n'))
app.get('/sitemap.xml',(req,res)=>res.type('application/xml').send('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...slugs.map(pageUrl),'/politique-de-confidentialite/'].map(s=>'<url><loc>'+xml(origin+s)+'</loc></url>').join('')+'</urlset>'))
app.get('/politique-de-confidentialite/',async(req,res)=>res.type('html').send(await renderPrivacy({...await snapshot(pool),origin})))
app.get('/accueil/',(req,res)=>res.redirect(301,'/'))
for (const slug of slugs) {
  const route = pageUrl(slug)
  if (route !== '/') app.get(route.slice(0,-1),(req,res)=>res.redirect(301,route))
  app.get(route,async(req,res)=>{
    const {pages,settings} = await snapshot(pool)
    res.type('html').send(await renderPublic({page:pages.find(p=>p.slug===slug),pages,settings,origin,preview:false}))
  })
}
app.use((req,res,next)=>next(new InputError(404,'Page introuvable.')))
app.use((err,req,res,next)=>{
  const status = err.status >= 400 && err.status < 600 ? err.status : 500
  const message = err instanceof InputError ? err.message : status === 413 ? 'Ce fichier ou ce texte est trop volumineux.' : status === 400 ? 'Données invalides.' : 'Le service est momentanément indisponible.'
  if (status >= 500) console.error('Échec de traitement',err.code || err.name)
  if (req.path === '/api/callbacks' && req.is('application/x-www-form-urlencoded')) return res.status(status).type('html').send('<!doctype html><html lang="fr"><meta charset="utf-8"><title>Demande de rappel</title><p>'+xml(message)+'</p><a href="/rendez-vous-et-acces/#rappel">Revenir au formulaire</a></html>')
  if (req.path.startsWith('/api/')) return res.status(status).json({error:message})
  res.status(status).type('html').send('<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+xml(message)+'</title><h1>'+xml(message)+'</h1><p><a href="/">Accueil du cabinet</a> · <a href="/admin/">Administration</a></p></html>')
})
const server = app.listen(8080,'0.0.0.0',()=>console.log('Cabinet prêt sur le port 8080.'))
process.on('SIGTERM',()=>{clearInterval(clean);server.close(()=>pool.end().then(()=>process.exit(0)))})
