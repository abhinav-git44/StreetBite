// Makes the Expo web export portable: relative paths (works from any sub-path)
// and no "_"-prefixed folders (some static hosts reserve them).
import { readFileSync, writeFileSync, readdirSync, renameSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const dist = 'dist'
if (existsSync(join(dist, '_expo'))) renameSync(join(dist, '_expo'), join(dist, 'expo'))
let html = readFileSync(join(dist, 'index.html'), 'utf8')
html = html.replace(/(src|href)="\/(?!\/)/g, '$1="./').replaceAll('./_expo/', './expo/')
writeFileSync(join(dist, 'index.html'), html)

const jsDir = join(dist, 'expo/static/js/web')
for (const f of readdirSync(jsDir)) {
  const p = join(jsDir, f)
  writeFileSync(p, readFileSync(p, 'utf8').replaceAll('"/assets/node_modules/', '"./assets/node_modules/').replaceAll('"/_expo/', '"./expo/'))
}
console.log('Rewrote web export: relative paths, expo/ folder')
