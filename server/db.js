import mysql from 'mysql2/promise'
import {readFile} from 'node:fs/promises'
import {InputError} from './validation.js'

export async function connect() {
  const [password, serverPublicKey] = await Promise.all([
    readFile('/keys/app/password','utf8'),
    readFile('/mysql-identity/public-key.pem')
  ])
  return mysql.createPool({host:'db',database:'cabinet',user:'cabinet',password:password.trim(),serverPublicKey,connectionLimit:8,timezone:'Z',charset:'utf8mb4',dateStrings:false})
}
export async function initialize(pool, pages, settings) {
  for (const statement of [
    'CREATE TABLE IF NOT EXISTS documents (slug VARCHAR(64) PRIMARY KEY, published JSON NOT NULL, draft JSON NOT NULL, public_version INT NOT NULL DEFAULT 1, draft_version INT NOT NULL DEFAULT 1)',
    'CREATE TABLE IF NOT EXISTS administrator (id TINYINT PRIMARY KEY, password_hash VARCHAR(230) NOT NULL)',
    'CREATE TABLE IF NOT EXISTS sessions (token_hash CHAR(64) PRIMARY KEY, expires_at DATETIME NOT NULL, INDEX (expires_at))',
    'CREATE TABLE IF NOT EXISTS callbacks (id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT, first_name VARCHAR(80) NOT NULL, phone VARCHAR(32) NOT NULL, created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), INDEX (created_at))',
    'CREATE TABLE IF NOT EXISTS media (id CHAR(36) PRIMARY KEY, content MEDIUMBLOB NOT NULL)'
  ]) await pool.query(statement)
  for (const [slug, value] of [...pages.map(p => [p.slug,p]), ['settings',settings]]) {
    const doc = JSON.stringify(value)
    await pool.execute('INSERT INTO documents (slug,published,draft) VALUES (?,?,?) ON DUPLICATE KEY UPDATE slug=documents.slug',[slug,doc,doc])
  }
}
export async function documents(pool, slug) {
  const [rows] = await pool.execute('SELECT published,draft,public_version,draft_version FROM documents WHERE slug=?',[slug])
  if (!rows.length) throw new InputError(404,'Cette page est introuvable.')
  const r = rows[0]
  return {published:{...r.published,version:r.public_version},draft:{...r.draft,version:r.draft_version}}
}
export async function snapshot(pool, preview = false) {
  const [rows] = await pool.query(preview
    ? 'SELECT slug,draft AS doc,draft_version AS version FROM documents'
    : 'SELECT slug,published AS doc,public_version AS version FROM documents')
  const all = rows.map(r => [r.slug,{...r.doc,version:r.version}])
  return {pages:all.filter(([k])=>k!=='settings').map(([,d])=>d),settings:all.find(([k])=>k==='settings')[1]}
}
export async function writeDocument(pool, slug, expectedVersion, data) {
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const [rows] = await connection.execute('SELECT draft_version FROM documents WHERE slug=? FOR UPDATE',[slug])
    if (!rows.length) throw new InputError(404,'Cette page est introuvable.')
    if (rows[0].draft_version !== expectedVersion) throw new InputError(409,'Le brouillon a changé. Rechargez sa dernière version avant de continuer.')
    if (data) await connection.execute('UPDATE documents SET draft=?, draft_version=draft_version+1 WHERE slug=?',[JSON.stringify(data),slug])
    else await connection.execute('UPDATE documents SET published=draft, public_version=draft_version+1, draft_version=draft_version+1 WHERE slug=?',[slug])
    const result = await documents(connection,slug)
    await connection.commit()
    return result
  } catch (e) { await connection.rollback(); throw e }
  finally { connection.release() }
}
export async function purge(pool) {
  await pool.query('DELETE FROM callbacks WHERE created_at <= UTC_TIMESTAMP() - INTERVAL 30 DAY')
  await pool.query('DELETE FROM sessions WHERE expires_at <= UTC_TIMESTAMP()')
}
