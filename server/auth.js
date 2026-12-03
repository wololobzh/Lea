import { randomBytes, createHash, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import {InputError} from './validation.js'
const derive = promisify(scrypt)
export const tokenHash = token => createHash('sha256').update(token).digest('hex')
export async function makeHash(password, salt = randomBytes(16).toString('hex')) {
  const key = await derive(password,salt,64,{N:32768,maxmem:64*1024*1024})
  return salt + ':' + key.toString('hex')
}
export async function setPassword(pool, password) {
  if (typeof password !== 'string' || password.length < 12 || password.length > 256) throw Error('Utilisez entre 12 et 256 caractères.')
  const encoded = await makeHash(password)
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    await conn.execute('INSERT INTO administrator (id,password_hash) VALUES (1,?) ON DUPLICATE KEY UPDATE password_hash=?',[encoded,encoded])
    await conn.query('DELETE FROM sessions')
    await conn.commit()
  } catch(e) { await conn.rollback(); throw e } finally { conn.release() }
}
export async function login(pool,password) {
  const failure = () => new InputError(401,'Connexion impossible. Vérifiez le mot de passe du cabinet.')
  if (typeof password !== 'string' || !password || password.length > 256) throw failure()
  const [[account]] = await pool.query('SELECT password_hash FROM administrator WHERE id=1')
  if (!account) throw failure()
  const actual = await makeHash(password,account.password_hash.split(':')[0])
  if (!timingSafeEqual(Buffer.from(actual),Buffer.from(account.password_hash))) throw failure()
  const token = randomBytes(32).toString('hex')
  const [result] = await pool.execute('INSERT INTO sessions (token_hash,expires_at) SELECT ?, UTC_TIMESTAMP()+INTERVAL 8 HOUR FROM administrator WHERE id=1 AND password_hash=?',[tokenHash(token),actual])
  if (!result.affectedRows) throw failure()
  return token
}
export function cookieHash(req) {
  const token = /(?:^|;\s*)cabinet_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || '')?.[1]
  return token ? tokenHash(token) : null
}
export async function isLoggedIn(pool,req) {
  const hash = cookieHash(req)
  if (!hash) return false
  const [rows] = await pool.execute('SELECT 1 FROM sessions WHERE token_hash=? AND expires_at>UTC_TIMESTAMP()',[hash])
  return rows.length === 1
}
