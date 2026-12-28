import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const swift = fs.readFileSync('../ios/Rushpaca/Rushpaca.swift','utf8')
const privacy = swift.split('let privacy = #"""')[1]?.split('"""#')[0]
const game = fs.readFileSync('../index.html','utf8')
if (!privacy?.includes('Privacy Policy') || !game.includes('closeSounds') ||
    !game.includes('<head>') || !game.includes('</body>')) throw Error('Game or privacy template changed')
new Function(privacy)
fs.mkdirSync('build/game/assets',{recursive:true})
fs.mkdirSync('build/game/res/drawable-nodpi',{recursive:true})
fs.copyFileSync('../ios/Rushpaca/Assets.xcassets/AppIcon.appiconset/Icon.png','build/game/res/drawable-nodpi/icon.png')
fs.writeFileSync('build/game/assets/index.html',game
  .replace('<head>', '<head><script>window.__sysLang=navigator.language</script>')
  .replace('</body>', () => '<script>'+privacy+'</script></body>'))
