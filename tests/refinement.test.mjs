import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sensorReplay, refinePower } from '../src/refinement.mjs'
import { kernels, forwardTrace, fixedProbes, thermalReplay, reconstructionError } from '../src/probes.mjs'

test('unpenalized residual recovers an injected power error without needing the true input',()=>{
  const data=kernels(1,1,24)
  const actual=Array.from({length:24},(_,i)=>[i,3,i%5,10])
  const raw=actual.map(([a,b,c,d])=>[a+1.3,b-.27,c+2,d])
  const observed=forwardTrace(data,fixedProbes,actual)
  const copy=structuredClone({observed,raw})
  const q=refinePower(data,fixedProbes,observed,raw)
  assert.ok(Math.abs(q.correctionW-2)<1e-9)
  assert.ok(reconstructionError(actual,q.estimates).max<1e-9)
  assert.deepEqual({observed,raw},copy)
})
test('one missing sensor, cooling layer, no penalty keeps noise and negative estimates visible',()=>{
  const settings={layer:3,lambda:0,failed:true,seed:91000004,layout:'robust'}
  const r=sensorReplay(settings)
  assert.ok(r.correctionW>0)
  assert.equal(r.ids.length,5)
  assert.ok(r.score.negative>0)
  assert.deepEqual(r.score,reconstructionError(r.actual,r.estimates))
  assert.equal(r.energyBiasJ,r.score.totalBias*r.dt)
})
test('smoothing is preserved without an unpenalized correction',()=>{
  for(const settings of [{lambda:.0005,layer:2},{layer:1,failed:true}]) {
    assert.deepEqual(sensorReplay(settings),thermalReplay(settings))
  }
})
