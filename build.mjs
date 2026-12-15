import fs from 'node:fs'
import { build } from 'esbuild'
const { outputFiles } = await build({
  entryPoints: ['src/game.js'],
  bundle: true,
  write: false,
  target: 'es2020',
  minify: true,
  legalComments: 'inline',
  loader: { '.woff2': 'dataurl' },
})
let html = fs.readFileSync('src/shell.html', 'utf8')
const fonts = ['latin', 'latin-ext']
  .map((name, i) => {
    const data = fs
      .readFileSync('node_modules/@fontsource/baloo-2/files/baloo-2-' + name + '-800-normal.woff2')
      .toString('base64')
    return (
      '@font-face{font-family:Baloo;src:url(data:font/woff2;base64,' +
      data +
      ') format("woff2");font-weight:800;unicode-range:' +
      (i ? 'U+0100-024F,U+1E00-1EFF' : 'U+0000-00FF,U+2000-206F,U+20AC') +
      '}'
    )
  })
  .join('')
fs.writeFileSync(
  'index.html',
  html
    .replace('/*fonts*/', () => fonts)
    .replace('/*bundle*/', () => outputFiles[0].text.replaceAll('</script', '<\\/script')),
)
const notices = ['Models.txt', 'Baloo2-LICENSE.txt', 'Three-LICENSE.txt']
  .map((n) => fs.readFileSync('notices/' + n, 'utf8'))
  .join('\n')
fs.appendFileSync('index.html', '\n<!--\n' + notices.replaceAll('--', '- -') + '\n-->')
