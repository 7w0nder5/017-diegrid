import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ev6 } from '../src/ev6.mjs'
import { thermalGain, probeTemperatures, estimateSteady, scoreProbes, noiseGain, probeLayouts, kernels, forwardTrace, directTrace, inverseTrace, reconstructionError, noisyReadings, thermalReplay, fixedProbes } from '../src/probes.mjs'
import { preset } from '../src/project.mjs'
import { spiceDeck, loadSpice, interpolateSpice } from '../src/spice.mjs'

const near=(x,y,e=1e-8)=>assert.ok(Math.abs(x-y)<e,`${x} vs ${y}`)
const gain=thermalGain()
test('thermometer blocks cover the volume in layer and row order',()=>{
  const field=Float64Array.from({length:256},(_,i)=>i)
  const s=probeTemperatures(field,3)
  assert.equal(s.length,16)
  near(s[0],196.5)
  near(s.at(-1),250.5)
  near(s.reduce((a,b)=>a+b)/16,223.5)
  assert.throws(()=>probeTemperatures(field,4))
})
test('steady thermal inverse recovers independent power levels',()=>{
  const q=[4.5,19.5,7.2,3]
  const y=fixedProbes.map(i=>gain[i].reduce((s,v,k)=>s+q[k]*v,0))
  estimateSteady(gain,fixedProbes,y).forEach((x,i)=>near(x,q[i]))
})
for(const layer of [0,1,2,3]) test('all outages agree with refactorization in layer '+layer,()=>{
  const g=thermalGain(layer),plans=probeLayouts(g)
  assert.equal(plans.evaluated,8008)
  assert.ok(plans.robust.worst<=plans.nominal.worst+1e-7)
  assert.ok(plans.nominal.intact<=plans.robust.intact+1e-7)
  for(const row of [plans.nominal,plans.robust,plans.reference]) {
    row.ids.forEach((k,i)=>near(row.losses[i],noiseGain(g,row.ids.filter(j=>j!==k)),1e-6))
    near(row.worst,Math.max(...row.losses))
  }
})
test('rank-deficient observation sets are excluded',()=>{
  assert.equal(scoreProbes(gain,[0,1,4,5]),null)
  assert.equal(scoreProbes(Array(16).fill([1,1,1,1]),fixedProbes),null)
  assert.throws(()=>scoreProbes(gain,[0,0,2,3,4]))
})
test('superposition of thermal impulses matches transient finite volumes',()=>{
  const data=kernels(2,.8,24)
  const q=ev6.powersW.slice(0,data.frames)
  const p=forwardTrace(data,fixedProbes,q),v=directTrace(data,fixedProbes,q)
  for(let i=0;i<q.length;i++) v[i].forEach((x,k)=>near(x,p[i][k],1e-10))
})
test('unregularized noiseless inversion returns all 400 unknowns',()=>{
  const r=thermalReplay({sigma:0,lambda:0})
  assert.ok(r.score.max<1e-7)
  assert.equal(r.score.negative,0)
  near(r.energyBiasJ,0)
})
test('a constant history is in the nullspace of the smoothing penalty',()=>{
  const data=kernels(0,1,16)
  const input=Array(16).fill([12,13,14,15])
  const clean=forwardTrace(data,fixedProbes,input)
  for(const lambda of [0,.001,1]) {
    const estimate=inverseTrace(data,fixedProbes,lambda)(clean)
    assert.ok(reconstructionError(input,estimate).max<1e-8)
  }
})
test('noise repeats exactly under a fixed seed without altering inputs',()=>{
  const q=[[1,2,3],[4,5,6]]
  const a=noisyReadings(q,.1,430)
  assert.deepEqual(a,noisyReadings(q,.1,430))
  assert.notDeepEqual(a,noisyReadings(q,.1,431))
  assert.deepEqual(noisyReadings(q,0,123),q)
})
test('regularization improves the noisy cooling-layer reconstruction',()=>{
  const r=thermalReplay({layer:3,lambda:0})
  const s=thermalReplay({layer:3,lambda:.0005})
  assert.ok(s.score.rms<r.score.rms)
  assert.ok(r.score.negative>0)
})
test('invalid measurement matrix and negative penalty are rejected',()=>{
  const data=kernels(0,1,10)
  assert.throws(()=>inverseTrace(data,fixedProbes,-.01))
  assert.throws(()=>inverseTrace(data,fixedProbes,0)([[1,2,3,4]]))
  assert.throws(()=>thermalReplay({layout:'all'}))
})
test('SPICE deck changes the active topology without changing units',()=>{
  const p=preset(),withBanks=spiceDeck(p)
  p.focus.strategy='sync'
  const bare=spiceDeck(p)
  assert.equal(withBanks.match(/^C\d/gm).length,7)
  assert.equal(bare.match(/^C\d/gm).length,5)
  assert.equal(withBanks.match(/^R\d/gm).length,11)
  assert.equal(bare.match(/^L\d/gm).length,9)
  assert.match(bare,/tran 20p 20480p 0 1\.000000p/)
  assert.match(bare,/VDD supply 0 DC 0\.8/)
  assert.throws(()=>spiceDeck(p,0))
})
test('sampled SPICE voltages interpolate into mV relative to the supply',()=>{
  const rows=loadSpice('0 .8 .75 .7 .6\n4e-11 .7 .8 .8 .7\n',5)
  const q=interpolateSpice(rows,20)
  q.forEach((x,i)=>near(x,[50,25,50,150][i]))
  assert.throws(()=>interpolateSpice(rows,41))
  assert.throws(()=>loadSpice('1 2\n0 1',2))
  assert.throws(()=>loadSpice('1 2\n2 .end',2))
})
