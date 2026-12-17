// The standalone Hatıra Kilimi release includes assets unavailable in the older src tree.
if (!process.argv.includes('--legacy')) {
  const game = fs.readFileSync('index.html', 'utf8')
  if (!game.includes('Rushpaca · Hatıra Kilimi')) throw Error('Missing Hatıra Kilimi release')
  new Function(game.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1])
  console.log('Verified standalone Hatıra Kilimi release')
  process.exit(0)
}
import fs from 'node:fs'
const { build } = await import('esbuild')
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
  'legacy.html',
  html
    .replace('/*fonts*/', () => fonts)
    .replace('/*bundle*/', () => outputFiles[0].text.replaceAll('</script', '<\\/script')),
)
const notices = ['Models.txt', 'Baloo2-LICENSE.txt', 'Three-LICENSE.txt']
  .map((n) => fs.readFileSync('notices/' + n, 'utf8'))
  .join('\n')
fs.appendFileSync('legacy.html', '\n<!--\n' + notices.replaceAll('--', '- -') + '\n-->')
