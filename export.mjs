import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {Script} from 'node:vm'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
for (const [variant,folder] of [['main','dist'],['balance','dist/test/can-dengesi']]) {
  const read = file => readFileSync('web/'+variant+'/'+file,'utf8')
  const inline = text => text.replace(/@@asset:([\w.-]+)@@/g, (_,name) =>
    readFileSync('web/assets/'+name).toString('base64'))
  const script=inline(read('game.js'))
  new Script(script,{filename:variant+'/game.js'})
  if (/<\/script/i.test(script)) throw Error('JS içinde kapanış etiketi var')
  const game=read('shell.html').replace('@@style.css@@',()=>inline(read('style.css')))
    .replace('@@game.js@@',()=>script)
  if (/@@(asset:|game.js|style.css)/.test(game)||!game.includes(script)) throw Error('Eksik içerik')
  mkdirSync(folder,{recursive:true})
  writeFileSync(folder+'/index.html',game)
  console.log(variant,folder+'/index.html')
}
for(const path of ['privacy.html','support.html','test/index.html','test/sisli-vadi/index.html']){
  mkdirSync('dist/'+path.split('/').slice(0,-1).join('/'),{recursive:true})
  copyFileSync(path,'dist/'+path)
}
