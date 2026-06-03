import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')
const srcDir = path.join(root, 'src', 'assets')
const destDir = path.join(root, 'public', 'assets')

const exts = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg'])

fs.mkdirSync(destDir, { recursive: true })
if (!fs.existsSync(srcDir)) process.exit(0)

for (const name of fs.readdirSync(srcDir)) {
  const ext = path.extname(name).toLowerCase()
  if (!exts.has(ext)) continue
  fs.copyFileSync(path.join(srcDir, name), path.join(destDir, name))
}
