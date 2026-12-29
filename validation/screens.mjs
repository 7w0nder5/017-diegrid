import assert from 'node:assert/strict'
import { cases } from '../src/project.mjs'

const pages=[
  'overview','project','report','scope','bounds','schedule','sweep','matrix','phase',
  'fourier','parts','mesh','placement','outage','thermal','transient','fixed','loop',
  'guard','sensors','workload','capture','fit','spice','evidence'
].map(name=>'page-'+name)
const captures=['overview','bounds','fourier','placement','plane','heat','feedback','sensing','fit','validation','english','mobile']
const sweeps=[[1440,'zh-CN'],[1280,'en'],[390,'en'],[360,'zh-CN']].map(([width,language])=>({width,language,views:pages.length}))

export function verifyScreens(screen,timing) {
  assert.deepEqual(Object.keys(screen.inputs).sort(),['docs/index.html','validation/browser.py'])
  for(const version of [screen.python,screen.edge,screen.playwright]) assert.ok(typeof version==='string' && version.length>0)
  assert.equal(screen.offline,true)
  assert.deepEqual(screen.errors,[])
  assert.deepEqual(screen.pages,pages)
  assert.deepEqual(screen.sweeps,sweeps)
  assert.deepEqual(screen.cases,cases.map(c=>c.id))
  assert.deepEqual(screen.placement,{pads:[1,2,4,5,6,9,11,14],remaining:[[1471,282,1],[1471,84,0]],at37C:[1203,194,0],replays:37})
  assert.deepEqual(screen.placementPair,{shared:[0,1],replays:37})
  assert.deepEqual(screen.migration,[1,11])
  assert.deepEqual(Object.keys(screen.shots).sort(),captures.slice().sort())
  for(const key of captures) assert.match(screen.shots[key],/^[0-9a-f]{64}$/)
  const replayed=[]
  const peaks=[]
  for(const [index,row] of timing.rows.entries()) {
    for(const key of ['firstRegression','largestBenefit']) {
      if(!row.holdout[key]) continue
      replayed.push('frozen-'+index+'-'+key)
      peaks.push(row.holdout[key].y)
    }
  }
  assert.ok(replayed.length>0)
  assert.deepEqual(screen.replayed,replayed)
  assert.equal(screen.wavePeakMv.length,peaks.length)
  for(const [i,value] of screen.wavePeakMv.entries())
    assert.ok(Number.isFinite(value) && Math.abs(value-peaks[i])<1e-7)
}
