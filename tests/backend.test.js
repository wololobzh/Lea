import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {pages,settings} from '../publicsite/seed.js'
import {pageData,settingsData,phone,version} from '../server/validation.js'
import {audit} from '../server/audit.js'
import {makeHash} from '../server/auth.js'

test('all initial pages can be edited without invalid fields',()=>{
  assert.equal(pages.length,6)
  for (const p of pages) assert.equal(pageData(p,p.slug).title,p.title)
  assert.equal(settingsData(settings).name,settings.name)
})
test('validation on dates, references, phone numbers and stale versions',()=>{
  const p = pages[0]
  assert.throws(()=>pageData({...p,reviewedAt:'2026-02-31'},p.slug))
  assert.throws(()=>pageData({...p,references:[{label:'Invalide',url:'adresse'}]},p.slug))
  assert.throws(()=>phone('123'))
  assert.throws(()=>version(0))
  assert.equal(phone('+33 6 11 22 33 44'),'+33 6 11 22 33 44')
})
test('a confirmed professional qualification resolves the matching editorial action',()=>{
  const before = audit(pages,{...settings,qualification:''})
  const after = audit(pages,{...settings,qualification:'Formation vérifiée en recette'})
  assert.ok(before.issues.find(i=>i.id==='settings.qualification'))
  assert.ok(!after.issues.find(i=>i.id==='settings.qualification'))
})
test('password derivation uses a new salt per call',async()=>{
  const a = await makeHash('Valeur de test synthétique'), b = await makeHash('Valeur de test synthétique')
  assert.notEqual(a,b)
  assert.equal(await makeHash('Valeur de test synthétique',a.split(':')[0]),a)
})
test('admin modules use the served local Vue route',async()=>{
  const modules = await Promise.all(['app.js','ui.js','editor.js'].map(file=>readFile(new URL('../admin/'+file,import.meta.url),'utf8')))
  for (const source of modules) assert.match(source,/from '\/admin\/vendor\/vue\.js'/)
})
