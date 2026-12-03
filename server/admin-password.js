import {spawnSync} from 'node:child_process'
import {createInterface} from 'node:readline/promises'
import {connect} from './db.js'
import {setPassword} from './auth.js'
let password
if (process.argv[2] === '--stdin' && !process.stdin.isTTY) {
  const chunks = []
  for await (const chunk of process.stdin) chunks.push(chunk)
  password = Buffer.concat(chunks).toString().replace(/\r?\n$/,'')
} else {
  if (!process.stdin.isTTY) throw Error('Un terminal interactif est requis.')
  const silent = spawnSync('stty',['-echo'],{stdio:'inherit'})
  if (silent.status !== 0) throw Error('Saisie privée indisponible.')
  const restore = () => {spawnSync('stty',['echo'],{stdio:'inherit'})}
  process.once('exit',restore)
  const reader = createInterface({input:process.stdin,output:process.stdout,terminal:false})
  reader.once('SIGINT',()=>process.exit(130))
  try {
    password = await reader.question('Nouveau mot de passe (12 caractères minimum) : ')
    const again = await reader.question('\nConfirmez : ')
    if (again !== password) throw Error('Les mots de passe diffèrent.')
  } finally {reader.close(); restore(); process.removeListener('exit',restore); console.log()}
}
const pool = await connect()
try {await setPassword(pool,password); console.log('Mot de passe enregistré. Les anciennes sessions ont été fermées.')}
finally {await pool.end()}
