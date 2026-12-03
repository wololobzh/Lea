import { randomBytes } from 'node:crypto'
import { access, chmod, chown, link, unlink, writeFile } from 'node:fs/promises'

// Publish only complete keys: an interrupted first start can be retried safely.
for (const [dir, uid] of [['app', 1000], ['root', 999]]) {
  const file = '/keys/' + dir + '/password'
  try { await access(file); continue } catch (error) { if (error.code !== 'ENOENT') throw error }
  const tmp = file + '.' + randomBytes(8).toString('hex')
  await writeFile(tmp, randomBytes(32).toString('hex'), { flag: 'wx', mode: 0o400 })
  await chown(tmp, uid, 999)
  await chmod(tmp, dir === 'app' ? 0o440 : 0o400)
  try { await link(tmp, file) } catch (error) { if (error.code !== 'EEXIST') throw error }
  finally { await unlink(tmp) }
}
