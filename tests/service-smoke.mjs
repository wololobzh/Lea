// Execute on an isolated local Compose fixture. Never change the operator's admin password.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {readFile} from 'node:fs/promises'

const project = process.env.SMOKE_PROJECT
const port = process.env.PORT
if (!/^cabinet-backend-test(?:-[a-z0-9]+)?$/.test(project || '') || !/^\d{4,5}$/.test(port || '')) throw Error('Définir SMOKE_PROJECT=cabinet-backend-test et PORT avec un projet Compose dédié.')
const url = 'http://127.0.0.1:' + port
const mapped = execFileSync('docker',['compose','-p',project,'port','app','8080'],{encoding:'utf8'}).trim()
assert.equal(mapped,'127.0.0.1:'+port)
const password = randomBytes(32).toString('base64url')
execFileSync('docker',['compose','-p',project,'exec','-T','app','node','server/admin-password.js','--stdin'],{input:password+'\n',stdio:['pipe','ignore','pipe']})
let cookie = ''
async function request(path,method='GET',body,expected=200,extraHeaders={}) {
  const headers = {origin:url,...extraHeaders}
  if (cookie) headers.cookie = cookie
  if (body !== undefined && !Buffer.isBuffer(body)) {headers['Content-Type']='application/json';body=JSON.stringify(body)}
  const response = await fetch(url+path,{method,headers,body})
  assert.equal(response.status,expected,method+' '+path)
  return response
}
const admin = '/api/admin/'
await request(admin+'pages','GET',undefined,401)
let response = await request(admin+'session','POST',{password})
cookie = response.headers.get('set-cookie').split(';')[0]
assert.equal((await (await request(admin+'session')).json()).authenticated,true)
assert.equal((await (await request(admin+'pages')).json()).pages.length,6)
const {draft} = await (await request(admin+'settings')).json()
const qualification = 'Mention de recette technique à effacer'
const original = {...draft,qualification:''}
const edited = await (await request(admin+'settings/draft','PUT',{settings:{...draft,qualification},version:draft.version})).json()
await request(admin+'settings/draft','PUT',{settings:draft,version:draft.version},409)
assert.equal(edited.published.qualification,draft.qualification)
assert.ok((await (await request('/admin/preview/accueil')).text()).includes('html'))
const pub = await (await request(admin+'settings/publish','POST',{version:edited.draft.version})).json()
assert.equal(pub.published.qualification,qualification)
assert.ok(!(await (await request(admin+'audit')).json()).issues.some(i=>i.id==='settings.qualification'))
const reset = await (await request(admin+'settings/draft','PUT',{settings:original,version:pub.draft.version})).json()
await request(admin+'settings/publish','POST',{version:reset.draft.version})
const data = await (await request(admin+'pages/accueil')).json()
const intro = 'Introduction temporaire du contrôle en environnement de recette.'
const changed = await (await request(admin+'pages/accueil/draft','PUT',{page:{...data.draft,intro},version:data.draft.version})).json()
assert.ok(!(await (await request('/')).text()).includes(intro))
assert.ok((await (await request('/admin/preview/accueil')).text()).includes(intro))
const live = await (await request(admin+'pages/accueil/publish','POST',{version:changed.draft.version})).json()
assert.ok((await (await request('/')).text()).includes(intro))
const back = await (await request(admin+'pages/accueil/draft','PUT',{page:data.published,version:live.draft.version})).json()
await request(admin+'pages/accueil/publish','POST',{version:back.draft.version})
await request('/api/callbacks','POST',{firstName:'Recette',phone:'06 00 00 00 00'},201)
const {callbacks} = await (await request(admin+'callbacks')).json()
const example = callbacks.find(c=>c.firstName==='Recette')
assert.ok(example)
await request(admin+'callbacks/'+example.id,'DELETE',undefined,204)
assert.ok(!(await (await request(admin+'callbacks')).json()).callbacks.some(c=>c.id===example.id))
const img = await readFile(new URL('../public/assets/cabinet-consultation.webp',import.meta.url))
const {url:mediaUrl} = await (await request(admin+'media','POST',img,201,{'Content-Type':'image/webp'})).json()
assert.equal((await request(mediaUrl)).headers.get('content-type'),'image/webp')
await request(admin+'session','DELETE')
await request(admin+'pages','GET',undefined,401)
console.log('Recette réussie : connexion, six pages, brouillon, conflit, aperçu, publication, audit GEO, rappel, média et déconnexion.')
