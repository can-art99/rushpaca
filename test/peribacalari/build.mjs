// The existing standalone page is also the store for the unmodified engine,
// models, fonts and audio. Never feed those bytes through the source files.
import { readFileSync, readdirSync, writeFileSync, renameSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { Script } from 'node:vm'

const here = name => new URL(name, import.meta.url)
const read = name => readFileSync(here(name), 'utf8')
const hash = text => createHash('sha256').update(text).digest('hex')
const original = read('index.html')
const stamp = hash(original)
if (read('index.sha256').trim() !== stamp)
  throw Error('index.html changed outside the build. Reconcile the page and sources before writing.')

function keep(start, end, after = start) {
  const at = original.indexOf(start)
  const middle = original.indexOf(after, at)
  const stop = original.indexOf(end, middle + after.length)
  if (at < 0 || middle < 0 || stop < 0 || original.indexOf(start, at + 1) >= 0)
    throw Error('Missing or ambiguous asset boundary ' + start)
  return original.slice(at, stop + end.length)
}

const assets = new Map([
  ['bobcatMesh', keep("   const data=Uint8Array.from(atob('", '\n')],
  ['bobcatTexture', keep("   image.src='data:image/jpeg;base64,", '\n')],
  ['albumPicture', keep("    pic.src = 'data:image/webp;base64,", '\n')],
  ['instruments', keep('const RP_SF = {', '\n', 'const RP_SFX = {')]
])
const files = new Set(readdirSync(here('src/')).filter(name => name.endsWith('.js')))
function source(name) {
  if (!files.delete(name + '.js')) throw Error('Missing or repeated source ' + name)
  return read('src/' + name + '.js').replace(/^ *\/\/ @(include|asset) ([a-zA-Z-]+)\n/gm, (_, type, key) => {
    if (type === 'include') return source(key)
    const text = assets.get(key)
    if (!assets.delete(key)) throw Error('Missing or repeated asset ' + key)
    return text
  })
}

const open = '<script>(() => {\n'
const close = '})();</script>'
const page = [
  keep('<!doctype html>', open),
  source('goals'),
  keep('  var dH = "171";', '\n  };\n', '  var uE = {'),
  ...['geometry', 'physics', 'abilities', 'pursuit', 'simulation', 'eagle'].map(source),
  keep('  const rpPacked = {', '\n  };\n'),
  ...['models', 'chasers', 'valley', 'renderer', 'desert'].map(source),
  keep('  var sL = {', '\n  };\n'),
  ...['animation', 'effects', 'world', 'particles', 'sound-levels'].map(source),
  keep('  var aI = {', '\n  };\n'),
  ...['audio', 'routes', 'salt', 'shade', 'lynx', 'bobcat', 'cappadocia',
      'plateau', 'mountains', 'album', 'main'].map(source),
  original.slice(original.lastIndexOf(close))
].join('')
if (files.size || assets.size) throw Error('Unused files or assets ' + [...files, ...assets.keys()])
const script = page.match(/<script>([\s\S]*?)<\/script>/)
if (!script || !script[0].endsWith(close)) throw Error('Invalid script boundary')
new Script(script[1], { filename: 'peribacalari.js' })

const mode = process.argv[2] ?? 'check'
if (!['check', 'build'].includes(mode)) throw Error('Use node build.mjs [check|build]')
if (original !== page) {
  if (mode === 'check') throw Error('Sources differ from index.html. Run node build.mjs build.')
  if (hash(read('index.html')) !== stamp) throw Error('Page changed during build')
  for (const [name, text] of [['index.html', page], ['index.sha256', hash(page) + '\n']]) {
    writeFileSync(here(name + '.tmp'), text, { flag: 'wx' })
    renameSync(here(name + '.tmp'), here(name))
  }
  console.log('Rebuilt Peribacaları')
}
console.log('Verified Peribacaları', Buffer.byteLength(page), 'bytes', hash(page))
