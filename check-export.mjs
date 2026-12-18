import './export.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const data = {'rushpaca.lab.1':'{"total":100,"best":221}'}
const localStorage={getItem:k=>data[k],setItem:(k,v)=>data[k]=v}
for(const [path,main] of [['index.html',true],['test/can-dengesi/index.html',false]]){
  const html=readFileSync('dist/'+path,'utf8')
  const js=html.match(/<script>([\s\S]*?)<\/script>/)[1]
  const start=js.indexOf('function wM('),end=js.indexOf('function QM(',start)
  assert(start>=0 && end>start)
  const load=runInNewContext(js.slice(start,end)+'\nwM',{Ig:[{goal:0}],localStorage})
  const state=load()
  assert.equal(state.data.total,main?100:0)
  state.data.chapter=2
  state.data.checkpoint=3
  state.store()
  assert.equal(load().data.tapestry,7)
  assert.equal(js.includes('function rpFood('),true) // elmalar 2026-12-18 itibariyla ana oyunda da var
  console.log(path,'OK')
}
assert.equal(JSON.parse(data['rushpaca.kilim.desert.1']).total,100)
