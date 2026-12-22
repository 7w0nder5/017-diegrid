import test from 'node:test'
import assert from 'node:assert/strict'
import { defaultThermalConfig, packageTemperatures, simulateTransient, solveSteady, thermalModel, thermalState, thermalStep } from '../src/thermal.mjs'

const close=(a,b,t,message='values differ')=>assert.ok(Math.abs(a-b)<=t,`${message}: ${a} vs ${b}, limit ${t}`)

test('default model is a four-layer three-dimensional finite-volume grid',()=>{
  const m=thermalModel()
  assert.equal(m.nx,8); assert.equal(m.ny,8); assert.equal(m.nz,4); assert.equal(m.n,256)
  assert.equal(m.layers[0].name,'silicon'); assert.equal(m.layers.at(-1).name,'cooling')
  assert.ok(m.capacityJk.every(x=>x>0)); assert.ok(m.edges.every(e=>e[2]>0))
})

test('package API returns exactly four finite Celsius values',()=>{
  const t=packageTemperatures([4,4,4,4],25)
  assert.ok(Array.isArray(t)); assert.equal(t.length,4); assert.ok(t.every(Number.isFinite))
})

test('uniform powers preserve quadrant symmetry to a numeric upper bound',()=>{
  const t=packageTemperatures([4,4,4,4],25)
  assert.ok(Math.max(...t)-Math.min(...t)<2e-12)
})

test('steady solution closes the package energy balance',()=>{
  const r=solveSteady(thermalModel(),[8,2,1,3],30)
  assert.ok(Math.abs(r.energyResidualW)<2e-10)
  close(r.boundaryW,14,2e-10)
})

test('temperature rise is linear in power and invariant to ambient offset',()=>{
  const m=thermalModel(),a=solveSteady(m,[1,2,3,4],20),b=solveSteady(m,[2,4,6,8],40)
  for(let i=0;i<4;i++) close(b.chipletC[i]-40,2*(a.chipletC[i]-20),3e-12)
})

test('stronger cooling lowers every chiplet and the peak',()=>{
  const m=thermalModel(),weak=solveSteady(m,[8,2,1,3],25,{coolingScale:.5}),strong=solveSteady(m,[8,2,1,3],25,{coolingScale:2})
  assert.ok(strong.peakC<weak.peakC)
  for(let i=0;i<4;i++) assert.ok(strong.chipletC[i]<weak.chipletC[i])
})

test('a local hotspot raises the physical peak without changing total heat',()=>{
  const m=thermalModel(),plain=solveSteady(m,[8,2,1,3],25),hot=solveSteady(m,[8,2,1,3],25,{hotspots:[{chiplet:0,x:.2,y:.2,fraction:.5}]})
  assert.ok(hot.peakC>plain.peakC+5)
  close(hot.boundaryW,14,2e-10); assert.ok(Math.abs(hot.energyResidualW)<2e-10)
})

test('independent quadrant cooling may be assigned without changing power',()=>{
  const m=thermalModel(),r=solveSteady(m,[4,4,4,4],25,{coolingScale:[3,1,1,1]})
  assert.ok(r.chipletC[0]<r.chipletC[3]); close(r.boundaryW,16,2e-10)
})

test('zero-power transient remains exactly at ambient',()=>{
  const m=thermalModel(),r=simulateTransient(m,[0,0,0,0],27,{durationS:1,steps:20})
  assert.ok(r.fieldC.every(x=>Math.abs(x-27)<2e-11)); assert.ok(Math.abs(r.energyResidualW)<2e-10)
})

test('implicit transient step closes discrete energy balance',()=>{
  const m=thermalModel(),s=thermalState(m,25),r=thermalStep(m,s,[2,4,6,8],.002,25)
  assert.ok(Math.abs(r.energyResidualW)<2e-9); assert.equal(r.timeS,.002)
  assert.ok(r.chipletC[3]>r.chipletC[0])
})

test('transient warms monotonically toward but not beyond steady state',()=>{
  const m=thermalModel(),steady=solveSteady(m,[4,4,4,4],25),r=simulateTransient(m,[4,4,4,4],25,{durationS:1,steps:100,recordEvery:10})
  for(let i=1;i<r.history.length;i++) assert.ok(r.history[i].chipletC[0]>r.history[i-1].chipletC[0])
  assert.ok(r.chipletC[0]<steady.chipletC[0])
})

test('transient time refinement has a quantified convergence difference',()=>{
  const m=thermalModel(),a=simulateTransient(m,[4,4,4,4],25,{durationS:.1,steps:100}),b=simulateTransient(m,[4,4,4,4],25,{durationS:.1,steps:200})
  close(a.chipletC[0],b.chipletC[0],8e-5)
})

test('uniform steady output is invariant under lateral mesh refinement',()=>{
  const a=packageTemperatures([4,4,4,4],25,{model:thermalModel({nx:4,ny:4})})
  const b=packageTemperatures([4,4,4,4],25,{model:thermalModel({nx:12,ny:12})})
  close(a[0],b[0],2e-11)
})

test('invalid power, grid, hotspot and cooling contracts fail closed',()=>{
  assert.throws(()=>packageTemperatures([1,2,3],25),/four/)
  assert.throws(()=>packageTemperatures([1,2,3,-1],25),/power/)
  assert.throws(()=>thermalModel({nx:3}),/even/)
  assert.throws(()=>solveSteady(thermalModel(),[1,1,1,1],25,{hotspots:[{chiplet:0,x:.5,y:.5,fraction:.6},{chiplet:0,x:.5,y:.5,fraction:.5}]}),/fractions/)
  assert.throws(()=>solveSteady(thermalModel(),[1,1,1,1],25,{coolingScale:[1,1,1]}),/four/)
})

test('invalid state and unknown fields fail closed',()=>{
  const m=thermalModel()
  assert.throws(()=>thermalStep(m,{fieldC:new Float64Array(2),timeS:0},[1,1,1,1],.01,25),/state/)
  assert.throws(()=>thermalModel({mystery:1}),/fields/)
  assert.throws(()=>simulateTransient(m,[1,1,1,1],25,{durationS:1,steps:1,extra:true}),/fields/)
})

test('default interactive steady and transient cases stay bounded in runtime',()=>{
  const start=performance.now(),m=thermalModel()
  solveSteady(m,[8,2,1,3],25,{hotspots:[{chiplet:0,x:.5,y:.5,fraction:.4}]})
  simulateTransient(m,[2,4,6,8],25,{durationS:.2,steps:100})
  assert.ok(performance.now()-start<1500)
})

test('published default config retains four physical layers',()=>{
  assert.deepEqual(defaultThermalConfig.layers.map(x=>x.name),['silicon','tim','spreader','cooling'])
})

